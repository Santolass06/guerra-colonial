import { describe, expect, it } from 'vitest';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  resolveTurn,
  startPrologue,
  LAST_TURN,
  validateOrders,
  EXTRA_POOL,
} from '../src/sim/engine';
import { METER_KEYS, ALLOC_KEYS, type GameState, type Orders } from '../src/sim/types';
import { OPERATIONS, operationAvailable } from '../src/content/era1961/operations';
import { mulberry32 } from '../src/sim/rng';

function randomInt(rng: () => number, maxInclusive: number): number {
  return Math.floor(rng() * (maxInclusive + 1));
}

function randomOrders(state: GameState, rng: () => number): Orders {
  const o = emptyOrders();
  let left = EXTRA_POOL;
  for (const k of ALLOC_KEYS) {
    const steps = randomInt(rng, Math.floor(left / 50));
    const v = steps * 50;
    o.alloc[k] = v;
    left -= v;
  }
  o.contingente = randomInt(rng, 6) * 5;
  o.doutrina = (['movel', 'ocupacao', 'psicossocial'] as const)[randomInt(rng, 2)];
  const tropas = state.theatres.angola.tropas + o.contingente;
  const avail = OPERATIONS.filter((op) => operationAvailable(op, state.turn, tropas, state.flags));
  if (avail.length > 0 && rng() < 0.6) {
    o.operacao = avail[randomInt(rng, avail.length - 1)].id;
  }
  return o;
}

function randomPlaythrough(seed: number): { state: GameState; pickLog: Record<string, string>; ordersLog: Orders[] } {
  const rng = mulberry32(seed * 7919 + 13);
  const pickLog: Record<string, string> = {};
  const ordersLog: Orders[] = [];
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  for (let t = -1; t <= LAST_TURN; t++) {
    if (t >= 0) s = enterScenes(s, t);
    let guard = 0;
    while (s.phase === 'scene') {
      const scene = currentScene(s);
      if (!scene) throw new Error('scene phase without scene');
      const choice = scene.choices[randomInt(rng, scene.choices.length - 1)];
      pickLog[scene.id] = choice.id;
      s = chooseOption(s, choice.id);
      s = advanceScene(s);
      if (++guard > 30) throw new Error('stuck in scenes');
    }
    if (t >= 0) {
      expect(validateOrders(s, randomOrders(s, rng))).toEqual([]);
      const o = randomOrders(s, rng);
      ordersLog.push(o);
      const res = resolveTurn(s, o);
      s = afterReport(res.state);
    }
  }
  return { state: s, pickLog, ordersLog };
}

describe('balance and robustness across random playthroughs', () => {
  it('never crashes, stays in bounds and always reaches an epilogue across 300 random runs', () => {
    const endings: Record<string, number> = { golpe: 0, abertura: 0, punho: 0, guerra: 0 };
    const finalControl: number[] = [];
    const finalGuerrilla: number[] = [];
    for (let seed = 1; seed <= 300; seed++) {
      const { state } = randomPlaythrough(seed);
      expect(state.phase).toBe('epilogue');
      expect(state.endingId).toBeTruthy();
      endings[state.endingId as string] = (endings[state.endingId as string] ?? 0) + 1;
      expect(state.reports).toHaveLength(6);
      for (const k of METER_KEYS) {
        expect(Number.isFinite(state.meters[k])).toBe(true);
        expect(state.meters[k]).toBeGreaterThanOrEqual(0);
        expect(state.meters[k]).toBeLessThanOrEqual(100);
      }
      expect(Number.isFinite(state.reservas)).toBe(true);
      expect(state.casualties.militares).toBeGreaterThan(0);
      expect(state.casualties.civis).toBeGreaterThan(0);
      expect(state.casualties.guerrilha).toBeGreaterThan(0);
      const ang = state.theatres.angola;
      expect(ang.controlo).toBeGreaterThanOrEqual(8);
      expect(ang.controlo).toBeLessThanOrEqual(98);
      expect(ang.guerrilha).toBeGreaterThanOrEqual(4);
      expect(ang.guerrilha).toBeLessThanOrEqual(100);
      expect(ang.apoio).toBeGreaterThanOrEqual(4);
      expect(ang.apoio).toBeLessThanOrEqual(100);
      expect(Number.isFinite(ang.controlo)).toBe(true);
      finalControl.push(ang.controlo);
      finalGuerrilla.push(ang.guerrilha);
    }
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    console.log('ending distribution (300 random runs):', endings);
    console.log('avg final Angola control:', avg(finalControl).toFixed(1), 'guerrilla:', avg(finalGuerrilla).toFixed(1));
    // At least three ending families are reachable through random play; the rest are covered by scripted tests.
    expect(Object.values(endings).filter((n) => n > 0).length).toBeGreaterThanOrEqual(3);
  });

  it('is deterministic for the same seed, scene picks and orders', () => {
    const a = randomPlaythrough(42);
    const b = randomPlaythrough(42);
    expect(a.state).toEqual(b.state);
    expect(a.pickLog).toEqual(b.pickLog);
    expect(a.ordersLog).toEqual(b.ordersLog);
  });

  it('keeps the treasury consistent with the report deltas', () => {
    for (let seed = 100; seed < 130; seed++) {
      let s = startPrologue(createInitialState(seed));
      s = enterScenes(s, -1);
      const rng = mulberry32(seed);
      for (let t = -1; t <= LAST_TURN; t++) {
        if (t >= 0) s = enterScenes(s, t);
        while (s.phase === 'scene') {
          const scene = currentScene(s)!;
          s = chooseOption(s, scene.choices[randomInt(rng, scene.choices.length - 1)].id);
          s = advanceScene(s);
        }
        if (t >= 0) {
          const o = randomOrders(s, rng);
          const before = s.reservas;
          const res = resolveTurn(s, o);
          expect(res.report.before.reservas).toBe(before);
          expect(res.report.after.reservas).toBe(res.state.reservas);
          s = afterReport(res.state);
        }
      }
      expect(s.phase).toBe('epilogue');
    }
  });
});
