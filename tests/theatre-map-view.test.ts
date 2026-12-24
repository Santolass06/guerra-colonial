import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { THEATRE_MAPS, THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { createInitialState } from '../src/sim/engine';
import {
  calloutsFor,
  exposureRiskFor,
  sceneBlocksFor,
  type OperationCallout,
  type OperationProfile,
  type TheatreMapDef,
} from '../src/sim/theatre';
import type { GameState, OperationProgress, TheatreCue } from '../src/sim/types';
import { I18nProvider } from '../src/i18n';
import { TheatreMap } from '../src/ui/TheatreMap';
import { TheatreView } from '../src/ui/TheatreView';
import {
  WORLD_RECT,
  focusViewBox,
  projectMapToRoot,
  projectPointToRoot,
  rectContainsPoint,
  rectToViewBox,
  visibleMapSet,
  zoomedViewBox,
  type Rect,
} from '../src/ui/theatreMapGeometry';

const noop = () => undefined;

function cueAt(profile: OperationProfile, phaseIndex: number): TheatreCue {
  return { opId: profile.opId, sceneId: profile.phases[phaseIndex].sceneId, phaseIndex };
}

function theatreState(profile: OperationProfile, phaseIndexes: number[], guided = false): GameState {
  const base = createInitialState();
  const progress: OperationProgress = {
    opId: profile.opId,
    plan: profile.historicalPlan,
    startedTurn: profile.baselineTurn,
    resolvedTurn: profile.baselineTurn,
    score: 50,
    grade: 'historico',
    alternateHistory: false,
    phaseIndex: profile.phases.length,
    status: 'concluida',
    exposed: false,
    exposureRisk: exposureRiskFor(profile, profile.historicalPlan),
  };
  return {
    ...base,
    phase: 'theatre',
    turn: profile.baselineTurn,
    operationProgress: { [profile.opId]: progress },
    theatreQueue: phaseIndexes.map((index) => cueAt(profile, index)),
    ...(guided ? { guided: true } : {}),
  };
}

function renderTheatre(state: GameState): string {
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      lang: 'pt',
      children: createElement(TheatreView, {
        state,
        onNext: noop,
        onSkipAll: noop,
        summaryDefault: false,
        onOpenTerm: noop,
      }),
    }),
  );
}

function tagViewBox(html: string, className: string): string {
  const tag = html.match(new RegExp(`<svg[^>]*class="${className}"[^>]*>`))?.[0] ?? '';
  return tag.match(/viewBox="([^"]+)"/)?.[1] ?? '';
}

function pointWindow(html: string, pointId: string): string {
  const attr = html.indexOf(`data-map-point="${pointId}"`);
  if (attr < 0) return '';
  const start = html.lastIndexOf('<g', attr);
  const next = html.indexOf('data-map-point="', attr + 1);
  return html.slice(start, next < 0 ? attr + 3000 : next);
}

