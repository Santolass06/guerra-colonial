import { PERCENT_STEP } from '../sim/engine';
import { BRANCH_KEYS, DOCTRINE_AXES, type BranchId, type DoctrineAxis } from '../sim/types';

export type WarRoomPresetId = 'equilibrado' | 'golpeRapido' | 'ocupacaoControlo' | 'accaoPsicologica';

export interface WarRoomPreset {
  id: WarRoomPresetId;
  ramos: Record<BranchId, number>;
  doutrina: Record<DoctrineAxis, number>;
}

export const WARROOM_PRESETS: readonly WarRoomPreset[] = [
  {
    id: 'equilibrado',
    ramos: { exercito: 50, forcaAerea: 30, fuzileiros: 20 },
    doutrina: { mobilidade: 50, ocupacao: 30, psicossocial: 20 },
  },
  {
    id: 'golpeRapido',
    ramos: { exercito: 25, forcaAerea: 40, fuzileiros: 35 },
    doutrina: { mobilidade: 60, ocupacao: 25, psicossocial: 15 },
  },
  {
    id: 'ocupacaoControlo',
    ramos: { exercito: 60, forcaAerea: 25, fuzileiros: 15 },
    doutrina: { mobilidade: 25, ocupacao: 55, psicossocial: 20 },
  },
  {
    id: 'accaoPsicologica',
    ramos: { exercito: 45, forcaAerea: 45, fuzileiros: 10 },
    doutrina: { mobilidade: 20, ocupacao: 35, psicossocial: 45 },
  },
];

export function warRoomPreset(id: WarRoomPresetId): WarRoomPreset {
  const preset = WARROOM_PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`unknown war room preset: ${id}`);
  return preset;
}

export function applyWarRoomPreset<M extends { ramos: Record<BranchId, number>; doutrina: Record<DoctrineAxis, number> }>(
  mix: M,
  preset: WarRoomPreset,
): M {
  return { ...mix, ramos: { ...preset.ramos }, doutrina: { ...preset.doutrina } };
}

export function matchWarRoomPreset(
  ramos: Record<BranchId, number>,
  doutrina: Record<DoctrineAxis, number>,
): WarRoomPresetId | null {
  for (const preset of WARROOM_PRESETS) {
    if (
      BRANCH_KEYS.every((k) => ramos[k] === preset.ramos[k]) &&
      DOCTRINE_AXES.every((k) => doutrina[k] === preset.doutrina[k])
    ) {
      return preset.id;
    }
  }
  return null;
}

function clampShare(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value / PERCENT_STEP) * PERCENT_STEP));
}

function equalSplit(remaining: number, count: number): number[] {
  if (count <= 0) return [];
  const units = Math.round(remaining / PERCENT_STEP);
  const baseUnits = Math.floor(units / count);
  const extra = units - baseUnits * count;
  return Array.from({ length: count }, (_, i) => (baseUnits + (i < extra ? 1 : 0)) * PERCENT_STEP);
}

/** Default 50/30/20 allocation in key order (doutrina and ramos both start there). */
export function defaultMix<K extends string>(keys: readonly K[]): Record<K, number> {
  const out = {} as Record<K, number>;
  if (keys.length === 3) {
    out[keys[0]] = 50;
    out[keys[1]] = 30;
    out[keys[2]] = 20;
    return out;
  }
  const shares = equalSplit(100, keys.length);
  keys.forEach((k, i) => {
    out[k] = shares[i];
  });
  return out;
}

/**
 * Sets one axis to `value` (clamped and snapped to 5s, 0–100) and redistributes the
 * remainder among the other axes proportionally to their current mix, keeping the
 * sum at exactly 100 in multiples of 5.
 */
export function rebalanceMix<K extends string>(
  rec: Record<K, number>,
  keys: readonly K[],
  key: K,
  value: number,
): Record<K, number> {
  const out: Record<K, number> = { ...rec };
  if (!keys.includes(key)) return out;
  const chosen = clampShare(value);
  out[key] = chosen;
  const others = keys.filter((k) => k !== key);
  if (others.length === 0) {
    out[key] = 100;
    return out;
  }
  const remaining = 100 - chosen;
  const weights = others.map((k) => {
    const v = rec[k];
    return Number.isFinite(v) && v > 0 ? Math.min(100, v) : 0;
  });
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (remaining === 0) {
    for (const k of others) out[k] = 0;
    return out;
  }
  if (totalWeight === 0) {
    const shares = equalSplit(remaining, others.length);
    others.forEach((k, i) => {
      out[k] = shares[i];
    });
    return out;
  }
  if (others.length === 2 && weights[0] === 0) {
    out[others[0]] = 0;
    out[others[1]] = remaining;
    return out;
  }
  if (others.length === 2 && weights[1] === 0) {
    out[others[0]] = remaining;
    out[others[1]] = 0;
    return out;
  }
  const shares = weights.map((w) => Math.round((remaining * w) / totalWeight / PERCENT_STEP) * PERCENT_STEP);
  let diff = remaining - shares.reduce((sum, s) => sum + s, 0);
  let guard = 0;
  while (diff !== 0 && guard < 100) {
    guard++;
    const step = Math.sign(diff) * PERCENT_STEP;
    const order = others.map((_, i) => i).sort((a, b) => weights[b] - weights[a] || a - b);
    const target = order.find((i) => shares[i] + step >= 0 && shares[i] + step <= 100);
    if (target === undefined) break;
    shares[target] += step;
    diff -= step;
  }
  others.forEach((k, i) => {
    out[k] = shares[i];
  });
  return out;
}
