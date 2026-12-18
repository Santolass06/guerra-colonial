import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createInitialState, sceneById } from '../src/sim/engine';
import { getBriefing } from '../src/content/era1961/briefings';
import { REQUESTS } from '../src/content/era1961/requests';
import { privateEpilogue } from '../src/content/era1961/private';
import { EN_BRIEFINGS, EN_REQUESTS, EN_ROLES, EN_SCENES, sceneInLang } from '../src/content/era1961/en';
import { PREC_SCENES } from '../src/content/era1974/scenes';
import { PREC_BRIEFINGS } from '../src/content/era1974/briefings';
import { getPrecEnding } from '../src/content/era1974/endings';
import { precReportNarrative } from '../src/content/era1974/reports';
import type { GameState } from '../src/sim/types';

const OWNED_FILES = [
  'src/content/era1961/scenes.ts',
  'src/content/era1961/briefings.ts',
  'src/content/era1961/requests.ts',
  'src/content/era1961/interludes.ts',
  'src/content/era1961/private.ts',
  'src/content/era1961/endings.ts',
  'src/content/era1961/en.ts',
  'src/content/era1974/scenes.ts',
  'src/content/era1974/briefings.ts',
  'src/content/era1974/requests.ts',
  'src/content/era1974/reports.ts',
  'src/content/era1974/endings.ts',
];

const FORBIDDEN_PHRASES = [
  'légitimité',
  'approfondir',
  'receptionam',
  'a reconhecimento',
  'não Abril',
  'not April',
  'O calendário histórico',
  'historical calendar',
  'chega ao fim do ano',
  'ponto de decisão',
  'decision point',
  'não a garantia de um resultado',
  'not a guarantee of a result',
  'sem antecipar o resultado',
  'without anticipating the result',
  'não está dado como consumado',
  'not given as settled',
];

function stateAt(turn: number, flags: GameState['flags'] = {}): GameState {
  return {
    ...createInitialState(),
    phase: 'briefing',
    turn,
    flags: { precAtivo: true, precChegada: 'abril', ...flags },
  };
}

function visibleBlocks(id: string, state: GameState, lang: 'pt' | 'en'): string {
  const scene = sceneById(id);
  if (!scene) throw new Error(`missing scene ${id}`);
  const localized = sceneInLang(scene, lang).scene;
  return localized.blocks
    .filter((block) => !block.when || block.when(state))
    .map((block) => block.text)
    .join(' ');
}

function ptSceneBlocks(id: string): string {
  const scene = sceneById(id);
  if (!scene) throw new Error(`missing scene ${id}`);
  return scene.blocks.map((block) => block.text).join(' ');
}

