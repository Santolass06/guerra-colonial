import {
  DEFAULT_AUDIO_SETTINGS,
  MASTER_LIMITER_SETTINGS,
  deterministicNoise,
  mixForCue,
  musicBusGain,
  normalizeAudioSettings,
  sfxAllowed,
  sfxSuppressedInReducedMode,
  sfxVariation,
  tensionAppliesToCue,
  type AudioSettings,
  type CueId,
  type OutcomeTone,
  type SfxId,
  type SfxVariation,
  type TensionTier,
} from './policy';

const midi = (n: number): number => 440 * Math.pow(2, (n - 69) / 12);

type CueForm =
  | 'theme'
  | 'office'
  | 'news'
  | 'dialogue'
  | 'war'
  | 'report'
  | 'opening'
  | 'elegy'
  | 'closed'
  | 'fracture';

interface CueSpec {
  bpm: number;
  beatsPerBar?: number;
  chords: number[][];
  melody: (number | null)[][];
  padGain: number;
  feltGain: number;
  pluckGain: number;
  pulse?: boolean;
  drone?: number | null;
  onceBars?: number;
  form?: CueForm;
  codaFromBar?: number;
  padCutoff?: number;
  feltCutoff?: number;
  pluckCutoff?: number;
  pulseGain?: number;
  pulseCutoff?: number;
}

export interface CueBarArrangement {
  chord: number[];
  melody: (number | null)[];
  padGain: number;
  feltGain: number;
  pluckGain: number;
  pulse: boolean;
  drone: boolean;
  coda: boolean;
}

const DmAdd9 = [50, 53, 57, 64];
const GOverD = [50, 55, 59, 62];
const BbMaj7 = [46, 50, 53, 57];
const A7Sus4 = [45, 50, 52, 55];
const Fmaj7 = [53, 57, 60, 64];
const Em7b5 = [52, 55, 58, 62];
const Cmaj9 = [48, 52, 55, 59];
const Am7 = [45, 48, 52, 55];
const G6 = [43, 47, 50, 52];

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
    pluckGain: 0.18,
    drone: null,
    form: 'theme',
    padCutoff: 900,
    feltCutoff: 1800,
    pluckCutoff: 2400,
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
    padGain: 0.65,
    feltGain: 0.85,
    pluckGain: 0.18,
    drone: 38,
    form: 'office',
    padCutoff: 560,
    feltCutoff: 1400,
    pluckCutoff: 1800,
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
    padGain: 0.45,
    feltGain: 0.4,
    pluckGain: 0.4,
    pulse: true,
    drone: null,
    form: 'news',
    padCutoff: 650,
    feltCutoff: 1600,
    pluckCutoff: 3000,
    pulseGain: 0.035,
    pulseCutoff: 750,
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
    padGain: 0.4,
    feltGain: 0.42,
    pluckGain: 0,
    drone: 38,
    form: 'dialogue',
    padCutoff: 520,
    feltCutoff: 1200,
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
    padGain: 0.5,
    feltGain: 0.3,
    pluckGain: 0.25,
    pulse: true,
    drone: 38,
    form: 'war',
    padCutoff: 420,
    feltCutoff: 1000,
    pluckCutoff: 1500,
    pulseGain: 0.045,
    pulseCutoff: 420,
  },
  theatre: {
    bpm: 72,
    beatsPerBar: 4,
    chords: [DmAdd9, Fmaj7, Cmaj9, A7Sus4, GOverD, Em7b5, Fmaj7, A7Sus4],
    melody: [
      [69, null, 74, null],
      [null, 72, null, 71],
      [67, null, null, 69],
      [null, 74, 72, null],
      [69, null, 67, null],
      [null, null, 64, null],
      [65, null, 69, null],
      [null, 71, null, null],
    ],
    padGain: 0.42,
    feltGain: 0.36,
    pluckGain: 0.28,
    pulse: true,
    drone: 38,
    form: 'war',
    padCutoff: 620,
    feltCutoff: 1500,
    pluckCutoff: 2200,
    pulseGain: 0.032,
    pulseCutoff: 520,
  },
  prec: {
    bpm: 80,
    beatsPerBar: 4,
    chords: [DmAdd9, BbMaj7, Fmaj7, Cmaj9, DmAdd9, G6, Am7, A7Sus4],
    melody: [
      [69, null, null, 72],
      [74, null, 71, null],
      [null, 69, null, 67],
      [null, null, 74, null],
      [72, null, 69, null],
      [null, 67, null, 64],
      [65, null, 69, 71],
      [null, null, null, null],
    ],
    padGain: 0.46,
    feltGain: 0.32,
    pluckGain: 0.32,
    pulse: true,
    drone: null,
    form: 'news',
    padCutoff: 720,
    feltCutoff: 1700,
    pluckCutoff: 2600,
    pulseGain: 0.028,
    pulseCutoff: 680,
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
    padGain: 0.7,
    feltGain: 0.75,
    pluckGain: 0,
    drone: 38,
    onceBars: 19,
    form: 'report',
    codaFromBar: 10,
    padCutoff: 600,
    feltCutoff: 1100,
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
      [69, null, 71],
      [74, null, 76],
      [78, null, 76],
      [74, null, 71],
      [69, null, 74],
      [76, null, 78],
      [74, null, 71],
      [69, null, null],
    ],
    padGain: 0.8,
    feltGain: 0.85,
    pluckGain: 0.35,
    drone: 38,
    onceBars: 24,
    form: 'opening',
    codaFromBar: 17,
    padCutoff: 900,
    feltCutoff: 2000,
    pluckCutoff: 2600,
  },
  'epilogue-guerra': {
    bpm: 52,
    chords: [DmAdd9, GOverD, BbMaj7, A7Sus4],
    melody: [
      [57, null, null],
      [60, null, 59],
      [57, null, null],
      [55, null, null],
      [57, null, 60],
      [59, null, null],
      [57, null, null],
      [null, null, null],
    ],
    padGain: 0.75,
    feltGain: 0.7,
    pluckGain: 0,
    drone: 38,
    onceBars: 19,
    form: 'elegy',
    codaFromBar: 13,
    padCutoff: 480,
    feltCutoff: 1000,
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
      [45, null, null],
      [52, null, null],
      [50, null, null],
      [null, null, null],
      [45, null, null],
      [48, null, null],
      [47, null, null],
      [null, null, null],
    ],
    padGain: 0.65,
    feltGain: 0.6,
    pluckGain: 0,
    drone: 26,
    onceBars: 18,
    form: 'closed',
    codaFromBar: 12,
    padCutoff: 400,
    feltCutoff: 800,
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
      [69, null, 70],
      [68, null, null],
      [69, null, 68],
      [null, null, null],
      [69, null, 70],
      [73, null, 72],
      [69, null, null],
      [null, null, null],
    ],
    padGain: 0.6,
    feltGain: 0.55,
    pluckGain: 0,
    pulse: true,
    drone: 37,
    onceBars: 20,
    form: 'fracture',
    codaFromBar: 14,
    padCutoff: 420,
    feltCutoff: 900,
    pulseGain: 0.025,
    pulseCutoff: 380,
  },
};

