import { describe, expect, it } from 'vitest';
import {
  JOURNAL_PANEL_ID,
  buildJournal,
  buildJournalTurns,
  journalSentiments,
  journalTheatreName,
  meterBand,
  type JournalOperationEntry,
  type JournalRequestEntry,
} from '../src/sim/journal';
import {
  JOURNAL_PANEL_ID as UI_JOURNAL_PANEL_ID,
  buildJournalTurns as uiBuildJournalTurns,
  journalSentiments as uiJournalSentiments,
  journalTheatreName as uiJournalTheatreName,
  meterBand as uiMeterBand,
} from '../src/ui/journalData';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  guidedOrdersFor,
  nextTheatreCue,
  resolveTurn,
  startPrologue,
} from '../src/sim/engine';
import { requestsForTurn, requestById } from '../src/content/era1961/requests';
import { EN_OPERATIONS, requestInLang } from '../src/content/era1961/en';
import { TURN_INFO } from '../src/content/era1961/briefings';
import { periodInLang } from '../src/ui/turnLabels';
import { GUIDED_SCENE_CHOICES } from '../src/content/guided';
import { theatreProfileFor } from '../src/content/era1961/theatre';
import {
  METER_KEYS,
  type GameState,
  type MeterKey,
  type OperationProgress,
  type Orders,
  type TurnReport,
} from '../src/sim/types';

function reportFor(
  turn: number,
  beforeMeters: Record<MeterKey, number>,
  afterMeters: Record<MeterKey, number>,
  beforeReservas: number,
  afterReservas: number,
  warnings: string[],
  war: Partial<TurnReport['war']> = {},
): TurnReport {
  const angola = (controlo: number) => ({ controlo, guerrilha: 10, apoio: 52, tropas: 5 });
  return {
    turn,
    periodLabel: TURN_INFO[turn]?.period ?? `Turno ${turn}`,
    title: `Relatório ${turn}`,
    narrative: ['Narrativa de teste.'],
    war: {
      militaresMortos: 0,
      civisMortos: 0,
      guerrilhaMortos: 0,
      controloDelta: 0,
      guerrilhaDelta: 0,
      apoioDelta: 0,
      tropas: 5,
      ...war,
    },
    before: { reservas: beforeReservas, meters: beforeMeters, angola: angola(50) },
    after: { reservas: afterReservas, meters: afterMeters, angola: angola(50) },
    press: [],
    warnings,
  };
}

function progressFor(opId: string, overrides: Partial<OperationProgress> = {}): OperationProgress {
  const profile = theatreProfileFor(opId)!;
  return {
    opId,
    plan: profile.historicalPlan,
    startedTurn: profile.baselineTurn,
    resolvedTurn: profile.baselineTurn,
    score: 55,
    grade: 'historico',
    alternateHistory: false,
    phaseIndex: 1,
    status: 'emCurso',
    exposed: false,
    exposureRisk: 0,
    ...overrides,
  };
}

function answered(state: GameState, orders: Orders): Orders {
  const answers = { ...orders.answers };
  for (const req of requestsForTurn(state.turn)) {
    if (!answers[req.id]) answers[req.id] = req.options[0].id;
  }
  return { ...orders, answers };
}

function playScenes(
  state: GameState,
  pickChoiceId: (sceneId: string, choiceIds: string[]) => string,
): GameState {
  let s = state;
  let guard = 0;
  while (s.phase === 'scene') {
    const scene = currentScene(s);
    if (!scene) throw new Error('scene phase without scene');
    s = chooseOption(s, pickChoiceId(scene.id, scene.choices.map((choice) => choice.id)));
    s = advanceScene(s);
    guard += 1;
    if (guard > 60) throw new Error('scene loop stuck');
  }
  return s;
}

function playScripted(turns: number): GameState {
  let s = startPrologue(createInitialState());
  s = playScenes(enterScenes(s, -1), (_id, ids) => ids[0]);
  for (let turn = 0; turn < turns; turn++) {
    s = playScenes(enterScenes(s, turn), (_id, ids) => ids[0]);
    s = resolveTurn(s, answered(s, emptyOrders())).state;
    if (turn < turns - 1) {
      s = afterReport(s);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
    }
  }
  return s;
}

