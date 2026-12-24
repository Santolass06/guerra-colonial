import type { Effect, GameState, Phase } from '../sim/types';
import { coupRisk, type EndingId, type InterimId } from '../content/era1961/endings';

export type CueId =
  | 'title'
  | 'prologue'
  | 'briefing'
  | 'scene'
  | 'warroom'
  | 'theatre'
  | 'prec'
  | 'report'
  | 'epilogue-abertura'
  | 'epilogue-guerra'
  | 'epilogue-punho'
  | 'epilogue-golpe';

export type SfxId =
  | 'click'
  | 'paper'
  | 'page'
  | 'stamp'
  | 'tick'
  | 'choose'
  | 'resolve'
  | 'modal'
  | 'boom';

export interface AudioSettings {
  master: number;
  music: number;
  sfx: number;
  mute: boolean;
  reduced: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  master: 0.7,
  music: 0.42,
  sfx: 0.65,
  mute: false,
  reduced: false,
};

export const MUSIC_MAKEUP_GAIN = 8;
export const MASTER_LIMITER_SETTINGS = {
  threshold: -6,
  knee: 0,
  ratio: 20,
  attack: 0.001,
  release: 0.25,
  outputTrim: 0.72,
} as const;

export function musicBusGain(settings: AudioSettings): number {
  return settings.music * MUSIC_MAKEUP_GAIN * (settings.reduced ? 0.4 : 1);
}

export function normalizeAudioSettings(input: Partial<AudioSettings> | undefined | null): AudioSettings {
  const p = input ?? {};
  const clamp01 = (v: unknown, fallback: number): number => {
    if (typeof v !== 'number' || Number.isNaN(v)) return fallback;
    return Math.max(0, Math.min(1, v));
  };
  return {
    master: clamp01(p.master, DEFAULT_AUDIO_SETTINGS.master),
    music: clamp01(p.music, DEFAULT_AUDIO_SETTINGS.music),
    sfx: clamp01(p.sfx, DEFAULT_AUDIO_SETTINGS.sfx),
    mute: p.mute === true,
    reduced: p.reduced === true,
  };
}

export type TensionTier = 0 | 1 | 2;
export type OutcomeTone = 'warm' | 'tense' | 'heavy';

const PREC_START = 30;

/** Tension pad only colours play cues, never title, report or epilogue music. */
export function tensionAppliesToCue(cue: CueId): boolean {
  return cue === 'prologue' || cue === 'briefing' || cue === 'scene' || cue === 'warroom' || cue === 'theatre' || cue === 'prec';
}

function precTensionTier(state: GameState): TensionTier {
  const f = state.flags;
  const m = state.meters;
  const s = state.sentiments;
  const legit = typeof f.precLegitimidade === 'number' ? f.precLegitimidade : 50;
  const comun = s.comunistas ?? 44;
  const cons = s.conservadores ?? 38;
  const ret = s.retornados ?? 42;
  if (
    legit < 30 ||
    m.ordem < 35 ||
    m.autoridade < 30 ||
    m.opiniao < 30 ||
    (comun >= 60 && cons >= 55) ||
    f.precGuerraPerdida === true ||
    f.precLeiMarcial === true ||
    f.precEstadoSitio === true ||
    f.precCriseFinanceira === true
  ) {
    return 2;
  }
  if (
    legit < 45 ||
    m.ordem < 48 ||
    m.autoridade < 42 ||
    m.opiniao < 40 ||
    m.internacional < 30 ||
    comun >= 55 ||
    cons >= 50 ||
    ret >= 55 ||
    (comun >= 50 && cons >= 45) ||
    f.precEstadoEmergencia === true ||
    f.precMobilizacaoEsquerda === true ||
    f.precRetornadosAbandonados === true
  ) {
    return 1;
  }
  return 0;
}

export function tensionTier(state: GameState): TensionTier {
  if (state.turn >= PREC_START) return precTensionTier(state);
  const risk = coupRisk(state);
  if (risk >= 55 || state.meters.autoridade < 35 || state.meters.opiniao < 28) return 2;
  if (risk >= 45 || state.meters.internacional < 25) return 1;
  return 0;
}

/** Stable identity of the current scene/theatre beat, used to restart the same cue. */
export function cueAnchorForState(state: GameState): string {
  switch (state.phase) {
    case 'scene': {
      const sceneId = state.sceneQueue[state.sceneIndex] ?? '';
      return `scene:${state.turn}:${state.sceneIndex}:${sceneId}`;
    }
    case 'theatre': {
      const cue = state.theatreQueue[0];
      return cue
        ? `theatre:${state.turn}:${cue.opId}:${cue.sceneId}:${cue.phaseIndex}`
        : `theatre:${state.turn}:none`;
    }
    case 'epilogue':
      return `epilogue:${state.endingId ?? ''}`;
    case 'briefing':
    case 'warroom':
    case 'report':
      return `${state.phase}:${state.turn}`;
    default:
      return state.phase;
  }
}

export function mountSfxForPhase(phase: Phase): readonly SfxId[] {
  switch (phase) {
    case 'prologue':
    case 'briefing':
      return ['paper'];
    case 'report':
    case 'epilogue':
      return ['boom', 'paper'];
    default:
      return [];
  }
}

export interface MountSfxDecision {
  identity: string | null;
  fire: readonly SfxId[];
}

export function decideMountSfx(previousIdentity: string | null, atMenu: boolean, state: GameState): MountSfxDecision {
  const fire = mountSfxForPhase(state.phase);
  if (atMenu || fire.length === 0) return { identity: null, fire: [] };
  const identity = cueAnchorForState(state);
  if (previousIdentity === identity) return { identity, fire: [] };
  return { identity, fire };
}

