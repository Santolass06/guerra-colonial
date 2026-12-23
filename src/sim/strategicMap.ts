import { hasText, type GameState, type OpGrade, type TheatreId, type TheatreState } from './types';
import { theatreProfileFor } from '../content/era1961/theatre';
import { EN_OPERATIONS } from '../content/era1961/en';
import { MAP_MARKERS } from '../content/era1961/mapMarkers';
import { theatreNameForTurn } from './theatreNames';

export type MapLayer = 'estado' | 'guerrilha' | 'apoio' | 'decisoes';
export type Band = 'alto' | 'medio' | 'baixo';
export type MarkerCategory =
  | 'operacao'
  | 'escola'
  | 'estradas'
  | 'saude'
  | 'aldeamento'
  | 'guarnicao'
  | 'mobilizacao'
  | 'coacao';

export interface MapMarker {
  id: string;
  theatre: TheatreId | 'lisboa';
  category: MarkerCategory;
  tone: 'neutro' | 'tenso';
  source: 'flag' | 'operacao' | 'estado';
  labelPt: string;
  labelEn: string;
  detailPt?: string;
  detailEn?: string;
}

export interface OpSummary {
  opId: string;
  namePt: string;
  nameEn: string;
  nameEnFallback: boolean;
  theatre: TheatreId;
  phaseIndex: number;
  phaseCount: number;
  status: 'emCurso' | 'concluida';
  grade: OpGrade;
  exposed: boolean;
  alternateHistory: boolean;
}

export interface TheatreMapView {
  id: TheatreId;
  presence: { band: Band; value: number };
  insurgent: { band: Band; value: number };
  support: { band: Band; value: number };
  coerced: boolean;
  frontOpen: boolean;
  markers: MapMarker[];
  operations: OpSummary[];
}

export interface MapTextSection {
  id: string;
  headingPt: string;
  headingEn: string;
  lines: { pt: string; en: string }[];
}

export interface StrategicMapModel {
  turn: number;
  theatres: Record<TheatreId, TheatreMapView>;
  lisboa: { markers: MapMarker[] };
  textAlternative: MapTextSection[];
  operationNameFallback: boolean;
}

export const MAP_BANDS = {
  estado: { alto: 75, medio: 50 },
  guerrilha: { medio: 15, alto: 35 },
  apoio: { alto: 65, medio: 45 },
} as const;

export const LAYER_LABELS: Record<MapLayer, { pt: string; en: string }> = {
  estado: { pt: 'Estado', en: 'State' },
  guerrilha: { pt: 'Guerrilha', en: 'Guerrilla' },
  apoio: { pt: 'Apoio', en: 'Support' },
  decisoes: { pt: 'Decisões', en: 'Decisions' },
};

export const BAND_LABELS: Record<'estado' | 'guerrilha' | 'apoio', Record<Band, { pt: string; en: string }>> = {
  estado: {
    alto: { pt: 'Sólida', en: 'Solid' },
    medio: { pt: 'Disputada', en: 'Contested' },
    baixo: { pt: 'Ténue', en: 'Tenuous' },
  },
  guerrilha: {
    alto: { pt: 'Intensa', en: 'Intense' },
    medio: { pt: 'Activa', en: 'Active' },
    baixo: { pt: 'Latente', en: 'Latent' },
  },
  apoio: {
    alto: { pt: 'Cooperante', en: 'Cooperative' },
    medio: { pt: 'Condicionado', en: 'Conditional' },
    baixo: { pt: 'Hostil ou ausente', en: 'Hostile or absent' },
  },
};

export const CATEGORY_ORDER: MarkerCategory[] = [
  'operacao',
  'escola',
  'estradas',
  'saude',
  'aldeamento',
  'guarnicao',
  'mobilizacao',
  'coacao',
];

