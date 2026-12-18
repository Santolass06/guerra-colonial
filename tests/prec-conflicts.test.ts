import { describe, expect, it } from 'vitest';
import {
  advanceScene,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  precRequestOptionError,
  resolveTurn,
  validateOrders,
} from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { PREC_SCENES } from '../src/content/era1974/scenes';
import { PREC_REQUESTS } from '../src/content/era1974/requests';
import {
  PREC_POLICY_KEY_MANIFEST,
  precPoliciesCompatible,
  precPolicyKey,
  precSceneRequestConflict,
} from '../src/content/era1974/flags';
import { computePrecEndingId, getPrecEnding } from '../src/content/era1974/endings';
import type { GameState, Orders } from '../src/sim/types';

function precState(turn: number, flags: GameState['flags'] = {}): GameState {
  const base = createInitialState();
  return {
    ...base,
    phase: 'briefing',
    turn,
    guided: true,
    flags: { precAtivo: true, precChegada: 'abril', ...flags },
    sentiments: {
      monarquicos: 18,
      catolicos: 55,
      republicanos: 46,
      comunistas: 44,
      conservadores: 38,
      retornados: 42,
    },
    playedScenes: ['p_santa_maria'],
  };
}

function playToWarroom(state: GameState, scenePicks: Record<string, string>): GameState {
  let current = enterScenes(state, state.turn);
  let guard = 0;
  while (current.phase === 'scene') {
    const scene = currentScene(current);
    if (!scene) throw new Error('PREC scene phase without a scene');
    const pick = scenePicks[scene.id] ?? scene.choices[0].id;
    expect(scene.choices.some((choice) => choice.id === pick)).toBe(true);
    current = chooseOption(current, pick);
    current = advanceScene(current);
    if (++guard > 10) throw new Error('PREC scene loop');
  }
  expect(current.phase).toBe('warroom');
  return current;
}

