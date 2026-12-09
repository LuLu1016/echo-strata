import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { gsap } from 'gsap';
import { createDiorama } from './dioramaScene.js';
import './styles.css';

const response = await fetch('/data/places.json');
if (!response.ok) throw new Error(`Place configuration failed: ${response.status}`);
const projectConfig = await response.json();
const places = projectConfig.places;
let activePlace = null;
let activeBlendPlace = null;
let spliceEnabled = false;
let selected = false;
let entered = false;
let collectedTraces = new Set();
let soundEnabled = false;
let sceneResonanceUnlocked = false;
let artistLensEnabled = false;
const soundBursts = [];
let globeAutoRotate = true;
let focusLocked = false;
let explorationStarted = false;
const stemState = { field: true, melody: true, response: true, harmony: true, bass: true };
let audioEngine;
let dioramaCleanup;
let toastTimer;
const audioEngineModulePromise = import('./audioEngine.js');
const traceDescriptions = {
  place: { label: '地点线索', marker: '01', landmark: '灯塔' },
  field: { label: '现场录音', marker: '02', landmark: '冰晶' },
  score: { label: '原创乐谱', marker: '03', landmark: '声纹石' },
};
const traceHotspotRoot = document.querySelector('#trace-hotspots');
Object.entries(traceDescriptions).forEach(([id, detail]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'trace-hotspot';
  button.dataset.traceHotspot = id;
  button.hidden = true;
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', `采集线索：${detail.label} · ${detail.landmark}`);
  button.innerHTML = `<span>${detail.marker}</span>`;
  button.addEventListener('click', () => collectTrace(id));
  button.addEventListener('pointerenter', (event) => showTraceTooltip(id, event.clientX, event.clientY));
  button.addEventListener('pointerleave', () => hideTraceTooltip());
  button.addEventListener('focus', () => {
    const rect = button.getBoundingClientRect();
    showTraceTooltip(id, rect.left + rect.width / 2, rect.top);
  });
  button.addEventListener('blur', hideTraceTooltip);
  traceHotspotRoot.append(button);
});

function showTraceTooltip(id, x, y) {
  const tooltip = $('#trace-tooltip');
  const bounds = $('#immersion-scene').getBoundingClientRect();
  const detail = traceDescriptions[id];
  if (!detail) return;
  tooltip.textContent = `点击采集：${detail.label} · ${detail.landmark}`;
  tooltip.style.left = `${Math.max(8, Math.min(x - bounds.left + 12, bounds.width - 180))}px`;
  tooltip.style.top = `${Math.max(12, y - bounds.top - 34)}px`;
  tooltip.hidden = false;
}

function hideTraceTooltip() {
  $('#trace-tooltip').hidden = true;
}

async function getAudioEngine() {
  if (!audioEngine) {
    const { AudioEngine } = await audioEngineModulePromise;
    audioEngine = new AudioEngine();
  }
  return audioEngine;
}

const $ = (selector) => document.querySelector(selector);
const host = $('#globe');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 0.12, 6.35);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.domElement.setAttribute('aria-label', '缓慢自转的地球，可拖动探索并点击地点标记');
host.appendChild(renderer.domElement);

const world = new THREE.Group();
// Open on the hemisphere containing the first field recording, without
// preselecting it. This keeps the atlas exploratory while making the first
// frame show actual land rather than a nearly textureless ocean hemisphere.
// Lead with an oblique planetary view rather than a near-polar close-up.
// Place-specific centering still happens only after the visitor chooses a stop.
world.rotation.set(THREE.MathUtils.degToRad(22), THREE.MathUtils.degToRad(-12), 0);
scene.add(world);
scene.add(new THREE.HemisphereLight(0xc6e3ee, 0x101521, 2.0));
const fillLight = new THREE.AmbientLight(0x7998b9, 0.35);
scene.add(fillLight);
const keyLight = new THREE.DirectionalLight(0xffe3c1, 2.7);
keyLight.position.set(-4, 3, 6);
scene.add(keyLight);
const texture = new THREE.TextureLoader().load('/assets/earth/blue-marble-january.jpg');
texture.colorSpace = THREE.SRGBColorSpace;
texture.wrapS = THREE.RepeatWrapping;
texture.offset.x = 0.25;
texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
world.add(new THREE.Mesh(new THREE.SphereGeometry(1.72, 96, 72), new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: 0x293846, emissiveIntensity: 0.16, roughness: 0.94, metalness: 0.01 })));
world.add(new THREE.Mesh(new THREE.SphereGeometry(1.765, 96, 72), new THREE.ShaderMaterial({
  vertexShader: 'varying vec3 vNormal; varying vec3 vView; void main(){ vNormal=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vView=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'varying vec3 vNormal; varying vec3 vView; void main(){ vec3 n=normalize(vNormal); float rim=pow(1.0-max(dot(n,normalize(vView)),0.0),2.65); float polar=smoothstep(-0.45,0.82,n.y); vec3 air=mix(vec3(0.12,0.52,0.78),vec3(0.43,0.38,0.77),polar); gl_FragColor=vec4(air,rim*0.31); }',
  transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
})));
const halo = new THREE.Mesh(new THREE.SphereGeometry(1.83, 80, 64), new THREE.MeshBasicMaterial({ color: 0x6593e4, transparent: true, opacity: 0.044, side: THREE.BackSide }));
world.add(halo);

// A restrained latitude/longitude graticule turns the globe into a readable
// instrument, while remaining just above the photographic Earth surface.
const coordinateGrid = new THREE.Group();
const meridianMaterial = new THREE.LineBasicMaterial({ color: 0xb7d9dc, transparent: true, opacity: 0.15, depthWrite: false });
const parallelMaterial = new THREE.LineBasicMaterial({ color: 0xb7d9dc, transparent: true, opacity: 0.12, depthWrite: false });
const equatorMaterial = new THREE.LineBasicMaterial({ color: 0xd8c29e, transparent: true, opacity: 0.22, depthWrite: false });
for (let longitude = 0; longitude < 360; longitude += 30) {
  const points = [];
  for (let step = 0; step <= 72; step += 1) {
    const latitude = -88 + (176 * step) / 72;
    points.push(geographicPoint(latitude, longitude, 1.728));
  }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), meridianMaterial);
  line.frustumCulled = false;
  coordinateGrid.add(line);
}
[-60, -30, 0, 30, 60].forEach((latitude) => {
  const points = [];
  for (let step = 0; step < 120; step += 1) points.push(geographicPoint(latitude, (360 * step) / 120, 1.728));
  const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), latitude === 0 ? equatorMaterial : parallelMaterial);
  line.frustumCulled = false;
  coordinateGrid.add(line);
});
world.add(coordinateGrid);

const starPositions = new Float32Array(1350 * 3);
for (let i = 0; i < 1350; i += 1) {
  const radius = 5 + Math.random() * 16;
  const theta = Math.random() * Math.PI * 2;
  const y = (Math.random() * 2 - 1) * radius;
  const ring = Math.sqrt(radius * radius - y * y);
  starPositions[i * 3] = Math.cos(theta) * ring;
  starPositions[i * 3 + 1] = y;
  starPositions[i * 3 + 2] = Math.sin(theta) * ring;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xb7d7d4, size: 0.018, transparent: true, opacity: 0.72, sizeAttenuation: true }));
scene.add(stars);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.enableZoom = false;
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.rotateSpeed = 0.42;
controls.autoRotate = false;
controls.minPolarAngle = Math.PI * 0.12;
controls.maxPolarAngle = Math.PI * 0.88;

function geographicPoint(latitude, longitude, radius) {
  const lat = THREE.MathUtils.degToRad(latitude);
  const lon = THREE.MathUtils.degToRad(longitude);
  return new THREE.Vector3(radius * Math.cos(lat) * Math.sin(lon), radius * Math.sin(lat), radius * Math.cos(lat) * Math.cos(lon));
}
function coordsText(place) {
  const { latitude, longitude } = place.coordinates;
  return `${Math.abs(latitude).toFixed(4)}°${latitude >= 0 ? 'N' : 'S'}  ·  ${Math.abs(longitude).toFixed(4)}°${longitude >= 0 ? 'E' : 'W'}`;
}
function countryLabel(place) {
  const country = place.country;
  return country?.subdivision ? `${country.subdivision} · ${country.name}` : country?.name ?? '国家信息待核实';
}

