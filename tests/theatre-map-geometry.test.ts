import { describe, expect, it } from 'vitest';
import { THEATRE_MAPS, THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { calloutsFor } from '../src/sim/theatre';
import type {
  OperationCallout,
  OperationProfile,
  TheatreMapDef,
  TheatreMapPoint,
  TheatreMapRoute,
} from '../src/sim/theatre';
import {
  FOCUS_MIN_WIDTH,
  SAFE,
  WORLD_ASPECT,
  WORLD_RECT,
  annotationObstacleRect,
  cameraSafeArea,
  clampRectToWorld,
  cornerRect,
  focusViewBox,
  intersectRect,
  labelFontSize,
  labelRect,
  labelRectFor,
  layoutCallouts,
  layoutFurnitureAndLabels,
  mapTargetAtPosition,
  overlapArea,
  panViewBox,
  placeLabels,
  pointSymbolRect,
  projectMapToRoot,
  projectPointToRoot,
  projectRectToRoot,
  rectContainsPoint,
  rectToViewBox,
  rootRectToWorld,
  routeMidpoint,
  visibleMapSet,
  wrapText,
  zoomedViewBox,
  type LabelPlacement,
  type Rect,
} from '../src/ui/theatreMapGeometry';

const PROFILES = Object.values(THEATRE_PROFILES);
const EPS = 1e-6;

function phaseRequest(profile: OperationProfile, phaseIndex: number) {
  const phase = profile.phases[phaseIndex];
  const scene = profile.scenes[phase.sceneId];
  return {
    map: THEATRE_MAPS[profile.mapId],
    activePoints: phase.points,
    activeRoutes: phase.routes,
    callouts: scene.callouts ?? [],
  };
}

function sceneRequest(profile: OperationProfile, sceneId: string) {
  const scene = profile.scenes[sceneId];
  return {
    map: THEATRE_MAPS[profile.mapId],
    activePoints: scene.highlightPoints,
    activeRoutes: scene.highlightRoutes,
    callouts: scene.callouts ?? [],
    scene,
  };
}

function calloutTargetCoords(map: TheatreMapDef, callouts: readonly OperationCallout[]): { x: number; y: number }[] {
  const byId = new Map(map.points.map((p) => [p.id, p]));
  const out: { x: number; y: number }[] = [];
  for (const c of callouts) {
    if (c.pointId) {
      const p = byId.get(c.pointId);
      if (p) out.push({ x: p.x, y: p.y });
    } else if (c.routeId) {
      const rt = map.routes.find((r) => r.id === c.routeId);
      const mid = rt ? routeMidpoint(rt, byId) : null;
      if (mid) out.push(mid);
    }
  }
  return out;
}

function expectInsideWorld(rect: Rect): void {
  expect(rect.x).toBeGreaterThanOrEqual(WORLD_RECT.x - EPS);
  expect(rect.y).toBeGreaterThanOrEqual(WORLD_RECT.y - EPS);
  expect(rect.x + rect.w).toBeLessThanOrEqual(WORLD_RECT.x + WORLD_RECT.w + EPS);
  expect(rect.y + rect.h).toBeLessThanOrEqual(WORLD_RECT.y + WORLD_RECT.h + EPS);
}

function expectInside(rect: Rect, x: number, y: number): void {
  expect(x).toBeGreaterThanOrEqual(rect.x - EPS);
  expect(x).toBeLessThanOrEqual(rect.x + rect.w + EPS);
  expect(y).toBeGreaterThanOrEqual(rect.y - EPS);
  expect(y).toBeLessThanOrEqual(rect.y + rect.h + EPS);
}

function syntheticMap(points: TheatreMapPoint[], routes: TheatreMapRoute[] = []): TheatreMapDef {
  return { id: 'synthetic', title: 'Synthetic', viewBox: '0 0 1000 640', shapes: [], points, routes };
}

describe('extracted shared theatre-map helpers', () => {
  it('keeps the world and safe-area constants', () => {
    expect(WORLD_RECT).toEqual({ x: 0, y: 0, w: 1000, h: 640 });
    expect(WORLD_ASPECT).toBeCloseTo(1000 / 640, 10);
    expect(SAFE).toEqual({ x: 24, y: 24, w: 952, h: 592 });
  });

  it('computes corner rects for all four corners', () => {
    expect(cornerRect('tl', 320, 188)).toEqual({ x: 26, y: 26, w: 320, h: 188 });
    expect(cornerRect('tr', 320, 188)).toEqual({ x: 654, y: 26, w: 320, h: 188 });
    expect(cornerRect('bl', 320, 188)).toEqual({ x: 26, y: 426, w: 320, h: 188 });
    expect(cornerRect('br', 320, 188)).toEqual({ x: 654, y: 426, w: 320, h: 188 });
  });

  it('measures overlap area for disjoint, partial and contained rects', () => {
    const a: Rect = { x: 0, y: 0, w: 10, h: 10 };
    expect(overlapArea(a, { x: 20, y: 20, w: 5, h: 5 })).toBe(0);
    expect(overlapArea(a, { x: 5, y: 5, w: 10, h: 10 })).toBe(25);
    expect(overlapArea(a, { x: 2, y: 2, w: 3, h: 3 })).toBe(9);
    expect(overlapArea(a, a)).toBe(100);
  });

  it('wraps text deterministically at the character budget', () => {
    expect(wrapText('aaa bbb ccc', 7)).toEqual(['aaa bbb', 'ccc']);
    expect(wrapText('', 30)).toEqual([]);
    expect(wrapText('supercalifragilistic', 5)).toEqual(['supercalifragilistic']);
    expect(wrapText('one two three four five six', 9)).toEqual(['one two', 'three', 'four five', 'six']);
  });

  it('computes route midpoints along via points and rejects unresolved endpoints', () => {
    const points = new Map<string, TheatreMapPoint>([
      ['a', { id: 'a', x: 0, y: 0, label: 'A', kind: 'ponto' }],
      ['b', { id: 'b', x: 100, y: 0, label: 'B', kind: 'ponto' }],
      ['c', { id: 'c', x: 100, y: 100, label: 'C', kind: 'ponto' }],
    ]);
    const straight: TheatreMapRoute = { id: 'r1', from: 'a', to: 'b', kind: 'terra', phase: 0 };
    expect(routeMidpoint(straight, points)).toEqual({ x: 50, y: 0 });
    const via: TheatreMapRoute = { id: 'r2', from: 'a', to: 'c', kind: 'terra', phase: 0, via: [{ x: 100, y: 0 }] };
    expect(routeMidpoint(via, points)).toEqual({ x: 100, y: 0 });
    const missing: TheatreMapRoute = { id: 'r3', from: 'a', to: 'zzz', kind: 'terra', phase: 0 };
    expect(routeMidpoint(missing, points)).toBeNull();
  });

  it('keeps label font sizes, label rects and symbol rects consistent with point preferences', () => {
    const p: TheatreMapPoint = { id: 'p', x: 100, y: 100, label: 'Abc', kind: 'ponto', labelPriority: 2 };
    expect(labelFontSize(p)).toBe(23);
    expect(labelFontSize({ ...p, labelPriority: 1 })).toBe(25);
    expect(labelFontSize({ ...p, labelPriority: 3 })).toBe(21);
    expect(labelFontSize({ ...p, labelPriority: undefined })).toBe(23);
    const start = labelRectFor(p, 12, 4, 'start');
    expect(start.x).toBeCloseTo(112, 10);
    expect(start.y).toBeCloseTo(81, 10);
    expect(labelRectFor(p, 12, 4, 'end').x).toBeCloseTo(start.x - start.w, 10);
    expect(labelRectFor(p, 12, 4, 'middle').x).toBeCloseTo(start.x - start.w / 2, 10);
    expect(labelRect({ ...p, labelDx: 12, labelDy: 4, labelAnchor: 'start' })).toEqual(start);
    expect(labelRect(p)).toEqual(labelRectFor(p, 12, 4, 'start'));
    expect(pointSymbolRect(p)).toEqual({ x: 93, y: 93, w: 14, h: 14 });
    expect(pointSymbolRect({ ...p, kind: 'objectivo' }).w).toBe(19);
    expect(pointSymbolRect({ ...p, kind: 'desembarque' }).w).toBe(17);
  });

  it('lays out real scene callouts deterministically inside the safe area with resolved targets', () => {
    const profile = THEATRE_PROFILES.op_norte;
    const map = THEATRE_MAPS[profile.mapId];
    const scene = profile.scenes.viriato_colunas;
    const callouts = scene.callouts ?? [];
    const first = layoutCallouts(map, callouts, [], 'pt');
    const second = layoutCallouts(map, callouts, [], 'pt');
    expect(first).toEqual(second);
    expect(first).toHaveLength(callouts.length);
    const byId = new Map(map.points.map((p) => [p.id, p]));
    first.forEach((placed, i) => {
      expect(placed.index).toBe(i);
      expect(placed.rect.x).toBeGreaterThanOrEqual(SAFE.x);
      expect(placed.rect.y).toBeGreaterThanOrEqual(SAFE.y);
      expect(placed.rect.x + placed.rect.w).toBeLessThanOrEqual(SAFE.x + SAFE.w);
      expect(placed.rect.y + placed.rect.h).toBeLessThanOrEqual(SAFE.y + SAFE.h);
      const target = byId.get(placed.callout.pointId ?? '');
      expect(placed.target).toEqual({ x: target?.x, y: target?.y });
      for (const line of placed.lines) expect(line.length).toBeLessThanOrEqual(30);
    });
    const en = layoutCallouts(map, callouts, [], 'en');
    expect(en.map((p) => p.lines)).toEqual(callouts.map((c) => wrapText(c.textEn, 30)));
    const ghost: OperationCallout = { pointId: 'ghost', kind: 'data', textPt: 'x'.repeat(40), textEn: 'y'.repeat(40), sourceRef: 's' };
    expect(layoutCallouts(map, [ghost], [], 'pt')).toEqual([]);
  });
});

describe('camera coordinate helpers', () => {
  it('formats rects as viewBox strings', () => {
    expect(rectToViewBox(WORLD_RECT)).toBe('0 0 1000 640');
    expect(rectToViewBox({ x: 10.5, y: 20, w: 300, h: 192 })).toBe('10.5 20 300 192');
  });

  it('intersects rects and collapses empty overlap to zero size', () => {
    expect(intersectRect({ x: 0, y: 0, w: 100, h: 100 }, { x: 50, y: 50, w: 100, h: 100 })).toEqual({
      x: 50,
      y: 50,
      w: 50,
      h: 50,
    });
    expect(intersectRect({ x: 0, y: 0, w: 10, h: 10 }, { x: 50, y: 50, w: 10, h: 10 })).toEqual({
      x: 50,
      y: 50,
      w: 0,
      h: 0,
    });
    expect(intersectRect(SAFE, WORLD_RECT)).toEqual(SAFE);
  });

  it('converts root furniture rects into camera-world coordinates', () => {
    const root: Rect = { x: 26, y: 26, w: 320, h: 188 };
    expect(rootRectToWorld(root, WORLD_RECT)).toEqual(root);
    const camera: Rect = { x: 250, y: 160, w: 500, h: 320 };
    expect(rootRectToWorld(WORLD_RECT, camera)).toEqual(camera);
    const corner = rootRectToWorld({ x: 100, y: 40, w: 200, h: 80 }, camera);
    expect(corner.x).toBeCloseTo(300, 10);
    expect(corner.y).toBeCloseTo(180, 10);
    expect(corner.w).toBeCloseTo(100, 10);
    expect(corner.h).toBeCloseTo(40, 10);
  });
});

describe('layoutCallouts viewport and label-placement inputs', () => {
  const profile = THEATRE_PROFILES.op_norte;
  const map = THEATRE_MAPS[profile.mapId];
  const callouts = profile.scenes.viriato_colunas.callouts ?? [];

  it('keeps default behavior unchanged when options are absent, empty or world-sized', () => {
    const base = layoutCallouts(map, callouts, [], 'pt');
    expect(layoutCallouts(map, callouts, [], 'pt', {})).toEqual(base);
    expect(layoutCallouts(map, callouts, [], 'pt', { viewport: WORLD_RECT })).toEqual(base);
  });

  it('keeps callout rects inside the camera-safe viewport', () => {
    const viewport: Rect = { x: 300, y: 350, w: 400, h: 256 };
    const placed = layoutCallouts(map, callouts, [], 'pt', { viewport });
    expect(placed).toHaveLength(callouts.length);
    const area = intersectRect(SAFE, viewport);
    for (const pc of placed) {
      expect(pc.rect.x).toBeGreaterThanOrEqual(area.x - EPS);
      expect(pc.rect.y).toBeGreaterThanOrEqual(area.y - EPS);
      expect(pc.rect.x + pc.rect.w).toBeLessThanOrEqual(area.x + area.w + EPS);
      expect(pc.rect.y + pc.rect.h).toBeLessThanOrEqual(area.y + area.h + EPS);
    }
  });

  it('avoids explicit label-placement obstacles when a free candidate exists', () => {
    const obstacle: Rect = { x: SAFE.x, y: SAFE.y, w: SAFE.w, h: SAFE.h - 200 };
    const placements: LabelPlacement[] = [{ pointId: 'blocker', dx: 0, dy: 0, anchor: 'start', rect: obstacle }];
    const placed = layoutCallouts(map, callouts.slice(0, 1), [], 'pt', { labelPlacements: placements });
    expect(placed).toHaveLength(1);
    expect(overlapArea(placed[0].rect, obstacle)).toBe(0);
  });
});

describe('visibleMapSet', () => {
  it('covers all 14 profiles and 28 phases with every active route endpoint visible', () => {
    expect(PROFILES).toHaveLength(14);
    let phases = 0;
    for (const profile of PROFILES) {
      const map = THEATRE_MAPS[profile.mapId];
      profile.phases.forEach((phase, phaseIndex) => {
        phases += 1;
        const visible = visibleMapSet(phaseRequest(profile, phaseIndex));
        for (const routeId of phase.routes) {
          const rt = map.routes.find((r) => r.id === routeId);
          expect(rt, `${profile.opId}/${phase.id} route ${routeId} exists`).toBeDefined();
          if (!rt) continue;
          expect(visible.activeRouteIds.has(routeId), `${profile.opId}/${phase.id} active route ${routeId}`).toBe(true);
          for (const endpoint of [rt.from, rt.to]) {
            expect(
              visible.activePointIds.has(endpoint),
              `${profile.opId}/${phase.id} endpoint ${endpoint} of ${routeId} active`,
            ).toBe(true);
            expect(
              visible.points.some((p) => p.id === endpoint),
              `${profile.opId}/${phase.id} endpoint ${endpoint} of ${routeId} visible`,
            ).toBe(true);
          }
        }
        const requested = new Set([
          ...phase.routes,
          ...(profile.scenes[phase.sceneId].callouts ?? []).map((c) => c.routeId ?? ''),
        ]);
        for (const rt of visible.routes) {
          expect(requested.has(rt.id), `${profile.opId}/${phase.id} unrequested route ${rt.id} visible`).toBe(true);
        }
      });
    }
    expect(phases).toBe(28);
  });

  it('returns map-order arrays consistent with the id sets', () => {
    for (const profile of PROFILES) {
      const map = THEATRE_MAPS[profile.mapId];
      profile.phases.forEach((_phase, phaseIndex) => {
        const visible = visibleMapSet(phaseRequest(profile, phaseIndex));
        const pointOrder = new Map(map.points.map((p, i) => [p.id, i]));
        const pointIndexes = visible.points.map((p) => pointOrder.get(p.id) ?? -1);
        expect([...pointIndexes].sort((a, b) => a - b)).toEqual(pointIndexes);
        const routeOrder = new Map(map.routes.map((r, i) => [r.id, i]));
        const routeIndexes = visible.routes.map((r) => routeOrder.get(r.id) ?? -1);
        expect([...routeIndexes].sort((a, b) => a - b)).toEqual(routeIndexes);
        for (const p of visible.points) {
          expect(visible.activePointIds.has(p.id) || visible.contextPointIds.has(p.id)).toBe(true);
        }
        for (const r of visible.routes) {
          expect(visible.activeRouteIds.has(r.id) || visible.contextRouteIds.has(r.id)).toBe(true);
        }
      });
    }
  });

  it('regresses viriato_proclamacao → ucua (and luanda) via active route endpoints', () => {
    const { map, scene, ...request } = sceneRequest(THEATRE_PROFILES.op_norte, 'viriato_proclamacao');
    expect(scene.highlightPoints).not.toContain('ucua');
    expect(scene.highlightPoints).not.toContain('luanda');
    const visible = visibleMapSet({ map, ...request });
    expect(visible.activeRouteIds.has('r_v_esmeralda_ucua_pedra_verde')).toBe(true);
    expect(visible.activeRouteIds.has('r_v_air_luanda_quipedro')).toBe(true);
    expect(visible.activePointIds.has('ucua')).toBe(true);
    expect(visible.activePointIds.has('luanda')).toBe(true);
    expect(visible.points.some((p) => p.id === 'ucua')).toBe(true);
    expect(visible.labelPointIds.has('ucua')).toBe(true);
  });

  it('regresses aguia_varredura → base_moz/nampula via active route endpoints', () => {
    const { map, scene, ...request } = sceneRequest(THEATRE_PROFILES.op_aguia, 'aguia_varredura');
    expect(scene.highlightPoints).not.toContain('base_moz');
    expect(scene.highlightPoints).not.toContain('nampula');
    const visible = visibleMapSet({ map, ...request });
    expect(visible.activePointIds.has('base_moz')).toBe(true);
    expect(visible.activePointIds.has('nampula')).toBe(true);
    expect(visible.points.some((p) => p.id === 'base_moz')).toBe(true);
    expect(visible.points.some((p) => p.id === 'nampula')).toBe(true);
  });

  it('regresses aguia_planalto → gungunhana via the active route endpoint', () => {
    const { map, scene, ...request } = sceneRequest(THEATRE_PROFILES.op_aguia, 'aguia_planalto');
    expect(scene.highlightPoints).not.toContain('gungunhana');
    const visible = visibleMapSet({ map, ...request });
    expect(visible.activeRouteIds.has('r_mueda_gungunhana')).toBe(true);
    expect(visible.activePointIds.has('gungunhana')).toBe(true);
    expect(visible.points.some((p) => p.id === 'gungunhana')).toBe(true);
  });

  it('regresses fronteira_postos → sanza_pombo via the active route endpoint', () => {
    const { map, scene, ...request } = sceneRequest(THEATRE_PROFILES.op_fronteira, 'fronteira_postos');
    expect(scene.highlightPoints).not.toContain('sanza_pombo');
    const visible = visibleMapSet({ map, ...request });
    expect(visible.activeRouteIds.has('r_fronteira_posts')).toBe(true);
    expect(visible.activePointIds.has('sanza_pombo')).toBe(true);
    expect(visible.points.some((p) => p.id === 'sanza_pombo')).toBe(true);
  });

  it('regresses africanizacao_unidades → luanda via the active route endpoint', () => {
    const { map, scene, ...request } = sceneRequest(THEATRE_PROFILES.op_africanizacao, 'africanizacao_unidades');
    expect(scene.highlightPoints).not.toContain('luanda');
    const visible = visibleMapSet({ map, ...request });
    expect(visible.activeRouteIds.has('r_africanizacao_sul')).toBe(true);
    expect(visible.activePointIds.has('luanda')).toBe(true);
    expect(visible.points.some((p) => p.id === 'luanda')).toBe(true);
  });

  it('includes every callout target across all profiles and phases', () => {
    for (const profile of PROFILES) {
      const map = THEATRE_MAPS[profile.mapId];
      profile.phases.forEach((phase, phaseIndex) => {
        const scene = profile.scenes[phase.sceneId];
        const visible = visibleMapSet(phaseRequest(profile, phaseIndex));
        for (const callout of scene.callouts ?? []) {
          const where = `${profile.opId}/${phase.id}/${callout.pointId ?? callout.routeId}`;
          if (callout.pointId) {
            expect(visible.activePointIds.has(callout.pointId), `${where} point target active`).toBe(true);
            expect(visible.labelPointIds.has(callout.pointId), `${where} point target labelled`).toBe(true);
          }
          if (callout.routeId) {
            expect(visible.activeRouteIds.has(callout.routeId), `${where} route target active`).toBe(true);
            const rt = map.routes.find((r) => r.id === callout.routeId);
            if (rt) {
              expect(visible.activePointIds.has(rt.from), `${where} route from visible`).toBe(true);
              expect(visible.activePointIds.has(rt.to), `${where} route to visible`).toBe(true);
            }
          }
        }
      });
    }
  });

  it('keeps an explicitly requested route visible even when its route.phase metadata is larger, and excludes unrequested routes', () => {
    const map = syntheticMap(
      [
        { id: 'a', x: 100, y: 100, label: 'A', kind: 'ponto' },
        { id: 'b', x: 200, y: 100, label: 'B', kind: 'ponto' },
        { id: 'c', x: 300, y: 100, label: 'C', kind: 'ponto' },
        { id: 'd', x: 400, y: 100, label: 'D', kind: 'ponto' },
      ],
      [
        { id: 'r_requested', from: 'a', to: 'b', kind: 'terra', phase: 99 },
        { id: 'r_unrequested', from: 'c', to: 'd', kind: 'terra', phase: 1 },
      ],
    );
    const visible = visibleMapSet({ map, activePoints: [], activeRoutes: ['r_requested'] });
    expect(visible.activeRouteIds.has('r_requested')).toBe(true);
    expect(visible.routes.map((r) => r.id)).toEqual(['r_requested']);
    expect(visible.activePointIds.has('a')).toBe(true);
    expect(visible.activePointIds.has('b')).toBe(true);
    expect(visible.activeRouteIds.has('r_unrequested')).toBe(false);
    expect(visible.routes.some((r) => r.id === 'r_unrequested')).toBe(false);
    expect(visible.activePointIds.has('c')).toBe(false);
    expect(visible.activePointIds.has('d')).toBe(false);
    expect(visible.points.some((p) => p.id === 'c' || p.id === 'd')).toBe(false);
  });

  it('treats the request lists as authoritative on real maps, ignoring route.phase metadata', () => {
    for (const profile of PROFILES) {
      const map = THEATRE_MAPS[profile.mapId];
      const allRouteIds = map.routes.map((r) => r.id);
      const visible = visibleMapSet({ map, activePoints: [], activeRoutes: allRouteIds });
      expect(visible.routes.map((r) => r.id)).toEqual(allRouteIds);
    }
  });

  it('keeps unrequested later-phase points out of earlier-phase requests', () => {
    for (const profile of PROFILES) {
      const map = THEATRE_MAPS[profile.mapId];
      const [first, second] = profile.phases;
      const visible = visibleMapSet(phaseRequest(profile, 0));
      const firstEndpoints = new Set<string>();
      for (const routeId of first.routes) {
        const rt = map.routes.find((r) => r.id === routeId);
        if (rt) {
          firstEndpoints.add(rt.from);
          firstEndpoints.add(rt.to);
        }
      }
      const firstCalloutPoints = new Set(
        (profile.scenes[first.sceneId].callouts ?? []).map((c) => c.pointId ?? ''),
      );
      const futureOnly = second.points.filter((id) => !first.points.includes(id));
      for (const id of futureOnly) {
        if (firstEndpoints.has(id) || firstCalloutPoints.has(id)) continue;
        expect(visible.activePointIds.has(id), `${profile.opId} unrequested point ${id} active in phase 0 request`).toBe(false);
        expect(visible.points.some((p) => p.id === id), `${profile.opId} unrequested point ${id} visible in phase 0 request`).toBe(false);
        expect(visible.labelPointIds.has(id), `${profile.opId} unrequested point ${id} labelled in phase 0 request`).toBe(false);
      }
    }
  });

  it('shows requested context points and routes muted, disjoint from active and unlabelled', () => {
    const profile = THEATRE_PROFILES.op_norte;
    const map = THEATRE_MAPS[profile.mapId];
    const [first, second] = profile.phases;
    const visible = visibleMapSet({
      map,
      activePoints: second.points,
      activeRoutes: second.routes,
      callouts: profile.scenes[second.sceneId].callouts ?? [],
      contextPoints: [...first.points, second.points[0]],
      contextRoutes: first.routes,
    });
    expect(visible.contextRouteIds.size).toBe(first.routes.length);
    expect(visible.contextPointIds.has('caxito')).toBe(true);
    expect(visible.contextPointIds.has('ucua')).toBe(false);
    expect(visible.activePointIds.has('ucua')).toBe(true);
    expect(visible.contextPointIds.has(second.points[0])).toBe(false);
    for (const id of visible.contextPointIds) {
      expect(visible.activePointIds.has(id)).toBe(false);
      expect(visible.labelPointIds.has(id)).toBe(false);
    }
    for (const id of visible.contextRouteIds) {
      expect(visible.activeRouteIds.has(id)).toBe(false);
    }
    expect(visible.points.some((p) => p.id === 'caxito')).toBe(true);
    expect(visible.routes.some((r) => r.id === first.routes[0])).toBe(true);
    expect(visible.labelPointIds.has('caxito')).toBe(false);
    for (const id of visible.activePointIds) {
      expect(visible.labelPointIds.has(id)).toBe(true);
    }
  });

  it('ignores unknown ids and is deterministic', () => {
    const map = THEATRE_MAPS.angola_norte;
    const empty = visibleMapSet({ map, activePoints: ['ghost'], activeRoutes: ['ghost_route'] });
    expect(empty.points).toEqual([]);
    expect(empty.routes).toEqual([]);
    expect(empty.activePointIds.size).toBe(0);
    expect(empty.activeRouteIds.size).toBe(0);
    const request = phaseRequest(THEATRE_PROFILES.op_norte, 1);
    const a = visibleMapSet(request);
    const b = visibleMapSet(request);
    expect(a.points.map((p) => p.id)).toEqual(b.points.map((p) => p.id));
    expect(a.routes.map((r) => r.id)).toEqual(b.routes.map((r) => r.id));
    expect([...a.activePointIds].sort()).toEqual([...b.activePointIds].sort());
    expect([...a.activeRouteIds].sort()).toEqual([...b.activeRouteIds].sort());
  });
});

describe('placeLabels', () => {
  it('is deterministic and returns exactly one placement per point in input order', () => {
    const points = THEATRE_MAPS.angola_norte.points;
    const first = placeLabels(points);
    const second = placeLabels(points);
    expect(first).toEqual(second);
    expect(first.map((p) => p.pointId)).toEqual(points.map((p) => p.id));
  });

  it('respects authored labelDx/labelDy/labelAnchor preferences when there is no conflict', () => {
    for (const mapId of ['guine_como', 'guine', 'cabo_delgado', 'conakry']) {
      const points = THEATRE_MAPS[mapId].points;
      const placements = placeLabels(points);
      placements.forEach((placement, i) => {
        const p = points[i];
        expect(placement.dx, `${mapId}/${p.id} dx`).toBe(p.labelDx ?? 12);
        expect(placement.dy, `${mapId}/${p.id} dy`).toBe(p.labelDy ?? 4);
        expect(placement.anchor, `${mapId}/${p.id} anchor`).toBe(p.labelAnchor ?? 'start');
        expect(placement.rect).toEqual(labelRect(p));
      });
    }
  });

  it('keeps every placement inside the world bounds on all six real maps', () => {
    for (const map of Object.values(THEATRE_MAPS)) {
      for (const placement of placeLabels(map.points)) {
        expectInsideWorld(placement.rect);
      }
    }
  });

  it('reduces label-label and label-symbol overlap on the dense angola_norte map', () => {
    const points = THEATRE_MAPS.angola_norte.points;
    const symbols = points.map(pointSymbolRect);
    const score = (rects: Rect[]): { labelLabel: number; labelSymbol: number } => {
      let labelLabel = 0;
      let labelSymbol = 0;
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) labelLabel += overlapArea(rects[i], rects[j]);
        for (let s = 0; s < symbols.length; s++) {
          if (s !== i) labelSymbol += overlapArea(rects[i], symbols[s]);
        }
      }
      return { labelLabel, labelSymbol };
    };
    const before = score(points.map(labelRect));
    const after = score(placeLabels(points).map((p) => p.rect));
    expect(before.labelLabel + before.labelSymbol).toBeGreaterThan(0);
    expect(after.labelLabel).toBeLessThan(before.labelLabel);
    expect(after.labelLabel + after.labelSymbol).toBeLessThan(before.labelLabel + before.labelSymbol);
  });

  it('never mutates the historical point data', () => {
    const points = THEATRE_MAPS.angola_norte.points;
    const snapshot = JSON.parse(JSON.stringify(points)) as TheatreMapPoint[];
    placeLabels(points);
    expect(points).toEqual(snapshot);
  });

  it('avoids explicit obstacle rectangles when the preferred spot is blocked', () => {
    const point: TheatreMapPoint = {
      id: 'alvo',
      x: 500,
      y: 320,
      label: 'Alvo',
      kind: 'ponto',
      labelPriority: 2,
      labelDx: 12,
      labelDy: 4,
      labelAnchor: 'start',
    };
    const obstacle = labelRect(point);
    const [placement] = placeLabels([point], { obstacles: [obstacle] });
    expect(overlapArea(placement.rect, obstacle)).toBe(0);
    expect(placement.dx === 12 && placement.dy === 4 && placement.anchor === 'start').toBe(false);
    const [free] = placeLabels([point]);
    expect(free.dx).toBe(12);
    expect(free.dy).toBe(4);
    expect(free.anchor).toBe('start');
  });
});

