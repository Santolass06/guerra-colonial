import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  BAND_LABELS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  LAYER_LABELS,
  MAP_BANDS,
  bandFor,
  deriveStrategicMap,
  type Band,
  type MapLayer,
  type MapMarker,
  type MarkerCategory,
} from '../src/sim/strategicMap';
import { MAP_MARKERS } from '../src/content/era1961/mapMarkers';
import { createInitialState } from '../src/sim/engine';
import { theatreProfileFor } from '../src/content/era1961/theatre';
import { translate } from '../src/i18n';
import { EN_OPERATIONS } from '../src/content/era1961/en';
import type { GameState, OperationProgress, TheatreId } from '../src/sim/types';

const THEATRE_IDS: TheatreId[] = ['angola', 'guine', 'mocambique'];

function withFlags(state: GameState, flags: Record<string, boolean | number | string>): GameState {
  return { ...state, flags: { ...state.flags, ...flags } };
}

function withTheatre(
  state: GameState,
  id: TheatreId,
  patch: Partial<GameState['theatres'][TheatreId]>,
): GameState {
  return {
    ...state,
    theatres: { ...state.theatres, [id]: { ...state.theatres[id], ...patch } },
  };
}

function progressFor(opId: string, overrides: Partial<OperationProgress> = {}): OperationProgress {
  const profile = theatreProfileFor(opId)!;
  return {
    opId,
    plan: profile.historicalPlan,
    startedTurn: profile.baselineTurn,
    resolvedTurn: profile.baselineTurn,
    score: 55,
    grade: 'historico',
    alternateHistory: false,
    phaseIndex: 1,
    status: 'emCurso',
    exposed: false,
    exposureRisk: 0,
    ...overrides,
  };
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else if (path.endsWith('.ts')) out.push(path);
  }
  return out;
}

function contentFlags(): Set<string> {
  const found = new Set<string>();
  for (const file of walk('src/content/era1961')) {
    const text = readFileSync(file, 'utf8');
    for (const block of text.matchAll(/flags:\s*\{([^}]*)\}/gs)) {
      for (const key of block[1].matchAll(/([A-Za-z_]\w*)\s*:/g)) found.add(key[1]);
    }
    for (const flag of text.matchAll(/flag:\s*['"]([^'"]+)['"]/g)) found.add(flag[1]);
  }
  return found;
}

function allModelMarkers(model: ReturnType<typeof deriveStrategicMap>): MapMarker[] {
  return [...model.lisboa.markers, ...THEATRE_IDS.flatMap((id) => model.theatres[id].markers)];
}

describe('strategic map honesty copy', () => {
  it('discloses independent panel scales in Portuguese and English', () => {
    expect(translate('pt', 'map.honesty')).toBe('Esquema · sem precisão provincial · painéis em escalas diferentes');
    expect(translate('en', 'map.honesty')).toBe('Schematic · no provincial precision · panels use different scales');
  });
});

