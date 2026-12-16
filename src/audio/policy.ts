import type { GameState, Phase } from '../sim/types';
import { coupRisk } from '../content/era1961/endings';

export type CueId =
  | 'title'
  | 'prologue'
  | 'briefing'
  | 'scene'
  | 'warroom'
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

export function tensionTier(state: GameState): TensionTier {
  const risk = coupRisk(state);
  if (risk >= 55 || state.meters.autoridade < 35 || state.meters.opiniao < 28) return 2;
  if (risk >= 45 || state.meters.internacional < 25) return 1;
  return 0;
}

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
      return 'scene';
    case 'epilogue': {
      const map: Record<string, CueId> = {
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
        abertura: 'epilogue-abertura',
        golpe: 'epilogue-golpe',
        guerra: 'epilogue-guerra',
      };
      return map[endingId ?? 'guerra'] ?? 'epilogue-guerra';
    }
  }
}

export function cueForState(state: GameState): CueId {
  return cueForPhase(state.phase, state.endingId);
}

export interface MixParams {
  musicGain: number;
  ducked: boolean;
  tension: TensionTier;
}

export function mixForCue(cue: CueId, ducked: boolean, tension: TensionTier): MixParams {
  const base: Record<CueId, number> = {
    title: 0.72,
    prologue: 0.62,
    briefing: 0.5,
    scene: 0.3,
    warroom: 0.46,
    report: 0.45,
    'epilogue-abertura': 0.66,
    'epilogue-guerra': 0.6,
    'epilogue-punho': 0.56,
    'epilogue-golpe': 0.5,
  };
  const g = base[cue];
  const duckFactor = ducked ? 0.55 : 1;
  const tensionFactor = cue === 'scene' || cue === 'briefing' ? 1 : 1 + tension * 0.06;
  return { musicGain: g * duckFactor * tensionFactor, ducked, tension };
}
