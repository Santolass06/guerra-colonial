import type { OpGrade } from '../../../../sim/types';

export type EnTheatreBlock = string | { originalLang: 'pt-PT' | 'en' };

export interface EnTheatreScene {
  eyebrow?: string;
  dateLabel?: string;
  title?: string;
  hiddenTitle?: string;
  coverStory?: string;
  blocks?: Record<string, EnTheatreBlock>;
}

export interface EnTheatrePhase {
  title?: string;
  hiddenTitle?: string;
  progress?: Partial<Record<OpGrade, string>>;
  progressHidden?: Partial<Record<OpGrade, string>>;
}

export interface EnTheatreOutcome {
  title?: string;
  outcome?: string;
  outcomeHidden?: string;
  press?: string;
}

export interface EnTheatreProfile {
  name: string;
  coverStory?: string;
  commanders?: Record<string, { note?: string }>;
  coverOptions?: Record<string, { label?: string; note?: string }>;
  phases?: Record<string, EnTheatrePhase>;
  outcomes?: Partial<Record<OpGrade, EnTheatreOutcome>>;
  scenes?: Record<string, EnTheatreScene>;
}

export interface EnTheatreMap {
  title: string;
  cartouche?: { title?: string; subtitle?: string; note?: string };
  points?: Record<string, string>;
  annotations?: Record<string, string>;
  inset?: string;
}