describe('theatre map camera view (SSR)', () => {
  const profile = THEATRE_PROFILES.op_norte;
  const map = THEATRE_MAPS[profile.mapId];
  const phase = profile.phases[0];
  const scene = profile.scenes[phase.sceneId];

  it('keeps the root viewBox stable and wraps geographic layers in a nested camera svg', () => {
    const html = renderTheatre(theatreState(profile, [0], true));
    expect(tagViewBox(html, 'theatre-map-svg')).toBe('0 0 1000 640');
    const nested = tagViewBox(html, 'theatre-map-content');
    expect(nested).not.toBe('');
    expect(nested).not.toBe('0 0 1000 640');
    expect(html.indexOf('theatre-map-content')).toBeLessThan(html.indexOf('theatre-cartouche'));
    expect(html.indexOf('theatre-map-content')).toBeLessThan(html.indexOf('theatre-frame'));
    expect(html).toContain('class="theatre-cartouche');
    expect(html).toContain('class="theatre-frame"');
    expect(html).toContain('class="theatre-stamp');
    expect(html).toContain('theatre-callout');
  });

  it('renders only visible points and routes, pulls in active route endpoints and mutes context without labels', () => {
    const html = renderTheatre(theatreState(profile, [0]));
    const total = sceneBlocksFor(profile, scene, false, 'historico').length;
    const ratio = Math.min(1, Math.max(1, 1) / total);
    const activePoints = phase.points.slice(0, Math.max(1, Math.ceil(phase.points.length * ratio)));
    const activeRoutes = phase.routes.slice(0, Math.max(1, Math.ceil(phase.routes.length * ratio)));
    const expected = visibleMapSet({
      map,
      activePoints,
      activeRoutes,
      callouts: scene.callouts ?? [],
      contextPoints: phase.points,
      contextRoutes: phase.routes,
    });
    expect(expected.contextPointIds.size).toBeGreaterThan(0);
    expect(expected.contextRouteIds.size).toBeGreaterThan(0);
    const renderedPoints = [...html.matchAll(/data-map-point="([^"]+)"/g)].map((m) => m[1]);
    expect(renderedPoints).toEqual(expected.points.map((p) => p.id));
    expect(renderedPoints).toContain('ucua');
    expect(renderedPoints).not.toContain('malanje');
    const renderedRoutes = [...html.matchAll(/data-map-route="([^"]+)"/g)].map((m) => m[1]);
    expect(renderedRoutes).toEqual(expected.routes.map((r) => r.id));
    for (const id of expected.contextPointIds) {
      const win = pointWindow(html, id);
      expect(win, `context point ${id}`).toContain('is-context');
      expect(win, `context point ${id} label`).not.toContain('theatre-point-label');
      expect(win, `context point ${id} pin`).not.toContain('theatre-mobile-pin');
    }
    for (const id of expected.activePointIds) {
      const win = pointWindow(html, id);
      expect(win, `active point ${id}`).toContain('is-active');
      expect(win, `active point ${id} label`).toContain('theatre-point-label');
    }
    for (const id of expected.contextRouteIds) {
      const tag = html.match(new RegExp(`<polyline[^>]*data-map-route="${id}"[^>]*>`))?.[0] ?? '';
      expect(tag, `context route ${id}`).toContain('is-context');
    }
  });

  it('keeps the camera frame stable between reveal beats', () => {
    const early = renderTheatre(theatreState(profile, [0]));
    const full = renderTheatre(theatreState(profile, [0], true));
    expect(tagViewBox(early, 'theatre-map-content')).not.toBe('');
    expect(tagViewBox(early, 'theatre-map-content')).toBe(tagViewBox(full, 'theatre-map-content'));
  });

  it('preserves original full-map mobile pin numbering and text alternatives', () => {
    const html = renderTheatre(theatreState(profile, [0], true));
    const expected = visibleMapSet({
      map,
      activePoints: phase.points,
      activeRoutes: phase.routes,
      callouts: scene.callouts ?? [],
      contextPoints: phase.points,
      contextRoutes: phase.routes,
    });
    const order = new Map(map.points.map((p, i) => [p.id, i]));
    for (const id of expected.activePointIds) {
      const pin = html.match(new RegExp(`data-map-point="${id}"[\\s\\S]{0,900}?theatre-mobile-pin-num">(\\d+)<`));
      expect(pin, `pin for ${id}`).not.toBeNull();
      expect(Number(pin?.[1]), `pin number for ${id}`).toBe((order.get(id) ?? 0) + 1);
    }
    expect(html).toContain(`<figcaption>${map.title}</figcaption>`);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-testid="theatre-mobile-legend"');
    expect(html).toContain('theatre-pin-badge">5</span>');
    expect(html).toContain('Úcua');
    expect(html).toContain('data-testid="theatre-situation"');
    expect(html).toContain('id="theatre-map-pan-instructions"');
    expect(html).toContain('aria-describedby="theatre-map-pan-instructions"');
    expect(html).toContain('tabindex="0"');
  });

  it('renders the same camera for inline and expanded variants', () => {
    const visible = visibleMapSet({
      map,
      activePoints: phase.points,
      activeRoutes: phase.routes,
      callouts: scene.callouts ?? [],
    });
    const camera: Rect = { x: 200, y: 150, w: 500, h: 320 };
    const props = { map, visible, camera, callouts: scene.callouts ?? [], dateLabel: scene.dateLabel, lang: 'pt' as const };
    const inline = renderToStaticMarkup(createElement(TheatreMap, { ...props, variant: 'inline' }));
    const expanded = renderToStaticMarkup(
      createElement(TheatreMap, { ...props, variant: 'expanded', testId: 'theatre-map-expanded' }),
    );
    expect(tagViewBox(inline, 'theatre-map-content')).toBe(rectToViewBox(camera));
    expect(tagViewBox(expanded, 'theatre-map-content')).toBe(rectToViewBox(camera));
    expect(tagViewBox(inline, 'theatre-map-svg')).toBe('0 0 1000 640');
    expect(tagViewBox(expanded, 'theatre-map-svg')).toBe('0 0 1000 640');
  });

  it('defaults to the full world camera when no camera prop is passed', () => {
    const visible = visibleMapSet({ map, activePoints: phase.points, activeRoutes: phase.routes });
    const html = renderToStaticMarkup(createElement(TheatreMap, { map, visible }));
    expect(tagViewBox(html, 'theatre-map-content')).toBe(rectToViewBox(WORLD_RECT));
    expect(tagViewBox(html, 'theatre-map-svg')).toBe('0 0 1000 640');
  });
});