describe('content prose and historical residuals', () => {
  it('contains no foreign words, pre-choice meta prose or living-Salazar epilogue lines', () => {
    const hits: string[] = [];
    for (const file of OWNED_FILES) {
      const text = readFileSync(file, 'utf8');
      for (const phrase of FORBIDDEN_PHRASES) {
        if (text.includes(phrase)) hits.push(`${file}: ${phrase}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('puts the PS and PPD exit from Government on 10 July in scene and briefing', () => {
    const scenePt = ptSceneBlocks('p33_verao_quente');
    const sceneEn = EN_SCENES.p33_verao_quente.blocks.join(' ');
    expect(scenePt).toContain('A 10 de Julho, o PS e os ministros do PPD');
    expect(scenePt).not.toContain('PPD a 17');
    expect(sceneEn).toContain('On 10 July the PS and the PPD ministers');
    expect(sceneEn).not.toContain('17 July');

    const briefPt = PREC_BRIEFINGS[2].items[2].text;
    const briefEn = EN_BRIEFINGS[32]?.items?.[2]?.text ?? '';
    expect(briefPt).toContain('A 10 de Julho, o PS e os ministros do PPD');
    expect(briefPt).not.toContain('a 17');
    expect(briefEn).toContain('On 10 July the PS and the PPD ministers');
    expect(briefEn).not.toContain('17 July');
  });

  it('keeps the non-postponed Constitution debate open before the choice and path-specific after it', () => {
    const open = stateAt(34);
    const openPt = visibleBlocks('p34_constituicao', open, 'pt');
    const openEn = visibleBlocks('p34_constituicao', open, 'en');
    for (const phrase of ['compromisso', 'aprova a Constituição', 'O texto entra em vigor', 'texto final é um compromisso']) {
      expect(openPt).not.toContain(phrase);
    }
    for (const phrase of ['compromise', 'approves the Constitution', 'enters into force']) {
      expect(openEn).not.toContain(phrase);
    }
    expect(openPt).toContain('2 de Abril de 1976');
    expect(openPt).toContain('23 de Julho de 1976');
    expect(openEn).toContain('2 April 1976');
    expect(openEn).toContain('23 July 1976');

    const scene = sceneById('p34_constituicao')!;
    const outcomes = Object.fromEntries(scene.choices.map((choice) => [choice.id, choice.outcome]));
    expect(outcomes.constituicao_compromisso).toContain('texto de compromisso');
    expect(outcomes.constituicao_revolucionaria).toContain('transição para o socialismo');
    expect(outcomes.constituicao_revisao).toContain('revisão');
    expect(new Set(Object.values(outcomes)).size).toBe(3);

    const postponed = stateAt(34, { precEleicoesAdiadas: true });
    const postponedPt = visibleBlocks('p34_constituicao', postponed, 'pt');
    expect(postponedPt).not.toContain('Constituinte aprova');
    expect(postponedPt).toContain('23 de Julho de 1976');

    const revolutionary = stateAt(34, {
      precConstituicaoRevolucionaria: true,
      precEleicoes1976: true,
      precNoveVitoria: true,
    });
    expect(precReportNarrative(revolutionary, []).join(' ')).toContain('transição para o socialismo');
    expect(JSON.stringify(getPrecEnding('republica-popular', revolutionary))).toContain('transição para o socialismo');
  });

  it('keeps the 1976 election opening neutral before the choice and leaves July 1976 clarity to outcomes', () => {
    const open = stateAt(34);
    const openPt = visibleBlocks('p34_eleicoes_1976', open, 'pt');
    const openEn = visibleBlocks('p34_eleicoes_1976', open, 'en');
    for (const phrase of ['O PS vence', 'PS vence', 'Mário Soares', 'Ramalho Eanes é eleito', '27 de Junho', '23 de Julho de 1976', 'I Governo Constitucional']) {
      expect(openPt).not.toContain(phrase);
    }
    for (const phrase of ['The PS wins', 'PS wins', 'Mário Soares', 'Ramalho Eanes is elected', '27 June', '23 July 1976', 'First Constitutional Government']) {
      expect(openEn).not.toContain(phrase);
    }
    const outcome = sceneById('p34_eleicoes_1976')!.choices.find((choice) => choice.id === 'eleicoes_1976')!.outcome;
    expect(outcome).toContain('23 de Julho de 1976');
    expect(outcome).toContain('I Governo Constitucional');
    expect(EN_SCENES.p34_eleicoes_1976.choices.eleicoes_1976.outcome).toContain('23 July 1976');
    expect(EN_SCENES.p34_eleicoes_1976.choices.eleicoes_1976.outcome).toContain('First Constitutional Government');

    const postponed = stateAt(34, { precEleicoesAdiadas: true });
    expect(visibleBlocks('p34_eleicoes_1976', postponed, 'pt')).not.toContain('O PS vence');
    expect(visibleBlocks('p34_eleicoes_1976', postponed, 'pt')).not.toContain('Mário Soares');
    expect(visibleBlocks('p34_eleicoes_1976', postponed, 'en')).not.toContain('The PS wins');
  });

  it('frames late and PREC private epilogues after Salazar’s death in 1970', () => {
    const fresh = createInitialState();
    const prec: GameState = {
      ...fresh,
      phase: 'epilogue',
      turn: 34,
      endingId: 'democracia1976',
      flags: { priv_t3: 'semana', priv_t4: 'despedida', priv_t5: 'ceia', priv_t23: 'verdade' },
    };
    const precText = privateEpilogue(prec);
    expect(precText).not.toContain('chega ao fim do ano');
    expect(precText).not.toContain('Salazar chega');
    expect(precText).not.toContain('a casa é povoada');
    expect(precText).toContain('27 de Julho de 1970');
    expect(precText).toContain('1974');
    for (const name of ['D. Emília', 'Dr. Antero', 'D. Helena', 'Sr. Rebelo']) {
      expect(precText).toContain(name);
    }

    const legacy: GameState = {
      ...fresh,
      phase: 'epilogue',
      turn: 29,
      endingId: 'punho',
      flags: { priv_t3: 'semana', priv_t4: 'despedida' },
    };
    const legacyText = privateEpilogue(legacy);
    expect(legacyText).not.toContain('chega ao fim do ano');
    expect(legacyText).toContain('27 de Julho de 1970');
    expect(legacyText).toContain('mapa das ruas de Lisboa');
  });

  it('corrects historical residuals: Law 7/74 period, Sector F, Guinea effectives, flood deaths and Deslandes', () => {
    expect(PREC_BRIEFINGS[0].edition).toContain('abril — setembro de 1974');
    expect(PREC_BRIEFINGS[0].edition).not.toContain('maio de 1974');
    expect(PREC_BRIEFINGS[0].items[1].text).toContain('27 de Julho');
    const en30 = EN_BRIEFINGS[30]!;
    expect(en30.edition).toContain('April — September 1974');
    expect(en30.edition).not.toContain('May 1974');
    expect(en30.items![1].text).toContain('27 July');

    const briefing6 = getBriefing(createInitialState(), 6);
    expect(briefing6.memoParagraphs.join(' ')).toContain('pouco mais de cinco mil homens');
    expect(briefing6.memoParagraphs.join(' ')).not.toContain('dois mil homens');
    expect(EN_BRIEFINGS[6]!.memoParagraphs!.join(' ')).toContain('five thousand');
    expect(EN_BRIEFINGS[6]!.memoParagraphs!.join(' ')).not.toContain('two thousand');
    const titePt = ptSceneBlocks('t6_tite');
    expect(titePt).toContain('cerca de cinco mil homens');
    expect(titePt).not.toContain('dois mil homens');
    expect(EN_SCENES.t6_tite.blocks[1]).toContain('about five thousand men');
    expect(EN_SCENES.t6_tite.blocks[1]).not.toContain('two thousand');
    const codexPt = readFileSync('src/content/era1961/codex.ts', 'utf8');
    const codexEn = readFileSync('src/content/era1961/enCodex.ts', 'utf8');
    expect(codexPt).toContain('pouco mais de cinco mil homens no início de 1963');
    expect(codexPt).not.toContain('pouco mais de dois mil homens em 1963');
    expect(codexEn).toContain('just over five thousand men in early 1963');
    expect(codexEn).not.toContain('just over two thousand men in 1963');

    const floodsPt = ptSceneBlocks('t20_cheias');
    expect(floodsPt).toContain('talvez até setecentas');
    expect(floodsPt).not.toContain('mais de setecentas');
    expect(EN_SCENES.t20_cheias.blocks.join(' ')).toContain('up to seven hundred');
    expect(EN_SCENES.t20_cheias.blocks.join(' ')).not.toContain('more than seven hundred');

    const briefing20 = JSON.stringify(getBriefing(createInitialState(), 20));
    expect(briefing20).toContain('propõe a criação do Sector F');
    expect(briefing20).not.toContain('criou o Sector F');
    const en20 = JSON.stringify(EN_BRIEFINGS[20]);
    expect(en20).toContain('proposes creating Sector F');
    expect(en20).not.toContain('created Sector F');

    const request = REQUESTS.find((item) => item.id === 'req_final_deslandes')!;
    expect(request.turn).toBe(5);
    expect(request.from).toBe('Coronel Silvino Silvério Marques');
    expect(request.portrait).toBe('silvino');
    expect(request.role).toBe('Governador-Geral nomeado de Angola');
    expect(EN_ROLES[request.role]).toBe('Governor-General designate of Angola');
    expect(request.options.map((option) => option.id)).toEqual(['sim', 'parcial', 'nao']);
    expect(request.options.map((option) => option.cost)).toEqual([135, 70, 0]);
    expect(request.letter.join(' ')).toContain('nomeado');
    expect(EN_REQUESTS.req_final_deslandes.letter.join(' ')).toContain('appointed');

    const school = REQUESTS.find((item) => item.id === 'req_escola')!;
    expect(school.options.find((option) => option.id === 'nao')?.label).toBe('Recusar — não é prioridade');
    expect(EN_REQUESTS.req_escola.options.nao.label).toBe('Refuse — it is not a priority');
    expect(PREC_SCENES.some((scene) => scene.id === 'p34_constituicao')).toBe(true);
  });

  it('keeps turn-report narrative consistent with the corrected Guinea and Sector F briefings', () => {
    const engine = readFileSync('src/sim/engine.ts', 'utf8');
    expect(engine).toContain('Com pouco mais de cinco mil homens');
    expect(engine).not.toContain('Com pouco mais de dois mil homens');
    expect(engine).toContain('propõe a criação do Sector F, em Tete');
    expect(engine).not.toContain('cria o Sector F, em Tete');
  });
});