describe('strategic map bands, layers and labels', () => {
  it('exports the calibrated band cuts and applies inclusive lower boundaries', () => {
    expect(MAP_BANDS).toEqual({
      estado: { alto: 75, medio: 50 },
      guerrilha: { medio: 15, alto: 35 },
      apoio: { alto: 65, medio: 45 },
    });
    expect([74.999, 75, 50, 49.999].map((v) => bandFor(v, 'estado'))).toEqual(['medio', 'alto', 'medio', 'baixo']);
    expect([34.999, 35, 15, 14.999].map((v) => bandFor(v, 'guerrilha'))).toEqual(['medio', 'alto', 'medio', 'baixo']);
    expect([64.999, 65, 45, 44.999].map((v) => bandFor(v, 'apoio'))).toEqual(['medio', 'alto', 'medio', 'baixo']);
    expect(bandFor(100, 'estado')).toBe('alto');
    expect(bandFor(0, 'estado')).toBe('baixo');
    expect(bandFor(100, 'guerrilha')).toBe('alto');
    expect(bandFor(0, 'guerrilha')).toBe('baixo');
    expect(bandFor(100, 'apoio')).toBe('alto');
    expect(bandFor(0, 'apoio')).toBe('baixo');
  });

  it('provides complete bilingual layer, band and category labels in the dossier wording', () => {
    const layers: MapLayer[] = ['estado', 'guerrilha', 'apoio', 'decisoes'];
    expect(Object.keys(LAYER_LABELS)).toEqual(layers);
    for (const layer of layers) {
      expect(LAYER_LABELS[layer].pt.length).toBeGreaterThan(0);
      expect(LAYER_LABELS[layer].en.length).toBeGreaterThan(0);
      expect(LAYER_LABELS[layer].pt).not.toBe(LAYER_LABELS[layer].en);
    }
    expect(BAND_LABELS.estado).toEqual({
      alto: { pt: 'Sólida', en: 'Solid' },
      medio: { pt: 'Disputada', en: 'Contested' },
      baixo: { pt: 'Ténue', en: 'Tenuous' },
    });
    expect(BAND_LABELS.guerrilha).toEqual({
      alto: { pt: 'Intensa', en: 'Intense' },
      medio: { pt: 'Activa', en: 'Active' },
      baixo: { pt: 'Latente', en: 'Latent' },
    });
    expect(BAND_LABELS.apoio).toEqual({
      alto: { pt: 'Cooperante', en: 'Cooperative' },
      medio: { pt: 'Condicionado', en: 'Conditional' },
      baixo: { pt: 'Hostil ou ausente', en: 'Hostile or absent' },
    });
    for (const layer of ['estado', 'guerrilha', 'apoio'] as const) {
      for (const band of ['alto', 'medio', 'baixo'] as Band[]) {
        expect(BAND_LABELS[layer][band].pt.length).toBeGreaterThan(0);
        expect(BAND_LABELS[layer][band].en.length).toBeGreaterThan(0);
        expect(BAND_LABELS[layer][band].pt).not.toBe(BAND_LABELS[layer][band].en);
      }
    }
    expect(CATEGORY_ORDER).toEqual([
      'operacao',
      'escola',
      'estradas',
      'saude',
      'aldeamento',
      'guarnicao',
      'mobilizacao',
      'coacao',
    ]);
    expect(Object.keys(CATEGORY_LABELS).sort()).toEqual([...CATEGORY_ORDER].sort());
    for (const category of CATEGORY_ORDER) {
      expect(CATEGORY_LABELS[category].pt.length).toBeGreaterThan(0);
      expect(CATEGORY_LABELS[category].en.length).toBeGreaterThan(0);
      expect(CATEGORY_LABELS[category].pt).not.toBe(CATEGORY_LABELS[category].en);
    }
  });
});

