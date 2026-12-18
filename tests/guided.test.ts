import { describe, expect, it } from 'vitest';
import {
  LAST_TURN,
  PREC_START_TURN,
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
  sceneById,
  scenesForTurn,
  startPrologue,
  validateOrders,
} from '../src/sim/engine';
import { isValidGameState, safeParseSave } from '../src/sim/persist';
import { requestsForTurn } from '../src/content/era1961/requests';
import { OPERATIONS } from '../src/content/era1961/operations';
import { ALT_SCENES } from '../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../src/content/era1974/altEvents';
import { GUIDED_ORDERS, GUIDED_REQUEST_CHOICES, GUIDED_SCENE_CHOICES } from '../src/content/guided';
import { precSceneRequestConflict } from '../src/content/era1974/flags';
import { CONTINGENTE_STEP, MAX_CONTINGENTE_PER_TURN, METER_KEYS, type GameState } from '../src/sim/types';

const ALT_IDS = new Set([...ALT_SCENES, ...PREC_ALT_SCENES].map((s) => s.id));

interface GuidedPlay {
  state: GameState;
  scenesSeen: string[];
  altSeen: string[];
  turnsPlayed: number;
}

function playGuided(): GuidedPlay {
  let s: GameState = { ...startPrologue(createInitialState(1961)), guided: true };
  const scenesSeen: string[] = [];
  const altSeen: string[] = [];
  const playScenes = (): void => {
    let guard = 0;
    while (s.phase === 'scene') {
      const scene = currentScene(s);
      if (!scene) throw new Error('scene phase without scene');
      expect(GUIDED_SCENE_CHOICES[scene.id], `missing guided scene choice for ${scene.id}`).toBeTruthy();
      const pick = GUIDED_SCENE_CHOICES[scene.id];
      expect(scene.choices.some((c) => c.id === pick), `invalid guided pick ${scene.id}:${pick}`).toBe(true);
      s = chooseOption(s, pick);
      s = advanceScene(s);
      if (++guard > 40) throw new Error('guided scene loop stuck');
    }
  };
  const recordQueue = (): void => {
    for (const id of s.sceneQueue) {
      if (ALT_IDS.has(id)) altSeen.push(id);
      scenesSeen.push(id);
    }
  };

  s = enterScenes(s, -1);
  recordQueue();
  playScenes();
  let turnsPlayed = 0;
  for (let turn = 0; turn <= LAST_TURN; turn++) {
    if (s.phase === 'epilogue') break;
    expect(s.phase).toBe('briefing');
    expect(s.turn).toBe(turn);
    s = enterScenes(s, turn);
    expect(s.phase).toBe('scene');
    recordQueue();
    for (const id of s.sceneQueue) expect(ALT_IDS.has(id), `alt scene queued in guided mode: ${id}`).toBe(false);
    playScenes();
    expect(s.phase).toBe('warroom');
    const orders = guidedOrdersFor(s);
    expect(validateOrders(s, orders), `turn ${turn} guided orders`).toEqual([]);
    for (const opId of orders.operacoes) {
      expect(OPERATIONS.some((o) => o.id === opId), `unknown guided operation ${opId}`).toBe(true);
    }
    const res = resolveTurn(s, orders);
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
    turnsPlayed++;
  }
  return { state: s, scenesSeen, altSeen, turnsPlayed };
}

