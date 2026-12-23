export type MeterKey =
  | 'economia'
  | 'autoridade'
  | 'exercito'
  | 'opiniao'
  | 'internacional'
  | 'ordem';

export const METER_KEYS: MeterKey[] = [
  'economia',
  'autoridade',
  'exercito',
  'opiniao',
  'internacional',
  'ordem',
];

export const METER_LABELS: Record<MeterKey, string> = {
  economia: 'Economia',
  autoridade: 'Autoridade',
  exercito: 'Exército',
  opiniao: 'Opinião',
  internacional: 'Internacional',
  ordem: 'Ordem interna',
};

export function hasText(value: string | undefined): value is string {
  return Boolean(value?.trim());
}

export type TheatreId = 'angola' | 'guine' | 'mocambique';

/** Military branches the government can weight its effort towards (shares in %). */
export type BranchId = 'exercito' | 'forcaAerea' | 'fuzileiros';

export const BRANCH_KEYS: BranchId[] = ['exercito', 'forcaAerea', 'fuzileiros'];

export const BRANCH_LABELS: Record<BranchId, string> = {
  exercito: 'Exército',
  forcaAerea: 'Força Aérea',
  fuzileiros: 'Fuzileiros e Comandos',
};

export const BRANCH_BLURBS: Record<BranchId, string> = {
  exercito: 'Ocupa terreno, guarnece povoações e sustenta o esforço de longa duração.',
  forcaAerea: 'Transporte, helicópteros e apoio próximo; forte em mobilidade e acção psicológica.',
  fuzileiros: 'Golpes de mão e operações sensíveis; fracos em acção psicológica.',
};

/** Doctrine axes (shares in %). All three are always present; the mix defines the emphasis. */
export type DoctrineAxis = 'mobilidade' | 'ocupacao' | 'psicossocial';

export const DOCTRINE_AXES: DoctrineAxis[] = ['mobilidade', 'ocupacao', 'psicossocial'];

export const DOCTRINE_LABELS: Record<DoctrineAxis, string> = {
  mobilidade: 'Mobilidade e golpe rápido',
  ocupacao: 'Ocupação e controlo',
  psicossocial: 'Acção psicológica',
};

export const DOCTRINE_BLURBS: Record<DoctrineAxis, string> = {
  mobilidade: 'Colunas ligeiras, helicópteros, acções de surpresa. Rende em combate; mais baixas civis.',
  ocupacao: 'Guarnições, aldeamentos, presença permanente. Consolida controlo; dispersa meios.',
  psicossocial: 'Escolas, serviços, informação junto das populações. Ganha apoio; exige tempo e meios.',
};

/** 0..1 affinity of each branch for each doctrine axis. */
export const BRANCH_AFFINITY: Record<BranchId, Record<DoctrineAxis, number>> = {
  exercito: { mobilidade: 0.35, ocupacao: 0.55, psicossocial: 0.2 },
  forcaAerea: { mobilidade: 0.5, ocupacao: 0.1, psicossocial: 0.4 },
  fuzileiros: { mobilidade: 0.55, ocupacao: 0.15, psicossocial: 0.05 },
};

/** Hanzei-style affinity score for a given order mix: 1.0 = coherent, >1 excellent, <1 mismatched. */
export function mixFit(ramos: Record<BranchId, number>, doutrina: Record<DoctrineAxis, number>): number {
  let fit = 0;
  for (const b of BRANCH_KEYS) {
    const bs = ramos[b] / 100;
    for (const d of DOCTRINE_AXES) {
      fit += bs * (doutrina[d] / 100) * BRANCH_AFFINITY[b][d];
    }
  }
  return fit * 3;
}

export interface TheatreState {
  id: TheatreId;
  name: string;
  active: boolean;
  controlo: number;
  guerrilha: number;
  apoio: number;
  tropas: number;
  equipamento: number;
  comando: number;
}

export interface Effect {
  meters?: Partial<Record<MeterKey, number>>;
  reservas?: number;
  angola?: Partial<
    Pick<TheatreState, 'controlo' | 'guerrilha' | 'apoio' | 'tropas' | 'equipamento' | 'comando'>
  >;
  guine?: Partial<
    Pick<TheatreState, 'controlo' | 'guerrilha' | 'apoio' | 'tropas' | 'equipamento' | 'comando'>
  >;
  mocambique?: Partial<
    Pick<TheatreState, 'controlo' | 'guerrilha' | 'apoio' | 'tropas' | 'equipamento' | 'comando'>
  >;
  flags?: Record<string, number | string | boolean>;
  flagAdd?: Record<string, number>;
  /** Shifts in the era's historical sentiments (id → delta, clamped 0–100). */
  sentiments?: Record<string, number>;
}

export interface Choice {
  id: string;
  label: string;
  detail?: string;
  effects?: Effect;
  outcome: string;
  /** Optional custom dialogue line from the fictional aide shown "some days later". */
  aideLine?: string;
}

export interface SceneBlock {
  speaker?: string;
  role?: string;
  text: string;
  kind?: 'narrator' | 'speech' | 'document' | 'report';
  /** Portrait key (people) or place key shown alongside the block. */
  portrait?: string;
  introEntryId?: string;
  /** Optional condition: block only appears when it returns true for the current state. */
  when?: (s: GameState) => boolean;
}

export interface SceneDef {
  id: string;
  turn: number;
  when?: (s: GameState) => boolean;
  eyebrow?: string;
  dateLabel: string;
  title: string;
  blocks: SceneBlock[];
  choices: Choice[];
  /** Time label for the consequence interlude, e.g. "Três dias depois". */
  daysLater?: string;
}

