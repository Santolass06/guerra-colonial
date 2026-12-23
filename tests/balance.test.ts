import { readFileSync } from 'node:fs';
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
  LEGACY_LAST_TURN,
  nextTheatreCue,
} from '../src/sim/engine';
import { METER_KEYS } from '../src/sim/types';
import { mulberry32 } from '../src/sim/rng';
import { ordersForSeed, runRandom } from '../scripts/qa/random-playthrough';
import { runProfile } from '../scripts/qa/engine-runner';
import {
  BALANCE_JSON_PATH,
  BALANCE_MARKDOWN_PATH,
  balanceArtifactDrift,
  balanceGateFailures,
  buildBalancePayload,
  renderBalanceMarkdown,
} from '../scripts/qa/balance-report';

function randomInt(rng: () => number, maxInclusive: number): number {
  return Math.floor(rng() * (maxInclusive + 1));
}

describe('balance and robustness across random playthroughs', () => {
  it('reproduces the committed artifact and stays in bounds across 300 random runs', () => {
    const results = Array.from({ length: 300 }, (_, index) => runRandom(index + 1));
    const guided = runProfile({ name: 'guided-balance-test', guided: true });
    const payload = buildBalancePayload(results, guided);
    const endings = payload.endings;
    const finalControl: number[] = [];
    const finalGuerrilla: number[] = [];
    for (const { state } of results) {
      expect(state.phase).toBe('epilogue');
      expect(state.endingId).toBeTruthy();
      expect([LEGACY_LAST_TURN + 1, LAST_TURN + 1]).toContain(state.reports.length);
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
    expect(balanceGateFailures(payload)).toEqual([]);
    const committed = JSON.parse(readFileSync(BALANCE_JSON_PATH, 'utf8')) as { payload: typeof payload };
    const markdown = renderBalanceMarkdown(payload);
    expect(committed.payload).toEqual(payload);
    expect(readFileSync(BALANCE_MARKDOWN_PATH, 'utf8')).toBe(markdown);
    const failuresFor = (candidate: typeof payload) => balanceGateFailures(candidate).join('\n');
    expect(failuresFor({ ...payload, runs: 299 })).toContain('runs=299');
    expect(failuresFor({ ...payload, invariantFailingRuns: 1 })).toContain('invariant failures');
    expect(failuresFor({ ...payload, endings: { ...payload.endings, junta: 0 } })).toContain('junta');
    expect(failuresFor({ ...payload, endings: { ...payload.endings, punho: 49 } })).toContain('ending total=299');
    expect(failuresFor({ ...payload, endings: { ...payload.endings, punho: 49, NONE: 1 } })).toContain('unknown ending keys: NONE');
    expect(failuresFor({ ...payload, endings: { ...payload.endings, punho: 67, junta: 1 } })).toContain('junta share');
    expect(failuresFor({ ...payload, guided: { ...payload.guided, ending: 'junta' } })).toContain('guided ending');
    expect(failuresFor({ ...payload, guided: { ...payload.guided, turnsPlayed: 34 } })).toContain('guided turns=34');
    expect(failuresFor({ ...payload, guided: { ...payload.guided, validState: false } })).toContain('valid guided epilogue');
    expect(failuresFor({ ...payload, guided: { ...payload.guided, alternativeEvents: ['alt_test'] } })).toContain('guided alternative events');
    expect(failuresFor({
      ...payload,
      cohorts: {
        ...payload.cohorts,
        all: { ...payload.cohorts.all, negativeReserveRuns: 0 },
        freeSpending: { ...payload.cohorts.freeSpending, negativeReserveRuns: 0 },
      },
    })).toContain('no negative-reserve path');
    expect(failuresFor({
      ...payload,
      cohorts: { ...payload.cohorts, freeSpending: { ...payload.cohorts.freeSpending, negativeReserveRuns: 0 } },
    })).toContain('free-spending cohort');
    expect(failuresFor({
      ...payload,
      cohorts: { ...payload.cohorts, freeSpending: { ...payload.cohorts.freeSpending, runs: 0 } },
    })).toContain('free-spending cohort is empty');
    expect(balanceArtifactDrift(payload, markdown, payload)).toEqual([]);
    expect(balanceArtifactDrift({ ...payload, runs: 299 }, markdown, payload).join('\n')).toContain('JSON payload');
    expect(balanceArtifactDrift(payload, 'drift', payload).join('\n')).toContain('Markdown');
  }, 30000);

  it('is deterministic for the same seed, scene picks and orders', () => {
    const a = runRandom(42);
    const b = runRandom(42);
    expect(a.state).toEqual(b.state);
    expect(a.scenesPicked).toEqual(b.scenesPicked);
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
        let guard = 0;
        while (s.phase === 'scene') {
          const scene = currentScene(s)!;
          s = chooseOption(s, scene.choices[randomInt(rng, scene.choices.length - 1)].id);
          s = advanceScene(s);
          if (++guard > 40) throw new Error(`stuck in scenes for seed ${seed} turn ${t}`);
        }
        if (t >= 0) {
          const o = ordersForSeed(s, seed);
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
