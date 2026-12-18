import { describe, expect, it } from 'vitest';
import {
  afterReport,
  advanceScene,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  resolveTurn,
  sceneById,
  validateOrders,
} from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { PREC_SCENES } from '../src/content/era1974/scenes';
import { INTERLUDES } from '../src/content/era1961/interludes';
import { PREC_REQUESTS } from '../src/content/era1974/requests';
import { precReportNarrative, precReportPress } from '../src/content/era1974/reports';
import { PREC_ENDING_IDS, getPrecEnding } from '../src/content/era1974/endings';
import { EN_SCENES, endingInLang, sceneInLang } from '../src/content/era1961/en';
import { GUIDED_SCENE_CHOICES } from '../src/content/guided';
import type { GameState } from '../src/sim/types';

function narrationState(turn: number, flags: Record<string, boolean | number | string> = {}): GameState {
  return {
    ...createInitialState(),
    phase: 'briefing',
    turn,
    flags: { precAtivo: true, precChegada: 'abril', ...flags },
    playedScenes: ['p_santa_maria'],
  };
}

function playPeriod(
  state: GameState,
  scenePicks: Record<string, string>,
  requestPicks: Record<string, string> = {},
): GameState {
  let current = enterScenes(state, state.turn);
  let guard = 0;
  while (current.phase === 'scene') {
    const scene = currentScene(current);
    if (!scene) throw new Error('scene phase without scene');
    const pick = scenePicks[scene.id] ?? scene.choices[0].id;
    current = chooseOption(current, pick);
    current = advanceScene(current);
    if (++guard > 20) throw new Error('stuck in PREC scenes');
  }
  const orders = emptyOrders();
  for (const request of requestsForTurn(state.turn)) {
    orders.answers[request.id] = requestPicks[request.id] ?? request.options[0].id;
  }
  expect(validateOrders(current, orders)).toEqual([]);
  return resolveTurn(current, orders).state;
}

function visibleBlocks(id: string, state: GameState, lang: 'pt' | 'en' = 'pt'): string {
  const scene = sceneById(id);
  expect(scene, `missing scene ${id}`).toBeDefined();
  const localized = sceneInLang(scene!, lang).scene;
  return localized.blocks
    .filter((block) => !block.when || block.when(state))
    .map((block) => block.text)
    .join(' ');
}

function visibleSceneText(id: string, state: GameState, lang: 'pt' | 'en' = 'pt'): string {
  const scene = sceneById(id);
  expect(scene, `missing scene ${id}`).toBeDefined();
  const localized = sceneInLang(scene!, lang).scene;
  const blocks = localized.blocks
    .filter((block) => !block.when || block.when(state))
    .map((block) => block.text)
    .join(' ');
  const choices = localized.choices
    .map((choice) => [choice.label, choice.outcome, choice.aideLine ?? ''].join(' '))
    .join(' ');
  const interlude = lang === 'en' ? EN_SCENES[id]?.interlude?.line ?? '' : INTERLUDES[id]?.line ?? '';
  return [blocks, choices, interlude].join(' ');
}

const POSTPONED_FORBIDDEN_PT = [
  '91,7%',
  'O PS é o partido mais votado',
  'O PS foi o partido mais votado',
  'O PS vence',
  'o País votou nas primeiras',
  'Governo eleito tomou posse',
  'Portugal vota nas primeiras eleições',
  'Mário Soares toma posse',
  'forma o I Governo Constitucional',
  'As eleições realizaram-se',
  'A 2 de Abril de 1976, a Assembleia Constituinte aprova',
  'O texto entra em vigor',
];

const POSTPONED_FORBIDDEN_EN = [
  '91.7%',
  'The PS is the most voted party',
  'The PS was the most voted party',
  'The PS wins',
  'the country voted in the first',
  'The elected Government',
  'Portugal votes in the first free',
  'Mário Soares takes office',
  'forms the First Constitutional Government',
  'The elections took place',
  'On 2 April 1976, the Constituent Assembly approves',
  'the text enters into force',
];

