import type { GameState, SceneDef } from './types';

/**
 * Historical sentiments and alternative events are an era-agnostic layer:
 * each era defines its own currents (names, starting values, drift rules) and its own
 * alternative events, while the engine only stores 0–100 values and queues triggered scenes.
 */

export interface SentimentDef {
  id: string;
  name: string;
  nameEn: string;
  blurb: string;
  blurbEn: string;
  start: number;
}

export interface EraSentimentConfig {
  eraId: string;
  title: string;
  titleEn: string;
  sentiments: SentimentDef[];
}

export type SentimentBand = 'dormant' | 'latent' | 'alive' | 'mobilised' | 'rupture';

export const SENTIMENT_BANDS: Record<SentimentBand, { pt: string; en: string }> = {
  dormant: { pt: 'Adormecido', en: 'Dormant' },
  latent: { pt: 'Latente', en: 'Latent' },
  alive: { pt: 'Vivo', en: 'Alive' },
  mobilised: { pt: 'Mobilizado', en: 'Mobilised' },
  rupture: { pt: 'Em ruptura', en: 'On the brink' },
};

export function sentimentBand(value: number): SentimentBand {
  if (value >= 80) return 'rupture';
  if (value >= 65) return 'mobilised';
  if (value >= 45) return 'alive';
  if (value >= 25) return 'latent';
  return 'dormant';
}

export function initialSentiments(config: EraSentimentConfig): Record<string, number> {
  const out: Record<string, number> = {};
  for (const def of config.sentiments) out[def.id] = def.start;
  return out;
}

export function clampSentiments(current: Record<string, number>, deltas: Record<string, number> = {}): Record<string, number> {
  const out: Record<string, number> = { ...current };
  for (const [id, delta] of Object.entries(deltas)) {
    if (!Number.isFinite(delta)) continue;
    const base = typeof out[id] === 'number' ? out[id] : 0;
    out[id] = Math.max(0, Math.min(100, base + delta));
  }
  return out;
}

/** Alternative event: a scene from an era's AltScene list that fires before a turn's regular scenes, at most once. */
export interface AltSceneDef extends SceneDef {
  trigger: (s: GameState) => boolean;
  fromTurn?: number;
  toTurn?: number;
}

export const ALT_SCENE_TURN = -2;

export function altScenesForTurn(scenes: AltSceneDef[], state: GameState, turn: number): AltSceneDef[] {
  return scenes.filter(
    (sc) =>
      sc.turn === ALT_SCENE_TURN &&
      !state.playedScenes.includes(sc.id) &&
      (sc.fromTurn === undefined || turn >= sc.fromTurn) &&
      (sc.toTurn === undefined || turn <= sc.toTurn) &&
      sc.trigger(state),
  );
}

export interface SentimentMove {
  id: string;
  name: string;
  nameEn: string;
  delta: number;
}

export function sentimentMoves(
  config: EraSentimentConfig,
  before: Record<string, number>,
  after: Record<string, number>,
  minAbs = 1,
): SentimentMove[] {
  const moves: SentimentMove[] = [];
  for (const def of config.sentiments) {
    const delta = (after[def.id] ?? 0) - (before[def.id] ?? 0);
    if (Math.abs(delta) >= minAbs) moves.push({ id: def.id, name: def.name, nameEn: def.nameEn, delta });
  }
  return moves.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}
