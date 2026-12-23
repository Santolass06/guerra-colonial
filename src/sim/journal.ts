import {
  METER_KEYS,
  METER_LABELS,
  type GameState,
  type HistoryEntry,
  type MeterKey,
  type OpGrade,
  type TheatreId,
  type TurnReport,
} from './types';
import { PREC_START_TURN } from './engine';
import { TURN_INFO } from '../content/era1961/briefings';
import { REQUESTS, requestById } from '../content/era1961/requests';
import { requestInLang } from '../content/era1961/en';
import { theatreReportTextInLang } from '../content/era1961/enTheatreReport';
import { ERA1961_SENTIMENTS } from '../content/era1961/sentiments';
import { ERA1974_SENTIMENTS } from '../content/era1974/sentiments';
import { SENTIMENT_BANDS, sentimentBand, type SentimentBand } from './sentiments';
import type { Lang } from '../i18n';
import { periodInLang } from '../ui/turnLabels';
import {
  BAND_LABELS,
  bandFor,
  deriveStrategicMap,
  type Band,
  type OpSummary,
} from './strategicMap';
import { theatreNameForTurn } from './theatreNames';

export const JOURNAL_PANEL_ID = 'decision-journal';

export interface JournalRequestAnswer {
  requestId: string;
  optionId: string;
  title: string;
  choiceLabel: string;
  cost: number;
}

export interface JournalImpact {
  meters: { key: MeterKey; delta: number }[];
  reservas: number;
  angola: { controlo: number; guerrilha: number; apoio: number } | null;
}

export interface JournalTurn {
  turn: number;
  periodLabel: string;
  scenes: HistoryEntry[];
  requests: JournalRequestAnswer[];
  operations: JournalOperationEntry[];
  impact: JournalImpact;
  warnings: string[];
  hasReport: boolean;
}

export interface JournalSentimentRow {
  id: string;
  name: string;
  blurb: string;
  value: number;
  band: SentimentBand;
  bandLabel: string;
}

export type MeterBand = 'high' | 'mid' | 'low';

export type JournalDeltas = JournalImpact;

export interface JournalDecisionEntry {
  kind: 'decisao';
  title: string;
  choiceLabel: string;
}

export interface JournalRequestEntry {
  kind: 'pedido';
  requestId: string;
  optionId: string;
  title: string;
  choiceLabel: string;
  cost: number;
  costLabel: string;
}

export interface JournalOperationEntry {
  kind: 'operacao';
  opId: string;
  theatre: TheatreId;
  name: string;
  nameEnFallback: boolean;
  phaseIndex: number;
  phaseCount: number;
  phaseLabel: string;
  status: 'emCurso' | 'concluida';
  statusLabel: string;
  grade: OpGrade;
  gradeLabel: string;
  exposed: boolean;
  alternateHistory: boolean;
}

export interface JournalWarningEntry {
  kind: 'aviso';
  text: string;
}

export type JournalEntry =
  | JournalDecisionEntry
  | JournalRequestEntry
  | JournalOperationEntry
  | JournalWarningEntry;

export interface JournalQuarter {
  turn: number;
  label: string;
  entries: JournalEntry[];
  deltas: JournalDeltas;
  warnings: string[];
  hasReport: boolean;
  current?: boolean;
}

export interface JournalStandingMeter {
  key: MeterKey;
  label: string;
  value: number;
  band: MeterBand;
  bandLabel: string;
}

export interface JournalTheatreBand {
  band: Band;
  label: string;
  value: number;
}

export interface JournalTheatre {
  id: TheatreId;
  name: string;
  controlo: number;
  guerrilha: number;
  apoio: number;
  tropas: number;
  presence: JournalTheatreBand;
  insurgent: JournalTheatreBand;
  support: JournalTheatreBand;
}

export interface JournalStandings {
  meters: JournalStandingMeter[];
  reservas: number;
  secretFunds: number;
  theatres: JournalTheatre[];
  activeOperations: OpSummary[];
  sentiments: JournalSentimentRow[];
}

