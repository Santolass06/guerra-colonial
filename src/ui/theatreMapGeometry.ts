import type {
  OperationCallout,
  TheatreMapAnnotation,
  TheatreMapCorner,
  TheatreMapDef,
  TheatreMapPoint,
  TheatreMapRoute,
} from '../sim/theatre';
import { clampTheatreZoom } from './theatreZoom';
import { hasText } from '../sim/types';

export type TheatreMapLang = 'pt' | 'en';

export function theatreCalloutTextInLang(callout: OperationCallout, lang: TheatreMapLang): string {
  return lang === 'en' && hasText(callout.textEn) ? callout.textEn : callout.textPt;
}

export type LabelAnchor = 'start' | 'middle' | 'end';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WeightedRect extends Rect {
  weight: number;
}

export const WORLD_RECT: Rect = { x: 0, y: 0, w: 1000, h: 640 };
export const WORLD_ASPECT = WORLD_RECT.w / WORLD_RECT.h;
export const SAFE: Rect = { x: 24, y: 24, w: 952, h: 592 };

export const FOCUS_PADDING = 48;
export const FOCUS_MIN_WIDTH = 320;

const CALLOUT_W = 288;
const CALLOUT_MAX_CHARS = 30;

export function cornerRect(corner: TheatreMapCorner, w: number, h: number): Rect {
  const x = corner === 'tl' || corner === 'bl' ? 26 : 974 - w;
  const y = corner === 'tl' || corner === 'tr' ? 26 : 614 - h;
  return { x, y, w, h };
}

export function overlapArea(a: Rect, b: Rect): number {
  const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return x * y;
}

export function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function routeMidpoint(
  route: TheatreMapRoute,
  points: Map<string, TheatreMapPoint>,
): { x: number; y: number } | null {
  const a = points.get(route.from);
  const b = points.get(route.to);
  if (!a || !b) return null;
  const pts = [a, ...(route.via ?? []), b];
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    lengths.push(len);
    total += len;
  }
  let remaining = total / 2;
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] === 0 ? 0 : Math.max(0, Math.min(1, remaining / lengths[i]));
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * t,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * t,
      };
    }
    remaining -= lengths[i];
  }
  return null;
}

export interface MapTargetHit {
  kind: 'point' | 'route';
  id: string;
  distance: number;
}

interface MapHitPoint {
  id: string;
  x: number;
  y: number;
}

interface MapHitRoute {
  id: string;
  points: readonly { x: number; y: number }[];
}

function distanceToSegment(x: number, y: number, a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lengthSquared));
  return Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy));
}

export const POINT_HIT_PRIORITY_BIAS_PX = 4;

export function mapTargetAtPosition(
  points: readonly MapHitPoint[],
  routes: readonly MapHitRoute[],
  x: number,
  y: number,
  maxDistance: number,
  pointPriorityBias: number = POINT_HIT_PRIORITY_BIAS_PX,
): MapTargetHit | null {
  let bestPoint: MapTargetHit | null = null;
  let bestRoute: MapTargetHit | null = null;
  for (const point of points) {
    const distance = Math.hypot(x - point.x, y - point.y);
    if (distance <= maxDistance && (bestPoint === null || distance < bestPoint.distance)) {
      bestPoint = { kind: 'point', id: point.id, distance };
    }
  }
  for (const route of routes) {
    const distances = route.points.length === 1
      ? [Math.hypot(x - route.points[0].x, y - route.points[0].y)]
      : route.points.slice(0, -1).map((a, index) => distanceToSegment(x, y, a, route.points[index + 1]));
    for (const distance of distances) {
      if (distance <= maxDistance && (bestRoute === null || distance < bestRoute.distance)) {
        bestRoute = { kind: 'route', id: route.id, distance };
      }
    }
  }
  if (bestPoint && bestRoute) {
    return bestPoint.distance <= bestRoute.distance + pointPriorityBias ? bestPoint : bestRoute;
  }
  return bestPoint ?? bestRoute;
}

export const labelFontSize = (p: TheatreMapPoint): number => {
  const pr = p.labelPriority ?? 2;
  return pr === 1 ? 25 : pr === 2 ? 23 : 21;
};

