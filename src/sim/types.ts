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

export type AllocKey =
  | 'reforcos'
  | 'desenvolvimento'
  | 'educacao'
  | 'propaganda'
  | 'diplomacia';

export const ALLOC_KEYS: AllocKey[] = [
  'reforcos',
  'desenvolvimento',
  'educacao',
  'propaganda',
  'diplomacia',
];

export const ALLOC_LABELS: Record<AllocKey, string> = {
  reforcos: 'Reforço militar e equipamento',
  desenvolvimento: 'Desenvolvimento e infraestruturas no Ultramar',
  educacao: 'Educação, literacia e serviços',
  propaganda: 'Informação e propaganda',
  diplomacia: 'Diplomacia',
};

export const ALLOC_HINTS: Record<AllocKey, string> = {
  reforcos: 'Equipamento, aviação de transporte, comunicações e apoio logístico às tropas em Angola.',
  desenvolvimento: 'Obras, saúde, povoamento e presença administrativa nas províncias.',
  educacao: 'Escolas, magistério, ensino superior e serviços à população.',
  propaganda: 'Jornais, rádio e a narrativa oficial do esforço de guerra.',
  diplomacia: 'Necessidades, aliados, ONU, imprensa estrangeira e compra de armas.',
};

/** What each 100 thousand contos buys — shown in the war room and applied in the engine. */
export const ALLOC_PER_100: Record<AllocKey, string> = {
  reforcos: 'Equipamento +6 (mais eficácia militar e menos baixas próprias)',
  desenvolvimento: 'Apoio +0,9 · Controlo +0,35 · Baixas civis −5%',
  educacao: 'Apoio +0,8 · Economia +0,25 · Internacional +0,15',
  propaganda: 'Opinião +0,7 · Autoridade +0,35',
  diplomacia: 'Internacional +0,9',
};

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
  flags?: Record<string, number | string | boolean>;
  flagAdd?: Record<string, number>;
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
  note: string;
  requires?: {
    axis?: Partial<Record<DoctrineAxis, number>>;
    branch?: Partial<Record<BranchId, number>>;
  };
}

export interface Orders {
  alloc: Record<AllocKey, number>;
  contingente: number;
  ramos: Record<BranchId, number>;
  doutrina: Record<DoctrineAxis, number>;
  operacoes: string[];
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

export type Phase = 'start' | 'prologue' | 'scene' | 'briefing' | 'warroom' | 'report' | 'epilogue';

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
  casualties: CasualtyDelta;
  history: HistoryEntry[];
  reports: TurnReport[];
  rngSeed: number;
  lastOrders: Orders | null;
  endingId: string | null;
}