const THEATRE_ORDER: TheatreId[] = ['angola', 'guine', 'mocambique'];

const METER_LABELS_EN: Record<MeterKey, string> = {
  economia: 'Economy',
  autoridade: 'Authority',
  exercito: 'Army',
  opiniao: 'Opinion',
  internacional: 'International',
  ordem: 'Internal order',
};

const METER_BAND_LABELS: Record<MeterBand, { pt: string; en: string }> = {
  high: { pt: 'Alto', en: 'High' },
  mid: { pt: 'Médio', en: 'Medium' },
  low: { pt: 'Baixo', en: 'Low' },
};

const OP_STATUS_LABELS: Record<'emCurso' | 'concluida', { pt: string; en: string }> = {
  emCurso: { pt: 'em curso', en: 'in progress' },
  concluida: { pt: 'concluída', en: 'completed' },
};

const OP_GRADE_LABELS: Record<OpGrade, { pt: string; en: string }> = {
  falha: { pt: 'Falhanço', en: 'Failure' },
  parcial: { pt: 'Parcial', en: 'Partial' },
  historico: { pt: 'Histórico', en: 'Historical' },
  sucesso: { pt: 'Sucesso', en: 'Success' },
  excepcional: { pt: 'Excecional', en: 'Exceptional' },
};

const REQUEST_ORDER = new Map(REQUESTS.map((req, index) => [req.id, index]));

export function meterBand(value: number): MeterBand {
  if (value >= 70) return 'high';
  if (value < 30) return 'low';
  return 'mid';
}

export const journalTheatreName = theatreNameForTurn;

export function journalSentiments(state: GameState, lang: Lang): JournalSentimentRow[] {
  const config = state.turn >= PREC_START_TURN ? ERA1974_SENTIMENTS : ERA1961_SENTIMENTS;
  return config.sentiments.map((def) => {
    const value = Math.round(state.sentiments[def.id] ?? def.start);
    const band = sentimentBand(value);
    return {
      id: def.id,
      name: lang === 'en' ? def.nameEn : def.name,
      blurb: lang === 'en' ? def.blurbEn : def.blurb,
      value,
      band,
      bandLabel: lang === 'en' ? SENTIMENT_BANDS[band].en : SENTIMENT_BANDS[band].pt,
    };
  });
}

function emptyImpact(): JournalImpact {
  return { meters: [], reservas: 0, angola: null };
}

function reportWarningsInLang(report: TurnReport | undefined, lang: Lang): string[] {
  return (report?.warnings ?? []).map((warning) => theatreReportTextInLang(warning, lang).text);
}

function impactFromReport(report: TurnReport | undefined): JournalImpact {
  const impact = emptyImpact();
  if (!report) return impact;
  for (const key of METER_KEYS) {
    const delta = Math.round(report.after.meters[key] - report.before.meters[key]);
    if (delta !== 0) impact.meters.push({ key, delta });
  }
  impact.reservas = Math.round(report.after.reservas - report.before.reservas);
  const controlo = Math.round(report.war.controloDelta);
  const guerrilha = Math.round(report.war.guerrilhaDelta);
  const apoio = Math.round(report.war.apoioDelta);
  if (controlo !== 0 || guerrilha !== 0 || apoio !== 0) {
    impact.angola = { controlo, guerrilha, apoio };
  }
  return impact;
}

function collectRequestAnswers(
  state: GameState,
  lang: Lang,
): Map<number, JournalRequestAnswer[]> {
  const ranked: { turn: number; order: number; index: number; entry: JournalRequestAnswer }[] = [];
  let index = 0;
  for (const [requestId, optionId] of Object.entries(state.requests ?? {})) {
    index += 1;
    const raw = requestById(requestId);
    if (!raw) continue;
    const loc = requestInLang(raw, lang).request;
    const chosen = loc.options.find((option) => option.id === optionId);
    ranked.push({
      turn: raw.turn,
      order: REQUEST_ORDER.get(requestId) ?? Number.MAX_SAFE_INTEGER,
      index,
      entry: {
        requestId,
        optionId,
        title: loc.title,
        choiceLabel: chosen?.label ?? optionId,
        cost: chosen?.cost ?? 0,
      },
    });
  }
  ranked.sort((a, b) => a.order - b.order || a.index - b.index);
  const byTurn = new Map<number, JournalRequestAnswer[]>();
  for (const item of ranked) {
    const list = byTurn.get(item.turn) ?? [];
    list.push(item.entry);
    byTurn.set(item.turn, list);
  }
  return byTurn;
}