const markerGroups = new Map();
const markerTargets = [];
const coordinateCallout = $('#coordinate-callout');
const coordinateProjector = new THREE.Vector3();
places.forEach((place, index) => {
  const point = geographicPoint(place.coordinates.latitude, place.coordinates.longitude, 1.79);
  const marker = new THREE.Group();
  marker.position.copy(point);
  marker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), point.clone().normalize());
  marker.userData.placeId = place.id;
  const markerColor = new THREE.Color(place.visual.palette?.[2] ?? '#7bdaf0');
  const color = markerColor.getHex();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.038, 24, 20), new THREE.MeshBasicMaterial({ color: 0xf5d39c }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.09, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide }));
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 20), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.11 }));
  marker.add(core, ring, aura);
  world.add(marker);
  markerGroups.set(place.id, { marker, core, ring, aura, baseColor: color });
  markerTargets.push(core, ring, aura);
});

function updateCoordinateCallout() {
  if (!activePlace || !selected || entered) {
    coordinateCallout.hidden = true;
    return;
  }
  const target = markerGroups.get(activePlace.id)?.marker;
  if (!target) return;
  world.updateMatrixWorld(true);
  const worldPosition = target.getWorldPosition(new THREE.Vector3());
  const inFrontHemisphere = worldPosition.dot(camera.position) > 0;
  target.getWorldPosition(coordinateProjector).project(camera);
  const visible = inFrontHemisphere && coordinateProjector.z > -1 && coordinateProjector.z < 1;
  coordinateCallout.hidden = !visible;
  if (!visible) return;
  const bounds = $('.globe-stage').getBoundingClientRect();
  const canvasBounds = host.getBoundingClientRect();
  const x = canvasBounds.left - bounds.left + ((coordinateProjector.x + 1) * canvasBounds.width) / 2;
  const y = canvasBounds.top - bounds.top + ((1 - coordinateProjector.y) * canvasBounds.height) / 2;
  const place = activePlace;
  const latitude = place.coordinates.latitude;
  const longitude = place.coordinates.longitude;
  $('#coordinate-callout-lat').textContent = `LAT  ${Math.abs(latitude).toFixed(4)}° ${latitude >= 0 ? 'N' : 'S'}`;
  $('#coordinate-callout-lon').textContent = `LON  ${Math.abs(longitude).toFixed(4)}° ${longitude >= 0 ? 'E' : 'W'}`;
  coordinateCallout.classList.toggle('is-left', x > bounds.width * 0.58);
  coordinateCallout.style.left = `${THREE.MathUtils.clamp(x, 8, bounds.width - 8)}px`;
  coordinateCallout.style.top = `${THREE.MathUtils.clamp(y, 24, bounds.height - 24)}px`;
}

let duetArc = null;
function updateDuetArc() {
  if (duetArc) {
    world.remove(duetArc);
    duetArc.geometry.dispose();
    duetArc.material.dispose();
    duetArc = null;
  }
  if (!spliceEnabled || !activePlace || !activeBlendPlace) return;
  const start = geographicPoint(activePlace.coordinates.latitude, activePlace.coordinates.longitude, 1.81);
  const end = geographicPoint(activeBlendPlace.coordinates.latitude, activeBlendPlace.coordinates.longitude, 1.81);
  const control = start.clone().add(end).normalize().multiplyScalar(2.35);
  const curve = new THREE.QuadraticBezierCurve3(start, control, end);
  duetArc = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 56, 0.008, 5, false),
    new THREE.MeshBasicMaterial({ color: 0xe2b47d, transparent: true, opacity: 0.76, depthWrite: false }),
  );
  world.add(duetArc);
}

function setOrbitLabel() {
  if (focusLocked && activePlace) {
    $('#rotation-state').textContent = `FOCUSED · ${String(places.indexOf(activePlace) + 1).padStart(2, '0')} · DRAG TO ROTATE`;
    return;
  }
  $('#rotation-state').textContent = globeAutoRotate ? 'AUTO ROTATE · DRAG TO PAUSE' : 'MANUAL ROTATE · DRAG TO ORBIT';
}
const cards = $('#place-list');
$('#place-count').textContent = String(places.length).padStart(2, '0');
$('#place-list-total').textContent = String(places.length).padStart(2, '0');
places.forEach((place, index) => {
  const button = document.createElement('button');
  button.className = 'place-option';
  button.type = 'button';
  button.dataset.placeId = place.id;
  button.innerHTML = `<span class="place-option__index">${String(index + 1).padStart(2, '0')}</span><span class="place-option__text"><b></b><small></small></span><span class="place-option__arrow">↗</span>`;
  button.querySelector('b').textContent = place.title;
  button.querySelector('small').textContent = countryLabel(place);
  button.setAttribute('aria-label', `${place.title}，${countryLabel(place)}`);
  button.addEventListener('click', () => selectPlace(place.id));
  cards.appendChild(button);
});
const artistList = $('#artist-list');
places.forEach((place, index) => {
  const button = document.createElement('button');
  button.className = 'artist-card';
  button.type = 'button';
  button.dataset.placeId = place.id;
  const lens = place.art_direction?.lens_name ?? place.art_direction?.reference ?? '原创视觉参照';
  const principle = place.art_direction?.lens_principle ?? place.art_direction?.title ?? '以构图与光线重读地点';
  button.innerHTML = `<span class="artist-card__index">${String(index + 1).padStart(2, '0')}</span><span class="artist-card__copy"><b></b><small></small><i></i></span><span class="artist-card__arrow" aria-hidden="true">↗</span>`;
  button.querySelector('b').textContent = place.title;
  button.querySelector('small').textContent = `${countryLabel(place)} · ${lens}`;
  button.querySelector('i').textContent = principle;
  button.setAttribute('aria-label', `定位并进入：${place.title}，${countryLabel(place)}，${lens}`);
  button.addEventListener('click', async () => {
    const audioUnlock = getAudioEngine().then((engine) => engine.unlock()).catch(() => {});
    closeAgentDrawer();
    selectPlace(place.id);
    if (!entered) {
      await new Promise((resolve) => window.setTimeout(resolve, 1450));
      await audioUnlock;
      await enterPlace();
    }
  });
  artistList.append(button);
});
const placePicker = $('#place-picker');
$('#place-list-toggle').addEventListener('click', () => placePicker.showModal());
$('#place-picker-close').addEventListener('click', () => placePicker.close());
placePicker.addEventListener('click', (event) => {
  if (event.target === placePicker) placePicker.close();
});
const spliceSelect = $('#splice-place');
places.forEach((place) => {
  const option = document.createElement('option');
  option.value = place.id;
  option.textContent = `${place.title} · ${countryLabel(place)}`;
  spliceSelect.appendChild(option);
});
$('#place-count').textContent = String(places.length).padStart(2, '0');
$('#footer-place-count').textContent = String(places.length).padStart(2, '0');
$('#route-position').textContent = `— / ${String(places.length).padStart(2, '0')}`;

