import type { Lang } from '../../i18n';
import { hasText, type OpGrade } from '../../sim/types';
import {
  HIDDEN_OUTCOME_FALLBACK,
  HIDDEN_PROGRESS_FALLBACK,
  OP_GRADES,
  isHiddenExposurePhase,
  outcomeTextFor,
  outcomeTitleFor,
  phaseTitleFor,
  progressLineFor,
} from '../../sim/theatre';
import { THEATRE_PROFILES } from './theatre';
import { theatreProfileInLang } from './enTheatre';
import { EN_THEATRE } from './theatre/en';
import type { EnTheatreProfile } from './theatre/en/types';

export interface TheatreReportText {
  text: string;
  translated: boolean;
}

export interface TheatreReportConflict {
  pt: string;
  keptEn: string;
  rejectedEn: string;
}

const PT_THEATRE_PREFIX = 'Teatro de Operações — ';
const EN_THEATRE_PREFIX = 'Theatre of Operations — ';
const PT_ALTERNATE_SUFFIX = ' [História alternativa]';
const EN_ALTERNATE_SUFFIX = ' [Alternate history]';
const PT_COMMUNIQUE_PREFIX = 'Comunicado oficial — ';
const EN_COMMUNIQUE_PREFIX = 'Official communiqué — ';
const PT_NO_COMMENTS = 'sem comentários.';
const EN_NO_COMMENTS = 'no comments.';
const PT_EXPOSED_PRESS_SUFFIX =
  ' A operação foi exposta; a imprensa estrangeira e a ONU preparam-se para actuar.';
const EN_EXPOSED_PRESS_SUFFIX =
  ' The operation was exposed; the foreign press and the UN are preparing to act.';
const PT_COVER_HELD_SUFFIX = ' A cobertura aguentou-se; não há crédito público.';
const EN_COVER_HELD_SUFFIX = ' The cover held; there is no public credit.';
const PT_EXPOSED_CONDEMNED_SUFFIX = ' A operação foi exposta; a OUA e a ONU condenam Portugal.';
const EN_EXPOSED_CONDEMNED_SUFFIX = ' The operation was exposed; the OAU and the UN condemn Portugal.';
const PT_FAILED_INFIX = ' falhou: ';
const EN_FAILED_INFIX = ' failed: ';
const EN_HIDDEN_PROGRESS_FALLBACK =
  'The operation remains under cover; the detailed assessment is reserved for verification.';
const EN_HIDDEN_OUTCOME_FALLBACK =
  'The operation remains under cover and there is no public credit.';

const HARDCODED_WARNINGS_EN: Record<string, string> = {
  'O que se passou em Tete em Dezembro de 1972 começa a circular em cartas de missionários: a imprensa estrangeira prepara-se para publicar (Internacional −1,2).':
    'What happened in Tete in December 1972 begins to circulate in missionaries’ letters: the foreign press is preparing to publish (International −1.2).',
  'Mar Verde libertou 26 prisioneiros, mas Sékou Touré sobreviveu e Cabral não estava em Conacri: a OUA e a ONU condenam Portugal (Internacional −1,2).':
    'Mar Verde freed 26 prisoners, but Sékou Touré survived and Cabral was not in Conakry: the OAU and the UN condemn Portugal (International −1.2).',
  'Mar Verde libertou 26 prisioneiros e a cobertura aguentou-se: não há crédito público nem campanha internacional contra Portugal.':
    'Mar Verde freed 26 prisoners and the cover held: there is no public credit and no international campaign against Portugal.',
  'Viriato reocupou Nambuangongo, mas a povoação foi encontrada deserta: napalm e operações no Dembos deixaram entre 150 e 300 mil deslocados e as baixas civis nunca foram contadas.':
    'Viriato reoccupied Nambuangongo, but the village was found deserted: napalm and operations in the Dembos left between 150,000 and 300,000 displaced people and civilian casualties were never counted.',
  'Operação Grifo: a emboscada no corredor do Guileje foi dura — o capitão Luís Tinoco de Faria morreu e três guerrilheiros foram abatidos; sem crédito político.':
    'Operation Grifo: the ambush in the Guileje corridor was harsh — Captain Luís Tinoco de Faria died and three guerrillas were killed; no political credit.',
  'Nó Górdio tomou os objectivos, mas as bases da FRELIMO estavam abandonadas: a população saiu e a guerrilha desloca-se para Tete.':
    'Nó Górdio took the objectives, but the FRELIMO bases were abandoned: the population left and the guerrilla moves towards Tete.',
  'Fronteira Norte: a «barragem» contínua nunca foi montada — o terreno, a mata e a falta de homens tornam-na impossível; as buscas a sanzalas e colheitas deixam refugiados pelo caminho.':
    'Northern Frontier: the continuous “barrier” was never mounted — the terrain, the bush and the lack of men make it impossible; searches of sanzalas and crops leave refugees along the way.',
  'Aldeamentos no Norte: a concentração forçada protege as povoações mas afasta as populações — o apoio popular cai com a coerção, a fome e o abandono.':
    'Aldeamentos in the North: forced concentration protects the villages but drives the populations away — popular support falls with coercion, hunger and abandonment.',
  'Patrulhas da Guiné: as lanchas e os fuzileiros seguram os rios e as bolanhas, mas as marés, a fronteira aberta e as buscas a canoas e arrozais deixam o PAIGC passar e a população desconfiada.':
    'Guinea patrols: the launches and the marines hold the rivers and the rice flats, but the tides, the open border and the searches of canoes and rice paddies let the PAIGC through and leave the population distrustful.',
  'Recrutamento local em Angola: o Exército fica mais africano e alivia a metrópole, mas o soldo desigual, a coerção no recrutamento e a violência das Flechas pesam no apoio das populações.':
    'Local recruitment in Angola: the Army becomes more African and relieves the metropole, but unequal pay, coercion in recruitment and the violence of the Flechas weigh on the populations’ support.',
  'Sector F: Tete e o corredor do Zambeze ficam guarnecidos antes da ofensiva da FRELIMO, mas a frente abre a 8 de Março de 1968 e Cahora Bassa só começa em 1969; o reordenamento das populações do Zambeze vai pesar no apoio.':
    'Sector F: Tete and the Zambezi corridor are garrisoned before the FRELIMO offensive, but the front opens on 8 March 1968 and Cahora Bassa only begins in 1969; the reordering of the Zambezi populations will weigh on support.',
  'Sector F: o financiamento estrangeiro ligado a Cahora Bassa (Zamco e África do Sul) alivia o Tesouro, mas amarra Portugal ao apartheid e alimenta a campanha internacional contra a barragem.':
    'Sector F: foreign financing linked to Cahora Bassa (Zamco and South Africa) relieves the Treasury, but ties Portugal to apartheid and feeds the international campaign against the dam.',
};