export interface OperationDef {
  id: string;
  /** Theatre the operation acts on (default Angola). */
  theatre?: 'angola' | 'guine' | 'mocambique';
  name: string;
  blurb: string;
  cost: number;
  minTroops: number;
  fromTurn: number;
  toTurn: number;
  effortBonus: number;
  extraGovDead: number;
  extraCivDead: number;
  extraGuerDead: number;
  flag?: string;
  oneShot?: boolean;
  note: string;
  requires?: {
    axis?: Partial<Record<DoctrineAxis, number>>;
    branch?: Partial<Record<BranchId, number>>;
  };
}

export type OpGrade = 'falha' | 'parcial' | 'historico' | 'sucesso' | 'excepcional';
export type OpSecrecy = 'publica' | 'discreta' | 'secreta';
export type FundingSource = 'orcamento' | 'reservados' | 'colonos' | 'estrangeiro' | 'requisicao';
export type IntelLevel = 'minima' | 'normal' | 'reforcada';

export interface OperationPlan {
  funding: FundingSource;
  commander: string;
  intel: IntelLevel;
  cover?: string;
}

export interface OperationProgress {
  opId: string;
  plan: OperationPlan;
  startedTurn: number;
  resolvedTurn: number;
  score: number;
  grade: OpGrade;
  alternateHistory: boolean;
  phaseIndex: number;
  status: 'emCurso' | 'concluida';
  exposed: boolean;
  exposureRisk: number;
  coverStory?: string;
  leakedAtTurn?: number;
}

export interface TheatreCue {
  opId: string;
  sceneId: string;
  phaseIndex: number;
}

export const CONTINGENTE_STEP = 5;
export const MAX_CONTINGENTE_PER_TURN = 15;

/** Shared contingent order rule: 0–15 thousand men in increments of 5. */
export function isValidContingente(value: number): boolean {
  return value >= 0 && value <= MAX_CONTINGENTE_PER_TURN && value % CONTINGENTE_STEP === 0;
}

/** Applies a WarRoom stepper delta without creating an order the engine rejects. */
export function stepContingente(current: number, delta: number): number {
  const next = current + delta;
  return isValidContingente(next) ? next : current;
}

export const TAX_PRESETS = ['reduced', 'current', 'increased'] as const;

export type TaxPreset = (typeof TAX_PRESETS)[number];

export interface TaxPolicy {
  companies: TaxPreset;
  population: TaxPreset;
}

export function isTaxPolicy(value: unknown): value is TaxPolicy {
  if (typeof value !== 'object' || value === null) return false;
  const policy = value as Record<string, unknown>;
  const keys = Object.keys(policy);
  return (
    keys.length === 2 &&
    keys.every((key) => key === 'companies' || key === 'population') &&
    typeof policy.companies === 'string' &&
    TAX_PRESETS.includes(policy.companies as TaxPreset) &&
    typeof policy.population === 'string' &&
    TAX_PRESETS.includes(policy.population as TaxPreset)
  );
}

export interface Orders {
  /** requestId → chosen option id for every request presented this quarter. */
  answers: Record<string, string>;
  contingente: number;
  ramos: Record<BranchId, number>;
  doutrina: Record<DoctrineAxis, number>;
  operacoes: string[];
  /** Optional operation plans for operations that have a theatre profile; omitted = historical plan. */
  opPlans?: Record<string, OperationPlan>;
  nextTaxPolicy?: TaxPolicy;
}

export interface InboxItem {
  turn: number;
  requestId: string;
  title: string;
  from: string;
  role: string;
  portrait: string;
  paragraphs: string[];
}

export interface CasualtyDelta {
  militares: number;
  civis: number;
  guerrilha: number;
}

export interface TurnReport {
  turn: number;
  periodLabel: string;
  title: string;
  narrative: string[];
  war: {
    militaresMortos: number;
    civisMortos: number;
    guerrilhaMortos: number;
    controloDelta: number;
    guerrilhaDelta: number;
    apoioDelta: number;
    tropas: number;
  };
  before: Snapshot;
  after: Snapshot;
  press: { paper: string; line: string }[];
  warnings: string[];
}

export interface Snapshot {
  reservas: number;
  meters: Record<MeterKey, number>;
  angola: { controlo: number; guerrilha: number; apoio: number; tropas: number };
}

export interface HistoryEntry {
  turn: number;
  title: string;
  choiceLabel: string;
}

export type Phase = 'start' | 'prologue' | 'scene' | 'briefing' | 'warroom' | 'report' | 'theatre' | 'epilogue';

export interface GameState {
  version: number;
  phase: Phase;
  turn: number;
  sceneQueue: string[];
  sceneIndex: number;
  chosenChoiceId: string | null;
  playedScenes: string[];
  meters: Record<MeterKey, number>;
  reservas: number;
  theatres: Record<TheatreId, TheatreState>;
  flags: Record<string, number | string | boolean>;
  /** Historical currents of the era (id → 0–100); drift each turn and open alternative events. */
  sentiments: Record<string, number>;
  casualties: CasualtyDelta;
  history: HistoryEntry[];
  reports: TurnReport[];
  rngSeed: number;
  lastOrders: Orders | null;
  endingId: string | null;
  /** Answers given to quarter requests (requestId → optionId), kept for delayed consequences. */
  requests: Record<string, string>;
  /** Letters received as delayed consequences of earlier requests. */
  inbox: InboxItem[];
  /** Theatre operations with a profile: progress and grades. */
  operationProgress: Record<string, OperationProgress>;
  /** Off-budget reserve for secret operations (0–400 thousand contos). */
  secretFunds: number;
  /** Pending theatre scenes to show after the report, in order. */
  theatreQueue: TheatreCue[];
  /** Guided mode ("A História Original"): fixed historical decisions, no choices, no alternative events. */
  guided?: boolean;
  taxPolicy?: TaxPolicy;
  turnOpeningEconomy?: number;
}
