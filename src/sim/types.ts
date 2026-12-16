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

export type DoctrineId = 'movel' | 'ocupacao' | 'psicossocial';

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
  reforcos: 'Equipamento, aviação de transporte e apoio logístico aos teatros.',
  desenvolvimento: 'Obras, saúde, povoamento e presença administrativa nas províncias.',
  educacao: 'Escolas, magistério primário, ensino superior e serviços à população.',
  propaganda: 'Jornais, rádio, exposições e a narrativa oficial do esforço de guerra.',
  diplomacia: 'Necessidades, aliados, ONU, imprensa estrangeira e compra de armas.',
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
}

export interface SceneBlock {
  speaker?: string;
  role?: string;
  text: string;
  kind?: 'narrator' | 'speech' | 'document' | 'report';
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
}

export interface Orders {
  alloc: Record<AllocKey, number>;
  contingente: number;
  doutrina: DoctrineId;
  operacao: string | null;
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

export interface ReviewLine {
  label: string;
  value: string;
  delta?: string;
}
