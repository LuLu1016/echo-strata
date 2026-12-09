import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { gsap } from 'gsap';

const palettes = {
  coast: { sea: 0x102b3b, ground: 0x607f83, strata: [0x183c50, 0x315d68, 0x9ac9c4], glow: 0x87eee2, warm: 0xd6aa75 },
  garden: { sea: 0x121d36, ground: 0x687a67, strata: [0x29344c, 0x485c5a, 0x9aab84], glow: 0xa8d7ba, warm: 0xe9b981 },
  metro: { sea: 0x10151d, ground: 0x3c4850, strata: [0x202a33, 0x39434b, 0x78817d], glow: 0x8bbcc5, warm: 0xe0ad75 },
  atlantic: { sea: 0x102b3b, ground: 0x748986, strata: [0x1b3d4c, 0x45616a, 0xb7b99f], glow: 0x9de4db, warm: 0xe5b878 },
  mountain: { sea: 0x162c3d, ground: 0x6b806c, strata: [0x213a4e, 0x405968, 0xa5b291], glow: 0x9bd9cc, warm: 0xe7bc7e },
  island: { sea: 0x123744, ground: 0x438178, strata: [0x1c4753, 0x32716e, 0x74b78e], glow: 0x78efe0, warm: 0xe9bb73 },
  rainforest: { sea: 0x102b2b, ground: 0x567d62, strata: [0x173a39, 0x315e50, 0x91a477], glow: 0x9be4b3, warm: 0xd6c17b },
  highland: { sea: 0x172b3b, ground: 0x798678, strata: [0x23394b, 0x4c6471, 0xb0ad8f], glow: 0xa9e2d7, warm: 0xf1c779 },
  plaza: { sea: 0x20243a, ground: 0x77778a, strata: [0x292e47, 0x55576f, 0xb9a887], glow: 0x86dbe0, warm: 0xeac17e },
};

function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.12, flatShading: true, ...extra });
}

function makeIsland(palette) {
  const group = new THREE.Group();
  const sides = 11;
  const outer = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = (i / sides) * Math.PI * 2;
    const jitter = 0.82 + 0.15 * Math.sin(i * 7.3) + 0.05 * Math.cos(i * 3.1);
    outer.push(new THREE.Vector3(Math.cos(angle) * 1.72 * jitter, 0.12 + 0.16 * Math.sin(i * 2.6), Math.sin(angle) * 1.28 * jitter));
  }
  const vertices = [];
  const colors = [];
  const baseColor = new THREE.Color(palette.ground);
  for (let i = 0; i < sides; i += 1) {
    const next = (i + 1) % sides;
    vertices.push(0, 0.34, 0, outer[i].x, outer[i].y, outer[i].z, outer[next].x, outer[next].y, outer[next].z);
    const shade = 0.82 + ((i * 37) % 5) * 0.055;
    for (let j = 0; j < 3; j += 1) colors.push(baseColor.r * shade, baseColor.g * shade, baseColor.b * shade);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const top = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true, side: THREE.DoubleSide }));
  group.add(top);
  const lower = new THREE.Mesh(new THREE.DodecahedronGeometry(1.28, 1), mat(palette.strata[0]));
  lower.scale.set(1.33, 0.42, 1.02);
  lower.position.y = -0.32;
  group.add(lower);
  [0, 1].forEach((layer) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.48 - layer * 0.17, 0.045, 5, 11), mat(palette.strata[layer + 1], { emissive: palette.glow, emissiveIntensity: 0.11 }));
    band.rotation.x = Math.PI / 2;
    band.scale.set(1, 0.78, 1);
    band.position.y = -0.3 - layer * 0.14;
    group.add(band);
  });
  const sea = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.018, 4, 96), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.52 }));
  sea.rotation.x = Math.PI / 2;
  sea.scale.set(1.12, 0.8, 1);
  sea.position.y = -0.64;
  group.add(sea);
  return group;
}

function addCrystal(parent, x, y, z, color, scale = 1) {
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.18 * scale, 0), mat(color, { emissive: color, emissiveIntensity: 0.42, metalness: 0.3, roughness: 0.28 }));
  crystal.position.set(x, y, z);
  crystal.rotation.set(0.2, 0.4, 0.13);
  parent.add(crystal);
}

function addTree(parent, x, z, scale = 1, tint = 0x829b83) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.04 * scale, 0.32 * scale, 5), mat(0x554c43));
  trunk.position.y = 0.19 * scale;
  tree.add(trunk);
  for (let i = 0; i < 3; i += 1) {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19 * scale * (1 - i * 0.15), 0), mat(new THREE.Color(tint).offsetHSL(0, 0, i * 0.025)));
    crown.position.set((i % 2) * 0.045 * scale, (0.35 + i * 0.14) * scale, (i - 1) * 0.025 * scale);
    tree.add(crown);
  }
  tree.position.set(x, 0.31, z);
  parent.add(tree);
}

function addPagoda(parent, palette) {
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.17, 0.45), mat(0x857866));
  base.position.set(-0.15, 0.48, -0.1);
  parent.add(base);
  for (let level = 0; level < 3; level += 1) {
    const width = 0.62 - level * 0.14;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(width * 0.78, 0.16, 4), mat(level === 0 ? palette.warm : 0x29304a));
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-0.15, 0.66 + level * 0.26, -0.1);
    parent.add(roof);
    if (level < 2) {
      const body = new THREE.Mesh(new THREE.BoxGeometry(width * 0.61, 0.2, width * 0.61), mat(0xdbc7a6));
      body.position.set(-0.15, 0.81 + level * 0.26, -0.1);
      parent.add(body);
    }
  }
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.28, 5), mat(palette.warm, { emissive: palette.warm, emissiveIntensity: 0.35 }));
  finial.position.set(-0.15, 1.43, -0.1);
  parent.add(finial);
}

function addTorii(parent, palette) {
  const vermilion = mat(0xa44c55, { emissive: palette.warm, emissiveIntensity: 0.08 });
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.86, 0.09), vermilion);
  const right = left.clone();
  left.position.set(0.84, 0.76, -0.48);
  right.position.set(1.24, 0.76, -0.48);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.13), vermilion);
  lintel.position.set(1.04, 1.18, -0.48);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.07, 0.17), mat(palette.warm));
  cap.position.set(1.04, 1.28, -0.48);
  parent.add(left, right, lintel, cap);
}

function addStoneLantern(parent) {
  const lantern = new THREE.Group();
  const stone = mat(0xb1aa98, { roughness: 0.9 });
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.08, 0.19), stone);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.056, 0.27, 5), stone);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.2), stone);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.12, 4), stone);
  foot.position.y = 0.04;
  post.position.y = 0.17;
  housing.position.y = 0.36;
  cap.position.y = 0.49;
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffcf83, transparent: true, opacity: 0.68 }));
  light.position.set(0, 0.36, 0.11);
  lantern.add(foot, post, housing, cap, light);
  lantern.position.set(-1.04, 0.39, -0.3);
  lantern.userData.action = 'lantern';
  lantern.userData.light = light;
  parent.add(lantern);
  return lantern;
}

function addBridgeAndPond(parent, palette) {
  const pond = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshPhysicalMaterial({ color: 0x345565, metalness: 0.55, roughness: 0.18, clearcoat: 0.92, clearcoatRoughness: 0.08, transparent: true, opacity: 0.88 }));
  pond.name = 'reflective-pond-lens';
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(1.25, 0.7, 1);
  pond.position.set(0.1, 0.37, 0.68);
  parent.add(pond);
  const ripples = [];
  for (let i = 0; i < 3; i += 1) {
    const ripple = new THREE.Mesh(new THREE.TorusGeometry(0.14 + i * 0.08, 0.008, 4, 40), new THREE.MeshBasicMaterial({ color: i === 1 ? palette.warm : palette.glow, transparent: true, opacity: 0.0, depthWrite: false }));
    ripple.rotation.x = Math.PI / 2;
    ripple.scale.set(1.25, 0.7, 1);
    ripple.position.set(0.1, 0.39 + i * 0.002, 0.68);
    parent.add(ripple);
    ripples.push(ripple);
  }
  for (let i = 0; i < 7; i += 1) {
    const step = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115, 0), mat(i % 2 ? 0xb1a892 : 0x899283));
    step.scale.set(1.15, 0.26, 0.76);
    step.position.set(-0.85 + i * 0.28, 0.4, 0.9 + Math.sin(i * 0.52) * 0.17);
    parent.add(step);
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.055, 5, 24, Math.PI), mat(0xb99270));
  bridge.rotation.set(0, Math.PI / 2, Math.PI / 2);
  bridge.scale.set(1.25, 0.72, 1);
  bridge.position.set(0.23, 0.49, 0.67);
  parent.add(bridge);
  const koi = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 5), mat(palette.warm));
  koi.rotation.z = Math.PI / 2;
  koi.position.set(0.03, 0.41, 0.71);
  parent.add(koi);
  return { pond, ripples };
}

function addChimesAndFireflies(parent, palette) {
  const chimeRoot = new THREE.Group();
  chimeRoot.position.set(0.68, 1.35, -0.22);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 5, 24), mat(palette.warm, { emissive: palette.warm, emissiveIntensity: 0.26 }));
  chimeRoot.add(loop);
  for (let i = 0; i < 5; i += 1) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24 + (i % 3) * 0.07, 5), mat(0xbfc8bc, { metalness: 0.72 }));
    rod.position.set(Math.cos(i * 1.26) * 0.14, -0.15 - (i % 2) * 0.03, Math.sin(i * 1.26) * 0.14);
    chimeRoot.add(rod);
  }
  parent.add(chimeRoot);
  for (let i = 0; i < 12; i += 1) {
    const firefly = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), new THREE.MeshBasicMaterial({ color: i % 3 ? palette.glow : palette.warm, transparent: true, opacity: 0.84 }));
    const angle = i * 2.4;
    firefly.position.set(Math.cos(angle) * (0.72 + (i % 3) * 0.16), 0.55 + (i % 4) * 0.2, Math.sin(angle) * 0.76);
    parent.add(firefly);
  }
}

