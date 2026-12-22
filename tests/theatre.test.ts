import { describe, expect, it } from 'vitest';
import {
  afterReport,
  createInitialState,
  emptyOrders,
  nextTheatreCue,
  operationCosts,
  operationSecretCosts,
  resolveAngolaWar,
  resolveTurn,
  validateOrders,
} from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { OPERATIONS, operationBlockedReason } from '../src/content/era1961/operations';
import { THEATRE_PROFILES, theatreMapFor, theatreProfileFor } from '../src/content/era1961/theatre';
import {
  OP_GRADES,
  exposureRiskFor,
  exposureRoll,
  gradeFromScore,
  initialExposureFor,
  isExposureBand,
  isLeakProfile,
  isOperationExposed,
  leakGradesFor,
  outcomeTextFor,
  phaseOutcomeEffects,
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
  it('authors complete profiles, maps, phases, scenes and five outcomes for every operation', () => {
    expect(Object.keys(THEATRE_PROFILES).sort()).toEqual([
      'op_africanizacao',
      'op_aguia',
      'op_aldeamentos',
      'op_comandos',
      'op_fronteira',
      'op_grifo',
      'op_guine_patrulhas',
      'op_mar_verde',
      'op_marosca',
      'op_no_gordio',
      'op_norte',
      'op_sanzalas',
      'op_tete',
      'op_tridente',
    ]);
    expect(Object.keys(THEATRE_PROFILES)).toHaveLength(14);
    for (const opId of [
      'op_tridente',
      'op_mar_verde',
      'op_aguia',
      'op_no_gordio',
      'op_norte',
      'op_grifo',
      'op_marosca',
      'op_sanzalas',
      'op_comandos',
      'op_fronteira',
      'op_aldeamentos',
      'op_guine_patrulhas',
      'op_africanizacao',
      'op_tete',
    ]) {
      const profile = theatreProfileFor(opId)!;
      expect(profile).toBeDefined();
      expect(OPERATIONS.some((o) => o.id === opId)).toBe(true);
      const map = theatreMapFor(profile.mapId)!;
      expect(map).toBeDefined();
      expect(profile.phases).toHaveLength(2);
      expect(profile.phases.map((p) => p.turnOffset)).toEqual([0, 1]);
      expect(profile.commanders.some((c) => c.id === profile.historicalPlan.commander)).toBe(true);
      expect(profile.fundingAllowed).toContain(profile.historicalPlan.funding);
      expect(Object.keys(profile.outcomes).sort()).toEqual([...OP_GRADES].sort());
      for (const grade of OP_GRADES) {
        expect(profile.outcomes[grade].title.length).toBeGreaterThan(5);
        expect(profile.outcomes[grade].outcome.length).toBeGreaterThan(40);
        expect(profile.outcomes[grade].grade).toBe(grade);
      }
      profile.phases.forEach((phase, index) => {
        const scene = profile.scenes[phase.sceneId];
        expect(scene, `missing scene ${phase.sceneId}`).toBeDefined();
        expect(scene.mapId).toBe(map.id);
        expect(scene.phaseIndex).toBe(index);
        expect(scene.blocks.length).toBeGreaterThanOrEqual(3);
        for (const pt of scene.highlightPoints) expect(map.points.some((p) => p.id === pt)).toBe(true);
        for (const rt of scene.highlightRoutes) expect(map.routes.some((r) => r.id === rt)).toBe(true);
        for (const grade of OP_GRADES) expect(phase.progress[grade].length).toBeGreaterThan(20);
      });
      expect(validateOperationPlan(profile, profile.historicalPlan, { secretFunds: 400, internacional: 60, opCost: 200 })).toBeNull();
      expect(planIsHistorical(profile, profile.historicalPlan)).toBe(true);
      const scored = scoreOperation(profile, profile.historicalPlan, referenceCtx(profile));
      expect(scored.score).toBe(50);
      expect(scored.grade).toBe('historico');
    }
    expect(theatreProfileFor('op_tridente')!.secrecy).toBe('publica');
    expect(theatreProfileFor('op_mar_verde')!.secrecy).toBe('secreta');
    expect(theatreProfileFor('op_mar_verde')!.exposure?.coverOptions.length).toBeGreaterThanOrEqual(2);
    expect(theatreProfileFor('op_norte')!.secrecy).toBe('publica');
    expect(theatreProfileFor('op_grifo')!.secrecy).toBe('discreta');
    const marosca = theatreProfileFor('op_marosca')!;
    expect(marosca.secrecy).toBe('secreta');
    expect(isLeakProfile(marosca)).toBe(true);
    expect(marosca.leakTurn).toBe(28);
    expect(leakGradesFor(marosca)).toEqual(['historico', 'parcial']);
    expect(marosca.exposure?.coverOptions.map((c) => c.id).sort()).toEqual(['negacao', 'rotina', 'sem_comunicado']);
    expect(isLeakProfile(theatreProfileFor('op_mar_verde')!)).toBe(false);
    for (const opId of ['op_sanzalas', 'op_fronteira', 'op_aldeamentos', 'op_guine_patrulhas', 'op_africanizacao', 'op_tete']) {
      expect(theatreProfileFor(opId)!.secrecy).toBe('publica');
    }
    const comandos = theatreProfileFor('op_comandos')!;
    expect(comandos.secrecy).toBe('discreta');
    expect(comandos.exposure).toBeUndefined();
    expect(comandos.coverStory).toBeUndefined();
    expect(comandos.outcomes.falha.press).toBeUndefined();
    expect(comandos.outcomes.parcial.press).toBeUndefined();
    expect(comandos.outcomes.historico.press).toBeUndefined();
    expect(comandos.outcomes.sucesso.press).toBeTruthy();
    expect(comandos.outcomes.excepcional.press).toBeTruthy();
  });

  it('keeps the shared theatre maps referentially sound after merging batch 3 and 4 additions', () => {
    for (const profile of Object.values(THEATRE_PROFILES)) {
      const map = theatreMapFor(profile.mapId)!;
      expect(map).toBeDefined();
      const pointIds = map.points.map((p) => p.id);
      expect(new Set(pointIds).size).toBe(pointIds.length);
      const routeIds = map.routes.map((r) => r.id);
      expect(new Set(routeIds).size).toBe(routeIds.length);
      for (const route of map.routes) {
        expect(pointIds).toContain(route.from);
        expect(pointIds).toContain(route.to);
        expect([0, 1]).toContain(route.phase);
        for (const via of route.via ?? []) {
          expect(Number.isFinite(via.x)).toBe(true);
          expect(Number.isFinite(via.y)).toBe(true);
        }
      }
    }
    const angola = theatreMapFor('angola_norte')!;
    for (const id of [
      'luanda', 'nambuangongo', 'ucua', 'quitexe', 'carmona', 'negage', 'sanzala_dembos', 'sanzala_uige',
      'sanzala_congo', 'acampamento', 'noqui', 'maquela', 'cuimba', 'mbonzokongo', 'tomboco', 'sanza_pombo',
      'malanje', 'nova_lisboa', 'sa_bandeira',
    ]) {
      expect(angola.points.some((p) => p.id === id), `angola_norte missing point ${id}`).toBe(true);
    }
    for (const id of [
      'r_v96_ucua_quitexe', 'r_sanzalas_equipas', 'r_comandos_assalto', 'r_fronteira_posts',
      'r_aldeamentos_colheitas', 'r_africanizacao_recrutamento', 'r_africanizacao_sul',
    ]) {
      expect(angola.routes.some((r) => r.id === id), `angola_norte missing route ${id}`).toBe(true);
    }
    const guine = theatreMapFor('guine')!;
    for (const id of ['mejo', 'guileje', 'emboscada', 'tenhege', 'bolama', 'cacheu', 'farim', 'buba', 'tite', 'bambadinca']) {
      expect(guine.points.some((p) => p.id === id), `guine missing point ${id}`).toBe(true);
    }
    for (const id of ['r_grifo_mejo_emboscada', 'r_patrulhas_bissau_tite', 'r_patrulhas_buba_catio']) {
      expect(guine.routes.some((r) => r.id === id), `guine missing route ${id}`).toBe(true);
    }
    const tete = theatreMapFor('tete_zambeze')!;
    for (const id of ['songo', 'tete', 'joawo', 'wiriyamu', 'chawola', 'furancungo', 'fingoe', 'bene', 'chofombo', 'zobue']) {
      expect(tete.points.some((p) => p.id === id), `tete_zambeze missing point ${id}`).toBe(true);
    }
    for (const id of ['r_marosca_tete_wiriyamu', 'r_tete_sector_f_quartel', 'r_tete_resposta_capoche']) {
      expect(tete.routes.some((r) => r.id === id), `tete_zambeze missing route ${id}`).toBe(true);
    }
  });

  it('pins metadata, phases, funding and commanders for the remaining seven operations', () => {
    const expected: Record<string, {
      funding: string[];
      commanders: string[];
      historicalPlan: OperationPlan;
      baselineTurn: number;
      phases: string[];
    }> = {
      op_sanzalas: {
        funding: ['orcamento', 'colonos', 'requisicao'],
        commanders: ['comando_psicologica', 'administracao_norte', 'forca_aerea'],
        historicalPlan: { funding: 'orcamento', commander: 'comando_psicologica', intel: 'normal' },
        baselineTurn: 2,
        phases: ['sanzalas_equipas', 'sanzalas_escolas'],
      },
      op_comandos: {
        funding: ['orcamento', 'reservados', 'requisicao'],
        commanders: ['dfe1', 'comando_especial', 'forca_aerea'],
        historicalPlan: { funding: 'orcamento', commander: 'dfe1', intel: 'normal' },
        baselineTurn: 3,
        phases: ['comandos_assalto', 'comandos_batida'],
      },
      op_fronteira: {
        funding: ['orcamento', 'colonos', 'requisicao'],
        commanders: ['comando_fronteira', 'batalhoes_fronteira', 'forca_aerea'],
        historicalPlan: { funding: 'orcamento', commander: 'comando_fronteira', intel: 'normal' },
        baselineTurn: 3,
        phases: ['fronteira_postos', 'fronteira_interdicao'],
      },
      op_aldeamentos: {
        funding: ['orcamento', 'colonos', 'requisicao'],
        commanders: ['regiao_militar', 'administracao_civil', 'milicias_locais'],
        historicalPlan: { funding: 'orcamento', commander: 'regiao_militar', intel: 'normal' },
        baselineTurn: 6,
        phases: ['aldeamentos_construcao', 'aldeamentos_colheitas'],
      },
      op_guine_patrulhas: {
        funding: ['orcamento', 'colonos', 'requisicao'],
        commanders: ['esquadrilha', 'dfe2', 'comando_terrestre'],
        historicalPlan: { funding: 'orcamento', commander: 'esquadrilha', intel: 'normal' },
        baselineTurn: 7,
        phases: ['guine_rios', 'guine_bolanhas'],
      },
      op_africanizacao: {
        funding: ['orcamento', 'colonos', 'requisicao'],
        commanders: ['recrutamento', 'instrucao', 'auxiliares'],
        historicalPlan: { funding: 'orcamento', commander: 'recrutamento', intel: 'normal' },
        baselineTurn: 16,
        phases: ['africanizacao_recrutamento', 'africanizacao_unidades'],
      },
      op_tete: {
        funding: ['orcamento', 'colonos', 'estrangeiro', 'requisicao'],
        commanders: ['sector_f', 'engenheiros', 'forca_aerea'],
        historicalPlan: { funding: 'orcamento', commander: 'sector_f', intel: 'normal' },
        baselineTurn: 21,
        phases: ['tete_quartel', 'tete_frente'],
      },
    };
    for (const [opId, exp] of Object.entries(expected)) {
      const profile = theatreProfileFor(opId)!;
      expect(profile.fundingAllowed).toEqual(exp.funding);
      expect(profile.commanders.map((c) => c.id)).toEqual(exp.commanders);
      expect(profile.historicalPlan).toEqual(exp.historicalPlan);
      expect(profile.baselineTurn).toBe(exp.baselineTurn);
      expect(profile.phases.map((p) => p.id)).toEqual(exp.phases);
      expect(profile.phases.map((p) => p.sceneId)).toEqual(exp.phases);
      expect(profile.phases.map((p) => profile.scenes[p.sceneId].kind)).toEqual(['lancamento', 'fase']);
      expect(planIsHistorical(profile, profile.historicalPlan)).toBe(true);
      expect(planIsHistorical(profile, { ...profile.historicalPlan, intel: 'reforcada' })).toBe(false);
    }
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
    const viriato = theatreProfileFor('op_norte')!;
    const grifo = theatreProfileFor('op_grifo')!;
    const marosca = theatreProfileFor('op_marosca')!;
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
      {
        profile: viriato,
        plan: { funding: 'requisicao', commander: 'oliveira', intel: 'minima' },
        ctx: low(viriato),
        grade: 'falha',
      },
      {
        profile: viriato,
        plan: { funding: 'colonos', commander: 'oliveira', intel: 'normal' },
        ctx: referenceCtx(viriato),
        grade: 'parcial',
      },
      {
        profile: viriato,
        plan: viriato.historicalPlan,
        ctx: referenceCtx(viriato),
        grade: 'historico',
      },
      {
        profile: viriato,
        plan: { funding: 'orcamento', commander: 'deslandes', intel: 'reforcada' },
        ctx: referenceCtx(viriato),
        grade: 'sucesso',
      },
      {
        profile: viriato,
        plan: { funding: 'orcamento', commander: 'macanita', intel: 'reforcada' },
        ctx: high(viriato),
        grade: 'excepcional',
      },
      {
        profile: grifo,
        plan: { funding: 'requisicao', commander: 'comando_ab2', intel: 'minima' },
        ctx: low(grifo),
        grade: 'falha',
      },
      {
        profile: grifo,
        plan: { funding: 'colonos', commander: 'comando_ab2', intel: 'normal' },
        ctx: referenceCtx(grifo),
        grade: 'parcial',
      },
      {
        profile: grifo,
        plan: grifo.historicalPlan,
        ctx: referenceCtx(grifo),
        grade: 'historico',
      },
      {
        profile: grifo,
        plan: { funding: 'orcamento', commander: 'tinoco', intel: 'reforcada' },
        ctx: referenceCtx(grifo),
        grade: 'sucesso',
      },
      {
        profile: grifo,
        plan: { funding: 'orcamento', commander: 'tinoco', intel: 'reforcada' },
        ctx: high(grifo),
        grade: 'excepcional',
      },
      {
        profile: marosca,
        plan: { funding: 'reservados', commander: 'comando_zot', intel: 'minima', cover: 'rotina' },
        ctx: low(marosca),
        grade: 'falha',
      },
      {
        profile: marosca,
        plan: { funding: 'reservados', commander: 'comando_zot', intel: 'minima', cover: 'rotina' },
        ctx: referenceCtx(marosca),
        grade: 'parcial',
      },
      {
        profile: marosca,
        plan: marosca.historicalPlan,
        ctx: referenceCtx(marosca),
        grade: 'historico',
      },
      {
        profile: marosca,
        plan: { funding: 'reservados', commander: 'videira', intel: 'reforcada', cover: 'sem_comunicado' },
        ctx: referenceCtx(marosca),
        grade: 'sucesso',
      },
      {
        profile: marosca,
        plan: { funding: 'reservados', commander: 'videira', intel: 'reforcada', cover: 'sem_comunicado' },
        ctx: high(marosca),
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
    // Marosca's exceptional also needs reinforced intel and a top commander with strong funding.
    const forcedCtx = (p: typeof marosca): OpContext => ({
      ...referenceCtx(p),
      controlo: 300,
      guerrilha: -100,
      apoio: 300,
      internacional: 300,
      fit: 3,
    });
    const normalIntel = scoreOperation(
      marosca,
      { funding: 'reservados', commander: 'videira', intel: 'normal', cover: 'sem_comunicado' },
      forcedCtx(marosca),
    );
    expect(normalIntel.score).toBeGreaterThan(82);
    expect(normalIntel.grade).toBe('sucesso');
    const weakCommand = scoreOperation(
      marosca,
      { funding: 'reservados', commander: 'comando_zot', intel: 'reforcada', cover: 'sem_comunicado' },
      forcedCtx(marosca),
    );
    expect(weakCommand.score).toBeGreaterThan(82);
    expect(weakCommand.grade).toBe('sucesso');
    const weakFunding = scoreOperation(
      marosca,
      { funding: 'orcamento', commander: 'videira', intel: 'reforcada', cover: 'sem_comunicado' },
      forcedCtx(marosca),
    );
    expect(weakFunding.score).toBeGreaterThan(82);
    expect(weakFunding.grade).toBe('sucesso');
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

  it('runs Viriato as a public two-phase operation without duplicating the legacy Angola war baseline', () => {
    const state = stateAt(1);
    const op = OPERATIONS.find((candidate) => candidate.id === 'op_norte')!;
    const viriatoOrders = { ...ordersFor(state, 'op_norte'), contingente: 10 };
    const baselineOrders = { ...ordersFor(state, null), contingente: 10 };
    expect(validateOrders(state, viriatoOrders)).toEqual([]);
    expect(operationCosts(viriatoOrders)).toBe(180);
    const base = resolveTurn(state, baselineOrders);
    const res = resolveTurn(state, viriatoOrders);
    const p = res.state.operationProgress.op_norte;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.exposed).toBe(false);
    expect(p.status).toBe('emCurso');
    expect(p.phaseIndex).toBe(1);
    expect(res.state.flags.viriatoFeita).toBe(true);
    expect(res.state.flags.viriatoProclamada).toBeUndefined();
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Operação Viriato');
    expect(res.report.warnings.some((w) => w.includes('entre 150 e 300 mil deslocados'))).toBe(true);
    expect(res.report.press.some((x) => x.line.includes('VIRIATO'))).toBe(true);
    expect(res.state.reservas).toBe(base.state.reservas - 180);
    expect(res.report.war.civisMortos).toBeGreaterThan(base.report.war.civisMortos);
    expect(res.report.war.guerrilhaMortos).toBeGreaterThan(base.report.war.guerrilhaMortos);
    expect(res.state.theatres.angola.controlo).toBeGreaterThan(base.state.theatres.angola.controlo);
    expect(theatreProfileFor('op_norte')!.outcomes.historico.effects).toEqual({ flags: { viriatoFeita: true } });
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_norte', sceneId: 'viriato_colunas', phaseIndex: 0 }]);
    expect(isValidGameState(res.state)).toBe(true);

    const theatre = afterReport(res.state);
    expect(theatre.phase).toBe('theatre');
    expect(isValidGameState(theatre)).toBe(true);
    const briefing2 = nextTheatreCue(theatre);
    expect(briefing2.phase).toBe('briefing');
    expect(briefing2.turn).toBe(2);

    const s2 = { ...briefing2, phase: 'warroom' as const };
    const duplicateOrders = ordersFor(s2, 'op_norte');
    expect(validateOrders(s2, duplicateOrders)).toContain('Operação Viriato — reocupação do Norte: Operação em curso.');
    expect(() => resolveTurn(s2, duplicateOrders)).toThrow('Operação em curso');
    const base2 = resolveTurn({ ...s2, operationProgress: {} }, ordersFor(s2, null)).state;
    const res2 = resolveTurn(s2, ordersFor(s2, null));
    expect(res2.state.flags.viriatoProclamada).toBe(true);
    expect(res2.state.operationProgress.op_norte.status).toBe('concluida');
    expect(res2.state.operationProgress.op_norte.phaseIndex).toBe(2);
    expect(res2.state.theatreQueue).toEqual([{ opId: 'op_norte', sceneId: 'viriato_proclamacao', phaseIndex: 1 }]);
    expect(res2.report.narrative.join(' ')).toContain('A proclamação e o balanço');
    expect(res2.state.meters).toEqual(base2.meters);
    expect(res2.state.theatres).toEqual(base2.theatres);
    expect(res2.state.reservas).toBe(base2.reservas);
    expect(operationBlockedReason(op, 2, 99, res2.state.flags, ordersFor(s2, null), res2.state.operationProgress)).toBe('Já foi lançada');
    expect(nextTheatreCue(afterReport(res2.state)).phase).toBe('briefing');
    expect(nextTheatreCue(afterReport(res2.state)).turn).toBe(3);
  });

  it('runs Grifo as a discreet two-phase operation with the historical ambush baseline and human-cost warning', () => {
    const state = stateAt(15);
    const base = resolveTurn(state, ordersFor(state, null)).state;
    const orders = ordersFor(state, 'op_grifo');
    expect(validateOrders(state, orders)).toEqual([]);
    expect(operationCosts(orders)).toBe(70);
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_grifo;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.exposed).toBe(false);
    expect(p.exposureRisk).toBe(0);
    expect(p.status).toBe('emCurso');
    expect(p.phaseIndex).toBe(1);
    expect(res.state.flags.grifoFeito).toBe(true);
    expect(res.state.theatres.guine.controlo).toBeCloseTo(base.theatres.guine.controlo + 0.625, 5);
    expect(res.state.theatres.guine.guerrilha).toBeCloseTo(
      base.theatres.guine.guerrilha - 0.9 - 0.6 * 0.012 - 0.05,
      4,
    );
    expect(res.report.press.some((x) => /Grifo/i.test(x.line))).toBe(false);
    const warnings = res.report.warnings.join(' ');
    expect(warnings).toContain('Tinoco de Faria');
    expect(warnings).toContain('sem crédito político');
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Operação Grifo');
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_grifo', sceneId: 'grifo_emboscada', phaseIndex: 0 }]);
    expect(isValidGameState(res.state)).toBe(true);

    const b16 = nextTheatreCue(afterReport(res.state));
    expect(b16.phase).toBe('briefing');
    expect(b16.turn).toBe(16);
    const s16 = { ...b16, phase: 'warroom' as const };
    const base16 = resolveTurn({ ...s16, operationProgress: {} }, ordersFor(s16, null)).state;
    const res16 = resolveTurn(s16, ordersFor(s16, null));
    expect(res16.state.operationProgress.op_grifo.status).toBe('concluida');
    expect(res16.state.operationProgress.op_grifo.phaseIndex).toBe(2);
    expect(res16.state.theatreQueue).toEqual([{ opId: 'op_grifo', sceneId: 'grifo_consequencias', phaseIndex: 1 }]);
    expect(res16.state.theatres).toEqual(base16.theatres);
    expect(res16.state.meters).toEqual(base16.meters);
    expect(nextTheatreCue(afterReport(res16.state)).phase).toBe('briefing');

    const grifo = theatreProfileFor('op_grifo')!;
    const forcing = (p: typeof grifo): OpContext => ({
      ...referenceCtx(p),
      controlo: 300,
      guerrilha: -100,
      apoio: 300,
      internacional: 300,
      fit: 3,
    });
    const minima = scoreOperation(grifo, { funding: 'orcamento', commander: 'tinoco', intel: 'minima' }, forcing(grifo));
    expect(minima.score).toBeGreaterThan(82);
    expect(minima.grade).toBe('sucesso');
    const requisicao = scoreOperation(grifo, { funding: 'requisicao', commander: 'tinoco', intel: 'reforcada' }, forcing(grifo));
    expect(requisicao.score).toBeGreaterThan(82);
    expect(requisicao.grade).toBe('sucesso');
  });

  it('runs Marosca with the delayed turn-28 leak, early critical exposure, alternate-clean grades and no public credit', () => {
    const marosca = theatreProfileFor('op_marosca')!;
    const state = stateAt(27);
    const baseline = resolveTurn(state, ordersFor(state, null)).state;
    const orders = ordersFor(state, 'op_marosca');
    expect(validateOrders(state, orders)).toEqual([]);
    expect(operationCosts(orders)).toBe(35);
    expect(operationSecretCosts(orders)).toBe(65);
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_marosca;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.exposed).toBe(false);
    expect(p.leakedAtTurn).toBeUndefined();
    expect(p.exposureRisk).toBe(74);
    expect(p.phaseIndex).toBe(1);
    expect(p.status).toBe('emCurso');
    expect(res.state.flags.maroscaFeita).toBe(true);
    expect(res.state.flags.maroscaSegredo).toBe(true);
    expect(res.state.flags.maroscaExposta).toBeUndefined();
    expect(res.state.flags.escandaloWiriyamu).toBeUndefined();
    expect(res.state.flags.bodeExpiatorio).toBeUndefined();
    expect(res.state.theatres.mocambique.controlo).toBeCloseTo(baseline.theatres.mocambique.controlo + 0.825, 5);
    expect(res.state.theatres.mocambique.apoio).toBeCloseTo(baseline.theatres.mocambique.apoio - 1.5, 5);
    expect(res.state.meters.internacional).toBeCloseTo(baseline.meters.internacional, 5);
    const narrative27 = res.report.narrative.join(' ');
    expect(narrative27).toContain('Comunicado oficial — Operação Marosca');
    expect(narrative27).toContain(marosca.coverStory!);
    expect(res.report.press.some((x) => /Marosca|Wiriyamu/i.test(x.line))).toBe(false);
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_marosca', sceneId: 'marosca_represalia', phaseIndex: 0 }]);
    expect(isValidGameState(res.state)).toBe(true);
    expect(getEnding('abril', res.state).seeds.join(' ')).toContain('Wiriyamu fica na memória');

    const briefing28 = nextTheatreCue(afterReport(res.state));
    expect(briefing28.phase).toBe('briefing');
    expect(briefing28.turn).toBe(28);
    const s28 = { ...briefing28, phase: 'warroom' as const };
    const skipLeak = {
      ...s28,
      operationProgress: {
        ...s28.operationProgress,
        op_marosca: { ...s28.operationProgress.op_marosca, status: 'concluida' as const, phaseIndex: 2 },
      },
    };
    const base28 = resolveTurn(skipLeak, ordersFor(skipLeak, null)).state;
    const res28 = resolveTurn(s28, ordersFor(s28, null));
    const p28 = res28.state.operationProgress.op_marosca;
    expect(p28.exposed).toBe(true);
    expect(p28.leakedAtTurn).toBe(28);
    expect(p28.status).toBe('concluida');
    expect(p28.phaseIndex).toBe(2);
    expect(p28.grade).toBe('historico');
    expect(res28.state.flags.maroscaExposta).toBe(true);
    expect(res28.state.flags.maroscaSegredo).toBe(false);
    expect(res28.state.flags.escandaloWiriyamu).toBe(true);
    expect(res28.state.flags.bodeExpiatorio).toBe(true);
    expect(res28.state.meters.internacional).toBeCloseTo(base28.meters.internacional - 1.2, 5);
    expect(res28.state.theatreQueue).toEqual([{ opId: 'op_marosca', sceneId: 'marosca_exposicao', phaseIndex: 1 }]);
    expect(res28.report.warnings.some((w) => w.includes('Tete em Dezembro de 1972'))).toBe(true);
    expect(res28.report.warnings.some((w) => w.includes('(Internacional −1,2)'))).toBe(true);
    const narrative28 = res28.report.narrative.join(' ');
    expect(narrative28).not.toContain('imprensa estrangeira fala de Conacri');
    expect(res28.report.narrative.filter((l) => l.includes('Marosca')).join(' ')).not.toContain('Conacri');
    expect(narrative28).toContain('A exposição e o inquérito');
    expect(isValidGameState(res28.state)).toBe(true);
    const theatre28 = afterReport(res28.state);
    expect(theatre28.phase).toBe('theatre');
    expect(isValidGameState(theatre28)).toBe(true);
    expect(
      isValidGameState({
        ...theatre28,
        theatreQueue: [{ opId: 'op_marosca', sceneId: 'marosca_exposicao', phaseIndex: 0 }],
      }),
    ).toBe(false);
    expect(
      isValidGameState({
        ...theatre28,
        theatreQueue: [{ opId: 'op_marosca', sceneId: 'marosca_represalia', phaseIndex: 1 }],
      }),
    ).toBe(false);
    expect(nextTheatreCue(theatre28).phase).toBe('briefing');
    expect(nextTheatreCue(theatre28).turn).toBe(29);

    const reenter = {
      ...res28.state,
      phase: 'warroom' as const,
      theatreQueue: [],
      operationProgress: {
        op_marosca: { ...res28.state.operationProgress.op_marosca, status: 'emCurso' as const },
      },
    };
    const rAgain = resolveTurn(reenter, ordersFor(reenter, null));
    const rNone = resolveTurn({ ...reenter, operationProgress: {} }, ordersFor(reenter, null));
    expect(rAgain.state.meters.internacional).toBeCloseTo(rNone.state.meters.internacional, 5);
    expect(rAgain.state.operationProgress.op_marosca.status).toBe('concluida');
    expect(rAgain.state.operationProgress.op_marosca.leakedAtTurn).toBe(28);
    expect(rAgain.state.theatreQueue).toHaveLength(0);
    expect(rAgain.state.flags.maroscaExposta).toBe(true);

    const weak: GameState = {
      ...stateAt(27),
      meters: { ...stateAt(27).meters, internacional: 5 },
      theatres: {
        ...stateAt(27).theatres,
        mocambique: { ...stateAt(27).theatres.mocambique, controlo: 20, guerrilha: 80, apoio: 10 },
      },
    };
    const failPlan: OperationPlan = { funding: 'reservados', commander: 'comando_zot', intel: 'minima', cover: 'rotina' };
    const fail = resolveTurn(weak, ordersFor(weak, 'op_marosca', failPlan));
    const pf = fail.state.operationProgress.op_marosca;
    expect(pf.grade).toBe('falha');
    expect(pf.exposed).toBe(true);
    expect(pf.leakedAtTurn).toBe(27);
    expect(pf.phaseIndex).toBe(2);
    expect(pf.status).toBe('concluida');
    expect(fail.state.flags.maroscaFalhou).toBe(true);
    expect(fail.state.flags.maroscaExposta).toBe(true);
    expect(fail.state.flags.maroscaSegredo).toBe(false);
    expect(fail.state.theatreQueue).toEqual([
      { opId: 'op_marosca', sceneId: 'marosca_represalia', phaseIndex: 0 },
      { opId: 'op_marosca', sceneId: 'marosca_exposicao', phaseIndex: 1 },
    ]);
    expect(fail.report.narrative.join(' ')).not.toContain('Conacri');
    expect(fail.report.press.some((x) => /Marosca|Wiriyamu/i.test(x.line))).toBe(false);
    expect(isValidGameState(fail.state)).toBe(true);
    let failNext = afterReport(fail.state);
    expect(failNext.phase).toBe('theatre');
    failNext = nextTheatreCue(failNext);
    expect(failNext.phase).toBe('theatre');
    failNext = nextTheatreCue(failNext);
    expect(failNext.phase).toBe('briefing');
    expect(failNext.turn).toBe(28);
    const failS28 = { ...failNext, phase: 'warroom' as const };
    const failBase = { ...failS28, operationProgress: {} };
    const fail28 = resolveTurn(failS28, ordersFor(failS28, null));
    const failBase28 = resolveTurn(failBase, ordersFor(failBase, null));
    expect(fail28.state.operationProgress.op_marosca.exposed).toBe(true);
    expect(fail28.state.operationProgress.op_marosca.leakedAtTurn).toBe(27);
    expect(fail28.state.theatreQueue).toHaveLength(0);
    expect(fail28.state.meters.internacional).toBeCloseTo(failBase28.state.meters.internacional, 5);

    for (const plan of [
      { ...marosca.historicalPlan, funding: 'orcamento' as const },
      { ...marosca.historicalPlan, intel: 'minima' as const },
      { ...marosca.historicalPlan, cover: 'rotina' },
    ]) {
      const risk = exposureRiskFor(marosca, plan);
      expect(isExposureBand(risk)).toBe('critico');
      const early = resolveTurn(state, ordersFor(state, 'op_marosca', plan));
      const pe = early.state.operationProgress.op_marosca;
      expect(pe.grade).toBe('historico');
      expect(pe.exposed).toBe(true);
      expect(pe.leakedAtTurn).toBe(27);
      expect(early.state.flags.maroscaExposta).toBe(true);
      expect(early.state.theatreQueue).toHaveLength(2);
      expect(early.state.theatreQueue[1]).toEqual({ opId: 'op_marosca', sceneId: 'marosca_exposicao', phaseIndex: 1 });
    }
    const negacaoPlan: OperationPlan = { ...marosca.historicalPlan, cover: 'negacao' };
    expect(exposureRiskFor(marosca, negacaoPlan)).toBe(66);
    expect(isExposureBand(66)).toBe('elevado');
    expect(initialExposureFor(marosca, negacaoPlan, 'historico', 66, 0.001)).toBe(false);
    expect(initialExposureFor(marosca, negacaoPlan, 'parcial', 74, 0.001)).toBe(false);
    expect(initialExposureFor(marosca, negacaoPlan, 'parcial', 75, 0.001)).toBe(true);
    const negacao = resolveTurn(state, ordersFor(state, 'op_marosca', negacaoPlan));
    expect(negacao.state.operationProgress.op_marosca.grade).toBe('historico');
    expect(negacao.state.operationProgress.op_marosca.exposed).toBe(false);
    expect(negacao.state.operationProgress.op_marosca.leakedAtTurn).toBeUndefined();
    expect(negacao.state.theatreQueue).toEqual([{ opId: 'op_marosca', sceneId: 'marosca_represalia', phaseIndex: 0 }]);

    const cleanPlan: OperationPlan = { funding: 'reservados', commander: 'videira', intel: 'reforcada', cover: 'sem_comunicado' };
    const clean = resolveTurn(state, ordersFor(state, 'op_marosca', cleanPlan));
    const pc = clean.state.operationProgress.op_marosca;
    expect(pc.grade).toBe('sucesso');
    expect(pc.alternateHistory).toBe(true);
    expect(pc.exposed).toBe(false);
    expect(pc.leakedAtTurn).toBeUndefined();
    expect(pc.phaseIndex).toBe(2);
    expect(pc.status).toBe('concluida');
    expect(clean.state.flags.maroscaFeita).toBe(true);
    expect(clean.state.flags.maroscaLimpa).toBe(true);
    expect(clean.state.flags.maroscaExposta).toBeUndefined();
    expect(clean.state.flags.escandaloWiriyamu).toBeUndefined();
    expect(clean.state.theatreQueue).toEqual([{ opId: 'op_marosca', sceneId: 'marosca_represalia', phaseIndex: 0 }]);
    expect(clean.report.press.some((x) => /Marosca|Wiriyamu/i.test(x.line))).toBe(false);
    expect(clean.state.meters.internacional).toBeCloseTo(baseline.meters.internacional, 5);
    expect(getEnding('abril', clean.state).seeds.join(' ')).not.toContain('Wiriyamu fica na memória');
    expect(isValidGameState(clean.state)).toBe(true);
    const clean28Brief = nextTheatreCue(afterReport(clean.state));
    expect(clean28Brief.phase).toBe('briefing');
    expect(clean28Brief.turn).toBe(28);
    const cleanS28 = { ...clean28Brief, phase: 'warroom' as const };
    const cleanBase28 = resolveTurn({ ...cleanS28, operationProgress: {} }, ordersFor(cleanS28, null)).state;
    const clean28 = resolveTurn(cleanS28, ordersFor(cleanS28, null));
    expect(clean28.state.theatreQueue).toHaveLength(0);
    expect(clean28.state.flags.maroscaExposta).toBeUndefined();
    expect(clean28.state.meters.internacional).toBeCloseTo(cleanBase28.meters.internacional, 5);

    const highState: GameState = {
      ...stateAt(27),
      meters: { ...stateAt(27).meters, internacional: 100 },
      theatres: {
        ...stateAt(27).theatres,
        mocambique: { ...stateAt(27).theatres.mocambique, controlo: 98, guerrilha: 4, apoio: 100 },
      },
    };
    const highOrders = ordersFor(highState, 'op_marosca', cleanPlan);
    highOrders.ramos = { exercito: 0, forcaAerea: 0, fuzileiros: 100 };
    highOrders.doutrina = { mobilidade: 100, ocupacao: 0, psicossocial: 0 };
    expect(validateOrders(highState, highOrders)).toEqual([]);
    const exc = resolveTurn(highState, highOrders);
    const pexc = exc.state.operationProgress.op_marosca;
    expect(pexc.grade).toBe('excepcional');
    expect(pexc.alternateHistory).toBe(true);
    expect(pexc.exposed).toBe(false);
    expect(pexc.status).toBe('concluida');
    expect(pexc.phaseIndex).toBe(2);
    expect(exc.state.flags.maroscaLimpa).toBe(true);
    expect(exc.state.flags.maroscaExcepcional).toBe(true);
    expect(exc.state.flags.maroscaExposta).toBeUndefined();
    expect(exc.state.theatreQueue).toHaveLength(1);
    expect(exc.state.theatreQueue[0].sceneId).toBe('marosca_represalia');
    expect(exc.report.narrative.join(' ')).not.toContain('História alternativa]');
    expect(getEnding('abril', exc.state).seeds.join(' ')).not.toContain('Wiriyamu fica na memória');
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

  it('picks grade-aware Mar Verde scene blocks coherently for every grade and exposure', () => {
    const marVerde = theatreProfileFor('op_mar_verde')!;
    const launch = marVerde.scenes.marverde_assalto;
    const eco = marVerde.scenes.marverde_eco;
    const hiddenBanned = /expost|condena|Resolução 290|\bOUA\b|\bONU\b/i;
    for (const grade of OP_GRADES) {
      const launchExposed = sceneBlocksFor(marVerde, launch, true, grade);
      const ecoExposed = sceneBlocksFor(marVerde, eco, true, grade);
      expect(launchExposed, `launch ${grade}`).toBe(launch.blocksByGrade![grade]);
      expect(ecoExposed, `eco ${grade}`).toBe(eco.blocksByGrade![grade]);
      const launchText = launchExposed.map((b) => b.text).join(' ');
      const ecoText = ecoExposed.map((b) => b.text).join(' ');
      if (grade === 'falha') {
        for (const text of [launchText, ecoText]) {
          expect(text).not.toMatch(/26 prisioneiros libertados|vinte e seis prisioneiros libertados|prisioneiros são libertados/i);
        }
        expect(launchText).toMatch(/retira-se sem os prisioneiros/i);
        expect(ecoText).toMatch(/Resolução 290/i);
      }
      if (grade === 'excepcional') {
        expect(launchText).toMatch(/derrubad|derruba|deposto/i);
        expect(ecoText).toMatch(/queda de Sékou Touré|junta/i);
        for (const text of [launchText, ecoText]) {
          expect(text).not.toMatch(/sobreviveu|sobrevive|regime de Sékou Touré|não está onde os atacantes o procuram/i);
        }
      }
      if (grade === 'historico') {
        expect(launchText).toMatch(/Sékou Touré não está onde os atacantes o procuram/i);
        expect(ecoText).toMatch(/Resolução 290/i);
        expect(ecoText).toMatch(/OUA/);
      }
      const launchHidden = sceneBlocksFor(marVerde, launch, false, grade);
      const ecoHidden = sceneBlocksFor(marVerde, eco, false, grade);
      if (grade !== 'historico') {
        const launchHiddenText = launchHidden.map((b) => b.text).join(' ');
        expect(launchHiddenText, `hidden launch ${grade}`).not.toMatch(hiddenBanned);
      }
      const ecoHiddenText = ecoHidden.map((b) => b.text).join(' ');
      expect(ecoHiddenText, `hidden eco ${grade}`).not.toMatch(hiddenBanned);
      if (grade === 'excepcional') {
        expect(ecoHiddenText).toMatch(/queda de Sékou Touré|junta/i);
        expect(ecoHiddenText).not.toMatch(/regime de Sékou Touré|sobreviveu|base do PAIGC fica abalada/i);
      }
    }
    const hiddenSuccess = sceneBlocksFor(marVerde, eco, false, 'sucesso').map((b) => b.text).join(' ');
    expect(hiddenSuccess).not.toMatch(hiddenBanned);
    expect(hiddenSuccess).toMatch(/negação/i);
    expect(sceneBlocksFor(marVerde, launch, true)).toBe(launch.blocks);
    expect(sceneBlocksFor(marVerde, eco, true)).toBe(eco.blocks);
    expect(sceneBlocksFor(marVerde, eco, false)).toBe(eco.hiddenBlocks);
  });

  it('does not apply a hidden international penalty to Mar Verde parcial or sucesso outcomes', () => {
    const marVerde = theatreProfileFor('op_mar_verde')!;
    expect(marVerde.outcomes.parcial.effects?.meters?.internacional).toBeUndefined();
    expect(marVerde.outcomes.sucesso.effects?.meters?.internacional).toBeUndefined();
    const plan: OperationPlan = { funding: 'reservados', commander: 'calvao', intel: 'reforcada', cover: 'negacao' };
    const risk = exposureRiskFor(marVerde, plan);
    const seed = seedWithRoll('op_mar_verde', plan, (roll) => roll * 100 >= risk);
    const state = { ...stateAt(25), rngSeed: seed };
    const res = resolveTurn(state, ordersFor(state, 'op_mar_verde', plan));
    const p = res.state.operationProgress.op_mar_verde;
    expect(p.grade).toBe('sucesso');
    expect(p.exposed).toBe(false);
    const baseline = resolveTurn(state, ordersFor(state, null));
    expect(res.state.meters.internacional).toBeCloseTo(baseline.state.meters.internacional, 5);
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

  it('keeps all five grades reachable for the remaining seven operations and enforces public/discreet gates', () => {
    const low = (p: (typeof THEATRE_PROFILES)[string]): OpContext => ({
      ...referenceCtx(p),
      controlo: 20,
      guerrilha: 80,
      apoio: 10,
      internacional: 5,
      fit: 0.5,
    });
    const high = (p: (typeof THEATRE_PROFILES)[string]): OpContext => ({
      ...referenceCtx(p),
      controlo: 98,
      guerrilha: 4,
      apoio: 100,
      internacional: 100,
      fit: 1.2,
    });
    const forced = (p: (typeof THEATRE_PROFILES)[string]): OpContext => ({
      ...referenceCtx(p),
      controlo: 300,
      guerrilha: -100,
      apoio: 300,
      internacional: 300,
      fit: 3,
    });
    const cases: { id: string; plan: OperationPlan; ctx: (p: (typeof THEATRE_PROFILES)[string]) => OpContext; grade: string }[] = [
      { id: 'op_sanzalas', plan: { funding: 'requisicao', commander: 'forca_aerea', intel: 'minima' }, ctx: low, grade: 'falha' },
      { id: 'op_sanzalas', plan: { funding: 'colonos', commander: 'administracao_norte', intel: 'normal' }, ctx: referenceCtx, grade: 'parcial' },
      { id: 'op_sanzalas', plan: { funding: 'orcamento', commander: 'comando_psicologica', intel: 'normal' }, ctx: referenceCtx, grade: 'historico' },
      { id: 'op_sanzalas', plan: { funding: 'orcamento', commander: 'comando_psicologica', intel: 'reforcada' }, ctx: referenceCtx, grade: 'sucesso' },
      { id: 'op_sanzalas', plan: { funding: 'orcamento', commander: 'comando_psicologica', intel: 'reforcada' }, ctx: high, grade: 'excepcional' },
      { id: 'op_comandos', plan: { funding: 'requisicao', commander: 'forca_aerea', intel: 'minima' }, ctx: low, grade: 'falha' },
      { id: 'op_comandos', plan: { funding: 'reservados', commander: 'forca_aerea', intel: 'minima' }, ctx: referenceCtx, grade: 'parcial' },
      { id: 'op_comandos', plan: { funding: 'orcamento', commander: 'dfe1', intel: 'normal' }, ctx: referenceCtx, grade: 'historico' },
      { id: 'op_comandos', plan: { funding: 'orcamento', commander: 'dfe1', intel: 'reforcada' }, ctx: referenceCtx, grade: 'sucesso' },
      { id: 'op_comandos', plan: { funding: 'orcamento', commander: 'dfe1', intel: 'reforcada' }, ctx: high, grade: 'excepcional' },
      { id: 'op_fronteira', plan: { funding: 'requisicao', commander: 'forca_aerea', intel: 'minima' }, ctx: low, grade: 'falha' },
      { id: 'op_fronteira', plan: { funding: 'colonos', commander: 'batalhoes_fronteira', intel: 'normal' }, ctx: referenceCtx, grade: 'parcial' },
      { id: 'op_fronteira', plan: { funding: 'orcamento', commander: 'comando_fronteira', intel: 'normal' }, ctx: referenceCtx, grade: 'historico' },
      { id: 'op_fronteira', plan: { funding: 'orcamento', commander: 'comando_fronteira', intel: 'reforcada' }, ctx: referenceCtx, grade: 'sucesso' },
      { id: 'op_fronteira', plan: { funding: 'orcamento', commander: 'comando_fronteira', intel: 'reforcada' }, ctx: high, grade: 'excepcional' },
      { id: 'op_aldeamentos', plan: { funding: 'requisicao', commander: 'milicias_locais', intel: 'minima' }, ctx: low, grade: 'falha' },
      { id: 'op_aldeamentos', plan: { funding: 'colonos', commander: 'administracao_civil', intel: 'normal' }, ctx: referenceCtx, grade: 'parcial' },
      { id: 'op_aldeamentos', plan: { funding: 'orcamento', commander: 'regiao_militar', intel: 'normal' }, ctx: referenceCtx, grade: 'historico' },
      { id: 'op_aldeamentos', plan: { funding: 'orcamento', commander: 'regiao_militar', intel: 'reforcada' }, ctx: referenceCtx, grade: 'sucesso' },
      { id: 'op_aldeamentos', plan: { funding: 'orcamento', commander: 'regiao_militar', intel: 'reforcada' }, ctx: high, grade: 'excepcional' },
      { id: 'op_guine_patrulhas', plan: { funding: 'requisicao', commander: 'comando_terrestre', intel: 'minima' }, ctx: low, grade: 'falha' },
      { id: 'op_guine_patrulhas', plan: { funding: 'colonos', commander: 'dfe2', intel: 'normal' }, ctx: referenceCtx, grade: 'parcial' },
      { id: 'op_guine_patrulhas', plan: { funding: 'orcamento', commander: 'esquadrilha', intel: 'normal' }, ctx: referenceCtx, grade: 'historico' },
      { id: 'op_guine_patrulhas', plan: { funding: 'orcamento', commander: 'esquadrilha', intel: 'reforcada' }, ctx: referenceCtx, grade: 'sucesso' },
      { id: 'op_guine_patrulhas', plan: { funding: 'orcamento', commander: 'esquadrilha', intel: 'reforcada' }, ctx: high, grade: 'excepcional' },
      { id: 'op_africanizacao', plan: { funding: 'requisicao', commander: 'auxiliares', intel: 'minima' }, ctx: low, grade: 'falha' },
      { id: 'op_africanizacao', plan: { funding: 'colonos', commander: 'instrucao', intel: 'normal' }, ctx: referenceCtx, grade: 'parcial' },
      { id: 'op_africanizacao', plan: { funding: 'orcamento', commander: 'recrutamento', intel: 'normal' }, ctx: referenceCtx, grade: 'historico' },
      { id: 'op_africanizacao', plan: { funding: 'orcamento', commander: 'recrutamento', intel: 'reforcada' }, ctx: referenceCtx, grade: 'sucesso' },
      { id: 'op_africanizacao', plan: { funding: 'orcamento', commander: 'recrutamento', intel: 'reforcada' }, ctx: high, grade: 'excepcional' },
      { id: 'op_tete', plan: { funding: 'requisicao', commander: 'forca_aerea', intel: 'minima' }, ctx: low, grade: 'falha' },
      { id: 'op_tete', plan: { funding: 'colonos', commander: 'engenheiros', intel: 'normal' }, ctx: referenceCtx, grade: 'parcial' },
      { id: 'op_tete', plan: { funding: 'orcamento', commander: 'sector_f', intel: 'normal' }, ctx: referenceCtx, grade: 'historico' },
      { id: 'op_tete', plan: { funding: 'orcamento', commander: 'sector_f', intel: 'reforcada' }, ctx: referenceCtx, grade: 'sucesso' },
      { id: 'op_tete', plan: { funding: 'orcamento', commander: 'sector_f', intel: 'reforcada' }, ctx: high, grade: 'excepcional' },
    ];
    for (const c of cases) {
      const profile = theatreProfileFor(c.id)!;
      const res = scoreOperation(profile, c.plan, c.ctx(profile));
      expect(res.grade, `${c.id} ${JSON.stringify(c.plan)} score=${res.score}`).toBe(c.grade);
    }
    for (const id of ['op_sanzalas', 'op_fronteira', 'op_aldeamentos', 'op_guine_patrulhas', 'op_africanizacao', 'op_tete']) {
      const profile = theatreProfileFor(id)!;
      const minima = scoreOperation(profile, { funding: 'orcamento', commander: profile.historicalPlan.commander, intel: 'minima' }, forced(profile));
      expect(minima.score).toBeGreaterThan(82);
      expect(minima.grade, `${id} minima gate`).toBe('sucesso');
      const requisicao = scoreOperation(profile, { funding: 'requisicao', commander: profile.historicalPlan.commander, intel: 'reforcada' }, forced(profile));
      expect(requisicao.score).toBeGreaterThan(82);
      expect(requisicao.grade, `${id} requisicao gate`).toBe('sucesso');
      if (profile.fundingAllowed.includes('colonos')) {
        const paid = scoreOperation(profile, profile.historicalPlan, referenceCtx(profile));
        const colonos = scoreOperation(profile, { ...profile.historicalPlan, funding: 'colonos' }, referenceCtx(profile));
        expect(paid.score - colonos.score, `${id} colonos trade-off`).toBeCloseTo(14, 1);
      }
    }
    const comandos = theatreProfileFor('op_comandos')!;
    expect(comandos.fundingAllowed).not.toContain('colonos');
    expect(validateOperationPlan(comandos, { ...comandos.historicalPlan, funding: 'colonos' }, { secretFunds: 400, internacional: 60, opCost: 170 })).toContain('Fonte de recursos');
    expect(planTreasuryCost(170, comandos, { funding: 'reservados', commander: 'dfe1', intel: 'normal' })).toBe(59);
    expect(planSecretCost(170, comandos, { funding: 'reservados', commander: 'dfe1', intel: 'normal' })).toBe(111);
    expect(validateOperationPlan(comandos, { funding: 'reservados', commander: 'dfe1', intel: 'normal' }, { secretFunds: 110, internacional: 60, opCost: 170 })).toContain('Fundos reservados insuficientes');
    expect(validateOperationPlan(comandos, { funding: 'reservados', commander: 'dfe1', intel: 'normal' }, { secretFunds: 111, internacional: 60, opCost: 170 })).toBeNull();
    const tete = theatreProfileFor('op_tete')!;
    expect(validateOperationPlan(tete, { funding: 'estrangeiro', commander: 'sector_f', intel: 'normal' }, { secretFunds: 400, internacional: 34, opCost: 190 })).toContain('Internacional');
    expect(validateOperationPlan(tete, { funding: 'estrangeiro', commander: 'sector_f', intel: 'normal' }, { secretFunds: 400, internacional: 35, opCost: 190 })).toBeNull();
    expect(planTreasuryCost(190, tete, { funding: 'estrangeiro', commander: 'sector_f', intel: 'normal' })).toBe(76);
    expect(planSecretCost(190, tete, { funding: 'estrangeiro', commander: 'sector_f', intel: 'normal' })).toBe(0);
    expect(planTreasuryCost(190, tete, { funding: 'colonos', commander: 'sector_f', intel: 'normal' })).toBe(0);
    expect(planTreasuryCost(190, tete, { funding: 'requisicao', commander: 'sector_f', intel: 'normal' })).toBe(0);
    const teteEstrangeiro = scoreOperation(tete, { funding: 'estrangeiro', commander: 'sector_f', intel: 'normal' }, referenceCtx(tete));
    expect(teteEstrangeiro.score).toBe(62);
    expect(teteEstrangeiro.grade).toBe('historico');
    const teteEstrangeiroReforcada = scoreOperation(tete, { funding: 'estrangeiro', commander: 'sector_f', intel: 'reforcada' }, referenceCtx(tete));
    expect(teteEstrangeiroReforcada.score).toBe(86);
    expect(teteEstrangeiroReforcada.grade).toBe('excepcional');
  });

  it('keeps historical scores inside the card windows and documents the Africanização window drift', () => {
    const scoresFor = (id: string, turns: number[]) => {
      const profile = theatreProfileFor(id)!;
      return turns.map((turn) => {
        const res = scoreOperation(profile, profile.historicalPlan, { ...referenceCtx(profile), turn });
        return { score: res.score, grade: res.grade };
      });
    };
    const historicoAt = (scores: number[]) => scores.map((score) => ({ score, grade: 'historico' }));
    expect(scoresFor('op_sanzalas', [1, 2, 3, 4])).toEqual(historicoAt([46, 50, 46, 42]));
    expect(scoresFor('op_comandos', [2, 3, 4, 5])).toEqual(historicoAt([46, 50, 46, 42]));
    expect(scoresFor('op_fronteira', [3, 4, 5])).toEqual(historicoAt([50, 46, 42]));
    expect(scoresFor('op_aldeamentos', [5, 6, 7, 8])).toEqual(historicoAt([46, 50, 46, 42]));
    expect(scoresFor('op_guine_patrulhas', [6, 7, 8])).toEqual(historicoAt([46, 50, 46]));
    expect(scoresFor('op_tete', [20, 21, 22, 23])).toEqual(historicoAt([46, 50, 46, 42]));
    const africanizacao = scoresFor('op_africanizacao', [15, 16, 17, 18, 19, 20, 21, 22, 23]);
    expect(africanizacao.slice(0, 4)).toEqual(historicoAt([46, 50, 46, 42]));
    expect(africanizacao.slice(4)).toEqual([
      { score: 38, grade: 'parcial' },
      { score: 34, grade: 'parcial' },
      { score: 30, grade: 'parcial' },
      { score: 26, grade: 'parcial' },
      { score: 22, grade: 'falha' },
    ]);
  });

  it('runs Sanzalas as a public two-phase operation with historical baseline and no legacy psico flags', () => {
    const profile = theatreProfileFor('op_sanzalas')!;
    const state = stateAt(2);
    const doutrina = { mobilidade: 30, ocupacao: 30, psicossocial: 40 };
    const orders = { ...ordersFor(state, 'op_sanzalas'), contingente: 5, doutrina };
    const baseOrders = { ...ordersFor(state, null), contingente: 5, doutrina };
    expect(validateOrders(state, orders)).toEqual([]);
    expect(operationCosts(orders)).toBe(110);
    const base = resolveTurn(state, baseOrders);
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_sanzalas;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.status).toBe('emCurso');
    expect(p.phaseIndex).toBe(1);
    expect(res.state.flags.sanzalasFeita).toBe(true);
    expect(res.state.flags.psicoSanzalas).toBeUndefined();
    expect(res.state.flags.psicoAtivaAte).toBeUndefined();
    expect(res.state.theatres.angola.controlo).toBeGreaterThan(base.state.theatres.angola.controlo);
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Campanha de acção psicológica nas sanzalas');
    expect(res.report.narrative.join(' ')).toContain('Sanzalas: conquistar e adesão');
    expect(res.report.press.some((x) => x.line.includes('ACÇÃO PSICOLÓGICA NO NORTE'))).toBe(true);
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_sanzalas', sceneId: 'sanzalas_equipas', phaseIndex: 0 }]);
    expect(profile.outcomes.historico.effects).toEqual({ angola: { controlo: 0.2 }, flags: { sanzalasFeita: true } });
    expect(phaseOutcomeEffects(profile.phases[1], 'historico')).toEqual({ angola: { apoio: 0.8, guerrilha: -0.8 } });
    expect(isValidGameState(res.state)).toBe(true);

    const b3 = nextTheatreCue(afterReport(res.state));
    expect(b3.phase).toBe('briefing');
    expect(b3.turn).toBe(3);
    const s3 = { ...b3, phase: 'warroom' as const };
    const res3 = resolveTurn(s3, ordersFor(s3, null));
    expect(res3.state.operationProgress.op_sanzalas.status).toBe('concluida');
    expect(res3.state.operationProgress.op_sanzalas.phaseIndex).toBe(2);
    expect(res3.state.theatreQueue).toEqual([{ opId: 'op_sanzalas', sceneId: 'sanzalas_escolas', phaseIndex: 1 }]);
    expect(res3.report.narrative.join(' ')).toContain('Escolas e cartão-abstracção');
    expect(res3.state.flags.sanzalasFeita).toBe(true);
    expect(isValidGameState(res3.state)).toBe(true);
    const b4 = nextTheatreCue(afterReport(res3.state));
    expect(b4.phase).toBe('briefing');
    expect(b4.turn).toBe(4);
    const s4 = { ...b4, phase: 'warroom' as const };
    const res4 = resolveTurn(s4, ordersFor(s4, null));
    expect(res4.state.theatreQueue.some((c) => c.opId === 'op_sanzalas')).toBe(false);
  });

  it('runs Comandos as a discreet two-phase operation with withheld public credit and no cover', () => {
    const profile = theatreProfileFor('op_comandos')!;
    const state = stateAt(3);
    const orders = { ...ordersFor(state, 'op_comandos'), contingente: 15, ramos: { exercito: 40, forcaAerea: 20, fuzileiros: 40 } };
    expect(validateOrders(state, orders)).toEqual([]);
    expect(operationCosts(orders)).toBe(170);
    expect(profile.exposure).toBeUndefined();
    expect(profile.coverStory).toBeUndefined();
    expect(validateOperationPlan(profile, profile.historicalPlan, { secretFunds: 0, internacional: 0, opCost: 170 })).toBeNull();
    expect(exposureRiskFor(profile, profile.historicalPlan)).toBe(0);
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_comandos;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.exposed).toBe(false);
    expect(p.exposureRisk).toBe(0);
    expect(p.status).toBe('emCurso');
    expect(p.phaseIndex).toBe(1);
    expect(res.state.flags.comandosFeito).toBe(true);
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Golpe de mão dos Fuzileiros contra bases da UPA');
    expect(res.report.press.some((x) => /FUZILEIROS|GOLPE DE MÃO/i.test(x.line))).toBe(false);
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_comandos', sceneId: 'comandos_assalto', phaseIndex: 0 }]);
    expect(profile.outcomes.historico.effects).toEqual({
      angola: { controlo: 0.6, guerrilha: -1.6, apoio: -0.2 },
      meters: { exercito: 0.3 },
      flags: { comandosFeito: true },
    });
    expect(phaseOutcomeEffects(profile.phases[1], 'historico')).toEqual({ angola: { controlo: 0.3, guerrilha: -0.8 } });
    expect(isValidGameState(res.state)).toBe(true);

    const b4 = nextTheatreCue(afterReport(res.state));
    expect(b4.phase).toBe('briefing');
    expect(b4.turn).toBe(4);
    const s4 = { ...b4, phase: 'warroom' as const };
    const res4 = resolveTurn(s4, ordersFor(s4, null));
    expect(res4.state.operationProgress.op_comandos.status).toBe('concluida');
    expect(res4.state.operationProgress.op_comandos.phaseIndex).toBe(2);
    expect(res4.state.theatreQueue).toEqual([{ opId: 'op_comandos', sceneId: 'comandos_batida', phaseIndex: 1 }]);
    expect(res4.report.narrative.join(' ')).toContain('Batida e emboscadas nas vias de fuga');
    expect(res4.report.press.some((x) => /FUZILEIROS|GOLPE DE MÃO/i.test(x.line))).toBe(false);
  });

  it('runs Fronteira with the once-only gate on all five outcomes and no legacy interdiction flags', () => {
    const profile = theatreProfileFor('op_fronteira')!;
    const op = OPERATIONS.find((o) => o.id === 'op_fronteira')!;
    for (const grade of OP_GRADES) {
      expect(profile.outcomes[grade].effects?.flags?.opFronteiraFeita, `fronteira ${grade} flag`).toBe(true);
    }
    const state = stateAt(3);
    const orders = { ...ordersFor(state, 'op_fronteira'), contingente: 15 };
    expect(validateOrders(state, orders)).toEqual([]);
    const base = resolveTurn(state, { ...ordersFor(state, null), contingente: 15 });
    const res = resolveTurn(state, orders);
    expect(res.state.operationProgress.op_fronteira.grade).toBe('historico');
    expect(res.state.operationProgress.op_fronteira.alternateHistory).toBe(false);
    expect(res.state.flags.opFronteiraFeita).toBe(true);
    expect(res.state.flags.fronteiraInterditada).toBeUndefined();
    expect(res.state.flags.fronteiraAtivaAte).toBeUndefined();
    expect(res.state.theatres.angola.controlo).toBeGreaterThan(base.state.theatres.angola.controlo);
    expect(operationBlockedReason(op, 4, 99, res.state.flags, ordersFor(state, null), res.state.operationProgress)).toBe('Operação em curso');
    expect(operationBlockedReason(op, 4, 99, res.state.flags, ordersFor(state, null), {})).toBe('Já foi lançada');
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_fronteira', sceneId: 'fronteira_postos', phaseIndex: 0 }]);
    expect(res.report.warnings.join(' ')).toContain('barragem');
    expect(profile.outcomes.historico.effects).toEqual({
      angola: { controlo: 0.3, guerrilha: -0.3, apoio: -0.3 },
      meters: { opiniao: -0.2 },
      flags: { opFronteiraFeita: true },
    });
    expect(phaseOutcomeEffects(profile.phases[1], 'historico')).toEqual({ angola: { controlo: 0.3, guerrilha: -0.6 } });
    expect(isValidGameState(res.state)).toBe(true);

    const b4 = nextTheatreCue(afterReport(res.state));
    expect(b4.phase).toBe('briefing');
    expect(b4.turn).toBe(4);
    const s4 = { ...b4, phase: 'warroom' as const };
    const res4 = resolveTurn(s4, ordersFor(s4, null));
    expect(res4.state.operationProgress.op_fronteira.status).toBe('concluida');
    expect(operationBlockedReason(op, 4, 99, res4.state.flags, ordersFor(s4, null), res4.state.operationProgress)).toBe('Já foi lançada');
    expect(res4.state.theatreQueue).toEqual([{ opId: 'op_fronteira', sceneId: 'fronteira_interdicao', phaseIndex: 1 }]);
    expect(res4.report.narrative.join(' ')).toContain('Interdição e contra-infiltração');

    const weakBase = stateAt(3);
    const weak: GameState = {
      ...weakBase,
      meters: { ...weakBase.meters, internacional: 5 },
      theatres: {
        ...weakBase.theatres,
        angola: { ...weakBase.theatres.angola, controlo: 20, guerrilha: 80, apoio: 10 },
      },
    };
    const failOrders = {
      ...ordersFor(weak, 'op_fronteira', { funding: 'requisicao', commander: 'forca_aerea', intel: 'minima' }),
      contingente: 15,
    };
    expect(validateOrders(weak, failOrders)).toEqual([]);
    const failRes = resolveTurn(weak, failOrders);
    expect(failRes.state.operationProgress.op_fronteira.grade).toBe('falha');
    expect(failRes.state.flags.opFronteiraFeita).toBe(true);
    expect(operationBlockedReason(op, 4, 99, failRes.state.flags, ordersFor(weak, null), failRes.state.operationProgress)).toBe('Operação em curso');
    expect(operationBlockedReason(op, 4, 99, failRes.state.flags, ordersFor(weak, null), {})).toBe('Já foi lançada');
  });

  it('runs Aldeamentos with coercion cost, aldeamentos flag on every outcome and phase-one harvests', () => {
    const profile = theatreProfileFor('op_aldeamentos')!;
    for (const grade of OP_GRADES) {
      expect(profile.outcomes[grade].effects?.flags?.aldeamentos, `aldeamentos ${grade} flag`).toBe(true);
    }
    const state = stateAt(6);
    const doutrina = { mobilidade: 30, ocupacao: 50, psicossocial: 20 };
    const orders = { ...ordersFor(state, 'op_aldeamentos'), contingente: 15, doutrina };
    expect(validateOrders(state, orders)).toEqual([]);
    const base = resolveTurn(state, { ...ordersFor(state, null), contingente: 15, doutrina });
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_aldeamentos;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.status).toBe('emCurso');
    expect(res.state.flags.aldeamentos).toBe(true);
    expect(res.state.theatres.angola.apoio).toBeLessThan(base.state.theatres.angola.apoio);
    expect(res.state.theatres.angola.controlo).toBeGreaterThan(base.state.theatres.angola.controlo);
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Aldeamentos e campos de cultivo no Norte');
    expect(res.report.press.some((x) => x.line.includes('ALDEAMENTOS NO NORTE'))).toBe(true);
    expect(res.report.warnings.join(' ')).toContain('Aldeamentos no Norte');
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_aldeamentos', sceneId: 'aldeamentos_construcao', phaseIndex: 0 }]);
    expect(profile.outcomes.historico.effects).toEqual({
      angola: { controlo: 0.6, apoio: -0.7, guerrilha: -0.3 },
      meters: { opiniao: -0.2 },
      flags: { aldeamentos: true },
    });
    expect(phaseOutcomeEffects(profile.phases[1], 'historico')).toEqual({ angola: { controlo: 0.4, apoio: -0.4, guerrilha: -0.2 } });
    expect(isValidGameState(res.state)).toBe(true);

    const b7 = nextTheatreCue(afterReport(res.state));
    expect(b7.phase).toBe('briefing');
    expect(b7.turn).toBe(7);
    const s7 = { ...b7, phase: 'warroom' as const };
    const res7 = resolveTurn(s7, ordersFor(s7, null));
    expect(res7.state.operationProgress.op_aldeamentos.status).toBe('concluida');
    expect(res7.state.operationProgress.op_aldeamentos.phaseIndex).toBe(2);
    expect(res7.state.theatreQueue).toEqual([{ opId: 'op_aldeamentos', sceneId: 'aldeamentos_colheitas', phaseIndex: 1 }]);
    expect(res7.report.narrative.join(' ')).toContain('Colheitas');
    expect(res7.state.flags.aldeamentos).toBe(true);
  });

  it('runs Guiné patrols with own-theatre effort, renewable after conclusion in turns 6-8, with no historical phase-one delta', () => {
    const profile = theatreProfileFor('op_guine_patrulhas')!;
    expect(profile.outcomes.historico.effects).toEqual({
      guine: { controlo: 2.2, guerrilha: -1.4, apoio: 0.6 },
      flags: { guinePatrulhasFeita: true },
    });
    expect(phaseOutcomeEffects(profile.phases[1], 'historico')).toBeUndefined();
    for (const grade of OP_GRADES) {
      expect(profile.outcomes[grade].effects?.flags?.guinePatrulhasFeita, `guine ${grade} flag`).toBe(true);
    }
    const state = stateAt(6);
    const orders = ordersFor(state, 'op_guine_patrulhas');
    expect(validateOrders(state, orders)).toEqual([]);
    const base = resolveTurn(state, ordersFor(state, null));
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_guine_patrulhas;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.status).toBe('emCurso');
    expect(p.phaseIndex).toBe(1);
    expect(res.state.flags.guinePatrulhasFeita).toBe(true);
    expect(res.state.theatres.guine.controlo - base.state.theatres.guine.controlo).toBeCloseTo(2.225, 5);
    expect(res.state.theatres.guine.guerrilha - base.state.theatres.guine.guerrilha).toBeCloseTo(-1.4 - 2.2 * 0.012 - 0.05, 5);
    expect(res.state.theatres.guine.apoio - base.state.theatres.guine.apoio).toBeCloseTo(0.6, 5);
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Patrulhas navais e fluviais na Guiné');
    expect(res.report.warnings.join(' ')).toContain('Patrulhas da Guiné');
    expect(res.report.press.some((x) => x.line.includes('MARINHA E FUZILEIROS'))).toBe(true);
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_guine_patrulhas', sceneId: 'guine_rios', phaseIndex: 0 }]);
    expect(isValidGameState(res.state)).toBe(true);

    const b7 = nextTheatreCue(afterReport(res.state));
    expect(b7.phase).toBe('briefing');
    expect(b7.turn).toBe(7);
    const s7 = { ...b7, phase: 'warroom' as const };
    const s7Done: GameState = {
      ...s7,
      operationProgress: {
        ...s7.operationProgress,
        op_guine_patrulhas: { ...s7.operationProgress.op_guine_patrulhas, status: 'concluida' as const, phaseIndex: 2 },
      },
    };
    const duplicate7 = ordersFor(s7, 'op_guine_patrulhas');
    expect(validateOrders(s7, duplicate7).join(' ')).toContain('Operação em curso');
    expect(() => resolveTurn(s7, duplicate7)).toThrow('Operação em curso');
    const res7 = resolveTurn(s7, ordersFor(s7, null));
    const base7 = resolveTurn(s7Done, ordersFor(s7, null));
    expect(res7.state.operationProgress.op_guine_patrulhas.status).toBe('concluida');
    expect(res7.state.operationProgress.op_guine_patrulhas.phaseIndex).toBe(2);
    expect(res7.state.theatreQueue).toEqual([{ opId: 'op_guine_patrulhas', sceneId: 'guine_bolanhas', phaseIndex: 1 }]);
    expect(res7.state.theatres.guine).toEqual(base7.state.theatres.guine);
    expect(res7.state.meters).toEqual(base7.state.meters);
    expect(res7.state.reservas).toBe(base7.state.reservas);
    expect(res7.report.narrative.join(' ')).toContain('Bolanhas e Cacheu/Geba');

    const b8 = nextTheatreCue(afterReport(res7.state));
    expect(b8.phase).toBe('briefing');
    expect(b8.turn).toBe(8);
    const s8 = { ...b8, phase: 'warroom' as const };
    const reselectOrders = ordersFor(s8, 'op_guine_patrulhas');
    expect(validateOrders(s8, reselectOrders)).toEqual([]);
    const base8 = resolveTurn(s8, ordersFor(s8, null));
    const reselect = resolveTurn(s8, reselectOrders);
    const rp = reselect.state.operationProgress.op_guine_patrulhas;
    expect(rp.grade).toBe('historico');
    expect(rp.startedTurn).toBe(8);
    expect(rp.status).toBe('emCurso');
    expect(rp.phaseIndex).toBe(1);
    expect(reselect.state.theatreQueue).toEqual([
      { opId: 'op_guine_patrulhas', sceneId: 'guine_rios', phaseIndex: 0 },
    ]);
    expect(reselect.state.reservas).toBe(base8.state.reservas - operationCosts(reselectOrders));
    expect(isValidGameState(reselect.state)).toBe(true);
    const b9 = nextTheatreCue(afterReport(reselect.state));
    expect(b9.phase).toBe('briefing');
    expect(b9.turn).toBe(9);
    const s9 = { ...b9, phase: 'warroom' as const };
    const res9 = resolveTurn(s9, ordersFor(s9, null));
    expect(res9.state.operationProgress.op_guine_patrulhas.status).toBe('concluida');
    expect(res9.state.theatreQueue).toEqual([{ opId: 'op_guine_patrulhas', sceneId: 'guine_bolanhas', phaseIndex: 1 }]);
    const op = OPERATIONS.find((o) => o.id === 'op_guine_patrulhas')!;
    expect(operationBlockedReason(op, 9, 99, {}, ordersFor(s9, null), {})).toBe('Fora do período disponível');
  });

  it('runs Africanização preserving the legacy +0.15 Exército bonus, flag on all outcomes and no historical phase-one delta', () => {
    const profile = theatreProfileFor('op_africanizacao')!;
    for (const grade of OP_GRADES) {
      expect(profile.outcomes[grade].effects?.flags?.africanizacao, `africanizacao ${grade} flag`).toBe(true);
    }
    expect(profile.outcomes.historico.effects).toEqual({ flags: { africanizacao: true } });
    expect(phaseOutcomeEffects(profile.phases[1], 'historico')).toBeUndefined();
    const state = stateAt(15);
    const orders = { ...ordersFor(state, 'op_africanizacao'), contingente: 15 };
    const baseOrders = { ...ordersFor(state, null), contingente: 15 };
    expect(validateOrders(state, orders)).toEqual([]);
    const base = resolveTurn(state, baseOrders);
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_africanizacao;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.status).toBe('emCurso');
    expect(p.phaseIndex).toBe(1);
    expect(res.state.flags.africanizacao).toBe(true);
    expect(res.state.reservas).toBe(base.state.reservas - 120);
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Recrutamento local e tropas africanas');
    expect(res.report.warnings.join(' ')).toContain('Recrutamento local em Angola');
    expect(res.report.press.some((x) => x.line.includes('EXÉRCITO RECRUTA MAIS ANGOLANOS'))).toBe(true);
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_africanizacao', sceneId: 'africanizacao_recrutamento', phaseIndex: 0 }]);
    expect(isValidGameState(res.state)).toBe(true);

    const bonusState = stateAt(10);
    const withoutFlag = resolveTurn(bonusState, ordersFor(bonusState, null));
    const withFlag = resolveTurn(
      { ...bonusState, flags: { ...bonusState.flags, africanizacao: true } },
      ordersFor(bonusState, null),
    );
    expect(withFlag.state.meters.exercito - withoutFlag.state.meters.exercito).toBeCloseTo(0.15, 5);

    const op = OPERATIONS.find((o) => o.id === 'op_africanizacao')!;
    const warInput = {
      tropas: 20,
      comando: 55,
      equipamento: 26,
      controlo: 80,
      guerrilha: 10,
      apoio: 52,
      ramos: orders.ramos,
      doutrina: orders.doutrina,
      turn: 15,
      flags: {},
      r1: 1,
      r2: 1,
      r3: 1,
    };
    const warBase = resolveAngolaWar({ ...warInput, ops: [] });
    const warWith = resolveAngolaWar({ ...warInput, ops: [op] });
    expect(warWith.effort).toBeGreaterThan(warBase.effort);
    expect(warWith.guerrilhaMortos).toBeGreaterThan(warBase.guerrilhaMortos);
    expect(warWith.civisMortos).toBeGreaterThan(warBase.civisMortos);

    const b16 = nextTheatreCue(afterReport(res.state));
    expect(b16.phase).toBe('briefing');
    expect(b16.turn).toBe(16);
    const s16 = { ...b16, phase: 'warroom' as const };
    const s16Done: GameState = {
      ...s16,
      operationProgress: {
        ...s16.operationProgress,
        op_africanizacao: { ...s16.operationProgress.op_africanizacao, status: 'concluida' as const, phaseIndex: 2 },
      },
    };
    const res16 = resolveTurn(s16, ordersFor(s16, null));
    const base16 = resolveTurn(s16Done, ordersFor(s16, null));
    expect(res16.state.operationProgress.op_africanizacao.status).toBe('concluida');
    expect(res16.state.operationProgress.op_africanizacao.phaseIndex).toBe(2);
    expect(res16.state.theatreQueue).toEqual([{ opId: 'op_africanizacao', sceneId: 'africanizacao_unidades', phaseIndex: 1 }]);
    expect(res16.state.theatres.angola).toEqual(base16.state.theatres.angola);
    expect(res16.state.meters).toEqual(base16.state.meters);
    expect(res16.state.reservas).toBe(base16.state.reservas);
    expect(res16.report.narrative.join(' ')).toContain('Unidades especiais e custos');
  });

  it('runs Tete with sectorF on all outcomes, historical profile deltas plus own effort, warnings and no historical phase-one delta', () => {
    const profile = theatreProfileFor('op_tete')!;
    for (const grade of OP_GRADES) {
      expect(profile.outcomes[grade].effects?.flags?.sectorF, `tete ${grade} flag`).toBe(true);
    }
    expect(profile.outcomes.historico.effects).toEqual({
      mocambique: { controlo: 0.9, apoio: 0.3, guerrilha: -0.2 },
      flags: { sectorF: true },
    });
    expect(phaseOutcomeEffects(profile.phases[1], 'historico')).toBeUndefined();
    const state = stateAt(20);
    const orders = ordersFor(state, 'op_tete');
    expect(validateOrders(state, orders)).toEqual([]);
    const base = resolveTurn(state, ordersFor(state, null));
    const res = resolveTurn(state, orders);
    const p = res.state.operationProgress.op_tete;
    expect(p.grade).toBe('historico');
    expect(p.alternateHistory).toBe(false);
    expect(p.status).toBe('emCurso');
    expect(p.phaseIndex).toBe(1);
    expect(res.state.flags.sectorF).toBe(true);
    expect(res.state.reservas).toBe(base.state.reservas - 190);
    expect(res.state.theatres.mocambique.controlo - base.state.theatres.mocambique.controlo).toBeCloseTo(0.925, 5);
    expect(res.state.theatres.mocambique.guerrilha - base.state.theatres.mocambique.guerrilha).toBeCloseTo(-0.2 - 0.9 * 0.012 - 0.05, 5);
    expect(res.state.theatres.mocambique.apoio - base.state.theatres.mocambique.apoio).toBeCloseTo(0.3, 5);
    const warnings = res.report.warnings.join(' ');
    expect(warnings).toContain('Sector F');
    expect(warnings).toContain('Cahora Bassa só começa em 1969');
    expect(res.report.press.some((x) => x.line.includes('SECTOR F: TETE GUARNECIDO'))).toBe(true);
    expect(res.state.theatreQueue).toEqual([{ opId: 'op_tete', sceneId: 'tete_quartel', phaseIndex: 0 }]);
    expect(isValidGameState(res.state)).toBe(true);

    const b21 = nextTheatreCue(afterReport(res.state));
    expect(b21.phase).toBe('briefing');
    expect(b21.turn).toBe(21);
    const s21 = { ...b21, phase: 'warroom' as const };
    const s21Done: GameState = {
      ...s21,
      operationProgress: {
        ...s21.operationProgress,
        op_tete: { ...s21.operationProgress.op_tete, status: 'concluida' as const, phaseIndex: 2 },
      },
    };
    const res21 = resolveTurn(s21, ordersFor(s21, null));
    const base21 = resolveTurn(s21Done, ordersFor(s21, null));
    expect(res21.state.operationProgress.op_tete.status).toBe('concluida');
    expect(res21.state.operationProgress.op_tete.phaseIndex).toBe(2);
    expect(res21.state.theatreQueue).toEqual([{ opId: 'op_tete', sceneId: 'tete_frente', phaseIndex: 1 }]);
    expect(res21.state.theatres.mocambique).toEqual(base21.state.theatres.mocambique);
    expect(res21.state.meters).toEqual(base21.state.meters);
    expect(res21.state.reservas).toBe(base21.state.reservas);
    expect(res21.report.narrative.join(' ')).toContain('A abertura da frente de Tete');

    const estrangeiro: OperationPlan = { funding: 'estrangeiro', commander: 'sector_f', intel: 'normal' };
    const estOrders = { ...ordersFor(state, 'op_tete', estrangeiro) };
    expect(validateOrders(state, estOrders)).toEqual([]);
    const estRes = resolveTurn(state, estOrders);
    expect(estRes.state.reservas).toBe(base.state.reservas - 76);
    expect(estRes.state.flags.apoioEstrangeiroTeatro).toBe(true);
    expect(estRes.state.operationProgress.op_tete.alternateHistory).toBe(true);
    expect(estRes.report.narrative.join(' ')).toContain('[História alternativa]');
    expect(estRes.report.warnings.join(' ')).toContain('financiamento estrangeiro');
    expect(isValidGameState(estRes.state)).toBe(true);
  });

  it('removes legacy Angola war flag interactions for Sanzalas and Fronteira', () => {
    const baseOrders = emptyOrders();
    const input = {
      tropas: 20,
      comando: 55,
      equipamento: 26,
      controlo: 80,
      guerrilha: 10,
      apoio: 52,
      ramos: baseOrders.ramos,
      doutrina: baseOrders.doutrina,
      ops: [],
      turn: 4,
      flags: {} as Record<string, number | string | boolean>,
      r1: 1,
      r2: 1,
      r3: 1,
    };
    const plain = resolveAngolaWar(input);
    const stale = resolveAngolaWar({
      ...input,
      flags: { fronteiraInterditada: true, fronteiraAtivaAte: 4, psicoSanzalas: true, psicoAtivaAte: 4 },
    });
    expect(stale).toEqual(plain);
  });
});