function showToast(message) {
  const toast = $('#status-toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function updatePlaceCard(place) {
  const index = places.indexOf(place);
  $('#place-country').textContent = `COUNTRY / ${countryLabel(place)}`;
  $('#place-country').hidden = false;
  $('#place-region').textContent = place.subtitle;
  $('#place-title').textContent = place.title;
  $('#place-coords').textContent = coordsText(place);
  $('#place-story').textContent = place.story;
  $('#place-index').textContent = `${String(index + 1).padStart(2, '0')} / ${String(places.length).padStart(2, '0')}`;
  $('#enter-button span:first-child').textContent = '进入这段声景';
  $('#mobile-enter-button span:first-child').textContent = `进入${place.title}`;
  const photograph = $('#place-photo');
  if (place.visual.backdrop_image) {
    $('#place-photo-image').src = place.visual.backdrop_image;
    $('#place-photo-image').alt = `${place.title} 的公开地点影像`;
    $('#place-photo-credit').textContent = place.audio.creator;
    photograph.hidden = false;
  } else {
    photograph.hidden = true;
  }
}

function updateAgentTrace(place) {
  const score = place.audio.music_rule;
  const { latitude, longitude, precision } = place.coordinates;
  $('#pipeline-place').textContent = `${String(places.indexOf(place) + 1).padStart(2, '0')} · ${place.title} · ${countryLabel(place)}`;
  $('#pipeline-coordinates').textContent = `${coordsText(place)} · 坐标用于地球定位和镜头聚焦。`;
  $('#pipeline-precision').textContent = `LOCATION PRECISION · ${precision}`;
  $('#pipeline-scale').textContent = score.scale_notes.join(' · ');
  $('#pipeline-tempo').textContent = `${score.tempo_bpm} BPM · ${score.chord_progression.length} chords · A / B / cadence`;
  const recording = $('#pipeline-recording');
  recording.href = place.audio.source_url;
  recording.textContent = place.audio.creator;
  $('#pipeline-license').textContent = `${place.audio.license} · 现场录音单独呈现，不作为原创乐谱的来源署名。`;
  const blendCard = $('#pipeline-blend-card');
  blendCard.hidden = !spliceEnabled || !activeBlendPlace;
  if (spliceEnabled && activeBlendPlace) {
    $('#pipeline-blend-title').textContent = `${place.title} × ${activeBlendPlace.title}`;
    $('#pipeline-blend-rule').textContent = `保留 ${activeBlendPlace.title} 的回应节奏轮廓，将其音级映射到 ${place.title} 的主调式；两段现场录音分层混合。`;
  }
}

function renderSpliceOptions() {
  [...spliceSelect.options].forEach((option) => {
    if (!option.value) return;
    option.disabled = option.value === activePlace?.id;
  });
  if (spliceSelect.value === activePlace?.id) spliceSelect.value = '';
  if (spliceEnabled && activeBlendPlace?.id === activePlace?.id) {
    spliceEnabled = false;
    activeBlendPlace = null;
    $('#splice-toggle').setAttribute('aria-pressed', 'false');
  }
  $('#splice-state').textContent = spliceEnabled ? 'DUET' : 'SOLO';
  $('#splice-toggle').textContent = spliceEnabled ? '移除第二地点' : '加入合奏 ↗';
  $('#splice-toggle').setAttribute('aria-pressed', String(spliceEnabled));
  $('#splice-note').textContent = spliceEnabled && activeBlendPlace
    ? `视觉折叠：${activePlace.title} × ${activeBlendPlace.title}；音乐以主地点调式重编，录音保留原貌。`
    : '第二处地点的节奏将被改写进当前调式；录音保留原貌。';
  updateAgentTrace(activePlace);
  updateDuetArc();
  if (activePlace) renderScoreElements(activePlace, spliceEnabled ? activeBlendPlace : undefined);
  dioramaCleanup?.setBlendPlace(spliceEnabled ? activeBlendPlace : null);
}

function activeSteps(events = []) {
  return events.map((event) => {
    if (event === null || event === undefined) return 0.06;
    if (typeof event === 'object') return Math.max(0.18, Math.min(1, event.velocity ?? 0.32));
    return 0.58;
  });
}

function noteRoots(chords = []) {
  return chords.map((chord) => Array.isArray(chord) ? chord[0]?.replace(/\d/g, '') : String(chord).replace(/\d/g, ''));
}

function renderScoreElements(place, blendPlace) {
  const score = place.audio.music_rule;
  const blendScore = blendPlace?.audio.music_rule;
  const profile = score.arrangement;
  const rootNotes = noteRoots(score.chord_progression);
  const tracks = [
    { id: 'melody', index: '01', role: 'THEME / 主题', label: profile.lead.label, detail: `A → B → A → 尾声 · ${score.lead_step ?? '8n'} · ${score.scale_notes.join(' / ')}`, steps: activeSteps(score.melody_a) },
    { id: 'response', index: '02', role: 'RESPONSE / 回应', label: profile.response.label, detail: blendScore ? `${blendPlace.title} 节奏轮廓 → ${place.title} 调式` : `间隙回应 · ${(score.counter_pattern ?? []).filter((step) => step !== null).length} 个触发点`, steps: activeSteps(blendScore?.counter_pattern ?? score.counter_pattern) },
    { id: 'harmony', index: '03', role: 'HARMONY / 和声', label: profile.harmony.label, detail: `${rootNotes.join(' → ')} · 每小节更新`, steps: activeSteps(score.chord_pattern ?? score.chord_progression) },
    { id: 'bass', index: '04', role: 'LOW END / 低音', label: profile.bass.label, detail: `${profile.bass.filter_hz} Hz 低通 · ${score.bass_step ?? '2n'} · ${score.bass_notes.join(' / ')}`, steps: activeSteps(score.bass_pattern) },
  ];
  $('#score-elements').replaceChildren(...tracks.map((track) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'score-track';
    button.dataset.stem = track.id;
    button.setAttribute('aria-pressed', String(stemState[track.id]));
    button.setAttribute('aria-label', `${track.role}，${track.label}，${stemState[track.id] ? '开启' : '关闭'}`);
    const head = document.createElement('span');
    head.className = 'score-track__head';
    const role = document.createElement('span');
    role.textContent = `${track.index} / ${track.role}`;
    const status = document.createElement('span');
    status.className = 'score-track__state';
    status.textContent = stemState[track.id] ? 'ON' : 'MUTED';
    head.append(role, status);
    const label = document.createElement('strong');
    label.className = 'score-track__label';
    label.textContent = track.label;
    const bars = document.createElement('span');
    bars.className = 'score-track__bars';
    bars.style.gridTemplateColumns = `repeat(${Math.max(track.steps.length, 1)}, minmax(1px, 1fr))`;
    bars.setAttribute('aria-hidden', 'true');
    track.steps.forEach((level) => {
      const bar = document.createElement('i');
      bar.style.setProperty('--level', String(level));
      bar.dataset.scoreLevel = String(level);
      bars.appendChild(bar);
    });
    const detail = document.createElement('small');
    detail.className = 'score-track__detail';
    detail.textContent = track.detail;
    button.append(head, label, bars, detail);
    return button;
  }));
}

