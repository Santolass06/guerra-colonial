import { describe, expect, it } from 'vitest';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  enterScenes,
  resolveTurn,
  startPrologue,
  LAST_TURN,
  validateOrders,
  nextTheatreCue,
} from '../src/sim/engine';
import { METER_KEYS, type GameState, type Orders } from '../src/sim/types';
import { mulberry32 } from '../src/sim/rng';
import { randomOrdersFor } from '../scripts/qa/random-orders';

function randomInt(rng: () => number, maxInclusive: number): number {
  return Math.floor(rng() * (maxInclusive + 1));
}

const ordersFor = (state: GameState, seed: number): Orders => randomOrdersFor(state, mulberry32(seed * 104729 + state.turn * 17 + 7), seed);

function randomPlaythrough(seed: number): { state: GameState; pickLog: Record<string, string>; ordersLog: Orders[] } {
  const rng = mulberry32(seed * 7919 + 13);
  const pickLog: Record<string, string> = {};
  const ordersLog: Orders[] = [];
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  for (let t = -1; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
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
      const o = ordersFor(s, seed);
      expect(validateOrders(s, o)).toEqual([]);
      ordersLog.push(o);
      const res = resolveTurn(s, o);
      s = afterReport(res.state);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
    }
  }
  return { state: s, pickLog, ordersLog };
}

describe('balance and robustness across random playthroughs', () => {
  it('never crashes, stays in bounds and always reaches an epilogue across 300 random runs', () => {
    const endings: Record<string, number> = {};
    const finalControl: number[] = [];
    const finalGuerrilla: number[] = [];
    for (let seed = 1; seed <= 300; seed++) {
      const { state } = randomPlaythrough(seed);
      expect(state.phase).toBe('epilogue');
      expect(state.endingId).toBeTruthy();
      endings[state.endingId as string] = (endings[state.endingId as string] ?? 0) + 1;
      expect([30, 35]).toContain(state.reports.length);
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
    const families = [
      'punho',
      'junta',
      'democracia1976',
      'republica-popular',
      'ordem-conservadora',
      'guerra-civil',
      'presidencialismo-spinolista',
    ];
    expect(Object.values(endings).filter((n) => n > 0).length).toBe(7);
    for (const ending of families) {
      expect(endings[ending] ?? 0, `family ${ending}`).toBeGreaterThanOrEqual(15);
      expect(endings[ending] ?? 0, `family ${ending}`).toBeLessThanOrEqual(105);
    }
  }, 30000);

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
        if (s.phase === 'epilogue') break;
        if (t >= 0) s = enterScenes(s, t);
        while (s.phase === 'scene') {
          const scene = currentScene(s)!;
          s = chooseOption(s, scene.choices[randomInt(rng, scene.choices.length - 1)].id);
          s = advanceScene(s);
        }
        if (t >= 0) {
          const o = ordersFor(s, seed);
          const before = s.reservas;
          const res = resolveTurn(s, o);
          expect(res.report.before.reservas).toBe(before);
          expect(res.report.after.reservas).toBe(res.state.reservas);
          s = afterReport(res.state);
          while (s.phase === 'theatre') s = nextTheatreCue(s);
        }
      }
      expect(s.phase).toBe('epilogue');
    }
  });
});