function playGuided(turns: number): GameState {
  let s: GameState = { ...startPrologue(createInitialState()), guided: true };
  const pick = (sceneId: string, choiceIds: string[]): string => {
    const guided = GUIDED_SCENE_CHOICES[sceneId];
    expect(guided, `missing guided choice for ${sceneId}`).toBeTruthy();
    expect(choiceIds).toContain(guided);
    return guided;
  };
  s = playScenes(enterScenes(s, -1), pick);
  for (let turn = 0; turn < turns; turn++) {
    s = playScenes(enterScenes(s, turn), pick);
    s = resolveTurn(s, guidedOrdersFor(s)).state;
    if (turn < turns - 1) {
      s = afterReport(s);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
    }
  }
  return s;
}

describe('journal quarters and entries', () => {
  it('orders newest first, marks the current quarter and groups decisions, requests, operations and warnings', () => {
    const base = createInitialState();
    const req = requestById('req_estrada')!;
    const chosen = req.options.find((option) => option.id === 'sim')!;
    const reqEn = requestInLang(req, 'en').request;
    const beforeMeters = { ...base.meters };
    const afterMeters = { ...base.meters, economia: base.meters.economia + 3, opiniao: base.meters.opiniao - 2 };
    const profile = theatreProfileFor('op_norte')!;
    const state: GameState = {
      ...base,
      turn: 2,
      history: [
        { turn: 0, title: 'O paquete desaparecido', choiceLabel: 'Silêncio' },
        { turn: 1, title: 'Gente que vem de longe', choiceLabel: 'Um a um' },
        { turn: 2, title: 'Cena por resolver', choiceLabel: 'Ainda por decidir' },
      ],
      requests: { req_estrada: 'sim', req_inexistente: 'sim' },
      reports: [
        reportFor(0, beforeMeters, afterMeters, 2600, 2450, ['Aviso de teste'], {
          controloDelta: 2,
          guerrilhaDelta: -1,
          apoioDelta: 1,
        }),
        reportFor(1, beforeMeters, beforeMeters, 2450, 2450, []),
      ],
      operationProgress: {
        op_norte: progressFor('op_norte', {
          startedTurn: 1,
          phaseIndex: 1,
          status: 'emCurso',
          grade: 'historico',
        }),
      },
    };
    const before = JSON.stringify(state);
    const { quarters, standings } = buildJournal(state, 'pt');
    expect(JSON.stringify(state)).toBe(before);

    expect(quarters.map((quarter) => quarter.turn)).toEqual([2, 1, 0]);
    expect(quarters.map((quarter) => quarter.current)).toEqual([true, false, false]);
    expect(quarters.every((quarter, index) => index === 0 || quarter.current === false)).toBe(true);

    const pending = quarters[0];
    expect(pending.label).toBe(periodInLang(TURN_INFO[2].period, 'pt'));
    expect(pending.hasReport).toBe(false);
    expect(pending.entries).toEqual([
      { kind: 'decisao', title: 'Cena por resolver', choiceLabel: 'Ainda por decidir' },
    ]);
    expect(pending.deltas).toEqual({ meters: [], reservas: 0, angola: null });
    expect(pending.warnings).toEqual([]);

    const second = quarters[1];
    expect(second.label).toBe(periodInLang(TURN_INFO[1].period, 'pt'));
    expect(second.hasReport).toBe(true);
    expect(second.entries.map((entry) => entry.kind)).toEqual(['decisao', 'operacao']);
    const opEntry = second.entries.find((entry) => entry.kind === 'operacao') as JournalOperationEntry;
    expect(opEntry).toMatchObject({
      opId: 'op_norte',
      theatre: 'angola',
      name: profile.name,
      phaseIndex: 1,
      phaseCount: profile.phases.length,
      phaseLabel: `Fase 1/${profile.phases.length}`,
      status: 'emCurso',
      statusLabel: 'em curso',
      grade: 'historico',
      gradeLabel: 'Histórico',
      exposed: false,
      alternateHistory: false,
    });

    const first = quarters[2];
    expect(first.label).toBe('janeiro — abril de 1961');
    expect(first.hasReport).toBe(true);
    expect(first.entries.map((entry) => entry.kind)).toEqual(['decisao', 'pedido', 'aviso']);
    expect(first.entries[0]).toEqual({
      kind: 'decisao',
      title: 'O paquete desaparecido',
      choiceLabel: 'Silêncio',
    });
    const requestEntry = first.entries.find((entry) => entry.kind === 'pedido') as JournalRequestEntry;
    expect(requestEntry).toMatchObject({
      kind: 'pedido',
      requestId: 'req_estrada',
      optionId: 'sim',
      title: req.title,
      choiceLabel: chosen.label,
      cost: chosen.cost,
      costLabel: `${chosen.cost} milhares de contos`,
    });
    expect(first.entries.find((entry) => entry.kind === 'aviso')).toEqual({ kind: 'aviso', text: 'Aviso de teste' });
    expect(first.warnings).toEqual(['Aviso de teste']);
    expect(first.deltas).toEqual({
      meters: [
        { key: 'economia', delta: 3 },
        { key: 'opiniao', delta: -2 },
      ],
      reservas: -150,
      angola: { controlo: 2, guerrilha: -1, apoio: 1 },
    });

    const en = buildJournal(state, 'en');
    expect(en.quarters[0].label).toBe(periodInLang(TURN_INFO[2].period, 'en'));
    expect(en.quarters[2].label).toBe('January — April 1961');
    const enRequest = en.quarters[2].entries.find((entry) => entry.kind === 'pedido') as JournalRequestEntry;
    expect(enRequest.title).toBe(reqEn.title);
    expect(enRequest.title).not.toBe(req.title);
    expect(enRequest.choiceLabel).toBe(reqEn.options.find((option) => option.id === 'sim')!.label);
    expect(enRequest.costLabel).toBe(`${chosen.cost} thousand contos`);
    const enOp = en.quarters[1].entries.find((entry) => entry.kind === 'operacao') as JournalOperationEntry;
    expect(enOp.name).toBe(EN_OPERATIONS.op_norte.name);
    expect(enOp.phaseLabel).toBe(`Phase 1/${profile.phases.length}`);
    expect(enOp.statusLabel).toBe('in progress');
    expect(enOp.gradeLabel).toBe('Historical');

    expect(standings.meters).toHaveLength(METER_KEYS.length);
  });

  it('includes PREC requests and zero-cost labels while keeping answers and options safe', () => {
    const base = createInitialState();
    const beforeMeters = { ...base.meters };
    const afterMeters = { ...base.meters, autoridade: base.meters.autoridade + 1, opiniao: base.meters.opiniao + 1 };
    const precReq = requestById('req_prec_pcp')!;
    const precEn = requestInLang(precReq, 'en').request;
    const precState: GameState = {
      ...base,
      turn: 30,
      history: [{ turn: 30, title: 'A Junta', choiceLabel: 'Negociar' }],
      requests: { req_prec_pcp: 'incluir' },
      reports: [reportFor(30, beforeMeters, afterMeters, 100, 100, ['Aviso do período'])],
    };
    const before = JSON.stringify(precState);
    const pt = buildJournal(precState, 'pt');
    expect(JSON.stringify(precState)).toBe(before);
    expect(pt.quarters).toHaveLength(1);
    expect(pt.quarters[0].turn).toBe(30);
    expect(pt.quarters[0].current).toBe(true);
    expect(pt.quarters[0].label).toBe(periodInLang(TURN_INFO[30].period, 'pt'));
    expect(pt.quarters[0].hasReport).toBe(true);
    const precEntry = pt.quarters[0].entries.find((entry) => entry.kind === 'pedido') as JournalRequestEntry;
    expect(precEntry).toMatchObject({
      requestId: 'req_prec_pcp',
      optionId: 'incluir',
      title: precReq.title,
      choiceLabel: precReq.options.find((option) => option.id === 'incluir')!.label,
      cost: 0,
      costLabel: 'sem custo',
    });
    expect(pt.quarters[0].warnings).toEqual(['Aviso do período']);
    expect(pt.quarters[0].entries.some((entry) => entry.kind === 'aviso' && entry.text === 'Aviso do período')).toBe(true);
    expect(pt.quarters[0].deltas.meters).toEqual([
      { key: 'autoridade', delta: 1 },
      { key: 'opiniao', delta: 1 },
    ]);
    expect(pt.quarters[0].deltas.reservas).toBe(0);
    expect(pt.quarters[0].deltas.angola).toBeNull();
    expect('guine' in pt.quarters[0].deltas).toBe(false);
    expect('mocambique' in pt.quarters[0].deltas).toBe(false);

    const en = buildJournal(precState, 'en');
    expect(en.quarters[0].label).toBe(periodInLang(TURN_INFO[30].period, 'en'));
    const precEntryEn = en.quarters[0].entries.find((entry) => entry.kind === 'pedido') as JournalRequestEntry;
    expect(precEntryEn.title).toBe(precEn.title);
    expect(precEntryEn.title).not.toBe(precReq.title);
    expect(precEntryEn.costLabel).toBe('no cost');
    expect(en.standings.sentiments.map((row) => row.id)).toContain('comunistas');
    expect(en.standings.sentiments.map((row) => row.id)).not.toContain('nacionalistas');

    const missing: GameState = {
      ...base,
      turn: 0,
      requests: { req_estrada: 'opcao_inexistente', pedido_desconhecido: 'sim' },
    };
    const missingJournal = buildJournal(missing, 'pt');
    const missingQuarter = missingJournal.quarters.find((quarter) => quarter.turn === 0)!;
    const missingEntry = missingQuarter.entries.find((entry) => entry.kind === 'pedido') as JournalRequestEntry;
    expect(missingEntry).toMatchObject({
      requestId: 'req_estrada',
      optionId: 'opcao_inexistente',
      choiceLabel: 'opcao_inexistente',
      cost: 0,
      costLabel: 'sem custo',
    });
    expect(() => buildJournal(missing, 'en')).not.toThrow();
    const missingEn = buildJournal(missing, 'en');
    expect(
      missingEn.quarters
        .find((quarter) => quarter.turn === 0)!
        .entries.some((entry) => entry.kind === 'pedido' && entry.costLabel === 'no cost'),
    ).toBe(true);

    const unknownOp: GameState = {
      ...base,
      turn: 0,
      operationProgress: {
        op_inexistente: progressFor('op_norte', { opId: 'op_inexistente', startedTurn: 0 }),
      },
    };
    expect(() => buildJournal(unknownOp, 'pt')).not.toThrow();
    expect(
      buildJournal(unknownOp, 'pt')
        .quarters.find((quarter) => quarter.turn === 0)!
        .entries.some((entry) => entry.kind === 'operacao'),
    ).toBe(false);
  });
});