describe('theatre map root-space projection (SSR)', () => {
  it('projects root markers, labels, annotations, insets and callouts exactly while routes stay in camera space', () => {
    const projectionMap: TheatreMapDef = {
      id: 'projection',
      title: 'Projection',
      viewBox: '0 0 1000 640',
      shapes: [{ id: 'coast', d: 'M0 0L10 10', kind: 'costa' }],
      points: [
        { id: 'a', x: 250, y: 160, label: 'Alpha', kind: 'ponto' },
        { id: 'b', x: 400, y: 240, label: 'Bravo', kind: 'base' },
      ],
      routes: [{ id: 'r', from: 'a', to: 'b', kind: 'terra', phase: 0, via: [{ x: 300, y: 200 }] }],
      annotations: [{ x: 100, y: 80, text: 'MAR' }],
      inset: { x: 50, y: 200, w: 100, h: 80, label: 'Sul' },
    };
    const callouts: OperationCallout[] = [
      { pointId: 'a', kind: 'terreno', textPt: 'Terreno alvo', textEn: 'Target terrain', sourceRef: 'teste' },
    ];
    const camera: Rect = { x: 0, y: 0, w: 500, h: 320 };
    const visible = visibleMapSet({
      map: projectionMap,
      activePoints: ['a', 'b'],
      activeRoutes: ['r'],
      callouts,
    });
    const html = renderToStaticMarkup(
      createElement(TheatreMap, { map: projectionMap, visible, camera, callouts, lang: 'pt' }),
    );
    expect(tagViewBox(html, 'theatre-map-svg')).toBe('0 0 1000 640');
    expect(tagViewBox(html, 'theatre-map-content')).toBe('0 0 500 320');
    const routeTag = html.match(/<polyline[^>]*data-map-route="r"[^>]*>/)?.[0] ?? '';
    expect(routeTag).toContain('points="250,160 300,200 400,240"');
    const winA = pointWindow(html, 'a');
    expect(winA).toContain('cx="500"');
    expect(winA).toContain('cy="320"');
    expect(winA).toContain('theatre-point-label');
    expect(winA).toContain('>Alpha</text>');
    const winB = pointWindow(html, 'b');
    expect(winB).toContain('x="793"');
    expect(winB).toContain('y="473"');
    expect(winB).toContain('>Bravo</text>');
    expect(html).toContain('x="200" y="160"');
    expect(html).toContain('>MAR</text>');
    const insetStart = html.indexOf('<g class="theatre-inset">');
    const insetWindow = html.slice(insetStart);
    expect(insetStart).toBeGreaterThan(html.indexOf('</svg>'));
    expect(insetWindow).toContain('x="100" y="400" width="200" height="160"');
    expect(insetWindow).toContain('x="104.5" y="404.5" width="191" height="151"');
    expect(insetWindow).toContain('x="112" y="419"');
    expect(insetWindow).toContain('>SUL</text>');
    expect(html).toContain('data-callout-target="a"');
    const calloutWindow = html.slice(html.indexOf('data-callout-target="a"'));
    expect(calloutWindow).toContain('cx="500" cy="320"');
    const nested = html.indexOf('theatre-map-content');
    expect(html.indexOf('theatre-routes')).toBeGreaterThan(nested);
    expect(nested).toBeLessThan(html.indexOf('theatre-annotations'));
    expect(nested).toBeLessThan(html.indexOf('theatre-points'));
    expect(nested).toBeLessThan(html.indexOf('theatre-callout-layer'));
    expect(html.indexOf('theatre-routes')).toBeLessThan(html.indexOf('theatre-annotations'));
  });

  it('reserves the stamp obstacle only when a date stamp is rendered', () => {
    const projectionMap: TheatreMapDef = {
      id: 'projection',
      title: 'Projection',
      viewBox: '0 0 1000 640',
      shapes: [],
      points: [{ id: 'a', x: 500, y: 320, label: 'Alpha', kind: 'ponto' }],
      routes: [],
    };
    const visible = visibleMapSet({ map: projectionMap, activePoints: ['a'], activeRoutes: [] });
    const withoutStamp = renderToStaticMarkup(createElement(TheatreMap, { map: projectionMap, visible }));
    expect(withoutStamp).not.toContain('theatre-stamp');
    const withStamp = renderToStaticMarkup(
      createElement(TheatreMap, { map: projectionMap, visible, dateLabel: '12 de Março de 1961' }),
    );
    expect(withStamp).toContain('theatre-stamp');
  });
});

