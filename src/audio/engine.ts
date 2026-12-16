import {
  DEFAULT_AUDIO_SETTINGS,
  mixForCue,
  normalizeAudioSettings,
  type AudioSettings,
  type CueId,
  type SfxId,
  type TensionTier,
} from './policy';

const midi = (n: number): number => 440 * Math.pow(2, (n - 69) / 12);

interface CueSpec {
  bpm: number;
  chords: number[][];
  /** melody[bar % melody.length][beat 0..2] = MIDI note or null */
  melody: (number | null)[][];
  padGain: number;
  feltGain: number;
  pluckGain: number;
  pulse?: boolean;
  drone?: number | null;
  onceBars?: number;
}

const DmAdd9 = [50, 53, 57, 64];
const GOverD = [50, 55, 59, 62];
const BbMaj7 = [46, 50, 53, 57];
const A7Sus4 = [45, 50, 52, 55];
const Fmaj7 = [53, 57, 60, 64];
const Em7b5 = [52, 55, 58, 62];

const MOTIF = [
  [69, null, null],
  [null, 74, null],
  [72, null, 71],
  [null, 67, null],
  [69, null, null],
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

const CUE_SPECS: Record<CueId, CueSpec> = {
  title: {
    bpm: 62,
    chords: [DmAdd9, GOverD, BbMaj7, A7Sus4],
    melody: MOTIF,
    padGain: 1,
    feltGain: 1,
    pluckGain: 0,
    drone: null,
  },
  prologue: {
    bpm: 66,
    chords: [DmAdd9, GOverD, BbMaj7, A7Sus4],
    melody: [
      [null, null, null],
      [null, 74, null],
      [null, null, null],
      [null, 69, null],
      [null, null, null],
      [74, null, 72],
      [null, null, null],
      [69, null, null],
    ],
    padGain: 0.9,
    feltGain: 0.85,
    pluckGain: 0.25,
    drone: 38,
  },
  briefing: {
    bpm: 70,
    chords: [DmAdd9, GOverD, BbMaj7, A7Sus4],
    melody: [
      [69, null, 72],
      [74, null, null],
      [null, 71, null],
      [69, null, null],
      [null, null, null],
      [67, null, 69],
      [null, null, null],
      [null, null, null],
    ],
    padGain: 0.6,
    feltGain: 0.55,
    pluckGain: 0.5,
    drone: null,
  },
  scene: {
    bpm: 58,
    chords: [DmAdd9, GOverD, BbMaj7, A7Sus4, Fmaj7, Em7b5, DmAdd9, A7Sus4],
    melody: [
      [null, null, null],
      [null, null, null],
      [69, null, null],
      [null, null, 67],
      [null, null, null],
      [null, 64, null],
      [null, null, null],
      [69, null, null],
    ],
    padGain: 0.55,
    feltGain: 0.5,
    pluckGain: 0,
    drone: 38,
  },
  warroom: {
    bpm: 64,
    chords: [DmAdd9, DmAdd9, BbMaj7, A7Sus4, DmAdd9, GOverD, BbMaj7, A7Sus4],
    melody: [
      [null, null, null],
      [null, null, null],
      [null, 69, null],
      [null, null, null],
      [null, null, null],
      [null, null, null],
      [null, 67, null],
      [null, null, null],
    ],
    padGain: 0.72,
    feltGain: 0.35,
    pluckGain: 0.2,
    pulse: true,
    drone: 38,
  },
  report: {
    bpm: 60,
    chords: [DmAdd9, BbMaj7, GOverD, A7Sus4],
    melody: [
      [69, null, null],
      [74, null, 72],
      [71, null, null],
      [69, null, null],
    ],
    padGain: 0.85,
    feltGain: 0.85,
    pluckGain: 0,
    drone: 38,
    onceBars: 4,
  },
  'epilogue-abertura': {
    bpm: 66,
    chords: [
      [50, 54, 57, 62],
      [55, 59, 62, 66],
      [47, 50, 54, 57],
      [45, 50, 52, 57],
      [50, 54, 57, 62],
      [55, 59, 62, 66],
      [47, 50, 54, 57],
      [45, 50, 52, 57],
    ],
    melody: [
      [69, null, null],
      [74, null, 76],
      [74, null, 73],
      [74, null, null],
      [null, null, null],
      [69, null, 71],
      [73, null, null],
      [74, null, null],
    ],
    padGain: 1,
    feltGain: 0.9,
    pluckGain: 0.3,
    drone: 38,
  },
  'epilogue-guerra': {
    bpm: 52,
    chords: [DmAdd9, GOverD, BbMaj7, A7Sus4],
    melody: [
      [69, null, null],
      [null, 74, null],
      [72, null, null],
      [71, null, null],
      [69, null, null],
      [null, null, 67],
      [69, null, null],
      [null, null, null],
    ],
    padGain: 0.95,
    feltGain: 0.8,
    pluckGain: 0,
    drone: 38,
  },
  'epilogue-punho': {
    bpm: 54,
    chords: [
      [50, 53, 57, 60],
      [46, 50, 53, 57],
      [50, 53, 57, 60],
      [45, 50, 52, 57],
    ],
    melody: [
      [57, null, null],
      [null, null, null],
      [62, null, 60],
      [null, null, null],
      [57, null, null],
      [null, 59, null],
      [null, null, null],
      [null, null, null],
    ],
    padGain: 1,
    feltGain: 0.85,
    pluckGain: 0,
    drone: 26,
  },
  'epilogue-golpe': {
    bpm: 56,
    chords: [
      [50, 53, 58, 64],
      [50, 55, 59, 61],
      [46, 50, 52, 57],
      [45, 50, 51, 55],
    ],
    melody: [
      [69, null, null],
      [null, 73, null],
      [72, null, 70],
      [null, 67, null],
      [69, null, null],
      [null, null, null],
      [null, null, null],
      [null, null, null],
    ],
    padGain: 1,
    feltGain: 0.75,
    pluckGain: 0,
    drone: 37,
  },
};

const cueGainFor = (cue: CueId, ducked: boolean, tension: TensionTier): number => mixForCue(cue, ducked, tension).musicGain;

type Ctx = AudioContext;

class AudioDirector {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private noise: AudioBuffer | null = null;
  private settings: AudioSettings = { ...DEFAULT_AUDIO_SETTINGS };

  private cue: CueId = 'title';
  private tension: TensionTier = 0;
  private ducked = false;
  private activeCue: CueId | null = null;
  private cueGain: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextBarTime = 0;
  private bar = 0;
  private failing = false;

  isRunning(): boolean {
    return this.ctx?.state === 'running';
  }

  currentCue(): CueId {
    return this.activeCue ?? this.cue;
  }

  private ensure(): Ctx | null {
    if (this.failing) return null;
    if (this.ctx) return this.ctx;
    try {
      const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const AC = w.AudioContext ?? w.webkitAudioContext;
      if (!AC) {
        this.failing = true;
        return null;
      }
      const ctx = new AC();
      this.ctx = ctx;
      const master = ctx.createGain();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 3;
      comp.attack.value = 0.01;
      comp.release.value = 0.25;
      master.connect(comp);
      comp.connect(ctx.destination);

      const musicBus = ctx.createGain();
      const musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 16000;
      musicFilter.Q.value = 0.4;
      musicBus.connect(musicFilter);
      musicFilter.connect(master);

      const sfxBus = ctx.createGain();
      sfxBus.connect(master);

      // 1 s of white noise for paper/stamp textures
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      this.master = master;
      this.musicBus = musicBus;
      this.musicFilter = musicFilter;
      this.sfxBus = sfxBus;
      this.noise = buf;
      this.applySettings(true);
      return ctx;
    } catch {
      this.failing = true;
      return null;
    }
  }

  unlock(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    if (!this.activeCue || this.activeCue !== this.cue) {
      this.startCue(this.cue);
    }
  }

  setSettings(input: AudioSettings): void {
    this.settings = normalizeAudioSettings(input);
    this.applySettings(false);
    if (this.activeCue) this.applyMix();
  }

  private applySettings(immediate: boolean): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.musicBus || !this.sfxBus) return;
    const t = ctx.currentTime;
    const master = this.settings.mute ? 0 : this.settings.master;
    const music = this.settings.music * (this.settings.reduced ? 0.4 : 1);
    const sfx = this.settings.sfx * (this.settings.reduced ? 0.5 : 1);
    const set = (param: AudioParam, value: number) => {
      if (immediate) param.setValueAtTime(value, t);
      else {
        param.cancelScheduledValues(t);
        param.setTargetAtTime(value, t, 0.08);
      }
    };
    set(this.master.gain, master);
    set(this.musicBus.gain, music);
    set(this.sfxBus.gain, sfx);
  }

  setCue(cue: CueId, tension: TensionTier, ducked: boolean): void {
    this.cue = cue;
    this.tension = tension;
    this.ducked = ducked;
    const ctx = this.ctx;
    if (!ctx) return;
    if (!this.activeCue) return;
    if (this.activeCue !== cue) {
      this.startCue(cue);
    } else {
      this.applyMix();
    }
  }

  private applyMix(): void {
    const ctx = this.ctx;
    if (!ctx || !this.cueGain || !this.musicFilter || !this.activeCue) return;
    const t = ctx.currentTime;
    const g = cueGainFor(this.activeCue, this.ducked, this.tension);
    this.cueGain.gain.cancelScheduledValues(t);
    this.cueGain.gain.setTargetAtTime(g * (0.94 + this.tension * 0.03), t, 0.35);
    this.musicFilter.frequency.cancelScheduledValues(t);
    this.musicFilter.frequency.setTargetAtTime(this.ducked ? 1400 : 16000, t, 0.3);
  }

  private stopTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private startCue(cue: CueId): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const oldGain = this.cueGain;
    this.stopTimer();
    if (oldGain) {
      const t = ctx.currentTime;
      oldGain.gain.cancelScheduledValues(t);
      oldGain.gain.setTargetAtTime(0, t, 0.35);
      const dead = oldGain;
      window.setTimeout(() => {
        try {
          dead.disconnect();
        } catch {
          /* already disconnected */
        }
      }, 2200);
    }
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.musicBus);
    this.cueGain = gain;
    this.activeCue = cue;
    this.bar = 0;
    this.nextBarTime = ctx.currentTime + 0.08;
    this.applyMix();
    // fade in
    const target = cueGainFor(cue, this.ducked, this.tension);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 1.2);

    const spec = CUE_SPECS[cue];
    const beat = 60 / spec.bpm;
    const barDur = beat * 3;

    const tick = () => {
      const c = this.ctx;
      if (!c || this.activeCue !== cue) return;
      while (this.nextBarTime < c.currentTime + 0.7) {
        if (spec.onceBars !== undefined && this.bar >= spec.onceBars) {
          this.stopTimer();
          break;
        }
        this.scheduleBar(spec, gain, this.bar, this.nextBarTime, beat);
        this.bar++;
        this.nextBarTime += barDur;
      }
    };
    tick();
    this.timer = setInterval(tick, 220);
  }

  private scheduleBar(spec: CueSpec, out: GainNode, barIndex: number, time: number, beat: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const barDur = beat * 3;
    const chord = spec.chords[barIndex % spec.chords.length];
    this.pad(ctx, out, chord, time, barDur, spec.padGain * 0.9);
    if (spec.drone != null) {
      this.pad(ctx, out, [spec.drone], time, barDur, spec.padGain * 0.55, 480);
    }
    if (this.tension >= 1) {
      const tenseNotes = this.tension === 2 ? [chord[0] + 1, chord[0] + 6] : [chord[0] + 7];
      this.pad(ctx, out, tenseNotes, time, barDur, spec.padGain * 0.25, 620);
    }
    const cycle = Math.floor(barIndex / spec.melody.length);
    const row = spec.melody[barIndex % spec.melody.length];
    for (let b = 0; b < 3; b++) {
      let note = row[b];
      const t = time + b * beat + (cycle % 2 === 1 ? 0.018 : 0);
      if (note != null) {
        // Subtle variation on repeated cycles: move the echo an octave, never on the strong beat.
        if (cycle % 2 === 1 && b !== 0) note = note >= 72 ? note - 12 : note + 12;
        this.felt(ctx, out, note, t, 1.7 + beat, spec.feltGain * (b === 0 ? 1 : 0.82));
      }
      if (spec.pluckGain > 0 && (b === 0 || (b === 2 && barIndex % 2 === 1))) {
        const pn = b === 0 ? chord[chord.length - 1] : chord[1];
        this.pluck(ctx, out, pn, t + (b === 2 ? 0.02 : 0), spec.pluckGain);
      }
      if (spec.pulse && barIndex % 2 === 0) this.pulse(ctx, out, t, beat * 0.45);
    }
  }

  private pad(ctx: Ctx, out: GainNode, notes: number[], time: number, dur: number, gain: number, cutoff = 760): void {
    for (const n of notes) {
      const f = midi(n);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(0.05 * gain, time + Math.min(1.4, dur * 0.45));
      env.gain.setValueAtTime(0.05 * gain, time + dur * 0.8);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 2.0);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      filter.Q.value = 0.5;
      filter.connect(env);
      env.connect(out);
      for (const detune of [-4, 4]) {
        const osc = ctx.createOscillator();
        osc.type = n < 48 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        osc.detune.value = detune;
        const g = ctx.createGain();
        g.gain.value = 0.5;
        osc.connect(g);
        g.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 2.1);
      }
    }
  }

  private felt(ctx: Ctx, out: GainNode, note: number, time: number, dur: number, vel: number): void {
    const f = midi(note);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(0.16 * vel, time + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2300, time);
    filter.frequency.exponentialRampToValueAtTime(900, time + dur * 0.8);
    filter.connect(env);
    env.connect(out);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = f;
    osc.connect(filter);
    const upper = ctx.createOscillator();
    upper.type = 'sine';
    upper.frequency.value = f * 2;
    const ug = ctx.createGain();
    ug.gain.value = 0.22;
    upper.connect(ug);
    ug.connect(filter);
    osc.start(time);
    upper.start(time);
    osc.stop(time + dur + 0.05);
    upper.stop(time + dur + 0.05);
  }

  private pluck(ctx: Ctx, out: GainNode, note: number, time: number, vel: number): void {
    const f = midi(note + 12);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(0.085 * vel, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1900;
    filter.connect(env);
    env.connect(out);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = f;
    osc.connect(filter);
    osc.start(time);
    osc.stop(time + 1.0);
  }

  private pulse(ctx: Ctx, out: GainNode, time: number, dur: number): void {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(196, time);
    osc.frequency.exponentialRampToValueAtTime(147, time + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(0.05, time + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    osc.connect(filter);
    filter.connect(env);
    env.connect(out);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  // ---------------- SFX ----------------
  sfx(id: SfxId): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus || this.settings.mute) return;
    if (this.settings.reduced && (id === 'paper' || id === 'page' || id === 'stamp' || id === 'choose')) return;
    try {
      const t = ctx.currentTime + 0.005;
      switch (id) {
        case 'click':
          this.blip(ctx, t, 520, 400, 0.05, 0.1, 'sine');
          break;
        case 'tick':
          this.blip(ctx, t, 1100, 900, 0.025, 0.06, 'triangle');
          this.noiseBurst(ctx, t, 0.035, 1800, 0.045, 2.2);
          break;
        case 'modal':
          this.blip(ctx, t, 600, 470, 0.09, 0.07, 'sine');
          break;
        case 'paper':
          this.noiseBurst(ctx, t, 0.16, 1700, 0.13, 0.8);
          this.noiseBurst(ctx, t + 0.075, 0.2, 2400, 0.09, 0.9);
          break;
        case 'page':
          this.noiseSweep(ctx, t, 0.34, 900, 2800, 0.12);
          break;
        case 'choose':
          this.noiseBurst(ctx, t, 0.12, 1900, 0.1, 0.9);
          this.blip(ctx, t + 0.02, 330, 250, 0.09, 0.08, 'sine');
          break;
        case 'stamp':
          this.blip(ctx, t, 96, 62, 0.16, 0.28, 'sine');
          this.noiseBurst(ctx, t, 0.05, 900, 0.11, 0.7);
          break;
        case 'resolve':
          this.blip(ctx, t, 120, 55, 0.5, 0.26, 'sine');
          this.noiseBurst(ctx, t, 0.18, 500, 0.12, 0.6);
          this.noiseBurst(ctx, t + 0.18, 0.22, 1900, 0.07, 0.8);
          break;
        case 'boom':
          this.blip(ctx, t, 82, 40, 1.1, 0.32, 'sine');
          this.noiseBurst(ctx, t, 0.5, 220, 0.1, 0.6);
          this.blip(ctx, t + 0.5, 196, 196, 1.8, 0.05, 'sine');
          break;
      }
    } catch {
      /* never break the game for audio */
    }
  }

  private blip(ctx: Ctx, time: number, f0: number, f1: number, dur: number, gain: number, type: OscillatorType): void {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), time + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(gain, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(env);
    env.connect(this.sfxBus!);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  private noiseBurst(ctx: Ctx, time: number, dur: number, freq: number, gain: number, q: number): void {
    if (!this.noise) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(gain, time + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxBus!);
    src.start(time);
    src.stop(time + dur + 0.03);
  }

  private noiseSweep(ctx: Ctx, time: number, dur: number, f0: number, f1: number, gain: number): void {
    if (!this.noise) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(f0, time);
    filter.frequency.exponentialRampToValueAtTime(f1, time + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(gain, time + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxBus!);
    src.start(time);
    src.stop(time + dur + 0.03);
  }
}

export const audioDirector = new AudioDirector();
