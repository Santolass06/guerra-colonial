import { describe, expect, it } from 'vitest';
import {
  afterReport,
  advanceScene,
  applyEffect,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  resolveTurn,
  scenesForTurn,
  sceneById,
  validateOrders,
  LAST_TURN,
  LEGACY_LAST_TURN,
  PREC_START_TURN,
} from '../src/sim/engine';
import { ALT_SCENE_TURN, altScenesForTurn } from '../src/sim/sentiments';
import { TURN_INFO, getBriefing } from '../src/content/era1961/briefings';
import { PREC_BRIEFINGS, PREC_TURN_INFO } from '../src/content/era1974/briefings';
import { requestsForTurn, REQUESTS } from '../src/content/era1961/requests';
import { PREC_REQUESTS } from '../src/content/era1974/requests';
import { SCENES } from '../src/content/era1961/scenes';
import { PREC_SCENES } from '../src/content/era1974/scenes';
import { INTERLUDES } from '../src/content/era1961/interludes';
import { PREC_ALT_SCENES } from '../src/content/era1974/altEvents';
import { precReportNarrative, precReportWarnings } from '../src/content/era1974/reports';
import { ERA1974_SENTIMENTS, PREC_ALT_EVENTS, driftEra1974Sentiments } from '../src/content/era1974/sentiments';
import {
  PREC_ENDING_IDS,
  PREC_ENDINGS,
  computePrecEndingId,
  getPrecEnding,
  normalizePrecFinalFlags,
  precPathAt34,
  type PrecEndingId,
} from '../src/content/era1974/endings';
import { getEnding } from '../src/content/era1961/endings';
import { endingInLang } from '../src/content/era1961/en';
import { CODEX } from '../src/content/era1961/codex';
import { isValidGameState } from '../src/sim/persist';
import type { GameState, Orders } from '../src/sim/types';

function answerAll(state: GameState, pick?: (reqId: string, optionIds: string[]) => string): Orders {
  const o = emptyOrders();
  for (const req of requestsForTurn(state.turn)) {
    const ids = req.options.map((x) => x.id);
    o.answers[req.id] = pick ? pick(req.id, ids) : ids[0];
  }
  return o;
}

function legacyReportState(overrides: Partial<GameState> = {}): GameState {
  const base = createInitialState();
  return {
    ...base,
    phase: 'report',
    turn: LEGACY_LAST_TURN,
    meters: { economia: 62, autoridade: 65, exercito: 65, opiniao: 60, internacional: 52, ordem: 65 },
    sentiments: { ...base.sentiments },
    flags: {},
    ...overrides,
  };
}

function precState(turn: number, overrides: Partial<GameState> = {}): GameState {
  const base = createInitialState();
  return {
    ...base,
    phase: 'briefing',
    turn,
    flags: { precAtivo: true, precChegada: 'abril' },
    sentiments: {
      monarquicos: 18,
      catolicos: 55,
      republicanos: 46,
      comunistas: 44,
      conservadores: 38,
      retornados: 42,
    },
    playedScenes: ['p_santa_maria'],
    ...overrides,
  };
}

const PREC_PICKS: Record<string, string> = {
  p30_junta: 'governo_moderado',
  p30_majoria_silencio: 'compromisso_belém',
  p31_onze_marco: 'moderar_11_marco',
  p31_pacto_eleicoes: 'pacto_eleicoes',
  p32_constituinte: 'respeitar_urnas',
  p32_descolonizacao: 'integrar',
  p33_verao_quente: 'defender_legalidade',
  p33_25_novembro: 'nove_vitoria',
  p34_constituicao: 'constituicao_compromisso',
  p34_eleicoes_1976: 'eleicoes_1976',
  prec_restauracao: 'republica_legal',
  prec_ordem_conservadora: 'pacto_norte_alt',
  prec_republica_popular: 'conter_radicais',
  prec_guerra_civil: 'unidade_nacional',
};

const PREC_ANSWERS: Record<string, string> = {
  req_prec_pcp: 'tolerar',
  req_prec_descolonizacao: 'negociar',
  req_prec_seguranca: 'limitar',
  req_prec_economia: 'moderar',
  req_prec_resultados: 'governar_ps',
  req_prec_retornados: 'acolher',
  req_prec_verao: 'legalidade',
  req_prec_norte: 'pacto_norte',
  req_prec_constituicao: 'compromisso',
  req_prec_presidencia: 'eleicoes',
};

function playPrecPeriod(
  state: GameState,
  scenePicks: Record<string, string>,
  requestPicks: Record<string, string>,
): GameState {
  let s = enterScenes(state, state.turn);
  let guard = 0;
  while (s.phase === 'scene') {
    const scene = currentScene(s);
    if (!scene) throw new Error('scene phase without scene');
    const pick = scenePicks[scene.id] ?? scene.choices[0].id;
    expect(scene.choices.some((c) => c.id === pick), `unknown pick ${scene.id}:${pick}`).toBe(true);
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 20) throw new Error('stuck in PREC scenes');
  }
  expect(s.phase).toBe('warroom');
  const o = emptyOrders();
  for (const req of requestsForTurn(state.turn)) {
    const pick = requestPicks[req.id] ?? req.options[0].id;
    expect(req.options.some((x) => x.id === pick), `unknown answer ${req.id}:${pick}`).toBe(true);
    o.answers[req.id] = pick;
  }
  expect(validateOrders(s, o)).toEqual([]);
  return resolveTurn(s, o).state;
}

function playPrec(state30: GameState): GameState {
  let s = state30;
  for (let t = PREC_START_TURN; t <= LAST_TURN; t++) {
    expect(s.phase).toBe('briefing');
    expect(s.turn).toBe(t);
    s = enterScenes(s, t);
    let guard = 0;
    while (s.phase === 'scene') {
      const scene = currentScene(s);
      if (!scene) throw new Error('scene phase without scene');
      const pick = PREC_PICKS[scene.id] ?? scene.choices[0].id;
      expect(scene.choices.some((c) => c.id === pick), `unknown pick ${scene.id}:${pick}`).toBe(true);
      s = chooseOption(s, pick);
      s = advanceScene(s);
      if (++guard > 20) throw new Error('stuck in PREC scenes');
    }
    expect(s.phase).toBe('warroom');
    const o = emptyOrders();
    for (const req of requestsForTurn(t)) {
      const pick = PREC_ANSWERS[req.id] ?? req.options[0].id;
      expect(req.options.some((x) => x.id === pick), `unknown answer ${req.id}:${pick}`).toBe(true);
      o.answers[req.id] = pick;
    }
    expect(validateOrders(s, o)).toEqual([]);
    const res = resolveTurn(s, o);
    expect(res.report.turn).toBe(t);
    expect(res.report.war.militaresMortos).toBe(0);
    expect(res.report.narrative.length).toBeGreaterThan(0);
    expect(isValidGameState(res.state)).toBe(true);
    s = afterReport(res.state);
  }
  return s;
}