function enProgressLine(
  en: EnTheatreProfile,
  phaseId: string,
  grade: OpGrade,
  hidden: boolean,
  ptText: string,
): string | undefined {
  const phase = en.phases?.[phaseId];
  if (!hidden) {
    const authored = phase?.progress?.[grade];
    return hasText(authored) ? authored : undefined;
  }
  const authored = phase?.progressHidden?.[grade];
  if (hasText(authored)) return authored;
  return ptText === HIDDEN_PROGRESS_FALLBACK ? EN_HIDDEN_PROGRESS_FALLBACK : undefined;
}

function enOutcomeText(
  en: EnTheatreProfile,
  grade: OpGrade,
  hidden: boolean,
  ptText: string,
): string | undefined {
  const outcome = en.outcomes?.[grade];
  if (!hidden) {
    const authored = outcome?.outcome;
    return hasText(authored) ? authored : undefined;
  }
  const authored = outcome?.outcomeHidden;
  if (hasText(authored)) return authored;
  return ptText === HIDDEN_OUTCOME_FALLBACK ? EN_HIDDEN_OUTCOME_FALLBACK : undefined;
}

const entries = new Map<string, string>();
const conflicts: TheatreReportConflict[] = [];

function addEntry(pt: string, en: string | undefined): void {
  if (!hasText(en)) return;
  const existing = entries.get(pt);
  if (existing === undefined) {
    entries.set(pt, en);
  } else if (existing !== en) {
    conflicts.push({ pt, keptEn: existing, rejectedEn: en });
  }
}