function periodLabelFor(turn: number, report: TurnReport | undefined, lang: Lang): string {
  const rawPeriod = turn >= 0 ? (TURN_INFO[turn]?.period ?? report?.periodLabel) : undefined;
  return rawPeriod ? periodInLang(rawPeriod, lang) : '';
}

function quarterLabelFor(turn: number, report: TurnReport | undefined, lang: Lang): string {
  const period = periodLabelFor(turn, report, lang);
  if (period) return period;
  if (turn < 0) return lang === 'en' ? 'Prologue' : 'Prólogo';
  return lang === 'en' ? `Turn ${turn}` : `Turno ${turn}`;
}

function costLabelFor(cost: number, lang: Lang): string {
  if (cost === 0) return lang === 'en' ? 'no cost' : 'sem custo';
  return lang === 'en' ? `${cost} thousand contos` : `${cost} milhares de contos`;
}

function operationEntryFor(op: OpSummary, lang: Lang): JournalOperationEntry {
  return {
    kind: 'operacao',
    opId: op.opId,
    theatre: op.theatre,
    name: lang === 'en' ? op.nameEn : op.namePt,
    nameEnFallback: op.nameEnFallback,
    phaseIndex: op.phaseIndex,
    phaseCount: op.phaseCount,
    phaseLabel: lang === 'en' ? `Phase ${op.phaseIndex}/${op.phaseCount}` : `Fase ${op.phaseIndex}/${op.phaseCount}`,
    status: op.status,
    statusLabel: OP_STATUS_LABELS[op.status][lang],
    grade: op.grade,
    gradeLabel: OP_GRADE_LABELS[op.grade][lang],
    exposed: op.exposed,
    alternateHistory: op.alternateHistory,
  };
}

function collectJournalOperations(
  state: GameState,
  lang: Lang,
): { all: OpSummary[]; byTurn: Map<number, JournalOperationEntry[]> } {
  const mapModel = deriveStrategicMap(state);
  const all: OpSummary[] = [];
  for (const id of THEATRE_ORDER) all.push(...mapModel.theatres[id].operations);
  const byTurn = new Map<number, JournalOperationEntry[]>();
  for (const summary of all) {
    const progress = state.operationProgress[summary.opId];
    const startedTurn = typeof progress.startedTurn === 'number' ? progress.startedTurn : state.turn;
    const list = byTurn.get(startedTurn) ?? [];
    list.push(operationEntryFor(summary, lang));
    byTurn.set(startedTurn, list);
  }
  return { all, byTurn };
}

/** Groups recorded decisions (scene choices, answered requests, report impacts) by turn, newest first. */
export function buildJournalTurns(state: GameState, lang: Lang): JournalTurn[] {
  const turnSet = new Set<number>();
  for (const entry of state.history) turnSet.add(entry.turn);
  for (const report of state.reports) turnSet.add(report.turn);
  const answersByTurn = collectRequestAnswers(state, lang);
  for (const turn of answersByTurn.keys()) turnSet.add(turn);
  const journalOperations = collectJournalOperations(state, lang);
  for (const turn of journalOperations.byTurn.keys()) turnSet.add(turn);
  const reportByTurn = new Map(state.reports.map((report) => [report.turn, report]));
  return [...turnSet]
    .sort((a, b) => b - a)
    .map((turn) => {
      const report = reportByTurn.get(turn);
      return {
        turn,
        periodLabel: periodLabelFor(turn, report, lang),
        scenes: state.history.filter((entry) => entry.turn === turn),
        requests: answersByTurn.get(turn) ?? [],
        operations: journalOperations.byTurn.get(turn) ?? [],
        impact: impactFromReport(report),
        warnings: reportWarningsInLang(report, lang),
        hasReport: Boolean(report),
      };
    });
}