export const CATEGORY_LABELS: Record<MarkerCategory, { pt: string; en: string }> = {
  operacao: { pt: 'Operação', en: 'Operation' },
  escola: { pt: 'Escola', en: 'School' },
  estradas: { pt: 'Estradas', en: 'Roads' },
  saude: { pt: 'Saúde', en: 'Health' },
  aldeamento: { pt: 'Aldeamento', en: 'Village' },
  guarnicao: { pt: 'Guarnição', en: 'Garrison' },
  mobilizacao: { pt: 'Mobilização', en: 'Mobilisation' },
  coacao: { pt: 'Coacção', en: 'Coercion' },
};

const THEATRE_IDS: TheatreId[] = ['angola', 'guine', 'mocambique'];
const FRONT_OPENING_TURN: Record<TheatreId, number> = {
  angola: Number.NEGATIVE_INFINITY,
  guine: 6,
  mocambique: 11,
};

const STATUS_LABELS: Record<'emCurso' | 'concluida', { pt: string; en: string }> = {
  emCurso: { pt: 'em curso', en: 'in progress' },
  concluida: { pt: 'concluída', en: 'completed' },
};

const GRADE_LABELS: Record<OpGrade, { pt: string; en: string }> = {
  falha: { pt: 'Falhanço', en: 'Failure' },
  parcial: { pt: 'Parcial', en: 'Partial' },
  historico: { pt: 'Histórico', en: 'Historical' },
  sucesso: { pt: 'Sucesso', en: 'Success' },
  excepcional: { pt: 'Excecional', en: 'Exceptional' },
};

const NO_MARKERS_LINE = { pt: 'Sem marcas activas', en: 'No active markers' };
const NO_OPERATIONS_LINE = { pt: 'Operações: nenhuma', en: 'Operations: none' };
const FRONT_CLOSED_LINE = { pt: 'Frente ainda sem operações', en: 'Front not yet open' };
const COERCED_LINE = { pt: 'Pacificado sob coacção · apoio frágil', en: 'Pacified under coercion · fragile support' };

export function bandFor(value: number, layer: 'estado' | 'guerrilha' | 'apoio'): Band {
  if (layer === 'estado') {
    if (value >= MAP_BANDS.estado.alto) return 'alto';
    if (value >= MAP_BANDS.estado.medio) return 'medio';
    return 'baixo';
  }
  if (layer === 'guerrilha') {
    if (value >= MAP_BANDS.guerrilha.alto) return 'alto';
    if (value >= MAP_BANDS.guerrilha.medio) return 'medio';
    return 'baixo';
  }
  if (value >= MAP_BANDS.apoio.alto) return 'alto';
  if (value >= MAP_BANDS.apoio.medio) return 'medio';
  return 'baixo';
}

