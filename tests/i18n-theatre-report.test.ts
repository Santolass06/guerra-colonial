import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '../src/i18n';
import {
  THEATRE_REPORT_CONFLICTS,
  THEATRE_REPORT_ENTRIES,
  theatreReportTextInLang,
} from '../src/content/era1961/enTheatreReport';
import { THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { EN_THEATRE } from '../src/content/era1961/theatre/en';
import {
  OP_GRADES,
  exposureRiskFor,
  exposureRoll,
  outcomeTextFor,
  progressLineFor,
} from '../src/sim/theatre';
import {
  afterReport,
  createInitialState,
  emptyOrders,
  nextTheatreCue,
  resolveTurn,
  validateOrders,
} from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { TURN_INFO } from '../src/content/era1961/briefings';
import { buildJournal, buildJournalTurns } from '../src/sim/journal';
import { ReportView } from '../src/ui/ReportView';
import { theatreLiveMessageForState } from '../src/ui/TheatreView';
import type {
  GameState,
  OperationPlan,
  Orders,
  Snapshot,
  TurnReport,
} from '../src/sim/types';

const HARDCODED_PAIRS: [string, string][] = [
  [
    'O que se passou em Tete em Dezembro de 1972 começa a circular em cartas de missionários: a imprensa estrangeira prepara-se para publicar (Internacional −1,2).',
    'What happened in Tete in December 1972 begins to circulate in missionaries’ letters: the foreign press is preparing to publish (International −1.2).',
  ],
  [
    'Mar Verde libertou 26 prisioneiros, mas Sékou Touré sobreviveu e Cabral não estava em Conacri: a OUA e a ONU condenam Portugal (Internacional −1,2).',
    'Mar Verde freed 26 prisoners, but Sékou Touré survived and Cabral was not in Conakry: the OAU and the UN condemn Portugal (International −1.2).',
  ],
  [
    'Mar Verde libertou 26 prisioneiros e a cobertura aguentou-se: não há crédito público nem campanha internacional contra Portugal.',
    'Mar Verde freed 26 prisoners and the cover held: there is no public credit and no international campaign against Portugal.',
  ],
  [
    'Viriato reocupou Nambuangongo, mas a povoação foi encontrada deserta: napalm e operações no Dembos deixaram entre 150 e 300 mil deslocados e as baixas civis nunca foram contadas.',
    'Viriato reoccupied Nambuangongo, but the village was found deserted: napalm and operations in the Dembos left between 150,000 and 300,000 displaced people and civilian casualties were never counted.',
  ],
  [
    'Operação Grifo: a emboscada no corredor do Guileje foi dura — o capitão Luís Tinoco de Faria morreu e três guerrilheiros foram abatidos; sem crédito político.',
    'Operation Grifo: the ambush in the Guileje corridor was harsh — Captain Luís Tinoco de Faria died and three guerrillas were killed; no political credit.',
  ],
  [
    'Nó Górdio tomou os objectivos, mas as bases da FRELIMO estavam abandonadas: a população saiu e a guerrilha desloca-se para Tete.',
    'Nó Górdio took the objectives, but the FRELIMO bases were abandoned: the population left and the guerrilla moves towards Tete.',
  ],
  [
    'Fronteira Norte: a «barragem» contínua nunca foi montada — o terreno, a mata e a falta de homens tornam-na impossível; as buscas a sanzalas e colheitas deixam refugiados pelo caminho.',
    'Northern Frontier: the continuous “barrier” was never mounted — the terrain, the bush and the lack of men make it impossible; searches of sanzalas and crops leave refugees along the way.',
  ],
  [
    'Aldeamentos no Norte: a concentração forçada protege as povoações mas afasta as populações — o apoio popular cai com a coerção, a fome e o abandono.',
    'Aldeamentos in the North: forced concentration protects the villages but drives the populations away — popular support falls with coercion, hunger and abandonment.',
  ],
  [
    'Patrulhas da Guiné: as lanchas e os fuzileiros seguram os rios e as bolanhas, mas as marés, a fronteira aberta e as buscas a canoas e arrozais deixam o PAIGC passar e a população desconfiada.',
    'Guinea patrols: the launches and the marines hold the rivers and the rice flats, but the tides, the open border and the searches of canoes and rice paddies let the PAIGC through and leave the population distrustful.',
  ],
  [
    'Recrutamento local em Angola: o Exército fica mais africano e alivia a metrópole, mas o soldo desigual, a coerção no recrutamento e a violência das Flechas pesam no apoio das populações.',
    'Local recruitment in Angola: the Army becomes more African and relieves the metropole, but unequal pay, coercion in recruitment and the violence of the Flechas weigh on the populations’ support.',
  ],
  [
    'Sector F: Tete e o corredor do Zambeze ficam guarnecidos antes da ofensiva da FRELIMO, mas a frente abre a 8 de Março de 1968 e Cahora Bassa só começa em 1969; o reordenamento das populações do Zambeze vai pesar no apoio.',
    'Sector F: Tete and the Zambezi corridor are garrisoned before the FRELIMO offensive, but the front opens on 8 March 1968 and Cahora Bassa only begins in 1969; the reordering of the Zambezi populations will weigh on support.',
  ],
  [
    'Sector F: o financiamento estrangeiro ligado a Cahora Bassa (Zamco e África do Sul) alivia o Tesouro, mas amarra Portugal ao apartheid e alimenta a campanha internacional contra a barragem.',
    'Sector F: foreign financing linked to Cahora Bassa (Zamco and South Africa) relieves the Treasury, but ties Portugal to apartheid and feeds the international campaign against the dam.',
  ],
];

const FALLBACK_PAIRS: [string, string][] = [
  [
    'A operação permanece sob cobertura; o balanço detalhado fica reservado à verificação.',
    'The operation remains under cover; the detailed assessment is reserved for verification.',
  ],
  [
    'A operação permanece sob cobertura e não há crédito público.',
    'The operation remains under cover and there is no public credit.',
  ],
];

const EN_HIDDEN_PROGRESS = FALLBACK_PAIRS[0][1];
const EN_HIDDEN_OUTCOME = FALLBACK_PAIRS[1][1];

function present(value: string | undefined): value is string {
  return Boolean(value?.trim());
}

function expectedEntries(): { map: Map<string, string>; conflicts: string[] } {
  const map = new Map<string, string>();
  const conflicts: string[] = [];
  const add = (pt: string, en: string | undefined): void => {
    if (!present(en)) return;
    const existing = map.get(pt);
    if (existing === undefined) map.set(pt, en);
    else if (existing !== en) conflicts.push(pt);
  };
  for (const profile of Object.values(THEATRE_PROFILES)) {
    const en = EN_THEATRE[profile.opId];
    expect(en, profile.opId).toBeDefined();
    const secret = profile.secrecy === 'secreta';
    for (const phase of profile.phases) {
      const enPhase = en.phases?.[phase.id];
      for (const grade of OP_GRADES) {
        for (const exposed of [false, true]) {
          const hidden = secret && !exposed;
          const hiddenExposure = hidden && profile.scenes[phase.sceneId]?.kind === 'exposicao';
          const ptTitle = hiddenExposure ? phase.hiddenTitle ?? profile.name : phase.title;
          let enTitle: string | undefined;
          if (hiddenExposure) {
            if (phase.hiddenTitle === undefined) enTitle = en.name;
            else if (present(enPhase?.hiddenTitle)) enTitle = enPhase.hiddenTitle;
          } else if (present(enPhase?.title)) {
            enTitle = enPhase.title;
          }
          const ptProgress = progressLineFor(profile, phase, grade, exposed);
          const publicProgress = enPhase?.progress?.[grade];
          const hiddenProgress = enPhase?.progressHidden?.[grade];
          let enProgress: string | undefined;
          if (hidden) {
            if (present(hiddenProgress)) enProgress = hiddenProgress;
            else if (ptProgress === FALLBACK_PAIRS[0][0]) enProgress = EN_HIDDEN_PROGRESS;
          } else if (present(publicProgress)) {
            enProgress = publicProgress;
          }
          for (const alternate of [false, true]) {
            add(
              `Teatro de Operações — ${profile.name}: ${ptTitle}. ${ptProgress}${alternate ? ' [História alternativa]' : ''}`,
              enTitle === undefined || enProgress === undefined
                ? undefined
                : `Theatre of Operations — ${en.name}: ${enTitle}. ${enProgress}${alternate ? ' [Alternate history]' : ''}`,
            );
          }
          add(
            `${profile.name}: ${ptProgress}`,
            enProgress === undefined ? undefined : `${en.name}: ${enProgress}`,
          );
        }
      }
    }
    for (const grade of OP_GRADES) {
      const ptOutcome = profile.outcomes[grade];
      const enOutcome = en.outcomes?.[grade];
      for (const exposed of [false, true]) {
        const hidden = secret && !exposed;
        const ptText = outcomeTextFor(profile, grade, exposed);
        const publicText = enOutcome?.outcome;
        const hiddenText = enOutcome?.outcomeHidden;
        let enText: string | undefined;
        if (hidden) {
          if (present(hiddenText)) enText = hiddenText;
          else if (ptText === FALLBACK_PAIRS[1][0]) enText = EN_HIDDEN_OUTCOME;
        } else if (present(publicText)) {
          enText = publicText;
        }
        add(
          `${profile.name}: ${ptText}`,
          enText === undefined ? undefined : `${en.name}: ${enText}`,
        );
        if (grade === 'falha') {
          add(
            `${profile.name} falhou: ${ptText}`,
            enText === undefined ? undefined : `${en.name} failed: ${enText}`,
          );
        }
        if (secret) {
          const ptSuffix = exposed
            ? ' A operação foi exposta; a imprensa estrangeira e a ONU preparam-se para actuar.'
            : ' A cobertura aguentou-se; não há crédito público.';
          const enSuffix = exposed
            ? ' The operation was exposed; the foreign press and the UN are preparing to act.'
            : ' The cover held; there is no public credit.';
          add(
            `${profile.name}: ${ptText}${ptSuffix}`,
            enText === undefined ? undefined : `${en.name}: ${enText}${enSuffix}`,
          );
        } else {
          for (const alternate of [false, true]) {
            add(
              `Teatro de Operações — ${profile.name}: ${ptOutcome.title}. ${ptText}${alternate ? ' [História alternativa]' : ''}`,
              !present(enOutcome?.title) || enText === undefined
                ? undefined
                : `Theatre of Operations — ${en.name}: ${enOutcome.title}. ${enText}${alternate ? ' [Alternate history]' : ''}`,
            );
          }
        }
      }
      if (ptOutcome.press !== undefined) add(ptOutcome.press, enOutcome?.press);
    }
    if (secret) {
      const ptCover = profile.coverStory ?? 'sem comentários.';
      const enCover = profile.coverStory === undefined ? 'no comments.' : en.coverStory;
      add(
        `Comunicado oficial — ${profile.name}: ${ptCover}`,
        !present(enCover) ? undefined : `Official communiqué — ${en.name}: ${enCover}`,
      );
    }
  }
  const marVerde = THEATRE_PROFILES['op_mar_verde'];
  const enMarVerde = EN_THEATRE['op_mar_verde'];
  const ptExceptionalHidden = outcomeTextFor(marVerde, 'excepcional', false);
  const enExceptionalHidden = enMarVerde.outcomes?.excepcional?.outcomeHidden;
  add(
    ptExceptionalHidden,
    present(enExceptionalHidden)
      ? enExceptionalHidden
      : ptExceptionalHidden === FALLBACK_PAIRS[1][0] ? EN_HIDDEN_OUTCOME : undefined,
  );
  const ptExceptional = outcomeTextFor(marVerde, 'excepcional', true);
  const enExceptionalValue = enMarVerde.outcomes?.excepcional?.outcome;
  const enExceptional = present(enExceptionalValue) ? enExceptionalValue : undefined;
  add(
    `${ptExceptional} A operação foi exposta; a OUA e a ONU condenam Portugal.`,
    enExceptional === undefined
      ? undefined
      : `${enExceptional} The operation was exposed; the OAU and the UN condemn Portugal.`,
  );
  for (const [pt, en] of [...HARDCODED_PAIRS, ...FALLBACK_PAIRS]) add(pt, en);
  return { map, conflicts };
}

describe('theatre report dictionary parity', () => {
  it('has no conflicting duplicate PT mappings', () => {
    expect(THEATRE_REPORT_CONFLICTS).toEqual([]);
    const { conflicts } = expectedEntries();
    expect(conflicts).toEqual([]);
  });

  it('matches the independently enumerated template dictionary exactly', () => {
    const { map } = expectedEntries();
    expect(map.size).toBeGreaterThan(700);
    const missing = [...map.keys()].filter((key) => !THEATRE_REPORT_ENTRIES.has(key));
    expect(missing).toEqual([]);
    const extra = [...THEATRE_REPORT_ENTRIES.keys()].filter((key) => !map.has(key));
    expect(extra).toEqual([]);
    for (const [pt, en] of map) {
      expect(THEATRE_REPORT_ENTRIES.get(pt), pt.slice(0, 80)).toBe(en);
    }
  });

  it('covers all 54 press lines', () => {
    const pressLines: string[] = [];
    for (const profile of Object.values(THEATRE_PROFILES)) {
      for (const grade of OP_GRADES) {
        const press = profile.outcomes[grade].press;
        if (press !== undefined) pressLines.push(press);
      }
    }
    expect(pressLines).toHaveLength(54);
    for (const line of pressLines) {
      const result = theatreReportTextInLang(line, 'en');
      expect(result.translated, line.slice(0, 80)).toBe(true);
      expect(result.text).not.toBe(line);
    }
  });

  it('translates every hardcoded engine warning and both hidden fallbacks exactly', () => {
    for (const [pt, en] of [...HARDCODED_PAIRS, ...FALLBACK_PAIRS]) {
      expect(theatreReportTextInLang(pt, 'en')).toEqual({ text: en, translated: true });
    }
  });
});

describe('theatreReportTextInLang fallback behaviour', () => {
  it('returns unknown open-ended dynamic text unchanged with translated:false', () => {
    const dynamic = [
      'No terreno, a guerrilha avança pelo mato durante a noite.',
      'Sentimentos históricos: colonos +1,5 · igreja −0,5.',
      `Sector F: danos estimados em ${123} homens no sector ${7}.`,
      'Teatro de Operações — texto aberto que não consta da tabela.',
    ];
    for (const text of dynamic) {
      expect(theatreReportTextInLang(text, 'en')).toEqual({ text, translated: false });
    }
  });

  it('returns the original string with translated:true for PT lang', () => {
    const known = HARDCODED_PAIRS[0][0];
    expect(theatreReportTextInLang(known, 'pt')).toEqual({ text: known, translated: true });
    const unknown = 'Texto dinâmico qualquer.';
    expect(theatreReportTextInLang(unknown, 'pt')).toEqual({ text: unknown, translated: true });
  });
});

function stateAt(turn: number, seed = 1961): GameState {
  const base = createInitialState(seed);
  return { ...base, phase: 'warroom', turn, playedScenes: ['p_santa_maria'] };
}

function ordersFor(
  state: GameState,
  opId: string | null,
  plan?: OperationPlan,
  tweak?: Partial<Orders>,
): Orders {
  const orders = emptyOrders();
  for (const req of requestsForTurn(state.turn)) orders.answers[req.id] = req.options[0].id;
  orders.operacoes = opId ? [opId] : [];
  if (opId && plan) orders.opPlans = { [opId]: plan };
  return { ...orders, ...tweak };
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

const PROFILE_NAMES = Object.values(THEATRE_PROFILES).map((profile) => profile.name);
const HARDCODED_PT = HARDCODED_PAIRS.map(([pt]) => pt);

function isTheatreLine(line: string, paper?: string): boolean {
  if (paper !== undefined) return paper === 'A Hora Nova';
  if (line.startsWith('Teatro de Operações — ')) return true;
  if (line.startsWith('Comunicado oficial — ')) return true;
  if (line.startsWith('História alternativa')) return true;
  if (HARDCODED_PT.includes(line)) return true;
  return PROFILE_NAMES.some(
    (name) => line.startsWith(`${name}: `) || line.startsWith(`${name} falhou: `),
  );
}

function theatreLinesOf(report: TurnReport): string[] {
  return [
    ...report.narrative.filter((line) => isTheatreLine(line)),
    ...report.warnings.filter((line) => isTheatreLine(line)),
    ...report.press.filter((entry) => isTheatreLine(entry.line, entry.paper)).map((entry) => entry.line),
  ];
}

function expectTheatreTranslated(report: TurnReport, min = 1): string[] {
  const lines = theatreLinesOf(report);
  expect(lines.length).toBeGreaterThanOrEqual(min);
  for (const line of lines) {
    expect(theatreReportTextInLang(line, 'en').translated, line.slice(0, 100)).toBe(true);
  }
  return lines;
}

function translatedLines(report: TurnReport): string[] {
  return theatreLinesOf(report).map((line) => theatreReportTextInLang(line, 'en').text);
}

function advanceToNextWarroom(state: GameState): GameState {
  const briefing = nextTheatreCue(afterReport(state));
  return { ...briefing, phase: 'warroom' };
}

describe('real resolveTurn report evidence', () => {
  it('translates the public Tridente launch note and press line', () => {
    const state = stateAt(9);
    const orders = ordersFor(state, 'op_tridente');
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    expect(res.report.narrative.join(' ')).toContain('Teatro de Operações — Operação Tridente');
    const lines = expectTheatreTranslated(res.report, 2);
    const en = translatedLines(res.report);
    expect(en.some((line) => line.startsWith('Theatre of Operations — Operation Tridente'))).toBe(true);
    const pressEn = EN_THEATRE['op_tridente'].outcomes?.historico?.press;
    expect(pressEn).toBeDefined();
    expect(en).toContain(pressEn);
    expect(lines.length).toBeGreaterThanOrEqual(2);
  });

  it('translates the Tridente phase-advance note and name+progress warning on the next turn', () => {
    const state = stateAt(9);
    const res = resolveTurn(state, ordersFor(state, 'op_tridente'));
    const s10 = advanceToNextWarroom(res.state);
    expect(s10.turn).toBe(10);
    const res10 = resolveTurn(s10, ordersFor(s10, null));
    expect(res10.report.warnings.some((w) => w.includes('Tridente'))).toBe(true);
    expectTheatreTranslated(res10.report, 2);
    const en = translatedLines(res10.report);
    expect(en.some((line) => line.startsWith('Theatre of Operations — Operation Tridente'))).toBe(true);
    expect(
      en.some((line) => line.startsWith('Operation Tridente — recapture of the Como islands: ')),
    ).toBe(true);
  });

  it('translates the public alternate-history Tete launch with both Sector F caveats', () => {
    const state = stateAt(21);
    const plan: OperationPlan = { funding: 'estrangeiro', commander: 'sector_f', intel: 'minima' };
    const orders = ordersFor(state, 'op_tete', plan);
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    const progress = res.state.operationProgress.op_tete;
    expect(progress.grade).toBe('historico');
    expect(progress.alternateHistory).toBe(true);
    expect(res.report.warnings).toContain(HARDCODED_PAIRS[10][0]);
    expect(res.report.warnings).toContain(HARDCODED_PAIRS[11][0]);
    expectTheatreTranslated(res.report, 3);
    const en = translatedLines(res.report);
    expect(en).toContain(HARDCODED_PAIRS[10][1]);
    expect(en).toContain(HARDCODED_PAIRS[11][1]);
    const launchPt = res.report.narrative.find(
      (line) => line.startsWith('Teatro de Operações — ') && line.endsWith('[História alternativa]'),
    );
    expect(launchPt).toBeDefined();
    const launchEn = theatreReportTextInLang(launchPt as string, 'en');
    expect(launchEn.translated).toBe(true);
    expect(launchEn.text.endsWith('[Alternate history]')).toBe(true);
  });

  it('translates the discreet Grifo launch and its hardcoded ambush warning', () => {
    const state = stateAt(15);
    const orders = ordersFor(state, 'op_grifo');
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    expect(res.state.operationProgress.op_grifo.grade).toBe('historico');
    expect(res.report.warnings).toContain(HARDCODED_PAIRS[4][0]);
    expectTheatreTranslated(res.report, 2);
    expect(translatedLines(res.report)).toContain(HARDCODED_PAIRS[4][1]);
  });

  it('translates the secret exposed Mar Verde launch: communiqué, exposed note and condemnation warning', () => {
    const state = stateAt(25);
    const orders = ordersFor(state, 'op_mar_verde');
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    const progress = res.state.operationProgress.op_mar_verde;
    expect(progress.grade).toBe('historico');
    expect(progress.exposed).toBe(true);
    expect(res.report.warnings).toContain(HARDCODED_PAIRS[1][0]);
    expectTheatreTranslated(res.report, 3);
    const en = translatedLines(res.report);
    expect(en.some((line) => line.startsWith('Official communiqué — Operation Mar Verde — Conakry: '))).toBe(true);
    expect(
      en.some((line) =>
        line.includes('The operation was exposed; the foreign press and the UN are preparing to act.'),
      ),
    ).toBe(true);
    expect(en).toContain(HARDCODED_PAIRS[1][1]);
  });

  it('translates the secret hidden Mar Verde launch: cover-held note and cover-held warning', () => {
    const plan: OperationPlan = {
      funding: 'reservados',
      commander: 'comando_fuzileiros',
      intel: 'normal',
      cover: 'comercial',
    };
    const state = stateAt(25);
    const orders = ordersFor(state, 'op_mar_verde', plan);
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    const progress = res.state.operationProgress.op_mar_verde;
    expect(progress.grade).toBe('historico');
    expect(progress.exposed).toBe(false);
    expect(res.report.warnings).toContain(HARDCODED_PAIRS[2][0]);
    expectTheatreTranslated(res.report, 3);
    const en = translatedLines(res.report);
    expect(en.some((line) => line.includes('The cover held; there is no public credit.'))).toBe(true);
    expect(en).toContain(HARDCODED_PAIRS[2][1]);
  });

  it('keeps the hidden Mar Verde phase-2 report on the reserved title in PT and EN', () => {
    const plan: OperationPlan = {
      funding: 'reservados',
      commander: 'comando_fuzileiros',
      intel: 'normal',
      cover: 'comercial',
    };
    const state = stateAt(25);
    const launched = resolveTurn(state, ordersFor(state, 'op_mar_verde', plan));
    expect(launched.state.operationProgress.op_mar_verde.exposed).toBe(false);
    const s26 = advanceToNextWarroom(launched.state);
    const resolved = resolveTurn(s26, ordersFor(s26, null));
    const progress = resolved.state.operationProgress.op_mar_verde;
    expect(progress).toMatchObject({ exposed: false, status: 'concluida' });
    const theatre = afterReport(resolved.state);
    expect(theatre.phase).toBe('theatre');
    expect(theatreLiveMessageForState(theatre, 'pt')).toBe('Teatro de Operações: Mar Verde — a cobertura reservada.');
    expect(theatreLiveMessageForState(theatre, 'en')).toBe('Theatre of Operations: Mar Verde — the reserved cover.');
    const note = resolved.report.narrative.find((line) =>
      line.startsWith(`Teatro de Operações — ${THEATRE_PROFILES.op_mar_verde.name}: `),
    );
    expect(note).toBeDefined();
    expect(note).toContain(': A cobertura reservada. ');
    expect(note).not.toContain('O que se soube em Conacri e em Nova Iorque');
    const en = theatreReportTextInLang(note!, 'en');
    expect(en.translated).toBe(true);
    expect(en.text).toContain(': The reserved cover. ');
    expect(en.text).not.toContain('What became known in Conakry and New York');
    expect(en.text).toContain(EN_THEATRE.op_mar_verde.phases!.marverde_eco.progressHidden![progress.grade]);
  });

  it('translates the secret Marosca launch and the delayed turn-28 leak note and warning', () => {
    const state = stateAt(27);
    const orders = ordersFor(state, 'op_marosca');
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    const progress = res.state.operationProgress.op_marosca;
    expect(progress.grade).toBe('historico');
    expect(progress.exposed).toBe(false);
    expectTheatreTranslated(res.report, 2);
    const launchEn = translatedLines(res.report);
    expect(
      launchEn.some((line) => line.startsWith('Official communiqué — Operation Marosca — reprisal in Tete: ')),
    ).toBe(true);
    expect(launchEn.some((line) => line.includes('The cover held; there is no public credit.'))).toBe(true);

    const s28 = advanceToNextWarroom(res.state);
    expect(s28.turn).toBe(28);
    const res28 = resolveTurn(s28, ordersFor(s28, null));
    expect(res28.state.operationProgress.op_marosca.leakedAtTurn).toBe(28);
    expect(res28.report.warnings).toContain(HARDCODED_PAIRS[0][0]);
    expectTheatreTranslated(res28.report, 2);
    const leakEn = translatedLines(res28.report);
    expect(leakEn).toContain(HARDCODED_PAIRS[0][1]);
    expect(
      leakEn.some((line) =>
        line.startsWith('Theatre of Operations — Operation Marosca — reprisal in Tete: The exposure and the inquiry. '),
      ),
    ).toBe(true);
  });

  it('translates the exceptional Mar Verde warning in both exposed and hidden paths', () => {
    const marVerde = THEATRE_PROFILES['op_mar_verde'];
    const plan: OperationPlan = {
      funding: 'estrangeiro',
      commander: 'calvao',
      intel: 'reforcada',
      cover: 'negacao',
    };
    const risk = exposureRiskFor(marVerde, plan);
    const exposedSeed = seedWithRoll('op_mar_verde', plan, (roll) => roll * 100 < risk);
    const hiddenSeed = seedWithRoll('op_mar_verde', plan, (roll) => roll * 100 >= risk);

    const exposed = resolveTurn(stateAt(25, exposedSeed), ordersFor(stateAt(25, exposedSeed), 'op_mar_verde', plan));
    expect(exposed.state.operationProgress.op_mar_verde.grade).toBe('excepcional');
    expect(exposed.state.operationProgress.op_mar_verde.exposed).toBe(true);
    expectTheatreTranslated(exposed.report, 3);
    const exposedEn = translatedLines(exposed.report);
    expect(
      exposedEn.some((line) =>
        line.endsWith('The operation was exposed; the OAU and the UN condemn Portugal.'),
      ),
    ).toBe(true);

    const hidden = resolveTurn(stateAt(25, hiddenSeed), ordersFor(stateAt(25, hiddenSeed), 'op_mar_verde', plan));
    expect(hidden.state.operationProgress.op_mar_verde.grade).toBe('excepcional');
    expect(hidden.state.operationProgress.op_mar_verde.exposed).toBe(false);
    expectTheatreTranslated(hidden.report, 3);
    const hiddenEn = translatedLines(hidden.report);
    expect(hiddenEn.some((line) => line.startsWith('Alternate history: '))).toBe(true);
    expect(hiddenEn.some((line) => line.includes('The cover held; there is no public credit.'))).toBe(true);
  });

  it('translates the hardcoded caveat warnings of the remaining public operations', () => {
    const scenarios: { opId: string; turn: number; tweak?: Partial<Orders>; pairIndex: number }[] = [
      { opId: 'op_norte', turn: 1, tweak: { contingente: 10 }, pairIndex: 3 },
      { opId: 'op_fronteira', turn: 3, tweak: { contingente: 15 }, pairIndex: 6 },
      {
        opId: 'op_aldeamentos',
        turn: 6,
        tweak: { contingente: 15, doutrina: { mobilidade: 40, ocupacao: 40, psicossocial: 20 } },
        pairIndex: 7,
      },
      { opId: 'op_guine_patrulhas', turn: 7, pairIndex: 8 },
      { opId: 'op_africanizacao', turn: 16, tweak: { contingente: 15 }, pairIndex: 9 },
      { opId: 'op_no_gordio', turn: 25, pairIndex: 5 },
    ];
    for (const scenario of scenarios) {
      const state = stateAt(scenario.turn);
      const orders = ordersFor(state, scenario.opId, undefined, scenario.tweak);
      expect(validateOrders(state, orders), scenario.opId).toEqual([]);
      const res = resolveTurn(state, orders);
      const [pt, en] = HARDCODED_PAIRS[scenario.pairIndex];
      expect(res.report.warnings, scenario.opId).toContain(pt);
      expectTheatreTranslated(res.report, 2);
      expect(translatedLines(res.report), scenario.opId).toContain(en);
    }
  });
});

function syntheticSnapshot(state: GameState): Snapshot {
  return {
    reservas: state.reservas,
    meters: { ...state.meters },
    angola: { controlo: 80, guerrilha: 10, apoio: 52, tropas: 5 },
  };
}

function syntheticReport(state: GameState, overrides: Partial<TurnReport>): TurnReport {
  return {
    turn: state.turn,
    periodLabel: TURN_INFO[state.turn]?.period ?? `Turno ${state.turn}`,
    title: 'Relatório de teste',
    narrative: [],
    war: {
      militaresMortos: 1,
      civisMortos: 2,
      guerrilhaMortos: 3,
      controloDelta: 0.5,
      guerrilhaDelta: -0.5,
      apoioDelta: 0.25,
      tropas: 5,
    },
    before: syntheticSnapshot(state),
    after: syntheticSnapshot(state),
    press: [],
    warnings: [],
    ...overrides,
  };
}

function renderReport(lang: 'pt' | 'en', state: GameState, report: TurnReport): string {
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      lang,
      children: createElement(ReportView, { state, report, onNext: () => undefined }),
    }),
  );
}