function buildEntries(): void {
  for (const profile of Object.values(THEATRE_PROFILES)) {
    const en = EN_THEATRE[profile.opId];
    if (!en || !hasText(en.name)) continue;
    const localizedEn = theatreProfileInLang(profile, 'en').profile;
    const ptName = profile.name;
    const enName = en.name;
    const secret = profile.secrecy === 'secreta';

    for (const [phaseIndex, phase] of profile.phases.entries()) {
      const enPhase = en.phases?.[phase.id];
      const localizedPhase = localizedEn.phases[phaseIndex];
      for (const grade of OP_GRADES) {
        for (const exposed of [false, true]) {
          const hidden = secret && !exposed;
          const ptTitle = phaseTitleFor(profile, phase, exposed);
          const ptProgress = progressLineFor(profile, phase, grade, exposed);
          const enProgress = enProgressLine(en, phase.id, grade, hidden, ptProgress);
          let enTitle: string | undefined;
          if (isHiddenExposurePhase(profile, phase, exposed)) {
            if (phase.hiddenTitle === undefined || hasText(enPhase?.hiddenTitle)) {
              enTitle = phaseTitleFor(localizedEn, localizedPhase, exposed);
            }
          } else if (hasText(enPhase?.title)) {
            enTitle = phaseTitleFor(localizedEn, localizedPhase, exposed);
          }
          for (const alternate of [false, true]) {
            const ptNote = `${PT_THEATRE_PREFIX}${ptName}: ${ptTitle}. ${ptProgress}${alternate ? PT_ALTERNATE_SUFFIX : ''}`;
            const enNote =
              enTitle === undefined || enProgress === undefined
                ? undefined
                : `${EN_THEATRE_PREFIX}${enName}: ${enTitle}. ${enProgress}${alternate ? EN_ALTERNATE_SUFFIX : ''}`;
            addEntry(ptNote, enNote);
          }
          addEntry(
            `${ptName}: ${ptProgress}`,
            enProgress === undefined ? undefined : `${enName}: ${enProgress}`,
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
        const enText = enOutcomeText(en, grade, hidden, ptText);
        addEntry(
          `${ptName}: ${ptText}`,
          enText === undefined ? undefined : `${enName}: ${enText}`,
        );
        if (grade === 'falha') {
          addEntry(
            `${ptName}${PT_FAILED_INFIX}${ptText}`,
            enText === undefined ? undefined : `${enName}${EN_FAILED_INFIX}${enText}`,
          );
        }
        if (secret) {
          if (exposed) {
            addEntry(
              `${ptName}: ${ptText}${PT_EXPOSED_PRESS_SUFFIX}`,
              enText === undefined ? undefined : `${enName}: ${enText}${EN_EXPOSED_PRESS_SUFFIX}`,
            );
          } else {
            addEntry(
              `${ptName}: ${ptText}${PT_COVER_HELD_SUFFIX}`,
              enText === undefined ? undefined : `${enName}: ${enText}${EN_COVER_HELD_SUFFIX}`,
            );
          }
        } else {
          const ptTitle = outcomeTitleFor(profile, grade, exposed);
          const enTitle = outcomeTitleFor(localizedEn, grade, exposed);
          for (const alternate of [false, true]) {
            const ptNote = `${PT_THEATRE_PREFIX}${ptName}: ${ptTitle}. ${ptText}${alternate ? PT_ALTERNATE_SUFFIX : ''}`;
            const enNote =
              !hasText(enOutcome?.title) || enText === undefined
                ? undefined
                : `${EN_THEATRE_PREFIX}${enName}: ${enTitle}. ${enText}${alternate ? EN_ALTERNATE_SUFFIX : ''}`;
            addEntry(ptNote, enNote);
          }
        }
      }
      if (ptOutcome.press !== undefined) addEntry(ptOutcome.press, enOutcome?.press);
    }

    if (secret) {
      const ptCover = profile.coverStory ?? PT_NO_COMMENTS;
      const enCover = profile.coverStory === undefined ? EN_NO_COMMENTS : en.coverStory;
      addEntry(
        `${PT_COMMUNIQUE_PREFIX}${ptName}: ${ptCover}`,
        !hasText(enCover) ? undefined : `${EN_COMMUNIQUE_PREFIX}${enName}: ${enCover}`,
      );
    }
  }

  const marVerde = THEATRE_PROFILES['op_mar_verde'];
  const enMarVerde = EN_THEATRE['op_mar_verde'];
  if (marVerde && enMarVerde && hasText(enMarVerde.name)) {
    const ptExceptionalHidden = outcomeTextFor(marVerde, 'excepcional', false);
    const enExceptionalHidden = enOutcomeText(enMarVerde, 'excepcional', true, ptExceptionalHidden);
    addEntry(ptExceptionalHidden, enExceptionalHidden);
    const ptExceptionalExposed = outcomeTextFor(marVerde, 'excepcional', true);
    const enExceptionalExposed = enOutcomeText(enMarVerde, 'excepcional', false, ptExceptionalExposed);
    addEntry(
      `${ptExceptionalExposed}${PT_EXPOSED_CONDEMNED_SUFFIX}`,
      enExceptionalExposed === undefined
        ? undefined
        : `${enExceptionalExposed}${EN_EXPOSED_CONDEMNED_SUFFIX}`,
    );
  }

  for (const [pt, en] of Object.entries(HARDCODED_WARNINGS_EN)) addEntry(pt, en);

  addEntry(HIDDEN_PROGRESS_FALLBACK, EN_HIDDEN_PROGRESS_FALLBACK);
  addEntry(HIDDEN_OUTCOME_FALLBACK, EN_HIDDEN_OUTCOME_FALLBACK);
}

buildEntries();

export const THEATRE_REPORT_ENTRIES: ReadonlyMap<string, string> = entries;
export const THEATRE_REPORT_CONFLICTS: readonly TheatreReportConflict[] = conflicts;

export function theatreReportTextInLang(text: string, lang: Lang): TheatreReportText {
  if (lang === 'pt') return { text, translated: true };
  const en = entries.get(text);
  if (en === undefined) return { text, translated: false };
  return { text: en, translated: true };
}