function compareText(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function collectOperations(state: GameState): Record<TheatreId, OpSummary[]> {
  const byTheatre: Record<TheatreId, OpSummary[]> = { angola: [], guine: [], mocambique: [] };
  const entries = Object.entries(state.operationProgress ?? {}).sort(([opIdA, a], [opIdB, b]) => {
    const turnDelta = (a.startedTurn ?? 0) - (b.startedTurn ?? 0);
    if (turnDelta !== 0) return turnDelta;
    return compareText(opIdA, opIdB);
  });
  for (const [opId, progress] of entries) {
    const profile = theatreProfileFor(opId);
    if (!profile) continue;
    const enName = EN_OPERATIONS[opId]?.name;
    const nameEnFallback = !hasText(enName);
    const phaseCount = profile.phases.length;
    const phaseIndex = Math.max(0, Math.min(progress.phaseIndex, phaseCount));
    byTheatre[profile.theatre].push({
      opId,
      namePt: profile.name,
      nameEn: hasText(enName) ? enName : profile.name,
      nameEnFallback,
      theatre: profile.theatre,
      phaseIndex,
      phaseCount,
      status: progress.status,
      grade: progress.grade,
      exposed: Boolean(progress.exposed),
      alternateHistory: Boolean(progress.alternateHistory),
    });
  }
  return byTheatre;
}

function markerFromRegistry(def: (typeof MAP_MARKERS)[number]): MapMarker {
  return {
    id: `flag:${def.flag}`,
    theatre: def.theatre,
    category: def.category,
    tone: def.tone,
    source: 'flag',
    labelPt: def.labelPt,
    labelEn: def.labelEn,
    ...(def.detailPt !== undefined ? { detailPt: def.detailPt } : {}),
    ...(def.detailEn !== undefined ? { detailEn: def.detailEn } : {}),
  };
}

function operationMarker(op: OpSummary): MapMarker {
  const phasePt = `Fase ${op.phaseIndex}/${op.phaseCount}`;
  const phaseEn = `Phase ${op.phaseIndex}/${op.phaseCount}`;
  const statusPt = STATUS_LABELS[op.status].pt;
  const statusEn = STATUS_LABELS[op.status].en;
  const gradePt = GRADE_LABELS[op.grade].pt;
  const gradeEn = GRADE_LABELS[op.grade].en;
  const alternatePt = op.alternateHistory ? 'História alternativa' : 'Percurso histórico';
  const alternateEn = op.alternateHistory ? 'Alternate history' : 'Historical path';
  return {
    id: `operacao:${op.opId}`,
    theatre: op.theatre,
    category: 'operacao',
    tone: op.exposed ? 'tenso' : 'neutro',
    source: 'operacao',
    labelPt: `${op.namePt} · ${phasePt} · ${statusPt}`,
    labelEn: `${op.nameEn} · ${phaseEn} · ${statusEn}`,
    detailPt: `${phasePt} · ${statusPt} · ${gradePt} · ${alternatePt} · ${op.exposed ? 'Exposta' : 'Sem exposição'}`,
    detailEn: `${phaseEn} · ${statusEn} · ${gradeEn} · ${alternateEn} · ${op.exposed ? 'Exposed' : 'No exposure'}`,
  };
}

function garrisonMarker(theatre: TheatreState): MapMarker {
  const troops = Math.round(theatre.tropas);
  return {
    id: `estado:${theatre.id}:guarnicao`,
    theatre: theatre.id,
    category: 'guarnicao',
    tone: 'neutro',
    source: 'estado',
    labelPt: 'Guarnição',
    labelEn: 'Garrison',
    detailPt: `${troops} mil homens`,
    detailEn: `${troops}k men`,
  };
}

function markerLine(marker: MapMarker): { pt: string; en: string } {
  const categoryPt = CATEGORY_LABELS[marker.category].pt;
  const categoryEn = CATEGORY_LABELS[marker.category].en;
  const prefixPt = categoryPt === marker.labelPt ? '' : `${categoryPt}: `;
  const prefixEn = categoryEn === marker.labelEn ? '' : `${categoryEn}: `;
  return {
    pt: `${prefixPt}${marker.labelPt}${marker.detailPt ? ` · ${marker.detailPt}` : ''}`,
    en: `${prefixEn}${marker.labelEn}${marker.detailEn ? ` · ${marker.detailEn}` : ''}`,
  };
}

function operationLine(op: OpSummary): { pt: string; en: string } {
  const alternatePt = op.alternateHistory ? ' · História alternativa' : '';
  const alternateEn = op.alternateHistory ? ' · Alternate history' : '';
  return {
    pt: `Operação: ${op.namePt} — Fase ${op.phaseIndex}/${op.phaseCount} · ${STATUS_LABELS[op.status].pt} · ${GRADE_LABELS[op.grade].pt}${alternatePt}${op.exposed ? ' · Exposta' : ''}`,
    en: `Operation: ${op.nameEn} — Phase ${op.phaseIndex}/${op.phaseCount} · ${STATUS_LABELS[op.status].en} · ${GRADE_LABELS[op.grade].en}${alternateEn}${op.exposed ? ' · Exposed' : ''}`,
  };
}

function theatreSection(view: TheatreMapView, turn: number): MapTextSection {
  const name = {
    pt: theatreNameForTurn(view.id, 'pt', turn),
    en: theatreNameForTurn(view.id, 'en', turn),
  };
  const lines: { pt: string; en: string }[] = [
    {
      pt: `Estado: ${BAND_LABELS.estado[view.presence.band].pt} · ${view.presence.value}`,
      en: `State: ${BAND_LABELS.estado[view.presence.band].en} · ${view.presence.value}`,
    },
    {
      pt: `Guerrilha: ${BAND_LABELS.guerrilha[view.insurgent.band].pt} · ${view.insurgent.value}`,
      en: `Guerrilla: ${BAND_LABELS.guerrilha[view.insurgent.band].en} · ${view.insurgent.value}`,
    },
    {
      pt: `Apoio: ${BAND_LABELS.apoio[view.support.band].pt} · ${view.support.value}`,
      en: `Support: ${BAND_LABELS.apoio[view.support.band].en} · ${view.support.value}`,
    },
  ];
  if (view.coerced) lines.push(COERCED_LINE);
  if (!view.frontOpen) lines.push(FRONT_CLOSED_LINE);
  if (view.operations.length === 0) {
    lines.push(NO_OPERATIONS_LINE);
  } else {
    for (const op of view.operations) lines.push(operationLine(op));
  }
  if (view.markers.length === 0) {
    lines.push(NO_MARKERS_LINE);
  } else {
    for (const marker of view.markers) lines.push(markerLine(marker));
  }
  return {
    id: view.id,
    headingPt: name.pt,
    headingEn: name.en,
    lines,
  };
}

function lisboaSection(markers: MapMarker[]): MapTextSection {
  const lines = markers.length === 0 ? [NO_MARKERS_LINE] : markers.map(markerLine);
  return {
    id: 'lisboa',
    headingPt: 'Portugal — decisões nacionais',
    headingEn: 'Portugal — national decisions',
    lines,
  };
}

export function deriveStrategicMap(state: GameState): StrategicMapModel {
  const flags = state.flags ?? {};
  const operationsByTheatre = collectOperations(state);
  const theatres = {} as Record<TheatreId, TheatreMapView>;

  for (const id of THEATRE_IDS) {
    const theatre = state.theatres[id];
    const presence = { band: bandFor(theatre.controlo, 'estado'), value: Math.round(theatre.controlo) };
    const insurgent = { band: bandFor(theatre.guerrilha, 'guerrilha'), value: Math.round(theatre.guerrilha) };
    const support = { band: bandFor(theatre.apoio, 'apoio'), value: Math.round(theatre.apoio) };
    const frontOpen = Boolean(theatre.active) && state.turn >= FRONT_OPENING_TURN[id];
    const markers: MapMarker[] = [];
    for (const def of MAP_MARKERS) {
      if (def.theatre !== id) continue;
      if (!flags[def.flag]) continue;
      markers.push(markerFromRegistry(def));
    }
    const operations = operationsByTheatre[id];
    for (const op of operations) markers.push(operationMarker(op));
    if (frontOpen) markers.push(garrisonMarker(theatre));
    const coerced =
      presence.band === 'alto' &&
      support.band !== 'alto' &&
      markers.some((marker) => marker.category === 'aldeamento' || marker.category === 'coacao');
    theatres[id] = {
      id,
      presence,
      insurgent,
      support,
      coerced,
      frontOpen,
      markers,
      operations,
    };
  }

  const lisboaMarkers: MapMarker[] = [];
  for (const def of MAP_MARKERS) {
    if (def.theatre !== 'lisboa') continue;
    if (!flags[def.flag]) continue;
    lisboaMarkers.push(markerFromRegistry(def));
  }

  const operationNameFallback = Object.values(theatres).some((view) =>
    view.operations.some((op) => op.nameEnFallback),
  );

  return {
    turn: state.turn,
    theatres,
    lisboa: { markers: lisboaMarkers },
    textAlternative: [
      lisboaSection(lisboaMarkers),
      ...THEATRE_IDS.map((id) => theatreSection(theatres[id], state.turn)),
    ],
    operationNameFallback,
  };
}