export function labelRectFor(p: TheatreMapPoint, dx: number, dy: number, anchor: LabelAnchor): Rect {
  const fontSize = labelFontSize(p);
  const w = Math.max(30, p.label.length * fontSize * 0.56);
  const h = fontSize * 1.15;
  const ax = p.x + dx;
  const ay = p.y + dy;
  if (anchor === 'end') return { x: ax - w, y: ay - fontSize, w, h };
  if (anchor === 'middle') return { x: ax - w / 2, y: ay - fontSize, w, h };
  return { x: ax, y: ay - fontSize, w, h };
}

export function labelRect(p: TheatreMapPoint): Rect {
  return labelRectFor(p, p.labelDx ?? 12, p.labelDy ?? 4, p.labelAnchor ?? 'start');
}

export function pointSymbolRect(p: TheatreMapPoint): Rect {
  const r = p.kind === 'objectivo' ? 9.5 : p.kind === 'desembarque' ? 8.5 : 7;
  return { x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 };
}

export interface PlacedCallout {
  callout: OperationCallout;
  index: number;
  rect: Rect;
  lines: string[];
  target: { x: number; y: number };
  edge: { x: number; y: number };
}

export interface LayoutCalloutsOptions {
  viewport?: Rect;
  targetBounds?: Rect;
  labelPlacements?: readonly LabelPlacement[];
}

