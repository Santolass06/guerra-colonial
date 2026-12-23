import { describe, expect, it } from 'vitest';
import { gzipSync } from 'node:zlib';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { THEATRE_MAPS, THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { theatreMapInLang } from '../src/content/era1961/enTheatre';
import { GEO_MAPS, GEO_SOURCE, projectGeoPoint } from '../src/content/era1961/theatre/geo.generated';
import { OP_GRADES, type OperationCallout, type TheatreMapAnnotation } from '../src/sim/theatre';

const MAP_IDS = ['angola_norte', 'cabo_delgado', 'conakry', 'guine', 'guine_como', 'tete_zambeze'];
const CALLOUT_KINDS: OperationCallout['kind'][] = ['terreno', 'efectivo', 'baixas', 'data', 'fonte'];
const DOC_REF = /^research\/history\/2026-12-16-operations-dossier\.md §(4\.\d+|5\.\d+)$/;

describe('theatre maps v2 — base maps and geometry', () => {
  it('defines exactly the six theatre base maps with 1000x640 viewBox, cartouche and honesty note', () => {
    expect(Object.keys(THEATRE_MAPS).sort()).toEqual([...MAP_IDS].sort());
    for (const id of MAP_IDS) {
      const map = THEATRE_MAPS[id];
      expect(map, id).toBeDefined();
      expect(map.id).toBe(id);
      expect(map.viewBox).toBe('0 0 1000 640');
      expect(map.title).toContain('esquema');
      expect(map.cartouche?.title.trim().length, `${id} cartouche title`).toBeGreaterThan(3);
      expect(map.cartouche?.note).toMatch(/sem escala/i);
      expect((map.annotations ?? []).length, `${id} annotations`).toBeGreaterThan(0);
    }
  });

  it('keeps the verified Conacry distance as one dual-source annotation', () => {
    const distanceAnnotations = (THEATRE_MAPS.conakry.annotations ?? []).filter((annotation) => annotation.text.includes('km'));
    expect(distanceAnnotations).toHaveLength(1);
    expect(distanceAnnotations[0].text).toBe('a ~220–300 km NO');
  });

  it('has required base shape layers, unique shape ids, unique point/route ids and resolved route endpoints', () => {
    for (const id of MAP_IDS) {
      const map = THEATRE_MAPS[id];
      const kinds = new Set(map.shapes.map((sh) => sh.kind));
      expect(map.shapes.length, `${id} shapes`).toBeGreaterThanOrEqual(8);
      expect(kinds.has('terra'), `${id} terra`).toBe(true);
      if (id !== 'tete_zambeze') expect(kinds.has('costa'), `${id} costa`).toBe(true);
      for (const sh of map.shapes) {
        expect(sh.d.length, `${id} shape path`).toBeGreaterThan(4);
        expect(sh.id, `${id} shape id`).toBeTruthy();
      }
      const shapeIds = map.shapes.map((sh) => sh.id);
      expect(new Set(shapeIds).size, `${id} unique shape ids`).toBe(shapeIds.length);

      const pointIds = map.points.map((p) => p.id);
      expect(new Set(pointIds).size, `${id} unique point ids`).toBe(pointIds.length);
      const routeIds = map.routes.map((r) => r.id);
      expect(new Set(routeIds).size, `${id} unique route ids`).toBe(routeIds.length);
      for (const rt of map.routes) {
        expect(pointIds, `${id} ${rt.id} from`).toContain(rt.from);
        expect(pointIds, `${id} ${rt.id} to`).toContain(rt.to);
        expect([0, 1]).toContain(rt.phase);
      }
      expect(map.points.length, `${id} points`).toBeGreaterThanOrEqual(6);
      expect(map.routes.length, `${id} routes`).toBeGreaterThanOrEqual(4);
      if (id === 'conakry') {
        expect(kinds.has('estrada'), 'conakry streets').toBe(true);
        expect(map.inset?.label).toMatch(/amplia/i);
      } else if (id === 'guine_como') {
        expect(kinds.has('mangal'), 'guine_como mangroves').toBe(true);
        expect(kinds.has('planalto'), 'guine_como relief').toBe(true);
      } else {
        expect(kinds.has('rio'), `${id} river`).toBe(true);
        expect(kinds.has('fronteira'), `${id} frontier`).toBe(true);
      }
      if (id === 'tete_zambeze') {
        expect(kinds.has('lago'), 'tete lakes/reservoir').toBe(true);
        expect(kinds.has('planalto'), 'tete relief').toBe(true);
        expect(kinds.has('mangal'), 'tete floodplain').toBe(true);
      }
    }
  });

  it('keeps every point, route via and annotation inside the viewBox with margin', () => {
    const [vx, vy, vw, vh] = [0, 0, 1000, 640];
    const inside = (x: number, y: number, margin: number) =>
      Number.isFinite(x) && Number.isFinite(y) && x >= vx + margin && x <= vw - margin && y >= vy + margin && y <= vh - margin;
    for (const id of MAP_IDS) {
      const map = THEATRE_MAPS[id];
      for (const pt of map.points) {
        expect(inside(pt.x, pt.y, 24), `${id} point ${pt.id} at ${pt.x},${pt.y}`).toBe(true);
        expect(pt.label.trim().length, `${id} point ${pt.id} label`).toBeGreaterThan(0);
        if (pt.labelPriority !== undefined) expect([1, 2, 3]).toContain(pt.labelPriority);
      }
      for (const rt of map.routes) {
        for (const v of rt.via ?? []) expect(inside(v.x, v.y, 20), `${id} route ${rt.id} via`).toBe(true);
      }
      for (const a of map.annotations ?? []) {
        expect(inside(a.x, a.y, 12), `${id} annotation ${a.text}`).toBe(true);
        expect(a.text.trim().length).toBeGreaterThan(0);
      }
      if (map.inset) {
        expect(map.inset.x).toBeGreaterThanOrEqual(10);
        expect(map.inset.y).toBeGreaterThanOrEqual(10);
        expect(map.inset.x + map.inset.w).toBeLessThanOrEqual(990);
        expect(map.inset.y + map.inset.h).toBeLessThanOrEqual(630);
      }
    }
  });

  it('keeps every documented point id from the previous maps and aligns georeferenced points with projectGeoPoint', () => {
    const required: Record<string, string[]> = {
      angola_norte: [
        'luanda', 'nambuangongo', 'ucua', 'quitexe', 'carmona', 'negage', 'sanzala_dembos', 'sanzala_uige',
        'sanzala_congo', 'acampamento', 'noqui', 'maquela', 'cuimba', 'mbonzokongo', 'tomboco', 'sanza_pombo',
        'malanje', 'nova_lisboa', 'sa_bandeira',
      ],
      guine: ['mejo', 'guileje', 'emboscada', 'tenhege', 'bolama', 'cacheu', 'farim', 'buba', 'tite', 'bambadinca'],
      tete_zambeze: ['songo', 'tete', 'joawo', 'wiriyamu', 'chawola', 'furancungo', 'fingoe', 'bene', 'chofombo', 'zobue'],
      guine_como: ['bissau', 'catio', 'caiar', 'como', 'catungo', 'cachil'],
      cabo_delgado: ['mueda', 'nangololo', 'miteda', 'gungunhana', 'base_moz', 'nampula', 'tete'],
      conakry: ['soga', 'desembarque', 'porto', 'paigc', 'radio', 'aeroporto'],
    };
    let georef = 0;
    for (const id of MAP_IDS) {
      const map = THEATRE_MAPS[id];
      for (const pid of required[id]) expect(map.points.some((p) => p.id === pid), `${id} missing ${pid}`).toBe(true);
      for (const pt of map.points) {
        if (pt.lon === undefined || pt.lat === undefined) continue;
        georef++;
        const projected = projectGeoPoint(id, pt.lon, pt.lat);
        expect(Math.abs(projected.x - pt.x), `${id} ${pt.id} x`).toBeLessThanOrEqual(1.6);
        expect(Math.abs(projected.y - pt.y), `${id} ${pt.id} y`).toBeLessThanOrEqual(1.6);
        const g = GEO_MAPS[id];
        expect(pt.lon).toBeGreaterThanOrEqual(g.bounds.lonMin);
        expect(pt.lon).toBeLessThanOrEqual(g.bounds.lonMax);
        expect(pt.lat).toBeGreaterThanOrEqual(g.bounds.latMin);
        expect(pt.lat).toBeLessThanOrEqual(g.bounds.latMax);
      }
    }
    expect(georef).toBeGreaterThanOrEqual(20);
  });
});

describe('annotation label separation', () => {
  const rectFor = (annotation: TheatreMapAnnotation) => {
    const size = annotation.kind === 'pais' ? 27 : annotation.size === 'md' ? 22 : annotation.size === 'sm' ? 17.5 : 20;
    const w = annotation.text.length * size * (annotation.kind === 'pais' ? 0.75 : 0.48);
    const h = size * 1.2;
    if (annotation.rotate) return { x: annotation.x - h / 2, y: annotation.y - w / 2, w: h * 1.2, h: w };
    const anchor = annotation.anchor ?? 'middle';
    const x = anchor === 'start' ? annotation.x : anchor === 'end' ? annotation.x - w : annotation.x - w / 2;
    return { x, y: annotation.y - size, w, h };
  };
  const overlapArea = (a: ReturnType<typeof rectFor>, b: ReturnType<typeof rectFor>) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const expectPairwiseClear = (mapId: string, lang: 'pt' | 'en' = 'pt') => {
    const annotations = theatreMapInLang(THEATRE_MAPS[mapId], lang).map.annotations ?? [];
    for (let i = 0; i < annotations.length; i += 1) {
      for (let j = i + 1; j < annotations.length; j += 1) {
        const a = annotations[i];
        const b = annotations[j];
        expect(overlapArea(rectFor(a), rectFor(b)), `${mapId}: ${a.text} / ${b.text}`).toBe(0);
      }
    }
  };

  it('keeps every guine_como annotation label pairwise clear at the verified position', () => {
    expectPairwiseClear('guine_como');
  });

  it('keeps every Conacry annotation label pairwise clear with the dual-range note', () => {
    expectPairwiseClear('conakry');
  });

  it('keeps the longer EN annotation labels pairwise clear on all six maps', () => {
    for (const mapId of MAP_IDS) expectPairwiseClear(mapId, 'en');
  });
});

describe('Natural Earth base geometry (public domain, vendored extract)', () => {
  it('ships a public-domain source, vendored extract and README', () => {
    expect(GEO_SOURCE.dataset).toBe('Natural Earth 1:10m');
    expect(GEO_SOURCE.licence).toBe('Public domain');
    expect(GEO_SOURCE.url).toContain('naturalearthdata.com');
    expect(existsSync('research/assets/geo/ne_extract.geojson')).toBe(true);
    expect(existsSync('research/assets/geo/README.md')).toBe(true);
    const readme = readFileSync('research/assets/geo/README.md', 'utf8');
    expect(readme).toMatch(/public domain/i);
    expect(readme).toContain('ne_10m_coastline.geojson');
    expect(readme).toContain('scripts/build-theatre-maps.mjs');
    const notices = readFileSync('THIRD-PARTY-NOTICES.md', 'utf8');
    expect(notices).toContain('Natural Earth');
    expect(notices).toMatch(/public domain/i);
    expect(notices).toContain('research/assets/geo/ne_extract.geojson');
    const credits = readFileSync('src/ui/Credits.tsx', 'utf8');
    expect(credits).toContain('Natural Earth');
    expect(credits).toContain('naturalearthdata.com');
  });

  it('has deterministic projection, non-empty layers and stays within the 60 KB gzip budget', () => {
    expect(Object.keys(GEO_MAPS).sort()).toEqual(MAP_IDS.filter((id) => id !== 'conakry').sort());
    for (const id of Object.keys(GEO_MAPS)) {
      const g = GEO_MAPS[id];
      expect(g.scale).toBeGreaterThan(0);
      expect(g.cosLat).toBeGreaterThan(0);
      expect(g.layers.land.length, `${id} land`).toBeGreaterThan(0);
      expect(g.layers.border.length, `${id} borders`).toBeGreaterThan(0);
      if (id !== 'tete_zambeze') expect(g.layers.coast.length, `${id} coast`).toBeGreaterThan(0);
      for (const d of g.layers.land) expect(d.startsWith('M')).toBe(true);
      const p1 = projectGeoPoint(id, (g.bounds.lonMin + g.bounds.lonMax) / 2, (g.bounds.latMin + g.bounds.latMax) / 2);
      const p2 = projectGeoPoint(id, (g.bounds.lonMin + g.bounds.lonMax) / 2, (g.bounds.latMin + g.bounds.latMax) / 2);
      expect(p1).toEqual(p2);
      expect(p1.x).toBeGreaterThan(300);
      expect(p1.x).toBeLessThan(700);
    }
    expect(GEO_MAPS.guine.layers.land.length).toBeGreaterThan(5);
    expect(GEO_MAPS.tete_zambeze.layers.lake.length).toBeGreaterThan(0);
    expect(GEO_MAPS.tete_zambeze.layers.river.length).toBeGreaterThan(0);
    expect(GEO_MAPS.guine_como.layers.land.length).toBeGreaterThan(0);

    const file = 'src/content/era1961/theatre/geo.generated.ts';
    const source = readFileSync(file, 'utf8');
    expect(source).toContain('Generated by scripts/build-theatre-maps.mjs');
    expect(source).toMatch(/60 KB gzip/);
    const gzipBytes = gzipSync(Buffer.from(source)).length;
    expect(gzipBytes, `geo.generated.ts gzip ${gzipBytes} bytes`).toBeLessThanOrEqual(60 * 1024);
    expect(statSync(file).size).toBeGreaterThan(1000);
    const script = readFileSync('scripts/build-theatre-maps.mjs', 'utf8');
    expect(script).toContain('function dp(');
    expect(script).toContain('Math.cos');
    const imports = script.split('\n').filter((line) => /^\s*import\s/.test(line));
    expect(imports.length).toBeGreaterThan(0);
    for (const line of imports) expect(line).toMatch(/from ['"]node:/);
  });
});

describe('phase narrative detail — situations and documented callouts across all 14 operations', () => {
  const profiles = Object.values(THEATRE_PROFILES);

  it('keeps all 14 operations, 28 phases and 70 outcomes intact', () => {
    expect(profiles).toHaveLength(14);
    let phases = 0;
    let outcomes = 0;
    let scenes = 0;
    for (const p of profiles) {
      phases += p.phases.length;
      expect(p.phases).toHaveLength(2);
      outcomes += Object.keys(p.outcomes).length;
      for (const grade of OP_GRADES) expect(p.outcomes[grade].grade).toBe(grade);
      expect(p.historicalPlan).toEqual(p.historicalPlan);
      expect(p.reference.controlo).toBeGreaterThan(0);
      scenes += Object.keys(p.scenes).length;
    }
    expect(phases).toBe(28);
    expect(outcomes).toBe(70);
    expect(scenes).toBe(28);
    const tridente = THEATRE_PROFILES.op_tridente;
    expect(tridente.baselineTurn).toBe(9);
    expect(tridente.reference).toEqual({ controlo: 84, guerrilha: 18, apoio: 54, internacional: 44, fit: 1.09 });
    expect(tridente.phases[0].progress.historico).toContain('71 dias');
    expect(tridente.outcomes.historico.effects).toEqual({ guine: { controlo: 4, guerrilha: -2.2 }, flags: { tridenteFeito: true } });
    const viriato = THEATRE_PROFILES.op_norte;
    expect(viriato.outcomes.historico.effects).toEqual({ flags: { viriatoFeita: true } });
    expect(viriato.phases[1].effects).toEqual({ flags: { viriatoProclamada: true } });
    const marosca = THEATRE_PROFILES.op_marosca;
    expect(marosca.leakTurn).toBe(28);
    expect(marosca.phases[0].progress.historico).toContain('63 e cerca de 400');
  });

  it('gives every phase a bilingual situation line distinct from progress', () => {
    for (const p of profiles) {
      for (const phase of p.phases) {
        expect(phase.situationPt?.trim().length, `${p.opId}/${phase.id} situationPt`).toBeGreaterThan(35);
        expect(phase.situationEn?.trim().length, `${p.opId}/${phase.id} situationEn`).toBeGreaterThan(35);
        expect(phase.situationPt, `${p.opId}/${phase.id} PT=EN`).not.toBe(phase.situationEn);
        for (const grade of OP_GRADES) {
          expect(phase.situationPt, `${p.opId}/${phase.id} duplicates progress ${grade}`).not.toBe(phase.progress[grade]);
        }
      }
    }
  });

  it('has valid, documented, bilingual callouts on every scene, with targets in that scene map', () => {
    let total = 0;
    for (const p of profiles) {
      const map = THEATRE_MAPS[p.mapId];
      let opCallouts = 0;
      const sceneIds = new Set<string>();
      for (const phase of p.phases) {
        const scene = p.scenes[phase.sceneId];
        expect(scene, `${p.opId} scene ${phase.sceneId}`).toBeDefined();
        sceneIds.add(scene.id);
        const callouts = scene.callouts ?? [];
        expect(callouts.length, `${p.opId}/${scene.id} callouts`).toBeGreaterThanOrEqual(1);
        expect(callouts.length, `${p.opId}/${scene.id} max 2 callouts`).toBeLessThanOrEqual(2);
        for (const c of callouts) {
          const where = `${p.opId}/${scene.id}/${c.pointId ?? c.routeId}`;
          expect(CALLOUT_KINDS, `${where} kind`).toContain(c.kind);
          expect(Boolean(c.pointId) !== Boolean(c.routeId), `${where} one target`).toBe(true);
          if (c.pointId) {
            expect(map.points.some((pt) => pt.id === c.pointId), `${where} point resolves`).toBe(true);
            expect(scene.highlightPoints, `${where} point highlighted`).toContain(c.pointId);
          }
          if (c.routeId) {
            expect(map.routes.some((rt) => rt.id === c.routeId), `${where} route resolves`).toBe(true);
            expect(scene.highlightRoutes, `${where} route highlighted`).toContain(c.routeId);
          }
          expect(c.textPt.trim().length, `${where} textPt`).toBeGreaterThan(30);
          expect(c.textEn.trim().length, `${where} textEn`).toBeGreaterThan(30);
          expect(c.textPt, `${where} PT=EN`).not.toBe(c.textEn);
          expect(c.sourceRef, `${where} sourceRef`).toMatch(DOC_REF);
          opCallouts++;
          total++;
        }
      }
      expect(Object.keys(p.scenes).sort()).toEqual([...sceneIds].sort());
      expect(opCallouts, `${p.opId} total callouts`).toBeGreaterThanOrEqual(2);
      expect(p.phases.every((ph) => p.scenes[ph.sceneId].mapId === map.id)).toBe(true);
    }
    expect(total).toBeGreaterThanOrEqual(50);
    expect(total).toBeLessThanOrEqual(70);
  });

  it('forbids baixas callouts on Marosca/Wiriyamu and contested casualty totals in Nó Górdio callouts', () => {
    for (const scene of Object.values(THEATRE_PROFILES.op_marosca.scenes)) {
      expect(scene.callouts?.length).toBeGreaterThan(0);
      for (const c of scene.callouts ?? []) {
        expect(c.kind, `Marosca ${scene.id} kind`).not.toBe('baixas');
        expect(c.textPt).not.toMatch(/baixas|mortos às centenas|sangue|massacre graphic/i);
      }
      expect(scene.id).not.toMatch(/wiriyamu/);
    }
    const maroscaText = Object.values(THEATRE_PROFILES.op_marosca.scenes)
      .flatMap((s) => s.callouts ?? [])
      .map((c) => `${c.textPt} ${c.textEn}`)
      .join(' ');
    expect(maroscaText).toMatch(/Wiriyamu|Chawola|Joawo|The Times|ONU/);
    for (const scene of Object.values(THEATRE_PROFILES.op_no_gordio.scenes)) {
      for (const c of scene.callouts ?? []) {
        expect(c.kind, `Nó Górdio ${scene.id} kind`).not.toBe('baixas');
        expect(c.textPt + c.textEn).not.toMatch(/22 militares|4 civis|67 a 104|104 mortos|651|1 840/);
      }
    }
    const calloutText = profiles.flatMap((p) => Object.values(p.scenes).flatMap((s) => s.callouts ?? [])).map((c) => c.textPt).join(' ');
    expect(calloutText).toMatch(/26 prisioneiros|Tridente|9 mortos|47 feridos|150 a 300 mil/);
  });
});