describe('guided mode ("A História Original")', () => {
  it('keeps the guided scene policy referentially valid', () => {
    const keys = Object.keys(GUIDED_SCENE_CHOICES);
    expect(keys.length).toBeGreaterThan(50);
    for (const [sceneId, choiceId] of Object.entries(GUIDED_SCENE_CHOICES)) {
      const scene = sceneById(sceneId);
      expect(scene, `unknown scene ${sceneId}`).toBeDefined();
      expect(scene!.choices.some((c) => c.id === choiceId), `unknown choice ${sceneId}:${choiceId}`).toBe(true);
    }
  });

  it('keeps the canonical first Provisional Government inclusive of the PCP', () => {
    expect(GUIDED_SCENE_CHOICES.p30_junta).toBe('governo_amplo');
    expect(GUIDED_REQUEST_CHOICES.req_prec_pcp).toBe('incluir');
    const choice = sceneById('p30_junta')?.choices.find((c) => c.id === 'governo_amplo');
    expect(choice).toBeDefined();
    for (const party of ['PCP', 'PS', 'PPD', 'MDP']) {
      expect(choice!.label).toContain(party);
      expect(choice!.outcome).toContain(party);
    }
  });

  it('uses the documented 11 March nationalisation package without a manifest conflict', () => {
    expect(GUIDED_SCENE_CHOICES.p31_onze_marco).toBe('nacionalizar');
    expect(GUIDED_REQUEST_CHOICES.req_prec_economia).toBe('aprofundar');
    expect(GUIDED_REQUEST_CHOICES.req_prec_seguranca).toBe('limitar');
    expect(sceneById('p31_pacto_eleicoes')?.turn).toBe(32);
    expect(
      precSceneRequestConflict(
        'p31_onze_marco',
        GUIDED_SCENE_CHOICES.p31_onze_marco,
        'req_prec_economia',
        GUIDED_REQUEST_CHOICES.req_prec_economia,
      ),
    ).toBe(false);
  });

  it('keeps every guided PREC scene/request policy pair compatible', () => {
    const pairs = [
      ['p30_junta', 'req_prec_pcp'],
      ['p31_onze_marco', 'req_prec_economia'],
      ['p31_onze_marco', 'req_prec_seguranca'],
      ['p32_constituinte', 'req_prec_resultados'],
      ['p32_descolonizacao', 'req_prec_retornados'],
      ['p33_verao_quente', 'req_prec_verao'],
      ['p34_constituicao', 'req_prec_constituicao'],
      ['p34_eleicoes_1976', 'req_prec_presidencia'],
    ] as const;
    for (const [sceneId, requestId] of pairs) {
      expect(
        precSceneRequestConflict(
          sceneId,
          GUIDED_SCENE_CHOICES[sceneId],
          requestId,
          GUIDED_REQUEST_CHOICES[requestId],
        ),
        `${sceneId} × ${requestId}`,
      ).toBe(false);
    }
  });

  it('answers every request across turns 0–34 with a valid option', () => {
    let count = 0;
    for (let turn = 0; turn <= LAST_TURN; turn++) {
      for (const req of requestsForTurn(turn)) {
        count++;
        const chosen = GUIDED_REQUEST_CHOICES[req.id];
        expect(chosen, `missing guided answer for ${req.id}`).toBeTruthy();
        expect(req.options.some((o) => o.id === chosen), `invalid guided answer ${req.id}:${chosen}`).toBe(true);
      }
    }
    expect(count).toBeGreaterThan(50);
  });

  it('keeps guided legacy orders valid and uses known operations', () => {
    for (let turn = 0; turn < PREC_START_TURN; turn++) {
      const policy = GUIDED_ORDERS[turn];
      expect(policy, `missing guided orders for turn ${turn}`).toBeDefined();
      expect(policy.contingente % CONTINGENTE_STEP).toBe(0);
      expect(policy.contingente).toBeGreaterThanOrEqual(0);
      expect(policy.contingente).toBeLessThanOrEqual(MAX_CONTINGENTE_PER_TURN);
      const ramos = policy.ramos ?? emptyOrders().ramos;
      const doutrina = policy.doutrina ?? emptyOrders().doutrina;
      expect(Object.values(ramos).reduce((a, b) => a + b, 0)).toBe(100);
      expect(Object.values(doutrina).reduce((a, b) => a + b, 0)).toBe(100);
      for (const opId of policy.operacoes ?? []) {
        expect(OPERATIONS.some((o) => o.id === opId), `unknown guided operation ${turn}:${opId}`).toBe(true);
      }
    }
    expect(emptyOrders().ramos).toEqual({ exercito: 50, forcaAerea: 30, fuzileiros: 20 });
    expect(emptyOrders().doutrina).toEqual({ mobilidade: 50, ocupacao: 30, psicossocial: 20 });
  });

  it('skips alternative events in guided mode (1961–74 and PREC) without changing normal play', () => {
    const base = createInitialState(1961);
    const legacy: GameState = {
      ...base,
      turn: 15,
      meters: { ...base.meters, autoridade: 30 },
      sentiments: { ...base.sentiments, monarquicos: 60 },
    };
    const legacyAlt = ALT_SCENES.filter((s) => s.id.startsWith('alt_')).map((s) => s.id);
    const legacyNormal = scenesForTurn(legacy, 15).map((s) => s.id);
    expect(legacyNormal.some((id) => legacyAlt.includes(id))).toBe(true);
    const legacyGuided = scenesForTurn({ ...legacy, guided: true }, 15).map((s) => s.id);
    expect(legacyGuided.some((id) => legacyAlt.includes(id))).toBe(false);
    expect(legacyGuided.length).toBeGreaterThan(0);

    const precBase: GameState = {
      ...base,
      turn: 33,
      flags: { precAtivo: true, precReformaAgraria: true },
      meters: { ...base.meters, autoridade: 30, ordem: 30 },
      sentiments: { monarquicos: 60, catolicos: 60, republicanos: 50, comunistas: 60, conservadores: 60, retornados: 60 },
    };
    const precAltIds = new Set(PREC_ALT_SCENES.map((s) => s.id));
    const precNormal = scenesForTurn(precBase, 33).map((s) => s.id);
    expect(precNormal.some((id) => precAltIds.has(id))).toBe(true);
    const precGuided = scenesForTurn({ ...precBase, guided: true }, 33).map((s) => s.id);
    expect(precGuided.some((id) => precAltIds.has(id))).toBe(false);
    expect(precGuided.length).toBeGreaterThan(0);
  });

  it('builds canonical orders from policy for legacy and PREC turns', () => {
    const base = createInitialState(1961);
    const turn0: GameState = { ...base, phase: 'warroom', turn: 0, guided: true };
    const orders0 = guidedOrdersFor(turn0);
    expect(orders0.contingente).toBe(GUIDED_ORDERS[0].contingente);
    expect(orders0.ramos).toEqual(GUIDED_ORDERS[0].ramos ?? emptyOrders().ramos);
    expect(orders0.doutrina).toEqual(GUIDED_ORDERS[0].doutrina);
    expect(orders0.operacoes).toEqual(GUIDED_ORDERS[0].operacoes ?? []);
    for (const req of requestsForTurn(0)) expect(orders0.answers[req.id]).toBe(GUIDED_REQUEST_CHOICES[req.id]);
    expect(validateOrders(turn0, orders0)).toEqual([]);

    const precBase: GameState = {
      ...base,
      phase: 'warroom',
      turn: 30,
      guided: true,
      flags: { precAtivo: true },
      sentiments: { monarquicos: 18, catolicos: 55, republicanos: 46, comunistas: 44, conservadores: 38, retornados: 42 },
    };
    const orders30 = guidedOrdersFor(precBase);
    expect(orders30.contingente).toBe(0);
    expect(orders30.operacoes).toEqual([]);
    for (const req of requestsForTurn(30)) expect(orders30.answers[req.id]).toBe(GUIDED_REQUEST_CHOICES[req.id]);
    expect(validateOrders(precBase, orders30)).toEqual([]);
  });

  it('plays the full 35-turn guided story with no alternative events to the historical ending', () => {
    const { state, scenesSeen, altSeen, turnsPlayed } = playGuided();
    expect(altSeen).toEqual([]);
    expect(turnsPlayed).toBe(35);
    expect(state.phase).toBe('epilogue');
    expect(state.turn).toBe(LAST_TURN);
    expect(state.guided).toBe(true);
    expect(state.reports).toHaveLength(35);
    expect(state.endingId).toBe('democracia1976');
    expect(state.flags.sucessor1968).toBe('caetano');
    expect(state.flags.precGuerraPerdida).toBeUndefined();
    expect(state.flags.precCriseFinanceira).toBeUndefined();
    expect(state.flags.precNacionalizacao).toBe(true);
    expect(state.flags.precReformaAgraria).toBe(true);
    expect(state.flags.prec11MarModerado).toBeUndefined();
    expect(Number(state.flags.precLegitimidade)).toBeGreaterThanOrEqual(55);
    expect(state.reservas).toBeGreaterThan(0);
    expect(state.theatres.angola.controlo).toBeGreaterThan(50);
    expect(scenesSeen.length).toBeGreaterThanOrEqual(80);
    expect(scenesSeen.every((id) => !ALT_IDS.has(id))).toBe(true);
    expect(state.history.length).toBe(scenesSeen.length);
    expect(Number.isFinite(state.reservas)).toBe(true);
    for (const k of METER_KEYS) {
      expect(Number.isFinite(state.meters[k]), `meter ${k}`).toBe(true);
      expect(state.meters[k]).toBeGreaterThanOrEqual(0);
      expect(state.meters[k]).toBeLessThanOrEqual(100);
    }
    expect(isValidGameState(state)).toBe(true);
  });

  it('persists the optional guided flag and rejects malformed values', () => {
    const state: GameState = { ...startPrologue(createInitialState(1961)), guided: true };
    expect(isValidGameState(state)).toBe(true);
    const round = safeParseSave(JSON.stringify(state));
    expect(round.corrupt).toBe(false);
    expect(round.state).toEqual(state);
    expect(round.state?.guided).toBe(true);

    const withoutFlag = { ...state } as Record<string, unknown>;
    delete withoutFlag.guided;
    expect(isValidGameState(withoutFlag)).toBe(true);
    expect(isValidGameState({ ...state, guided: false })).toBe(true);

    for (const bad of ['true', 1, 0, null, {}, []]) {
      expect(isValidGameState({ ...state, guided: bad }), `guided=${String(bad)}`).toBe(false);
    }
  });
});