function buildStandings(state: GameState, lang: Lang, allOperations: OpSummary[]): JournalStandings {
  const meters: JournalStandingMeter[] = METER_KEYS.map((key) => {
    const value = Math.round(state.meters[key]);
    const band = meterBand(value);
    return {
      key,
      label: lang === 'en' ? METER_LABELS_EN[key] : METER_LABELS[key],
      value,
      band,
      bandLabel: METER_BAND_LABELS[band][lang],
    };
  });
  const theatres: JournalTheatre[] = THEATRE_ORDER.map((id) => {
    const theatre = state.theatres[id];
    const controlo = Math.round(theatre.controlo);
    const guerrilha = Math.round(theatre.guerrilha);
    const apoio = Math.round(theatre.apoio);
    const presenceBand = bandFor(theatre.controlo, 'estado');
    const insurgentBand = bandFor(theatre.guerrilha, 'guerrilha');
    const supportBand = bandFor(theatre.apoio, 'apoio');
    return {
      id,
      name: journalTheatreName(id, lang, state.turn),
      controlo,
      guerrilha,
      apoio,
      tropas: Math.round(theatre.tropas),
      presence: { band: presenceBand, label: BAND_LABELS.estado[presenceBand][lang], value: controlo },
      insurgent: { band: insurgentBand, label: BAND_LABELS.guerrilha[insurgentBand][lang], value: guerrilha },
      support: { band: supportBand, label: BAND_LABELS.apoio[supportBand][lang], value: apoio },
    };
  });
  return {
    meters,
    reservas: Math.round(state.reservas),
    secretFunds: Math.round(state.secretFunds ?? 0),
    theatres,
    activeOperations: allOperations.filter((op) => op.status === 'emCurso'),
    sentiments: journalSentiments(state, lang),
  };
}

export function buildJournal(
  state: GameState,
  lang: Lang,
): { quarters: JournalQuarter[]; standings: JournalStandings } {
  const answersByTurn = collectRequestAnswers(state, lang);
  const turnSet = new Set<number>();
  for (const entry of state.history) turnSet.add(entry.turn);
  for (const report of state.reports) turnSet.add(report.turn);
  for (const turn of answersByTurn.keys()) turnSet.add(turn);

  const journalOperations = collectJournalOperations(state, lang);
  const allOperations = journalOperations.all;
  for (const turn of journalOperations.byTurn.keys()) turnSet.add(turn);

  if (state.turn >= 0 || turnSet.size > 0) turnSet.add(state.turn);
  const reportByTurn = new Map(state.reports.map((report) => [report.turn, report]));
  const quarters: JournalQuarter[] = [...turnSet]
    .sort((a, b) => b - a)
    .map((turn, index) => {
      const report = reportByTurn.get(turn);
      const entries: JournalEntry[] = [];
      for (const entry of state.history) {
        if (entry.turn !== turn) continue;
        entries.push({ kind: 'decisao', title: entry.title, choiceLabel: entry.choiceLabel });
      }
      for (const answer of answersByTurn.get(turn) ?? []) {
        entries.push({
          kind: 'pedido',
          requestId: answer.requestId,
          optionId: answer.optionId,
          title: answer.title,
          choiceLabel: answer.choiceLabel,
          cost: answer.cost,
          costLabel: costLabelFor(answer.cost, lang),
        });
      }
      entries.push(...(journalOperations.byTurn.get(turn) ?? []));
      const warnings = reportWarningsInLang(report, lang);
      for (const warning of warnings) entries.push({ kind: 'aviso', text: warning });
      return {
        turn,
        label: quarterLabelFor(turn, report, lang),
        entries,
        deltas: impactFromReport(report),
        warnings,
        hasReport: Boolean(report),
        current: index === 0,
      };
    });

  return {
    quarters,
    standings: buildStandings(state, lang, allOperations),
  };
}