describe('deriveStrategicMap determinism, inputs and prose alternative', () => {
  it('is deterministic, reads only turn/theatres/flags/operationProgress and never mutates state', () => {
    const initial = createInitialState();
    const state: GameState = {
      ...withFlags(withTheatre(initial, 'angola', { controlo: 78, apoio: 50 }), {
        censura1961: true,
        aldeamentos: true,
      }),
      turn: 12,
      operationProgress: {
        op_tridente: progressFor('op_tridente', { startedTurn: 9, phaseIndex: 2, status: 'concluida' }),
      },
    };
    const before = JSON.stringify(state);
    const first = deriveStrategicMap(state);
    const second = deriveStrategicMap(state);
    expect(first).toEqual(second);
    expect(JSON.stringify(state)).toBe(before);

    const noisy: GameState = {
      ...state,
      phase: 'report',
      meters: { ...state.meters, economia: 1 },
      reservas: -999,
      reports: [
        {
          turn: 12,
          periodLabel: 'test',
          title: 'test',
          narrative: ['test'],
          war: {
            militaresMortos: 1,
            civisMortos: 2,
            guerrilhaMortos: 3,
            controloDelta: -5,
            guerrilhaDelta: 5,
            apoioDelta: -5,
            tropas: 10,
          },
          before: { reservas: 0, meters: state.meters, angola: { controlo: 50, guerrilha: 50, apoio: 50, tropas: 1 } },
          after: { reservas: -999, meters: state.meters, angola: { controlo: 45, guerrilha: 55, apoio: 45, tropas: 10 } },
          press: [],
          warnings: ['noise'],
        },
      ],
      history: [{ turn: 12, title: 'noise', choiceLabel: 'noise' }],
      requests: { req_estrada: 'sim' },
      inbox: [],
      rngSeed: 42,
    };
    expect(deriveStrategicMap(noisy)).toEqual(first);
  });

  it('derives initial bands, garrison marker and front-open state by theatre and turn', () => {
    const initial = createInitialState();
    const model = deriveStrategicMap({ ...initial, turn: 0 });
    expect(model.theatres.angola.presence).toEqual({ band: 'alto', value: 80 });
    expect(model.theatres.angola.insurgent).toEqual({ band: 'baixo', value: 10 });
    expect(model.theatres.angola.support).toEqual({ band: 'medio', value: 52 });
    expect(model.theatres.angola.frontOpen).toBe(true);
    expect(model.theatres.guine.frontOpen).toBe(false);
    expect(model.theatres.mocambique.frontOpen).toBe(false);

    const garrison = model.theatres.angola.markers.find((m) => m.source === 'estado');
    expect(garrison).toMatchObject({
      id: 'estado:angola:guarnicao',
      theatre: 'angola',
      category: 'guarnicao',
      tone: 'neutro',
      source: 'estado',
      labelPt: 'Guarnição',
      labelEn: 'Garrison',
      detailPt: '5 mil homens',
      detailEn: '5k men',
    });
    expect(model.theatres.guine.markers).toEqual([]);
    expect(model.theatres.mocambique.markers).toEqual([]);

    const state6 = { ...initial, turn: 6 };
    const turn6 = deriveStrategicMap(state6);
    expect(turn6.theatres.guine.frontOpen).toBe(true);
    expect(turn6.theatres.mocambique.frontOpen).toBe(false);
    expect(turn6.theatres.guine.markers.some((m) => m.category === 'guarnicao')).toBe(true);

    const state11 = { ...initial, turn: 11 };
    const turn11 = deriveStrategicMap(state11);
    expect(turn11.theatres.guine.frontOpen).toBe(true);
    expect(turn11.theatres.mocambique.frontOpen).toBe(true);

    const closed = deriveStrategicMap(withTheatre(state11, 'mocambique', { active: false }));
    expect(closed.theatres.mocambique.frontOpen).toBe(false);
    expect(closed.theatres.mocambique.markers).toEqual([]);

    const prec = deriveStrategicMap({
      ...state11,
      turn: 30,
      theatres: {
        angola: { ...state11.theatres.angola, active: false },
        guine: { ...state11.theatres.guine, active: false },
        mocambique: { ...state11.theatres.mocambique, active: false },
      },
    });
    expect(THEATRE_IDS.map((id) => prec.theatres[id].frontOpen)).toEqual([false, false, false]);
  });

  it('produces a non-empty bilingual ordered text alternative including inactive-front notes', () => {
    const model = deriveStrategicMap({ ...createInitialState(), turn: 0 });
    expect(model.textAlternative.map((section) => section.id)).toEqual(['lisboa', 'angola', 'guine', 'mocambique']);
    for (const section of model.textAlternative) {
      expect(section.headingPt.trim().length).toBeGreaterThan(0);
      expect(section.headingEn.trim().length).toBeGreaterThan(0);
      expect(section.lines.length).toBeGreaterThan(0);
      for (const line of section.lines) {
        expect(line.pt.trim().length).toBeGreaterThan(0);
        expect(line.en.trim().length).toBeGreaterThan(0);
        expect(line.pt).not.toBe(line.en);
      }
    }
    const angola = model.textAlternative.find((section) => section.id === 'angola')!;
    const guine = model.textAlternative.find((section) => section.id === 'guine')!;
    const mocambique = model.textAlternative.find((section) => section.id === 'mocambique')!;
    expect(angola.lines.some((line) => line.pt.includes('Estado: Sólida · 80'))).toBe(true);
    expect(angola.lines.some((line) => line.pt.includes('Frente ainda sem operações'))).toBe(false);
    expect(guine.lines).toContainEqual({ pt: 'Frente ainda sem operações', en: 'Front not yet open' });
    expect(mocambique.lines).toContainEqual({ pt: 'Frente ainda sem operações', en: 'Front not yet open' });
    for (const turn of [-1, 0, 6, 11, 30]) {
      const alt = deriveStrategicMap({ ...createInitialState(), turn });
      expect(alt.textAlternative).toHaveLength(4);
      for (const section of alt.textAlternative) expect(section.lines.length).toBeGreaterThan(0);
    }
  });
});