export function annotationObstacleRect(a: TheatreMapAnnotation): WeightedRect {
  const size = a.kind === 'pais' ? 27 : a.size === 'md' ? 22 : a.size === 'sm' ? 17.5 : 20;
  const w = a.text.length * size * (a.kind === 'pais' ? 0.85 : 0.62);
  const h = size * 1.4;
  const anchor = a.anchor ?? 'middle';
  const x = anchor === 'start' ? a.x : anchor === 'end' ? a.x - w : a.x - w / 2;
  const weight = a.kind === 'pais' ? 0.9 : 1.4;
  if (!a.rotate) return { x, y: a.y - h, w, h, weight };
  const radians = (a.rotate * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const corners = [
    [x, a.y - h],
    [x + w, a.y - h],
    [x + w, a.y],
    [x, a.y],
  ].map(([px, py]) => {
    const dx = px - a.x;
    const dy = py - a.y;
    return { x: a.x + dx * cos - dy * sin, y: a.y + dx * sin + dy * cos };
  });
  const xs = corners.map((point) => point.x);
  const ys = corners.map((point) => point.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return {
    x: minX,
    y: minY,
    w: Math.max(...xs) - minX,
    h: Math.max(...ys) - minY,
    weight,
  };
}

export function layoutCallouts(
  map: TheatreMapDef,
  callouts: OperationCallout[],
  reserved: WeightedRect[],
  lang: TheatreMapLang,
  options: LayoutCalloutsOptions = {},
): PlacedCallout[] {
  const byId = new Map(map.points.map((p) => [p.id, p]));
  const labelObstacles: WeightedRect[] = options.labelPlacements
    ? options.labelPlacements.map((placement) => ({ ...placement.rect, weight: 1.3 }))
    : map.points.map((p) => ({
        ...labelRect(p),
        weight: (p.labelPriority ?? 2) === 1 ? 2.4 : (p.labelPriority ?? 2) === 2 ? 1.3 : 0.55,
      }));
  const annotationObstacles: WeightedRect[] = (map.annotations ?? []).map(annotationObstacleRect);
  const placedRects: WeightedRect[] = [];
  const out: PlacedCallout[] = [];
  const area = options.viewport ? cameraSafeArea(options.viewport) : SAFE;
  const targetBounds = options.targetBounds ?? (options.viewport ? area : undefined);
  callouts.forEach((callout, index) => {
    let target: { x: number; y: number } | null = null;
    if (callout.pointId) {
      const p = byId.get(callout.pointId);
      if (p) target = { x: p.x, y: p.y };
    } else if (callout.routeId) {
      const rt = map.routes.find((r) => r.id === callout.routeId);
      if (rt) target = routeMidpoint(rt, byId);
    }
    if (!target) return;
    if (targetBounds && !rectContainsPoint(targetBounds, target)) return;
    const text = theatreCalloutTextInLang(callout, lang);
    const lines = wrapText(text, CALLOUT_MAX_CHARS);
    const h = 44 + lines.length * 21 + 6;
    const candidates: Rect[] = [];
    const minX = area.x;
    const maxX = area.x + area.w - CALLOUT_W;
    const minY = area.y;
    const maxY = area.y + area.h - h;
    for (let y = minY; y <= maxY; y += 22) {
      for (let x = minX; x <= maxX; x += 20) {
        candidates.push({ x, y, w: CALLOUT_W, h });
      }
    }
    const blockers = [...reserved, ...labelObstacles, ...annotationObstacles, ...placedRects];
    const clearCandidates = candidates.filter(
      (rect) => !blockers.some((obstacle) => overlapArea(rect, obstacle) > 0),
    );
    const viableCandidates = clearCandidates.length > 0 ? clearCandidates : candidates;
    let best: Rect | null = null;
    let bestScore = Infinity;
    for (const rect of viableCandidates) {
      let score = 0;
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      const dist = Math.hypot(cx - target.x, cy - target.y);
      score += dist * 0.6;
      const padded = { x: rect.x - 24, y: rect.y - 24, w: rect.w + 48, h: rect.h + 48 };
      if (overlapArea(padded, { x: target.x - 1, y: target.y - 1, w: 2, h: 2 }) > 0) score += 50000;
      for (const ob of reserved) score += overlapArea(rect, ob) * ob.weight * 30;
      for (const ob of labelObstacles) score += overlapArea(rect, ob) * ob.weight * 30;
      for (const ob of annotationObstacles) score += overlapArea(rect, ob) * ob.weight * 30;
      for (const ob of placedRects) score += overlapArea(rect, ob) * ob.weight * 200;
      if (score < bestScore) {
        bestScore = score;
        best = rect;
      }
    }
    if (!best) return;
    placedRects.push({ ...best, weight: 1 });
    const cx = best.x + best.w / 2;
    const cy = best.y + best.h / 2;
    const dx = target.x - cx;
    const dy = target.y - cy;
    const tx = dx !== 0 ? best.w / 2 / Math.abs(dx) : Infinity;
    const ty = dy !== 0 ? best.h / 2 / Math.abs(dy) : Infinity;
    const t = Math.min(tx, ty, 1);
    const edge = { x: cx + dx * t, y: cy + dy * t };
    out.push({ callout, index, rect: best, lines, target, edge });
  });
  return out;
}

export interface VisibleMapRequest {
  map: TheatreMapDef;
  activePoints: readonly string[];
  activeRoutes: readonly string[];
  callouts?: readonly OperationCallout[];
  contextPoints?: readonly string[];
  contextRoutes?: readonly string[];
}

export interface VisibleMapSet {
  points: TheatreMapPoint[];
  routes: TheatreMapRoute[];
  activePointIds: ReadonlySet<string>;
  activeRouteIds: ReadonlySet<string>;
  contextPointIds: ReadonlySet<string>;
  contextRouteIds: ReadonlySet<string>;
  labelPointIds: ReadonlySet<string>;
}

export function visibleMapSet(request: VisibleMapRequest): VisibleMapSet {
  const { map } = request;
  const callouts = request.callouts ?? [];
  const routeById = new Map(map.routes.map((r) => [r.id, r]));
  const pointIdSet = new Set(map.points.map((p) => p.id));

  const activeRouteIds = new Set<string>();
  const addActiveRoute = (id: string | undefined): void => {
    if (id && routeById.has(id)) activeRouteIds.add(id);
  };
  for (const id of request.activeRoutes) addActiveRoute(id);
  for (const callout of callouts) addActiveRoute(callout.routeId);

  const activePointIds = new Set<string>();
  const addActivePoint = (id: string | undefined): void => {
    if (id && pointIdSet.has(id)) activePointIds.add(id);
  };
  for (const id of request.activePoints) addActivePoint(id);
  for (const callout of callouts) addActivePoint(callout.pointId);
  for (const id of activeRouteIds) {
    const rt = routeById.get(id);
    if (!rt) continue;
    addActivePoint(rt.from);
    addActivePoint(rt.to);
  }

  const contextRouteIds = new Set<string>();
  for (const id of request.contextRoutes ?? []) {
    if (routeById.has(id) && !activeRouteIds.has(id)) contextRouteIds.add(id);
  }
  const contextPointIds = new Set<string>();
  for (const id of request.contextPoints ?? []) {
    if (pointIdSet.has(id) && !activePointIds.has(id)) contextPointIds.add(id);
  }
  for (const id of contextRouteIds) {
    const rt = routeById.get(id);
    if (!rt) continue;
    for (const endpoint of [rt.from, rt.to]) {
      if (pointIdSet.has(endpoint) && !activePointIds.has(endpoint)) contextPointIds.add(endpoint);
    }
  }

  const points = map.points.filter((p) => activePointIds.has(p.id) || contextPointIds.has(p.id));
  const routes = map.routes.filter((r) => activeRouteIds.has(r.id) || contextRouteIds.has(r.id));
  const labelPointIds = new Set(activePointIds);

  return {
    points,
    routes,
    activePointIds,
    activeRouteIds,
    contextPointIds,
    contextRouteIds,
    labelPointIds,
  };
}

export interface LabelPlacement {
  pointId: string;
  dx: number;
  dy: number;
  anchor: LabelAnchor;
  rect: Rect;
}

export interface PlaceLabelsOptions {
  bounds?: Rect;
  pointBounds?: Rect;
  obstacles?: readonly Rect[];
  hardObstacles?: readonly Rect[];
}

const LABEL_CANDIDATES: readonly (readonly [number, number, LabelAnchor])[] = [
  [12, 4, 'start'],
  [12, -12, 'start'],
  [12, 20, 'start'],
  [-12, 4, 'end'],
  [-12, -12, 'end'],
  [-12, 20, 'end'],
  [0, -14, 'middle'],
  [0, 24, 'middle'],
  [0, 4, 'middle'],
  [20, -20, 'start'],
  [-20, -20, 'end'],
  [24, 12, 'start'],
  [-24, 12, 'end'],
  [24, 52, 'start'],
  [-24, 52, 'end'],
  [0, 52, 'middle'],
  [24, -40, 'start'],
  [-24, -40, 'end'],
  [0, -40, 'middle'],
  [48, 4, 'start'],
  [-48, 4, 'end'],
  [48, -12, 'start'],
  [-48, -12, 'end'],
  [0, 96, 'middle'],
  [0, -64, 'middle'],
];

export function placeLabels(
  points: readonly TheatreMapPoint[],
  options: PlaceLabelsOptions = {},
): LabelPlacement[] {
  const bounds = options.bounds ?? WORLD_RECT;
  const obstacles = options.obstacles ?? [];
  const hardObstacles = options.hardObstacles ?? [];
  const symbols = points.map(pointSymbolRect);
  const placed: Rect[] = [];
  const out: LabelPlacement[] = [];
  points.forEach((p, index) => {
    if (options.pointBounds && !rectContainsPoint(options.pointBounds, p)) return;
    const prefDx = p.labelDx ?? 12;
    const prefDy = p.labelDy ?? 4;
    const prefAnchor: LabelAnchor = p.labelAnchor ?? 'start';
    const candidates: [number, number, LabelAnchor][] = [[prefDx, prefDy, prefAnchor]];
    for (const c of LABEL_CANDIDATES) {
      if (c[0] === prefDx && c[1] === prefDy && c[2] === prefAnchor) continue;
      candidates.push([c[0], c[1], c[2]]);
    }
    const candidateRects = candidates.flatMap(([dx, dy, anchor]) => {
      const rect = labelRectFor(p, dx, dy, anchor);
      return rectContainsRect(bounds, rect) ? [{ dx, dy, anchor, rect }] : [];
    });
    const hasClearCandidate = candidateRects.some(
      ({ rect }) => !hardObstacles.some((obstacle) => overlapArea(rect, obstacle) > 0),
    );
    let best: LabelPlacement | null = null;
    let bestScore = Infinity;
    for (const { dx, dy, anchor, rect } of candidateRects) {
      if (hasClearCandidate && hardObstacles.some((obstacle) => overlapArea(rect, obstacle) > 0)) continue;
      let score = Math.abs(dx - prefDx) + Math.abs(dy - prefDy) + (anchor === prefAnchor ? 0 : 6);
      for (const other of placed) score += overlapArea(rect, other) * 40;
      for (let s = 0; s < symbols.length; s++) {
        if (s !== index) score += overlapArea(rect, symbols[s]) * 12;
      }
      for (const obstacle of obstacles) score += overlapArea(rect, obstacle) * 20;
      if (score < bestScore) {
        bestScore = score;
        best = { pointId: p.id, dx, dy, anchor, rect };
      }
    }
    if (best) {
      placed.push(best.rect);
      out.push(best);
    }
  });
  return out;
}

export const FURNITURE_SWITCH_PENALTY = 100;

export interface FurnitureLayoutRequest {
  preferredCartoucheCorner: TheatreMapCorner;
  preferredStampCorner: TheatreMapCorner;
  cartoucheWidth: number;
  cartoucheHeight: number;
  stampWidth: number;
  stampHeight: number;
  hasStamp: boolean;
  inset?: Rect;
  points: readonly TheatreMapPoint[];
  labeledPoints: readonly TheatreMapPoint[];
  annotations: readonly TheatreMapAnnotation[];
}

export interface FurnitureLayoutResult {
  cartoucheCorner: TheatreMapCorner;
  stampCorner: TheatreMapCorner;
  cartoucheRect: Rect;
  stampRect: Rect;
  furnitureRoot: WeightedRect[];
  reservedRoot: WeightedRect[];
  placements: LabelPlacement[];
  score: number;
}

const cornerChoices = (preferred: TheatreMapCorner): TheatreMapCorner[] =>
  ([preferred, 'tl', 'tr', 'bl', 'br'] as TheatreMapCorner[]).filter(
    (corner, index, all) => all.indexOf(corner) === index,
  );

export function layoutFurnitureAndLabels(request: FurnitureLayoutRequest): FurnitureLayoutResult {
  const {
    preferredCartoucheCorner,
    preferredStampCorner,
    cartoucheWidth,
    cartoucheHeight,
    stampWidth,
    stampHeight,
    hasStamp,
    inset,
    points,
    labeledPoints,
    annotations,
  } = request;
  const labeledIds = new Set(labeledPoints.map((point) => point.id));
  const labeledById = new Map(labeledPoints.map((point) => [point.id, point]));
  const insetObstacles: WeightedRect[] = inset ? [{ ...inset, weight: 1 }] : [];
  const annotationObstacles = annotations.map(annotationObstacleRect);
  const cartoucheCorners = cornerChoices(preferredCartoucheCorner);
  const stampCorners = hasStamp ? cornerChoices(preferredStampCorner) : [preferredStampCorner];
  let best: FurnitureLayoutResult | null = null;
  for (const cartoucheCorner of cartoucheCorners) {
    const cartoucheRect = cornerRect(cartoucheCorner, cartoucheWidth, cartoucheHeight);
    for (const stampCorner of stampCorners) {
      const stampRect = cornerRect(stampCorner, stampWidth, stampHeight);
      const furnitureRoot: WeightedRect[] = [{ ...cartoucheRect, weight: 1 }];
      if (hasStamp) {
        furnitureRoot.push({
          x: stampRect.x - 12,
          y: stampRect.y - 20,
          w: stampWidth + 24,
          h: stampHeight + 40,
          weight: 1,
        });
      }
      const reservedRoot = [...furnitureRoot, ...insetObstacles];
      const obstacles = [
        ...points.filter((point) => !labeledIds.has(point.id)).map(pointSymbolRect),
        ...reservedRoot,
      ];
      const placements = placeLabels(labeledPoints, {
        bounds: SAFE,
        pointBounds: WORLD_RECT,
        obstacles,
        hardObstacles: furnitureRoot,
      });
      let score =
        (cartoucheCorner === preferredCartoucheCorner ? 0 : FURNITURE_SWITCH_PENALTY) +
        (stampCorner === preferredStampCorner ? 0 : FURNITURE_SWITCH_PENALTY);
      for (const placement of placements) {
        const point = labeledById.get(placement.pointId);
        if (point) {
          score +=
            Math.abs(placement.dx - (point.labelDx ?? 12)) +
            Math.abs(placement.dy - (point.labelDy ?? 4)) +
            (placement.anchor === (point.labelAnchor ?? 'start') ? 0 : 6);
        }
        for (const furniture of furnitureRoot) score += overlapArea(placement.rect, furniture) * 30;
      }
      for (const point of points) {
        for (const furniture of furnitureRoot) score += overlapArea(pointSymbolRect(point), furniture) * 4;
      }
      for (const annotation of annotationObstacles) {
        for (const furniture of furnitureRoot) score += overlapArea(annotation, furniture) * annotation.weight * 10;
      }
      if (best === null || score < best.score) {
        best = {
          cartoucheCorner,
          stampCorner,
          cartoucheRect,
          stampRect,
          furnitureRoot,
          reservedRoot,
          placements,
          score,
        };
      }
    }
  }
  if (!best) throw new Error('furniture layout has no corner candidates');
  return best;
}

export interface FocusViewBoxOptions {
  padding?: number;
  minWidth?: number;
}

export function focusViewBox(
  map: TheatreMapDef,
  visible: VisibleMapSet,
  callouts: readonly OperationCallout[] = [],
  options: FocusViewBoxOptions = {},
): Rect {
  const padding = options.padding ?? FOCUS_PADDING;
  const minWidth = options.minWidth ?? FOCUS_MIN_WIDTH;
  const byId = new Map(map.points.map((p) => [p.id, p]));
  const xs: number[] = [];
  const ys: number[] = [];
  const push = (x: number, y: number): void => {
    xs.push(x);
    ys.push(y);
  };
  for (const p of visible.points) {
    if (visible.activePointIds.has(p.id)) push(p.x, p.y);
  }
  for (const rt of visible.routes) {
    if (!visible.activeRouteIds.has(rt.id)) continue;
    const a = byId.get(rt.from);
    const b = byId.get(rt.to);
    if (a) push(a.x, a.y);
    if (b) push(b.x, b.y);
    for (const v of rt.via ?? []) push(v.x, v.y);
  }
  for (const callout of callouts) {
    if (callout.pointId) {
      const p = byId.get(callout.pointId);
      if (p) push(p.x, p.y);
    } else if (callout.routeId) {
      const rt = map.routes.find((r) => r.id === callout.routeId);
      const mid = rt ? routeMidpoint(rt, byId) : null;
      if (mid) push(mid.x, mid.y);
    }
  }
  if (xs.length === 0) return { ...WORLD_RECT };
  const minX = Math.min(...xs) - padding;
  const maxX = Math.max(...xs) + padding;
  const minY = Math.min(...ys) - padding;
  const maxY = Math.max(...ys) + padding;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  let w = Math.max(maxX - minX, minWidth);
  let h = Math.max(maxY - minY, minWidth / WORLD_ASPECT);
  if (w / h > WORLD_ASPECT) h = w / WORLD_ASPECT;
  else w = h * WORLD_ASPECT;
  if (w >= WORLD_RECT.w || h >= WORLD_RECT.h) return { ...WORLD_RECT };
  const x = Math.min(Math.max(cx - w / 2, WORLD_RECT.x), WORLD_RECT.x + WORLD_RECT.w - w);
  const y = Math.min(Math.max(cy - h / 2, WORLD_RECT.y), WORLD_RECT.y + WORLD_RECT.h - h);
  return { x, y, w, h };
}

export function rectToViewBox(rect: Rect): string {
  return `${rect.x} ${rect.y} ${rect.w} ${rect.h}`;
}

export function intersectRect(a: Rect, b: Rect): Rect {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.w, b.x + b.w);
  const bottom = Math.min(a.y + a.h, b.y + b.h);
  return { x, y, w: Math.max(0, right - x), h: Math.max(0, bottom - y) };
}

export function rootRectToWorld(rect: Rect, camera: Rect): Rect {
  const sx = camera.w / WORLD_RECT.w;
  const sy = camera.h / WORLD_RECT.h;
  return {
    x: camera.x + (rect.x - WORLD_RECT.x) * sx,
    y: camera.y + (rect.y - WORLD_RECT.y) * sy,
    w: rect.w * sx,
    h: rect.h * sy,
  };
}

export function cameraSafeArea(camera: Rect): Rect {
  return intersectRect(camera, rootRectToWorld(SAFE, camera));
}

export function projectPointToRoot(point: { x: number; y: number }, camera: Rect): { x: number; y: number } {
  return {
    x: (point.x - camera.x) * (WORLD_RECT.w / camera.w) + WORLD_RECT.x,
    y: (point.y - camera.y) * (WORLD_RECT.h / camera.h) + WORLD_RECT.y,
  };
}

export function projectRectToRoot(rect: Rect, camera: Rect): Rect {
  const origin = projectPointToRoot({ x: rect.x, y: rect.y }, camera);
  return {
    x: origin.x,
    y: origin.y,
    w: rect.w * (WORLD_RECT.w / camera.w),
    h: rect.h * (WORLD_RECT.h / camera.h),
  };
}

export function projectMapToRoot(map: TheatreMapDef, camera: Rect): TheatreMapDef {
  return {
    ...map,
    points: map.points.map((point) => ({ ...point, ...projectPointToRoot(point, camera) })),
    routes: map.routes.map((route) => ({
      ...route,
      via: route.via?.map((via) => projectPointToRoot(via, camera)),
    })),
    annotations: map.annotations?.map((annotation) => ({
      ...annotation,
      ...projectPointToRoot(annotation, camera),
    })),
    inset: map.inset ? { ...map.inset, ...projectRectToRoot(map.inset, camera) } : undefined,
  };
}

function rectContainsRect(outer: Rect, inner: Rect): boolean {
  const eps = 1e-6;
  return (
    inner.x >= outer.x - eps &&
    inner.y >= outer.y - eps &&
    inner.x + inner.w <= outer.x + outer.w + eps &&
    inner.y + inner.h <= outer.y + outer.h + eps
  );
}

export function rectContainsPoint(outer: Rect, point: { x: number; y: number }): boolean {
  const eps = 1e-6;
  return (
    point.x >= outer.x - eps &&
    point.y >= outer.y - eps &&
    point.x <= outer.x + outer.w + eps &&
    point.y <= outer.y + outer.h + eps
  );
}

export function clampRectToWorld(rect: Rect): Rect {
  const w = Math.min(Math.max(rect.w, 0), WORLD_RECT.w);
  const h = Math.min(Math.max(rect.h, 0), WORLD_RECT.h);
  const x = Math.min(Math.max(rect.x, WORLD_RECT.x), WORLD_RECT.x + WORLD_RECT.w - w);
  const y = Math.min(Math.max(rect.y, WORLD_RECT.y), WORLD_RECT.y + WORLD_RECT.h - h);
  return { x, y, w, h };
}

export function panViewBox(view: Rect, dx: number, dy: number): Rect {
  return clampRectToWorld({ x: view.x + dx, y: view.y + dy, w: view.w, h: view.h });
}

export function zoomedViewBox(
  base: Rect,
  zoom: number,
  center: { x: number; y: number } = { x: base.x + base.w / 2, y: base.y + base.h / 2 },
  pan: { x: number; y: number } = { x: 0, y: 0 },
): Rect {
  const scale = 100 / clampTheatreZoom(zoom);
  const w = Math.min(base.w * scale, WORLD_RECT.w);
  const h = Math.min(base.h * scale, WORLD_RECT.h);
  const cx = center.x + pan.x;
  const cy = center.y + pan.y;
  return clampRectToWorld({ x: cx - w / 2, y: cy - h / 2, w, h });
}