function updatePlaceScene(place) {
  const traceLandmarks = place.visual.biome === 'coast'
    ? ['灯塔', '冰晶', '声纹石']
    : ['地点', '现场声', '乐谱'];
  Object.entries(traceDescriptions).forEach(([id, detail], index) => {
    detail.landmark = traceLandmarks[index];
    traceHotspotRoot.querySelector(`[data-trace-hotspot="${id}"]`)
      ?.setAttribute('aria-label', `采集线索：${detail.label} · ${detail.landmark}`);
  });
  const haze = {
    coast: ['rgba(24,136,154,.27)', 'rgba(116,74,151,.24)', 'rgba(216,147,91,.1)'],
    garden: ['rgba(58,126,141,.22)', 'rgba(112,126,159,.2)', 'rgba(214,187,135,.09)'],
    metro: ['rgba(28,128,161,.25)', 'rgba(85,70,137,.22)', 'rgba(218,144,88,.12)'],
  }[place.visual.biome] ?? ['rgba(37,124,145,.2)', 'rgba(96,77,139,.18)', 'rgba(211,160,104,.08)'];
  haze.forEach((color, index) => $('#immersion').style.setProperty(`--haze-${index + 1}`, color));
  artistLensEnabled = false;
  sceneResonanceUnlocked = false;
  $('#sound-retry').hidden = true;
  $('#lens-toggle').setAttribute('aria-pressed', 'false');
  $('#lens-toggle-label').textContent = `现场视角 · ${place.art_direction.lens_name ?? '原始视角'}`;
  $('#scene-story-summary').textContent = '这片风景的创作视角';
  $('#resonance-status').classList.remove('is-unlocked');
  $('#resonance-status').classList.remove('is-muted');
  $('#resonance-status-label').textContent = '旋转浮岛 · 让断桥在视角中接上';
  $('#scene-action-hint').textContent = '旋转浮岛 · 点击发光标记收集声景';
  const sceneActionButton = $('#scene-action-button');
  const sceneAction = place.art_direction.mechanism_id ?? 'resonator';
  sceneActionButton.hidden = false;
  sceneActionButton.dataset.action = sceneAction ?? '';
  sceneActionButton.setAttribute('aria-pressed', 'false');
  sceneActionButton.textContent = place.art_direction.mechanism_label ?? '✦ 唤醒声景';
  $('.scene-story').open = false;
  $('#scene-label').textContent = `FIELD STUDY / ${String(places.indexOf(place) + 1).padStart(2, '0')} · ${countryLabel(place)}`;
  $('#scene-title').textContent = place.title;
  $('#scene-country').textContent = countryLabel(place);
  $('#scene-description').textContent = place.story;
  $('#scene-art-direction').textContent = `${place.art_direction.title}。策展时刻 ${place.curatorial_phase}（不是录音时间）。${place.art_direction.text}`;
  $('#scene-art-direction').dataset.fullText = $('#scene-art-direction').textContent;
  $('#scene-art-direction').setAttribute('aria-label', $('#scene-art-direction').textContent);
  const factSource = $('#scene-fact-source');
  factSource.hidden = !place.art_direction.story_source;
  factSource.href = place.art_direction.story_source || '#';
  factSource.textContent = `${place.art_direction.story_source_label ?? '地点资料'} ↗`;
  const artSource = $('#scene-art-source');
  artSource.hidden = !place.art_direction.source_url;
  artSource.href = place.art_direction.source_url || '#';
  artSource.textContent = `灵感：${place.art_direction.reference} ↗`;
  renderScoreElements(place, spliceEnabled ? activeBlendPlace : undefined);
  collectedTraces = new Set();
  updateTraceCollection();
  $('#scene-coordinate').textContent = coordsText(place);
  $('#scene-element-count').textContent = `${place.visual.elements.length} SCENE ELEMENTS`;
  const fieldFilm = $('#immersion-film');
  const filmSource = place.visual.backdrop_video ? new URL(place.visual.backdrop_video, window.location.href).href : '';
  if (fieldFilm.src !== filmSource) {
    fieldFilm.pause();
    if (filmSource) {
      fieldFilm.src = filmSource;
      fieldFilm.poster = place.visual.backdrop_image ?? '';
      fieldFilm.load();
    } else {
      fieldFilm.removeAttribute('src');
      fieldFilm.removeAttribute('poster');
      fieldFilm.load();
    }
  }
  updateAgentTrace(place);
  const credit = $('#source-credit');
  credit.href = place.audio.source_url;
  credit.textContent = `${place.audio.creator} · ${place.audio.license} ↗`;
  if (dioramaCleanup) dioramaCleanup();
  dioramaCleanup = createDiorama($('#diorama-canvas'), place, {
    onTrace: collectTrace,
    onTraceHover: (id, x, y) => {
      if (!id) {
        hideTraceTooltip();
        return;
      }
      showTraceTooltip(id, x, y);
    },
    onTracePosition: (id, x, y, visible) => {
      const button = traceHotspotRoot.querySelector(`[data-trace-hotspot="${id}"]`);
      if (!button) return;
      button.hidden = !visible;
      button.style.left = `${x}px`;
      button.style.top = `${y}px`;
    },
    blendPlace: spliceEnabled ? activeBlendPlace : null,
    onResonance: (unlocked) => {
      sceneResonanceUnlocked = unlocked;
      $('#resonance-status').classList.toggle('is-unlocked', unlocked);
      $('#resonance-status').classList.toggle('is-muted', unlocked && !soundEnabled);
      $('#resonance-status-label').textContent = unlocked
        ? (soundEnabled ? '几何闭合 · 声学谐振已解锁' : '几何已闭合 · 点击 SOUND ON 听见共鸣')
        : '旋转浮岛 · 让断桥在视角中接上';
      if (unlocked) {
        showToast(place.visual.biome === 'metro' ? '钢轨卡榫锁定 · 列车驶入共振区' : '错位桥段闭合 · 声学谐振解锁');
        if (soundEnabled && audioEngine) audioEngine.playResonance(place.audio.music_rule.chord_progression[0]);
      }
    },
    onSceneAction: (action, active) => {
      sceneActionButton.setAttribute('aria-pressed', String(active));
      sceneActionButton.textContent = active
        ? `Ⅱ ${place.art_direction.mechanism_on ?? '声景已唤醒'} · 再按复位`
        : (place.art_direction.mechanism_label ?? '✦ 唤醒声景');
      if (action === 'train') {
        showToast(active ? '列车驶过 · 轨道进入乐谱' : '列车停靠');
        if (active && soundEnabled) audioEngine?.playNote(place.audio.music_rule.scale_notes[2]);
      } else if (action === 'lantern') {
        showToast(active ? '灯笼点亮 · 水面开始回应' : '灯笼熄灭');
        if (soundEnabled) audioEngine?.playNote(place.audio.music_rule.scale_notes[4]);
      } else if (action === 'beacon') {
        showToast(active ? '灯塔开始扫描 · 冰晶折射出一道泛音' : '灯塔光束停留在冰晶上');
        if (soundEnabled) audioEngine?.playNote(place.audio.music_rule.scale_notes[2]);
      } else if (action === 'resonator') {
        showToast(active ? (place.art_direction.mechanism_on ?? '声景已唤醒') : (place.art_direction.mechanism_off ?? '声景回到静息'));
        if (active && soundEnabled) audioEngine?.playNote(place.audio.music_rule.scale_notes[3]);
      }
    },
  });
  Object.entries(stemState).forEach(([stem, enabled]) => dioramaCleanup.setStemState(stem, enabled));
  dioramaCleanup.setArtistLens(false);
}

const sceneStory = $('.scene-story');
const artDirectionCopy = $('#scene-art-direction');
let artWritingTimer = null;
sceneStory.addEventListener('toggle', () => {
  clearInterval(artWritingTimer);
  artDirectionCopy.classList.remove('is-writing');
  const fullText = artDirectionCopy.dataset.fullText || artDirectionCopy.textContent;
  if (!sceneStory.open) {
    artDirectionCopy.textContent = fullText;
    return;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    artDirectionCopy.textContent = fullText;
    return;
  }
  const characters = [...fullText];
  artDirectionCopy.textContent = '';
  artDirectionCopy.setAttribute('aria-label', fullText);
  artDirectionCopy.classList.add('is-writing');
  let cursor = 0;
  artWritingTimer = window.setInterval(() => {
    if (!sceneStory.open) {
      clearInterval(artWritingTimer);
      return;
    }
    cursor = Math.min(characters.length, cursor + 1);
    artDirectionCopy.textContent = characters.slice(0, cursor).join('');
    if (cursor >= characters.length) {
      clearInterval(artWritingTimer);
      artDirectionCopy.classList.remove('is-writing');
    }
  }, 26);
});

function updateTraceCollection() {
  const keys = ['place', 'field', 'score'];
  keys.forEach((key) => {
    const button = document.querySelector(`[data-trace-key="${key}"]`);
    const hotspot = traceHotspotRoot.querySelector(`[data-trace-hotspot="${key}"]`);
    const active = collectedTraces.has(key);
    button?.setAttribute('aria-pressed', String(active));
    hotspot?.setAttribute('aria-pressed', String(active));
    if (active) dioramaCleanup?.activateTrace(key);
  });
  $('#trace-progress').textContent = `${collectedTraces.size} / ${keys.length}`;
  const capsule = $('#trace-capsule');
  const unlocked = collectedTraces.size === keys.length;
  capsule.hidden = !unlocked;
  $('#trace-hint').textContent = unlocked
    ? '三层已点亮 · 可继续敲键重听回应'
    : 'A 地点 · S 现场 · D 乐谱';
  if (unlocked && activePlace) {
    const country = countryLabel(activePlace);
    $('#trace-capsule-copy').textContent = spliceEnabled && activeBlendPlace
      ? `${activePlace.title}（${country}）的坐标与现场录音，和 ${activeBlendPlace.title}（${countryLabel(activeBlendPlace)}）的节奏轮廓相遇。后者被改写进前者的调式，两段录音仍分层保留。这是一次访客编排，不是两地共享传统的证据。`
      : `${activePlace.title}（${country}）：坐标标出位置，现场录音留下某一刻，乐谱则是一次有意的回应。三者相遇，生成一枚可继续改写的声景胶囊。`;
  }
}

function collectTrace(id) {
  if (!entered || !['place', 'field', 'score'].includes(id)) return;
  const firstCollection = !collectedTraces.has(id);
  if (firstCollection) {
    collectedTraces.add(id);
    updateTraceCollection();
  }
  // Every press gives a visible response; collection progress is still one-time.
  dioramaCleanup?.pulseTrace(id);
  soundBursts.push({ key: id, started: performance.now(), seed: Math.random() });
  while (soundBursts.length > 8) soundBursts.shift();
  if (soundEnabled && activePlace) {
    const degree = { place: 0, field: 2, score: 4 }[id];
    const notes = activePlace.audio.music_rule.scale_notes;
    audioEngine?.playNote(notes[degree % notes.length]);
  }
  const names = { place: '地点', field: '现场', score: '乐谱' };
  showToast(`${names[id]}线索${firstCollection ? '已点亮' : '再次回应'}`);
}

function focusGlobeOnPlace(place) {
  const point = geographicPoint(place.coordinates.latitude, place.coordinates.longitude, 1);
  const targetX = THREE.MathUtils.degToRad(place.coordinates.latitude);
  let targetY = -Math.atan2(point.x, point.z);
  globeAutoRotate = false;
  focusLocked = true;
  controls.reset();
  controls.update();
  while (targetY - world.rotation.y > Math.PI) targetY -= Math.PI * 2;
  while (targetY - world.rotation.y < -Math.PI) targetY += Math.PI * 2;
  gsap.killTweensOf(world.rotation);
  gsap.to(world.rotation, {
    x: targetX,
    y: targetY,
    z: 0,
    duration: 1.45,
    ease: 'power3.inOut',
    onUpdate: () => controls.update(),
  });
  setOrbitLabel();
}