export interface CueArrangement {
  bpm: number;
  /** Null means a looping cue; otherwise this is the exact number of scheduled bars. */
  bars: number | null;
  barDurationSeconds: number;
  /** Includes the final pad/oscillator tail. Null for looping cues. */
  durationSeconds: number | null;
  fadeInSeconds: number;
}

export function cueFadeInSeconds(cue: CueId): number {
  const spec = CUE_SPECS[cue];
  if (spec.form === 'fracture') return 0.9;
  if (spec.pulse) return 0.7;
  return spec.onceBars !== undefined ? 1.8 : 1.2;
}

export function cueBeatIndexes(cue: CueId): number[] {
  return Array.from({ length: CUE_SPECS[cue].beatsPerBar ?? 3 }, (_, beat) => beat);
}

export function cueArrangement(cue: CueId): CueArrangement {
  const spec = CUE_SPECS[cue];
  const barDurationSeconds = (60 / spec.bpm) * cueBeatIndexes(cue).length;
  const bars = spec.onceBars ?? null;
  return {
    bpm: spec.bpm,
    bars,
    barDurationSeconds,
    durationSeconds: bars === null ? null : bars * barDurationSeconds + 2.1,
    fadeInSeconds: cueFadeInSeconds(cue),
  };
}

/**
 * Deterministic arrangement development, kept pure so the form can be tested
 * without a browser audio context. Cycles answer, omit and rest; finite cues
 * thin to a pad-only coda instead of looping at full density.
 */