export const SFX_MIN_INTERVAL_MS: Record<SfxId, number> = {
  click: 40,
  paper: 100,
  page: 150,
  stamp: 100,
  tick: 55,
  choose: 90,
  resolve: 250,
  modal: 100,
  boom: 400,
};

export function sfxAllowed(lastMs: number | undefined, nowMs: number, id: SfxId): boolean {
  return lastMs === undefined || nowMs - lastMs >= SFX_MIN_INTERVAL_MS[id];
}

export function sfxSuppressedInReducedMode(id: SfxId): boolean {
  return id === 'paper' || id === 'page' || id === 'stamp' || id === 'choose';
}

export const NOISE_SEED = 0x2f6e2b1;

export function deterministicNoise(length: number, seed: number = NOISE_SEED): Float32Array {
  const out = new Float32Array(Math.max(0, Math.floor(length)));
  let a = seed >>> 0;
  for (let i = 0; i < out.length; i++) {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    out[i] = ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1;
  }
  return out;
}

export interface SfxVariation {
  detuneCents: number;
  gainScale: number;
}

const SFX_VARIATION_STEPS: readonly SfxVariation[] = [
  { detuneCents: 0, gainScale: 1 },
  { detuneCents: 30, gainScale: 0.9 },
  { detuneCents: -20, gainScale: 1.06 },
];

export function sfxVariation(id: SfxId, triggerIndex: number): SfxVariation {
  if (id === 'resolve' || id === 'boom') return { detuneCents: 0, gainScale: 1 };
  const steps = SFX_VARIATION_STEPS.length;
  const index = ((Math.floor(triggerIndex) % steps) + steps) % steps;
  return { ...SFX_VARIATION_STEPS[index] };
}

export const EPILOGUE_CUE_BY_ENDING = {
  abril: 'epilogue-abertura',
  acordo: 'epilogue-abertura',
  democracia: 'epilogue-abertura',
  punho: 'epilogue-punho',
  junta: 'epilogue-golpe',
  democracia1976: 'epilogue-abertura',
  'republica-popular': 'epilogue-guerra',
  'ordem-conservadora': 'epilogue-punho',
  'guerra-civil': 'epilogue-guerra',
  'presidencialismo-spinolista': 'epilogue-golpe',
} satisfies Record<EndingId, CueId>;

const INTERIM_EPILOGUE_CUE_ALIASES = {
  golpe: 'epilogue-golpe',
  abertura: 'epilogue-abertura',
  punho: 'epilogue-punho',
  guerra: 'epilogue-guerra',
} satisfies Record<InterimId, CueId>;

export function cueForPhase(phase: Phase, endingId: string | null): CueId {
  switch (phase) {
    case 'start':
      return 'title';
    case 'prologue':
      return 'prologue';
    case 'briefing':
      return 'briefing';
    case 'scene':
      return 'scene';
    case 'warroom':
      return 'warroom';
    case 'report':
      return 'report';
    case 'theatre':
      return 'theatre';
    case 'epilogue': {
      const id = endingId ?? 'guerra';
      const byEnding: Record<string, CueId | undefined> = EPILOGUE_CUE_BY_ENDING;
      const byInterim: Record<string, CueId | undefined> = INTERIM_EPILOGUE_CUE_ALIASES;
      return byEnding[id] ?? byInterim[id] ?? 'epilogue-guerra';
    }
  }
}

export function cueForState(state: GameState): CueId {
  if (state.phase === 'warroom' && state.turn >= PREC_START) return 'prec';
  return cueForPhase(state.phase, state.endingId);
}

/** Release the reading duck when a choice outcome is on screen. */
export function duckForState(state: GameState, overlayOpen: boolean): boolean {
  if (overlayOpen || state.phase === 'theatre') return true;
  return state.phase === 'scene' && !state.chosenChoiceId;
}

/** Map the existing meter effects to the three procedural outcome stings. */
export function outcomeTone(effects: Effect | undefined, afterTier: TensionTier = 0): OutcomeTone {
  const meters = effects?.meters ?? {};
  const net = Object.values(meters).reduce((sum, delta) => sum + (delta ?? 0), 0);
  if ((afterTier === 2 && net <= 0) || net <= -5) return 'heavy';
  if (
    net < 0 ||
    (meters.autoridade ?? 0) <= -3 ||
    (meters.exercito ?? 0) <= -3 ||
    (meters.ordem ?? 0) <= -3
  ) {
    return 'tense';
  }
  if (net >= 3) return 'warm';
  return 'tense';
}

export interface MixParams {
  musicGain: number;
  ducked: boolean;
  tension: TensionTier;
}

export function mixForCue(cue: CueId, ducked: boolean, tension: TensionTier): MixParams {
  // Calibrated cue trims for the procedural voices. Values above unity are
  // intentional: the music bus supplies makeup gain and the master limiter
  // provides headroom for stacked voices and outcome stings.
  const base: Record<CueId, number> = {
    title: 0.94,
    prologue: 0.83,
    briefing: 1.95,
    scene: 2.37,
    warroom: 2.1,
    theatre: 1.85,
    prec: 1.7,
    report: 1.05,
    'epilogue-abertura': 0.96,
    'epilogue-guerra': 1.24,
    'epilogue-punho': 1.46,
    'epilogue-golpe': 1.44,
  };
  const g = base[cue];
  const duckFactor = ducked ? 0.35 : 1;
  // Tension adds a quiet pad layer; it must not also raise the cue gain.
  return { musicGain: g * duckFactor, ducked, tension };
}
