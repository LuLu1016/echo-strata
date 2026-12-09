import * as Tone from 'tone';

// Each place supplies an authored score. The renderer turns it into four
// synchronized parts: a configurable lead, a responding counterline, moving
// bass, and changing chord voicings. Chords span four bars; a slower quarter-
// note lead may span eight. There is no noise oscillator in the music bus.
export class AudioEngine {
  constructor() {
    this.started = false;
    this.sequences = [];
    this.chorusStarted = false;
    this.master = new Tone.Gain(0.78);
    this.limiter = new Tone.Limiter(-1).toDestination();
    this.master.connect(this.limiter);
    this.meter = new Tone.Meter({ normalRange: true, smoothing: 0.72 });
    this.master.connect(this.meter);
    // A real time-domain tap for the on-canvas oscilloscope. This is the
    // composed Tone.js score bus; field recordings stay on their own player.
    this.waveform = new Tone.Analyser('waveform', 256);
    this.master.connect(this.waveform);
    this.mediaTaps = new Map();
    this.stems = {
      melody: new Tone.Gain(1),
      response: new Tone.Gain(1),
      harmony: new Tone.Gain(1),
      bass: new Tone.Gain(1),
    };
    this.stemMeters = Object.fromEntries(Object.entries(this.stems).map(([name, gain]) => {
      const meter = new Tone.Meter({ normalRange: true, smoothing: 0.66 });
      gain.connect(meter);
      return [name, meter];
    }));
    this.delay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.14, wet: 0.16 });
    this.reverb = new Tone.Reverb({ decay: 5.2, preDelay: 0.14, wet: 0.24 });
    this.chorus = new Tone.Chorus({ frequency: 0.22, delayTime: 5, depth: 0.14, wet: 0.17 });

    this.lead = new Tone.FMSynth({
      harmonicity: 2.4,
      modulationIndex: 3.2,
      oscillator: { type: 'sine' },
      modulation: { type: 'sine' },
      envelope: { attack: 0.012, decay: 0.58, sustain: 0.05, release: 1.4 },
      modulationEnvelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.35 },
    });
    this.counter = new Tone.Synth({
      oscillator: { type: 'triangle8' },
      envelope: { attack: 0.035, decay: 0.36, sustain: 0.09, release: 1.2 },
    });
    this.pad = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.75, decay: 0.45, sustain: 0.35, release: 2.6 },
    });
    this.bass = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.06, decay: 0.34, sustain: 0.34, release: 1.1 },
    });
    this.preview = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.008, decay: 0.32, sustain: 0.02, release: 1.15 },
    });
    this.bassFilter = new Tone.Filter(300, 'lowpass');
    this.leadPan = new Tone.Panner(-0.12);
    this.counterPan = new Tone.Panner(0.17);
    this.padPan = new Tone.Panner(0);
    this.bassPan = new Tone.Panner(0);
    this.lead.volume.value = -13;
    this.counter.volume.value = -20;
    this.pad.volume.value = -19;
    this.bass.volume.value = -18;
    this.preview.volume.value = -15;
    this.lead.chain(this.delay, this.reverb, this.leadPan, this.stems.melody, this.master);
    this.counter.chain(this.delay, this.reverb, this.counterPan, this.stems.response, this.master);
    this.pad.chain(this.chorus, this.reverb, this.padPan, this.stems.harmony, this.master);
    this.bass.chain(this.bassFilter, this.reverb, this.bassPan, this.stems.bass, this.master);
    this.preview.chain(this.delay, this.reverb, this.leadPan, this.stems.melody, this.master);
  }

  playNote(note) {
    if (!this.started || !note || this.stems.melody.gain.value < 0.05) return;
    this.preview.triggerAttackRelease(note, '8n', Tone.now(), 0.34);
  }

  playResonance(chord) {
    if (!this.started || !chord) return;
    const now = Tone.now();
    const notes = Array.isArray(chord) ? chord.slice(0, 4) : [chord];
    if (this.stems.melody.gain.value >= 0.05) {
      notes.forEach((note, index) => this.preview.triggerAttackRelease(note, '8n', now + index * 0.105, 0.42));
    }
    if (this.stems.harmony.gain.value >= 0.05) this.pad.triggerAttackRelease(chord, '2n', now + 0.18, 0.34);
  }

  async unlock() {
    await Tone.start();
  }

  setStemEnabled(stem, enabled) {
    const gain = this.stems[stem]?.gain;
    if (!gain) return;
    gain.rampTo(enabled ? 1 : 0, 0.16);
  }

  getLevel() {
    const value = this.meter.getValue();
    return Array.isArray(value) ? Math.max(...value) : value;
  }

  getWaveform() {
    return this.waveform.getValue();
  }

  connectMediaElement(element, key) {
    if (!element || this.mediaTaps.has(key)) return;
    const context = Tone.getContext().rawContext;
    const source = context.createMediaElementSource(element);
    const analyser = context.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    source.connect(analyser);
    // The tap replaces the media element's direct output path. It does not
    // create a second audible copy; this lets the score canvas read the real
    // field recording as well as the authored Tone.js voices.
    analyser.connect(context.destination);
    this.mediaTaps.set(key, { source, analyser, samples: new Float32Array(analyser.fftSize) });
  }

  getMediaWaveform() {
    const taps = [...this.mediaTaps.values()];
    if (!taps.length) return null;
    const mixed = new Float32Array(taps[0].samples.length);
    let active = 0;
    taps.forEach(({ analyser, samples }) => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      if (rms > 0.001) active += 1;
      for (let i = 0; i < samples.length; i += 1) mixed[i] += samples[i] / taps.length;
    });
    return active ? mixed : null;
  }

  getMediaLevel(key) {
    const tap = this.mediaTaps.get(key);
    if (!tap) return 0;
    tap.analyser.getFloatTimeDomainData(tap.samples);
    return Math.sqrt(tap.samples.reduce((sum, value) => sum + value * value, 0) / tap.samples.length);
  }

  getStemLevel(stem) {
    const value = this.stemMeters[stem]?.getValue() ?? 0;
    return Array.isArray(value) ? Math.max(...value) : value;
  }

  applyArrangement(arrangement = {}) {
    const lead = arrangement.lead ?? {};
    const response = arrangement.response ?? {};
    const harmony = arrangement.harmony ?? {};
    const bass = arrangement.bass ?? {};
    this.lead.set({
      harmonicity: lead.harmonicity ?? 2.4,
      modulationIndex: lead.modulation_index ?? 3.2,
      oscillator: { type: lead.wave ?? 'sine' },
      envelope: { attack: lead.attack ?? 0.012, decay: lead.decay ?? 0.58, release: lead.release ?? 1.4 },
    });
    this.counter.set({
      oscillator: { type: response.wave ?? 'triangle8' },
      envelope: { attack: response.attack ?? 0.035, decay: response.decay ?? 0.36, release: response.release ?? 1.2 },
    });
    this.pad.set({
      oscillator: { type: harmony.wave ?? 'sine' },
      envelope: { attack: harmony.attack ?? 0.75, release: harmony.release ?? 2.6 },
    });
    this.bass.set({
      oscillator: { type: bass.wave ?? 'triangle' },
      envelope: { attack: bass.attack ?? 0.06, release: bass.release ?? 1.1 },
    });
    this.bassFilter.frequency.rampTo(bass.filter_hz ?? 300, 0.08);
    this.delay.wet.rampTo(arrangement.delay_wet ?? 0.16, 0.08);
    this.reverb.wet.rampTo(arrangement.reverb_wet ?? 0.24, 0.08);
    this.lead.volume.rampTo(lead.volume_db ?? -13, 0.08);
    this.counter.volume.rampTo(response.volume_db ?? -20, 0.08);
    this.pad.volume.rampTo(harmony.volume_db ?? -19, 0.08);
    this.bass.volume.rampTo(bass.volume_db ?? -18, 0.08);
  }

  async start(score, blendScore = undefined) {
    await Tone.start();
    if (!this.chorusStarted) {
      this.chorus.start();
      this.chorusStarted = true;
    }
    this.stop();
    this.applyArrangement(score.arrangement);
    Tone.Transport.bpm.value = score.tempo_bpm;
    Tone.Transport.swing = score.swing ?? 0.08;

    const a = score.melody_a ?? score.melody_pattern ?? [];
    const b = score.melody_b ?? a;
    const cadence = score.melody_cadence ?? a;
    const fourBarPhrase = [...a, ...b, ...a, ...cadence];
    const lead = new Tone.Sequence((time, step) => {
      if (step === null || step === undefined) return;
      const index = typeof step === 'number' ? step : step.note;
      const duration = typeof step === 'number' ? '8n' : step.duration ?? '8n';
      const velocity = typeof step === 'number' ? 0.35 : step.velocity ?? 0.35;
      this.lead.triggerAttackRelease(score.scale_notes[index], duration, time, velocity);
    }, fourBarPhrase, score.lead_step ?? '8n');

    const harmony = new Tone.Sequence((time, chordIndex) => {
      if (chordIndex === null || chordIndex === undefined) return;
      const chord = score.chord_progression[chordIndex % score.chord_progression.length];
      this.pad.triggerAttackRelease(chord, '1m', time, 0.22);
    }, score.chord_pattern ?? score.chord_progression.map((_, index) => index), '1m');

    const bass = new Tone.Sequence((time, noteIndex) => {
      if (noteIndex === null || noteIndex === undefined) return;
      const note = typeof noteIndex === 'number' ? score.bass_notes[noteIndex % score.bass_notes.length] : noteIndex;
      this.bass.triggerAttackRelease(note, '2n', time, 0.34);
    }, score.bass_pattern ?? score.bass_notes.map((_, index) => index), score.bass_step ?? '2n');

    const counterScore = blendScore ?? score;
    // In a two-place edit, borrow the second score's rhythmic contour but
    // voice it in the first place's scale. It is a deliberate recomposition,
    // not a claim that the two recordings share a musical tradition.
    const counterNotes = blendScore
      ? counterScore.counter_notes.map((_, degree) => score.scale_notes[degree % score.scale_notes.length])
      : score.counter_notes;
    const counterPattern = counterScore.counter_pattern ?? Array(16).fill(null);
    const counter = new Tone.Sequence((time, step) => {
      if (step === null || step === undefined) return;
      const note = typeof step === 'number' ? counterNotes[step] : step.note;
      const duration = typeof step === 'number' ? '4n' : step.duration ?? '4n';
      const velocity = typeof step === 'number' ? 0.2 : step.velocity ?? 0.2;
      if (note) this.counter.triggerAttackRelease(note, duration, time, velocity);
    }, counterPattern, '4n');

    this.sequences = [lead, harmony, bass, counter];
    this.sequences.forEach((sequence) => sequence.start(0));
    Tone.Transport.start();
    this.started = true;
  }

  stop() {
    this.sequences.forEach((sequence) => {
      sequence.stop();
      sequence.dispose();
    });
    this.sequences = [];
    if (this.started) {
      Tone.Transport.stop();
      Tone.Transport.cancel(0);
      Tone.Transport.position = 0;
      this.lead.triggerRelease();
      this.counter.triggerRelease();
      this.pad.releaseAll();
      this.bass.triggerRelease();
      this.started = false;
    }
  }
}