function selectPlace(placeId) {
  const place = places.find((item) => item.id === placeId);
  if (!place) return;
  if (placePicker.open) placePicker.close();
  activePlace = place;
  selected = true;
  $('#app').classList.add('is-place-selected');
  updatePlaceCard(place);
  updateAgentTrace(place);
  renderSpliceOptions();
  $('#route-position').textContent = `${String(places.indexOf(place) + 1).padStart(2, '0')} / ${String(places.length).padStart(2, '0')}`;
  $('#place-list').querySelectorAll('.place-option').forEach((button) => {
    const active = button.dataset.placeId === place.id;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    if (active && window.matchMedia('(max-width: 680px)').matches) button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  });
  $('#enter-button').disabled = false;
  $('#globe-hint').textContent = explorationStarted
    ? `第 2 步 · ${place.title} 已对准 · 进入这段声景`
    : `${place.title} · 点击「进入」潜入微缩世界`;
  if (explorationStarted) {
    $('#place-card-step').textContent = 'STEP 02 / ENTER PLACE';
    $('#place-list-toggle').lastElementChild.textContent = '更换地点 ↗';
  }
  markerGroups.forEach((item, id) => {
    const active = id === place.id;
    item.ring.material.color.set(active ? 0xf4c88b : item.baseColor);
    gsap.killTweensOf(item.ring.scale);
    gsap.killTweensOf(item.aura.material);
    gsap.to(item.ring.scale, { x: active ? 1.62 : 1, y: active ? 1.62 : 1, z: active ? 1.62 : 1, duration: 0.55, ease: 'elastic.out(1, 0.72)' });
    gsap.to(item.aura.material, { opacity: active ? 0.38 : 0.1, duration: 0.45, ease: 'power2.out' });
  });
  focusGlobeOnPlace(place);
  if (entered) {
    updatePlaceScene(place);
    startAudio();
  }
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
function pickMarker(event) {
  if (controls.state !== -1) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(markerTargets, false)[0];
  if (hit) selectPlace(hit.object.parent.userData.placeId);
}
renderer.domElement.addEventListener('click', pickMarker);

function navigatePlace(offset) {
  const currentIndex = activePlace ? places.indexOf(activePlace) : -1;
  const nextIndex = (currentIndex + offset + places.length) % places.length;
  selectPlace(places[nextIndex].id);
}
$('#previous-place').addEventListener('click', () => navigatePlace(-1));
$('#next-place').addEventListener('click', () => navigatePlace(1));
$('#random-place').addEventListener('click', () => {
  const options = places.filter((place) => place.id !== activePlace?.id);
  const destination = options[Math.floor(Math.random() * options.length)];
  selectPlace(destination.id);
});

function resize() {
  const { width, height } = host.getBoundingClientRect();
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(host);
resize();

const fieldAudio = new Audio();
// Set CORS mode before any source URL is assigned: cross-origin Wikimedia
// samples must remain analysable after createMediaElementSource() routing.
fieldAudio.crossOrigin = 'anonymous';
fieldAudio.loop = true;
fieldAudio.preload = 'none';
fieldAudio.volume = 0;
const blendFieldAudio = new Audio();
blendFieldAudio.crossOrigin = 'anonymous';
blendFieldAudio.loop = true;
blendFieldAudio.preload = 'none';
blendFieldAudio.volume = 0;

function changeFieldRecording(place, target = fieldAudio, targetVolume = 0.1) {
  if (!target || !place) return;
  gsap.killTweensOf(target);
  const source = new URL(place.audio.field_recording, window.location.href).href;
  if (!soundEnabled || !stemState.field) {
    gsap.to(target, { volume: 0, duration: 0.16, onComplete: () => target.pause() });
    target.pause();
    if (target.src !== source) {
      target.src = source;
      target.load();
    }
    return;
  }
  if (target.src === source && !target.paused) {
    gsap.to(target, { volume: targetVolume, duration: 0.7, ease: 'power1.inOut' });
    return;
  }
  gsap.to(target, { volume: 0, duration: 0.35, onComplete: () => {
    target.pause();
    if (target.src !== source) {
      target.src = source;
      target.load();
    }
    target.currentTime = 0;
    target.play().then(() => gsap.to(target, { volume: targetVolume, duration: 1.2, ease: 'power1.inOut' })).catch(() => showToast('这段现场录音暂时无法播放；可查看来源页。'));
  } });
}

function updateAudioStatus() {
  const onCount = Object.values(stemState).filter(Boolean).length;
  $('#audio-state').classList.toggle('is-playing', soundEnabled && entered);
  $('#audio-state-label').textContent = soundEnabled
    ? `${spliceEnabled ? '两地交织' : '声音已开启'} · ${onCount}/05 音轨参与混音`
    : '点右上角开启声音 · 点击音轨可单独静音';
}

function setStemEnabled(stem, enabled) {
  if (!(stem in stemState)) return;
  stemState[stem] = enabled;
  const button = $(`#audio-state [data-stem="${stem}"]`);
  button?.setAttribute('aria-pressed', String(enabled));
  const stateLabel = button?.querySelector('.score-track__state');
  if (stateLabel) stateLabel.textContent = enabled ? 'ON' : 'MUTED';
  if (button?.classList.contains('stem-toggle')) {
    button.setAttribute('aria-label', `现场录音，${enabled ? '开启' : '关闭'}`);
  } else if (button) {
    button.setAttribute('aria-label', `${button.querySelector('.score-track__head')?.textContent}，${button.querySelector('.score-track__label')?.textContent}，${enabled ? '开启' : '关闭'}`);
  }
  dioramaCleanup?.setStemState(stem, enabled);
  if (stem === 'field' && activePlace && entered && soundEnabled) {
    if (enabled) {
      changeFieldRecording(activePlace, fieldAudio, spliceEnabled ? 0.07 : 0.1);
      if (spliceEnabled && activeBlendPlace) changeFieldRecording(activeBlendPlace, blendFieldAudio, 0.07);
    }
    else {
      gsap.killTweensOf(fieldAudio);
      gsap.to(fieldAudio, { volume: 0, duration: 0.22, onComplete: () => fieldAudio.pause() });
      gsap.killTweensOf(blendFieldAudio);
      gsap.to(blendFieldAudio, { volume: 0, duration: 0.22, onComplete: () => blendFieldAudio.pause() });
    }
  } else if (stem !== 'field') {
    audioEngine?.setStemEnabled(stem, enabled);
  }
  updateAudioStatus();
}

async function startAudio() {
  if (!activePlace || !soundEnabled) return;
  try {
    const engine = await getAudioEngine();
    await engine.start(activePlace.audio.music_rule, spliceEnabled ? activeBlendPlace?.audio.music_rule : undefined);
    $('#sound-retry').hidden = true;
    $('#resonance-status').classList.toggle('is-muted', sceneResonanceUnlocked && !soundEnabled);
    engine.connectMediaElement(fieldAudio, 'field');
    engine.connectMediaElement(blendFieldAudio, 'blend');
    Object.entries(stemState).filter(([stem]) => stem !== 'field').forEach(([stem, enabled]) => engine.setStemEnabled(stem, enabled));
    changeFieldRecording(activePlace, fieldAudio, spliceEnabled ? 0.07 : 0.1);
    if (spliceEnabled && activeBlendPlace) changeFieldRecording(activeBlendPlace, blendFieldAudio, 0.07);
    else {
      gsap.killTweensOf(blendFieldAudio);
      gsap.to(blendFieldAudio, { volume: 0, duration: 0.25, onComplete: () => blendFieldAudio.pause() });
    }
    updateAudioStatus();
  } catch {
    soundEnabled = false;
    $('#sound-toggle').setAttribute('aria-pressed', 'false');
    $('#sound-label').textContent = 'SOUND OFF';
    $('#sound-retry').hidden = !entered;
    $('#resonance-status').classList.toggle('is-muted', sceneResonanceUnlocked);
    if (sceneResonanceUnlocked) $('#resonance-status-label').textContent = '几何已闭合 · 点击开启声音听见共鸣';
    updateAudioStatus();
    showToast('浏览器没有启动声音 · 点击画面中的按钮重试');
  }
}

function applySplice() {
  if (spliceEnabled) {
    spliceEnabled = false;
    activeBlendPlace = null;
  } else {
    const selectedBlend = places.find((place) => place.id === spliceSelect.value);
    if (!selectedBlend) {
      showToast('先选一处地点，才能把两段声景编在一起。');
      return;
    }
    activeBlendPlace = selectedBlend;
    spliceEnabled = true;
  }
  renderSpliceOptions();
  dioramaCleanup?.setBlendPlace(spliceEnabled ? activeBlendPlace : null);
  updateTraceCollection();
  if (entered && soundEnabled) startAudio();
  else updateAudioStatus();
}

const waveformCanvas = $('#sonic-oscilloscope');
const waveformContext = waveformCanvas.getContext('2d', { alpha: true });
let waveformWidth = 0;
let waveformHeight = 0;
function resizeWaveform() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  waveformWidth = window.innerWidth;
  waveformHeight = window.innerHeight;
  waveformCanvas.width = Math.round(waveformWidth * dpr);
  waveformCanvas.height = Math.round(waveformHeight * dpr);
  waveformContext.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function drawWaveform() {
  if (!waveformContext) return;
  const ctx = waveformContext;
  const width = waveformWidth;
  const height = waveformHeight;
  const baseline = height * 0.88;
  const scoreData = soundEnabled && audioEngine?.started ? audioEngine.getWaveform() : null;
  const fieldData = soundEnabled && audioEngine?.started ? audioEngine.getMediaWaveform() : null;
  const stemIds = ['field', 'melody', 'response', 'harmony', 'bass'];
  const colors = [
    ['#7ad4d2', '#b3ebe1'], ['#f1c17f', '#ffe2a4'], ['#e69076', '#ffd0aa'],
    ['#a58de5', '#dfcbff'], ['#63accc', '#b1e7ee'],
  ];
  const trainEnergy = activePlace?.visual.biome === 'metro' ? (dioramaCleanup?.getTrainEnergy?.() ?? 0) : 0;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const now = performance.now();
  const levels = stemIds.map((stem) => {
    if (!stemState[stem]) return 0;
    if (!soundEnabled) return stem === 'bass' ? trainEnergy * 0.9 : 0;
    if (stem === 'field') return Math.min(1, (audioEngine?.getMediaLevel('field') ?? 0) * 9);
    return Math.min(1, Math.max((audioEngine?.getStemLevel(stem) ?? 0) * 10, stem === 'bass' ? trainEnergy * 0.9 : 0));
  });
  const activeMix = levels.reduce((sum, level) => sum + level, 0) / levels.length;
  stemIds.forEach((stem, trackIndex) => {
    const [color, highlight] = colors[trackIndex];
    const level = levels[trackIndex];
    const data = stem === 'field' ? fieldData : scoreData;
    const traceBase = baseline - trackIndex * Math.max(6, height * 0.011);
    const energy = Math.max(soundEnabled ? Math.max(level, 0.025) : 0.012, stem === 'bass' ? trainEnergy * 0.9 : 0);
    const samples = data?.length ? data : null;
    const count = Math.min(320, Math.max(120, Math.floor(width / 5)));
    ctx.beginPath();
    for (let point = 0; point <= count; point += 1) {
      const xNorm = point / count;
      const sample = samples ? samples[Math.floor(xNorm * (samples.length - 1))] || 0 : 0;
      const trainWave = stem === 'bass' ? trainEnergy * Math.exp(-(((xNorm - 0.5) / 0.12) ** 2)) * 1.3 : 0;
      const wave = (samples ? Math.abs(sample) * (0.35 + level * 0.65) : 0) + trainWave;
      const harmonic = Math.sin(xNorm * (7.5 + trackIndex * 1.7) * Math.PI * 2 + now * (0.0008 + trackIndex * 0.00011)) * 0.4
        + Math.sin(xNorm * (18 + trackIndex * 3.1) * Math.PI * 2 - now * 0.00055) * 0.16;
      const y = traceBase - (harmonic + wave) * height * (0.016 + energy * (0.12 + trackIndex * 0.018));
      if (point === 0) ctx.moveTo(width * 0.035 + xNorm * width * 0.93, y);
      else ctx.lineTo(width * 0.035 + xNorm * width * 0.93, y);
    }
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.13 + energy * 0.82;
    ctx.lineWidth = 0.8 + energy * 1.4;
    ctx.shadowColor = highlight;
    ctx.shadowBlur = 8 + energy * 24;
    ctx.stroke();
    // A soft underglow turns each voice into a topographic ribbon.
    ctx.globalAlpha = 0.045 + energy * 0.13;
    ctx.lineWidth = 6 + energy * 22;
    ctx.shadowBlur = 15 + energy * 30;
    ctx.stroke();
  });
  soundBursts.forEach((burst) => {
    const age = (now - burst.started) / 1000;
    if (age > 2.1) return;
    const centerX = width * ({ place: 0.28, field: 0.52, score: 0.76 }[burst.key] + (burst.seed - 0.5) * 0.06);
    const centerY = baseline - 16 - age * 42;
    const radius = 4 + age * 54;
    ctx.globalAlpha = Math.max(0, 1 - age / 2.1);
    ctx.strokeStyle = burst.key === 'field' ? '#8ae3d6' : '#ffd18b';
    ctx.lineWidth = 1.2;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.ellipse(centerX, centerY, radius * 1.8, radius * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * Math.PI * 2 + age * 2;
      ctx.fillStyle = '#ffe1ab';
      ctx.beginPath(); ctx.arc(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius * 0.44, Math.max(0.8, 2.2 - age), 0, Math.PI * 2); ctx.fill();
    }
  });
  for (let i = soundBursts.length - 1; i >= 0; i -= 1) if (now - soundBursts[i].started > 2100) soundBursts.splice(i, 1);
  $('#sonic-oscilloscope').classList.toggle('has-signal', soundEnabled && activeMix > 0.008);
  dioramaCleanup?.setStemLevels(Object.fromEntries(stemIds.map((id, index) => [id, levels[index]])));
  ctx.restore();
}
function updateLiveStemDisplay(time) {
  if (!$('#immersive-panel').open) return;
  document.querySelectorAll('.score-track').forEach((track) => {
    const stem = track.dataset.stem;
    const live = soundEnabled && audioEngine?.started && stemState[stem];
    const energy = live ? Math.max(0, Math.min(1, audioEngine.getStemLevel(stem) * 7)) : 0;
    track.classList.toggle('is-live', Boolean(live));
    track.querySelectorAll('.score-track__bars i').forEach((bar, index) => {
      const authored = Number(bar.dataset.scoreLevel ?? 0.06);
      const rhythmicPulse = 0.42 + (0.58 * (0.5 + 0.5 * Math.sin(time * (0.009 + index * 0.00004) + index * 1.71)));
      const movingLevel = live ? energy * rhythmicPulse : 0;
      bar.style.setProperty('--live-level', String(Math.max(authored * 0.25, movingLevel)));
    });
  });
}
resizeWaveform();
window.addEventListener('resize', resizeWaveform, { passive: true });

async function enterPlace() {
  if (!activePlace) {
    selectPlace(places[0].id);
  }
  if (entered) return;
  const markerGroup = markerGroups.get(activePlace.id);
  const markerWorld = markerGroup.marker.getWorldPosition(new THREE.Vector3());
  const travelDirection = markerWorld.clone().normalize();
  const canvasBounds = host.getBoundingClientRect();
  const immersion = $('#immersion');
  const immersionBounds = immersion.getBoundingClientRect();
  const projectedMarker = markerWorld.clone().project(camera);
  const anchorX = THREE.MathUtils.clamp(((canvasBounds.left + (projectedMarker.x + 1) * canvasBounds.width / 2 - immersionBounds.left) / immersionBounds.width) * 100, 8, 92);
  const anchorY = THREE.MathUtils.clamp(((canvasBounds.top + (1 - projectedMarker.y) * canvasBounds.height / 2 - immersionBounds.top) / immersionBounds.height) * 100, 8, 92);
  entered = true;
  $('#app').classList.add('is-immersed');
  immersion.classList.add('is-open');
  immersion.setAttribute('aria-hidden', 'false');
  $('#immersive-panel').open = false;
  updatePlaceScene(activePlace);
  if (activePlace.visual.backdrop_video) $('#immersion-film').play().catch(() => {});
  Object.entries(stemState).forEach(([stem, enabled]) => {
    $(`#audio-state [data-stem="${stem}"]`)?.setAttribute('aria-pressed', String(enabled));
  });
  updateAudioStatus();
  const targetPosition = travelDirection.multiplyScalar(2.42);
  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(world.scale);
  gsap.set(immersion, { clipPath: `circle(0% at ${anchorX}% ${anchorY}%)`, opacity: 0 });
  gsap.to(markerGroup.ring.scale, { x: 2.25, y: 2.25, z: 2.25, duration: 0.72, ease: 'power3.out' });
  gsap.to(markerGroup.aura.material, { opacity: 0.78, duration: 0.62, ease: 'power2.out' });
  const entryTimeline = gsap.timeline({
    onComplete: () => {
      gsap.set(immersion, { clearProps: 'clipPath' });
      world.scale.setScalar(1);
    },
  });
  entryTimeline.to(camera.position, {
    x: targetPosition.x,
    y: targetPosition.y,
    z: targetPosition.z,
    duration: 1.34,
    ease: 'power3.in',
    onUpdate: () => camera.lookAt(0, 0, 0),
  }, 0);
  entryTimeline.to(world.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 1.08, ease: 'power2.in' }, 0);
  entryTimeline.to(immersion, { clipPath: `circle(155% at ${anchorX}% ${anchorY}%)`, duration: 1.46, ease: 'power2.inOut' }, 0.12);
  entryTimeline.to(immersion, { opacity: 1, duration: 0.44, ease: 'power2.out' }, 0.58);
  if (soundEnabled) {
    $('#sound-retry').hidden = true;
    startAudio();
  }
  else {
    // Entering a soundscape is an explicit user gesture, so use it to unlock
    // audio under browser autoplay policies instead of leaving a silent score.
    soundEnabled = true;
    $('#sound-toggle').setAttribute('aria-pressed', 'true');
    $('#sound-label').textContent = 'SOUND ON';
    $('#sound-retry').hidden = true;
    await startAudio();
  }
}

function returnToOrbit() {
  if (!entered) return;
  entered = false;
  $('#app').classList.remove('is-immersed');
  const immersion = $('#immersion');
  gsap.to(immersion, { opacity: 0, duration: 0.42, ease: 'power2.in', onComplete: () => {
    immersion.classList.remove('is-open');
    immersion.setAttribute('aria-hidden', 'true');
    dioramaCleanup?.();
    dioramaCleanup = null;
    $('#diorama-canvas').replaceChildren();
  } });
  gsap.killTweensOf(fieldAudio);
  fieldAudio.pause();
  fieldAudio.volume = 0;
  $('#immersion-film').pause();
  gsap.killTweensOf(blendFieldAudio);
  blendFieldAudio.pause();
  blendFieldAudio.volume = 0;
  audioEngine?.stop();
  updateAudioStatus();
  gsap.killTweensOf(world.scale);
  gsap.to(world.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'power2.out' });
  if (activePlace) {
    const markerGroup = markerGroups.get(activePlace.id);
    gsap.to(markerGroup.ring.scale, { x: 1.62, y: 1.62, z: 1.62, duration: 0.5, ease: 'power2.out' });
    gsap.to(markerGroup.aura.material, { opacity: 0.38, duration: 0.5, ease: 'power2.out' });
  }
  focusLocked = false;
  globeAutoRotate = true;
  setOrbitLabel();
  gsap.to(camera.position, { x: 0, y: 0.12, z: 6.35, duration: 1.15, ease: 'power3.inOut', onUpdate: () => camera.lookAt(0, 0, 0) });
}