describe('focusViewBox', () => {
  it('falls back to the full world when there is no active geometry', () => {
    const map = THEATRE_MAPS.angola_norte;
    const empty = visibleMapSet({ map, activePoints: [], activeRoutes: [] });
    expect(focusViewBox(map, empty)).toEqual(WORLD_RECT);
    const ghost: OperationCallout = { pointId: 'ghost', kind: 'data', textPt: 'x', textEn: 'y', sourceRef: 's' };
    expect(focusViewBox(map, empty, [ghost])).toEqual(WORLD_RECT);
  });

  it('preserves the world aspect, stays inside the world and contains active geometry for all 28 phases', () => {
    for (const profile of PROFILES) {
      const map = THEATRE_MAPS[profile.mapId];
      profile.phases.forEach((phase, phaseIndex) => {
        const scene = profile.scenes[phase.sceneId];
        const callouts = scene.callouts ?? [];
        const visible = visibleMapSet(phaseRequest(profile, phaseIndex));
        const focus = focusViewBox(map, visible, callouts);
        const where = `${profile.opId}/${phase.id}`;
        expectInsideWorld(focus);
        expect(focus.w / focus.h, `${where} aspect`).toBeCloseTo(WORLD_ASPECT, 5);
        expect(focus.w, `${where} min width`).toBeGreaterThanOrEqual(FOCUS_MIN_WIDTH - EPS);
        for (const p of visible.points) {
          if (!visible.activePointIds.has(p.id)) continue;
          expectInside(focus, p.x, p.y);
        }
        for (const target of calloutTargetCoords(map, callouts)) {
          expectInside(focus, target.x, target.y);
        }
      });
    }
  });

  it('applies a sensible minimum size around a single isolated point', () => {
    const map = syntheticMap([{ id: 'solo', x: 500, y: 320, label: 'Solo', kind: 'ponto' }]);
    const visible = visibleMapSet({ map, activePoints: ['solo'], activeRoutes: [] });
    const focus = focusViewBox(map, visible);
    expect(focus.w).toBeGreaterThanOrEqual(FOCUS_MIN_WIDTH - EPS);
    expect(focus.h).toBeGreaterThanOrEqual(FOCUS_MIN_WIDTH / WORLD_ASPECT - EPS);
    expect(focus.w / focus.h).toBeCloseTo(WORLD_ASPECT, 5);
    expectInside(focus, 500, 320);
    expectInsideWorld(focus);
  });

  it('clamps to the world near the edges and falls back to the full world for world-spanning geometry', () => {
    const edgeMap = syntheticMap([{ id: 'edge', x: 970, y: 610, label: 'Edge', kind: 'ponto' }]);
    const edgeVisible = visibleMapSet({ map: edgeMap, activePoints: ['edge'], activeRoutes: [] });
    const edgeFocus = focusViewBox(edgeMap, edgeVisible);
    expectInsideWorld(edgeFocus);
    expectInside(edgeFocus, 970, 610);
    expect(edgeFocus.w / edgeFocus.h).toBeCloseTo(WORLD_ASPECT, 5);
    const spanMap = syntheticMap([
      { id: 'nw', x: 10, y: 10, label: 'NW', kind: 'ponto' },
      { id: 'se', x: 990, y: 630, label: 'SE', kind: 'ponto' },
    ]);
    const spanVisible = visibleMapSet({ map: spanMap, activePoints: ['nw', 'se'], activeRoutes: [] });
    expect(focusViewBox(spanMap, spanVisible)).toEqual(WORLD_RECT);
  });
});

