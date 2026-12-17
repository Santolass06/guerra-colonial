import { describe, expect, it } from 'vitest';
import {
  afterReport,
  createInitialState,
  emptyOrders,
  nextTheatreCue,
  operationCosts,
  operationSecretCosts,
  resolveTurn,
  validateOrders,
} from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { OPERATIONS } from '../src/content/era1961/operations';
import { THEATRE_PROFILES, theatreMapFor, theatreProfileFor } from '../src/content/era1961/theatre';
import {
  OP_GRADES,
  exposureRiskFor,
  exposureRoll,
  gradeFromScore,
  isExposureBand,
  isOperationExposed,
  outcomeTextFor,
  planIsHistorical,
  planSecretCost,
  planTreasuryCost,
  progressLineFor,
  sceneBlocksFor,
  scoreOperation,
  validateOperationPlan,
  type OpContext,
} from '../src/sim/theatre';
import { getEnding } from '../src/content/era1961/endings';
import { isValidGameState, safeParseSave } from '../src/sim/persist';
import type { GameState, OperationPlan, Orders } from '../src/sim/types';

function stateAt(turn: number): GameState {
  const base = createInitialState();
  return { ...base, phase: 'warroom', turn, playedScenes: ['p_santa_maria'] };
}

function ordersFor(state: GameState, opId: string | null, plan?: OperationPlan): Orders {
  const o = emptyOrders();
  for (const req of requestsForTurn(state.turn)) {
    o.answers[req.id] = req.options[0].id;
  }
  o.operacoes = opId ? [opId] : [];
  if (opId && plan) o.opPlans = { [opId]: plan };
  return o;
}

function seedWithRoll(
  opId: string,
  plan: OperationPlan,
  predicate: (roll: number) => boolean,
  turn = 25,
): number {
  for (let seed = 1; seed < 200000; seed++) {
    if (predicate(exposureRoll(seed, turn, opId, plan))) return seed;
  }
  throw new Error('no seed found for exposure roll');
}

function referenceCtx(profile: (typeof THEATRE_PROFILES)[string]): OpContext {
  return {
    turn: profile.baselineTurn,
    controlo: profile.reference.controlo,
    guerrilha: profile.reference.guerrilha,
    apoio: profile.reference.apoio,
    internacional: profile.reference.internacional,
    fit: profile.reference.fit,
    flags: {},
  };
}