function addMetro(parent, palette) {
  const city = new THREE.Group();
  parent.add(city);
  const wallMaterial = [0x27313d, 0x303640, 0x3a3a42, 0x253341, 0x383b43, 0x2c3440].map((color) => mat(color, { roughness: 0.9, metalness: 0.04 }));
  const trimMaterial = mat(0x58616a, { roughness: 0.78, metalness: 0.14 });
  const recessMaterial = mat(0x101720, { roughness: 0.95, metalness: 0.02 });
  const warmWindowMaterial = new THREE.MeshStandardMaterial({ color: 0xffbd70, emissive: 0xff8b3d, emissiveIntensity: 0.32, roughness: 0.68, metalness: 0.02 });
  const coolWindowMaterial = new THREE.MeshStandardMaterial({ color: 0x788c92, emissive: 0x4e9ba7, emissiveIntensity: 0.035, roughness: 0.86 });
  const windowPanes = [];
  const buildingGroups = [];
  const supportGroups = [];

  const streetBase = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.045, 1.72), mat(0x202a31, { roughness: 0.88, metalness: 0.06 }));
  streetBase.position.set(0, 0.37, 0.03);
  city.add(streetBase);
  const wetStreet = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.012, 0.53), new THREE.MeshStandardMaterial({ color: 0x151d25, roughness: 0.34, metalness: 0.25, transparent: true, opacity: 0.76 }));
  wetStreet.position.set(0, 0.4, 0.1);
  city.add(wetStreet);

  const buildings = [
    [-0.91, -0.38, 0.32, 0.56, 0.31], [-0.57, 0.4, 0.35, 0.52, 0.32],
    [-0.22, -0.4, 0.3, 0.66, 0.34], [0.18, 0.4, 0.31, 0.56, 0.32],
    [0.55, -0.36, 0.35, 0.63, 0.34], [0.91, 0.39, 0.3, 0.48, 0.31],
  ];
  buildings.forEach(([x, z, width, height, depth], buildingIndex) => {
    const building = new THREE.Group();
    building.position.set(x, 0.4, z);
    city.add(building);
    buildingGroups.push({ group: building, baseY: building.position.y, phase: buildingIndex * 1.7 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMaterial[buildingIndex]);
    wall.position.y = height / 2;
    building.add(wall);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.035, 0.025, depth + 0.035), trimMaterial);
    roof.position.y = height + 0.012;
    building.add(roof);
    // Parapet edges establish a roofline and help the blocks read as buildings.
    [-1, 1].forEach((side) => {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.055, depth + 0.025), trimMaterial);
      parapet.position.set(side * (width / 2 - 0.015), height + 0.047, 0);
      building.add(parapet);
    });
    const floors = Math.max(2, Math.floor(height / 0.14));
    const columns = width > 0.33 ? 3 : 2;
    for (let floor = 0; floor < floors; floor += 1) {
      const y = 0.075 + floor * ((height - 0.13) / floors);
      for (let col = 0; col < columns; col += 1) {
        const wx = -width * 0.31 + col * (width * 0.31);
        const ww = Math.min(0.075, width * 0.24);
        const wh = Math.min(0.07, height / (floors + 1) * 0.68);
        // Dark inset first, then a smaller pane and sill: the amber light sits inside a recess.
        const recess = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.025, wh + 0.024, 0.012), recessMaterial);
        recess.position.set(wx, y, depth / 2 + 0.006);
        building.add(recess);
        const paneMaterial = ((buildingIndex + floor + col * 2) % 4 === 0) ? warmWindowMaterial : coolWindowMaterial;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.008), paneMaterial.clone());
        pane.position.set(wx, y, depth / 2 + 0.014);
        pane.userData.baseIntensity = paneMaterial.emissiveIntensity;
        pane.userData.worldX = x + wx;
        building.add(pane);
        windowPanes.push(pane);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.018, 0.009, 0.022), trimMaterial);
        sill.position.set(wx, y - wh / 2 - 0.009, depth / 2 + 0.019);
        building.add(sill);
      }
      const floorBand = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.008, 0.012), trimMaterial);
      floorBand.position.set(0, 0.045 + floor * (height / floors), depth / 2 + 0.008);
      building.add(floorBand);
    }
    if ([0, 3, 5].includes(buildingIndex)) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.095), mat(0x59616a, { roughness: 0.82, metalness: 0.2 }));
      ac.position.set(width * 0.26, height + 0.065, -depth * 0.12);
      building.add(ac);
      for (let vent = 0; vent < 3; vent += 1) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.004, 0.003), mat(0x9aa1a1, { roughness: 0.65, metalness: 0.32 }));
        line.position.set(ac.position.x, ac.position.y - 0.012 + vent * 0.013, depth * 0.5 + 0.049);
        building.add(line);
      }
    }
    if ([0, 4].includes(buildingIndex)) {
      const tank = new THREE.Group();
      const tankColor = mat(0x594c44, { roughness: 0.86, metalness: 0.08 });
      const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.12, 10), tankColor);
      tankBody.position.y = 0.13;
      tank.add(tankBody);
      const tankTop = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.018, 10), mat(0x786554, { roughness: 0.78 }));
      tankTop.position.y = 0.198;
      tank.add(tankTop);
      for (let leg = 0; leg < 4; leg += 1) {
        const angle = leg * Math.PI / 2 + Math.PI / 4;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.014), tankColor);
        post.position.set(Math.cos(angle) * 0.076, 0.035, Math.sin(angle) * 0.076);
        tank.add(post);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.11, 0.006), mat(0x967a5b, { roughness: 0.82 }));
        slat.position.set(Math.cos(angle) * 0.108, 0.13, Math.sin(angle) * 0.108);
        tank.add(slat);
      }
      tank.position.set(-width * 0.18, height + 0.035, 0);
      building.add(tank);
    }
  });

  // Elevated 7 train: twin steel rails, closely spaced ties, cross girders and X-braced bents.
  const steel = mat(0x687783, { roughness: 0.33, metalness: 0.86 });
  const darkSteel = mat(0x303e48, { roughness: 0.55, metalness: 0.68 });
  const concrete = mat(0x59616a, { roughness: 0.92, metalness: 0.02 });
  const deckY = 0.91;
  const girder = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.07, 0.48), darkSteel);
  girder.position.set(0, deckY - 0.08, -0.02);
  city.add(girder);
  for (let railIndex = 0; railIndex < 2; railIndex += 1) {
    const z = -0.16 + railIndex * 0.28;
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.035, 0.038), steel);
      rail.position.set(side * 0.73, deckY + 0.022, z);
      city.add(rail);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.007, 0.018), new THREE.MeshBasicMaterial({ color: 0xc6c9bf, transparent: true, opacity: 0.54 }));
      inner.position.set(side * 0.73, deckY + 0.043, z);
      city.add(inner);
    }
  }
  for (let tie = 0; tie < 22; tie += 1) {
    const x = -1.28 + tie * 0.122;
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.024, 0.55), mat(tie % 2 ? 0x514c48 : 0x62594f, { roughness: 0.86, metalness: 0.12 }));
    sleeper.position.set(x, deckY - 0.005, -0.02);
    city.add(sleeper);
  }
  const beam = (a, b, thickness, material, target = city) => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const delta = end.clone().sub(start);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(delta.length(), thickness, thickness), material);
    mesh.position.copy(start.add(end).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), delta.normalize());
    target.add(mesh);
    return mesh;
  };
  const viaduct = new THREE.Group();
  city.add(viaduct);
  [-0.23, 0.23].forEach((z) => {
    beam([-1.34, deckY - 0.055, z], [1.34, deckY - 0.055, z], 0.045, darkSteel, viaduct);
    beam([-1.34, deckY - 0.25, z], [1.34, deckY - 0.25, z], 0.035, darkSteel, viaduct);
    for (let brace = 0; brace < 8; brace += 1) {
      const x = -1.18 + brace * 0.34;
      const direction = brace % 2 ? 1 : -1;
      beam([x, deckY - 0.06, z], [x + direction * 0.28, deckY - 0.24, z], 0.018, steel, viaduct);
    }
  });
  for (const x of [-1.05, -0.35, 0.35, 1.05]) {
    const bent = new THREE.Group();
    bent.position.set(x, 0.4, -0.02);
    city.add(bent);
    supportGroups.push({ group: bent, baseY: bent.position.y, phase: x * 4.1 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.05, 0.72), concrete);
    cap.position.y = deckY - 0.12 - 0.4;
    bent.add(cap);
    [-0.24, 0.24].forEach((z) => {
      const column = new THREE.Mesh(new THREE.BoxGeometry(0.064, deckY - 0.22 - 0.4, 0.064), concrete);
      column.position.set(0, (deckY - 0.22 - 0.4) / 2, z);
      bent.add(column);
      const footing = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 0.12), darkSteel);
      footing.position.set(0, 0.025, z);
      bent.add(footing);
    });
    beam([-0.12, deckY - 0.2 - 0.4, -0.25], [0.12, deckY - 0.2 - 0.4, 0.25], 0.018, steel, bent);
    beam([-0.12, deckY - 0.2 - 0.4, 0.25], [0.12, deckY - 0.2 - 0.4, -0.25], 0.018, steel, bent);
  }

  const signal = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.023, 0.43, 6), darkSteel);
  mast.position.y = 0.63;
  signal.add(mast);
  const lamps = [];
  for (let i = 0; i < 2; i += 1) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshBasicMaterial({ color: i ? 0x8b443e : 0xffbf72, transparent: true, opacity: i ? 0.38 : 0.82 }));
    lamp.position.set(0, 0.76 + i * 0.09, 0.025);
    signal.add(lamp);
    lamps.push(lamp);
  }
  signal.position.set(1.18, 0.4, -0.38);
  city.add(signal);

  const train = new THREE.Group();
  train.userData.action = 'train';
  train.position.y = deckY + 0.085;
  const trainCars = [];
  const carMaterial = mat(0x2c414b, { roughness: 0.42, metalness: 0.72 });
  const carRoofMaterial = mat(0x25323a, { roughness: 0.58, metalness: 0.56 });
  for (let carIndex = 0; carIndex < 5; carIndex += 1) {
    const car = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.17, 0.31), carMaterial);
    car.add(shell);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.27), carRoofMaterial);
    roof.position.y = 0.096;
    car.add(roof);
    for (const side of [-1, 1]) {
      for (let window = 0; window < 3; window += 1) {
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.09, 0.009), new THREE.MeshBasicMaterial({ color: 0xffbd70, transparent: true, opacity: 0.96 }));
        pane.position.set(-0.11 + window * 0.11, 0.015, side * 0.159);
        car.add(pane);
      }
      const wheelMaterial = mat(0x202831, { roughness: 0.72, metalness: 0.55 });
      [-0.13, 0.13].forEach((x) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.022, 10), wheelMaterial);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x, -0.092, side * 0.139);
        car.add(wheel);
      });
    }
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.035, 0.19), new THREE.MeshBasicMaterial({ color: 0xffe5ad, transparent: true, opacity: carIndex === 0 ? 0.96 : 0.15 }));
    headlight.position.set(0.198, 0.005, 0);
    car.add(headlight);
    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.025, 0.17), new THREE.MeshBasicMaterial({ color: 0xe56e61, transparent: true, opacity: 0.78 }));
    tailLamp.position.set(-0.198, -0.005, 0);
    car.add(tailLamp);
    car.userData.index = carIndex;
    trainCars.push(car);
    train.add(car);
  }
  const couplings = [];
  for (let i = 0; i < trainCars.length - 1; i += 1) {
    const coupling = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.028, 0.04), darkSteel);
    coupling.position.set(0, -0.015, 0);
    train.add(coupling);
    couplings.push(coupling);
  }
  train.userData.cars = trainCars;
  train.userData.route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.75, 0, -0.02), new THREE.Vector3(-0.72, 0, -0.02),
    new THREE.Vector3(0.25, 0, 0.02), new THREE.Vector3(1.72, 0, 0.02),
  ]);
  train.userData.windowPanes = windowPanes;
  train.userData.buildings = buildingGroups;
  train.userData.supports = supportGroups;
  train.userData.signalLamps = lamps;
  train.userData.progress = 0.52;
  train.userData.running = false;
  train.userData.energy = 0;
  train.userData.shockwaves = [];
  for (let wave = 0; wave < 3; wave += 1) {
    const shockwave = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.006, 4, 48), new THREE.MeshBasicMaterial({ color: wave === 1 ? palette.warm : palette.glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    shockwave.rotation.x = Math.PI / 2;
    shockwave.position.set(0, 0.428 + wave * 0.003, 0.02);
    city.add(shockwave);
    train.userData.shockwaves.push(shockwave);
  }
  parent.add(train);
  trainCars.forEach((car, index) => {
    const t = train.userData.progress - index * 0.078;
    const point = train.userData.route.getPointAt(t);
    car.position.copy(point);
    car.rotation.y = 0;
    car.visible = t >= 0 && t <= 1;
  });
  const platform = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.19), mat(0x555b61, { roughness: 0.88 }));
  platform.position.set(0.2, 0.44, 0.48);
  city.add(platform);
  for (let step = 0; step < 5; step += 1) {
    const stair = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.035, 0.08), concrete);
    stair.position.set(0.2 + step * 0.035, 0.415 - step * 0.035, 0.59 + step * 0.075);
    city.add(stair);
  }
  return train;
}