describe('zoomedViewBox, panViewBox and clampRectToWorld', () => {
  const base: Rect = { x: 120, y: 90, w: 400, h: 256 };

  it('returns the base rect at 100% zoom and resets cleanly after zooming', () => {
    expect(zoomedViewBox(base, 100)).toEqual(base);
    const zoomed = zoomedViewBox(base, 200, { x: 320, y: 218 });
    expect(zoomed.w).toBeCloseTo(200, 10);
    expect(zoomed.h).toBeCloseTo(128, 10);
    expect(zoomed.x).toBeCloseTo(220, 10);
    expect(zoomed.y).toBeCloseTo(154, 10);
    expect(zoomedViewBox(base, 100)).toEqual(base);
  });

  it('clamps zoom to the existing 100–200% range', () => {
    expect(zoomedViewBox(base, 50)).toEqual(zoomedViewBox(base, 100));
    expect(zoomedViewBox(base, 999)).toEqual(zoomedViewBox(base, 200));
    expect(zoomedViewBox(base, Number.NaN)).toEqual(zoomedViewBox(base, 100));
  });

  it('zooms around an arbitrary center and clamps within the full world', () => {
    const zoomed = zoomedViewBox(WORLD_RECT, 200, { x: 200, y: 160 });
    expect(zoomed).toEqual({ x: 0, y: 0, w: 500, h: 320 });
    for (const zoom of [100, 125, 150, 175, 200]) {
      for (const center of [{ x: 0, y: 0 }, { x: 1000, y: 640 }, { x: 500, y: 320 }]) {
        for (const pan of [{ x: 0, y: 0 }, { x: 10000, y: -10000 }]) {
          expectInsideWorld(zoomedViewBox(base, zoom, center, pan));
          expectInsideWorld(zoomedViewBox(WORLD_RECT, zoom, center, pan));
        }
      }
    }
  });

  it('lets a focus-sized viewport pan across the world at 100% and clamps at the edges', () => {
    const focusSized: Rect = { x: 0, y: 0, w: 400, h: 256 };
    const right = zoomedViewBox(focusSized, 100, { x: 200, y: 128 }, { x: 10000, y: 0 });
    expect(right.x).toBeCloseTo(600, 10);
    expect(right.y).toBeCloseTo(0, 10);
    const left = zoomedViewBox(focusSized, 100, { x: 200, y: 128 }, { x: -10000, y: -10000 });
    expect(left.x).toBeCloseTo(0, 10);
    expect(left.y).toBeCloseTo(0, 10);
    expect(panViewBox({ x: 100, y: 100, w: 400, h: 256 }, 10000, 0).x).toBeCloseTo(600, 10);
    expect(panViewBox({ x: 100, y: 100, w: 400, h: 256 }, -10000, -10000)).toEqual({ x: 0, y: 0, w: 400, h: 256 });
    expect(panViewBox(base, 30, 20)).toEqual({ x: 150, y: 110, w: 400, h: 256 });
  });

  it('clamps oversized or out-of-world rects to the world rect', () => {
    expect(clampRectToWorld({ x: -50, y: -50, w: 2000, h: 2000 })).toEqual(WORLD_RECT);
    expect(clampRectToWorld({ x: 900, y: 500, w: 400, h: 256 })).toEqual({ x: 600, y: 384, w: 400, h: 256 });
    expect(clampRectToWorld(base)).toEqual(base);
  });
});