describe('map marker registry and flag gating', () => {
  it('contains only real content flags with valid metadata and covers every panel and category', () => {
    const realFlags = contentFlags();
    expect(MAP_MARKERS.length).toBeGreaterThanOrEqual(18);
    expect(MAP_MARKERS.length).toBeLessThanOrEqual(25);
    const flags = new Set<string>();
    const validTheatres = new Set(['lisboa', ...THEATRE_IDS]);
    for (const entry of MAP_MARKERS) {
      expect(realFlags.has(entry.flag), `flag ${entry.flag} is not set anywhere in era1961 content`).toBe(true);
      expect(flags.has(entry.flag), `duplicate registry flag ${entry.flag}`).toBe(false);
      flags.add(entry.flag);
      expect(validTheatres.has(entry.theatre)).toBe(true);
      expect(CATEGORY_ORDER).toContain(entry.category);
      expect(['neutro', 'tenso']).toContain(entry.tone);
      expect(entry.labelPt.trim().length).toBeGreaterThan(0);
      expect(entry.labelEn.trim().length).toBeGreaterThan(0);
      expect(entry.labelPt).not.toBe(entry.labelEn);
      expect(Boolean(entry.detailPt)).toBe(Boolean(entry.detailEn));
      if (entry.detailPt !== undefined) {
        expect(entry.detailPt.trim().length).toBeGreaterThan(0);
        expect(entry.detailEn!.trim().length).toBeGreaterThan(0);
      }
    }
    const categories = new Set<MarkerCategory>(MAP_MARKERS.map((entry) => entry.category));
    for (const category of ['escola', 'estradas', 'saude', 'aldeamento', 'mobilizacao', 'coacao'] as MarkerCategory[]) {
      expect(categories.has(category), `registry missing category ${category}`).toBe(true);
    }
    expect(new Set(MAP_MARKERS.map((entry) => entry.theatre))).toEqual(new Set(['lisboa', 'angola', 'guine', 'mocambique']));
  });

  it('fires registry markers only for truthy known flags, in registry order and on the right panel', () => {
    const base = createInitialState();
    const emptyModel = deriveStrategicMap(base);
    expect(deriveStrategicMap(withFlags(base, { flagQueNaoExiste: true }))).toEqual(emptyModel);
    expect(
      deriveStrategicMap({
        ...base,
        flags: { censura1961: false, req_escola_sim: 0, aldeamentos: '' },
      }),
    ).toEqual(emptyModel);

    const flags = Object.fromEntries(MAP_MARKERS.map((entry) => [entry.flag, true]));
    const state: GameState = {
      ...base,
      turn: 20,
      flags,
      operationProgress: { op_norte: progressFor('op_norte', { startedTurn: 1, phaseIndex: 1 }) },
    };
    const model = deriveStrategicMap(state);
    const modelMarkers = allModelMarkers(model);
    expect(new Set(modelMarkers.map((marker) => marker.id)).size).toBe(modelMarkers.length);

    for (const entry of MAP_MARKERS) {
      const panel = entry.theatre === 'lisboa' ? model.lisboa.markers : model.theatres[entry.theatre].markers;
      const marker = panel.find((candidate) => candidate.id === `flag:${entry.flag}`);
      expect(marker, `missing marker for ${entry.flag}`).toEqual(
        expect.objectContaining({
          id: `flag:${entry.flag}`,
          theatre: entry.theatre,
          category: entry.category,
          tone: entry.tone,
          source: 'flag',
          labelPt: entry.labelPt,
          labelEn: entry.labelEn,
        }),
      );
      if (entry.detailPt !== undefined) {
        expect(marker!.detailPt).toBe(entry.detailPt);
        expect(marker!.detailEn).toBe(entry.detailEn);
      }
    }
    expect(model.lisboa.markers.map((marker) => marker.id)).toEqual(
      MAP_MARKERS.filter((entry) => entry.theatre === 'lisboa').map((entry) => `flag:${entry.flag}`),
    );
    for (const id of THEATRE_IDS) {
      expect(model.theatres[id].markers.every((marker) => marker.theatre === id)).toBe(true);
    }
    for (const marker of modelMarkers) {
      expect(CATEGORY_ORDER).toContain(marker.category);
      expect(marker.labelPt.trim().length).toBeGreaterThan(0);
      expect(marker.labelEn.trim().length).toBeGreaterThan(0);
      expect(Boolean(marker.detailPt)).toBe(Boolean(marker.detailEn));
    }
    const allCategories = new Set(modelMarkers.map((marker) => marker.category));
    expect(allCategories).toEqual(new Set(CATEGORY_ORDER));
    const text = model.textAlternative;
    const lisboaSection = text.find((section) => section.id === 'lisboa')!;
    expect(lisboaSection.headingPt).toContain('Portugal');
    expect(lisboaSection.headingEn).toContain('Portugal');
    expect(lisboaSection.headingPt).not.toContain('Lisboa');
    expect(lisboaSection.headingEn).not.toContain('Lisbon');
    expect(lisboaSection.lines.length).toBe(MAP_MARKERS.filter((entry) => entry.theatre === 'lisboa').length);
    for (const entry of MAP_MARKERS) {
      const section = text.find((item) => item.id === entry.theatre);
      if (!section) continue;
      expect(section.lines.some((line) => line.pt.includes(entry.labelPt))).toBe(true);
      expect(section.lines.some((line) => line.en.includes(entry.labelEn))).toBe(true);
    }
  });

  it('derives coercion only with high presence, non-high support and an aldeamento/coacao marker', () => {
    const base = createInitialState();
    const highPresenceLowSupport = withTheatre(base, 'angola', { controlo: 80, apoio: 50 });

    expect(deriveStrategicMap(highPresenceLowSupport).theatres.angola.coerced).toBe(false);

    const coerced = deriveStrategicMap(withFlags(highPresenceLowSupport, { aldeamentos: true }));
    expect(coerced.theatres.angola.coerced).toBe(true);
    expect(
      coerced.textAlternative
        .find((section) => section.id === 'angola')!
        .lines,
    ).toContainEqual({ pt: 'Pacificado sob coacção · apoio frágil', en: 'Pacified under coercion · fragile support' });

    expect(
      deriveStrategicMap(withFlags(withTheatre(base, 'angola', { controlo: 80, apoio: 65 }), { aldeamentos: true }))
        .theatres.angola.coerced,
    ).toBe(false);
    expect(
      deriveStrategicMap(withFlags(withTheatre(base, 'angola', { controlo: 74, apoio: 50 }), { aldeamentos: true }))
        .theatres.angola.coerced,
    ).toBe(false);
    expect(
      deriveStrategicMap(withFlags(highPresenceLowSupport, { req_pide_sim: true })).theatres.angola.coerced,
    ).toBe(true);
    expect(
      new Set(
        ['aldeamentos', 'req_pide_sim'].map((flag) => {
          const model = deriveStrategicMap(withFlags(highPresenceLowSupport, { [flag]: true }));
          const marker = model.theatres.angola.markers.find((item) => item.source === 'flag')!;
          expect(['aldeamento', 'coacao']).toContain(marker.category);
          return marker.category;
        }),
      ),
    ).toEqual(new Set(['aldeamento', 'coacao']));
  });

  it('keeps national decisions on Portugal (lisboa model key) and theatre flags on their own theatre', () => {
    const state = withFlags(createInitialState(), {
      censura1961: true,
      req_escola_sim: true,
      spinolaApoiado: true,
      sectorF: true,
    });
    const model = deriveStrategicMap(state);
    expect(model.lisboa.markers.map((marker) => marker.id)).toEqual(['flag:censura1961']);
    expect(model.theatres.angola.markers.map((marker) => marker.id)).toContain('flag:req_escola_sim');
    expect(model.theatres.guine.markers.map((marker) => marker.id)).toContain('flag:spinolaApoiado');
    expect(model.theatres.mocambique.markers.map((marker) => marker.id)).toContain('flag:sectorF');
    expect(model.theatres.angola.markers.some((marker) => marker.id === 'flag:spinolaApoiado')).toBe(false);
    expect(model.lisboa.markers[0].theatre).toBe('lisboa');
  });
});