function addCoast(parent, palette) {
  for (let i = 0; i < 6; i += 1) {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + (i % 3) * 0.055, 0), mat(i % 2 ? 0x35464c : 0x202d34, { roughness: 0.86, metalness: 0.08 }));
    rock.scale.set(0.86, 0.7 + (i % 2) * 0.14, 0.86);
    rock.position.set(-0.85 + i * 0.34, 0.34 + (i % 3) * 0.015, -0.45 + (i % 2) * 0.68);
    parent.add(rock);
  }
  const iceCluster = new THREE.Group();
  const ice = new THREE.MeshPhysicalMaterial({
    color: 0x9bdfe7,
    emissive: 0x1f6676,
    emissiveIntensity: 0.08,
    metalness: 0.02,
    roughness: 0.12,
    transmission: 0.9,
    thickness: 0.72,
    ior: 1.31,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    flatShading: true,
  });
  const crystalForms = [
    { geometry: new THREE.IcosahedronGeometry(0.32, 0), position: [0, 0, 0], scale: [0.72, 1.42, 0.66] },
    { geometry: new THREE.OctahedronGeometry(0.2, 0), position: [-0.21, -0.1, 0.05], scale: [0.72, 1.4, 0.72] },
    { geometry: new THREE.OctahedronGeometry(0.17, 0), position: [0.19, -0.16, -0.06], scale: [0.72, 1.34, 0.72] },
  ];
  crystalForms.forEach(({ geometry, position, scale }, index) => {
    const shard = new THREE.Mesh(geometry, ice);
    shard.position.set(...position);
    shard.scale.set(...scale);
    shard.rotation.set(0.08 * index, 0.35 + index * 0.42, -0.08 * index);
    iceCluster.add(shard);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 17), new THREE.LineBasicMaterial({ color: index ? 0xb7f7f2 : 0xe2fbff, transparent: true, opacity: 0.42, depthWrite: false }));
    edges.position.copy(shard.position);
    edges.scale.copy(shard.scale);
    edges.rotation.copy(shard.rotation);
    iceCluster.add(edges);
  });
  iceCluster.position.set(0.2, 0.84, -0.1);
  iceCluster.rotation.set(0.04, 0.2, -0.07);
  iceCluster.userData.iceMaterial = ice;
  parent.add(iceCluster);
  addCrystal(parent, 0.53, 0.58, -0.23, palette.warm, 0.65);
  const fall = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.66, 5), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.62 }));
  fall.position.set(0.45, -0.13, -0.34);
  parent.add(fall);
  for (let i = 0; i < 3; i += 1) {
    const stack = new THREE.Mesh(new THREE.ConeGeometry(0.16 + i * 0.02, 0.72 + (i % 2) * 0.22, 5), mat(i % 2 ? 0x536b77 : 0x76939a));
    stack.position.set(1.05 + i * 0.22, 0.52 + i * 0.025, -0.78 + i * 0.2);
    stack.rotation.z = (i - 1) * 0.12;
    parent.add(stack);
  }
  for (let i = 0; i < 9; i += 1) {
    const foam = new THREE.Mesh(new THREE.SphereGeometry(0.026 + (i % 3) * 0.008, 6, 5), new THREE.MeshBasicMaterial({ color: 0xd0e2d9, transparent: true, opacity: 0.78 }));
    const angle = 0.25 + i * 0.27;
    foam.position.set(1.47 * Math.cos(angle), 0.22 + (i % 2) * 0.04, 0.95 * Math.sin(angle));
    parent.add(foam);
  }
  return { iceCluster };
}

function addAtlantic(parent, palette) {
  const cliffMaterial = [0x6b807f, 0x83918b, 0x536c73];
  for (let i = 0; i < 7; i += 1) {
    const cliff = new THREE.Mesh(new THREE.ConeGeometry(0.24 + (i % 3) * 0.07, 0.72 + (i % 2) * 0.25, 5), mat(cliffMaterial[i % cliffMaterial.length]));
    cliff.position.set(-1.35 + i * 0.42, 0.48 + (i % 3) * 0.07, -0.63 + (i % 2) * 0.23);
    cliff.rotation.z = (i % 2 ? -1 : 1) * 0.09;
    parent.add(cliff);
  }
  const lighthouse = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.13, 0.62, 6), mat(0xe1d1b2));
  tower.position.y = 0.73;
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.13, 6), new THREE.MeshBasicMaterial({ color: palette.warm }));
  lantern.position.y = 1.1;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.16, 6), mat(0x655d68));
  roof.position.y = 1.24;
  lighthouse.add(tower, lantern, roof);
  lighthouse.position.set(-1.18, 0.2, -0.56);
  parent.add(lighthouse);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.075, 5, 20, Math.PI), mat(0x7d9290));
  arch.rotation.set(0, 0, Math.PI);
  arch.position.set(0.94, 0.55, -0.35);
  parent.add(arch);
  for (let i = 0; i < 5; i += 1) {
    const tide = new THREE.Mesh(new THREE.TorusGeometry(0.36 + i * 0.16, 0.012, 4, 48, Math.PI * 1.14), new THREE.MeshBasicMaterial({ color: i % 2 ? palette.glow : palette.warm, transparent: true, opacity: 0.38 }));
    tide.rotation.set(Math.PI / 2, 0.08, 0.16);
    tide.position.set(0.1, 0.37 + i * 0.015, 0.84);
    parent.add(tide);
  }
  addCrystal(parent, 0.05, 0.57, -0.08, palette.glow, 0.68);
  return {};
}

function addMountain(parent, palette) {
  for (let i = 0; i < 5; i += 1) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(0.55 + (i % 2) * 0.18, 1.18 + (i % 3) * 0.15, 5), mat([0x536d75, 0x71817a, 0x435a68][i % 3]));
    peak.position.set(-1.45 + i * 0.69, 0.94, -0.8 - (i % 2) * 0.32);
    peak.rotation.y = i * 0.42;
    parent.add(peak);
  }
  addPagoda(parent, palette);
  addTree(parent, 0.76, -0.18, 1.1, 0x728b6b);
  addTree(parent, 0.94, 0.38, 0.72, 0x8b9a70);
  for (let i = 0; i < 4; i += 1) {
    const cloud = new THREE.Mesh(new THREE.TorusGeometry(0.4 + i * 0.09, 0.035, 5, 32, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xa2c9c7 : 0xd0bd9d, transparent: true, opacity: 0.3 }));
    cloud.position.set(-0.7 + i * 0.45, 0.77 + (i % 2) * 0.17, -0.48);
    cloud.rotation.y = 0.3;
    parent.add(cloud);
  }
  for (let i = 0; i < 6; i += 1) {
    const rain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2 + (i % 3) * 0.05, 4), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.55 }));
    rain.position.set(-1.15 + i * 0.43, 0.88 + (i % 2) * 0.18, 0.1 + (i % 3) * 0.14);
    rain.rotation.z = -0.17;
    parent.add(rain);
  }
  addStoneLantern(parent);
}