describe('camera-safe labels and callouts', () => {
  it('keeps every returned label and callout inside the root-safe camera area at every zoom', () => {
    for (const profile of PROFILES) {
      const map = THEATRE_MAPS[profile.mapId];
      profile.phases.forEach((phase, phaseIndex) => {
        const scene = profile.scenes[phase.sceneId];
        const callouts = scene.callouts ?? [];
        const visible = visibleMapSet(phaseRequest(profile, phaseIndex));
        const focus = focusViewBox(map, visible, callouts);
        for (const zoom of [100, 125, 150, 175, 200]) {
          const camera = zoomedViewBox(focus, zoom);
          const area = intersectRect(camera, rootRectToWorld(SAFE, camera));
          const where = `${profile.opId}/${phase.id}@${zoom}`;
          const labels = placeLabels(
            visible.points.filter((point) => visible.labelPointIds.has(point.id)),
            { bounds: area },
          );
          for (const placement of labels) {
            expect(placement.rect.x, `${where} label ${placement.pointId} left`).toBeGreaterThanOrEqual(area.x - EPS);
            expect(placement.rect.y, `${where} label ${placement.pointId} top`).toBeGreaterThanOrEqual(area.y - EPS);
            expect(placement.rect.x + placement.rect.w, `${where} label ${placement.pointId} right`).toBeLessThanOrEqual(area.x + area.w + EPS);
            expect(placement.rect.y + placement.rect.h, `${where} label ${placement.pointId} bottom`).toBeLessThanOrEqual(area.y + area.h + EPS);
          }
          for (const placed of layoutCallouts(map, callouts, [], 'pt', { viewport: camera })) {
            expect(placed.rect.x, `${where} callout left`).toBeGreaterThanOrEqual(area.x - EPS);
            expect(placed.rect.y, `${where} callout top`).toBeGreaterThanOrEqual(area.y - EPS);
            expect(placed.rect.x + placed.rect.w, `${where} callout right`).toBeLessThanOrEqual(area.x + area.w + EPS);
            expect(placed.rect.y + placed.rect.h, `${where} callout bottom`).toBeLessThanOrEqual(area.y + area.h + EPS);
          }
        }
      });
    }
  });

  it('omits a callout when its target is outside the camera', () => {
    const map = syntheticMap([{ id: 'offscreen', x: 500, y: 500, label: 'Offscreen', kind: 'ponto' }]);
    const callout: OperationCallout = {
      pointId: 'offscreen',
      kind: 'data',
      textPt: 'Alvo fora do ecrã',
      textEn: 'Offscreen target',
      sourceRef: 'synthetic',
    };
    const camera: Rect = { x: 0, y: 0, w: 200, h: 128 };
    expect(layoutCallouts(map, [callout], [], 'pt', { viewport: camera })).toEqual([]);
  });
});

