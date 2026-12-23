/*
 * AquaTerra sound. Everything is synthesised in the browser with Web Audio:
 * no audio files, no third-party tracks, nothing to license, almost no
 * download. Browsers only allow sound after the first tap or key press, so
 * the engine waits for one (see unlock()).
 *
 * Layers:
 *  - music: a slow generative ambient piece (pads, bass, bells) that never
 *    repeats exactly; brighter by day, darker and slower at night (local clock,
 *    same daylight() the map uses);
 *  - ocean: filtered noise that swells like waves, on the world map and the
 *    start screen;
 *  - effects: short cues for taps and for what the server confirms (a plot
 *    bought, a building started, a harvest, Tide received...), see hooks.ts.
 */
import { daylight } from "@/game/world/palette";

export type Scene = "site" | "world" | "game";

export type Cue =
  | "click"
  | "coin"
  | "purchase"
  | "build"
  | "built"
  | "harvest"
  | "plant"
  | "craft"
  | "travel"
  | "thud"
  | "error";

export interface SoundSettings {
  on: boolean;
  /** 0..1 */
  music: number;
  /** 0..1 */
  sfx: number;
}

const KEY = "aquaterra-sound";
const DEFAULTS: SoundSettings = { on: true, music: 0.6, sfx: 0.8 };

const loadSettings = (): SoundSettings => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && typeof raw === "object") {
      const clamp = (v: unknown, d: number) => (typeof v === "number" && v >= 0 && v <= 1 ? v : d);
      return { on: raw.on !== false, music: clamp(raw.music, DEFAULTS.music), sfx: clamp(raw.sfx, DEFAULTS.sfx) };
    }
  } catch {
    /* private mode */
  }
  return { ...DEFAULTS };
};

/** Phones and tablets (touch-first screens). */
const MOBILE = typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches;

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

/** Chords as MIDI notes. Day: warm major colours; night: minor, lower. */
const DAY_CHORDS = [
  [48, 55, 64, 71], // Cmaj7
  [45, 52, 60, 67], // Am7
  [41, 48, 57, 64], // Fmaj7
  [43, 50, 59, 69], // G6/9
  [45, 52, 59, 64], // Am(add9)
  [41, 48, 55, 64], // Fadd9
];
const NIGHT_CHORDS = [
  [45, 52, 60, 64], // Am
  [41, 48, 57, 60], // F
  [38, 45, 53, 60], // Dm7
  [40, 47, 55, 62], // Em7
];
/** bells: A minor / C major pentatonic, high */
const BELLS = [72, 74, 76, 79, 81, 84, 86, 88];

const MUSIC_GAIN = 0.32;
const OCEAN_GAIN = 0.22;
const SFX_GAIN = 0.55;

class SoundEngine {
  settings: SoundSettings = loadSettings();
  private listeners = new Set<() => void>();
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private oceanBus!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private noise!: AudioBuffer;
  private scene: Scene = "site";
  private chordTimer = 0;
  private bellTimer = 0;
  private chordIx = 0;
  private oceanStarted = false;
  private lastClick = 0;

  /* ---------- settings ---------- */

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getSettings = () => this.settings;

  update(patch: Partial<SoundSettings>) {
    this.settings = { ...this.settings, ...patch };
    try {
      localStorage.setItem(KEY, JSON.stringify(this.settings));
    } catch {
      /* ignore */
    }
    this.listeners.forEach((l) => l());
    if (this.settings.on) this.unlock();
    this.applyLevels();
    this.applyScene();
  }

  /* ---------- lifecycle ---------- */