describe('PREC alternative-path narration', () => {
  it('keeps 25 November neutral before the choice and gives the radical path its own aide line', () => {
    const state = narrationState(33, { precRadicaisVitoria: true });
    const opening = visibleBlocks('p33_25_novembro', state);
    for (const phrase of ['pára-quedistas renderam-se', 'COPCON é dissolvido', 'COPCON está a ser dissolvido', 'Nove controlam Lisboa']) {
      expect(opening).not.toContain(phrase);
    }
    const interlude = INTERLUDES.p33_25_novembro.line;
    expect(interlude).not.toContain('renderam-se');
    expect(interlude).not.toContain('dissolvido');

    const scene = sceneById('p33_25_novembro')!;
    const radical = scene.choices.find((choice) => choice.id === 'apoiar_radicais')!;
    const radicalText = `${radical.aideLine ?? ''} ${radical.outcome}`;
    expect(radicalText).toContain('COPCON');
    expect(radicalText).not.toContain('renderam-se');
    expect(radicalText).not.toContain('dissolvid');
    const english = EN_SCENES.p33_25_novembro.choices.apoiar_radicais;
    expect(english.aideLine).toBeDefined();
    expect(`${english.aideLine} ${english.outcome}`).not.toContain('surrender');
    expect(`${english.aideLine} ${english.outcome}`).not.toContain('dissolved');

    const canonical = scene.choices.find((choice) => choice.id === 'nove_vitoria')!;
    expect(canonical.aideLine).toContain('renderam-se');
    expect(canonical.aideLine).toContain('dissolvido');
    for (const precScene of PREC_SCENES) {
      for (const choice of precScene.choices) {
        if (choice.aideLine) expect(EN_SCENES[precScene.id].choices[choice.id].aideLine, `${precScene.id}:${choice.id}`).toBeDefined();
      }
    }
  });

  it('keeps the Constitution opening and interlude neutral and uses the July 1976 chronology', () => {
    const state = narrationState(34, { precEleicoesAdiadas: true });
    const opening = visibleBlocks('p34_constituicao', state);
    expect(opening).not.toContain('A 2 de Abril de 1976, a Assembleia Constituinte aprova');
    expect(opening).not.toContain('O texto entra em vigor');
    expect(opening).toContain('23 de Julho de 1976');
    const interlude = INTERLUDES.p34_constituicao.line;
    expect(interlude).not.toContain('governar em Abril');
    expect(interlude).toContain('23 de Julho de 1976');
    expect(EN_SCENES.p34_constituicao.interlude?.line).toContain('23 July 1976');
  });

  it('keeps the non-postponed Constitution opening neutral and gives each choice its own path', () => {
    const state = narrationState(34);
    const openingPt = visibleBlocks('p34_constituicao', state, 'pt');
    const openingEn = visibleBlocks('p34_constituicao', state, 'en');
    for (const phrase of ['compromisso', 'aprova a Constituição', 'O texto entra em vigor', 'texto final é um compromisso']) {
      expect(openingPt).not.toContain(phrase);
    }
    for (const phrase of ['compromise', 'approves the Constitution', 'enters into force']) {
      expect(openingEn).not.toContain(phrase);
    }
    expect(openingPt).toContain('2 de Abril de 1976');
    expect(openingPt).toContain('23 de Julho de 1976');
    expect(openingPt).toContain('socialismo');
    expect(openingPt).toContain('revisão conservadora');
    expect(openingEn).toContain('2 April 1976');
    expect(openingEn).toContain('23 July 1976');

    const scene = sceneById('p34_constituicao')!;
    expect(scene.choices.find((c) => c.id === 'constituicao_compromisso')?.outcome).toContain('texto de compromisso');
    expect(scene.choices.find((c) => c.id === 'constituicao_revolucionaria')?.outcome).toContain('transição para o socialismo');
    expect(scene.choices.find((c) => c.id === 'constituicao_revisao')?.outcome).toContain('revisão');

    const revolutionary = narrationState(34, {
      precConstituicaoRevolucionaria: true,
      precEleicoes1976: true,
      precNoveVitoria: true,
    });
    const conservative = narrationState(34, {
      precConstituicaoConservadora: true,
      precEleicoes1976: true,
      precNoveVitoria: true,
    });
    const compromise = narrationState(34, {
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
      precNoveVitoria: true,
      precLegitimidade: 80,
    });
    expect(visibleBlocks('p34_constituicao', revolutionary, 'pt')).not.toMatch(/compromisso/i);
    expect(visibleBlocks('p34_constituicao', revolutionary, 'en')).not.toMatch(/compromise/i);
    expect(precReportNarrative(revolutionary, []).join(' ')).toContain('transição para o socialismo');
    expect(JSON.stringify(getPrecEnding('republica-popular', revolutionary))).toContain('transição para o socialismo');
    expect(precReportNarrative(conservative, []).join(' ')).toContain('revisão conservadora');
    expect(precReportNarrative(compromise, []).join(' ')).toContain('texto de compromisso');
    expect(getPrecEnding('democracia1976', compromise).paragraphs.join(' ')).toContain('23 de Julho de 1976');

    for (const choiceId of ['constituicao_compromisso', 'constituicao_revolucionaria', 'constituicao_revisao']) {
      const flag = {
        constituicao_compromisso: 'precConstituicaoCompromisso',
        constituicao_revolucionaria: 'precConstituicaoRevolucionaria',
        constituicao_revisao: 'precConstituicaoConservadora',
      }[choiceId]!;
      const postponedPath = narrationState(34, { precEleicoesAdiadas: true, [flag]: true });
      const postponedOpening = visibleBlocks('p34_constituicao', postponedPath, 'pt');
      expect(postponedOpening, choiceId).not.toContain('Constituinte aprova');
      expect(postponedOpening, choiceId).not.toContain('entra em vigor');
      expect(postponedOpening, choiceId).toContain('23 de Julho de 1976');
      for (const id of PREC_ENDING_IDS) {
        const report = precReportNarrative(postponedPath, []).join(' ');
        expect(report, `${choiceId}/${id}`).not.toContain('PS venceu');
        const ending = getPrecEnding(id, postponedPath);
        expect(JSON.stringify(ending), `${choiceId}/${id}`).not.toContain('Mário Soares formou');
      }
    }
  });

  it('keeps the non-postponed 1976 election opening neutral and moves results to outcomes and overrides', () => {
    const state = narrationState(34);
    const openingPt = visibleBlocks('p34_eleicoes_1976', state, 'pt');
    const openingEn = visibleBlocks('p34_eleicoes_1976', state, 'en');
    for (const phrase of ['O PS vence', 'PS vence', 'Mário Soares', 'Ramalho Eanes é eleito', '27 de Junho', '23 de Julho de 1976', 'I Governo Constitucional']) {
      expect(openingPt).not.toContain(phrase);
    }
    for (const phrase of ['The PS wins', 'PS wins', 'Mário Soares', 'Ramalho Eanes is elected', '27 June', '23 July 1976', 'First Constitutional Government']) {
      expect(openingEn).not.toContain(phrase);
    }
    const outcome = sceneById('p34_eleicoes_1976')!.choices.find((c) => c.id === 'eleicoes_1976')!.outcome;
    expect(outcome).toContain('23 de Julho de 1976');
    expect(outcome).toContain('I Governo Constitucional');
    expect(EN_SCENES.p34_eleicoes_1976.choices.eleicoes_1976.outcome).toContain('23 July 1976');
    expect(EN_SCENES.p34_eleicoes_1976.choices.eleicoes_1976.outcome).toContain('First Constitutional Government');

    const civilWar = narrationState(34, {
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
      precMobilizacaoEsquerda: true,
      precOrdemRestaurada: true,
    });
    const openingCivil = visibleBlocks('p34_eleicoes_1976', civilWar, 'pt');
    expect(openingCivil).not.toContain('O PS vence');
    expect(openingCivil).not.toContain('Mário Soares');
    const report = precReportNarrative(civilWar, []).join(' ');
    expect(report).toContain('As eleições realizaram-se');
    expect(report).toContain('divide-se');
    expect(report).not.toContain('PS venceu');
    const ending = getPrecEnding('guerra-civil', civilWar);
    expect(ending.paragraphs.join(' ')).toContain('divide-se');
    expect(ending.paragraphs.join(' ')).not.toContain('Mário Soares formou');
  });

  it('does not assert a held election, a PS victory or a formed 1976 Government after postponement', () => {
    const state = narrationState(34, {
      precEleicoesAdiadas: true,
      precGovernoPS: true,
      precRespeitarEleicoes: true,
      precEleicoes1976: true,
      precConstituicaoCompromisso: true,
      precNoveVitoria: true,
      precLegitimidade: 80,
    });
    for (const id of ['p32_constituinte', 'p34_constituicao', 'p34_eleicoes_1976']) {
      const pt = visibleSceneText(id, state, 'pt');
      const en = visibleSceneText(id, state, 'en');
      for (const phrase of POSTPONED_FORBIDDEN_PT) expect(pt, `${id} PT: ${phrase}`).not.toContain(phrase);
      for (const phrase of POSTPONED_FORBIDDEN_EN) expect(en, `${id} EN: ${phrase}`).not.toContain(phrase);
    }

    const request = PREC_REQUESTS.find((item) => item.id === 'req_prec_resultados')!;
    const requestText = JSON.stringify(request);
    expect(requestText).not.toContain('91,7%');
    expect(requestText).not.toContain('O PS foi o partido mais votado');
    expect(requestText).not.toContain('O PS vence');
    expect(requestText).toContain('se foram adiadas');

    const report = precReportNarrative(state, [
      { title: 'O mandato e a Constituinte', answer: 'Dar prioridade ao sufrágio', cost: 0 },
      { title: 'As eleições de 25 de Abril de 1976', answer: 'Eleições livres e Governo constitucional', cost: 0 },
    ]).join(' ');
    for (const phrase of ['PS venceu', 'Portugal votou nas primeiras', 'Mário Soares formou', 'Eleições livres e Governo constitucional', 'As eleições realizaram-se']) {
      expect(report).not.toContain(phrase);
    }
    expect(report).toContain('adiado');
    const press = precReportPress(state).map((item) => item.line).join(' ');
    for (const phrase of ['PS VENCE', 'ELEIÇÕES REALIZAM-SE', 'CONSTITUIÇÃO APROVADA']) {
      expect(press).not.toContain(phrase);
    }

    for (const id of PREC_ENDING_IDS) {
      const ending = getPrecEnding(id, state);
      const english = endingInLang(ending, id, 'en').ending;
      for (const phrase of ['PS venceu', 'Portugal votou nas primeiras', 'Mário Soares formou', 'As eleições realizaram-se']) {
        expect(JSON.stringify(ending), `${id} PT`).not.toContain(phrase);
      }
      for (const phrase of POSTPONED_FORBIDDEN_EN) expect(JSON.stringify(english), `${id} EN: ${phrase}`).not.toContain(phrase);
    }
  });

  it.each([
    ['precReterUltramar', 'reteve', 'retained'],
    ['precReferendoUltramar', 'consulta', 'referendum'],
  ] as const)('acknowledges the %s path instead of asserting completed decolonisation', (flag, ptWord, path) => {
    const state32 = narrationState(32, { [flag]: true });
    const state34 = narrationState(34, { [flag]: true });
    const ptScene = visibleSceneText('p32_descolonizacao', state32, 'pt');
    const enScene = visibleSceneText('p32_descolonizacao', state32, 'en');
    expect(ptScene).toContain(ptWord);
    expect(enScene.length).toBeGreaterThan(100);
    for (const phrase of ['Moçambique é independente', 'A descolonização deixou de ser uma política', 'A descolonização terminou', 'A descolonização completa-se']) {
      expect(ptScene).not.toContain(phrase);
    }
    for (const phrase of ['Mozambique becomes independent', 'Decolonisation is completed', 'decolonisation is complete']) {
      expect(enScene).not.toContain(phrase);
    }

    for (const turn of [32, 34] as const) {
      const state = turn === 32 ? state32 : state34;
      const report = precReportNarrative(state, []).join(' ');
      for (const phrase of ['A descolonização terminou', 'A descolonização completa-se', 'facto consumado']) {
        expect(report).not.toContain(phrase);
      }
      expect(report).toContain(ptWord === 'reteve' ? 'reter' : 'consulta');
    }

    for (const id of PREC_ENDING_IDS) {
      const ending = getPrecEnding(id, state34);
      const english = endingInLang(ending, id, 'en').ending;
      const ptText = JSON.stringify(ending);
      const enText = JSON.stringify(english);
      for (const phrase of ['A descolonização completa-se', 'A descolonização concluiu-se', 'A descolonização terminou']) {
        expect(ptText).not.toContain(phrase);
      }
      for (const phrase of ['Decolonisation is completed', 'Decolonisation is completed by agreement']) {
        expect(enText).not.toContain(phrase);
      }
      expect(ptText).toContain(path === 'retained' ? 'reter' : 'consulta');
    }
  });

  it('keeps the postponed path coherent through an engine playthrough', () => {
    let state = narrationState(32);
    state.guided = true;
    state = playPeriod(
      state,
      {
        p31_pacto_eleicoes: 'adiar_eleicoes',
        p32_constituinte: 'respeitar_urnas',
        p32_descolonizacao: 'integrar',
      },
      { req_prec_resultados: 'governar_ps', req_prec_retornados: 'acolher' },
    );
    expect(state.flags.precEleicoesAdiadas).toBe(true);
    state = afterReport(state);
    state = playPeriod(state, {
      p33_verao_quente: 'defender_legalidade',
      p33_25_novembro: 'nove_vitoria',
    });
    state = afterReport(state);
    state = playPeriod(state, {
      p34_constituicao: 'constituicao_compromisso',
      p34_eleicoes_1976: 'eleicoes_1976',
    }, {
      req_prec_constituicao: 'compromisso',
      req_prec_presidencia: 'eleicoes',
    });
    state = afterReport(state);
    const report = state.reports[state.reports.length - 1].narrative.join(' ');
    expect(report).toContain('adiado');
    expect(report).not.toContain('PS venceu');
    expect(report).not.toContain('Mário Soares formou');
    expect(state.endingId).toBe('democracia1976');
    const endingText = JSON.stringify(getPrecEnding('democracia1976', state));
    expect(endingText).not.toContain('PS venceu');
    expect(endingText).not.toContain('Mário Soares formou');
  });

  it('keeps the canonical negotiated, July 1976 path valid and fully coherent', () => {
    const state = narrationState(34, {
      precArgelLusaka: true,
      precNoveVitoria: true,
      precConstituicaoCompromisso: true,
      precEleicoes1976: true,
      precLegitimidade: 80,
    });
    const report = precReportNarrative(state, []).join(' ');
    expect(report).toContain('23 de Julho de 1976');
    expect(report).toContain('I Governo Constitucional');
    expect(report).toContain('A descolonização terminou');
    const ending = getPrecEnding('democracia1976', state);
    expect(ending.paragraphs.join(' ')).toContain('23 de Julho de 1976');
    expect(ending.seeds.join(' ')).toContain('A descolonização completa-se');
    const english = endingInLang(ending, 'democracia1976', 'en').ending;
    expect(english.paragraphs.join(' ')).toContain('23 July 1976');
    expect(english.seeds.join(' ')).toContain('Decolonisation is completed');

    expect(GUIDED_SCENE_CHOICES.p33_25_novembro).toBe('nove_vitoria');
    expect(GUIDED_SCENE_CHOICES.p34_constituicao).toBe('constituicao_compromisso');
    expect(GUIDED_SCENE_CHOICES.p34_eleicoes_1976).toBe('eleicoes_1976');
    expect(PREC_SCENES).toHaveLength(10);
  });
});