describe('cameraSafeArea and containment omissions', () => {
  it('matches the root safe area at the default world camera and scales with the camera', () => {
    expect(cameraSafeArea(WORLD_RECT)).toEqual(SAFE);
    const area = cameraSafeArea({ x: 250, y: 160, w: 500, h: 320 });
    expect(area.x).toBeCloseTo(262, 10);
    expect(area.y).toBeCloseTo(172, 10);
    expect(area.w).toBeCloseTo(476, 10);
    expect(area.h).toBeCloseTo(296, 10);
  });

  it('omits callouts when the camera-safe area is narrower than the callout, even with the target inside', () => {
    const map = syntheticMap([{ id: 'inside', x: 100, y: 64, label: 'Inside', kind: 'ponto' }]);
    const callout: OperationCallout = {
      pointId: 'inside',
      kind: 'data',
      textPt: 'Alvo dentro da vista estreita',
      textEn: 'Target inside the narrow view',
      sourceRef: 'synthetic',
    };
    const camera: Rect = { x: 0, y: 0, w: 200, h: 128 };
    expect(cameraSafeArea(camera).w).toBeLessThan(288);
    expect(layoutCallouts(map, [callout], [], 'pt', { viewport: camera })).toEqual([]);
  });

  it('keeps callouts fully contained in a narrow 200% camera and skips targets outside it', () => {
    const map = syntheticMap([
      { id: 'centro', x: 500, y: 320, label: 'Centro', kind: 'ponto' },
      { id: 'fora', x: 60, y: 60, label: 'Fora', kind: 'ponto' },
    ]);
    const camera = zoomedViewBox(WORLD_RECT, 200, { x: 500, y: 320 });
    const area = cameraSafeArea(camera);
    const inside: OperationCallout = {
      pointId: 'centro',
      kind: 'data',
      textPt: 'Nota de alvo central com texto razoavelmente longo para ocupar linhas',
      textEn: 'Central target note with reasonably long text to occupy lines',
      sourceRef: 'synthetic',
    };
    const outside: OperationCallout = {
      pointId: 'fora',
      kind: 'data',
      textPt: 'Nota de alvo fora da vista',
      textEn: 'Offscreen target note',
      sourceRef: 'synthetic',
    };
    const placed = layoutCallouts(map, [inside, outside], [], 'pt', { viewport: camera });
    expect(placed).toHaveLength(1);
    expect(placed[0].callout.pointId).toBe('centro');
    expect(placed[0].rect.x).toBeGreaterThanOrEqual(area.x - EPS);
    expect(placed[0].rect.y).toBeGreaterThanOrEqual(area.y - EPS);
    expect(placed[0].rect.x + placed[0].rect.w).toBeLessThanOrEqual(area.x + area.w + EPS);
    expect(placed[0].rect.y + placed[0].rect.h).toBeLessThanOrEqual(area.y + area.h + EPS);
  });

  it('omits label placements that cannot fit the bounds and keeps default equivalence', () => {
    const point: TheatreMapPoint = { id: 'p', x: 500, y: 320, label: 'Alvo', kind: 'ponto', labelPriority: 2 };
    expect(placeLabels([point], { bounds: { x: 0, y: 0, w: 40, h: 40 } })).toEqual([]);
    const points = THEATRE_MAPS.angola_norte.points;
    expect(placeLabels(points, {})).toEqual(placeLabels(points));
  });
});