describe('Teatro de Operações — pilots (Tridente, Mar Verde)', () => {
  it('authors complete profiles, maps, phases, scenes and five outcomes for both pilots', () => {
    expect(Object.keys(THEATRE_PROFILES).sort()).toEqual(['op_aguia', 'op_mar_verde', 'op_no_gordio', 'op_tridente']);
    for (const opId of ['op_tridente', 'op_mar_verde', 'op_aguia', 'op_no_gordio']) {
      const profile = theatreProfileFor(opId)!;
      expect(profile).toBeDefined();
      expect(OPERATIONS.some((o) => o.id === opId)).toBe(true);
      const map = theatreMapFor(profile.mapId)!;
      expect(map).toBeDefined();
      expect(profile.phases).toHaveLength(2);
      expect(Object.keys(profile.outcomes).sort()).toEqual([...OP_GRADES].sort());
      for (const grade of OP_GRADES) {
        expect(profile.outcomes[grade].title.length).toBeGreaterThan(5);
        expect(profile.outcomes[grade].outcome.length).toBeGreaterThan(40);
        expect(profile.outcomes[grade].grade).toBe(grade);
      }
      for (const phase of profile.phases) {
        const scene = profile.scenes[phase.sceneId];
        expect(scene, `missing scene ${phase.sceneId}`).toBeDefined();
        expect(scene.mapId).toBe(map.id);
        expect(scene.blocks.length).toBeGreaterThanOrEqual(3);
        for (const pt of scene.highlightPoints) expect(map.points.some((p) => p.id === pt)).toBe(true);
        for (const rt of scene.highlightRoutes) expect(map.routes.some((r) => r.id === rt)).toBe(true);
        for (const grade of OP_GRADES) expect(phase.progress[grade].length).toBeGreaterThan(20);
      }
      expect(validateOperationPlan(profile, profile.historicalPlan, { secretFunds: 400, internacional: 60, opCost: 200 })).toBeNull();
      expect(planIsHistorical(profile, profile.historicalPlan)).toBe(true);
      const scored = scoreOperation(profile, profile.historicalPlan, referenceCtx(profile));
      expect(scored.score).toBe(50);
      expect(scored.grade).toBe('historico');
    }
    expect(theatreProfileFor('op_tridente')!.secrecy).toBe('publica');
    expect(theatreProfileFor('op_mar_verde')!.secrecy).toBe('secreta');
    expect(theatreProfileFor('op_mar_verde')!.exposure?.coverOptions.length).toBeGreaterThanOrEqual(2);
  });

  it('grades operations deterministically and keeps all five grades reachable for both pilots', () => {
    expect(gradeFromScore(24)).toBe('falha');
    expect(gradeFromScore(25)).toBe('parcial');
    expect(gradeFromScore(39)).toBe('parcial');
    expect(gradeFromScore(40)).toBe('historico');
    expect(gradeFromScore(62)).toBe('historico');
    expect(gradeFromScore(63)).toBe('sucesso');
    expect(gradeFromScore(81)).toBe('sucesso');
    expect(gradeFromScore(82)).toBe('excepcional');

    const tridente = theatreProfileFor('op_tridente')!;
    const marVerde = theatreProfileFor('op_mar_verde')!;
    const base = referenceCtx(tridente);
    const low = (p: typeof tridente): OpContext => ({
      ...referenceCtx(p),
      controlo: 20,
      guerrilha: 80,
      apoio: 10,
      internacional: 5,
      fit: 0.5,
    });
    const high = (p: typeof tridente): OpContext => ({
      ...referenceCtx(p),
      controlo: 98,
      guerrilha: 4,
      apoio: 100,
      internacional: 100,
      fit: 1.2,
    });
    const cases: { profile: typeof tridente; plan: OperationPlan; ctx: OpContext; grade: string }[] = [
      {
        profile: tridente,
        plan: { funding: 'requisicao', commander: 'dfe', intel: 'minima' },
        ctx: low(tridente),
        grade: 'falha',
      },
      {
        profile: tridente,
        plan: { funding: 'colonos', commander: 'louro', intel: 'normal' },
        ctx: base,
        grade: 'parcial',
      },
      {
        profile: tridente,
        plan: tridente.historicalPlan,
        ctx: base,
        grade: 'historico',
      },
      {
        profile: tridente,
        plan: { funding: 'orcamento', commander: 'cavaleiro', intel: 'reforcada' },
        ctx: base,
        grade: 'sucesso',
      },
      {
        profile: tridente,
        plan: { funding: 'orcamento', commander: 'cavaleiro', intel: 'reforcada' },
        ctx: high(tridente),
        grade: 'excepcional',
      },
      {
        profile: marVerde,
        plan: { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' },
        ctx: low(marVerde),
        grade: 'falha',
      },
      {
        profile: marVerde,
        plan: { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' },
        ctx: referenceCtx(marVerde),
        grade: 'parcial',
      },
      {
        profile: marVerde,
        plan: marVerde.historicalPlan,
        ctx: referenceCtx(marVerde),
        grade: 'historico',
      },
      {
        profile: marVerde,
        plan: { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' },
        ctx: referenceCtx(marVerde),
        grade: 'sucesso',
      },
      {
        profile: marVerde,
        plan: { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' },
        ctx: referenceCtx(marVerde),
        grade: 'excepcional',
      },
    ];
    for (const c of cases) {
      const res = scoreOperation(c.profile, c.plan, c.ctx);
      expect(res.grade, `${c.profile.opId} ${JSON.stringify(c.plan)} score=${res.score}`).toBe(c.grade);
    }
    // Hard gate: Mar Verde cannot reach exceptional without reinforced intel.
    const gated = scoreOperation(
      marVerde,
      { funding: 'estrangeiro', commander: 'comando_fuzileiros', intel: 'reforcada', cover: 'negacao' },
      high(marVerde),
    );
    expect(gated.score).toBeGreaterThan(82);
    expect(gated.grade).toBe('sucesso');
  });

  it('runs Tridente as a public multi-phase operation with historical baseline, alternate grades and next-turn withdrawal cue', () => {
    const state = stateAt(9);
    const baselineOrders = ordersFor(state, null);
    const baseline = resolveTurn(state, baselineOrders).state;
    const orders = ordersFor(state, 'op_tridente');
    expect(validateOrders(state, orders)).toEqual([]);
    expect(operationCosts(orders)).toBe(170);
    expect(operationSecretCosts(orders)).toBe(0);
    const res = resolveTurn(state, orders);
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Operação Tridente');
    expect(res.state.flags.tridenteFeito).toBe(true);
    expect(res.state.operationProgress.op_tridente.grade).toBe('historico');
    expect(res.state.operationProgress.op_tridente.alternateHistory).toBe(false);
    expect(res.state.operationProgress.op_tridente.exposed).toBe(false);
    expect(res.state.operationProgress.op_tridente.status).toBe('emCurso');
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_tridente', sceneId: 'tridente_lancamento', phaseIndex: 0 }]);
    expect(res.state.theatres.guine.controlo).toBeGreaterThan(baseline.theatres.guine.controlo);
    expect(isValidGameState(res.state)).toBe(true);

    const theatre = afterReport(res.state);
    expect(theatre.phase).toBe('theatre');
    expect(theatre.theatreQueue).toHaveLength(1);
    expect(isValidGameState(theatre)).toBe(true);
    const briefing10 = nextTheatreCue(theatre);
    expect(briefing10.phase).toBe('briefing');
    expect(briefing10.turn).toBe(10);
    expect(briefing10.theatreQueue).toHaveLength(0);

    const s10 = { ...briefing10, phase: 'warroom' as const };
    const res10 = resolveTurn(s10, ordersFor(s10, null));
    expect(res10.state.operationProgress.op_tridente.status).toBe('concluida');
    expect(res10.state.operationProgress.op_tridente.phaseIndex).toBe(2);
    expect(res10.state.theatreQueue).toEqual([{ opId: 'op_tridente', sceneId: 'tridente_retirada', phaseIndex: 1 }]);
    expect(res10.report.warnings.some((w) => w.includes('Tridente'))).toBe(true);
    expect(res10.report.narrative.join(' ')).toContain('Cachil');
    const t10 = afterReport(res10.state);
    expect(t10.phase).toBe('theatre');
    const b11 = nextTheatreCue(t10);
    expect(b11.phase).toBe('briefing');
    expect(b11.turn).toBe(11);
  });

  it('runs Mar Verde as a secret operation: cover story, no public credit, exposure and delayed echo', () => {
    const state = stateAt(25);
    const baseline = resolveTurn(state, ordersFor(state, null)).state;
    const orders = ordersFor(state, 'op_mar_verde');
    expect(validateOrders(state, orders)).toEqual([]);
    expect(operationCosts(orders)).toBe(77);
    expect(operationSecretCosts(orders)).toBe(143);
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_mar_verde;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.exposed).toBe(true);
    expect(p.coverStory).toContain('nega qualquer envolvimento');
    expect(res.state.flags.marVerdeFeito).toBe(true);
    expect(res.state.flags.marVerdeExposto).toBe(true);
    expect(res.state.secretFunds).toBe(72);
    expect(res.state.theatres.guine.controlo).toBeGreaterThan(baseline.theatres.guine.controlo);
    expect(res.state.meters.internacional).toBeCloseTo(baseline.meters.internacional - 1.2, 1);
    expect(res.state.meters.autoridade).toBeCloseTo(baseline.meters.autoridade, 1);
    const narrative = res.report.narrative.join(' ');
    expect(narrative).toContain('Comunicado oficial — Operação Mar Verde');
    expect(narrative).toContain('Vinte e seis prisioneiros');
    expect(res.report.warnings.some((w) => w.includes('Mar Verde libertou 26 prisioneiros'))).toBe(true);
    expect(res.report.press.some((x) => x.line.includes('MAR VERDE'))).toBe(false);
    const exposedSeed = getEnding('abril', res.state).seeds.join(' ');
    expect(exposedSeed).toContain('Mar Verde libertou 26 prisioneiros');
    expect(exposedSeed).toContain('OUA e a ONU a condenar Portugal');
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_mar_verde', sceneId: 'marverde_assalto', phaseIndex: 0 }]);
    expect(isValidGameState(res.state)).toBe(true);

    const theatre = afterReport(res.state);
    expect(theatre.phase).toBe('theatre');
    const briefing26 = nextTheatreCue(theatre);
    expect(briefing26.phase).toBe('briefing');
    expect(briefing26.turn).toBe(26);
    const s26 = { ...briefing26, phase: 'warroom' as const };
    const res26 = resolveTurn(s26, ordersFor(s26, null));
    expect(res26.state.operationProgress.op_mar_verde.status).toBe('concluida');
    expect(res26.state.theatreQueue).toEqual([{ opId: 'op_mar_verde', sceneId: 'marverde_eco', phaseIndex: 1 }]);
    expect(res26.report.narrative.join(' ')).toContain('Resolução 290');
    const t26 = afterReport(res26.state);
    expect(t26.phase).toBe('theatre');
    expect(nextTheatreCue(t26).phase).toBe('briefing');
  });

  it('runs Águia and Nó Górdio as public multi-phase operations with historical baselines', () => {
    const s13 = stateAt(13);
    const base13 = resolveTurn(s13, ordersFor(s13, null)).state;
    const o13 = ordersFor(s13, 'op_aguia');
    expect(validateOrders(s13, o13)).toEqual([]);
    const r13 = resolveTurn(s13, o13);
    expect(r13.state.operationProgress.op_aguia.grade).toBe('historico');
    expect(r13.state.flags.aguiaFeita).toBe(true);
    expect(r13.state.theatres.mocambique.controlo).toBeGreaterThan(base13.theatres.mocambique.controlo);
    expect(r13.state.theatreQueue).toEqual([{ opId: 'op_aguia', sceneId: 'aguia_varredura', phaseIndex: 0 }]);
    const b14 = nextTheatreCue(afterReport(r13.state));
    expect(b14.phase).toBe('briefing');
    const s14 = { ...b14, phase: 'warroom' as const };
    const r14 = resolveTurn(s14, ordersFor(s14, null));
    expect(r14.state.theatreQueue).toEqual([{ opId: 'op_aguia', sceneId: 'aguia_planalto', phaseIndex: 1 }]);
    expect(r14.state.operationProgress.op_aguia.status).toBe('concluida');

    const s25 = stateAt(25);
    const base25 = resolveTurn(s25, ordersFor(s25, null)).state;
    const o25 = ordersFor(s25, 'op_no_gordio');
    expect(validateOrders(s25, o25)).toEqual([]);
    const r25 = resolveTurn(s25, o25);
    expect(r25.state.operationProgress.op_no_gordio.grade).toBe('historico');
    expect(r25.state.flags.noGordioFeito).toBe(true);
    expect(r25.state.theatres.mocambique.controlo).toBeGreaterThan(base25.theatres.mocambique.controlo);
    expect(r25.report.warnings.some((w) => w.includes('Nó Górdio'))).toBe(true);
    expect(r25.state.theatreQueue).toEqual([{ opId: 'op_no_gordio', sceneId: 'nogordio_cerco', phaseIndex: 0 }]);
    const b26 = nextTheatreCue(afterReport(r25.state));
    expect(b26.phase).toBe('briefing');
    const s26 = { ...b26, phase: 'warroom' as const };
    const r26 = resolveTurn(s26, ordersFor(s26, null));
    expect(r26.state.theatreQueue).toEqual([{ opId: 'op_no_gordio', sceneId: 'nogordio_tete', phaseIndex: 1 }]);
    expect(r26.state.operationProgress.op_no_gordio.status).toBe('concluida');
  });

  it('applies funding trade-offs, alternate-history flags and plan validation', () => {
    const state = stateAt(9);
    const altPlan: OperationPlan = { funding: 'colonos', commander: 'louro', intel: 'minima' };
    const orders = ordersFor(state, 'op_tridente', altPlan);
    expect(operationCosts(orders)).toBe(0);
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    expect(res.state.operationProgress.op_tridente.alternateHistory).toBe(true);
    expect(res.state.operationProgress.op_tridente.grade).not.toBe('historico');
    expect(res.state.flags.colonosAgradecidos).toBe(true);
    expect(res.state.sentiments.africanistas).toBeGreaterThan(state.sentiments.africanistas + 2);
    expect(res.report.narrative.join(' ')).toContain('[História alternativa]');
    expect(res.state.reservas).toBeGreaterThan(
      resolveTurn(state, ordersFor(state, 'op_tridente')).state.reservas + 100,
    );

    const marVerde = theatreProfileFor('op_mar_verde')!;
    const tridente = theatreProfileFor('op_tridente')!;
    expect(
      validateOperationPlan(marVerde, { ...marVerde.historicalPlan, funding: 'orcamento' }, { secretFunds: 400, internacional: 60, opCost: 220 }),
    ).toContain('Fonte de recursos');
    expect(
      validateOperationPlan(marVerde, { funding: 'reservados', commander: 'calvao', intel: 'normal' }, { secretFunds: 400, internacional: 60, opCost: 220 }),
    ).toContain('cobertura');
    expect(
      validateOperationPlan(marVerde, marVerde.historicalPlan, { secretFunds: 50, internacional: 60, opCost: 220 }),
    ).toContain('Fundos reservados insuficientes');
    expect(
      validateOperationPlan(marVerde, { ...marVerde.historicalPlan, funding: 'estrangeiro' }, { secretFunds: 400, internacional: 20, opCost: 220 }),
    ).toContain('Internacional');
    expect(
      validateOperationPlan(tridente, { funding: 'estrangeiro', commander: 'cavaleiro', intel: 'normal' }, { secretFunds: 400, internacional: 60, opCost: 170 }),
    ).toContain('Fonte de recursos');
    const statePoor = { ...stateAt(25), secretFunds: 20 };
    expect(validateOrders(statePoor, ordersFor(statePoor, 'op_mar_verde')).join(' ')).toContain('Fundos reservados insuficientes');
    const stateLowInt = { ...stateAt(25), meters: { ...stateAt(25).meters, internacional: 20 } };
    const estrangeiroPlan: OperationPlan = { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
    expect(validateOrders(stateLowInt, ordersFor(stateLowInt, 'op_mar_verde', estrangeiroPlan)).join(' ')).toContain('Internacional');
  });

  it('computes exposure risk and rolls exposure as a seeded risk for secret operations', () => {
    const marVerde = theatreProfileFor('op_mar_verde')!;
    const tridente = theatreProfileFor('op_tridente')!;
    const histRisk = exposureRiskFor(marVerde, marVerde.historicalPlan);
    expect(histRisk).toBe(57);
    expect(isExposureBand(histRisk)).toBe('elevado');
    expect(isOperationExposed(marVerde, marVerde.historicalPlan, 'historico', histRisk, 0.99)).toBe(true);
    const better: OperationPlan = { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
    const betterRisk = exposureRiskFor(marVerde, better);
    expect(betterRisk).toBeLessThan(50);
    expect(isExposureBand(betterRisk)).toBe('moderado');
    expect(isOperationExposed(marVerde, better, 'sucesso', betterRisk, 0.1)).toBe(true);
    expect(isOperationExposed(marVerde, better, 'sucesso', betterRisk, 0.9)).toBe(false);
    expect(isOperationExposed(marVerde, better, 'sucesso', 39, 0.39)).toBe(false);
    expect(isOperationExposed(marVerde, better, 'sucesso', 39, 0.389)).toBe(true);
    expect(isOperationExposed(marVerde, better, 'falha', betterRisk, 0.9)).toBe(true);
    expect(isOperationExposed(tridente, tridente.historicalPlan, 'falha', 0, 0)).toBe(false);
    const rollA = exposureRoll(1961, 25, 'op_mar_verde', better);
    expect(rollA).toBeGreaterThanOrEqual(0);
    expect(rollA).toBeLessThan(1);
    expect(exposureRoll(1961, 25, 'op_mar_verde', better)).toBe(rollA);
    expect(exposureRoll(1961, 25, 'op_mar_verde', { ...better, cover: 'comercial' })).not.toBe(rollA);
    expect(exposureRoll(1962, 25, 'op_mar_verde', better)).not.toBe(rollA);
    expect(planTreasuryCost(220, marVerde, marVerde.historicalPlan)).toBe(77);
    expect(planSecretCost(220, marVerde, marVerde.historicalPlan)).toBe(143);
    expect(planTreasuryCost(170, tridente, { funding: 'requisicao', commander: 'cavaleiro', intel: 'normal' })).toBe(0);
  });

  it('keeps Tridente free funding clearly weaker than the paid ordinary budget across all commander and intel choices', () => {
    const tridente = theatreProfileFor('op_tridente')!;
    const base = referenceCtx(tridente);
    for (const commander of tridente.commanders.map((c) => c.id)) {
      for (const intel of ['minima', 'normal', 'reforcada'] as const) {
        const paid = scoreOperation(tridente, { funding: 'orcamento', commander, intel }, base);
        const colonos = scoreOperation(tridente, { funding: 'colonos', commander, intel }, base);
        const requisicao = scoreOperation(tridente, { funding: 'requisicao', commander, intel }, base);
        expect(colonos.score).toBeLessThanOrEqual(paid.score - 10);
        expect(requisicao.score).toBeLessThanOrEqual(paid.score - 10);
        expect(colonos.grade).not.toBe(paid.grade);
        expect(requisicao.grade).not.toBe(paid.grade);
      }
    }
  });

  it('validates and migrates saves with theatre state', () => {
    const state = stateAt(9);
    expect(isValidGameState(state)).toBe(true);
    const legacyV3 = JSON.stringify({
      ...state,
      version: 3,
      operationProgress: undefined,
      secretFunds: undefined,
      theatreQueue: undefined,
    });
    const migrated = safeParseSave(legacyV3);
    expect(migrated.corrupt).toBe(false);
    expect(migrated.state?.version).toBe(4);
    expect(migrated.state?.operationProgress).toEqual({});
    expect(migrated.state?.secretFunds).toBe(180);
    expect(migrated.state?.theatreQueue).toEqual([]);
    expect(isValidGameState({ ...state, secretFunds: 401 })).toBe(false);
    expect(isValidGameState({ ...state, theatreQueue: [{ opId: 'op_tridente', sceneId: 3, phaseIndex: 0 }] })).toBe(false);
    expect(
      isValidGameState({
        ...state,
        operationProgress: {
          op_tridente: {
            opId: 'op_tridente',
            plan: { funding: 'estrangeiro', commander: 'cavaleiro', intel: 'normal' },
            startedTurn: 9,
            resolvedTurn: 9,
            score: 50,
            grade: 'historico',
            alternateHistory: false,
            phaseIndex: 1,
            status: 'emCurso',
            exposed: false,
            exposureRisk: 0,
          },
        },
      }),
    ).toBe(true);
    const badProgress = {
      ...state,
      operationProgress: { x: { opId: 'x', plan: { funding: 'inventado', commander: 'a', intel: 'normal' }, startedTurn: 1, resolvedTurn: 1, score: 1, grade: 'historico', alternateHistory: false, phaseIndex: 1, status: 'emCurso', exposed: false, exposureRisk: 0 } },
    };
    expect(isValidGameState(badProgress)).toBe(false);
    expect(isValidGameState({ ...state, phase: 'theatre', turn: 9, theatreQueue: [] })).toBe(false);
  });
  it('keeps the hidden Mar Verde path cover-held across report, warnings, verification, phase 2 and epilogue', () => {
    const marVerde = theatreProfileFor('op_mar_verde')!;
    const plan: OperationPlan = { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
    const risk = exposureRiskFor(marVerde, plan);
    expect(risk).toBe(39);
    const seed = seedWithRoll('op_mar_verde', plan, (roll) => roll * 100 >= risk);
    const state = { ...stateAt(25), rngSeed: seed };
    const res = resolveTurn(state, ordersFor(state, 'op_mar_verde', plan));
    const p = res.state.operationProgress.op_mar_verde;
    expect(p.grade).toBe('sucesso');
    expect(p.exposed).toBe(false);
    expect(res.state.flags.marVerdeExposto).toBeUndefined();
    const banned = /expost|condena|Resolução 290|OUA|ONU/i;
    const launchLines = res.report.narrative.filter((l) => l.includes('Mar Verde'));
    expect(launchLines.length).toBeGreaterThan(0);
    for (const line of launchLines) expect(line).not.toMatch(banned);
    expect(launchLines.join(' ')).toContain('cobertura aguentou-se');
    expect(launchLines.join(' ')).toContain('não há crédito público');
    const launchWarnings = res.report.warnings.join(' ');
    expect(launchWarnings).toContain('cobertura aguentou-se');
    expect(launchWarnings).not.toMatch(banned);
    expect(res.report.press.some((x) => x.line.includes('MAR VERDE'))).toBe(false);

    const phase0 = marVerde.phases[0];
    const progress0 = progressLineFor(marVerde, phase0, p.grade, p.exposed);
    expect(progress0).toContain('cobertura aguentou-se');
    expect(progress0).not.toMatch(banned);
    const outcome0 = outcomeTextFor(marVerde, p.grade, p.exposed);
    expect(outcome0).toContain('cobertura aguentou-se');
    expect(outcome0).not.toMatch(banned);
    expect(outcomeTextFor(marVerde, p.grade, true)).toContain('exposta e condenada');
    const ecoBlocks = sceneBlocksFor(marVerde, marVerde.scenes.marverde_eco, false);
    expect(ecoBlocks).toBe(marVerde.scenes.marverde_eco.hiddenBlocks);
    const ecoText = ecoBlocks.map((b) => b.text).join(' ');
    expect(ecoText).toContain('negação');
    expect(ecoText).not.toMatch(banned);
    expect(sceneBlocksFor(marVerde, marVerde.scenes.marverde_eco, true)).toBe(marVerde.scenes.marverde_eco.blocks);

    const theatre = afterReport(res.state);
    expect(theatre.phase).toBe('theatre');
    expect(isValidGameState(theatre)).toBe(true);
    const briefing26 = nextTheatreCue(theatre);
    const s26 = { ...briefing26, phase: 'warroom' as const };
    const res26 = resolveTurn(s26, ordersFor(s26, null));
    const p26 = res26.state.operationProgress.op_mar_verde;
    expect(p26.status).toBe('concluida');
    expect(res26.state.theatreQueue).toEqual([{ opId: 'op_mar_verde', sceneId: 'marverde_eco', phaseIndex: 1 }]);
    const phase2Lines = res26.report.narrative.filter((l) => l.includes('Mar Verde') || l.includes('O que se soube'));
    expect(phase2Lines.length).toBeGreaterThan(0);
    for (const line of phase2Lines) expect(line).not.toMatch(banned);
    expect(phase2Lines.join(' ')).toContain('cobertura aguentou-se');
    const progress1 = progressLineFor(marVerde, marVerde.phases[1], p26.grade, p26.exposed);
    expect(progress1).toContain('cobertura aguentou-se');
    expect(progress1).not.toMatch(banned);

    const hiddenSeed = getEnding('abril', res26.state).seeds.join(' ');
    expect(hiddenSeed).toContain('cobertura aguentou-se');
    expect(hiddenSeed).not.toMatch(banned);
    expect(getEnding('abril', { ...res26.state, flags: { ...res26.state.flags, marVerdeExposto: true } }).seeds.join(' ')).toContain(
      'OUA e a ONU a condenar Portugal',
    );
  });

  it('makes the excepcional Mar Verde warning and seed name Touré’s overthrow in exposed and hidden paths', () => {
    const marVerde = theatreProfileFor('op_mar_verde')!;
    const plan: OperationPlan = { funding: 'estrangeiro', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
    const risk = exposureRiskFor(marVerde, plan);
    expect(risk).toBe(52);
    const exposedSeed = seedWithRoll('op_mar_verde', plan, (roll) => roll * 100 < risk);
    const hiddenSeed = seedWithRoll('op_mar_verde', plan, (roll) => roll * 100 >= risk);
    const bannedHidden = /expost|condena|Resolução 290|OUA|ONU/i;
    for (const [seed, exposed] of [
      [exposedSeed, true],
      [hiddenSeed, false],
    ] as const) {
      const state = { ...stateAt(25), rngSeed: seed };
      const res = resolveTurn(state, ordersFor(state, 'op_mar_verde', plan));
      const p = res.state.operationProgress.op_mar_verde;
      expect(p.grade).toBe('excepcional');
      expect(p.exposed).toBe(exposed);
      expect(res.state.flags.marVerdeExcepcional).toBe(true);
      const warnings = res.report.warnings.join(' ');
      expect(warnings).toContain('Touré');
      expect(warnings).toMatch(/derrub/i);
      expect(warnings).not.toMatch(/sobreviveu/i);
      const narrative = res.report.narrative.join(' ');
      expect(narrative).not.toMatch(/sobreviveu/i);
      const endingSeed = getEnding('abril', res.state).seeds.join(' ');
      expect(endingSeed).toMatch(/derrub/i);
      expect(endingSeed).not.toMatch(/sobreviveu/i);
      if (exposed) {
        expect(res.state.flags.marVerdeExposto).toBe(true);
        expect(warnings).toMatch(/exposta/i);
      } else {
        expect(res.state.flags.marVerdeExposto).toBeUndefined();
        expect(warnings).toContain('cobertura aguentou-se');
        expect(warnings).not.toMatch(bannedHidden);
        expect(endingSeed).toContain('cobertura aguentou-se');
        expect(endingSeed).not.toMatch(bannedHidden);
      }
    }
  });

  it('does not claim 26 prisoners freed when Mar Verde fails', () => {
    const marVerde = theatreProfileFor('op_mar_verde')!;
    const base = stateAt(25);
    const weak: GameState = {
      ...base,
      meters: { ...base.meters, internacional: 10 },
      theatres: {
        ...base.theatres,
        guine: { ...base.theatres.guine, controlo: 30, guerrilha: 70, apoio: 10 },
      },
    };
    const plan: OperationPlan = { funding: 'reservados', commander: 'comando_fuzileiros', intel: 'minima', cover: 'comercial' };
    const res = resolveTurn(weak, ordersFor(weak, 'op_mar_verde', plan));
    const p = res.state.operationProgress.op_mar_verde;
    expect(p.grade).toBe('falha');
    expect(p.exposed).toBe(true);
    expect(res.state.flags.marVerdeFalhou).toBe(true);
    const warnings = res.report.warnings.join(' ');
    expect(warnings).toMatch(/não são libertados/i);
    expect(warnings).not.toContain('libertou 26');
    expect(warnings).not.toMatch(/Os 26 prisioneiros são libertados/);
    const launchLines = res.report.narrative.filter((l) => l.includes('Operação Mar Verde')).join(' ');
    expect(launchLines).toMatch(/não são libertados/i);
    expect(launchLines).not.toContain('libertou 26');
    const endingSeed = getEnding('abril', res.state).seeds.join(' ');
    expect(endingSeed).toContain('não foram libertados');
    expect(endingSeed).not.toContain('libertou 26');
    expect(progressLineFor(marVerde, marVerde.phases[0], 'falha', p.exposed)).toMatch(/não foram libertados/i);
    expect(outcomeTextFor(marVerde, 'falha', p.exposed)).toMatch(/não são libertados/i);
  });

  it('accepts legitimate theatre saves and rejects malformed theatre saves', () => {
    const state = stateAt(9);
    const res = resolveTurn(state, ordersFor(state, 'op_tridente'));
    const theatre = afterReport(res.state);
    expect(theatre.phase).toBe('theatre');
    expect(theatre.theatreQueue).toHaveLength(1);
    expect(isValidGameState(theatre)).toBe(true);
    const round = safeParseSave(JSON.stringify(theatre));
    expect(round.corrupt).toBe(false);
    expect(round.state).toEqual(theatre);
    expect(isValidGameState({ ...theatre, operationProgress: {} })).toBe(false);
    expect(isValidGameState({ ...theatre, theatreQueue: [{ ...theatre.theatreQueue[0], sceneId: 'does_not_exist' }] })).toBe(false);
    expect(isValidGameState({ ...theatre, theatreQueue: [] })).toBe(false);
    expect(isValidGameState({ ...theatre, theatreQueue: [{ ...theatre.theatreQueue[0], phaseIndex: 1 }] })).toBe(false);
    expect(isValidGameState({ ...theatre, theatreQueue: [{ ...theatre.theatreQueue[0], opId: 'op_unknown' }] })).toBe(false);
    expect(
      isValidGameState({
        ...theatre,
        operationProgress: { op_tridente: { ...theatre.operationProgress.op_tridente, phaseIndex: 3 } },
      }),
    ).toBe(false);
    const noProgress = { ...theatre, operationProgress: {} };
    expect(noProgress.phase).toBe('theatre');
    expect(noProgress.theatreQueue).toHaveLength(1);
    expect(safeParseSave(JSON.stringify(noProgress)).corrupt).toBe(true);
  });
});