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
} from '../src/sim/engine';
import { isValidGameState, safeParseSave } from '../src/sim/persist';
import { requestsForTurn } from '../src/content/era1961/requests';
import type { GameState, Orders } from '../src/sim/types';

function answered(state: GameState, o: Orders): Orders {
  const answers = { ...o.answers };
  for (const req of requestsForTurn(state.turn)) {
    if (!answers[req.id]) answers[req.id] = req.options[req.options.length - 1].id;
  }
  return { ...o, answers };
}
function playTo(phase: 'prologue' | 'briefing' | 'scene' | 'warroom' | 'report') {
  let s = startPrologue(createInitialState());
  s = enterScenes(s, -1);
  if (phase === 'prologue') return s;
  s = chooseOption(s, currentScene(s)!.choices[0].id);
  s = advanceScene(s);
  if (phase === 'briefing') return s;
  s = enterScenes(s, 0);
  if (phase === 'scene') return s;
  while (s.phase === 'scene') {
    s = chooseOption(s, currentScene(s)!.choices[0].id);
    s = advanceScene(s);
  }
  if (phase === 'warroom') return s;
  const res = resolveTurn(s, answered(s, emptyOrders()));
  return res.state;
}

describe('save validation (persist)', () => {
  it('accepts every legitimate phase of a fresh playthrough', () => {
    for (const phase of ['prologue', 'briefing', 'scene', 'warroom', 'report'] as const) {
      const s = playTo(phase);
      expect(isValidGameState(s)).toBe(true);
      const round = safeParseSave(JSON.stringify(s));
      expect(round.corrupt).toBe(false);
      expect(round.state).toEqual(s);
    }
  });

  it('rejects the corrupt/legacy saves reported by QA without throwing', () => {
    const bad: unknown[] = [
      null,
      {},
      { version: 0, phase: 'prologue' },
      { version: 1, phase: 'report', reports: [], turn: 0 },
      { version: 1, phase: 'prologue', turn: 'x' },
      { version: 1, phase: 'scene', turn: 0, sceneQueue: [], sceneIndex: 0 },
      { ...playTo('scene'), sceneQueue: ['nao-existe'], sceneIndex: 0 },
      { ...playTo('scene'), sceneIndex: 99 },
      { ...playTo('briefing'), phase: 'epilogue', endingId: null },
      { ...playTo('briefing'), phase: 'unknown' },
      { ...playTo('briefing'), theatres: null },
      { ...playTo('briefing'), meters: { ...playTo('briefing').meters, economia: Number.NaN } },
      { ...playTo('briefing'), turn: 99 },
      { ...playTo('report'), reports: [] },
    ];
    for (const b of bad) {
      expect(isValidGameState(b)).toBe(false);
    }
    expect(safeParseSave('{not json').corrupt).toBe(true);
    expect(safeParseSave('{"version":1,"phase":"report","reports":[],"turn":0}')).toEqual({ state: null, corrupt: true });
    expect(safeParseSave(null)).toEqual({ state: null, corrupt: false });
  });

  it('validates optional leakedAtTurn in operation progress', () => {
    const base = playTo('report');
    const progress = {
      opId: 'op_marosca',
      plan: { funding: 'reservados', commander: 'videira', intel: 'normal', cover: 'sem_comunicado' },
      startedTurn: 27,
      resolvedTurn: 28,
      score: 50,
      grade: 'historico',
      alternateHistory: false,
      phaseIndex: 2,
      status: 'concluida',
      exposed: true,
      exposureRisk: 74,
      leakedAtTurn: 28,
    };
    const lastReport = base.reports[base.reports.length - 1];
    const valid = {
      ...base,
      turn: 28,
      reports: [...base.reports.slice(0, -1), { ...lastReport, turn: 28 }],
      operationProgress: { op_marosca: progress },
    };
    expect(isValidGameState(valid)).toBe(true);
    expect(isValidGameState({ ...valid, operationProgress: { op_marosca: { ...progress, leakedAtTurn: -1 } } })).toBe(false);
    expect(isValidGameState({ ...valid, operationProgress: { op_marosca: { ...progress, leakedAtTurn: 28.5 } } })).toBe(false);
    expect(isValidGameState({ ...valid, operationProgress: { op_marosca: { ...progress, leakedAtTurn: '28' } } })).toBe(false);
    expect(isValidGameState({ ...valid, operationProgress: { op_marosca: { ...progress, leakedAtTurn: undefined } } })).toBe(true);
  });

  it('accepts a completed epilogue save and rejects unknown endings', () => {
    let s = createInitialState();
    s = enterScenes(s, -1);
    for (let t = -1; t <= LAST_TURN; t++) {
      if (s.phase === 'epilogue') break;
      if (t >= 0) s = enterScenes(s, t);
      while (s.phase === 'scene') {
        s = chooseOption(s, currentScene(s)!.choices[0].id);
        s = advanceScene(s);
      }
      if (t >= 0) {
        const res = resolveTurn(s, answered(s, emptyOrders()));
        s = afterReport(res.state);
      }
    }
    expect(s.phase).toBe('epilogue');
    expect(isValidGameState(s)).toBe(true);
    expect(isValidGameState({ ...s, endingId: 'inventado' })).toBe(false);
    expect(isValidGameState({ ...s, endingId: null })).toBe(false);
  });
});