describe('world to root projection', () => {
  it('projects points and rects with the camera aspect and is identity on the full world', () => {
    const camera: Rect = { x: 100, y: 50, w: 500, h: 320 };
    expect(projectPointToRoot({ x: 100, y: 50 }, camera)).toEqual({ x: 0, y: 0 });
    expect(projectPointToRoot({ x: 600, y: 370 }, camera)).toEqual({ x: 1000, y: 640 });
    expect(projectPointToRoot({ x: 350, y: 210 }, camera)).toEqual({ x: 500, y: 320 });
    expect(projectRectToRoot({ x: 100, y: 50, w: 250, h: 160 }, camera)).toEqual({ x: 0, y: 0, w: 500, h: 320 });
    expect(projectPointToRoot({ x: 350, y: 210 }, WORLD_RECT)).toEqual({ x: 350, y: 210 });
    expect(projectRectToRoot(WORLD_RECT, WORLD_RECT)).toEqual(WORLD_RECT);
  });

  it('projects every root-layout layer of a real map while preserving ids, labels and route references', () => {
    const map = THEATRE_MAPS.angola_norte;
    const camera: Rect = { x: 200, y: 100, w: 500, h: 320 };
    const projected = projectMapToRoot(map, camera);
    expect(projected.id).toBe(map.id);
    expect(projected.shapes).toEqual(map.shapes);
    expect(projected.points).toHaveLength(map.points.length);
    map.points.forEach((p, i) => {
      const q = projected.points[i];
      expect(q.id).toBe(p.id);
      expect(q.label).toBe(p.label);
      expect(q.labelDx).toBe(p.labelDx);
      expect(q.labelDy).toBe(p.labelDy);
      expect(q.labelAnchor).toBe(p.labelAnchor);
      expect(q.x).toBeCloseTo((p.x - camera.x) * 2, 10);
      expect(q.y).toBeCloseTo((p.y - camera.y) * 2, 10);
    });
    expect(projected.routes).toHaveLength(map.routes.length);
    map.routes.forEach((r, i) => {
      const pr = projected.routes[i];
      expect(pr.id).toBe(r.id);
      expect(pr.from).toBe(r.from);
      expect(pr.to).toBe(r.to);
      expect(pr.phase).toBe(r.phase);
      expect(pr.via?.length).toBe(r.via?.length);
      r.via?.forEach((v, j) => {
        expect(pr.via?.[j].x).toBeCloseTo((v.x - camera.x) * 2, 10);
        expect(pr.via?.[j].y).toBeCloseTo((v.y - camera.y) * 2, 10);
      });
    });
    expect(projected.annotations?.length).toBe(map.annotations?.length);
    map.annotations?.forEach((a, i) => {
      const pa = projected.annotations?.[i];
      expect(pa?.text).toBe(a.text);
      expect(pa?.x).toBeCloseTo((a.x - camera.x) * 2, 10);
      expect(pa?.y).toBeCloseTo((a.y - camera.y) * 2, 10);
    });
    const inset = map.inset;
    const projectedInset = projected.inset;
    if (inset && projectedInset) {
      expect(projectedInset.x).toBeCloseTo((inset.x - camera.x) * 2, 10);
      expect(projectedInset.y).toBeCloseTo((inset.y - camera.y) * 2, 10);
      expect(projectedInset.w).toBeCloseTo(inset.w * 2, 10);
      expect(projectedInset.h).toBeCloseTo(inset.h * 2, 10);
    } else {
      expect(projectedInset).toBe(inset);
    }
  });
});

describe('golden annotation counts across zooms and pan', () => {
  const ZOOMS = [100, 125, 150, 175, 200];

  function onscreenRoot(point: { x: number; y: number }): boolean {
    return (
      point.x >= WORLD_RECT.x - EPS &&
      point.x <= WORLD_RECT.x + WORLD_RECT.w + EPS &&
      point.y >= WORLD_RECT.y - EPS &&
      point.y <= WORLD_RECT.y + WORLD_RECT.h + EPS
    );
  }

  function expectGoldenCounts(
    profile: OperationProfile,
    phaseIndex: number,
    camera: Rect,
    isDefault: boolean,
  ): void {
    const phase = profile.phases[phaseIndex];
    const scene = profile.scenes[phase.sceneId];
    const callouts = calloutsFor(profile, scene, false, 'historico');
    const map = THEATRE_MAPS[profile.mapId];
    const where = `${profile.opId}/${phase.id} camera=${rectToViewBox(camera)}`;
    const visible = visibleMapSet({ map, activePoints: phase.points, activeRoutes: phase.routes, callouts });
    const projected = projectMapToRoot(map, camera);
    const projectedById = new Map(projected.points.map((p) => [p.id, p]));
    const labeled = visible.points.flatMap((p) => {
      const pp = projectedById.get(p.id);
      return pp && visible.labelPointIds.has(p.id) ? [pp] : [];
    });
    const onscreenLabels = labeled.filter(onscreenRoot);
    const placements = placeLabels(labeled, { bounds: SAFE, pointBounds: WORLD_RECT });
    const targets = calloutTargetCoords(projected, callouts);
    const onscreenTargets = targets.filter(onscreenRoot);
    const placed = layoutCallouts(projected, callouts, [], 'pt', { targetBounds: WORLD_RECT });
    if (isDefault) {
      expect(placements.length, `${where} default labels`).toBe(visible.labelPointIds.size);
      expect(placed.length, `${where} default callouts`).toBe(callouts.length);
    } else {
      expect(placements.length, `${where} onscreen labels`).toBe(onscreenLabels.length);
      expect(placed.length, `${where} onscreen callouts`).toBe(onscreenTargets.length);
    }
  }

  it('keeps every default active label and callout and matches onscreen counts at 100/125/150/175/200%', () => {
    for (const profile of PROFILES) {
      profile.phases.forEach((phase, phaseIndex) => {
        const scene = profile.scenes[phase.sceneId];
        const callouts = calloutsFor(profile, scene, false, 'historico');
        const request = { ...phaseRequest(profile, phaseIndex), callouts };
        const visible = visibleMapSet(request);
        const focus = focusViewBox(THEATRE_MAPS[profile.mapId], visible, callouts);
        for (const zoom of ZOOMS) {
          expectGoldenCounts(profile, phaseIndex, zoomedViewBox(focus, zoom), zoom === 100);
        }
      });
    }
  });

  it('matches onscreen counts under pan as well as zoom, with no pan-independent deletion', () => {
    for (const profile of PROFILES) {
      profile.phases.forEach((phase, phaseIndex) => {
        const scene = profile.scenes[phase.sceneId];
        const callouts = calloutsFor(profile, scene, false, 'historico');
        const request = { ...phaseRequest(profile, phaseIndex), callouts };
        const visible = visibleMapSet(request);
        const focus = focusViewBox(THEATRE_MAPS[profile.mapId], visible, callouts);
        const cameras = [
          zoomedViewBox(focus, 100, undefined, { x: 160, y: -90 }),
          zoomedViewBox(focus, 100, undefined, { x: -220, y: 140 }),
          zoomedViewBox(focus, 200, undefined, { x: 160, y: -90 }),
          zoomedViewBox(focus, 200, undefined, { x: -220, y: 140 }),
        ];
        for (const camera of cameras) {
          expectGoldenCounts(profile, phaseIndex, camera, false);
        }
      });
    }
  });

  it('restores every default label in the six reviewed phases', () => {
    const reviewed: [string, string][] = [
      ['op_aguia', 'aguia_varredura'],
      ['op_aguia', 'aguia_planalto'],
      ['op_no_gordio', 'nogordio_cerco'],
      ['op_comandos', 'comandos_assalto'],
      ['op_comandos', 'comandos_batida'],
      ['op_fronteira', 'fronteira_postos'],
    ];
    for (const [opId, phaseId] of reviewed) {
      const profile = THEATRE_PROFILES[opId];
      const phaseIndex = profile.phases.findIndex((p) => p.id === phaseId);
      expect(phaseIndex, `${opId}/${phaseId} exists`).toBeGreaterThanOrEqual(0);
      const phase = profile.phases[phaseIndex];
      const map = THEATRE_MAPS[profile.mapId];
      const callouts = calloutsFor(profile, profile.scenes[phase.sceneId], false, 'historico');
      const visible = visibleMapSet({ ...phaseRequest(profile, phaseIndex), callouts });
      const focus = focusViewBox(map, visible, callouts);
      const camera = zoomedViewBox(focus, 100);
      const projected = projectMapToRoot(map, camera);
      const projectedById = new Map(projected.points.map((p) => [p.id, p]));
      const labeled = visible.points.flatMap((p) => {
        const pp = projectedById.get(p.id);
        return pp && visible.labelPointIds.has(p.id) ? [pp] : [];
      });
      const placements = placeLabels(labeled, { bounds: SAFE, pointBounds: WORLD_RECT });
      expect(visible.labelPointIds.size, `${opId}/${phaseId} has labels`).toBeGreaterThan(0);
      expect(placements.length, `${opId}/${phaseId}@100 labels`).toBe(visible.labelPointIds.size);
    }
  });

  it('places every onscreen callout in the reviewed all-callouts-gone phases at 125% and 200%', () => {
    const reviewed125 = [
      'op_tridente/tridente_retirada',
      'op_aguia/aguia_varredura',
      'op_aguia/aguia_planalto',
      'op_no_gordio/nogordio_cerco',
      'op_grifo/grifo_emboscada',
      'op_marosca/marosca_represalia',
      'op_marosca/marosca_exposicao',
      'op_comandos/comandos_assalto',
      'op_comandos/comandos_batida',
    ];
    const reviewed200 = [
      'op_tridente/tridente_lancamento',
      'op_tridente/tridente_retirada',
      'op_mar_verde/marverde_eco',
      'op_aguia/aguia_varredura',
      'op_aguia/aguia_planalto',
      'op_no_gordio/nogordio_cerco',
      'op_norte/viriato_colunas',
      'op_grifo/grifo_emboscada',
      'op_grifo/grifo_consequencias',
      'op_marosca/marosca_represalia',
      'op_marosca/marosca_exposicao',
      'op_sanzalas/sanzalas_equipas',
      'op_sanzalas/sanzalas_escolas',
      'op_comandos/comandos_assalto',
      'op_comandos/comandos_batida',
      'op_fronteira/fronteira_postos',
      'op_fronteira/fronteira_interdicao',
      'op_aldeamentos/aldeamentos_construcao',
      'op_aldeamentos/aldeamentos_colheitas',
      'op_tete/tete_quartel',
    ];
    const check = (where: string, zoom: number, requireAll: boolean) => {
      const [opId, phaseId] = where.split('/');
      const profile = THEATRE_PROFILES[opId];
      const phaseIndex = profile.phases.findIndex((p) => p.id === phaseId);
      expect(phaseIndex, `${where} exists`).toBeGreaterThanOrEqual(0);
      const phase = profile.phases[phaseIndex];
      const map = THEATRE_MAPS[profile.mapId];
      const callouts = calloutsFor(profile, profile.scenes[phase.sceneId], false, 'historico');
      const visible = visibleMapSet({ ...phaseRequest(profile, phaseIndex), callouts });
      const focus = focusViewBox(map, visible, callouts);
      const camera = zoomedViewBox(focus, zoom);
      const projected = projectMapToRoot(map, camera);
      const onscreenTargets = calloutTargetCoords(projected, callouts).filter(onscreenRoot);
      const placed = layoutCallouts(projected, callouts, [], 'pt', { targetBounds: WORLD_RECT });
      expect(placed.length, `${where}@${zoom} placed == onscreen`).toBe(onscreenTargets.length);
      if (requireAll) {
        expect(onscreenTargets.length, `${where}@${zoom} targets onscreen`).toBe(callouts.length);
        expect(placed.length, `${where}@${zoom} none lost`).toBe(callouts.length);
      } else {
        expect(placed.length > 0 || onscreenTargets.length === 0, `${where}@${zoom} no onscreen target deleted`).toBe(true);
      }
    };
    for (const where of reviewed125) check(where, 125, true);
    for (const where of reviewed200) check(where, 200, false);
  });
});