const DEFAULT_ANSWERS: Record<number, Record<string, string>> = {
  30: { req_prec_pcp: 'incluir', req_prec_descolonizacao: 'negociar' },
  31: { req_prec_seguranca: 'apoiar', req_prec_economia: 'aprofundar' },
  32: { req_prec_resultados: 'governar_ps', req_prec_retornados: 'acolher' },
  33: { req_prec_verao: 'legalidade', req_prec_norte: 'pacto_norte' },
  34: { req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes' },
};

function ordersFor(state: GameState, picks: Record<string, string> = {}): Orders {
  const orders = emptyOrders();
  for (const req of requestsForTurn(state.turn)) {
    orders.answers[req.id] = picks[req.id] ?? DEFAULT_ANSWERS[state.turn][req.id] ?? req.options[0].id;
  }
  return orders;
}

function expectRejected(state: GameState, orders: Orders, requestId: string, optionId: string): void {
  const flagsBefore = { ...state.flags };
  const requestsBefore = { ...state.requests };
  const errors = validateOrders(state, orders);
  expect(errors.join(' ')).toContain('incompatível');
  expect(precRequestOptionError(state, orders, requestId, optionId)).toContain('incompatível');
  expect(() => resolveTurn(state, orders)).toThrow(/incompatível/);
  expect(state.flags).toEqual(flagsBefore);
  expect(state.requests).toEqual(requestsBefore);
  expect(state.reports).toHaveLength(0);
  expect(state.phase).toBe('warroom');
}

interface InvalidCase {
  name: string;
  turn: number;
  scenePicks: Record<string, string>;
  requestId: string;
  optionId: string;
}

const INVALID_CASES: InvalidCase[] = [
  {
    name: 't30 broad government rejects excluding the PCP',
    turn: 30,
    scenePicks: { p30_junta: 'governo_amplo' },
    requestId: 'req_prec_pcp',
    optionId: 'excluir',
  },
  {
    name: 't30 moderate government rejects including the PCP',
    turn: 30,
    scenePicks: { p30_junta: 'governo_moderado' },
    requestId: 'req_prec_pcp',
    optionId: 'incluir',
  },
  {
    name: 't30 military government rejects PCP ministers',
    turn: 30,
    scenePicks: { p30_junta: 'governo_militar' },
    requestId: 'req_prec_pcp',
    optionId: 'incluir',
  },
  {
    name: 't31 nationalisation rejects freezing economic reform',
    turn: 31,
    scenePicks: { p31_onze_marco: 'nacionalizar' },
    requestId: 'req_prec_economia',
    optionId: 'travar',
  },
  {
    name: 't31 moderation rejects deepening reform',
    turn: 31,
    scenePicks: { p31_onze_marco: 'moderar_11_marco' },
    requestId: 'req_prec_economia',
    optionId: 'aprofundar',
  },
  {
    name: 't31 moderation rejects freezing all reform',
    turn: 31,
    scenePicks: { p31_onze_marco: 'moderar_11_marco' },
    requestId: 'req_prec_economia',
    optionId: 'travar',
  },
  {
    name: 't31 COPCON empowerment rejects limiting COPCON',
    turn: 31,
    scenePicks: { p31_onze_marco: 'militarizar_11_marco' },
    requestId: 'req_prec_seguranca',
    optionId: 'limitar',
  },
  {
    name: 't31 COPCON empowerment rejects dissolving COPCON',
    turn: 31,
    scenePicks: { p31_onze_marco: 'militarizar_11_marco' },
    requestId: 'req_prec_seguranca',
    optionId: 'dissolver',
  },
  {
    name: 't32 integration rejects returnee camps',
    turn: 32,
    scenePicks: { p32_descolonizacao: 'integrar' },
    requestId: 'req_prec_retornados',
    optionId: 'campos',
  },
  {
    name: 't32 electoral government rejects power sharing',
    turn: 32,
    scenePicks: { p32_constituinte: 'respeitar_urnas' },
    requestId: 'req_prec_resultados',
    optionId: 'partilhar',
  },
  {
    name: 't33 legality rejects left mobilisation',
    turn: 33,
    scenePicks: { p33_verao_quente: 'defender_legalidade' },
    requestId: 'req_prec_verao',
    optionId: 'mobilizar',
  },
  {
    name: 't34 revolutionary constitution rejects conservative revision',
    turn: 34,
    scenePicks: { p34_constituicao: 'constituicao_revolucionaria' },
    requestId: 'req_prec_constituicao',
    optionId: 'revisao',
  },
  {
    name: 't34 military tutelage rejects free elections',
    turn: 34,
    scenePicks: { p34_eleicoes_1976: 'tutela_militar' },
    requestId: 'req_prec_presidencia',
    optionId: 'eleicoes',
  },
  {
    name: 't34 free elections reject military tutelage',
    turn: 34,
    scenePicks: { p34_eleicoes_1976: 'eleicoes_1976' },
    requestId: 'req_prec_presidencia',
    optionId: 'tutela',
  },
];

describe('PREC scene/request compatibility', () => {
  it('keeps every manifest key tied to a real scene choice or request option', () => {
    for (const scene of PREC_SCENES) {
      const manifest = PREC_POLICY_KEY_MANIFEST[`scene:${scene.id}`];
      if (!manifest) continue;
      for (const choice of scene.choices) expect(manifest[choice.id], `${scene.id}:${choice.id}`).toBeDefined();
      for (const id of Object.keys(manifest)) expect(scene.choices.some((choice) => choice.id === id), id).toBe(true);
    }
    for (const req of PREC_REQUESTS) {
      const manifest = PREC_POLICY_KEY_MANIFEST[`request:${req.id}`];
      if (!manifest) continue;
      for (const option of req.options) expect(manifest[option.id], `${req.id}:${option.id}`).toBeDefined();
      for (const id of Object.keys(manifest)) expect(req.options.some((option) => option.id === id), id).toBe(true);
    }
  });

  it('leaves at least one compatible answer for every related scene and request', () => {
    for (const scene of PREC_SCENES) {
      if (!PREC_POLICY_KEY_MANIFEST[`scene:${scene.id}`]) continue;
      for (const req of PREC_REQUESTS.filter((item) => item.turn === scene.turn && PREC_POLICY_KEY_MANIFEST[`request:${item.id}`])) {
        for (const choice of scene.choices) {
          expect(
            req.options.some((option) => !precSceneRequestConflict(scene.id, choice.id, req.id, option.id)),
            `${scene.id}:${choice.id} × ${req.id}`,
          ).toBe(true);
        }
      }
    }
  });

  it('keeps synonyms and independent policy levers compatible in the pure manifest', () => {
    const key = (source: 'scene' | 'request', id: string, option: string): string => {
      const value = precPolicyKey(source, id, option);
      expect(value).toBeDefined();
      return value!;
    };
    expect(precPoliciesCompatible(key('scene', 'p32_descolonizacao', 'integrar'), key('request', 'req_prec_retornados', 'acolher'))).toBe(true);
    expect(precPoliciesCompatible(key('scene', 'p32_constituinte', 'aprofundar_revolucao'), key('request', 'req_prec_resultados', 'governar_ps'))).toBe(true);
    expect(precPoliciesCompatible(key('scene', 'p30_junta', 'governo_amplo'), key('request', 'req_prec_pcp', 'incluir'))).toBe(true);
    expect(precPoliciesCompatible(key('scene', 'p31_onze_marco', 'nacionalizar'), key('request', 'req_prec_economia', 'moderar'))).toBe(true);
    expect(precPoliciesCompatible(key('scene', 'p31_onze_marco', 'militarizar_11_marco'), key('request', 'req_prec_seguranca', 'apoiar'))).toBe(true);
    expect(precSceneRequestConflict('p30_junta', 'governo_amplo', 'req_prec_pcp', 'excluir')).toBe(true);
  });

  for (const testCase of INVALID_CASES) {
    it(`rejects ${testCase.name} without applying request effects`, () => {
      const state = playToWarroom(precState(testCase.turn), testCase.scenePicks);
      const orders = ordersFor(state, { [testCase.requestId]: testCase.optionId });
      expectRejected(state, orders, testCase.requestId, testCase.optionId);
    });
  }

  it('preserves both t30 levers and both t31 levers when combinations are compatible', () => {
    const t30State = playToWarroom(precState(30), { p30_junta: 'governo_amplo' });
    const t30 = resolveTurn(t30State, ordersFor(t30State, { req_prec_pcp: 'incluir' })).state;
    expect(t30.flags.prec30governo).toBe('amplo');
    expect(t30.flags.precPcpNoGoverno).toBe(true);
    expect(t30.reports[0].narrative.join(' ')).toContain('tomou posse com ministros comunistas');
    expect(t30.reports[0].press.map((item) => item.line).join(' ')).toContain('GOVERNO COM COMUNISTAS');

    const t31State = playToWarroom(precState(31), { p31_onze_marco: 'nacionalizar' });
    const t31 = resolveTurn(t31State, ordersFor(t31State, { req_prec_economia: 'aprofundar' })).state;
    expect(t31.flags.precNacionalizacao).toBe(true);
    expect(t31.flags.precReformaAgraria).toBe(true);
    const t31Report = t31.reports[0].narrative.join(' ');
    expect(t31Report).toContain('nacionalização da banca');
    expect(t31Report).toContain('reforma agrária avançou');
    expect(t31Report).not.toContain('reforma agrária foram suspensas');

    const securityState = playToWarroom(precState(31), { p31_onze_marco: 'militarizar_11_marco' });
    const security = resolveTurn(securityState, ordersFor(securityState, { req_prec_seguranca: 'apoiar' })).state;
    expect(security.flags.precCopconForte).toBe(true);
    expect(security.flags.precCopconApoiado).toBe(true);
    expect(security.reports[0].narrative.join(' ')).toContain('COPCON recebeu meios e iniciativa');
  });

  it('keeps compatible synonym reports, press and final ending on the surviving state', () => {
    const returneesState = playToWarroom(precState(32), { p32_descolonizacao: 'integrar' });
    const returnees = resolveTurn(returneesState, ordersFor(returneesState, { req_prec_retornados: 'acolher' })).state;
    expect(returnees.flags.precIntegracaoRetornados).toBe(true);
    expect(returnees.flags.precAcolhimentoRetornados).toBe(true);
    expect(returnees.reports[0].narrative.join(' ')).toContain('centros de acolhimento');
    expect(getPrecEnding('democracia1976', returnees).seeds.join(' ')).toContain('plano nacional');

    const summerState = playToWarroom(precState(33), { p33_verao_quente: 'defender_legalidade' });
    const summer = resolveTurn(summerState, ordersFor(summerState, { req_prec_verao: 'legalidade' })).state;
    expect(summer.flags.precFirmezaDemocratica).toBe(true);
    expect(summer.flags.precLegalidadeDemocratica).toBe(true);
    expect(summer.reports[0].narrative.join(' ')).toContain('defendeu a legalidade democrática');

    const finalState = playToWarroom(
      precState(34, { precNoveVitoria: true, precLegitimidade: 80 }),
      { p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976' },
    );
    const final = resolveTurn(finalState, ordersFor(finalState)).state;
    expect(computePrecEndingId(final)).toBe('democracia1976');
    const narrative = final.reports[0].narrative.join(' ');
    expect(narrative).toContain('votou nas primeiras legislativas livres');
    expect(narrative).toContain('texto de compromisso');
    expect(final.reports[0].press.map((item) => item.line).join(' ')).toContain('25 DE ABRIL DE 1976');
    const ending = getPrecEnding('democracia1976', final);
    expect(ending.paragraphs.join(' ')).toContain('democracia pluralista');
    expect(ending.seeds.join(' ')).not.toContain('transição para o socialismo');
  });

  it('aligns explicit mixed final decisions across report, press and ending', () => {
    const playFinal = (constitution: string, constitutionAnswer: string, presidency: string, presidencyAnswer: string): GameState => {
      const state = playToWarroom(precState(34), {
        p34_constituicao: constitution,
        p34_eleicoes_1976: presidency,
      });
      return resolveTurn(state, ordersFor(state, {
        req_prec_constituicao: constitutionAnswer,
        req_prec_presidencia: presidencyAnswer,
      })).state;
    };

    const tutelary = playFinal('constituicao_compromisso', 'compromisso', 'tutela_militar', 'tutela');
    const tutelaryText = tutelary.reports[0].narrative.join(' ');
    expect(tutelaryText).toContain('Constituição de compromisso');
    expect(tutelaryText).toContain('Conselho da Revolução');
    expect(tutelaryText).not.toContain('outorgada');
    expect(getPrecEnding('presidencialismo-spinolista', tutelary).paragraphs.join(' ')).toContain('Constituição de compromisso');

    const popular = playFinal('constituicao_revolucionaria', 'revolucionaria', 'eleicoes_1976', 'eleicoes');
    const popularText = popular.reports[0].narrative.join(' ');
    expect(popularText).toContain('poder popular mantém a dianteira');
    expect(popularText).not.toContain('foram subordinadas');
    expect(popular.reports[0].press.map((item) => item.line).join(' ')).toContain('POVO POPULAR MANDA');
    expect(getPrecEnding('republica-popular', popular).paragraphs.join(' ')).toContain('poder popular mantém a dianteira');

    const conservative = playFinal('constituicao_revisao', 'revisao', 'eleicoes_1976', 'eleicoes');
    const conservativeText = conservative.reports[0].narrative.join(' ');
    expect(conservativeText).toContain('revisão conservadora');
    expect(conservativeText).toContain('alcance do voto');
    expect(conservativeText).not.toContain('adiadas ou limitadas');
    expect(conservative.reports[0].press.map((item) => item.line).join(' ')).toContain('ORDEM LIMITA O VOTO');
    expect(getPrecEnding('ordem-conservadora', conservative).seeds.join(' ')).not.toContain('eleições adiadas');

    const revolutionaryTutelary = playFinal('constituicao_revolucionaria', 'revolucionaria', 'tutela_militar', 'tutela');
    expect(revolutionaryTutelary.reports[0].narrative.join(' ')).toContain('Constituição de transição para o socialismo');
    expect(revolutionaryTutelary.reports[0].narrative.join(' ')).not.toContain('outorgada');
  });
});