describe('Livro VI — PREC (1974–76) integration', () => {
  it('adds five PREC periods, briefings, ten decisions, ten scenes, interludes and archive entries', () => {
    expect(LEGACY_LAST_TURN).toBe(29);
    expect(PREC_START_TURN).toBe(30);
    expect(LAST_TURN).toBe(34);
    expect(TURN_INFO).toHaveLength(35);
    expect(TURN_INFO.slice(30)).toEqual(PREC_TURN_INFO);
    expect(PREC_BRIEFINGS).toHaveLength(5);
    const expectedPrecSceneCounts = [2, 1, 3, 2, 2];
    for (let t = 30; t <= 34; t++) {
      const b = getBriefing(createInitialState(), t);
      expect(b).toBe(PREC_BRIEFINGS[t - 30]);
      expect(b.items).toHaveLength(3);
      expect(b.memoParagraphs).toHaveLength(2);
      expect(b.agenda.length).toBeGreaterThanOrEqual(1);
      expect(b.lead.length).toBeGreaterThan(10);
      expect(requestsForTurn(t)).toHaveLength(2);
      expect(SCENES.filter((s) => s.turn === t)).toHaveLength(expectedPrecSceneCounts[t - 30]);
    }
    expect(SCENES.find((s) => s.id === 'p31_pacto_eleicoes')?.turn).toBe(32);
    expect(PREC_TURN_INFO[4].period).toContain('julho de 1976');
    const marchBriefing = JSON.stringify(PREC_BRIEFINGS[1]);
    const aprilBriefing = JSON.stringify(PREC_BRIEFINGS[2]);
    expect(marchBriefing).not.toContain('Pacto MFA');
    expect(marchBriefing).not.toContain('25 de Abril');
    expect(aprilBriefing).toContain('Pacto MFA-Partidos');
    expect(REQUESTS).toHaveLength(65 + 10);
    expect(PREC_REQUESTS).toHaveLength(10);
    expect(new Set(PREC_REQUESTS.map((r) => r.id)).size).toBe(10);
    for (const req of PREC_REQUESTS) {
      expect(req.kind).toBe('politica');
      expect(req.letter.length).toBeGreaterThanOrEqual(2);
      expect(req.options).toHaveLength(3);
      expect(new Set(req.options.map((o) => o.id)).size).toBe(3);
      for (const opt of req.options) {
        expect(opt.cost).toBe(0);
        expect(opt.label.length).toBeGreaterThan(8);
        expect(opt.effects).toBeDefined();
        if (opt.consequence) expect(opt.consequence.delay).toBe(1);
      }
    }
    expect(PREC_REQUESTS.some((r) => r.options.some((o) => o.consequence))).toBe(true);
    expect(PREC_SCENES).toHaveLength(10);
    expect(new Set(PREC_SCENES.map((s) => s.id)).size).toBe(10);
    for (const sc of PREC_SCENES) {
      expect(sceneById(sc.id)).toBe(sc);
      expect(INTERLUDES[sc.id], `missing interlude ${sc.id}`).toBeDefined();
      expect(sc.blocks.length).toBeGreaterThanOrEqual(3);
      expect(sc.choices.length).toBeGreaterThanOrEqual(2);
      for (const c of sc.choices) {
        expect(c.label.length).toBeGreaterThan(10);
        expect(c.outcome.length).toBeGreaterThan(60);
        expect(c.effects).toBeDefined();
        expect(Object.keys(c.effects?.sentiments ?? {}).length).toBeGreaterThan(0);
      }
    }
    for (const id of ['prec', 'onze-marco', 'constituinte-1975', 'verao-quente', '25-novembro', 'constituicao-1976']) {
      expect(CODEX.some((c) => c.id === id), `missing codex ${id}`).toBe(true);
    }
    for (const blueprint of PREC_ALT_EVENTS) {
      if (blueprint.id === 'prec_democracia_1976') continue;
      expect(PREC_ALT_SCENES.some((s) => s.id === blueprint.id), `missing PREC alt scene ${blueprint.id}`).toBe(true);
    }
  });

  it('keeps the 1975 mandate provisional and places the Soares constitutional Government in July 1976', () => {
    const sceneText = JSON.stringify(sceneById('p32_constituinte'));
    const requestText = JSON.stringify(PREC_REQUESTS.find((r) => r.id === 'req_prec_resultados'));
    expect(sceneText).toContain('executivo continua provisional');
    expect(sceneText).not.toContain('O PS forma Governo');
    expect(requestText).toContain('Governo constitucional só será formado depois das eleições de 1976');
    expect(requestText).not.toContain('o Governo assumiu o programa do PS');
    expect(PREC_BRIEFINGS[4].edition).toContain('julho de 1976');

    const state = precState(34);
    const democratic = {
      ...state,
      flags: {
        ...state.flags,
        precNoveVitoria: true,
        precConstituicaoCompromisso: true,
        precEleicoes1976: true,
      },
    };
    const report = precReportNarrative(democratic, []).join(' ');
    expect(report).toContain('23 de Julho');
    expect(report).toContain('I Governo Constitucional');
    expect(PREC_ENDINGS.democracia1976.paragraphs.join(' ')).toContain('23 de Julho');
  });

  it('carries the 1961–74 record into the PREC crisis at turn 30, while punho/junta keep their dark epilogues', () => {
    const abril = afterReport(legacyReportState({ flags: {} }));
    expect(abril.phase).toBe('briefing');
    expect(abril.turn).toBe(30);
    expect(abril.flags.precChegada).toBe('abril');
    expect(abril.flags.precAtivo).toBe(true);
    expect(Object.keys(abril.sentiments).sort()).toEqual([...ERA1974_SENTIMENTS.sentiments.map((s) => s.id)].sort());
    expect(abril.sentiments.monarquicos).toBe(18);
    expect(abril.sentiments.catolicos).toBe(55);
    expect(abril.sentiments.republicanos).toBe(50);
    expect(abril.sentiments.comunistas).toBe(44);
    expect(abril.sentiments.conservadores).toBe(38);
    expect(abril.sentiments.retornados).toBe(42);
    expect(abril.flags.precLegadoGuerra).toBe(0);
    expect(abril.flags.precLegadoDivida).toBe(0);
    expect(abril.flags.precLegitimidade).toBe(58);
    expect(abril.flags.precTesouroSaudavel).toBe(true);
    expect(abril.flags.precGuerraPerdida).toBeUndefined();
    expect(isValidGameState(abril)).toBe(true);

    const democracia = afterReport(
      legacyReportState({
        flags: {
          finalEleicoes: true,
          moreiraApoiado: true,
          alfabetizacao: true,
          aberturaUniversitaria: true,
          autonomiaAceite: true,
          dialogoOnu: true,
          moreiraMantido: true,
          req_escola_sim: true,
          req_estudantes_sim: true,
          consultaNacional1963: true,
          autonomia1963: true,
          amnistia1963: true,
          req_professores_sim: true,
          quadriculaGuine: true,
          dialogoMocambique1964: true,
          abertura1965: true,
          aldeamentosMocambique: true,
        },
      }),
    );
    expect(democracia.flags.precChegada).toBe('democracia');
    expect(democracia.sentiments.republicanos).toBe(62);
    expect(democracia.sentiments.conservadores).toBe(38);
    expect(democracia.flags.precLegitimidade).toBe(67);
    expect(democracia.flags.precTesouroSaudavel).toBe(true);

    const punho = afterReport(
      legacyReportState({
        flags: {
          finalResistir: true,
          linhaFirme1963: true,
          recusaOua: true,
          recusa183: true,
          ofensivaGuine: true,
          delgadoPropaganda: true,
          orgulhosamente1965: true,
          recusaSancoesRodesia: true,
        },
      }),
    );
    expect(punho.phase).toBe('epilogue');
    expect(punho.endingId).toBe('punho');
    expect(punho.turn).toBe(29);

    const junta = afterReport(legacyReportState({ flags: { finalResistir: true } }));
    expect(junta.phase).toBe('epilogue');
    expect(junta.endingId).toBe('junta');
  });

  it('resolves PREC periods politically: requests, currents, reports, delayed letters and validation', () => {
    const start = afterReport(legacyReportState());
    expect(start.phase).toBe('briefing');
    let s = enterScenes(start, 30);
    expect(s.phase).toBe('scene');
    expect(s.sceneQueue).toEqual(['p30_junta', 'p30_majoria_silencio']);
    expect(currentScene(s)?.id).toBe('p30_junta');
    s = chooseOption(s, 'governo_amplo');
    expect(s.flags.prec30governo).toBe('amplo');
    s = advanceScene(s);
    s = chooseOption(s, 'compromisso_belém');
    expect(s.phase).toBe('scene');
    s = advanceScene(s);
    expect(s.phase).toBe('warroom');
    expect(validateOrders(s, emptyOrders()).length).toBeGreaterThan(0);
    const bad = { ...answerAll(s), contingente: 7 };
    expect(validateOrders(s, bad)).toEqual([]);
    const before = { ...s.sentiments };
    const o = answerAll(s, (id) => (id === 'req_prec_pcp' ? 'incluir' : PREC_ANSWERS[id]));
    expect(validateOrders(s, o)).toEqual([]);
    const res = resolveTurn(s, o);
    expect(res.report.title).toContain('Relatório do período');
    expect(res.report.narrative.join(' ')).toContain('Decisões do período');
    expect(res.report.narrative.join(' ')).toContain('Sentimentos históricos:');
    expect(res.state.sentiments.republicanos).toBeGreaterThan(before.republicanos - 1);
    expect(res.state.flags.ans_req_prec_pcp).toBe('incluir');
    expect(res.report.press.length).toBeGreaterThanOrEqual(3);
    expect(driftEra1974Sentiments({ meters: res.state.meters, flags: { precNoveVitoria: true } }).republicanos).toBeGreaterThan(0);
    expect(driftEra1974Sentiments({ meters: res.state.meters, flags: { precPoderPopular: true } }).comunistas).toBeGreaterThan(0);
    expect(res.state.meters.economia).toBeGreaterThanOrEqual(0);
    expect(res.state.meters.economia).toBeLessThanOrEqual(100);
    expect(isValidGameState(res.state)).toBe(true);
    const next = afterReport(res.state);
    expect(next.phase).toBe('briefing');
    expect(next.turn).toBe(31);
    expect(next.inbox.some((i) => i.requestId === 'req_prec_pcp' && i.title === 'O Governo incluiu o PCP')).toBe(true);
    expect(next.inbox.some((i) => i.requestId === 'req_prec_descolonizacao' && i.title.includes('Argel'))).toBe(true);
    expect(isValidGameState(next)).toBe(true);
  });

  it('authors four complete PREC alternative events that trigger by currents and fire once', () => {
    expect(PREC_ALT_SCENES).toHaveLength(4);
    const ids = new Set(ERA1974_SENTIMENTS.sentiments.map((s) => s.id));
    for (const sc of PREC_ALT_SCENES) {
      expect(sc.turn).toBe(ALT_SCENE_TURN);
      expect(sceneById(sc.id)).toBe(sc);
      expect(sc.blocks.length).toBeGreaterThanOrEqual(4);
      expect(sc.choices).toHaveLength(3);
      expect(sc.fromTurn).toBeGreaterThanOrEqual(31);
      expect(sc.toTurn).toBeLessThanOrEqual(34);
      expect(sc.eyebrow).toContain('Acontecimento alternativo');
      for (const c of sc.choices) {
        expect(c.outcome.length).toBeGreaterThan(60);
        for (const key of Object.keys(c.effects?.sentiments ?? {})) expect(ids.has(key)).toBe(true);
        expect(Object.keys(c.effects?.flags ?? {}).some((f) => f.startsWith('prec'))).toBe(true);
      }
    }
    const cases: { id: string; turn: number; setup: (s: GameState) => void }[] = [
      {
        id: 'prec_restauracao',
        turn: 32,
        setup: (s) => {
          s.sentiments.monarquicos = 40;
          s.sentiments.conservadores = 50;
          s.meters.autoridade = 40;
        },
      },
      {
        id: 'prec_ordem_conservadora',
        turn: 32,
        setup: (s) => {
          s.sentiments.catolicos = 62;
          s.sentiments.conservadores = 50;
          s.sentiments.retornados = 46;
        },
      },
      {
        id: 'prec_republica_popular',
        turn: 32,
        setup: (s) => {
          s.sentiments.comunistas = 60;
          s.flags.precReformaAgraria = true;
        },
      },
      {
        id: 'prec_guerra_civil',
        turn: 33,
        setup: (s) => {
          s.sentiments.comunistas = 56;
          s.sentiments.conservadores = 54;
          s.meters.ordem = 45;
        },
      },
    ];
    expect(cases.map((c) => c.id).sort()).toEqual(PREC_ALT_SCENES.map((s) => s.id).sort());
    for (const c of cases) {
      const s = precState(c.turn);
      c.setup(s);
      expect(altScenesForTurn(PREC_ALT_SCENES, s, c.turn).map((sc) => sc.id), `not reachable: ${c.id}`).toContain(c.id);
      const beforeWindow = precState(30);
      c.setup(beforeWindow);
      expect(altScenesForTurn(PREC_ALT_SCENES, beforeWindow, 30)).toHaveLength(0);
      s.playedScenes = [...s.playedScenes, c.id];
      expect(altScenesForTurn(PREC_ALT_SCENES, s, c.turn)).toHaveLength(0);
    }
    const s = precState(33);
    s.sentiments.comunistas = 56;
    s.sentiments.conservadores = 54;
    s.meters.ordem = 45;
    const queue = scenesForTurn(s, 33);
    expect(queue[0].id).toBe('prec_guerra_civil');
    const entered = enterScenes(s, 33);
    expect(entered.sceneQueue[0]).toBe('prec_guerra_civil');
    expect(isValidGameState(entered)).toBe(true);
    const chosen = chooseOption(entered, 'unidade_nacional');
    expect(chosen.flags.precUnidadeNacional).toBe(true);
    expect(isValidGameState(entered)).toBe(true);
  });

  it('makes all five post-PREC ending families computable, translated and selectable', () => {
    const base = precState(34);
    const cases: { id: PrecEndingId; flags: Record<string, boolean>; sentiments?: Record<string, number> }[] = [
      { id: 'democracia1976', flags: { precNoveVitoria: true, precConstituicaoCompromisso: true, precEleicoes1976: true } },
      { id: 'republica-popular', flags: { precPoderPopular: true } },
      { id: 'republica-popular', flags: { precRadicaisVitoria: true } },
      { id: 'ordem-conservadora', flags: { precOrdemRestaurada: true } },
      { id: 'ordem-conservadora', flags: { precConstituicaoConservadora: true } },
      { id: 'guerra-civil', flags: { precLeiMarcial: true } },
      { id: 'guerra-civil', flags: { precMobilizacaoEsquerda: true, precApoioNorte: true } },
      { id: 'presidencialismo-spinolista', flags: { precCoroaAceita: true } },
      { id: 'presidencialismo-spinolista', flags: { precPresidenteForte: true } },
      { id: 'presidencialismo-spinolista', flags: { precNoveVitoria: true, precPresidenteForte: true } },
      { id: 'republica-popular', flags: { precNoveVitoria: true, precConstituicaoRevolucionaria: true } },
      { id: 'republica-popular', flags: { precEleicoesAdiadas: true } },
      {
        id: 'democracia1976',
        flags: { precNoveVitoria: true, precEleicoesAdiadas: true, precEleicoes1976: true, precConstituicaoCompromisso: true },
      },
    ];
    for (const c of cases) {
      const s: GameState = {
        ...base,
        flags: { ...base.flags, ...c.flags },
        sentiments: { ...base.sentiments, ...(c.sentiments ?? {}) },
      };
      expect(computePrecEndingId(s), JSON.stringify(c.flags)).toBe(c.id);
    }
    expect(computePrecEndingId(base)).toBe('presidencialismo-spinolista');
    expect(new Set(PREC_ENDING_IDS)).toEqual(
      new Set(['democracia1976', 'republica-popular', 'ordem-conservadora', 'guerra-civil', 'presidencialismo-spinolista']),
    );
    for (const id of PREC_ENDING_IDS) {
      const def = PREC_ENDINGS[id];
      expect(def.title.length).toBeGreaterThan(5);
      expect(def.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(def.seeds.length).toBeGreaterThanOrEqual(3);
      const viaGet = getEnding(id, { ...base, flags: { ...base.flags, precCoroaAceita: true } });
      expect(viaGet.title.length).toBeGreaterThan(5);
      expect(getPrecEnding(id, base).paragraphs.length).toBeGreaterThanOrEqual(2);
      const clean = endingInLang(getEnding(id, { ...base, flags: { precAtivo: true } }), id, 'en');
      expect(clean.translated, `missing EN ending ${id}`).toBe(true);
      expect(clean.ending.title.length).toBeGreaterThan(5);
      const withExtra = endingInLang(
        getEnding(id, { ...base, flags: { ...base.flags, marVerdeFeito: true, marVerdeExposto: true } }),
        id,
        'en',
      );
      expect(withExtra.ending.seeds.length).toBeGreaterThan(clean.ending.seeds.length);
      expect(withExtra.translated).toBe(false);
    }
  });

  it('plays all five PREC periods to a pluralist democracy ending with consistent moderate choices', () => {
    const start = afterReport(legacyReportState());
    const end = playPrec(start);
    expect(end.phase).toBe('epilogue');
    expect(end.turn).toBe(34);
    expect(end.endingId).toBe('democracia1976');
    expect(end.reports).toHaveLength(5);
    expect(end.flags.precChegada).toBe('abril');
    expect(end.flags.precNoveVitoria).toBe(true);
    expect(end.flags.precConstituicaoCompromisso).toBe(true);
    expect(end.flags.precEleicoes1976).toBe(true);
    expect(isValidGameState(end)).toBe(true);
    const def = getEnding('democracia1976', end);
    expect(def.title).toBe('A República dos Cravos');
    expect(def.paragraphs.join(' ')).toContain('1976');
    for (const id of PREC_ENDING_IDS) {
      expect(isValidGameState({ ...end, endingId: id })).toBe(true);
    }
    expect(isValidGameState({ ...end, endingId: 'inventado' })).toBe(false);
    expect(isValidGameState({ ...end, endingId: null })).toBe(false);
  });

  it('validates era-specific sentiments and PREC endings in saves', () => {
    const s = precState(31);
    expect(isValidGameState(s)).toBe(true);
    const missing: GameState = { ...s, sentiments: { ...s.sentiments } };
    delete missing.sentiments.comunistas;
    expect(isValidGameState(missing)).toBe(false);
    const legacyKeys: GameState = {
      ...s,
      sentiments: { nacionalistas: 58, catolicos: 52, africanistas: 48, republicanos: 30, socialistas: 24, monarquicos: 26 },
    };
    expect(isValidGameState(legacyKeys)).toBe(false);
    expect(isValidGameState({ ...s, sentiments: { ...s.sentiments, comunistas: 101 } })).toBe(false);
    expect(isValidGameState({ ...s, turn: 35 })).toBe(false);
    expect(SCENES.some((x) => x.id === 'p_santa_maria' && x.turn === -1)).toBe(true);
  });
  it('resolves contradictory PREC flag families last-choice-wins without clearing same-side synonyms', () => {
    const apply = (initial: Record<string, boolean>, incoming: Record<string, boolean>) =>
      applyEffect({ ...precState(34), flags: { precAtivo: true, precChegada: 'abril', ...initial } }, { flags: incoming }).flags;
    let f = apply({ precConstituicaoCompromisso: true }, { precConstituicaoConservadora: true });
    expect(f.precConstituicaoCompromisso).toBeUndefined();
    expect(f.precConstituicaoConservadora).toBe(true);
    f = apply({ precConstituicaoConservadora: true }, { precConstituicaoRevolucionaria: true });
    expect(f.precConstituicaoConservadora).toBeUndefined();
    expect(f.precConstituicaoRevolucionaria).toBe(true);
    f = apply({ precCamposRetornados: true }, { precAcolhimentoRetornados: true, precIntegracaoRetornados: true });
    expect(f.precCamposRetornados).toBeUndefined();
    expect(f.precAcolhimentoRetornados).toBe(true);
    expect(f.precIntegracaoRetornados).toBe(true);
    f = apply(
      { precIntegracaoRetornados: true, precAcolhimentoRetornados: true },
      { precCamposRetornados: true },
    );
    expect(f.precIntegracaoRetornados).toBeUndefined();
    expect(f.precAcolhimentoRetornados).toBeUndefined();
    expect(f.precCamposRetornados).toBe(true);
    f = apply({ precGovernoPS: true, precRespeitarEleicoes: true }, { precPoderPartilhado: true, precPartilhaPoder: true });
    expect(f.precGovernoPS).toBeUndefined();
    expect(f.precRespeitarEleicoes).toBeUndefined();
    expect(f.precPoderPartilhado).toBe(true);
    expect(f.precPartilhaPoder).toBe(true);
    f = apply({ precPoderPartilhado: true, precPartilhaPoder: true }, { precFrentePopular: true });
    expect(f.precPoderPartilhado).toBeUndefined();
    expect(f.precPartilhaPoder).toBeUndefined();
    expect(f.precFrentePopular).toBe(true);
    f = apply({ precEleicoes1976: true }, { precTutelaMilitar: true });
    expect(f.precEleicoes1976).toBeUndefined();
    expect(f.precTutelaMilitar).toBe(true);
    f = apply({ precTutelaMilitar: true }, { precPresidenteForte: true });
    expect(f.precTutelaMilitar).toBeUndefined();
    expect(f.precPresidenteForte).toBe(true);
    f = apply({ precFirmezaDemocratica: true, precLegalidadeDemocratica: true }, { precEstadoEmergencia: true });
    expect(f.precFirmezaDemocratica).toBeUndefined();
    expect(f.precLegalidadeDemocratica).toBeUndefined();
    expect(f.precEstadoEmergencia).toBe(true);
    f = apply({ precEstadoSitio: true }, { precEstadoEmergencia: true });
    expect(f.precEstadoSitio).toBe(true);
    expect(f.precEstadoEmergencia).toBe(true);
    f = apply({ precEstadoSitio: true, precEstadoEmergencia: true }, { precMobilizacaoEsquerda: true });
    expect(f.precEstadoSitio).toBeUndefined();
    expect(f.precEstadoEmergencia).toBeUndefined();
    expect(f.precMobilizacaoEsquerda).toBe(true);
    f = apply({ precProtecaoIgreja: true }, { precPactoNorte: true });
    expect(f.precProtecaoIgreja).toBeUndefined();
    expect(f.precPactoNorte).toBe(true);
    f = apply({ precProtecaoIgreja: true, precPactoNorte: true }, { precRepressaoNorte: true });
    expect(f.precProtecaoIgreja).toBeUndefined();
    expect(f.precPactoNorte).toBeUndefined();
    expect(f.precRepressaoNorte).toBe(true);
    f = apply({ precNoveVitoria: true }, { precNoveNegociado: true });
    expect(f.precNoveVitoria).toBeUndefined();
    expect(f.precNoveNegociado).toBe(true);
    f = apply({ precNoveNegociado: true }, { precRadicaisVitoria: true });
    expect(f.precNoveNegociado).toBeUndefined();
    expect(f.precRadicaisVitoria).toBe(true);
    f = apply({ precSpinolaForte: true }, { precSpinolaCaiu: true });
    expect(f.precSpinolaForte).toBeUndefined();
    expect(f.precSpinolaCaiu).toBe(true);
    f = apply({ precSpinolaCaiu: true }, { precCostaGomes: true });
    expect(f.precSpinolaCaiu).toBeUndefined();
    expect(f.precCostaGomes).toBe(true);
    f = apply({ precNacionalizacao: true }, { prec11MarModerado: true });
    expect(f.precNacionalizacao).toBeUndefined();
    expect(f.prec11MarModerado).toBe(true);
    f = apply({ precNacionalizacao: true, prec11MarModerado: true }, { precCopconForte: true });
    expect(f.precNacionalizacao).toBeUndefined();
    expect(f.prec11MarModerado).toBeUndefined();
    expect(f.precCopconForte).toBe(true);
  });

  it('keeps compatible PREC scene/request synonyms and separate levers coherent', () => {
    const retornados = playPrecPeriod(
      precState(32),
      { p32_descolonizacao: 'integrar' },
      { req_prec_retornados: 'acolher' },
    );
    expect(retornados.flags.precIntegracaoRetornados).toBe(true);
    expect(retornados.flags.precAcolhimentoRetornados).toBe(true);
    expect(retornados.flags.precCamposRetornados).toBeUndefined();
    const retornadosReport = retornados.reports[retornados.reports.length - 1].narrative.join(' ');
    expect(retornadosReport).toContain('centros de acolhimento');
    expect(retornadosReport).not.toContain('centros de triagem e campos temporários');
    const retornadosSeeds = getPrecEnding('democracia1976', retornados).seeds.join(' ');
    expect(retornadosSeeds).toContain('plano nacional');
    expect(retornadosSeeds).not.toContain('campos temporários');

    const governo = playPrecPeriod(
      precState(32),
      { p32_constituinte: 'respeitar_urnas' },
      { req_prec_resultados: 'governar_ps' },
    );
    expect(governo.flags.precGovernoPS).toBe(true);
    expect(governo.flags.precRespeitarEleicoes).toBe(true);
    expect(governo.flags.precPoderPartilhado).toBeUndefined();
    expect(governo.flags.precPartilhaPoder).toBeUndefined();
    const governoReport = governo.reports[governo.reports.length - 1].narrative.join(' ');
    expect(governoReport).toContain('resultado das urnas foi respeitado');
    expect(governoReport).not.toContain('partilhou o poder');

    const governoInverso = playPrecPeriod(
      precState(32),
      { p32_constituinte: 'partilhar_poder' },
      { req_prec_resultados: 'partilhar' },
    );
    expect(governoInverso.flags.precPartilhaPoder).toBe(true);
    expect(governoInverso.flags.precPoderPartilhado).toBe(true);
    expect(governoInverso.flags.precGovernoPS).toBeUndefined();
    expect(governoInverso.flags.precRespeitarEleicoes).toBeUndefined();
    const governoInversoReport = governoInverso.reports[governoInverso.reports.length - 1].narrative.join(' ');
    expect(governoInversoReport).toContain('Governo partilhou o poder');
    expect(governoInversoReport).not.toContain('resultado das urnas foi respeitado');

    const verao = playPrecPeriod(
      precState(33),
      { p33_verao_quente: 'mobilizar_esquerda' },
      { req_prec_verao: 'mobilizar' },
    );
    expect(verao.flags.precMobilizacaoEsquerda).toBe(true);
    expect(verao.flags.precFirmezaDemocratica).toBeUndefined();
    expect(verao.flags.precLegalidadeDemocratica).toBeUndefined();
    const veraoReport = verao.reports[verao.reports.length - 1].narrative.join(' ');
    expect(veraoReport).toContain('Trabalhadores e milícias de esquerda mobilizaram-se');
    expect(veraoReport).not.toContain('defendeu a legalidade democrática');

    const emergencia = playPrecPeriod(
      precState(33),
      { p33_verao_quente: 'estado_sitio' },
      { req_prec_verao: 'emergencia' },
    );
    expect(emergencia.flags.precEstadoSitio).toBe(true);
    expect(emergencia.flags.precEstadoEmergencia).toBe(true);
    expect(emergencia.reports[emergencia.reports.length - 1].narrative.join(' ')).toContain(
      'estado de emergência e as tropas ocuparam o Norte',
    );

    const constituicao = playPrecPeriod(
      precState(34),
      { p34_constituicao: 'constituicao_revisao' },
      { req_prec_constituicao: 'revisao' },
    );
    expect(constituicao.flags.precConstituicaoConservadora).toBe(true);
    expect(constituicao.flags.precConstituicaoRevolucionaria).toBeUndefined();
    expect(computePrecEndingId(constituicao)).toBe('ordem-conservadora');
    const constituicaoReport = constituicao.reports[constituicao.reports.length - 1].narrative.join(' ');
    expect(constituicaoReport).toContain('revisão conservadora');
    expect(constituicaoReport).not.toContain('transição para o socialismo');

    const presidencia = playPrecPeriod(
      precState(34),
      { p34_eleicoes_1976: 'presidente_forte_1976' },
      { req_prec_presidencia: 'presidente' },
    );
    expect(presidencia.flags.precPresidenteForte).toBe(true);
    expect(presidencia.flags.precEleicoes1976).toBeUndefined();
    const presidenciaReport = presidencia.reports[presidencia.reports.length - 1].narrative.join(' ');
    expect(computePrecEndingId(presidencia)).toBe('presidencialismo-spinolista');
    expect(presidenciaReport).toContain('poderes excepcionais');
    expect(presidenciaReport).not.toContain('democracia nasce de fachada');
    expect(presidenciaReport).not.toContain('votou nas primeiras legislativas livres');

    const tutela = playPrecPeriod(
      precState(34),
      { p34_eleicoes_1976: 'tutela_militar' },
      { req_prec_presidencia: 'tutela' },
    );
    expect(tutela.flags.precTutelaMilitar).toBe(true);
    expect(tutela.flags.precEleicoes1976).toBeUndefined();
    expect(computePrecEndingId(tutela)).toBe('presidencialismo-spinolista');
    const tutelaReport = tutela.reports[tutela.reports.length - 1].narrative.join(' ');
    expect(tutelaReport).toContain('democracia nasce de fachada');
    expect(tutelaReport).not.toContain('votou nas primeiras legislativas livres em cinquenta anos');
  });

  it('keeps the t30 government composition and PCP request as separate compatible levers', () => {
    const excluded = playPrecPeriod(
      precState(30),
      { p30_junta: 'governo_moderado' },
      { req_prec_pcp: 'excluir' },
    );
    expect(excluded.flags.precPcpFora).toBe(true);
    expect(excluded.flags.precPcpNoGoverno).toBeUndefined();
    expect(excluded.flags.prec30governo).toBe('moderado');
    const excludedReport = excluded.reports[excluded.reports.length - 1].narrative.join(' ');
    expect(excludedReport).toContain('tomou posse sem o PCP');
    expect(excludedReport).not.toContain('tomou posse com ministros comunistas');

    const included = playPrecPeriod(
      precState(30),
      { p30_junta: 'governo_amplo' },
      { req_prec_pcp: 'incluir' },
    );
    expect(included.flags.precPcpNoGoverno).toBe(true);
    expect(included.flags.precPcpFora).toBeUndefined();
    expect(included.flags.prec30governo).toBe('amplo');
    const includedReport = included.reports[included.reports.length - 1].narrative.join(' ');
    expect(includedReport).toContain('tomou posse com ministros comunistas');
    expect(includedReport).not.toContain('tomou posse sem o PCP');
  });

  it('keeps t31 political, economy and security levers coherent when compatible', () => {
    const frozen = playPrecPeriod(
      precState(31),
      { p31_onze_marco: 'militarizar_11_marco' },
      { req_prec_economia: 'travar' },
    );
    expect(frozen.flags.precReformaTravada).toBe(true);
    expect(frozen.flags.precCopconForte).toBe(true);
    expect(frozen.flags.precNacionalizacao).toBeUndefined();
    expect(frozen.flags.prec11MarModerado).toBeUndefined();
    const frozenReport = frozen.reports[frozen.reports.length - 1].narrative.join(' ');
    expect(frozenReport).toContain('As nacionalizações e a reforma agrária foram suspensas');
    expect(frozenReport).not.toContain('A resposta ao 11 de Março foi a nacionalização da banca');
    expect(frozenReport).not.toContain('nacionalizações limitadas');

    const moderated = playPrecPeriod(
      precState(31),
      { p31_onze_marco: 'moderar_11_marco' },
      { req_prec_economia: 'moderar', req_prec_seguranca: 'limitar' },
    );
    expect(moderated.flags.prec11MarModerado).toBe(true);
    expect(moderated.flags.precReformaModerada).toBe(true);
    expect(moderated.flags.precCopconLimitado).toBe(true);
    expect(moderated.flags.precNacionalizacao).toBeUndefined();
    const moderatedReport = moderated.reports[moderated.reports.length - 1].narrative.join(' ');
    expect(moderatedReport).toContain('nacionalizações limitadas');
    expect(moderatedReport).toContain('O COPCON ficou submetido ao Conselho da Revolução');
    expect(moderatedReport).not.toContain('A resposta ao 11 de Março foi a nacionalização da banca');
    expect(moderatedReport).not.toContain('As nacionalizações e a reforma agrária foram suspensas');

    const dissolved = playPrecPeriod(
      precState(31),
      { p31_onze_marco: 'moderar_11_marco' },
      { req_prec_seguranca: 'dissolver', req_prec_economia: 'moderar' },
    );
    expect(dissolved.flags.precCopconDissolvido).toBe(true);
    expect(dissolved.flags.precCopconForte).toBeUndefined();
    const dissolvedReport = dissolved.reports[dissolved.reports.length - 1].narrative.join(' ');
    expect(dissolvedReport).toContain('As forças irregulares do COPCON foram dissolvidas');
    expect(dissolvedReport).not.toContain('COPCON ganharam iniciativa');

    const limited = playPrecPeriod(
      precState(31),
      { p31_onze_marco: 'moderar_11_marco' },
      { req_prec_seguranca: 'limitar', req_prec_economia: 'moderar' },
    );
    expect(limited.flags.precCopconLimitado).toBe(true);
    expect(limited.flags.precCopconForte).toBeUndefined();
    const limitedReport = limited.reports[limited.reports.length - 1].narrative.join(' ');
    expect(limitedReport).toContain('O COPCON ficou submetido ao Conselho da Revolução');
    expect(limitedReport).not.toContain('COPCON ganharam iniciativa');
  });

  it('guards PREC extra epilogue seeds by ending family and keeps legacy theatre seeds in PREC epilogues', () => {
    const base = precState(34);
    const contested = {
      ...base,
      flags: {
        ...base.flags,
        precChegada: 'democracia',
        precPcpNoGoverno: true,
        precIntegracaoRetornados: true,
        precCoroaAceita: true,
        precConstituicaoConservadora: true,
        precEleicoes1976: true,
      },
    };
    expect(computePrecEndingId(contested)).toBe('ordem-conservadora');
    const ordemSeeds = getPrecEnding('ordem-conservadora', contested).seeds.join(' ');
    expect(ordemSeeds).not.toContain('Coroa voltou');
    expect(ordemSeeds).not.toContain('democracia de 1976 não nasceu do nada');
    expect(ordemSeeds).not.toContain('plano nacional');
    expect(ordemSeeds).not.toContain('PCP entrou');

    const crownCompromise = {
      ...base,
      flags: {
        ...base.flags,
        precChegada: 'democracia',
        precPcpNoGoverno: true,
        precIntegracaoRetornados: true,
        precCoroaAceita: true,
        precConstituicaoCompromisso: true,
        precEleicoes1976: true,
      },
    };
    expect(computePrecEndingId(crownCompromise)).toBe('presidencialismo-spinolista');
    const crownSeeds = getPrecEnding('presidencialismo-spinolista', crownCompromise).seeds.join(' ');
    expect(crownSeeds).toContain('A Coroa voltou a sentar-se no Palácio');
    expect(crownSeeds).not.toContain('democracia de 1976 não nasceu do nada');
    expect(crownSeeds).not.toContain('plano nacional');
    expect(crownSeeds).not.toContain('PCP entrou');

    const civilWar = {
      ...base,
      flags: {
        ...base.flags,
        precChegada: 'abril',
        precPcpNoGoverno: true,
        precIntegracaoRetornados: true,
        precCoroaAceita: true,
        precLeiMarcial: true,
      },
    };
    expect(computePrecEndingId(civilWar)).toBe('guerra-civil');
    const civilSeeds = getPrecEnding('guerra-civil', civilWar).seeds.join(' ');
    expect(civilSeeds).not.toContain('Coroa voltou');
    expect(civilSeeds).not.toContain('O 25 de Abril de 1974 abriu a porta');
    expect(civilSeeds).not.toContain('plano nacional');
    expect(civilSeeds).not.toContain('PCP entrou');

    const democracy = {
      ...base,
      flags: {
        ...base.flags,
        precChegada: 'democracia',
        precPcpNoGoverno: true,
        precIntegracaoRetornados: true,
      },
    };
    const democracySeeds = getPrecEnding('democracia1976', democracy).seeds.join(' ');
    expect(democracySeeds).toContain('democracia de 1976 não nasceu do nada');
    expect(democracySeeds).toContain('plano nacional');
    expect(democracySeeds).toContain('PCP entrou');

    const withLegacy = {
      ...base,
      flags: {
        ...base.flags,
        marVerdeFeito: true,
        marVerdeExposto: true,
        noGordioFeito: true,
        maroscaFeita: true,
        maroscaExposta: true,
        sucessor1968: 'caetano',
      },
    };
    const legacySeeds = getEnding('democracia1976', withLegacy).seeds.join(' ');
    expect(legacySeeds).toContain('Mar Verde libertou 26 prisioneiros');
    expect(legacySeeds).toContain('Nó Górdio');
    expect(legacySeeds).toContain('Wiriyamu');
    expect(legacySeeds).toContain('sucessor nomeado por Américo Tomás');
  });

  it('lets a national unity pact avoid the civil-war spiral in the PREC ending resolution', () => {
    const base = precState(34);
    const unity = {
      ...base,
      flags: {
        ...base.flags,
        precUnidadeNacional: true,
        precMobilizacaoEsquerda: true,
        precApoioNorte: true,
      },
    };
    expect(computePrecEndingId(unity)).not.toBe('guerra-civil');
    expect(computePrecEndingId(unity)).toBe('presidencialismo-spinolista');
    const unityPositive = {
      ...unity,
      flags: {
        ...unity.flags,
        precNoveVitoria: true,
        precEleicoes1976: true,
        precConstituicaoCompromisso: true,
      },
    };
    expect(computePrecEndingId(unityPositive)).toBe('democracia1976');
    const unityWithOrder = {
      ...unity,
      flags: { ...unity.flags, precOrdemRestaurada: true },
    };
    expect(computePrecEndingId(unityWithOrder)).toBe('ordem-conservadora');
  });

  it('makes church protection a reachable conservative-order trigger without the unreachable double flag', () => {
    const protectedState = {
      ...precState(34),
      sentiments: { ...precState(34).sentiments, catolicos: 60 },
      flags: { precAtivo: true, precChegada: 'abril', precProtecaoIgreja: true },
    };
    expect(computePrecEndingId(protectedState)).toBe('ordem-conservadora');
    const repressedState = {
      ...protectedState,
      flags: { precAtivo: true, precChegada: 'abril', precRepressaoNorte: true },
    };
    expect(computePrecEndingId(repressedState)).toBe('presidencialismo-spinolista');
  });

  it('requires positive democratic choices and a legitimate legacy for democracia1976, otherwise falls back by currents', () => {
    const withFlags = (
      flags: Record<string, boolean | number | string>,
      sentiments?: Record<string, number>,
    ): GameState => {
      const base = precState(34);
      return { ...base, flags: { ...base.flags, ...flags }, sentiments: { ...base.sentiments, ...(sentiments ?? {}) } };
    };
    const positive = {
      precNoveVitoria: true,
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
    };
    expect(computePrecEndingId(withFlags(positive))).toBe('democracia1976');
    expect(computePrecEndingId(withFlags({ ...positive, precNoveNegociado: true, precNoveVitoria: false }))).toBe(
      'democracia1976',
    );
    expect(computePrecEndingId(withFlags({ ...positive, precGuerraPerdida: true }))).not.toBe('democracia1976');
    expect(computePrecEndingId(withFlags({ ...positive, precCriseFinanceira: true }))).not.toBe('democracia1976');
    expect(computePrecEndingId(withFlags({ ...positive, precLegitimidade: 54 }))).not.toBe('democracia1976');
    expect(computePrecEndingId(withFlags({ ...positive, precLegitimidade: 55 }))).toBe('democracia1976');
    expect(
      computePrecEndingId(withFlags({ precConstituicaoCompromisso: true, precEleicoes1976: true })),
    ).not.toBe('democracia1976');
    expect(computePrecEndingId(withFlags({ ...positive, precNoveVitoria: false }))).not.toBe('democracia1976');
    expect(computePrecEndingId(withFlags({ ...positive, precEleicoes1976: false }))).not.toBe('democracia1976');
    expect(
      computePrecEndingId(
        withFlags({ ...positive, precConstituicaoCompromisso: false, precConstituicaoRevolucionaria: true }),
      ),
    ).toBe('republica-popular');
    expect(
      computePrecEndingId(
        withFlags({ ...positive, precConstituicaoCompromisso: false, precConstituicaoConservadora: true }),
      ),
    ).toBe('ordem-conservadora');
    expect(
      computePrecEndingId(
        withFlags({
          precConstituicaoCompromisso: true,
          precEleicoes1976: true,
          precTutelaMilitar: true,
          precNoveVitoria: true,
        }),
      ),
    ).toBe('presidencialismo-spinolista');

    const base = precState(34);
    expect(computePrecEndingId(base)).toBe('presidencialismo-spinolista');
    expect(computePrecEndingId({ ...base, sentiments: { ...base.sentiments, conservadores: 50 } })).toBe(
      'ordem-conservadora',
    );
    expect(
      computePrecEndingId({
        ...base,
        sentiments: { ...base.sentiments, catolicos: 66, conservadores: 46, comunistas: 40 },
      }),
    ).toBe('ordem-conservadora');
    expect(
      computePrecEndingId({
        ...base,
        sentiments: { ...base.sentiments, conservadores: 30, catolicos: 40, comunistas: 50 },
      }),
    ).toBe('republica-popular');
    expect(
      computePrecEndingId({
        ...base,
        sentiments: { ...base.sentiments, conservadores: 30, catolicos: 40, comunistas: 30 },
      }),
    ).toBe('presidencialismo-spinolista');
  });

  it('resolves autogestao, martial law and locked-path settlement contradictions coherently', () => {
    const base = precState(34);
    const positive = { precNoveVitoria: true, precConstituicaoCompromisso: true, precEleicoes1976: true };
    const flags = (extra: Record<string, boolean | number | string>) => ({
      ...base,
      flags: { ...base.flags, ...extra },
    });
    expect(computePrecEndingId(flags({ precAutogestao: true, ...positive }))).toBe('guerra-civil');
    expect(computePrecEndingId(flags({ precLeiMarcial: true }))).toBe('guerra-civil');
    expect(computePrecEndingId(flags({ precLeiMarcial: true, ...positive }))).toBe('democracia1976');
    expect(
      computePrecEndingId(flags({ precLeiMarcial: true, precConstituicaoConservadora: true, precEleicoes1976: true })),
    ).toBe('ordem-conservadora');
    expect(
      computePrecEndingId(
        flags({ precLeiMarcial: true, precConstituicaoRevolucionaria: true, precEleicoes1976: true }),
      ),
    ).toBe('republica-popular');
    expect(computePrecEndingId(flags({ precLeiMarcial: true, precTutelaMilitar: true }))).toBe(
      'presidencialismo-spinolista',
    );

    expect(
      precPathAt34(flags({ precProtecaoIgreja: true, precOrdemRestaurada: true })),
    ).toBe('ordem-conservadora');
    const normalized: Record<string, boolean | number | string> = {
      precAtivo: true,
      precChegada: 'abril',
      precCaminho: 'ordem-conservadora',
      precProtecaoIgreja: true,
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
    };
    normalizePrecFinalFlags(normalized);
    expect(normalized.precConstituicaoCompromisso).toBeUndefined();
    expect(normalized.precEleicoes1976).toBeUndefined();
    expect(normalized.precConstituicaoConservadora).toBe(true);
    expect(computePrecEndingId({ ...base, flags: normalized })).toBe('ordem-conservadora');
    const positiveLocked: Record<string, boolean | number | string> = {
      precAtivo: true,
      precChegada: 'abril',
      precCaminho: 'ordem-conservadora',
      precNoveVitoria: true,
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
      precLegitimidade: 80,
    };
    normalizePrecFinalFlags(positiveLocked);
    expect(positiveLocked.precConstituicaoCompromisso).toBe(true);
    expect(positiveLocked.precEleicoes1976).toBe(true);
    expect(computePrecEndingId({ ...base, flags: positiveLocked })).toBe('democracia1976');
  });

  it('keeps a recorded path coherent through the final period (no last-period flip on locked paths)', () => {
    const locked = {
      ...precState(34),
      sentiments: { ...precState(34).sentiments, catolicos: 60 },
      flags: { precAtivo: true, precChegada: 'abril', precProtecaoIgreja: true },
    };
    const swapped = playPrecPeriod(
      locked,
      { p34_constituicao: 'constituicao_revolucionaria' },
      { req_prec_constituicao: 'revolucionaria' },
    );
    expect(swapped.flags.precCaminho).toBe('ordem-conservadora');
    expect(swapped.flags.precConstituicaoConservadora).toBe(true);
    expect(swapped.flags.precConstituicaoRevolucionaria).toBeUndefined();
    expect(swapped.flags.precEleicoes1976).toBeUndefined();
    expect(computePrecEndingId(swapped)).toBe('ordem-conservadora');
    const reportText = swapped.reports[swapped.reports.length - 1].narrative.join(' ');
    expect(reportText).toContain('revisão conservadora');
    expect(reportText).not.toContain('transição para o socialismo');
    expect(reportText).not.toContain('Eleições livres e Governo constitucional');
    expect(reportText).not.toContain('Constituição de compromisso: conquistas de Abril');
    expect(reportText).toContain('Eleições adiadas ou limitadas');

    const positive = playPrecPeriod(
      { ...locked, flags: { ...locked.flags, precNoveVitoria: true, precLegitimidade: 80 } },
      { p34_constituicao: 'constituicao_compromisso' },
      { req_prec_constituicao: 'compromisso', req_prec_presidencia: 'eleicoes' },
    );
    expect(positive.flags.precConstituicaoCompromisso).toBe(true);
    expect(positive.flags.precEleicoes1976).toBe(true);
    expect(computePrecEndingId(positive)).toBe('democracia1976');
    const positiveText = positive.reports[positive.reports.length - 1].narrative.join(' ');
    expect(positiveText).toContain('votou nas primeiras legislativas livres');
    expect(positiveText).toContain('Eleições livres e Governo constitucional');
  });

  it('open-path currents outcome (ordem) does not print a compromise-constitution narrative', () => {
    const state = {
      ...precState(34),
      sentiments: { ...precState(34).sentiments, conservadores: 55, catolicos: 60 },
      flags: {
        ...precState(34).flags,
        precConstituicaoCompromisso: true,
        precEleicoes1976: true,
      },
    };
    expect(computePrecEndingId(state)).toBe('ordem-conservadora');
    const text = precReportNarrative(state, []).join(' ');
    expect(text).not.toContain('texto de compromisso');
    expect(text).toContain('revisão conservadora');
    expect(text).not.toContain('votou nas primeiras legislativas livres');
  });

  it('inherits war collapse, debt and a healthy treasury into PREC currents and flags', () => {
    const initial = createInitialState();
    const collapsed = afterReport(
      legacyReportState({
        flags: {},
        theatres: {
          ...initial.theatres,
          angola: { ...initial.theatres.angola, controlo: 8, guerrilha: 100, apoio: 4 },
        },
      }),
    );
    expect(collapsed.flags.precGuerraPerdida).toBe(true);
    expect(Number(collapsed.flags.precLegadoGuerra)).toBeGreaterThan(30);
    expect(Number(collapsed.flags.precLegitimidade)).toBeLessThan(55);
    expect(collapsed.sentiments.republicanos).toBeLessThan(50);
    expect(collapsed.sentiments.conservadores).toBeGreaterThan(38);
    expect(collapsed.sentiments.comunistas).toBeGreaterThan(44);

    const bankrupt = afterReport(
      legacyReportState({
        flags: { finalEntrega: true, criseTesouro: true },
        reservas: -5965,
      }),
    );
    expect(bankrupt.flags.precChegada).toBe('abril');
    expect(bankrupt.flags.precCriseFinanceira).toBe(true);
    expect(Number(bankrupt.flags.precLegadoDivida)).toBe(100);
    expect(Number(bankrupt.flags.precLegitimidade)).toBeLessThan(55);
    expect(bankrupt.sentiments.conservadores).toBeGreaterThan(38);
    expect(bankrupt.sentiments.comunistas).toBeGreaterThan(44);

    const healthy = afterReport(legacyReportState({ flags: {}, reservas: 4000 }));
    expect(healthy.flags.precTesouroSaudavel).toBe(true);
    expect(healthy.flags.precGuerraPerdida).toBeUndefined();
    expect(healthy.flags.precCriseFinanceira).toBeUndefined();
    expect(Number(healthy.flags.precLegitimidade)).toBeGreaterThanOrEqual(55);
  });
});


describe('PREC locked-path final report coherence (Game Tester Part IV M1)', () => {
  const base = precState(34);
  const withFlags = (extra: Record<string, boolean | number | string>) => ({
    ...base,
    flags: { ...base.flags, ...extra },
  });

  it('guerra-civil locked path report describes crisis, not free elections', () => {
    const state = withFlags({
      precCaminho: 'guerra-civil',
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
    });
    normalizePrecFinalFlags(state.flags);
    expect(computePrecEndingId(state)).toBe('guerra-civil');
    const text = precReportNarrative(state, []).join(' ');
    expect(text).not.toContain('realizaram-se em liberdade');
    expect(text).not.toContain('Governo eleito tomou posse');
    expect(text).toContain('não conseguiu aprovar uma Constituição');
    expect(text).toContain('Não houve eleições livres');
  });

  it('republica-popular locked path report describes postponed/subordinated elections', () => {
    const state = withFlags({
      precCaminho: 'republica-popular',
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
    });
    normalizePrecFinalFlags(state.flags);
    expect(computePrecEndingId(state)).toBe('republica-popular');
    const text = precReportNarrative(state, []).join(' ');
    expect(text).not.toContain('realizaram-se em liberdade');
    expect(text).not.toContain('Governo eleito tomou posse');
    expect(text).toContain('poder popular');
    expect(text).toContain('transição para o socialismo');
  });

  it('ordem-conservadora locked path report describes limited elections and strong government', () => {
    const state = withFlags({
      precCaminho: 'ordem-conservadora',
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
    });
    normalizePrecFinalFlags(state.flags);
    expect(computePrecEndingId(state)).toBe('ordem-conservadora');
    const text = precReportNarrative(state, []).join(' ');
    expect(text).toContain('revisão conservadora');
    expect(text).toContain('eleições foram adiadas ou limitadas');
    expect(text).not.toContain('realizaram-se em liberdade');
  });

  it('presidencialismo locked path report describes a tutelary constitution', () => {
    const state = withFlags({
      precCaminho: 'presidencialismo-spinolista',
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
    });
    normalizePrecFinalFlags(state.flags);
    expect(computePrecEndingId(state)).toBe('presidencialismo-spinolista');
    const text = precReportNarrative(state, []).join(' ');
    expect(text).toContain('outorgada ou aprovada sob tutela');
    expect(text).toContain('poderes excepcionais');
    expect(text).not.toContain('texto de compromisso');
  });

  it('martial law followed by a positive democratic settlement drops the state-of-exception warning', () => {
    const state = withFlags({
      precCaminho: 'guerra-civil',
      precLeiMarcial: true,
      precNoveVitoria: true,
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
      precLegitimidade: 80,
    });
    normalizePrecFinalFlags(state.flags);
    expect(state.flags.precLeiMarcial).toBeUndefined();
    expect(computePrecEndingId(state)).toBe('democracia1976');
    const warnings = precReportWarnings(state).join(' ');
    expect(warnings).not.toContain('estado de excepção');
    const text = precReportNarrative(state, []).join(' ');
    expect(text).toContain('votou nas primeiras legislativas livres');
  });
});
