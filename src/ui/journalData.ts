import {
  METER_KEYS,
  type GameState,
  type HistoryEntry,
  type MeterKey,
  type TheatreId,
} from '../sim/types';
import { PREC_START_TURN } from '../sim/engine';
import { TURN_INFO } from '../content/era1961/briefings';
import { requestById } from '../content/era1961/requests';
import { requestInLang } from '../content/era1961/en';
import { ERA1961_SENTIMENTS } from '../content/era1961/sentiments';
import { ERA1974_SENTIMENTS } from '../content/era1974/sentiments';
import { SENTIMENT_BANDS, sentimentBand, type SentimentBand } from '../sim/sentiments';
import type { Lang } from '../i18n';
import { periodInLang } from './turnLabels';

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

export function meterBand(value: number): MeterBand {
  if (value >= 70) return 'high';
  if (value < 30) return 'low';
  return 'mid';
}

export function journalTheatreName(id: TheatreId, lang: Lang): string {
  if (id === 'angola') return 'Angola';
  if (id === 'guine') return lang === 'en' ? 'Guinea-Bissau' : 'Guiné';
  return lang === 'en' ? 'Mozambique' : 'Moçambique';
}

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

/** Groups recorded decisions (scene choices, answered requests, report impacts) by turn, newest first. */
export function buildJournalTurns(state: GameState, lang: Lang): JournalTurn[] {
  const turnSet = new Set<number>();
  for (const entry of state.history) turnSet.add(entry.turn);
  for (const report of state.reports) turnSet.add(report.turn);

  const answersByTurn = new Map<number, JournalRequestAnswer[]>();
  for (const [requestId, optionId] of Object.entries(state.requests)) {
    const raw = requestById(requestId);
    if (!raw) continue;
    const loc = requestInLang(raw, lang).request;
    const chosen = loc.options.find((o) => o.id === optionId);
    const entry: JournalRequestAnswer = {
      requestId,
      optionId,
      title: loc.title,
      choiceLabel: chosen?.label ?? optionId,
      cost: chosen?.cost ?? 0,
    };
    const list = answersByTurn.get(raw.turn) ?? [];
    list.push(entry);
    answersByTurn.set(raw.turn, list);
    turnSet.add(raw.turn);
  }

  const reportByTurn = new Map(state.reports.map((r) => [r.turn, r]));
  return [...turnSet]
    .sort((a, b) => b - a)
    .map((turn) => {
      const report = reportByTurn.get(turn);
      const rawPeriod = turn >= 0 ? (TURN_INFO[turn]?.period ?? report?.periodLabel) : undefined;
      const periodLabel = rawPeriod ? periodInLang(rawPeriod, lang) : '';
      const impact: JournalImpact = { meters: [], reservas: 0, angola: null };
      if (report) {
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
      }
      return {
        turn,
        periodLabel,
        scenes: state.history.filter((h) => h.turn === turn),
        requests: answersByTurn.get(turn) ?? [],
        impact,
        warnings: report?.warnings ?? [],
        hasReport: Boolean(report),
      };
    });
}