describe('journal scripted runs, guided mode and standings', () => {
  it('matches report deltas and warnings from a real scripted two-turn run', () => {
    const run = playScripted(2);
    expect(run.turn).toBe(1);
    const before = JSON.stringify(run);
    const journal = buildJournal(run, 'pt');
    expect(JSON.stringify(run)).toBe(before);
    expect(journal.quarters.map((quarter) => quarter.turn)).toEqual([1, 0, -1]);
    expect(journal.quarters[0].current).toBe(true);
    expect(journal.quarters[0].hasReport).toBe(true);

    const turn0 = journal.quarters.find((quarter) => quarter.turn === 0)!;
    const report0 = run.reports.find((report) => report.turn === 0)!;
    expect(turn0.hasReport).toBe(true);
    expect(turn0.warnings).toEqual(report0.warnings);
    const expectedMeters = METER_KEYS.map((key) => ({
      key,
      delta: Math.round(report0.after.meters[key] - report0.before.meters[key]),
    })).filter((item) => item.delta !== 0);
    expect(turn0.deltas.meters).toEqual(expectedMeters);
    expect(turn0.deltas.reservas).toBe(Math.round(report0.after.reservas - report0.before.reservas));
    const expectedAngola = {
      controlo: Math.round(report0.war.controloDelta),
      guerrilha: Math.round(report0.war.guerrilhaDelta),
      apoio: Math.round(report0.war.apoioDelta),
    };
    expect(turn0.deltas.angola).toEqual(
      expectedAngola.controlo !== 0 || expectedAngola.guerrilha !== 0 || expectedAngola.apoio !== 0
        ? expectedAngola
        : null,
    );
    const turn0History = run.history.filter((entry) => entry.turn === 0);
    expect(turn0.entries.filter((entry) => entry.kind === 'decisao').map((entry) => entry.title)).toEqual(
      turn0History.map((entry) => entry.title),
    );
    const requestEntries = turn0.entries.filter((entry) => entry.kind === 'pedido');
    expect(requestEntries).toHaveLength(requestsForTurn(0).length);
    for (const entry of requestEntries) {
      expect(entry.kind).toBe('pedido');
      expect(entry.cost).toBeGreaterThanOrEqual(0);
      expect(entry.costLabel.length).toBeGreaterThan(0);
    }
    expect(turn0.entries.filter((entry) => entry.kind === 'aviso').map((entry) => entry.text)).toEqual(
      report0.warnings,
    );

    const prologue = journal.quarters.find((quarter) => quarter.turn === -1)!;
    expect(prologue.label).toBe('Prólogo');
    expect(prologue.entries.some((entry) => entry.kind === 'decisao')).toBe(true);
    expect(buildJournal(run, 'en').quarters.find((quarter) => quarter.turn === -1)!.label).toBe('Prologue');
  });

  it('builds the same journal in guided mode and carries guided decisions and requests', () => {
    const guided = playGuided(2);
    expect(guided.guided).toBe(true);
    const guidedJournal = buildJournal(guided, 'pt');
    expect(guidedJournal).toEqual(buildJournal({ ...guided, guided: undefined }, 'pt'));
    expect(guidedJournal.quarters[0].current).toBe(true);
    const turn0 = guidedJournal.quarters.find((quarter) => quarter.turn === 0)!;
    expect(turn0.entries.some((entry) => entry.kind === 'decisao')).toBe(true);
    expect(turn0.entries.filter((entry) => entry.kind === 'pedido')).toHaveLength(requestsForTurn(0).length);
    expect(turn0.hasReport).toBe(true);
  });

  it('summarizes current standings with bilingual band labels and active operations only', () => {
    const base = createInitialState();
    const state: GameState = {
      ...base,
      turn: 12,
      meters: {
        economia: 72.4,
        autoridade: 29.6,
        exercito: 55,
        opiniao: 70,
        internacional: 45,
        ordem: 12,
      },
      reservas: 1234.4,
      secretFunds: 77.6,
      theatres: {
        angola: { ...base.theatres.angola, controlo: 80, guerrilha: 12, apoio: 50, tropas: 7.4 },
        guine: { ...base.theatres.guine, controlo: 60, guerrilha: 36, apoio: 70, tropas: 2 },
        mocambique: { ...base.theatres.mocambique, controlo: 40, guerrilha: 20, apoio: 30, tropas: 3 },
      },
      operationProgress: {
        op_no_gordio: progressFor('op_no_gordio', { startedTurn: 9, status: 'concluida', phaseIndex: 2 }),
        op_norte: progressFor('op_norte', { startedTurn: 1, status: 'emCurso', phaseIndex: 1 }),
      },
    };
    const before = JSON.stringify(state);
    const pt = buildJournal(state, 'pt').standings;
    const en = buildJournal(state, 'en').standings;
    expect(JSON.stringify(state)).toBe(before);

    expect(pt.meters.map((row) => row.key)).toEqual(METER_KEYS);
    expect(pt.meters.map((row) => row.value)).toEqual([72, 30, 55, 70, 45, 12]);
    expect(pt.meters.every((row) => row.band === meterBand(row.value))).toBe(true);
    expect(pt.meters.find((row) => row.key === 'economia')).toMatchObject({
      label: 'Economia',
      band: 'high',
      bandLabel: 'Alto',
    });
    expect(pt.meters.find((row) => row.key === 'autoridade')).toMatchObject({
      label: 'Autoridade',
      band: 'mid',
      bandLabel: 'Médio',
    });
    expect(pt.meters.find((row) => row.key === 'ordem')).toMatchObject({
      label: 'Ordem interna',
      band: 'low',
      bandLabel: 'Baixo',
    });
    expect(pt.reservas).toBe(1234);
    expect(pt.secretFunds).toBe(78);
    expect(pt.theatres.map((theatre) => theatre.id)).toEqual(['angola', 'guine', 'mocambique']);
    expect(pt.theatres[0]).toMatchObject({
      name: 'Angola',
      controlo: 80,
      guerrilha: 12,
      apoio: 50,
      tropas: 7,
      presence: { band: 'alto', label: 'Sólida', value: 80 },
      insurgent: { band: 'baixo', label: 'Latente', value: 12 },
      support: { band: 'medio', label: 'Condicionado', value: 50 },
    });
    expect(pt.theatres[1]).toMatchObject({
      name: 'Guiné',
      presence: { band: 'medio', label: 'Disputada', value: 60 },
      insurgent: { band: 'alto', label: 'Intensa', value: 36 },
      support: { band: 'alto', label: 'Cooperante', value: 70 },
    });
    expect(pt.theatres[2]).toMatchObject({
      name: 'Moçambique',
      presence: { band: 'baixo', label: 'Ténue', value: 40 },
      insurgent: { band: 'medio', label: 'Activa', value: 20 },
      support: { band: 'baixo', label: 'Hostil ou ausente', value: 30 },
    });
    expect(pt.activeOperations.map((op) => op.opId)).toEqual(['op_norte']);
    expect(pt.activeOperations[0].status).toBe('emCurso');
    expect(pt.sentiments).toEqual(journalSentiments(state, 'pt'));

    expect(en.meters.find((row) => row.key === 'economia')).toMatchObject({ label: 'Economy', bandLabel: 'High' });
    expect(en.theatres[0]).toMatchObject({
      name: 'Angola',
      presence: { label: 'Solid' },
      insurgent: { label: 'Latent' },
      support: { label: 'Conditional' },
    });
    expect(en.theatres[1].name).toBe('Guinea-Bissau');
    expect(en.theatres[2].name).toBe('Mozambique');
    expect(en.activeOperations.map((op) => op.opId)).toEqual(['op_norte']);
    expect(en.sentiments).toEqual(journalSentiments(state, 'en'));
    expect(en.theatres[0].presence.label).not.toBe(pt.theatres[0].presence.label);
    expect(en.meters[0].label).not.toBe(pt.meters[0].label);
  });

  it('keeps the legacy journalData exports working unchanged', () => {
    expect(JOURNAL_PANEL_ID).toBe('decision-journal');
    expect(UI_JOURNAL_PANEL_ID).toBe(JOURNAL_PANEL_ID);
    expect(uiBuildJournalTurns).toBe(buildJournalTurns);
    expect(uiJournalSentiments).toBe(journalSentiments);
    expect(uiJournalTheatreName).toBe(journalTheatreName);
    expect(uiMeterBand).toBe(meterBand);
    expect(meterBand(70)).toBe('high');
    expect(meterBand(30)).toBe('mid');
    expect(meterBand(29)).toBe('low');
    expect(journalTheatreName('guine', 'pt')).toBe('Guiné');
    expect(journalTheatreName('guine', 'en')).toBe('Guinea-Bissau');
    expect(buildJournalTurns(createInitialState(), 'pt')).toEqual([]);
  });
});