describe('rectContainsPoint', () => {
  it('includes edges within epsilon and excludes outside points', () => {
    const rect: Rect = { x: 10, y: 20, w: 100, h: 50 };
    expect(rectContainsPoint(rect, { x: 10, y: 20 })).toBe(true);
    expect(rectContainsPoint(rect, { x: 110, y: 70 })).toBe(true);
    expect(rectContainsPoint(rect, { x: 60, y: 45 })).toBe(true);
    expect(rectContainsPoint(rect, { x: 9.9, y: 45 })).toBe(false);
    expect(rectContainsPoint(rect, { x: 110.1, y: 45 })).toBe(false);
    expect(rectContainsPoint(rect, { x: 60, y: 19.9 })).toBe(false);
    expect(rectContainsPoint(rect, { x: 60, y: 70.1 })).toBe(false);
    expect(rectContainsPoint(WORLD_RECT, { x: -5e-7, y: 320 })).toBe(true);
    expect(rectContainsPoint(WORLD_RECT, { x: -2e-6, y: 320 })).toBe(false);
    expect(rectContainsPoint(WORLD_RECT, { x: -1, y: 320 })).toBe(false);
    expect(rectContainsPoint(WORLD_RECT, { x: 1000 + 5e-7, y: 640 + 5e-7 })).toBe(true);
    expect(rectContainsPoint(WORLD_RECT, { x: 1000 + 2e-6, y: 640 })).toBe(false);
    expect(rectContainsPoint(WORLD_RECT, { x: 1001, y: 641 })).toBe(false);
  });
});

describe('mapTargetAtPosition', () => {
  it('selects the nearest point inside the inclusive radius and rejects targets outside it', () => {
    const points = [{ id: 'near', x: 10, y: 10 }, { id: 'far', x: 40, y: 10 }];
    expect(mapTargetAtPosition(points, [], 12, 10, 22)).toMatchObject({ kind: 'point', id: 'near', distance: 2 });
    expect(mapTargetAtPosition(points, [], 40, 32, 22)).toMatchObject({ kind: 'point', id: 'far', distance: 22 });
    expect(mapTargetAtPosition(points, [], 40, 32.01, 22)).toBeNull();
  });

  it('measures distance to the whole route segment rather than only endpoints or midpoint', () => {
    const routes = [{ id: 'route', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }] }];
    expect(mapTargetAtPosition([], routes, 50, 10, 22)).toMatchObject({ kind: 'route', id: 'route', distance: 10 });
    expect(mapTargetAtPosition([], routes, 50, 22, 22)).toMatchObject({ kind: 'route', id: 'route', distance: 22 });
    expect(mapTargetAtPosition([], routes, 50, 22.01, 22)).toBeNull();
    expect(mapTargetAtPosition([], routes, 50, -10, 22)).toMatchObject({ kind: 'route', id: 'route' });
  });

  it('uses the closest target across kinds and keeps points on exact ties', () => {
    const points = [{ id: 'point', x: 0, y: 0 }];
    const routes = [{ id: 'route', points: [{ x: -10, y: 0 }, { x: 10, y: 0 }] }];
    expect(mapTargetAtPosition(points, routes, 0, 5, 22)).toMatchObject({ kind: 'point', id: 'point', distance: 5 });
    expect(mapTargetAtPosition(points, routes, 20, 0, 22)).toMatchObject({ kind: 'route', id: 'route', distance: 10 });
  });

  it('keeps endpoint points clickable when the click leans toward their route', () => {
    const points = [{ id: 'point', x: 0, y: 0 }];
    const routes = [{ id: 'route', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }] }];
    expect(mapTargetAtPosition(points, routes, 2, 0, 22)).toMatchObject({ kind: 'point', id: 'point', distance: 2 });
    expect(mapTargetAtPosition(points, routes, 4, 0, 22)).toMatchObject({ kind: 'point', id: 'point', distance: 4 });
    expect(mapTargetAtPosition(points, routes, 6, 0, 22)).toMatchObject({ kind: 'route', id: 'route', distance: 0 });
  });

  it('keeps short routes selectable at their midpoint between close points', () => {
    const points = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 16, y: 0 }];
    const routes = [{ id: 'route', points: [{ x: 0, y: 0 }, { x: 16, y: 0 }] }];
    expect(mapTargetAtPosition(points, routes, 8, 0, 22)).toMatchObject({ kind: 'route', id: 'route', distance: 0 });
    expect(mapTargetAtPosition(points, routes, 1, 0, 22)).toMatchObject({ kind: 'point', id: 'a', distance: 1 });
    expect(mapTargetAtPosition(points, routes, 15, 0, 22)).toMatchObject({ kind: 'point', id: 'b', distance: 1 });
  });

  it('scales the point priority bias through the optional parameter for non-screen coordinate spaces', () => {
    const points = [{ id: 'point', x: 0, y: 0 }];
    const routes = [{ id: 'route', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }] }];
    expect(mapTargetAtPosition(points, routes, 2, 0, 22, 0)).toMatchObject({ kind: 'route', id: 'route', distance: 0 });
    expect(mapTargetAtPosition(points, routes, 2, 0, 22, 4)).toMatchObject({ kind: 'point', id: 'point', distance: 2 });
    expect(mapTargetAtPosition(points, routes, 2, 0, 22, 1)).toMatchObject({ kind: 'route', id: 'route', distance: 0 });
  });

  it('handles degenerate segments and preserves input order for equal distances', () => {
    const routes = [
      { id: 'first', points: [{ x: 5, y: 5 }, { x: 5, y: 5 }] },
      { id: 'second', points: [{ x: 5, y: 5 }, { x: 5, y: 5 }] },
    ];
    expect(mapTargetAtPosition([], routes, 5, 5, 22)).toMatchObject({ kind: 'route', id: 'first', distance: 0 });
  });
});