function addIslandScene(parent, palette) {
  const palm = (x, z, size, tilt) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * size, 0.05 * size, 0.92 * size, 5), mat(0x79654b));
    trunk.position.set(x + tilt * 0.32, 0.74 * size, z);
    trunk.rotation.z = -tilt;
    parent.add(trunk);
    for (let i = 0; i < 6; i += 1) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.075 * size, 0.65 * size, 4), mat(i % 2 ? 0x559879 : 0x78a978));
      frond.position.set(x + tilt * 0.32, 1.18 * size, z);
      frond.rotation.z = Math.PI / 2 + i * Math.PI / 3;
      frond.rotation.x = (i % 2 ? 1 : -1) * 0.32;
      parent.add(frond);
    }
  };
  palm(-0.98, -0.24, 1.02, -0.34);
  palm(1.12, -0.37, 0.86, 0.28);
  for (let i = 0; i < 7; i += 1) {
    const coral = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13 + (i % 2) * 0.04, 0), mat(i % 3 ? 0x58aaa0 : palette.warm, { emissive: i % 3 ? palette.glow : palette.warm, emissiveIntensity: 0.18 }));
    coral.scale.set(0.72, 1.42, 0.76);
    coral.position.set(-1.2 + i * 0.39, 0.41, 0.58 + (i % 3) * 0.08);
    parent.add(coral);
  }
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.92, 4), mat(0x5b4545));
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(0.38, 1, 0.35);
  hull.position.y = 0.43;
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 3), mat(0xe4d7b7));
  sail.rotation.z = -0.18;
  sail.position.set(0.08, 0.72, 0);
  boat.add(hull, sail);
  boat.position.set(0.18, 0, 0.92);
  boat.rotation.y = -0.4;
  parent.add(boat);
  for (let i = 0; i < 4; i += 1) {
    const glow = new THREE.Mesh(new THREE.TorusGeometry(0.23 + i * 0.13, 0.009, 4, 32), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.46 - i * 0.06 }));
    glow.rotation.x = Math.PI / 2;
    glow.position.set(0.15, 0.37 + i * 0.006, 0.82);
    parent.add(glow);
  }
}

function addRainforest(parent, palette) {
  const placements = [[-1.1,-0.36,1.1],[0.95,-0.48,0.95],[-0.58,0.28,0.8],[0.58,0.3,0.88],[-1.28,0.36,0.72],[1.18,0.22,0.68]];
  placements.forEach(([x,z,s], i) => addTree(parent, x, z, s, i % 2 ? 0x5d9775 : 0x7fa878));
  for (let i = 0; i < 9; i += 1) {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.23 + (i % 3) * 0.04, 0), mat(i % 2 ? 0x477c64 : 0x73a779, { roughness: 0.88 }));
    leaf.scale.set(1.5, 0.35, 0.72);
    leaf.position.set(-1.23 + (i % 5) * 0.57, 1.12 + Math.floor(i / 5) * 0.28, -0.32 + (i % 3) * 0.38);
    leaf.rotation.y = i * 0.72;
    parent.add(leaf);
  }
  for (let i = 0; i < 5; i += 1) {
    const vine = new THREE.Mesh(new THREE.TorusGeometry(0.28 + i * 0.08, 0.012, 4, 32, Math.PI * 0.9), mat(0x56886d));
    vine.position.set(-0.8 + i * 0.4, 1.13 - (i % 2) * 0.16, -0.34);
    vine.rotation.set(Math.PI / 2.1, 0.1, Math.PI);
    parent.add(vine);
  }
  const stream = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 1.65), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.53 }));
  stream.position.set(0.1, 0.38, 0.33);
  stream.rotation.y = -0.44;
  parent.add(stream);
  for (let i = 0; i < 8; i += 1) {
    const mote = new THREE.Mesh(new THREE.SphereGeometry(0.025 + (i % 3) * 0.006, 6, 5), new THREE.MeshBasicMaterial({ color: i % 3 ? palette.glow : palette.warm, transparent: true, opacity: 0.84 }));
    mote.position.set(-1.2 + (i * 0.37) % 2.4, 0.48 + (i % 4) * 0.17, -0.66 + (i % 3) * 0.55);
    parent.add(mote);
  }
  addCrystal(parent, 0.28, 0.72, -0.03, palette.warm, 0.5);
}

function addHighland(parent, palette) {
  const peaks = [[-1.12,0.62,0.65,0.92],[0.05,0.75,0.8,1.24],[1.17,0.62,0.58,0.9]];
  peaks.forEach(([x,y,z,h], i) => {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(0.58 + (i === 1 ? 0.2 : 0), h, 5), mat([0x617879,0x84928b,0x4c6874][i]));
    peak.position.set(x,y,z);
    peak.rotation.y = i * 0.7;
    parent.add(peak);
    const snowcap = new THREE.Mesh(new THREE.ConeGeometry(0.2 + (i === 1 ? 0.1 : 0), 0.32, 5), mat(0xc3c7b7));
    snowcap.position.set(x,y + h * 0.34,z + 0.02);
    parent.add(snowcap);
  });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.37, 32), new THREE.MeshBasicMaterial({ color: palette.warm, transparent: true, opacity: 0.72 }));
  sun.position.set(-0.85, 1.65, -1.08);
  parent.add(sun);
  for (let i = 0; i < 6; i += 1) {
    const ray = new THREE.Mesh(new THREE.TorusGeometry(0.48 + i * 0.09, 0.008, 4, 48, Math.PI * 0.92), new THREE.MeshBasicMaterial({ color: i % 2 ? palette.warm : palette.glow, transparent: true, opacity: 0.42 - i * 0.04 }));
    ray.position.copy(sun.position);
    ray.rotation.z = i * 0.06;
    parent.add(ray);
  }
  const stream = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 1.55), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.66 }));
  stream.position.set(0.3, 0.39, 0.42);
  stream.rotation.y = 0.38;
  parent.add(stream);
  for (let i = 0; i < 7; i += 1) {
    const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), mat(i % 2 ? palette.warm : 0xd49a9f, { emissive: palette.warm, emissiveIntensity: 0.1 }));
    flower.position.set(-1.1 + i * 0.34, 0.46 + (i % 2) * 0.07, 0.66 + (i % 3) * 0.08);
    parent.add(flower);
  }
  addCrystal(parent, 0.98, 0.58, -0.18, palette.glow, 0.72);
}

function addPlaza(parent, palette) {
  const blocks = [[-0.95,0.78,-0.45,0.42,0.85],[0.95,0.7,-0.58,0.36,0.72],[-0.4,0.64,-0.7,0.34,0.65],[0.45,0.75,-0.8,0.43,0.88]];
  blocks.forEach(([x,y,z,w,h], i) => {
    const building = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w,h,w*0.68), mat(i % 2 ? 0x8b8791 : 0xa0927d));
    base.position.y = y;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w*0.8,0.22,4), mat(i % 2 ? 0x57566e : 0xb28067));
    roof.position.y = y + h/2 + 0.11;
    building.add(base,roof);
    for (let j=0;j<3;j+=1) {
      const window = new THREE.Mesh(new THREE.BoxGeometry(w*0.18,0.15,0.018), new THREE.MeshBasicMaterial({color:j%2?palette.warm:palette.glow,transparent:true,opacity:0.72}));
      window.position.set((j-1)*w*0.27,y+0.05,z + w*0.36);
      building.add(window);
    }
    building.position.set(x,0,z);
    parent.add(building);
  });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.43,0.13,8), mat(0xb1a88f,{metalness:0.3,roughness:0.34}));
  basin.position.set(0,0.43,0.52);
  parent.add(basin);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.31,24), new THREE.MeshBasicMaterial({color:palette.glow,transparent:true,opacity:0.55}));
  water.rotation.x=-Math.PI/2; water.position.set(0,0.5,0.52); parent.add(water);
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.035,0.48,5),new THREE.MeshBasicMaterial({color:palette.glow,transparent:true,opacity:0.6}));
  jet.position.set(0,0.75,0.52); parent.add(jet);
  for (let i=0;i<7;i+=1) {
    const tile = new THREE.Mesh(new THREE.BoxGeometry(0.38,0.012,0.045),new THREE.MeshBasicMaterial({color:i%2?palette.warm:palette.glow,transparent:true,opacity:0.4}));
    tile.position.set(-1.1 + (i%4)*0.5,0.38,0.96 - Math.floor(i/4)*0.2); tile.rotation.y=-0.18; parent.add(tile);
  }
  for (let i=0;i<4;i+=1) addTree(parent,-1.15+i*0.75,0.66,0.62,0x82967f);
  const musicHalo = new THREE.Mesh(new THREE.TorusGeometry(0.53,0.012,4,48),new THREE.MeshBasicMaterial({color:palette.warm,transparent:true,opacity:0.72}));
  musicHalo.position.set(0.12,0.92,-0.02); musicHalo.rotation.x=0.82; parent.add(musicHalo);
}