$('#begin-button').addEventListener('click', () => {
  const stage = $('.globe-stage');
  const card = $('#place-card');
  const firstRects = [stage, card].map((element) => element.getBoundingClientRect());
  explorationStarted = true;
  $('#app').classList.add('is-exploring');
  $('#app').classList.remove('is-place-selected');
  $('#intro-expand').hidden = false;
  $('#place-card-step').textContent = 'STEP 01 / CHOOSE A PLACE';
  $('#place-list-toggle').lastElementChild.textContent = '选择地点 ↗';
  $('#globe-hint').textContent = '第 1 步 · 点击地球光点，或从地点清单选择';
  focusLocked = false;
  globeAutoRotate = true;
  gsap.to(camera.position, { z: 5.65, duration: 1.15, ease: 'power3.inOut' });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    requestAnimationFrame(() => {
      [stage, card].forEach((element, index) => {
        const first = firstRects[index];
        const last = element.getBoundingClientRect();
        const dx = first.left + first.width / 2 - last.left - last.width / 2;
        const dy = first.top + first.height / 2 - last.top - last.height / 2;
        gsap.fromTo(element, {
          x: dx,
          y: dy,
          scaleX: Math.max(0.72, first.width / last.width),
          scaleY: Math.max(0.72, first.height / last.height),
          transformOrigin: '50% 50%',
        }, {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.95,
          ease: 'power3.inOut',
          onComplete: () => gsap.set(element, { clearProps: 'transform' }),
        });
      });
    });
  }
  setOrbitLabel();
});
$('#intro-expand').addEventListener('click', () => {
  const expanded = $('#app').classList.toggle('is-intro-expanded');
  $('#intro-expand').setAttribute('aria-expanded', String(expanded));
  $('#intro-expand').textContent = expanded ? '收起简介 −' : '项目简介 +';
});
$('#enter-button').addEventListener('click', enterPlace);
$('#mobile-enter-button').addEventListener('click', enterPlace);
$('#return-button').addEventListener('click', returnToOrbit);
$('#lens-toggle').addEventListener('click', () => {
  artistLensEnabled = !artistLensEnabled;
  dioramaCleanup?.setArtistLens(artistLensEnabled);
  const button = $('#lens-toggle');
  button.setAttribute('aria-pressed', String(artistLensEnabled));
  $('#lens-toggle-label').textContent = artistLensEnabled
    ? `形式转译 · ${activePlace?.art_direction.lens_name ?? '原创参照'}`
    : `现场视角 · ${activePlace?.art_direction.lens_name ?? '原始视角'}`;
  showToast(artistLensEnabled ? '启用形式参照 · 原创场景转译' : '返回现场视角');
});
$('#scene-action-button').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const action = button.dataset.action;
  if (!action) return;
  const active = button.getAttribute('aria-pressed') !== 'true';
  dioramaCleanup?.sceneAction(action, active);
  if (activePlace && action === 'train') {
    showToast(active ? '列车驶过 · 轨道进入乐谱' : '列车停靠');
    if (active && soundEnabled) audioEngine?.playNote(activePlace.audio.music_rule.scale_notes[2]);
  } else if (activePlace && action === 'lantern') {
    showToast(active ? '灯笼点亮 · 水面开始回应' : '灯笼熄灭');
    if (soundEnabled) audioEngine?.playNote(activePlace.audio.music_rule.scale_notes[4]);
  } else if (activePlace && action === 'beacon') {
    showToast(active ? '灯塔开始扫描 · 冰晶折射出一道泛音' : '灯塔光束停留在冰晶上');
    if (active && soundEnabled) audioEngine?.playNote(activePlace.audio.music_rule.scale_notes[2]);
  } else if (activePlace && action === 'resonator') {
    showToast(active ? (activePlace.art_direction.mechanism_on ?? '声景已唤醒') : (activePlace.art_direction.mechanism_off ?? '声景回到静息'));
    if (active && soundEnabled) audioEngine?.playNote(activePlace.audio.music_rule.scale_notes[3]);
  }
  button.setAttribute('aria-pressed', String(active));
  button.textContent = active
    ? `Ⅱ ${activePlace?.art_direction.mechanism_on ?? '声景已唤醒'} · 再按复位`
    : (activePlace?.art_direction.mechanism_label ?? '✦ 唤醒声景');
});
$('#audio-state').addEventListener('click', (event) => {
  const button = event.target.closest('[data-stem]');
  if (!button) return;
  setStemEnabled(button.dataset.stem, button.getAttribute('aria-pressed') !== 'true');
});
$('#splice-toggle').addEventListener('click', applySplice);
spliceSelect.addEventListener('change', () => {
  if (!spliceEnabled) return;
  activeBlendPlace = places.find((place) => place.id === spliceSelect.value) ?? null;
  if (!activeBlendPlace) spliceEnabled = false;
  renderSpliceOptions();
  updateTraceCollection();
  if (entered && soundEnabled) startAudio();
});