describe('theatre map default annotation golden counts (SSR)', () => {
  it('keeps every default active label and callout in all 28 rendered phases', () => {
    for (const profile of Object.values(THEATRE_PROFILES)) {
      const map = THEATRE_MAPS[profile.mapId];
      profile.phases.forEach((phase, index) => {
        const scene = profile.scenes[phase.sceneId];
        const callouts = calloutsFor(profile, scene, false, 'historico');
        const html = renderTheatre(theatreState(profile, [index], true));
        const expected = visibleMapSet({
          map,
          activePoints: phase.points,
          activeRoutes: phase.routes,
          callouts,
          contextPoints: phase.points,
          contextRoutes: phase.routes,
        });
        const where = `${profile.opId}/${phase.id}`;
        expect(expected.activePointIds.size, `${where} active points`).toBeGreaterThan(0);
        for (const id of expected.activePointIds) {
          expect(pointWindow(html, id), `${where} label for ${id}`).toContain('theatre-point-label');
        }
        for (const id of expected.contextPointIds) {
          expect(pointWindow(html, id), `${where} context ${id}`).not.toContain('theatre-point-label');
        }
        const renderedCallouts = (html.match(/data-callout-target="/g) ?? []).length;
        expect(renderedCallouts, `${where} callouts`).toBe(callouts.length);
      });
    }
  });
});

describe('theatre map onscreen filtering and pin/legend parity (SSR)', () => {
  const profile = THEATRE_PROFILES.op_norte;
  const map = THEATRE_MAPS[profile.mapId];
  const phaseIndex = profile.phases.findIndex((p) => p.id === 'viriato_colunas');
  const phase = profile.phases[phaseIndex];
  const callouts = calloutsFor(profile, profile.scenes[phase.sceneId], false, 'historico');

  function expectOnscreenOnly(camera: Rect, label: string): void {
    const visible = visibleMapSet({ map, activePoints: phase.points, activeRoutes: phase.routes, callouts });
    const html = renderToStaticMarkup(createElement(TheatreMap, { map, visible, camera, callouts, lang: 'pt' }));
    const projected = projectMapToRoot(map, camera);
    const projectedById = new Map(projected.points.map((p) => [p.id, p]));
    const onscreenIds = visible.points
      .filter((p) => {
        const pp = projectedById.get(p.id);
        return pp !== undefined && rectContainsPoint(WORLD_RECT, pp);
      })
      .map((p) => p.id);
    const offscreenActive = [...visible.activePointIds].filter((id) => !onscreenIds.includes(id));
    expect(offscreenActive.length, `${label} has offscreen active points`).toBeGreaterThan(0);
    const rendered = [...html.matchAll(/data-map-point="([^"]+)"/g)].map((m) => m[1]);
    expect(rendered, `${label} rendered points are exactly the onscreen set`).toEqual(onscreenIds);
    for (const id of offscreenActive) {
      expect(html, `${label} no phantom point ${id}`).not.toContain(`data-map-point="${id}"`);
      expect(pointWindow(html, id), `${label} no phantom badge for ${id}`).toBe('');
    }
    const expectedPins = map.points
      .map((p, i) => ({ id: p.id, num: i + 1, point: p }))
      .filter(
        ({ id, point }) =>
          visible.activePointIds.has(id) && rectContainsPoint(WORLD_RECT, projectPointToRoot(point, camera)),
      );
    expect(expectedPins.length, `${label} onscreen active pins`).toBeGreaterThan(0);
    expect(expectedPins.length).toBe(visible.activePointIds.size - offscreenActive.length);
    const pinCount = (html.match(/class="theatre-mobile-pin"/g) ?? []).length;
    expect(pinCount, `${label} rendered pins match the mobile legend selector`).toBe(expectedPins.length);
    for (const { id, num } of expectedPins) {
      const win = pointWindow(html, id);
      expect(win, `${label} symbol for ${id}`).toContain('theatre-point-symbol');
      expect(win, `${label} pin for ${id}`).toContain('theatre-mobile-pin');
      expect(win, `${label} full-map pin number for ${id}`).toContain(`theatre-mobile-pin-num">${num}<`);
    }
  }

  it('omits offscreen active points and phantom pins at 200% on viriato_colunas', () => {
    const visible = visibleMapSet({ map, activePoints: phase.points, activeRoutes: phase.routes, callouts });
    const focus = focusViewBox(map, visible, callouts);
    expectOnscreenOnly(zoomedViewBox(focus, 200), 'viriato_colunas@200%');
  });

  it('omits offscreen active points and phantom pins when panned at 100%', () => {
    const visible = visibleMapSet({ map, activePoints: phase.points, activeRoutes: phase.routes, callouts });
    const focus = focusViewBox(map, visible, callouts);
    expectOnscreenOnly(zoomedViewBox(focus, 100, undefined, { x: 160, y: -90 }), 'viriato_colunas@100% pan(160,-90)');
  });

  it('keeps labels, pins, callouts and legend parity at partial reveal in all 28 phases', () => {
    for (const p of Object.values(THEATRE_PROFILES)) {
      const m = THEATRE_MAPS[p.mapId];
      p.phases.forEach((ph, index) => {
        const sc = p.scenes[ph.sceneId];
        const sceneCallouts = calloutsFor(p, sc, false, 'historico');
        const total = Math.max(1, sceneBlocksFor(p, sc, false, 'historico').length);
        const ratio = Math.min(1, 1 / total);
        const activePoints = ph.points.slice(0, Math.max(1, Math.ceil(ph.points.length * ratio)));
        const activeRoutes = ph.routes.slice(0, Math.max(1, Math.ceil(ph.routes.length * ratio)));
        const html = renderTheatre(theatreState(p, [index]));
        const expected = visibleMapSet({
          map: m,
          activePoints,
          activeRoutes,
          callouts: sceneCallouts,
          contextPoints: ph.points,
          contextRoutes: ph.routes,
        });
        const frameVisible = visibleMapSet({
          map: m,
          activePoints: ph.points,
          activeRoutes: ph.routes,
          callouts: sceneCallouts,
        });
        const camera = focusViewBox(m, frameVisible, sceneCallouts);
        const projected = projectMapToRoot(m, camera);
        const projectedById = new Map(projected.points.map((pt) => [pt.id, pt]));
        const onscreen = (id: string): boolean => {
          const pp = projectedById.get(id);
          return pp !== undefined && rectContainsPoint(WORLD_RECT, pp);
        };
        const where = `${p.opId}/${ph.id} partial`;
        const rendered = [...html.matchAll(/data-map-point="([^"]+)"/g)].map((match) => match[1]);
        expect(rendered, `${where} rendered points`).toEqual(expected.points.filter((pt) => onscreen(pt.id)).map((pt) => pt.id));
        const expectedPins = m.points
          .map((pt, i) => ({ id: pt.id, num: i + 1 }))
          .filter(({ id }) => expected.activePointIds.has(id) && onscreen(id));
        const pinCount = (html.match(/class="theatre-mobile-pin"/g) ?? []).length;
        expect(pinCount, `${where} pin count`).toBe(expectedPins.length);
        const legendBadges = [...html.matchAll(/theatre-pin-badge">(\d+)</g)].map((match) => Number(match[1]));
        expect(legendBadges, `${where} mobile legend matches rendered pins`).toEqual(expectedPins.map((pin) => pin.num));
        for (const { id, num } of expectedPins) {
          const win = pointWindow(html, id);
          expect(win, `${where} pin number for ${id}`).toContain(`theatre-mobile-pin-num">${num}<`);
          expect(win, `${where} label for ${id}`).toContain('theatre-point-label');
        }
        const renderedCallouts = (html.match(/data-callout-target="/g) ?? []).length;
        expect(renderedCallouts, `${where} callouts`).toBe(sceneCallouts.length);
      });
    }
  });
});

describe('theatre map selection markers (SSR)', () => {
  it('renders selected rings without making the hidden SVG focusable', () => {
    const profile = THEATRE_PROFILES.op_norte;
    const map = THEATRE_MAPS[profile.mapId];
    const phase = profile.phases[0];
    const visible = visibleMapSet({
      map,
      activePoints: phase.points,
      activeRoutes: phase.routes,
    });
    const pointId = visible.points[0].id;
    const routeId = visible.routes[0].id;
    const html = renderToStaticMarkup(
      createElement(TheatreMap, {
        map,
        visible,
        selectedPointId: pointId,
        selectedRouteId: routeId,
      }),
    );
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('theatre-route-selection');
    expect(pointWindow(html, pointId)).toContain('is-selected');
    expect(pointWindow(html, pointId)).toContain('theatre-point-selection');
    expect(html).not.toMatch(/<svg[^>]*tabindex/i);
    expect(html).not.toMatch(/<g[^>]*tabindex/i);
    expect(html).not.toMatch(/<polyline[^>]*tabindex/i);
  });
});