export function arrangeCueBar(cue: CueId, barIndex: number): CueBarArrangement {
  const spec = CUE_SPECS[cue];
  const form = spec.form ?? 'theme';
  const index = Math.max(0, Math.floor(barIndex));
  const phraseBar = index % 8;
  const cycle = Math.floor(index / 8);
  const rests = (): (number | null)[] => Array.from({ length: cueBeatIndexes(cue).length }, () => null);
  let chord = [...spec.chords[index % spec.chords.length]];
  let melody = [...spec.melody[index % spec.melody.length]];
  let padGain = spec.padGain;
  let feltGain = spec.feltGain;
  let pluckGain = spec.pluckGain;
  let pulse = spec.pulse === true;

  // Cadence inversions and a semitone shadow develop the harmony without
  // simply transposing the same loop for every cue.
  if (phraseBar === 3 || (form === 'opening' && phraseBar % 2 === 1)) {
    chord = [...chord.slice(1), chord[0] + 12];
  }
  if (form === 'fracture' && phraseBar % 2 === 0) chord.push(chord[0] + 1);

  // Three deterministic cycle behaviours: answer, varied recurrence, then
  // a more spacious statement. Strong beats stay anchored to the motif.
  if (cycle % 3 === 1) {
    melody = melody.map((note, beat) =>
      note != null && beat !== 0 && cycle % 2 === 1 ? (note >= 72 ? note - 12 : note + 12) : note,
    );
  } else if (cycle % 3 === 2) {
    melody = melody.map((note, beat) =>
      note != null && beat !== 0 && (phraseBar + beat) % 4 === 0 ? null : note,
    );
  }
  if (phraseBar === 6 || (phraseBar === 7 && cycle % 2 === 0)) melody = rests();

  switch (form) {
    case 'office':
      if (phraseBar === 2 || phraseBar === 6) melody = rests();
      pluckGain *= phraseBar % 2 === 0 ? 1 : 0.45;
      break;
    case 'news':
      pulse = true;
      if (phraseBar % 2 === 1) {
        const answer = rests();
        answer[1] = melody[1];
        melody = answer;
      }
      pluckGain *= 1.15;
      break;
    case 'dialogue':
      if (phraseBar === 2 || phraseBar === 6) {
        melody = rests();
        feltGain *= 0.5;
      }
      break;
    case 'war':
      pulse = true;
      if (phraseBar % 2 === 1) pluckGain *= 0.6;
      break;
    case 'opening':
      if (phraseBar % 2 === 1) pluckGain = Math.max(pluckGain, 0.3);
      break;
    case 'elegy':
      if (phraseBar % 2 === 1) melody = rests();
      pluckGain = 0;
      pulse = false;
      break;
    case 'closed':
      if (phraseBar >= 4) melody = rests();
      pluckGain = 0;
      pulse = false;
      break;
    case 'fracture':
      if (phraseBar % 3 === 1) melody = rests();
      melody = melody.map((note, beat) => (note != null && beat !== 0 ? note + 1 : note));
      pulse = phraseBar % 2 === 0;
      break;
    case 'theme':
    case 'report':
      break;
  }

  let coda = false;
  let drone = true;
  if (spec.codaFromBar !== undefined && index >= spec.codaFromBar) {
    coda = true;
    const remaining = Math.max(0, (spec.onceBars ?? index + 1) - 1 - index);
    const fade = Math.min(1, remaining / 6);
    feltGain *= fade;
    pluckGain = 0;
    pulse = false;
    padGain *= 0.35 + fade * 0.65;
    drone = fade > 0.25;
    if (fade === 0) melody = rests();
  }

  return { chord, melody, padGain, feltGain, pluckGain, pulse, drone, coda };
}

// Audible outcome responses without pushing the busiest cue past its
// short-term master ceiling when the sting and SFX overlap.
const STING_MAKEUP: Record<OutcomeTone, number> = { warm: 1.7, tense: 2.3, heavy: 2.5 };
const cueGainFor = (cue: CueId, ducked: boolean, tension: TensionTier): number => mixForCue(cue, ducked, tension).musicGain;

export const SCHEDULE_LOOKAHEAD_SECONDS = 0.7;
export const SCHEDULER_INTERVAL_MS = 220;

export interface CueScheduleOptions {
  barDurationSeconds: number;
  onceBars?: number;
  lookaheadSeconds?: number;
}

export interface CueBarPlan {
  bar: number;
  nextBarTime: number;
  bars: { index: number; time: number }[];
  skippedBars: number;
  finished: boolean;
}

export function planCueBars(bar: number, nextBarTime: number, now: number, options: CueScheduleOptions): CueBarPlan {
  const barDurationSeconds = options.barDurationSeconds;
  const lookaheadSeconds = options.lookaheadSeconds ?? SCHEDULE_LOOKAHEAD_SECONDS;
  const onceBars = options.onceBars;
  const index0 = Math.max(0, Math.floor(bar));
  if (!(barDurationSeconds > 0)) {
    return { bar: index0, nextBarTime, bars: [], skippedBars: 0, finished: true };
  }
  let index = index0;
  let next = nextBarTime;
  let skippedBars = 0;
  if (next < now) {
    skippedBars = Math.floor((now - next) / barDurationSeconds) + 1;
    index += skippedBars;
    next += skippedBars * barDurationSeconds;
  }
  const bars: { index: number; time: number }[] = [];
  while (next < now + lookaheadSeconds) {
    if (onceBars !== undefined && index >= onceBars) break;
    bars.push({ index, time: next });
    index++;
    next += barDurationSeconds;
  }
  return { bar: index, nextBarTime: next, bars, skippedBars, finished: onceBars !== undefined && index >= onceBars };
}

export interface AudioGraphNodes {
  master: GainNode;
  limiter: DynamicsCompressorNode;
  limiterOutput: GainNode;
  musicBus: GainNode;
  musicFilter: BiquadFilterNode;
  sfxBus: GainNode;
}

export type AudioBusNodes = Pick<AudioGraphNodes, 'master' | 'musicBus' | 'sfxBus'>;

export function buildAudioGraph(ctx: BaseAudioContext): AudioGraphNodes {
  const master = ctx.createGain();
  const limiter = ctx.createDynamicsCompressor();
  const limiterOutput = ctx.createGain();
  limiterOutput.gain.value = MASTER_LIMITER_SETTINGS.outputTrim;
  // Safety limiter with post-gain headroom. The lower threshold accounts
  // for Web Audio compressor makeup; outputTrim provides hot-mix headroom.
  limiter.threshold.value = MASTER_LIMITER_SETTINGS.threshold;
  limiter.knee.value = MASTER_LIMITER_SETTINGS.knee;
  limiter.ratio.value = MASTER_LIMITER_SETTINGS.ratio;
  limiter.attack.value = MASTER_LIMITER_SETTINGS.attack;
  limiter.release.value = MASTER_LIMITER_SETTINGS.release;
  master.connect(limiter);
  limiter.connect(limiterOutput);
  limiterOutput.connect(ctx.destination);

  const musicBus = ctx.createGain();
  const musicFilter = ctx.createBiquadFilter();
  musicFilter.type = 'lowpass';
  musicFilter.frequency.value = 16000;
  musicFilter.Q.value = 0.4;
  musicBus.connect(musicFilter);
  musicFilter.connect(master);

  const sfxBus = ctx.createGain();
  sfxBus.connect(master);
  return { master, limiter, limiterOutput, musicBus, musicFilter, sfxBus };
}