function setAboutTab(tabName, focus = false) {
  const selectedTab = document.querySelector(`[data-about-tab="${tabName}"]`);
  if (!selectedTab) return;
  document.querySelectorAll('[data-about-tab]').forEach((tab) => {
    const active = tab === selectedTab;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && focus) tab.focus();
  });
  document.querySelectorAll('.about-panel').forEach((panel) => {
    panel.hidden = panel.id !== selectedTab.getAttribute('aria-controls');
  });
}
function openAgentDrawer(tabName = 'principles') {
  setAboutTab(tabName);
  $('#app').classList.add('is-agent-open');
  $('#agent-pipeline-toggle').setAttribute('aria-expanded', 'true');
  $('#agent-scrim').setAttribute('aria-hidden', 'false');
  $('#agent-drawer').focus();
}
function closeAgentDrawer() {
  $('#app').classList.remove('is-agent-open');
  $('#agent-pipeline-toggle').setAttribute('aria-expanded', 'false');
  $('#agent-scrim').setAttribute('aria-hidden', 'true');
  $('#agent-pipeline-toggle').focus();
}
$('#agent-pipeline-toggle').addEventListener('click', () => {
  if ($('#app').classList.contains('is-agent-open')) closeAgentDrawer();
  else openAgentDrawer();
});
$('#agent-drawer-close').addEventListener('click', closeAgentDrawer);
$('#agent-scrim').addEventListener('click', (event) => { if (event.target.id === 'agent-scrim') closeAgentDrawer(); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#app').classList.contains('is-agent-open')) closeAgentDrawer();
});
$('#pipeline-recording').addEventListener('click', (event) => event.stopPropagation());
document.querySelectorAll('[data-about-tab]').forEach((tab) => {
  tab.addEventListener('click', () => setAboutTab(tab.dataset.aboutTab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const tabs = [...document.querySelectorAll('[data-about-tab]')];
    const current = tabs.indexOf(tab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    setAboutTab(tabs[next].dataset.aboutTab, true);
  });
});
$('[data-stem="field"]').setAttribute('aria-pressed', 'true');
updateAudioStatus();
$('#sound-toggle').addEventListener('click', async (event) => {
  soundEnabled = !soundEnabled;
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(soundEnabled));
  $('#sound-label').textContent = soundEnabled ? 'SOUND ON' : 'SOUND OFF';
  if (sceneResonanceUnlocked) {
    $('#resonance-status').classList.toggle('is-muted', !soundEnabled);
    $('#resonance-status-label').textContent = soundEnabled
      ? '几何闭合 · 声学谐振已解锁'
      : '几何已闭合 · 点击 SOUND ON 听见共鸣';
  }
  if (soundEnabled && entered) {
    $('#sound-retry').hidden = true;
    await startAudio();
  }
  else {
    gsap.killTweensOf(fieldAudio);
    gsap.to(fieldAudio, { volume: 0, duration: 0.55, onComplete: () => fieldAudio.pause() });
    gsap.killTweensOf(blendFieldAudio);
    gsap.to(blendFieldAudio, { volume: 0, duration: 0.55, onComplete: () => blendFieldAudio.pause() });
    audioEngine?.stop();
    if (entered) $('#sound-retry').hidden = false;
    if (sceneResonanceUnlocked) $('#resonance-status-label').textContent = '几何已闭合 · 点击开启声音听见共鸣';
    updateAudioStatus();
  }
});
$('#sound-retry').addEventListener('click', async () => {
  soundEnabled = true;
  $('#sound-toggle').setAttribute('aria-pressed', 'true');
  $('#sound-label').textContent = 'SOUND ON';
  if (sceneResonanceUnlocked) $('#resonance-status-label').textContent = '几何闭合 · 声学谐振已解锁';
  await startAudio();
});
$('#splice-shortcut').addEventListener('click', () => {
  const panel = $('#immersive-panel');
  panel.open = true;
  $('.splice-control').open = true;
  requestAnimationFrame(() => panel.scrollTo({ top: panel.scrollHeight, behavior: 'smooth' }));
});