  /** Called on the first user gesture (browsers block audio before one). */
  unlock = () => {
    if (!this.settings.on) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      try {
        // Phones: a bigger audio buffer, so the synth never runs dry (heard as clicks).
        this.ctx = new AC(MOBILE ? { latencyHint: "playback" } : undefined);
      } catch {
        return;
      }
      this.build();
      this.applyScene();
    }
    if (this.ctx.state === "suspended" && document.visibilityState === "visible") this.ctx.resume().catch(() => undefined);
  };

  install() {
    const once = () => this.unlock();
    window.addEventListener("pointerdown", once, { capture: true });
    window.addEventListener("keydown", once, { capture: true });
    window.addEventListener("touchend", once, { capture: true });
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.visibilityState === "hidden") this.ctx.suspend().catch(() => undefined);
      else if (this.settings.on) this.ctx.resume().catch(() => undefined);
    });
  }

  setScene(scene: Scene) {
    if (scene === this.scene) return;
    this.scene = scene;
    this.applyScene();
  }

  private build() {
    const ctx = this.ctx!;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.connect(comp);

    // a soft hall made from decaying noise
    // a long stereo convolution is heavy for phone CPUs, so phones get a shorter hall
    const len = Math.floor(ctx.sampleRate * (MOBILE ? 1.6 : 3.2));
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    this.reverb.connect(wet).connect(this.master);

    this.musicBus = ctx.createGain();
    this.oceanBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.musicBus.gain.value = 0;
    this.oceanBus.gain.value = 0;
    for (const bus of [this.musicBus, this.oceanBus, this.sfxBus]) bus.connect(this.master);
    this.musicBus.connect(this.reverb);
    this.sfxBus.connect(this.reverb);

    const nlen = ctx.sampleRate * 4;
    this.noise = ctx.createBuffer(1, nlen, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    // pink-ish noise (cheap filter) so the sea is not a hiss
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < nlen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029591;
      b1 = 0.985 * b1 + w * 0.032534;
      b2 = 0.95 * b2 + w * 0.048056;
      nd[i] = (b0 + b1 + b2 + w * 0.1848) * 0.9;
    }
    this.applyLevels();
  }

  /** Everything falls silent for a moment (a scene of the story). */
  hush(on: boolean) {
    if (on === this.hushed) return;
    this.hushed = on;
    this.applyLevels();
  }
  private hushed = false;

  /** One key of a piano, left to die away. */
  note(midiNote = 69) {
    if (!this.ctx || !this.settings.on) return;
    const t = this.ctx.currentTime;
    [1, 2, 3, 4.02].forEach((k, i) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.frequency.value = midi(midiNote) * k;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime([0.32, 0.12, 0.05, 0.02][i], t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6 / (1 + i * 0.6));
      o.connect(g).connect(this.sfxBus);
      o.start(t);
      o.stop(t + 3.8);
    });
  }

  private applyLevels() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.settings.on && !this.hushed ? 1 : 0, t, 0.15);
    this.sfxBus.gain.setTargetAtTime(SFX_GAIN * this.settings.sfx, t, 0.05);
    const wantsMusic = this.settings.on && this.scene !== "site";
    this.musicBus.gain.setTargetAtTime(wantsMusic ? MUSIC_GAIN * this.settings.music : 0, t, 1.2);
    const wantsOcean = this.settings.on && this.scene === "world";
    this.oceanBus.gain.setTargetAtTime(wantsOcean ? OCEAN_GAIN * Math.max(0.35, this.settings.music) : 0, t, 1.5);
  }

  private applyScene() {
    this.applyLevels();
    if (!this.ctx) return;
    const music = this.settings.on && this.scene !== "site";
    if (music && !this.chordTimer) {
      this.nextChord();
      this.nextBell();
    } else if (!music && this.chordTimer) {
      window.clearTimeout(this.chordTimer);
      window.clearTimeout(this.bellTimer);
      this.chordTimer = 0;
      this.bellTimer = 0;
    }
    if (this.scene === "world" && this.settings.on && !this.oceanStarted) this.startOcean();
  }

  /* ---------- music ---------- */

  private get night() {
    return daylight() < 0.4;
  }

  private nextChord = () => {
    const ctx = this.ctx!;
    const night = this.night;
    const chords = night ? NIGHT_CHORDS : DAY_CHORDS;
    // mostly walk forward, sometimes jump: long but not looping
    this.chordIx = Math.random() < 0.75 ? (this.chordIx + 1) % chords.length : Math.floor(Math.random() * chords.length);
    const chord = chords[this.chordIx % chords.length];
    const dur = night ? 12 : 9.5;
    const t = ctx.currentTime + 0.05;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(night ? 520 : 900, t);
    filter.frequency.linearRampToValueAtTime(night ? 760 : 1500, t + dur * 0.5);
    filter.frequency.linearRampToValueAtTime(night ? 480 : 850, t + dur + 4);
    filter.Q.value = 0.6;
    filter.connect(this.musicBus);

    chord.forEach((n, i) => {
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = i === 0 ? "sine" : "triangle";
        o.frequency.value = midi(i === 0 ? n - 12 : n);
        o.detune.value = det;
        const g = ctx.createGain();
        const peak = i === 0 ? 0.16 : 0.06;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(peak, t + 3);
        g.gain.setValueAtTime(peak, t + dur - 0.5);
        g.gain.linearRampToValueAtTime(0, t + dur + 4);
        o.connect(g).connect(filter);
        o.start(t);
        o.stop(t + dur + 4.2);
      }
    });
    this.chordTimer = window.setTimeout(this.nextChord, dur * 1000);
  };

  private nextBell = () => {
    const ctx = this.ctx!;
    const night = this.night;
    if (Math.random() < (night ? 0.35 : 0.55)) {
      const n = BELLS[Math.floor(Math.random() * BELLS.length)] - (night ? 12 : 0);
      this.bell(midi(n), ctx.currentTime + 0.02, night ? 0.05 : 0.07, this.musicBus, 3.5);
      if (Math.random() < 0.3) this.bell(midi(n + 7), ctx.currentTime + 0.38, 0.04, this.musicBus, 3);
    }
    this.bellTimer = window.setTimeout(this.nextBell, (night ? 2400 : 1600) + Math.random() * 1400);
  };

  private bell(freq: number, t: number, gain: number, dest: AudioNode, decay = 1.6) {
    const ctx = this.ctx!;
    for (const [mul, k] of [[1, 1], [2.76, 0.25], [5.4, 0.08]] as const) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq * mul;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain * k, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay / mul);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + decay / mul + 0.05);
    }
  }

  /* ---------- ocean ---------- */

  private startOcean() {
    const ctx = this.ctx!;
    this.oceanStarted = true;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 650;
    const swell = ctx.createGain();
    swell.gain.value = 0.55;
    src.connect(lp).connect(swell).connect(this.oceanBus);
    // two slow waves at different rates: the swell never lines up the same way
    for (const [rate, depth, target] of [
      [0.085, 0.35, swell.gain],
      [0.13, 0.15, swell.gain],
      [0.07, 260, lp.frequency],
    ] as const) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = rate;
      const d = ctx.createGain();
      d.gain.value = depth;
      lfo.connect(d).connect(target);
      lfo.start();
    }
    src.start();
  }

  /* ---------- effects ---------- */

  private tone(freq: number, t: number, dur: number, gain: number, type: OscillatorType = "sine", to?: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private hiss(t: number, dur: number, gain: number, type: BiquadFilterType, f0: number, f1?: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.Q.value = type === "bandpass" ? 1.2 : 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(t, Math.random() * 3);
    src.stop(t + dur + 0.05);
  }

  play(cue: Cue) {
    if (!this.settings.on || this.settings.sfx <= 0) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime + 0.01;
    switch (cue) {
      case "click": {
        if (this.scene === "site") return;
        if (t - this.lastClick < 0.06) return;
        this.lastClick = t;
        this.tone(1250, t, 0.05, 0.07, "sine", 820);
        break;
      }
      case "coin":
        this.tone(1318.5, t, 0.12, 0.12, "triangle");
        this.tone(1760, t + 0.08, 0.35, 0.12, "triangle");
        this.bell(3520, t + 0.08, 0.03, this.sfxBus, 0.6);
        break;
      case "purchase":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, t + i * 0.075, 0.45, 0.11, "triangle"));
        this.bell(2093, t + 0.3, 0.05, this.sfxBus, 1.4);
        break;
      case "build":
        for (let i = 0; i < 3; i++) {
          const k = t + i * 0.16;
          this.tone(170 - i * 12, k, 0.12, 0.22, "sine", 90);
          this.hiss(k, 0.07, 0.25, "bandpass", 1800);
        }
        break;
      case "built":
        [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, t + i * 0.06, 0.6, 0.1, "triangle"));
        this.hiss(t, 0.9, 0.06, "highpass", 6000);
        this.bell(1568, t + 0.32, 0.06, this.sfxBus, 1.8);
        break;
      case "harvest":
        this.hiss(t, 0.25, 0.12, "highpass", 2500);
        [783.99, 987.77, 1174.66].forEach((f, i) => this.tone(f, t + 0.05 + i * 0.07, 0.22, 0.12, "triangle"));
        break;
      case "plant":
        this.tone(220, t, 0.15, 0.2, "sine", 110);
        this.hiss(t, 0.12, 0.12, "lowpass", 900);
        this.tone(880, t + 0.12, 0.25, 0.08, "triangle");
        break;
      case "craft":
        this.bell(880, t, 0.08, this.sfxBus, 0.9);
        this.bell(1244.5, t + 0.12, 0.07, this.sfxBus, 0.9);
        this.hiss(t, 0.1, 0.12, "bandpass", 3000);
        break;
      case "travel":
        this.hiss(t, 1.1, 0.22, "bandpass", 300, 2400);
        this.tone(330, t + 0.2, 0.6, 0.05, "sine", 660);
        break;
      case "thud":
        this.tone(110, t, 0.35, 0.3, "sine", 45);
        this.hiss(t, 0.4, 0.2, "lowpass", 600, 150);
        break;
      case "error":
        this.tone(440, t, 0.14, 0.08, "sine");
        this.tone(330, t + 0.12, 0.22, 0.08, "sine");
        break;
    }
  }
}

export const sound = new SoundEngine();