export function applyBusSettings(buses: AudioBusNodes, settings: AudioSettings, atTime: number, immediate: boolean): void {
  const master = settings.mute ? 0 : settings.master;
  const music = musicBusGain(settings);
  const sfx = settings.sfx * (settings.reduced ? 0.5 : 1);
  const set = (param: AudioParam, value: number) => {
    if (immediate) param.setValueAtTime(value, atTime);
    else {
      param.cancelScheduledValues(atTime);
      param.setTargetAtTime(value, atTime, 0.08);
    }
  };
  set(buses.master.gain, master);
  set(buses.musicBus.gain, music);
  set(buses.sfxBus.gain, sfx);
}

export const NOISE_BUFFER_SECONDS = 1;

export function createNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * NOISE_BUFFER_SECONDS));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  buffer.getChannelData(0).set(deterministicNoise(length));
  return buffer;
}

function padVoice(ctx: BaseAudioContext, out: AudioNode, notes: number[], time: number, dur: number, gain: number, cutoff = 760): void {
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

function feltVoice(ctx: BaseAudioContext, out: AudioNode, note: number, time: number, dur: number, vel: number, cutoff = 2300): void {
  const f = midi(note);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(0.16 * vel, time + 0.014);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, time);
  filter.frequency.exponentialRampToValueAtTime(Math.max(300, cutoff * 0.4), time + dur * 0.8);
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

function pluckVoice(ctx: BaseAudioContext, out: AudioNode, note: number, time: number, vel: number, cutoff = 1900): void {
  const f = midi(note + 12);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(0.085 * vel, time + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  filter.connect(env);
  env.connect(out);
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = f;
  osc.connect(filter);
  osc.start(time);
  osc.stop(time + 1.0);
}

function pulseVoice(ctx: BaseAudioContext, out: AudioNode, time: number, dur: number, gain = 0.05, cutoff = 600): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(196, time);
  osc.frequency.exponentialRampToValueAtTime(147, time + dur);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(gain, time + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  osc.connect(filter);
  filter.connect(env);
  env.connect(out);
  osc.start(time);
  osc.stop(time + dur + 0.05);
}

function blipVoice(
  ctx: BaseAudioContext,
  out: AudioNode,
  time: number,
  f0: number,
  f1: number,
  dur: number,
  gain: number,
  type: OscillatorType,
  variation: SfxVariation,
): void {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), time + dur);
  osc.detune.value = variation.detuneCents;
  const env = ctx.createGain();
  const peak = gain * variation.gainScale;
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(peak, time + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(env);
  env.connect(out);
  osc.start(time);
  osc.stop(time + dur + 0.03);
}

function noiseBurstVoice(
  ctx: BaseAudioContext,
  out: AudioNode,
  noise: AudioBuffer | null,
  time: number,
  dur: number,
  freq: number,
  gain: number,
  q: number,
  variation: SfxVariation,
): void {
  if (!noise) return;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ctx.createGain();
  const peak = gain * variation.gainScale;
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(peak, time + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  src.connect(filter);
  filter.connect(env);
  env.connect(out);
  src.start(time);
  src.stop(time + dur + 0.03);
}

function noiseSweepVoice(
  ctx: BaseAudioContext,
  out: AudioNode,
  noise: AudioBuffer | null,
  time: number,
  dur: number,
  f0: number,
  f1: number,
  gain: number,
  variation: SfxVariation,
): void {
  if (!noise) return;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(f0, time);
  filter.frequency.exponentialRampToValueAtTime(f1, time + dur);
  const env = ctx.createGain();
  const peak = gain * variation.gainScale;
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(peak, time + dur * 0.35);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  src.connect(filter);
  filter.connect(env);
  env.connect(out);
  src.start(time);
  src.stop(time + dur + 0.03);
}

export function scheduleCueBar(
  ctx: BaseAudioContext,
  out: AudioNode,
  cue: CueId,
  barIndex: number,
  time: number,
  tension: TensionTier,
): void {
  const spec = CUE_SPECS[cue];
  const beat = 60 / spec.bpm;
  const barDur = beat * cueBeatIndexes(cue).length;
  const arranged = arrangeCueBar(cue, barIndex);
  const { chord, melody } = arranged;
  const cycle = Math.floor(barIndex / 8);
  padVoice(ctx, out, chord, time, barDur, arranged.padGain * 0.9, spec.padCutoff ?? 760);
  if (spec.drone != null && arranged.drone) {
    padVoice(ctx, out, [spec.drone], time, barDur, arranged.padGain * 0.55, 480);
  }
  if (tension >= 1 && tensionAppliesToCue(cue) && !arranged.coda) {
    const tenseNotes = tension === 2 ? [chord[0] + 1, chord[0] + 6] : [chord[0] + 7];
    padVoice(ctx, out, tenseNotes, time, barDur, arranged.padGain * 0.16, 620);
  }
  for (const b of cueBeatIndexes(cue)) {
    const note = melody[b];
    const t = time + b * beat + (cycle % 2 === 1 ? 0.018 : 0);
    if (note != null && arranged.feltGain > 0) {
      feltVoice(ctx, out, note, t, 1.7 + beat, arranged.feltGain * (b === 0 ? 1 : 0.82), spec.feltCutoff);
    }
    if (arranged.pluckGain > 0 && (b === 0 || (b === 2 && barIndex % 2 === 1))) {
      const pn = b === 0 ? chord[chord.length - 1] : chord[1];
      pluckVoice(ctx, out, pn, t + (b === 2 ? 0.02 : 0), arranged.pluckGain, spec.pluckCutoff);
    }
    if (arranged.pulse && barIndex % 2 === 0 && (b === 0 || b === 2)) {
      pulseVoice(ctx, out, t, beat * 0.45, spec.pulseGain, spec.pulseCutoff);
    }
  }
}

export function scheduleSfxVoices(
  ctx: BaseAudioContext,
  out: AudioNode,
  noise: AudioBuffer | null,
  id: SfxId,
  time: number,
  variation: SfxVariation,
): void {
  switch (id) {
    case 'click':
      blipVoice(ctx, out, time, 520, 400, 0.05, 0.1, 'sine', variation);
      break;
    case 'tick':
      blipVoice(ctx, out, time, 1100, 900, 0.025, 0.06, 'triangle', variation);
      noiseBurstVoice(ctx, out, noise, time, 0.035, 1800, 0.045, 2.2, variation);
      break;
    case 'modal':
      blipVoice(ctx, out, time, 600, 470, 0.09, 0.07, 'sine', variation);
      break;
    case 'paper':
      noiseBurstVoice(ctx, out, noise, time, 0.16, 1700, 0.13, 0.8, variation);
      noiseBurstVoice(ctx, out, noise, time + 0.075, 0.2, 2400, 0.09, 0.9, variation);
      break;
    case 'page':
      noiseSweepVoice(ctx, out, noise, time, 0.34, 900, 2800, 0.12, variation);
      break;
    case 'choose':
      noiseBurstVoice(ctx, out, noise, time, 0.12, 1900, 0.1, 0.9, variation);
      blipVoice(ctx, out, time + 0.02, 330, 250, 0.09, 0.08, 'sine', variation);
      break;
    case 'stamp':
      blipVoice(ctx, out, time, 96, 62, 0.16, 0.28, 'sine', variation);
      noiseBurstVoice(ctx, out, noise, time, 0.05, 900, 0.11, 0.7, variation);
      break;
    case 'resolve':
      blipVoice(ctx, out, time, 120, 55, 0.5, 0.26, 'sine', variation);
      noiseBurstVoice(ctx, out, noise, time, 0.18, 500, 0.12, 0.6, variation);
      noiseBurstVoice(ctx, out, noise, time + 0.18, 0.22, 1900, 0.07, 0.8, variation);
      break;
    case 'boom':
      blipVoice(ctx, out, time, 82, 40, 1.1, 0.32, 'sine', variation);
      noiseBurstVoice(ctx, out, noise, time, 0.5, 220, 0.1, 0.6, variation);
      blipVoice(ctx, out, time + 0.5, 196, 196, 1.8, 0.05, 'sine', variation);
      break;
  }
}

export function scheduleStingVoices(
  ctx: BaseAudioContext,
  musicBus: AudioNode,
  tone: OutcomeTone,
  time: number,
  reduced: boolean,
): GainNode {
  const out = ctx.createGain();
  out.gain.value = (reduced ? 0.45 : 0.7) * STING_MAKEUP[tone];
  out.connect(musicBus);
  if (tone === 'warm') {
    padVoice(ctx, out, [55, 59, 62, 69], time, 2.4, 0.55, 900);
    feltVoice(ctx, out, 69, time, 1.4, 0.65);
    feltVoice(ctx, out, 74, time + 0.35, 1.5, 0.55);
  } else if (tone === 'tense') {
    padVoice(ctx, out, DmAdd9, time, 1.4, 0.45, 620);
    padVoice(ctx, out, A7Sus4, time + 1.2, 1.6, 0.35, 620);
    feltVoice(ctx, out, 69, time, 1.2, 0.5);
    feltVoice(ctx, out, 71, time + 0.8, 1.4, 0.45);
  } else {
    padVoice(ctx, out, [38, 39, 45], time, 2.8, 0.7, 420);
    feltVoice(ctx, out, 69, time, 1.1, 0.45);
    feltVoice(ctx, out, 74, time + 0.3, 1.2, 0.35);
  }
  return out;
}

export interface OfflineRenderOptions {
  sampleRate?: number;
  bars?: number;
  ducked?: boolean;
  tension?: TensionTier;
  settings?: AudioSettings;
  variationIndex?: number;
}

export interface OfflineRenderResult {
  buffer: AudioBuffer;
  sampleRate: number;
  durationSeconds: number;
  bars: number;
}

export const OFFLINE_SAMPLE_RATE = 48000;
const OFFLINE_LEAD_IN_SECONDS = 0.08;
const OFFLINE_TAIL_SECONDS = 2.2;

function createOfflineContext(channels: number, durationSeconds: number, sampleRate: number): OfflineAudioContext {
  if (typeof OfflineAudioContext === 'undefined') {
    throw new Error('OfflineAudioContext is not available in this environment');
  }
  return new OfflineAudioContext(channels, Math.max(1, Math.ceil(durationSeconds * sampleRate)), sampleRate);
}

export async function renderCueOffline(cue: CueId, options: OfflineRenderOptions = {}): Promise<OfflineRenderResult> {
  const sampleRate = options.sampleRate ?? OFFLINE_SAMPLE_RATE;
  const settings = normalizeAudioSettings(options.settings ?? DEFAULT_AUDIO_SETTINGS);
  const tension = tensionAppliesToCue(cue) ? (options.tension ?? 0) : 0;
  const ducked = options.ducked ?? false;
  const arrangement = cueArrangement(cue);
  const bars = arrangement.bars ?? options.bars ?? 24;
  const barDurationSeconds = arrangement.barDurationSeconds;
  const durationSeconds = OFFLINE_LEAD_IN_SECONDS + bars * barDurationSeconds + OFFLINE_TAIL_SECONDS;
  const ctx = createOfflineContext(2, durationSeconds, sampleRate);
  const graph = buildAudioGraph(ctx);
  applyBusSettings(graph, settings, 0, true);
  graph.musicFilter.frequency.setValueAtTime(ducked ? 1400 : 16000, 0);
  const cueGain = ctx.createGain();
  cueGain.connect(graph.musicBus);
  cueGain.gain.setValueAtTime(0, 0);
  cueGain.gain.linearRampToValueAtTime(cueGainFor(cue, ducked, tension), cueFadeInSeconds(cue));
  for (let bar = 0; bar < bars; bar++) {
    scheduleCueBar(ctx, cueGain, cue, bar, OFFLINE_LEAD_IN_SECONDS + bar * barDurationSeconds, tension);
  }
  const buffer = await ctx.startRendering();
  return { buffer, sampleRate, durationSeconds, bars };
}

export async function renderSfxOffline(id: SfxId, options: OfflineRenderOptions = {}): Promise<OfflineRenderResult> {
  const sampleRate = options.sampleRate ?? OFFLINE_SAMPLE_RATE;
  const settings = normalizeAudioSettings(options.settings ?? DEFAULT_AUDIO_SETTINGS);
  const durationSeconds = 3.2;
  const ctx = createOfflineContext(2, durationSeconds, sampleRate);
  const graph = buildAudioGraph(ctx);
  applyBusSettings(graph, settings, 0, true);
  scheduleSfxVoices(ctx, graph.sfxBus, createNoiseBuffer(ctx), id, 0.05, sfxVariation(id, options.variationIndex ?? 0));
  const buffer = await ctx.startRendering();
  return { buffer, sampleRate, durationSeconds, bars: 0 };
}

export async function renderStingOffline(tone: OutcomeTone, options: OfflineRenderOptions = {}): Promise<OfflineRenderResult> {
  const sampleRate = options.sampleRate ?? OFFLINE_SAMPLE_RATE;
  const settings = normalizeAudioSettings(options.settings ?? DEFAULT_AUDIO_SETTINGS);
  const durationSeconds = 5.6;
  const ctx = createOfflineContext(2, durationSeconds, sampleRate);
  const graph = buildAudioGraph(ctx);
  applyBusSettings(graph, settings, 0, true);
  scheduleStingVoices(ctx, graph.musicBus, tone, 0.05, settings.reduced);
  const buffer = await ctx.startRendering();
  return { buffer, sampleRate, durationSeconds, bars: 0 };
}

type Ctx = AudioContext;

export interface AudioDirectorSnapshot {
  cue: CueId;
  activeCue: CueId | null;
  cueAnchor: string | null;
  activeCueAnchor: string | null;
  cueStarts: number;
  lastSfx: SfxId | null;
  sfxStarts: number;
  sfxStartsById: Partial<Record<SfxId, number>>;
  contextState: AudioContextState | 'uninitialised';
  settings: AudioSettings;
  documentHidden: boolean;
  visibilitySuspended: boolean;
}

export interface AudioDiagnosticWindow extends Window {
  __gcAudio?: () => AudioDirectorSnapshot;
}

export class AudioDirector {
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
  private cueAnchor: string | null = null;
  private lastSfxAt: Partial<Record<SfxId, number>> = {};
  private sfxTriggers: Partial<Record<SfxId, number>> = {};
  private lastSfx: SfxId | null = null;
  private sfxStarts = 0;
  private sfxStartsById: Partial<Record<SfxId, number>> = {};
  private activeCue: CueId | null = null;
  private activeCueAnchor: string | null = null;
  private cueGain: GainNode | null = null;
  private stingGains = new Set<GainNode>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextBarTime = 0;
  private bar = 0;
  private cueStarts = 0;
  private failing = false;
  private documentHidden = false;
  private visibilitySuspended = false;
  private suspendTimer: number | null = null;

  isRunning(): boolean {
    return this.ctx?.state === 'running';
  }

  currentCue(): CueId {
    return this.activeCue ?? this.cue;
  }

  snapshot(): AudioDirectorSnapshot {
    return {
      cue: this.cue,
      activeCue: this.activeCue,
      cueAnchor: this.cueAnchor,
      activeCueAnchor: this.activeCueAnchor,
      cueStarts: this.cueStarts,
      lastSfx: this.lastSfx,
      sfxStarts: this.sfxStarts,
      sfxStartsById: { ...this.sfxStartsById },
      contextState: this.ctx?.state ?? 'uninitialised',
      settings: { ...this.settings },
      documentHidden: this.documentHidden,
      visibilitySuspended: this.visibilitySuspended,
    };
  }

  attachDiagnostics(win: AudioDiagnosticWindow): () => void {
    const read = () => this.snapshot();
    win.__gcAudio = read;
    return () => {
      if (win.__gcAudio === read) delete win.__gcAudio;
    };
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
      const graph = buildAudioGraph(ctx);
      this.master = graph.master;
      this.musicBus = graph.musicBus;
      this.musicFilter = graph.musicFilter;
      this.sfxBus = graph.sfxBus;
      // 1 s of white noise for paper/stamp textures
      this.noise = createNoiseBuffer(ctx);
      this.applySettings(true);
      return ctx;
    } catch {
      this.failing = true;
      return null;
    }
  }

  unlock(): void {
    // A muted first gesture must not create a context or leave a cue armed.
    if (this.settings.mute) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const start = () => {
      if (this.ctx !== ctx) return;
      if (this.documentHidden) {
        this.suspendForVisibility();
        return;
      }
      if (this.settings.mute) return;
      if (this.visibilitySuspended) {
        this.visibilitySuspended = false;
        this.applySettings(false);
      }
      if (this.cueNeedsRestart(this.cue)) this.startCue(this.cue);
    };
    if (ctx.state === 'suspended') {
      void ctx.resume().then(start).catch(() => undefined);
    } else {
      start();
    }
  }

  attachVisibility(doc: Document): () => void {
    const onChange = (): void => this.setDocumentHidden(doc.hidden);
    this.setDocumentHidden(doc.hidden);
    doc.addEventListener('visibilitychange', onChange);
    return () => {
      doc.removeEventListener('visibilitychange', onChange);
      if (this.suspendTimer !== null) {
        window.clearTimeout(this.suspendTimer);
        this.suspendTimer = null;
        this.visibilitySuspended = false;
        this.documentHidden = false;
        this.applySettings(false);
      }
    };
  }

  private setDocumentHidden(hidden: boolean): void {
    if (hidden === this.documentHidden) return;
    this.documentHidden = hidden;
    if (hidden) this.suspendForVisibility();
    else this.resumeFromVisibility();
  }

  private suspendForVisibility(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(0, t, 0.05);
    this.visibilitySuspended = true;
    if (this.suspendTimer !== null) window.clearTimeout(this.suspendTimer);
    this.suspendTimer = window.setTimeout(() => {
      this.suspendTimer = null;
      if (!this.documentHidden || this.ctx !== ctx || ctx.state !== 'running') return;
      void ctx.suspend().catch(() => undefined);
    }, 150);
  }

  private resumeFromVisibility(): void {
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    if (!this.visibilitySuspended) return;
    const ctx = this.ctx;
    if (!ctx) {
      this.visibilitySuspended = false;
      return;
    }
    if (this.settings.mute) return;
    this.resumeIfVisible(ctx);
  }

  private resumeIfVisible(ctx: Ctx): void {
    this.visibilitySuspended = false;
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (this.ctx === ctx && this.documentHidden) this.suspendForVisibility();
        })
        .catch(() => {
          this.visibilitySuspended = true;
        });
    }
    if (this.documentHidden || this.settings.mute) return;
    this.applySettings(false);
    if (this.cueNeedsRestart(this.cue)) this.startCue(this.cue);
  }

  setSettings(input: AudioSettings): void {
    const wasMuted = this.settings.mute;
    this.settings = normalizeAudioSettings(input);
    this.applySettings(false);
    if (this.settings.mute) {
      this.stopActiveCue();
      this.stopStings();
      return;
    }
    if (this.documentHidden) return;
    if (this.activeCue) {
      this.applyMix();
    } else if (wasMuted && this.ctx && (this.ctx.state === 'running' || this.visibilitySuspended)) {
      this.resumeIfVisible(this.ctx);
    }
  }

  private applySettings(immediate: boolean): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.musicBus || !this.sfxBus) return;
    applyBusSettings(
      { master: this.master, musicBus: this.musicBus, sfxBus: this.sfxBus },
      this.documentHidden ? { ...this.settings, master: 0 } : this.settings,
      ctx.currentTime,
      immediate,
    );
  }

  setCue(cue: CueId, tension: TensionTier, ducked: boolean, restartKey?: string): void {
    if (restartKey !== undefined) this.cueAnchor = restartKey;
    this.cue = cue;
    this.tension = tensionAppliesToCue(cue) ? tension : 0;
    this.ducked = ducked;
    const ctx = this.ctx;
    if (!ctx || this.settings.mute || this.documentHidden || !this.activeCue) return;
    if (this.cueNeedsRestart(cue)) {
      this.startCue(cue);
    } else {
      this.applyMix();
    }
  }

  private cueNeedsRestart(cue: CueId): boolean {
    if (!this.activeCue || this.activeCue !== cue) return true;
    return (
      this.activeCueAnchor !== null && this.cueAnchor !== null && this.activeCueAnchor !== this.cueAnchor
    );
  }

  private applyMix(): void {
    const ctx = this.ctx;
    if (!ctx || !this.cueGain || !this.musicFilter || !this.activeCue) return;
    const t = ctx.currentTime;
    const g = cueGainFor(this.activeCue, this.ducked, this.tension);
    this.cueGain.gain.cancelScheduledValues(t);
    this.cueGain.gain.setTargetAtTime(g, t, 0.35);
    this.musicFilter.frequency.cancelScheduledValues(t);
    this.musicFilter.frequency.setTargetAtTime(this.ducked ? 1400 : 16000, t, 0.3);
  }

  private stopTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private stopActiveCue(): void {
    this.stopTimer();
    const oldGain = this.cueGain;
    this.cueGain = null;
    this.activeCue = null;
    this.activeCueAnchor = null;
    if (!oldGain) return;
    try {
      if (this.ctx) {
        const t = this.ctx.currentTime;
        oldGain.gain.cancelScheduledValues(t);
        oldGain.gain.setValueAtTime(0, t);
      }
      oldGain.disconnect();
    } catch {
      /* already disconnected */
    }
  }

  private stopStings(): void {
    for (const gain of this.stingGains) {
      try {
        gain.disconnect();
      } catch {
        /* already disconnected */
      }
    }
    this.stingGains.clear();
  }

  private startCue(cue: CueId): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || this.settings.mute || this.documentHidden) return;
    this.cueStarts += 1;
    this.stopStings();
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
    this.activeCueAnchor = this.cueAnchor;
    this.bar = 0;
    this.nextBarTime = ctx.currentTime + 0.08;
    const spec = CUE_SPECS[cue];
    this.applyMix();
    // Rhythmic cues cut in quickly; reflective one-shots get more air.
    const fadeIn = cueFadeInSeconds(cue);
    const target = cueGainFor(cue, this.ducked, this.tension);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(target, ctx.currentTime + fadeIn);

    const beat = 60 / spec.bpm;
    const barDur = beat * cueBeatIndexes(cue).length;

    const tick = () => {
      const c = this.ctx;
      if (!c || this.settings.mute || this.documentHidden || this.activeCue !== cue) return;
      const plan = planCueBars(this.bar, this.nextBarTime, c.currentTime, {
        barDurationSeconds: barDur,
        onceBars: spec.onceBars,
      });
      this.bar = plan.bar;
      this.nextBarTime = plan.nextBarTime;
      for (const scheduled of plan.bars) {
        scheduleCueBar(c, gain, cue, scheduled.index, scheduled.time, this.tension);
      }
      if (plan.finished) this.stopTimer();
    };
    tick();
    if (this.activeCue === cue && (spec.onceBars === undefined || this.bar < spec.onceBars)) {
      this.timer = setInterval(tick, SCHEDULER_INTERVAL_MS);
    }
  }

  /** Short procedural response to a choice outcome, routed through the music bus. */
  sting(tone: OutcomeTone): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || this.settings.mute || this.documentHidden || ctx.state === 'closed') return;
    try {
      const out = scheduleStingVoices(ctx, this.musicBus, tone, ctx.currentTime + 0.01, this.settings.reduced);
      this.stingGains.add(out);
      window.setTimeout(() => {
        this.stingGains.delete(out);
        try {
          out.disconnect();
        } catch {
          /* already disconnected */
        }
      }, 5200);
    } catch {
      /* never break the game for audio */
    }
  }

  // ---------------- SFX ----------------
  sfx(id: SfxId): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus || this.settings.mute || this.documentHidden) return;
    if (this.settings.reduced && sfxSuppressedInReducedMode(id)) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!sfxAllowed(this.lastSfxAt[id], now, id)) return;
    this.lastSfxAt[id] = now;
    const triggerIndex = this.sfxTriggers[id] ?? 0;
    this.sfxTriggers[id] = triggerIndex + 1;
    try {
      const t = ctx.currentTime + 0.005;
      scheduleSfxVoices(ctx, this.sfxBus, this.noise, id, t, sfxVariation(id, triggerIndex));
      this.lastSfx = id;
      this.sfxStarts += 1;
      this.sfxStartsById[id] = (this.sfxStartsById[id] ?? 0) + 1;
    } catch {
      /* never break the game for audio */
    }
  }
}

export const audioDirector = new AudioDirector();