const guideSlides = [
  {
    kicker: '01 / THE IDEA',
    art: 'earth',
    artLabel: 'NINE LOCATIONS / ONE LISTENING ATLAS',
    title: '有些地方，<br /><em>是用声音记住的。</em>',
    copy: '灵感源自《旅行者号金唱片》与声景生态学。九处公开地点的现场录音、原创乐谱与艺术形式参照，汇成一颗可探索的声景地球。',
  },
  {
    kicker: '02 / ROTATE TO TUNE',
    art: 'tuning',
    artLabel: 'VIEWPOINT ALIGNMENT / RESONANCE UNLOCK',
    title: '旋转视角，<br /><em>唤醒声学谐振。</em>',
    copy: '拖动微缩世界，让错位的桥段在视线中闭合。对齐后，接缝亮起，一枚和弦回应你的动作。',
  },
  {
    kicker: '03 / FOLD TWO PLACES',
    art: 'fold',
    artLabel: 'TWO PLACES / ONE SPATIAL SCORE',
    title: '把两处地点，<br /><em>折叠进同一首诗。</em>',
    copy: '任选第二处地点：两种地貌沿中轴切成左右半景，在同一座浮岛相接。第二地点的节奏进入主地点调式，现场录音仍分层保留。',
  },
];
const onboarding = $('#onboarding');
let guideIndex = 0;
function renderGuideStep(index) {
  guideIndex = Math.max(0, Math.min(guideSlides.length - 1, index));
  const slide = guideSlides[guideIndex];
  $('#onboarding-kicker').textContent = slide.kicker;
  $('#onboarding-art').className = `onboarding__art onboarding__art--${slide.art}`;
  $('#onboarding-art-label').textContent = slide.artLabel;
  $('#onboarding-title').innerHTML = slide.title;
  $('#onboarding-copy').textContent = slide.copy;
  $('#onboarding-back').disabled = guideIndex === 0;
  $('#onboarding-next').innerHTML = guideIndex === guideSlides.length - 1
    ? '✦ 激活声音并开始探索'
    : '下一页 <span>↗</span>';
  document.querySelectorAll('[data-guide-step]').forEach((button, buttonIndex) => {
    button.classList.toggle('is-active', buttonIndex === guideIndex);
    if (buttonIndex === guideIndex) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}
function closeOnboarding() {
  if (onboarding.open) onboarding.close();
  try { localStorage.setItem('echo-strata-guide-seen', '1'); } catch {}
}
async function activateSoundFromGuide() {
  closeOnboarding();
  try {
    const engine = await getAudioEngine();
    await engine.unlock();
    soundEnabled = true;
    $('#sound-toggle').setAttribute('aria-pressed', 'true');
    $('#sound-label').textContent = 'SOUND ON';
    updateAudioStatus();
    if (entered && activePlace) await startAudio();
    showToast('声音引擎已就绪 · 选择地点进入声景');
  } catch {
    soundEnabled = false;
    $('#sound-toggle').setAttribute('aria-pressed', 'false');
    $('#sound-label').textContent = 'SOUND OFF';
    showToast('声音暂未启动 · 进入后可再次开启');
  }
}
$('#onboarding-back').addEventListener('click', () => renderGuideStep(guideIndex - 1));
$('#onboarding-next').addEventListener('click', () => {
  if (guideIndex < guideSlides.length - 1) renderGuideStep(guideIndex + 1);
  else activateSoundFromGuide();
});
$('#onboarding-skip').addEventListener('click', closeOnboarding);
$('#onboarding-about').addEventListener('click', () => {
  closeOnboarding();
  openAgentDrawer('principles');
});
document.querySelectorAll('[data-guide-step]').forEach((button) => {
  button.addEventListener('click', () => renderGuideStep(Number(button.dataset.guideStep)));
});
onboarding.addEventListener('cancel', (event) => { event.preventDefault(); closeOnboarding(); });
document.addEventListener('keydown', (event) => {
  if (!onboarding.open || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  renderGuideStep(guideIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
renderGuideStep(0);
try {
  if (localStorage.getItem('echo-strata-guide-seen') !== '1') onboarding.showModal();
} catch { onboarding.showModal(); }

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  const rawLevel = soundEnabled && audioEngine?.started ? audioEngine.getLevel() : 0;
  const level = Math.max(0, Math.min(1, Math.sqrt(Math.max(0, rawLevel))));
  if (entered && dioramaCleanup) dioramaCleanup.setAudioLevel(level);
  $('#sound-level-fill').style.transform = `scaleX(${level})`;
  $('#sound-level-value').textContent = soundEnabled ? `${Math.round(level * 100)}%` : '—';
  drawWaveform();
  updateLiveStemDisplay(performance.now());
  const pulse = 1 + Math.sin(performance.now() * 0.0022) * 0.07;
  if (globeAutoRotate && !focusLocked) world.rotation.y += 0.00038;
  markerGroups.forEach(({ marker }) => marker.scale.setScalar(pulse));
  updateCoordinateCallout();
  stars.rotation.y += 0.000035;
  renderer.render(scene, camera);
}
animate();
setOrbitLabel();
controls.addEventListener('start', () => { if (globeAutoRotate) { globeAutoRotate = false; setOrbitLabel(); } });
window.addEventListener('keydown', (event) => {
  if (entered && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) {
    const traceKey = { a: 'place', s: 'field', d: 'score' }[event.key.toLowerCase()];
    if (traceKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      collectTrace(traceKey);
    }
  }
  if (event.key !== 'Escape') return;
  if ($('#app').classList.contains('is-agent-open')) closeAgentDrawer();
  else returnToOrbit();
});
document.querySelectorAll('[data-trace-key]').forEach((button) => {
  button.addEventListener('click', () => collectTrace(button.dataset.traceKey));
});