export function createDiorama(host, place, { onTrace = () => {}, onTraceHover = () => {}, onTracePosition = () => {}, onSceneAction = () => {}, onResonance = () => {}, blendPlace = null } = {}) {
  const palette = palettes[place.visual.biome] ?? palettes.coast;
  const isMetroScene = place.visual.biome === 'metro';
  const scene = new THREE.Scene();
  // Keep the WebGL canvas transparent so a real field image/video can sit
  // behind the diorama; this grounds the model in a recorded place.
  scene.background = null;
  scene.fog = new THREE.FogExp2(isMetroScene ? '#10161d' : '#101a25', isMetroScene ? 0.036 : 0.026);
  // The diorama uses orthographic projection: rotation changes the apparent
  // alignment of the bridge without perspective distortion.
  const frustumHeight = 5.6;
  const camera = new THREE.OrthographicCamera(-frustumHeight / 2, frustumHeight / 2, frustumHeight / 2, -frustumHeight / 2, 0.1, 100);
  camera.position.set(4.15, 3.25, 5.55);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  // Duet mode uses a real spatial splice: each diorama is clipped to one
  // half-space in the shared world frame, so the boundary reads as one island.
  renderer.localClippingEnabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.setAttribute('aria-label', `${place.title} 微缩 3D 场景，可拖动旋转`);
  host.replaceChildren(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xc7e9ff, 0x151528, isMetroScene ? 1.28 : 2.15));
  const key = new THREE.DirectionalLight(isMetroScene ? 0xbac6ca : 0xc9e9f4, isMetroScene ? 2.35 : 4.2);
  key.position.set(-3, 6, 5);
  scene.add(key);
  const rim = new THREE.PointLight(palette.glow, isMetroScene ? 18 : 44, 10);
  rim.position.set(2.8, 2.4, -2.7);
  scene.add(rim);
  const scoreLight = new THREE.PointLight(palette.warm, 0, 5, 2);
  scoreLight.position.set(0.45, 1.18, 0.24);
  scene.add(scoreLight);
  const artistLight = new THREE.PointLight(palette.warm, 0, 7, 1.7);
  artistLight.position.set(-2.2, 3.1, -1.6);
  scene.add(artistLight);
  const weatherSun = new THREE.Group();
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.74, 64), new THREE.MeshBasicMaterial({ color: 0xf3b775, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }));
  const sunHalo = new THREE.Mesh(new THREE.CircleGeometry(1.15, 64), new THREE.MeshBasicMaterial({ color: 0xe99361, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const sunRings = [1.42, 1.72].map((radius, index) => new THREE.Mesh(new THREE.TorusGeometry(radius, 0.012, 4, 72), new THREE.MeshBasicMaterial({ color: index ? 0x75d7d5 : 0xf2bd83, transparent: true, opacity: 0.0, depthWrite: false })));
  weatherSun.add(sunHalo, sunDisc, ...sunRings);
  weatherSun.position.set(-2.55, 2.05, -1.2);
  weatherSun.lookAt(camera.position);
  scene.add(weatherSun);
  const island = makeIsland(palette);
  island.scale.setScalar(1.32);
  scene.add(island);
  const setDioramaClip = (root, normalX = null) => {
    const plane = normalX === null ? null : new THREE.Plane(new THREE.Vector3(normalX, 0, 0), 0);
    root.traverse((object) => {
      if (!object.isMesh || !object.material) return;
      if (!object.userData.duetMaterials) {
        const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material];
        object.userData.duetMaterials = sourceMaterials.map((source) => source.clone());
        object.material = Array.isArray(object.material) ? object.userData.duetMaterials : object.userData.duetMaterials[0];
      }
      object.userData.duetMaterials.forEach((material) => {
        material.clippingPlanes = plane ? [plane] : [];
        material.clipShadows = Boolean(plane);
        material.needsUpdate = true;
      });
    });
  };
  const bridgePuzzle = new THREE.Group();
  const bridgeGold = new THREE.MeshStandardMaterial({ color: 0xb48d65, emissive: 0x5c3d25, emissiveIntensity: 0.12, metalness: 0.72, roughness: 0.28 });
  const bridgeGlow = new THREE.MeshBasicMaterial({ color: 0xf4c78e, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending });
  const bridgeParts = [];
  if (isMetroScene) {
    const steel = mat(0x74818a, { roughness: 0.32, metalness: 0.88 });
    [-1, 1].forEach((side) => {
      const segment = new THREE.Group();
      segment.userData.side = side;
      segment.position.set(side * 0.25, 0.932, 0);
      [-0.16, 0.12].forEach((railZ) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.032, 0.038), steel);
        rail.position.set(-side * 0.06, 0, railZ);
        segment.add(rail);
        const railHead = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.006, 0.02), new THREE.MeshBasicMaterial({ color: 0xc3c8c4, transparent: true, opacity: 0.62 }));
        railHead.position.set(-side * 0.06, 0.019, railZ);
        segment.add(railHead);
      });
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 0.48), mat(0x756655, { roughness: 0.84, metalness: 0.08 }));
      tie.position.x = -side * 0.06;
      segment.add(tie);
      bridgePuzzle.add(segment);
      bridgeParts.push({ segment, lightLine: null });
    });
  } else {
    [-1, 1].forEach((side) => {
      const segment = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.055, 0.11), bridgeGold);
      segment.position.set(side * 0.43, 0.67, side * 0.43);
      segment.rotation.y = side * -0.24;
      const lightLine = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.012, 0.125), bridgeGlow);
      lightLine.position.set(0, 0.035, 0);
      segment.add(lightLine);
      segment.userData.side = side;
      bridgePuzzle.add(segment);
      bridgeParts.push({ segment, lightLine });
    });
  }
  const seam = isMetroScene
    ? new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, 0.46), new THREE.MeshBasicMaterial({ color: 0xf2c184, transparent: true, opacity: 0.04, depthWrite: false, blending: THREE.AdditiveBlending }))
    : new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 4, 36), new THREE.MeshBasicMaterial({ color: 0xffd79c, transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending }));
  seam.position.set(0, isMetroScene ? 0.958 : 0.7, 0);
  if (!isMetroScene) seam.rotation.x = Math.PI / 2;
  bridgePuzzle.add(seam);
  const bridgeFlowCurve = isMetroScene
    ? new THREE.CatmullRomCurve3([new THREE.Vector3(-0.18, 0.955, 0), new THREE.Vector3(0, 0.962, 0), new THREE.Vector3(0.18, 0.955, 0)])
    : new THREE.CatmullRomCurve3([new THREE.Vector3(-0.14, 0.72, -0.1), new THREE.Vector3(-0.02, 0.9, -0.02), new THREE.Vector3(0.11, 0.74, 0.09)]);
  const bridgeFlow = new THREE.Mesh(
    new THREE.TubeGeometry(bridgeFlowCurve, 18, isMetroScene ? 0.006 : 0.025, 7, false),
    new THREE.MeshBasicMaterial({ color: 0xffd89b, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  bridgePuzzle.add(bridgeFlow);
  island.add(bridgePuzzle);
  let resonanceUnlocked = false;
  let resonancePulse = 0;
  let blendIsland = null;
  let spliceSeam = null;
  const defaultIslandScale = island.scale.x;
  const fieldRings = [];
  for (let i = 0; i < (isMetroScene ? 2 : 3); i += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.82 + i * 0.12, 0.012, 4, 80), new THREE.MeshBasicMaterial({ color: i === 1 ? palette.warm : palette.glow, transparent: true, opacity: isMetroScene ? 0.045 : 0.18, depthWrite: false }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.56 + i * 0.015;
    scene.add(ring);
    fieldRings.push(ring);
  }
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.5, 80), new THREE.MeshStandardMaterial({ color: palette.sea, roughness: isMetroScene ? 0.54 : 0.28, metalness: isMetroScene ? 0.18 : 0.6, transparent: true, opacity: isMetroScene ? 0.12 : 0.75 }));
  water.rotation.x = -Math.PI / 2;
  water.scale.setScalar(1.14);
  water.position.y = -0.96;
  scene.add(water);
  const waterSheen = new THREE.Mesh(new THREE.CircleGeometry(3.48, 96), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: isMetroScene ? 0.008 : 0.025, depthWrite: false, blending: THREE.AdditiveBlending }));
  waterSheen.rotation.x = -Math.PI / 2;
  waterSheen.scale.setScalar(1.14);
  waterSheen.position.y = -0.948;
  scene.add(waterSheen);
  const actionTargets = [];
  const sceneEffects = { train: null, trainRunning: false, lantern: null, beacon: null, iceMaterial: null, pondRipples: [], actionPulse: 0, artistLens: false, beaconScanning: false, genericAction: false, mechanism: null };
  const startTrainPass = () => {
    const train = sceneEffects.train;
    if (!train) return;
    train.userData.progress = -0.2;
    train.userData.startedAt = performance.now();
    train.userData.running = true;
    train.userData.energy = 0;
    sceneEffects.trainRunning = true;
    sceneEffects.actionPulse = 1;
  };
  if (!isMetroScene) {
    const walkway = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.026, 5, 48, Math.PI * 1.25), mat(palette.warm, { emissive: palette.warm, emissiveIntensity: 0.15 }));
    walkway.rotation.x = Math.PI / 2;
    walkway.scale.set(1.2, 0.7, 1);
    walkway.position.set(0.1, 0.39, 0.12);
    island.add(walkway);
  }
  if (place.visual.biome === 'garden') {
    addPagoda(island, palette);
    addTree(island, 0.64, 0.3, 1.1, 0x8da67f);
    addTree(island, 0.55, -0.42, 0.8, 0x859b84);
    addTree(island, -0.68, 0.54, 0.72, 0xa7aa8c);
    for (let i = 0; i < 5; i += 1) addCrystal(island, -0.85 + i * 0.38, 0.39, 0.8, palette.glow, 0.36);
    addTorii(island, palette);
    sceneEffects.lantern = addStoneLantern(island);
    const pond = addBridgeAndPond(island, palette);
    sceneEffects.pondRipples = pond.ripples;
    actionTargets.push(sceneEffects.lantern);
    addChimesAndFireflies(island, palette);
  } else if (place.visual.biome === 'metro') {
    sceneEffects.train = addMetro(island, palette);
    actionTargets.push(sceneEffects.train);
  } else if (place.visual.biome === 'atlantic') {
    addAtlantic(island, palette);
  } else if (place.visual.biome === 'mountain') {
    addMountain(island, palette);
  } else if (place.visual.biome === 'island') {
    addIslandScene(island, palette);
  } else if (place.visual.biome === 'rainforest') {
    addRainforest(island, palette);
  } else if (place.visual.biome === 'highland') {
    addHighland(island, palette);
  } else if (place.visual.biome === 'plaza') {
    addPlaza(island, palette);
  } else {
    const coast = addCoast(island, palette);
    sceneEffects.iceMaterial = coast.iceCluster.userData.iceMaterial;
    const beacon = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.64, 6), mat(0xc4baa6));
    tower.position.y = 0.69;
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.17, 6), new THREE.MeshStandardMaterial({ color: 0xffd08c, emissive: 0xff9e58, emissiveIntensity: 1.4, transparent: true, opacity: 0.9 }));
    lamp.position.y = 1.08;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 6), mat(0x7e6370));
    cap.position.y = 1.24;
    const beamPivot = new THREE.Group();
    beamPivot.position.set(0.78, 1.1, 0);
    const beamVolume = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 1.56, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xe7b771, transparent: true, opacity: 0.075, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    );
    beamVolume.rotation.z = Math.PI / 2;
    beamPivot.add(beamVolume);
    const beamCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.014, 1.52, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe0a2, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    beamCore.rotation.z = Math.PI / 2;
    beamPivot.add(beamCore);
    beacon.add(tower, lamp, cap, beamPivot);
    beacon.position.set(-0.88, 0.12, -0.38);
    beacon.scale.setScalar(0.88);
    beacon.userData.action = 'beacon';
    island.add(beacon);
    sceneEffects.beacon = { root: beacon, pivot: beamPivot, volume: beamVolume, lamp };
    actionTargets.push(beacon);
    for (let i = 0; i < 3; i += 1) {
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.42 + i * 0.16, 0.009, 4, 40, Math.PI * 0.82), new THREE.MeshBasicMaterial({ color: i % 2 ? palette.warm : palette.glow, transparent: true, opacity: 0.5 }));
      ribbon.rotation.set(Math.PI / 2.8, 0.1 + i * 0.13, i * 0.24);
      ribbon.position.set(-0.22, 0.92 + i * 0.12, -0.05);
      island.add(ribbon);
    }
    const soundStone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), mat(0xd8d1bc, { emissive: palette.warm, emissiveIntensity: 0.15 }));
    soundStone.position.set(0.98, 0.5, 0.66);
    island.add(soundStone);
  }
  // Every place has one clear, place-specific touchpoint. The existing train,
  // lantern and beacon remain bespoke; the other biomes receive a small
  // resonator that pulses the shared terrain and score when activated.
  if (!actionTargets.length) {
    const mechanism = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshStandardMaterial({
      color: palette.warm, emissive: palette.warm, emissiveIntensity: 0.35, metalness: 0.46, roughness: 0.26,
    }));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 4, 36), new THREE.MeshBasicMaterial({
      color: palette.glow, transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    halo.rotation.x = Math.PI / 2;
    mechanism.add(core, halo);
    const kind = place.art_direction.mechanism_name ?? 'resonance';
    const effectItems = [];
    const addRing = (radius, tube = 0.014, y = -0.08, color = palette.glow) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 5, 44), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      mechanism.add(ring);
      effectItems.push(ring);
      return ring;
    };
    if (kind === 'tide') {
      for (let i = 0; i < 3; i += 1) addRing(0.34 + i * 0.17, 0.009, -0.16 - i * 0.035, i % 2 ? palette.warm : palette.glow);
    } else if (kind === 'rain') {
      for (let i = 0; i < 12; i += 1) {
        const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2 + (i % 3) * 0.05, 5), new THREE.MeshBasicMaterial({ color: i % 3 ? palette.glow : palette.warm, transparent: true, opacity: 0.36, depthWrite: false }));
        drop.position.set(Math.sin(i * 12.9) * 0.42, (i % 4) * 0.15 - 0.12, Math.cos(i * 7.7) * 0.32);
        drop.rotation.z = -0.12;
        mechanism.add(drop);
        effectItems.push(drop);
      }
    } else if (kind === 'cicada') {
      for (let i = 0; i < 4; i += 1) addRing(0.25 + i * 0.14, 0.008, -0.13 + i * 0.015, i % 2 ? palette.warm : palette.glow);
    } else if (kind === 'canopy') {
      for (let i = 0; i < 14; i += 1) {
        const mote = new THREE.Mesh(new THREE.IcosahedronGeometry(0.025 + (i % 3) * 0.009, 0), new THREE.MeshBasicMaterial({ color: i % 4 ? palette.glow : palette.warm, transparent: true, opacity: 0.72 }));
        mote.position.set(Math.sin(i * 8.2) * (0.26 + (i % 3) * 0.09), (i % 5) * 0.13 - 0.08, Math.cos(i * 5.4) * 0.3);
        mechanism.add(mote);
        effectItems.push(mote);
      }
    } else if (kind === 'dawn') {
      const sun = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 16), new THREE.MeshBasicMaterial({ color: palette.warm, transparent: true, opacity: 0.55 }));
      sun.position.set(0, 0.24, -0.1);
      mechanism.add(sun);
      effectItems.push(sun);
      for (let i = 0; i < 3; i += 1) addRing(0.34 + i * 0.16, 0.009, 0.24, palette.warm);
    } else if (kind === 'fountain') {
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.48, 10), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
      jet.position.y = 0.18;
      mechanism.add(jet);
      effectItems.push(jet);
      for (let i = 0; i < 3; i += 1) addRing(0.22 + i * 0.16, 0.01, -0.12 - i * 0.025, i % 2 ? palette.warm : palette.glow);
    }
    mechanism.position.set(0.95, 0.78, 0.55);
    mechanism.userData.action = 'resonator';
    mechanism.userData.kind = kind;
    mechanism.userData.core = core;
    mechanism.userData.halo = halo;
    mechanism.userData.effects = effectItems;
    island.add(mechanism);
    actionTargets.push(mechanism);
    sceneEffects.mechanism = mechanism;
  }
  const buildBlendIsland = (secondPlace) => {
    if (blendIsland) {
      scene.remove(blendIsland);
      blendIsland.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
      blendIsland = null;
    }
    if (spliceSeam) {
      scene.remove(spliceSeam);
      spliceSeam.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      spliceSeam = null;
    }
    if (!secondPlace) {
      setDioramaClip(island);
      return;
    }
    setDioramaClip(island, 1);
    const secondaryPalette = palettes[secondPlace.visual.biome] ?? palettes.coast;
    blendIsland = new THREE.Group();
    const land = makeIsland(secondaryPalette);
    land.scale.setScalar(1);
    blendIsland.add(land);
    const biome = secondPlace.visual.biome;
    if (biome === 'garden') { addPagoda(blendIsland, secondaryPalette); addTorii(blendIsland, secondaryPalette); }
    else if (biome === 'metro') addMetro(blendIsland, secondaryPalette);
    else if (biome === 'atlantic') addAtlantic(blendIsland, secondaryPalette);
    else if (biome === 'coast') addCoast(blendIsland, secondaryPalette);
    else if (biome === 'mountain') addMountain(blendIsland, secondaryPalette);
    else if (biome === 'island') addIslandScene(blendIsland, secondaryPalette);
    else if (biome === 'rainforest') addRainforest(blendIsland, secondaryPalette);
    else if (biome === 'highland') addHighland(blendIsland, secondaryPalette);
    else if (biome === 'plaza') addPlaza(blendIsland, secondaryPalette);
    blendIsland.position.set(0, 0.01, 0);
    blendIsland.scale.setScalar(1.32);
    blendIsland.rotation.y = island.rotation.y;
    setDioramaClip(blendIsland, -1);
    scene.add(blendIsland);
    spliceSeam = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.2, -1.32), new THREE.Vector3(0, 0.54, -0.62),
      new THREE.Vector3(0, 0.32, 0.04), new THREE.Vector3(0, 0.7, 0.64),
      new THREE.Vector3(0, 0.24, 1.3),
    ]);
    const flow = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.045, 9, false), new THREE.MeshBasicMaterial({ color: palette.glow, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending }));
    const warmFlow = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.016, 7, false), new THREE.MeshBasicMaterial({ color: secondaryPalette.warm, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
    spliceSeam.add(flow, warmFlow);
    scene.add(spliceSeam);
  };
  buildBlendIsland(blendPlace);
  const resonanceStrands = [];
  for (let strandIndex = 0; strandIndex < 3; strandIndex += 1) {
    const points = [];
    if (isMetroScene) {
      const transmissionPaths = [
        [[0, 0.92, 0], [-0.34, 0.7, -0.02], [-0.34, 0.46, -0.37]],
        [[0, 0.92, 0], [0.32, 0.69, 0.02], [0.54, 0.45, 0.35]],
        [[0, 0.92, 0], [0.04, 0.66, 0.28], [-0.2, 0.45, 0.42]],
      ];
      transmissionPaths[strandIndex].forEach(([x, y, z]) => points.push(new THREE.Vector3(x, y, z)));
    } else {
      const turns = 1.45 + strandIndex * 0.28;
      for (let step = 0; step <= 110; step += 1) {
        const t = step / 110;
        const angle = t * Math.PI * 2 * turns + strandIndex * 2.1;
        const radius = 0.62 + strandIndex * 0.13 + Math.sin(t * Math.PI * 4 + strandIndex) * 0.035;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, 0.45 + t * 0.94, Math.sin(angle) * radius));
      }
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const color = strandIndex === 1 ? palette.warm : palette.glow;
    const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: isMetroScene ? 0.025 : 0.08, depthWrite: false, blending: THREE.AdditiveBlending }));
    line.frustumCulled = false;
    island.add(line);
    resonanceStrands.push(line);
  }
  const traceAnchorDefs = place.visual.biome === 'coast' ? [
    { id: 'place', position: [-0.88, 1.38, -0.38], color: palette.warm, shape: 'place' },
    { id: 'field', position: [0.2, 1.32, -0.1], color: palette.glow, shape: 'field' },
    { id: 'score', position: [0.98, 0.68, 0.66], color: palette.strata[2], shape: 'score' },
  ] : [
    { id: 'place', position: [-1.02, 0.82, -0.48], color: palette.warm, shape: 'place' },
    { id: 'field', position: [0.04, 0.86, 1.03], color: palette.glow, shape: 'field' },
    { id: 'score', position: [1.08, 0.85, -0.34], color: palette.strata[2], shape: 'score' },
  ];
  const traceAnchors = new Map();
  const traceTargets = [];
  traceAnchorDefs.forEach((definition, index) => {
    const group = new THREE.Group();
    group.position.set(...definition.position);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.014, 5, 28),
      new THREE.MeshBasicMaterial({ color: palette.warm, transparent: true, opacity: 0.56, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.06;
    const geometry = definition.shape === 'field'
      ? new THREE.OctahedronGeometry(0.075, 0)
      : definition.shape === 'score'
        ? new THREE.DodecahedronGeometry(0.066, 0)
        : new THREE.IcosahedronGeometry(0.068, 0);
    const core = new THREE.Mesh(geometry, mat(definition.color, { emissive: definition.color, emissiveIntensity: 0.12, roughness: 0.42, metalness: 0.18 }));
    core.userData.traceKey = definition.id;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.14, 5), new THREE.MeshBasicMaterial({ color: definition.color, transparent: true, opacity: 0.48 }));
    stem.position.y = -0.14;
    stem.userData.traceKey = definition.id;
    group.add(ring, core, stem);
    island.add(group);
    traceAnchors.set(definition.id, { group, core, ring, baseY: group.position.y, index, active: false, flash: 0 });
    traceTargets.push(core, stem);
  });
  for (let i = 0; i < 28; i += 1) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012 + Math.random() * 0.018, 6, 5), new THREE.MeshBasicMaterial({ color: i % 4 === 0 ? palette.warm : palette.glow, transparent: true, opacity: 0.68 }));
    const a = Math.random() * Math.PI * 2;
    const r = 2.4 + Math.random() * 2.2;
    dot.position.set(Math.cos(a) * r, Math.random() * 2.6 - 0.3, Math.sin(a) * r);
    scene.add(dot);
  }
  const controls = new OrbitControls(camera, renderer.domElement);
  let manualOrbitWindowUntil = 0;
  controls.addEventListener('end', () => { manualOrbitWindowUntil = performance.now() + 1400; });
  controls.addEventListener('start', () => { manualOrbitWindowUntil = performance.now() + 1400; });
  controls.target.set(0, 0.05, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.minDistance = 5.3;
  controls.maxDistance = 12;
  controls.minPolarAngle = 0.42;
  controls.maxPolarAngle = 1.42;
  if (blendPlace) {
    camera.zoom = 1.02;
    camera.updateProjectionMatrix();
    controls.target.set(0, 0.05, 0);
    controls.update();
  }
  const traceRaycaster = new THREE.Raycaster();
  const tracePointer = new THREE.Vector2();
  const pickTraceAt = (event) => {
    const rect = renderer.domElement.getBoundingClientRect();
    tracePointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    tracePointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    traceRaycaster.setFromCamera(tracePointer, camera);
    return traceRaycaster.intersectObjects(traceTargets, false)[0]?.object.userData.traceKey ?? null;
  };
  let pointerDown = null;
  renderer.domElement.addEventListener('pointerdown', (event) => { pointerDown = [event.clientX, event.clientY]; });
  renderer.domElement.addEventListener('pointermove', (event) => {
    const id = pickTraceAt(event);
    renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    onTraceHover(id, event.clientX, event.clientY);
  });
  renderer.domElement.addEventListener('pointerleave', () => {
    renderer.domElement.style.cursor = 'grab';
    onTraceHover(null);
  });
  renderer.domElement.addEventListener('pointerup', (event) => {
    if (!pointerDown) return;
    const moved = Math.hypot(event.clientX - pointerDown[0], event.clientY - pointerDown[1]);
    pointerDown = null;
    if (moved > 6) return;
    const traceId = pickTraceAt(event);
    if (traceId) {
      onTrace(traceId);
      return;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    tracePointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    tracePointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    traceRaycaster.setFromCamera(tracePointer, camera);
    const actionHit = traceRaycaster.intersectObjects(actionTargets, true)[0];
    if (actionHit) {
      const root = actionTargets.find((target) => target === actionHit.object || target.getObjectById(actionHit.object.id));
      if (root?.userData.action) {
        sceneEffects.actionPulse = 1;
        if (root.userData.action === 'train') {
          if (!sceneEffects.trainRunning) startTrainPass();
          else {
            sceneEffects.trainRunning = false;
            sceneEffects.train.userData.running = false;
            sceneEffects.train.userData.energy = 0;
          }
        }
        if (root.userData.action === 'lantern') sceneEffects.lanternLit = !sceneEffects.lanternLit;
        if (root.userData.action === 'beacon') sceneEffects.beaconScanning = !sceneEffects.beaconScanning;
        if (root.userData.action === 'resonator') sceneEffects.genericAction = !sceneEffects.genericAction;
        const stateKey = { train: 'trainRunning', lantern: 'lanternLit', beacon: 'beaconScanning', resonator: 'genericAction' }[root.userData.action];
        onSceneAction(root.userData.action, sceneEffects[stateKey]);
        return;
      }
    }
  });
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    camera.left = -(frustumHeight * aspect) / 2;
    camera.right = (frustumHeight * aspect) / 2;
    camera.top = frustumHeight / 2;
    camera.bottom = -frustumHeight / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  let frame = 0;
  let running = true;
  let audioLevel = 0;
  let spliceProgress = blendPlace ? 1 : 0;
  let stemLevels = { field: 0, melody: 0, response: 0, harmony: 0, bass: 0 };
  const stemEnabled = { field: true, melody: true, response: true, harmony: true, bass: true };
  const animate = () => {
    if (!running) return;
    frame = requestAnimationFrame(animate);
    controls.update();
    island.rotation.y += 0.00055;
    const alignmentAngle = THREE.MathUtils.euclideanModulo(controls.getAzimuthalAngle() + island.rotation.y, Math.PI * 2);
    const alignmentError = Math.abs(Math.atan2(Math.sin(alignmentAngle - 0.97), Math.cos(alignmentAngle - 0.97)));
    const aligned = alignmentError < 0.105;
    if (!resonanceUnlocked && aligned && performance.now() < manualOrbitWindowUntil) {
      resonanceUnlocked = true;
      resonancePulse = 1;
      bridgeParts.forEach(({ segment }) => {
        const side = segment.userData.side;
        if (isMetroScene) {
          gsap.to(segment.position, { x: side * 0.12, duration: 0.64, ease: 'power3.inOut' });
        } else {
          gsap.to(segment.position, { x: side * 0.39, z: 0, duration: 0.82, ease: 'back.out(1.35)' });
          gsap.to(segment.rotation, { y: side * 0.035, duration: 0.82, ease: 'power3.out' });
        }
      });
      gsap.to(seam.material, { opacity: 0.82, duration: 0.42, ease: 'power2.out' });
      if (isMetroScene) {
        startTrainPass();
        onSceneAction('train', true);
      }
      onResonance(true);
    }
    resonancePulse = Math.max(0, resonancePulse - 0.016);
    bridgeParts.forEach(({ segment, lightLine }) => {
      if (lightLine) {
        lightLine.material.opacity = 0.07 + resonancePulse * 0.6 + (resonanceUnlocked ? 0.28 : 0);
        lightLine.scale.y = 1 + resonancePulse * 2.4;
      }
    });
    seam.material.opacity = 0.05 + resonancePulse * 0.78 + (resonanceUnlocked ? 0.3 : 0);
    seam.scale.setScalar(1 + resonancePulse * 1.8 + (resonanceUnlocked ? 0.14 : 0));
    bridgeFlow.material.opacity = Math.min(0.96, resonancePulse * 1.5 + (resonanceUnlocked ? 0.58 : 0));
    bridgeFlow.scale.set(1 + resonancePulse * 2.5, 1 + resonancePulse * 0.8, 1 + resonancePulse * 2.5);
    spliceProgress = THREE.MathUtils.damp(spliceProgress, blendIsland ? 1 : 0, 2.6, 1 / 60);
    island.position.x = THREE.MathUtils.lerp(0, -2.4, spliceProgress);
    island.scale.setScalar(THREE.MathUtils.lerp(defaultIslandScale, defaultIslandScale * 0.98, spliceProgress));
    if (blendIsland) {
      blendIsland.position.x = 0;
      blendIsland.rotation.y = island.rotation.y;
      blendIsland.scale.setScalar(1.32 * spliceProgress);
      if (spliceSeam) spliceSeam.children.forEach((flow, index) => {
        flow.material.opacity = (index === 0 ? 0.7 : 0.56) + Math.sin(performance.now() * 0.002 - index) * 0.12;
      });
    }
    const now = performance.now();
    let trainEnergy = 0;
    if (sceneEffects.train) {
      const train = sceneEffects.train;
      if (train.userData.running) {
        const elapsed = Math.min(1, (now - train.userData.startedAt) / 4300);
        const eased = elapsed < 0.5 ? 2 * elapsed * elapsed : 1 - ((-2 * elapsed + 2) ** 2) / 2;
        train.userData.progress = -0.2 + eased * 1.55;
        const passEnvelope = Math.exp(-(((train.userData.progress - 0.55) / 0.46) ** 2));
        trainEnergy = passEnvelope * (0.28 + 0.72 * Math.sin(Math.PI * elapsed));
        if (elapsed >= 1) {
          train.userData.running = false;
          sceneEffects.trainRunning = false;
          train.userData.progress = 1.37;
          onSceneAction('train', false);
        }
      }
      const route = train.userData.route;
      train.userData.cars.forEach((car, index) => {
        const t = train.userData.progress - index * 0.078;
        car.visible = t >= 0 && t <= 1;
        if (!car.visible) return;
        const point = route.getPointAt(t);
        const tangent = route.getTangentAt(t);
        car.position.copy(point);
        car.rotation.y = -Math.atan2(tangent.z, tangent.x);
      });
      train.userData.energy = trainEnergy;
      const headX = route.getPointAt(THREE.MathUtils.clamp(train.userData.progress, 0, 1)).x;
      train.userData.windowPanes.forEach((pane) => {
        const sweep = Math.exp(-(((pane.userData.worldX - headX) / 0.42) ** 2)) * trainEnergy;
        pane.material.emissiveIntensity = pane.userData.baseIntensity + sweep * 1.55;
      });
      train.userData.buildings.forEach(({ group, baseY, phase }) => {
        const localEnergy = trainEnergy * Math.exp(-(((group.position.x - headX) / 0.72) ** 2));
        group.position.y = baseY + Math.sin(now * 0.055 + phase) * localEnergy * 0.003;
        group.scale.y = 1 + localEnergy * 0.006;
      });
      train.userData.supports.forEach(({ group, baseY, phase }) => {
        group.position.y = baseY + Math.sin(now * 0.075 + phase) * trainEnergy * 0.0025;
      });
      train.userData.signalLamps[0].material.opacity = train.userData.running ? 0.96 : 0.38;
    }
    const energy = Math.max(audioLevel, trainEnergy * 0.86);
    const fieldEnergy = stemEnabled.field ? Math.max(stemLevels.field, energy * 0.22) : 0;
    const scoreEnergy = Math.max(stemLevels.melody, stemLevels.response, stemLevels.harmony, stemLevels.bass);
    rim.intensity = 32 + energy * 70;
    scoreLight.intensity = stemEnabled.melody ? Math.max(stemLevels.melody, energy * 0.12) * 44 : 0;
    artistLight.intensity = sceneEffects.artistLens ? 11 + Math.sin(performance.now() * 0.0007) * 1.8 : 0;
    if (sceneEffects.beacon) {
      const { pivot, volume, lamp } = sceneEffects.beacon;
      if (sceneEffects.beaconScanning) pivot.rotation.y += 0.015;
      volume.material.opacity = sceneEffects.beaconScanning ? 0.11 + Math.sin(performance.now() * 0.004) * 0.025 : 0.065;
      lamp.material.emissiveIntensity = sceneEffects.beaconScanning ? 2.2 + energy * 2 : 1.4 + energy;
      if (sceneEffects.iceMaterial) sceneEffects.iceMaterial.emissiveIntensity = 0.08 + energy * 0.26 + (sceneEffects.beaconScanning ? 0.12 : 0);
    }
    if (sceneEffects.mechanism) {
      const { core, halo, kind, effects = [] } = sceneEffects.mechanism.userData;
      const pulse = sceneEffects.genericAction ? 1 : 0;
      const beat = 0.5 + 0.5 * Math.sin(performance.now() * (sceneEffects.genericAction ? 0.007 : 0.002));
      core.rotation.y += sceneEffects.genericAction ? 0.025 : 0.004;
      core.scale.setScalar(1 + pulse * (0.12 + beat * 0.16) + energy * 0.18);
      core.material.emissiveIntensity = 0.28 + pulse * (0.7 + beat * 0.5) + energy * 0.35;
      halo.scale.setScalar(1 + pulse * (0.2 + beat * 0.7) + energy * 0.1);
      halo.material.opacity = 0.42 + pulse * 0.35 + energy * 0.18;
      effects.forEach((item, index) => {
        const phase = performance.now() * (kind === 'cicada' ? 0.009 : kind === 'rain' ? 0.006 : 0.0028) + index * 1.7;
        if (kind === 'tide' || kind === 'cicada' || kind === 'dawn' || kind === 'fountain') {
          const scale = kind === 'cicada' ? 0.86 + (0.5 + 0.5 * Math.sin(phase)) * (pulse ? 1.25 : 0.18) : 0.8 + (pulse ? (0.55 + 0.45 * Math.sin(phase)) * 1.1 : 0.08);
          item.scale.set(scale, scale * 0.76, 1);
          item.material.opacity = (pulse ? 0.54 : 0.14) * (0.72 + 0.28 * Math.sin(phase));
        } else if (kind === 'rain') {
          item.position.y = -0.18 + ((performance.now() * (pulse ? 0.00055 : 0.00016) + index * 0.17) % 0.78);
          item.material.opacity = pulse ? 0.76 : 0.22;
        } else if (kind === 'canopy') {
          const orbit = phase * 0.35;
          item.position.x = Math.sin(orbit + index) * (0.22 + (index % 3) * 0.1);
          item.position.y = -0.12 + ((performance.now() * (pulse ? 0.00022 : 0.00006) + index * 0.09) % 0.72);
          item.position.z = Math.cos(orbit + index) * 0.27;
          item.material.opacity = pulse ? 0.48 + 0.48 * beat : 0.24;
        }
      });
    }
    resonanceStrands.forEach((strand, index) => {
      const strandEnergy = isMetroScene
        ? trainEnergy
        : Math.max(stemLevels.melody, stemLevels.response, stemLevels.harmony, stemLevels.bass) * (index === 1 ? 0.72 : 1);
      strand.material.opacity = isMetroScene
        ? 0.025 + strandEnergy * 0.72 + sceneEffects.actionPulse * 0.1
        : 0.07 + strandEnergy * 0.72 + sceneEffects.actionPulse * 0.22;
      if (!isMetroScene) strand.rotation.y += 0.0003 + strandEnergy * 0.003;
      strand.scale.setScalar(1 + strandEnergy * (isMetroScene ? 0.012 : 0.07) + sceneEffects.actionPulse * 0.04);
    });
    waterSheen.material.opacity = isMetroScene ? 0.006 + energy * 0.05 : 0.018 + energy * 0.16;
    if (!isMetroScene) waterSheen.rotation.z += 0.0002 + energy * 0.0013;
    if (sceneEffects.train?.userData.shockwaves) {
      sceneEffects.train.userData.shockwaves.forEach((ring, index) => {
        const phase = (now * 0.00022 + index / 3) % 1;
        const scale = 0.55 + phase * 2.4 + trainEnergy * 0.35;
        ring.scale.setScalar(scale);
        ring.material.opacity = trainEnergy * (1 - phase) * 0.42;
      });
    }
    sceneEffects.actionPulse = Math.max(0, sceneEffects.actionPulse - 0.012);
    if (sceneEffects.lantern) {
      sceneEffects.lantern.rotation.y += sceneEffects.lanternLit ? 0.018 : 0.002;
      sceneEffects.lantern.userData.light.material.opacity = sceneEffects.lanternLit ? 1 : 0.52 + energy * 0.3;
    }
    sceneEffects.pondRipples.forEach((ripple, index) => {
      const phase = (performance.now() * 0.00045 + index / 3) % 1;
      const reactive = Math.max(energy * 1.25, sceneEffects.actionPulse);
      const scale = 0.7 + phase * 2.8 + reactive * 0.42;
      ripple.scale.set(scale, scale * 0.7, 1);
      ripple.material.opacity = stemEnabled.field ? reactive * (1 - phase) * 0.6 : 0;
    });
    fieldRings.forEach((ring, index) => {
      const trackEnergy = isMetroScene
        ? Math.max(trainEnergy, index === 0 ? fieldEnergy : scoreEnergy) * 0.5
        : (index === 0 ? fieldEnergy : scoreEnergy);
      const swell = stemEnabled.field ? 1 + trackEnergy * (0.16 + index * 0.03) : 0.82;
      ring.scale.set(swell, 1, swell);
      ring.material.opacity = isMetroScene
        ? 0.025 + trackEnergy * 0.22
        : (stemEnabled.field ? 0.1 + trackEnergy * 0.42 : 0.035);
      ring.rotation.z += stemEnabled.field ? 0.00025 + trackEnergy * 0.0017 : 0;
    });
    traceAnchors.forEach((anchor) => {
      const { group, ring, index, active, baseY } = anchor;
      group.position.y = baseY + Math.sin(performance.now() * 0.0016 + index * 2.1) * 0.035;
      ring.rotation.z += active ? 0.009 : 0.0025;
      anchor.flash = Math.max(0, anchor.flash - 0.012);
      ring.scale.setScalar(1 + anchor.flash * 1.8);
      ring.material.opacity = Math.max(active ? 0.78 : 0.32, 0.32 + anchor.flash);
      anchor.core.material.emissiveIntensity = (active ? 0.82 : 0.12) + anchor.flash * 1.7;
      group.scale.setScalar((active ? 1.1 + Math.sin(performance.now() * 0.008) * 0.035 : 1) + anchor.flash * 0.16);
    });
    const bounds = host.getBoundingClientRect();
    traceAnchors.forEach((anchor, id) => {
      const projected = anchor.group.getWorldPosition(new THREE.Vector3()).project(camera);
      const visible = projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 0.96 && Math.abs(projected.y) < 0.94;
      onTracePosition(id, (projected.x + 1) * bounds.width / 2, (1 - projected.y) * bounds.height / 2, visible);
    });
    renderer.render(scene, camera);
  };
  animate();
  const cleanup = () => {
    running = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    controls.dispose();
    scene.traverse((object) => {
      object.getRenderTarget?.()?.dispose();
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((item) => item.dispose());
      else object.material?.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
  cleanup.setAudioLevel = (level) => { audioLevel = Math.max(0, Math.min(1, level)); };
  cleanup.setBlendPlace = (secondPlace) => {
    buildBlendIsland(secondPlace);
    camera.zoom = secondPlace ? 1.02 : 1;
    camera.updateProjectionMatrix();
    controls.maxDistance = 12;
    if (secondPlace) controls.target.set(0, 0.05, 0);
    else controls.target.set(0, 0.05, 0);
  };
  cleanup.setStemLevels = (levels) => { stemLevels = { ...stemLevels, ...levels }; };
  cleanup.getTrainEnergy = () => sceneEffects.train?.userData.energy ?? 0;
  cleanup.setArtistLens = (enabled) => {
    sceneEffects.artistLens = Boolean(enabled);
    if (place.visual.biome === 'garden') {
      const mono = enabled ? 0.72 : 0;
      island.traverse((object) => {
        if (!object.isMesh || !object.material?.color) return;
        if (!object.userData.artistBaseColor) object.userData.artistBaseColor = object.material.color.clone();
        object.material.color.copy(object.userData.artistBaseColor).lerp(new THREE.Color('#aab7bd'), mono);
      });
      artistLight.color.set(enabled ? '#d9e5ed' : `#${palette.warm.toString(16).padStart(6, '0')}`);
      scene.fog.color.set(enabled ? '#15202b' : '#101a25');
      const mirror = island.getObjectByName('reflective-pond-lens');
      if (mirror?.material) {
        mirror.material.roughness = enabled ? 0.045 : 0.18;
        mirror.material.metalness = enabled ? 0.9 : 0.55;
        mirror.material.color.set(enabled ? '#748994' : '#345565');
      }
    } else if (place.visual.biome === 'metro') {
      key.color.set(enabled ? '#ffd09a' : '#c9e9f4');
      rim.color.set(enabled ? '#42c7e1' : `#${palette.glow.toString(16).padStart(6, '0')}`);
      island.traverse((object) => {
        if (object.isMesh && object.material?.emissive) object.material.emissiveIntensity = enabled ? Math.max(object.material.emissiveIntensity, 0.32) : Math.min(object.material.emissiveIntensity, 0.12);
      });
    } else {
      key.color.set(enabled ? '#ffd18d' : '#c9e9f4');
      rim.color.set(enabled ? '#67dbe1' : `#${palette.glow.toString(16).padStart(6, '0')}`);
      scene.fog.color.set(enabled ? '#243342' : '#101a25');
    }
    scene.fog.density = enabled ? (place.visual.biome === 'garden' ? 0.038 : 0.031) : 0.026;
    const isWeatherLens = place.visual.biome === 'coast' && Boolean(enabled);
    sunDisc.material.opacity = isWeatherLens ? 0.76 : 0;
    sunHalo.material.opacity = isWeatherLens ? 0.12 : 0;
    sunRings.forEach((ring, index) => { ring.material.opacity = isWeatherLens ? 0.24 - index * 0.06 : 0; });
    water.material.roughness = enabled && place.visual.biome === 'garden' ? 0.08 : 0.28;
    water.material.metalness = enabled ? 0.86 : 0.6;
    waterSheen.material.opacity = enabled ? 0.08 : 0.025;
  };
  cleanup.sceneAction = (action, active = true) => {
    sceneEffects.actionPulse = 1;
    if (action === 'train') {
      if (active) startTrainPass();
      else {
        sceneEffects.trainRunning = false;
        if (sceneEffects.train) {
          sceneEffects.train.userData.running = false;
          sceneEffects.train.userData.energy = 0;
        }
      }
    }
    if (action === 'lantern') sceneEffects.lanternLit = active;
    if (action === 'beacon') sceneEffects.beaconScanning = active;
    if (action === 'resonator') sceneEffects.genericAction = active;
  };
  cleanup.setStemState = (stem, enabled) => { if (stem in stemEnabled) stemEnabled[stem] = enabled; };
  cleanup.activateTrace = (id) => {
    const anchor = traceAnchors.get(id);
    if (!anchor || anchor.active) return;
    anchor.active = true;
    anchor.core.material.emissiveIntensity = 1.15;
    anchor.ring.material.opacity = 0.95;
  };
  cleanup.pulseTrace = (id) => {
    const anchor = traceAnchors.get(id);
    if (!anchor) return;
    cleanup.activateTrace(id);
    anchor.flash = 1;
  };
  return cleanup;
}