describe('operation markers and summaries', () => {
  it('follows phase clamping, status, grade, exposure, alternate history and theatre grouping', () => {
    const base = { ...createInitialState(), turn: 25 };
    const tridenteProfile = theatreProfileFor('op_tridente')!;
    const marVerdeProfile = theatreProfileFor('op_mar_verde')!;
    const aguiaProfile = theatreProfileFor('op_aguia')!;
    const state: GameState = {
      ...base,
      operationProgress: {
        op_mar_verde: progressFor('op_mar_verde', {
          startedTurn: 25,
          phaseIndex: 0,
          status: 'concluida',
          grade: 'excepcional',
          exposed: true,
          alternateHistory: true,
        }),
        op_tridente: progressFor('op_tridente', {
          startedTurn: 9,
          phaseIndex: 99,
          status: 'emCurso',
          grade: 'historico',
          exposed: false,
          alternateHistory: false,
        }),
        op_aguia: progressFor('op_aguia', {
          startedTurn: 13,
          phaseIndex: 1,
          status: 'emCurso',
          grade: 'sucesso',
          exposed: false,
          alternateHistory: true,
        }),
        fake_operation: progressFor('op_aguia', { opId: 'fake_operation', startedTurn: 13 }),
      },
    };
    const model = deriveStrategicMap(state);
    expect(model.theatres.guine.operations.map((op) => op.opId)).toEqual(['op_tridente', 'op_mar_verde']);
    expect(model.theatres.mocambique.operations.map((op) => op.opId)).toEqual(['op_aguia']);
    expect(model.theatres.angola.operations).toEqual([]);
    expect(model.operationNameFallback).toBe(false);

    const tridente = model.theatres.guine.operations.find((op) => op.opId === 'op_tridente')!;
    expect(tridente).toEqual({
      opId: 'op_tridente',
      namePt: tridenteProfile.name,
      nameEn: EN_OPERATIONS.op_tridente.name,
      nameEnFallback: false,
      theatre: 'guine',
      phaseIndex: tridenteProfile.phases.length,
      phaseCount: tridenteProfile.phases.length,
      status: 'emCurso',
      grade: 'historico',
      exposed: false,
      alternateHistory: false,
    });
    const tridenteMarker = model.theatres.guine.markers.find((marker) => marker.id === 'operacao:op_tridente')!;
    expect(tridenteMarker).toMatchObject({
      category: 'operacao',
      tone: 'neutro',
      source: 'operacao',
      theatre: 'guine',
    });
    expect(tridenteMarker.labelPt).toContain(tridenteProfile.name);
    expect(tridenteMarker.labelPt).toContain(`Fase ${tridenteProfile.phases.length}/${tridenteProfile.phases.length}`);
    expect(tridenteMarker.labelPt).toContain('em curso');
    expect(tridenteMarker.labelEn).toContain(EN_OPERATIONS.op_tridente.name);
    expect(tridenteMarker.labelEn).toContain('Phase');
    expect(tridenteMarker.labelEn).toContain('in progress');
    expect(tridenteMarker.detailPt).toContain('Histórico');
    expect(tridenteMarker.detailPt).toContain('Percurso histórico');
    expect(tridenteMarker.detailPt).not.toContain('História alternativa');
    expect(tridenteMarker.detailPt).not.toContain('Exposta');
    expect(tridenteMarker.detailEn).toContain('Historical path');
    expect(tridenteMarker.detailEn).not.toContain('Alternate history');
    expect(tridenteMarker.detailEn).not.toContain('Exposed');

    const marVerde = model.theatres.guine.operations.find((op) => op.opId === 'op_mar_verde')!;
    expect(marVerde.phaseCount).toBe(marVerdeProfile.phases.length);
    expect(marVerde.nameEn).toBe(EN_OPERATIONS.op_mar_verde.name);
    const marVerdeMarker = model.theatres.guine.markers.find((marker) => marker.id === 'operacao:op_mar_verde')!;
    expect(marVerdeMarker.tone).toBe('tenso');
    expect(marVerdeMarker.labelPt).toContain('concluída');
    expect(marVerdeMarker.labelPt).toContain('Fase 0/');
    expect(marVerdeMarker.detailPt).toContain('Excecional');
    expect(marVerdeMarker.detailPt).toContain('História alternativa');
    expect(marVerdeMarker.detailPt).toContain('Exposta');
    expect(marVerdeMarker.detailEn).toContain('Exceptional');
    expect(marVerdeMarker.detailEn).toContain('Alternate history');
    expect(marVerdeMarker.detailEn).toContain('Exposed');

    const aguia = model.theatres.mocambique.operations[0];
    expect(aguia).toMatchObject({
      opId: 'op_aguia',
      theatre: 'mocambique',
      phaseIndex: 1,
      phaseCount: aguiaProfile.phases.length,
      grade: 'sucesso',
      alternateHistory: true,
    });
    expect(model.theatres.mocambique.markers.some((marker) => marker.id === 'operacao:fake_operation')).toBe(false);

    const guineSection = model.textAlternative.find((section) => section.id === 'guine')!;
    expect(guineSection.lines.some((line) => line.pt.includes(tridenteProfile.name) && line.pt.includes('Fase'))).toBe(true);
    expect(guineSection.lines.some((line) => line.en.includes(EN_OPERATIONS.op_tridente.name) && line.en.includes('Phase'))).toBe(true);
    expect(deriveStrategicMap(state)).toEqual(model);
  });

  it.each(['', '   '])('falls back to the PT operation name throughout the model for blank EN value %j', (blank) => {
    const profile = theatreProfileFor('op_tridente')!;
    const en = EN_OPERATIONS.op_tridente;
    const originalEn = en.name;
    en.name = blank;
    try {
      const state: GameState = {
        ...createInitialState(),
        operationProgress: { op_tridente: progressFor('op_tridente', { startedTurn: 9 }) },
      };
      const model = deriveStrategicMap(state);
      const summary = model.theatres.guine.operations.find((op) => op.opId === 'op_tridente')!;
      expect(summary.nameEn).toBe(profile.name);
      expect(summary.nameEnFallback).toBe(true);
      expect(model.operationNameFallback).toBe(true);
      const marker = model.theatres.guine.markers.find((item) => item.id === 'operacao:op_tridente')!;
      expect(marker.labelEn).toContain(profile.name);
      const section = model.textAlternative.find((item) => item.id === 'guine')!;
      expect(section.lines.some((line) => line.en.includes(profile.name) && line.en.includes('Phase'))).toBe(true);
    } finally {
      en.name = originalEn;
    }
  });

  it('handles reversed operationProgress insertion order deterministically and keeps all marker text bilingual', () => {
    const base = { ...createInitialState(), turn: 25 };
    const first: GameState = {
      ...base,
      operationProgress: {
        op_tridente: progressFor('op_tridente', { startedTurn: 9 }),
        op_aguia: progressFor('op_aguia', { startedTurn: 13 }),
      },
    };
    const second: GameState = {
      ...base,
      operationProgress: {
        op_aguia: progressFor('op_aguia', { startedTurn: 13 }),
        op_tridente: progressFor('op_tridente', { startedTurn: 9 }),
      },
    };
    const a = deriveStrategicMap(first);
    const b = deriveStrategicMap(second);
    expect(a).toEqual(b);
    for (const marker of allModelMarkers(b)) {
      expect(marker.labelPt.trim().length).toBeGreaterThan(0);
      expect(marker.labelEn.trim().length).toBeGreaterThan(0);
      expect(marker.labelPt).not.toBe(marker.labelEn);
      if (marker.detailPt !== undefined) {
        expect(marker.detailPt.trim().length).toBeGreaterThan(0);
        expect(marker.detailEn?.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