function unescapeHtml(html: string): string {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

describe('ReportView theatre localisation', () => {
  const tridente = THEATRE_PROFILES['op_tridente'];
  const enTridente = EN_THEATRE['op_tridente'];
  const launchPt = `Teatro de Operações — ${tridente.name}: ${tridente.outcomes.historico.title}. ${outcomeTextFor(tridente, 'historico', false)}`;
  const launchEn = `Theatre of Operations — ${enTridente.name}: ${enTridente.outcomes?.historico?.title}. ${enTridente.outcomes?.historico?.outcome}`;
  const pressPt = tridente.outcomes.historico.press as string;
  const pressEn = enTridente.outcomes?.historico?.press as string;
  const warningPt = HARDCODED_PAIRS[3][0];
  const warningEn = HARDCODED_PAIRS[3][1];
  const dynamicPt = 'No terreno, a guerrilha avança pelo mato durante a noite.';

  function reportWithTheatre(state: GameState): TurnReport {
    return syntheticReport(state, {
      narrative: [launchPt, dynamicPt],
      warnings: [warningPt],
      press: [
        { paper: 'A Hora Nova', line: pressPt },
        { paper: 'Diário da Nação', line: 'ESFORÇO DE GUERRA: "A ordem avança em Angola"' },
      ],
    });
  }

  it('renders known theatre narrative, warning and press lines in EN while unknown dynamic text stays PT', () => {
    const state = { ...createInitialState(), phase: 'report' as const, turn: 9 };
    const report = reportWithTheatre(state);
    expect(theatreReportTextInLang(dynamicPt, 'en').translated).toBe(false);
    const html = unescapeHtml(renderReport('en', state, report));
    expect(html).toContain(launchEn);
    expect(html).toContain(warningEn);
    expect(html).toContain(pressEn);
    expect(html).toContain('A Hora Nova');
    expect(html).toContain(dynamicPt);
    expect(html).toContain('ESFORÇO DE GUERRA: "A ordem avança em Angola"');
    expect(html).toContain('data-testid="en-note"');
    expect(html).not.toContain(launchPt);
    expect(html).not.toContain(warningPt);
    expect(html).not.toContain(pressPt);
  });

  it('renders the same report unchanged in PT', () => {
    const state = { ...createInitialState(), phase: 'report' as const, turn: 9 };
    const html = unescapeHtml(renderReport('pt', state, reportWithTheatre(state)));
    expect(html).toContain(launchPt);
    expect(html).toContain(warningPt);
    expect(html).toContain(pressPt);
    expect(html).toContain(dynamicPt);
    expect(html).not.toContain(launchEn);
  });
});

describe('journal warning localisation', () => {
  it('localises report warnings copied into journal quarters, entries and turns', () => {
    const state = stateAt(1);
    const orders = ordersFor(state, 'op_norte', undefined, { contingente: 10 });
    expect(validateOrders(state, orders)).toEqual([]);
    const res = resolveTurn(state, orders);
    const [warningPt, warningEn] = HARDCODED_PAIRS[3];
    expect(res.report.warnings).toContain(warningPt);

    const en = buildJournal(res.state, 'en');
    const quarterEn = en.quarters.find((quarter) => quarter.turn === 1);
    expect(quarterEn?.warnings).toContain(warningEn);
    expect(quarterEn?.entries).toContainEqual({ kind: 'aviso', text: warningEn });
    expect(quarterEn?.warnings).not.toContain(warningPt);

    const pt = buildJournal(res.state, 'pt');
    const quarterPt = pt.quarters.find((quarter) => quarter.turn === 1);
    expect(quarterPt?.warnings).toContain(warningPt);
    expect(quarterPt?.entries).toContainEqual({ kind: 'aviso', text: warningPt });

    const turnsEn = buildJournalTurns(res.state, 'en');
    expect(turnsEn.find((turn) => turn.turn === 1)?.warnings).toContain(warningEn);
    const turnsPt = buildJournalTurns(res.state, 'pt');
    expect(turnsPt.find((turn) => turn.turn === 1)?.warnings).toContain(warningPt);
  });

  it('keeps unknown dynamic warnings in Portuguese in the EN journal', () => {
    const base = createInitialState();
    const state: GameState = { ...base, phase: 'report', turn: 9 };
    const dynamic = 'Aviso dinámico sem tradução conhecida.';
    const report = syntheticReport(state, { warnings: [dynamic, HARDCODED_PAIRS[3][0]] });
    const withReport: GameState = { ...state, reports: [...state.reports, report] };
    const en = buildJournal(withReport, 'en');
    const quarter = en.quarters.find((entry) => entry.turn === 9);
    expect(quarter?.warnings).toContain(dynamic);
    expect(quarter?.warnings).toContain(HARDCODED_PAIRS[3][1]);
    expect(quarter?.entries).toContainEqual({ kind: 'aviso', text: dynamic });
    expect(quarter?.entries).toContainEqual({ kind: 'aviso', text: HARDCODED_PAIRS[3][1] });
  });
});
