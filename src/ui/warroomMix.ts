import { PERCENT_STEP } from '../sim/engine';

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