describe('furniture and label placement', () => {
  const layoutCase = (profile: OperationProfile, phaseIndex: number, zoom: number) => {
    const phase = profile.phases[phaseIndex];
    const scene = profile.scenes[phase.sceneId];
    const map = THEATRE_MAPS[profile.mapId];
    const callouts = calloutsFor(profile, scene, false, 'historico');
    const visible = visibleMapSet({ map, activePoints: phase.points, activeRoutes: phase.routes, callouts });
    const focus = focusViewBox(map, visible, callouts);
    const projected = projectMapToRoot(map, zoomedViewBox(focus, zoom));
    const projectedById = new Map(projected.points.map((point) => [point.id, point]));
    const points = visible.points.flatMap((point) => {
      const projectedPoint = projectedById.get(point.id);
      return projectedPoint && rectContainsPoint(WORLD_RECT, projectedPoint) ? [projectedPoint] : [];
    });
    const labeledPoints = points.filter((point) => visible.labelPointIds.has(point.id));
    const preferredCartoucheCorner = map.layout?.cartouche ?? 'tl';
    const preferredStampCorner = map.layout?.stamp ?? (preferredCartoucheCorner === 'tr' ? 'tl' : 'br');
    const rawStamp = scene.dateLabel.trim().toUpperCase();
    const stampSplit = rawStamp.length > 22 ? rawStamp.split(/\s+[—–-]\s+/) : [rawStamp];
    const stampLines = stampSplit.length === 2 ? stampSplit : [rawStamp];
    const stampLongest = Math.max(...stampLines.map((line) => line.length));
    const layout = layoutFurnitureAndLabels({
      preferredCartoucheCorner,
      preferredStampCorner,
      cartoucheWidth: 320,
      cartoucheHeight: 188,
      stampWidth: Math.min(290, Math.max(148, stampLongest * 8.2 + 40)),
      stampHeight: stampLines.length > 1 ? 56 : 38,
      hasStamp: Boolean(rawStamp),
      inset: projected.inset ?? undefined,
      points,
      labeledPoints,
      annotations: projected.annotations ?? [],
    });
    const placedCallouts = layoutCallouts(projected, callouts, layout.reservedRoot, 'pt', {
      targetBounds: WORLD_RECT,
      labelPlacements: layout.placements,
    });
    const expectedCallouts = layoutCallouts(projected, callouts, [], 'pt', { targetBounds: WORLD_RECT }).length;
    return {
      where: `${profile.opId}/${phase.id}@${zoom}`,
      projected,
      points,
      labeledPoints,
      layout,
      placedCallouts,
      expectedCallouts,
    };
  };

  it('preserves all labels/callouts and clears furniture occlusion in all 140 phase/zoom cases', () => {
    const collisions: { where: string; kind: string; id: string; other: string; area: number }[] = [];
    let cases = 0;
    let labels = 0;
    let calloutCount = 0;
    for (const profile of Object.values(THEATRE_PROFILES)) {
      profile.phases.forEach((_, phaseIndex) => {
        for (const zoom of [100, 125, 150, 175, 200]) {
          const result = layoutCase(profile, phaseIndex, zoom);
          const { where, projected, points, labeledPoints, layout, placedCallouts, expectedCallouts } = result;
          cases += 1;
          labels += layout.placements.length;
          calloutCount += placedCallouts.length;
          expect(layout.placements.length, `${where} labels`).toBe(labeledPoints.length);
          expect(placedCallouts.length, `${where} callouts`).toBe(expectedCallouts);
          const annotations = (projected.annotations ?? []).map((annotation) => ({
            ...annotationObstacleRect(annotation),
            text: annotation.text,
          }));
          const collide = (kind: string, id: string, a: Rect, b: Rect, other: string) => {
            const area = overlapArea(a, b);
            if (area > 0.01) collisions.push({ where, kind, id, other, area });
          };
          layout.placements.forEach((placement) => {
            layout.furnitureRoot.forEach((furniture, furnitureIndex) => {
              collide('label-furniture', placement.pointId, placement.rect, furniture, String(furnitureIndex));
            });
          });
          placedCallouts.forEach((placed) => {
            const id = placed.callout.pointId ?? placed.callout.routeId ?? String(placed.index);
            layout.furnitureRoot.forEach((furniture, furnitureIndex) => {
              collide('callout-furniture', id, placed.rect, furniture, String(furnitureIndex));
            });
            annotations.forEach((annotation) => collide('callout-annotation', id, placed.rect, annotation, annotation.text ?? ''));
          });
          annotations.forEach((annotation, annotationIndex) => {
            layout.furnitureRoot.forEach((furniture, furnitureIndex) => {
              collide('annotation-furniture', String(annotationIndex), annotation, furniture, String(furnitureIndex));
            });
          });
          points.forEach((point) => {
            layout.furnitureRoot.forEach((furniture, furnitureIndex) => {
              collide('symbol-furniture', point.id, pointSymbolRect(point), furniture, String(furnitureIndex));
            });
          });
        }
      });
    }
    expect({ cases, labels, calloutCount }).toEqual({ cases: 140, labels: 521, calloutCount: 236 });
    expect(collisions).toEqual([]);
  }, 30000);

  it('keeps preferred furniture corners when they are conflict-free', () => {
    const result = layoutFurnitureAndLabels({
      preferredCartoucheCorner: 'tr',
      preferredStampCorner: 'bl',
      cartoucheWidth: 320,
      cartoucheHeight: 188,
      stampWidth: 180,
      stampHeight: 38,
      hasStamp: true,
      points: [],
      labeledPoints: [],
      annotations: [],
    });
    expect(result).toMatchObject({ cartoucheCorner: 'tr', stampCorner: 'bl', score: 0 });
  });

  it('avoids a hard obstacle when possible and retains the least-bad label when no clear candidate exists', () => {
    const point: TheatreMapPoint = { id: 'p', x: 500, y: 320, label: 'Ponto', kind: 'ponto' };
    const preferred = labelRectFor(point, 12, 4, 'start');
    const avoided = placeLabels([point], { bounds: SAFE, hardObstacles: [preferred] });
    expect(avoided).toHaveLength(1);
    expect(overlapArea(avoided[0].rect, preferred)).toBe(0);
    const fallback = placeLabels([point], { bounds: SAFE, hardObstacles: [WORLD_RECT] });
    expect(fallback).toHaveLength(1);
    expect(fallback[0].pointId).toBe('p');
  });

  it('uses clear callout candidates when available and retains a fallback when none exists', () => {
    const map = syntheticMap([{ id: 'p', x: 100, y: 100, label: 'P', kind: 'ponto' }]);
    const callout: OperationCallout = {
      pointId: 'p',
      kind: 'fonte',
      textPt: 'Fonte',
      textEn: 'Source',
      sourceRef: 'source',
    };
    const reserved = { ...cornerRect('tl', 320, 188), weight: 0.000001 };
    const cleared = layoutCallouts(map, [callout], [reserved], 'pt', { labelPlacements: [] });
    expect(cleared).toHaveLength(1);
    expect(overlapArea(cleared[0].rect, reserved)).toBe(0);
    const fallback = layoutCallouts(map, [callout], [{ ...WORLD_RECT, weight: 1 }], 'pt', { labelPlacements: [] });
    expect(fallback).toHaveLength(1);
  });

  it('computes the exact bounding box of a rotated annotation', () => {
    const rect = annotationObstacleRect({
      x: 100,
      y: 100,
      text: 'AB',
      kind: 'rio',
      size: 'sm',
      rotate: 90,
      anchor: 'start',
    });
    expect(rect.x).toBeCloseTo(100, 8);
    expect(rect.y).toBeCloseTo(100, 8);
    expect(rect.w).toBeCloseTo(24.5, 8);
    expect(rect.h).toBeCloseTo(21.7, 8);
    expect(rect.weight).toBe(1.4);
  });
});
