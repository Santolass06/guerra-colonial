import { useId } from 'react';
import type {
  OperationCallout,
  TheatreMapAnnotation,
  TheatreMapCorner,
  TheatreMapDef,
  TheatreMapPoint,
  TheatreMapRoute,
} from '../sim/theatre';
import './theatreMap.css';

export const THEATRE_MAP_COPY = {
  pt: {
    situationLabel: 'O que se passa neste mapa',
    calloutsHeading: 'Chamadas nesta cena',
    sourcePrefix: 'Fonte',
    kind: {
      terreno: 'Terreno',
      efectivo: 'Efectivo',
      baixas: 'Baixas',
      data: 'Data',
      fonte: 'Fonte',
    },
    keyTitle: 'Convenções',
    keyBase: 'Base',
    keyObjectivo: 'Objectivo',
    keyDesembarque: 'Desembarque',
    keyPonto: 'Ponto',
    keyTerra: 'Terra',
    keyRio: 'Rio',
    keyMar: 'Mar',
    keyAr: 'Ar',
    activePoints: 'Pontos activos no mapa',
  },
  en: {
    situationLabel: 'What is happening on this map',
    calloutsHeading: 'Map notes for this scene',
    sourcePrefix: 'Source',
    kind: {
      terreno: 'Terrain',
      efectivo: 'Strength',
      baixas: 'Casualties',
      data: 'Date',
      fonte: 'Source',
    },
    keyTitle: 'Key',
    keyBase: 'Base',
    keyObjectivo: 'Objective',
    keyDesembarque: 'Landing',
    keyPonto: 'Point',
    keyTerra: 'Land',
    keyRio: 'River',
    keyMar: 'Sea',
    keyAr: 'Air',
    activePoints: 'Active points on the map',
  },
} as const;

export type TheatreMapLang = 'pt' | 'en';

interface TheatreMapProps {
  map: TheatreMapDef;
  highlightPoints: string[];
  highlightRoutes: string[];
  callouts?: OperationCallout[];
  dateLabel?: string;
  lang?: TheatreMapLang;
  variant?: 'inline' | 'expanded';
  testId?: string;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface WeightedRect extends Rect {
  weight: number;
}

const SAFE: Rect = { x: 24, y: 24, w: 952, h: 592 };
const CARTOUCHE_W = 320;
const CARTOUCHE_H = 188;
const CALLOUT_W = 288;
const CALLOUT_MAX_CHARS = 30;

function cornerRect(corner: TheatreMapCorner, w: number, h: number): Rect {
  const x = corner === 'tl' || corner === 'bl' ? 26 : 974 - w;
  const y = corner === 'tl' || corner === 'tr' ? 26 : 614 - h;
  return { x, y, w, h };
}

function overlapArea(a: Rect, b: Rect): number {
  const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return x * y;
}

function wrapText(text: string, maxChars: number): string[] {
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

function routeMidpoint(route: TheatreMapRoute, points: Map<string, TheatreMapPoint>): { x: number; y: number } | null {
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

const labelFontSize = (p: TheatreMapPoint): number => {
  const pr = p.labelPriority ?? 2;
  return pr === 1 ? 25 : pr === 2 ? 23 : 21;
};

function labelRect(p: TheatreMapPoint): Rect {
  const fontSize = labelFontSize(p);
  const w = Math.max(30, p.label.length * fontSize * 0.56);
  const h = fontSize * 1.15;
  const ax = p.x + (p.labelDx ?? 12);
  const ay = p.y + (p.labelDy ?? 4);
  if ((p.labelAnchor ?? 'start') === 'end') return { x: ax - w, y: ay - fontSize, w, h };
  if (p.labelAnchor === 'middle') return { x: ax - w / 2, y: ay - fontSize, w, h };
  return { x: ax, y: ay - fontSize, w, h };
}

function layoutCallouts(
  map: TheatreMapDef,
  callouts: OperationCallout[],
  reserved: WeightedRect[],
  lang: TheatreMapLang,
): { callout: OperationCallout; index: number; rect: Rect; lines: string[]; target: { x: number; y: number }; edge: { x: number; y: number } }[] {
  const byId = new Map(map.points.map((p) => [p.id, p]));
  const labelObstacles: WeightedRect[] = map.points.map((p) => ({
    ...labelRect(p),
    weight: (p.labelPriority ?? 2) === 1 ? 2.4 : (p.labelPriority ?? 2) === 2 ? 1.3 : 0.55,
  }));
  const annotationObstacles: WeightedRect[] = (map.annotations ?? []).map((a) => {
    const size = a.kind === 'pais' ? 27 : a.size === 'md' ? 22 : a.size === 'sm' ? 17.5 : 20;
    const w = a.text.length * size * (a.kind === 'pais' ? 0.75 : 0.48);
    const h = size * 1.2;
    if (a.rotate) {
      return { x: a.x - h / 2, y: a.y - w / 2, w: h * 1.2, h: w, weight: 0.6 };
    }
    const anchor = a.anchor ?? 'middle';
    const x = anchor === 'start' ? a.x : anchor === 'end' ? a.x - w : a.x - w / 2;
    return { x, y: a.y - size, w, h, weight: a.kind === 'pais' ? 0.9 : 1.4 };
  });
  const placedRects: WeightedRect[] = [];
  const out: { callout: OperationCallout; index: number; rect: Rect; lines: string[]; target: { x: number; y: number }; edge: { x: number; y: number } }[] = [];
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
    const text = lang === 'en' ? callout.textEn : callout.textPt;
    const lines = wrapText(text, CALLOUT_MAX_CHARS);
    const h = 44 + lines.length * 21 + 6;
    const candidates: Rect[] = [];
    const maxX = SAFE.x + SAFE.w - CALLOUT_W;
    const maxY = SAFE.y + SAFE.h - h;
    for (let y = SAFE.y; y <= maxY; y += 22) {
      for (let x = SAFE.x; x <= maxX; x += 20) {
        candidates.push({ x, y, w: CALLOUT_W, h });
      }
    }
    let best: Rect | null = null;
    let bestScore = Infinity;
    for (const rect of candidates) {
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

function PtSymbol({ pt, active }: { pt: TheatreMapPoint; active: boolean }) {
  const cls = `theatre-point-symbol symbol-${pt.kind}`;
  if (pt.kind === 'base') {
    return (
      <>
        <rect x={pt.x - 7} y={pt.y - 7} width={14} height={14} className={cls} />
        <rect x={pt.x - 3} y={pt.y - 3} width={6} height={6} className="theatre-point-core" />
      </>
    );
  }
  if (pt.kind === 'objectivo') {
    return (
      <>
        <polygon points={`${pt.x},${pt.y - 9.5} ${pt.x + 9.5},${pt.y} ${pt.x},${pt.y + 9.5} ${pt.x - 9.5},${pt.y}`} className={cls} />
        <circle cx={pt.x} cy={pt.y} r={active ? 3.4 : 2.8} className="theatre-point-core" />
      </>
    );
  }
  if (pt.kind === 'desembarque') {
    return (
      <>
        <polygon points={`${pt.x - 8.5},${pt.y + 6.5} ${pt.x + 8.5},${pt.y + 6.5} ${pt.x},${pt.y - 8.5}`} className={cls} />
        <circle cx={pt.x} cy={pt.y + 1} r={2.4} className="theatre-point-core" />
      </>
    );
  }
  return (
    <>
      <circle cx={pt.x} cy={pt.y} r={7} className={cls} />
      <circle cx={pt.x} cy={pt.y} r={2.8} className="theatre-point-core" />
    </>
  );
}

function KeyPointSymbol({ kind, x, y }: { kind: TheatreMapPoint['kind']; x: number; y: number }) {
  if (kind === 'base') return <rect x={x - 5} y={y - 5} width={10} height={10} className="theatre-key-symbol" />;
  if (kind === 'objectivo') return <polygon points={`${x},${y - 6.5} ${x + 6.5},${y} ${x},${y + 6.5} ${x - 6.5},${y}`} className="theatre-key-symbol" />;
  if (kind === 'desembarque') return <polygon points={`${x - 6},${y + 4.5} ${x + 6},${y + 4.5} ${x},${y - 6}`} className="theatre-key-symbol" />;
  return <circle cx={x} cy={y} r={5} className="theatre-key-symbol" />;
}

function Annotation({ a }: { a: TheatreMapAnnotation }) {
  const cls = `theatre-annotation theatre-annotation-${a.kind ?? 'regiao'} ${a.size === 'md' ? 'is-md' : 'is-sm'}`;
  return (
    <text
      x={a.x}
      y={a.y}
      className={cls}
      textAnchor={a.anchor ?? 'middle'}
      transform={a.rotate ? `rotate(${a.rotate} ${a.x} ${a.y})` : undefined}
    >
      {a.text}
    </text>
  );
}

export function TheatreMap({
  map,
  highlightPoints,
  highlightRoutes,
  callouts = [],
  dateLabel,
  lang = 'pt',
  variant = 'inline',
  testId,
}: TheatreMapProps) {
  const copy = THEATRE_MAP_COPY[lang];
  const activePoints = new Set(highlightPoints);
  const activeRoutes = new Set(highlightRoutes);
  const byId = new Map(map.points.map((p) => [p.id, p]));
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const markerId = `theatre-arrow-${uid}`;
  const hatchId = `theatre-hatch-${uid}`;
  const stippleId = `theatre-stipple-${uid}`;

  const cartoucheCorner: TheatreMapCorner = map.layout?.cartouche ?? 'tl';
  const stampCorner: TheatreMapCorner = map.layout?.stamp ?? (cartoucheCorner === 'tr' ? 'tl' : 'br');
  const cartoucheRect = cornerRect(cartoucheCorner, CARTOUCHE_W, CARTOUCHE_H);

  const rawStamp = (dateLabel ?? '').trim().toUpperCase();
  const stampSplit = rawStamp.length > 22 ? rawStamp.split(/\s+[—–-]\s+/) : [rawStamp];
  const stampLines = stampSplit.length === 2 ? stampSplit : [rawStamp];
  const stampLongest = Math.max(...stampLines.map((l) => l.length));
  const stampW = Math.min(290, Math.max(148, stampLongest * 8.2 + 40));
  const stampH = stampLines.length > 1 ? 56 : 38;
  const baseStamp = cornerRect(stampCorner, stampW, stampH);
  const stampX = baseStamp.x;
  const stampY = baseStamp.y;
  const stampCx = stampX + stampW / 2;
  const stampCy = stampY + stampH / 2;

  const reserved: WeightedRect[] = [
    { ...cartoucheRect, weight: 1 },
    { x: stampX - 12, y: stampY - 20, w: stampW + 24, h: stampH + 40, weight: 1 },
  ];
  if (map.inset) reserved.push({ x: map.inset.x, y: map.inset.y, w: map.inset.w, h: map.inset.h, weight: 1 });

  const placedCallouts = layoutCallouts(map, callouts, reserved, lang);

  const coastShapes = map.shapes.filter((sh) => sh.kind === 'costa');
  const order: Record<string, number> = {
    terra: 0,
    lago: 1,
    mangal: 2,
    planalto: 3,
    relevo: 4,
    estrada: 5,
    rio: 6,
    fronteira: 7,
    costa: 8,
  };
  const sortedShapes = map.shapes
    .map((sh, i) => ({ sh, i }))
    .sort((a, b) => (order[a.sh.kind] ?? 9) - (order[b.sh.kind] ?? 9) || a.i - b.i);

  return (
    <figure
      className={`theatre-map ${variant === 'expanded' ? 'theatre-map-expanded' : 'theatre-map-inline'}`}
      data-testid={testId ?? 'theatre-map'}
      aria-hidden="true"
    >
      <svg viewBox={map.viewBox} className="theatre-map-svg" focusable="false">
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" className="theatre-arrow-head" />
          </marker>
          <pattern id={hatchId} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="9" className="theatre-hatch-line" />
          </pattern>
          <pattern id={stippleId} width="11" height="11" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="3" r="1.1" className="theatre-stipple-dot" />
            <circle cx="8" cy="8" r="1.1" className="theatre-stipple-dot" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="1000" height="640" className="theatre-sea" />

        <g className="theatre-coast-halos">
          {coastShapes.map((sh, i) => (
            <g key={i}>
              <path d={sh.d} className="theatre-coast-halo halo-outer" />
              <path d={sh.d} className="theatre-coast-halo halo-outer-gap" />
              <path d={sh.d} className="theatre-coast-halo halo-mid" />
              <path d={sh.d} className="theatre-coast-halo halo-mid-gap" />
              <path d={sh.d} className="theatre-coast-halo halo-inner" />
              <path d={sh.d} className="theatre-coast-halo halo-inner-gap" />
            </g>
          ))}
        </g>

        <g className="theatre-shapes">
          {sortedShapes.map(({ sh, i }) => {
            const fill =
              sh.kind === 'planalto' ? `url(#${hatchId})` : sh.kind === 'mangal' ? `url(#${stippleId})` : undefined;
            return (
              <path
                key={i}
                d={sh.d}
                className={`theatre-shape theatre-shape-${sh.kind}`}
                style={fill ? { fill } : undefined}
              />
            );
          })}
        </g>

        <g className="theatre-annotations">
          {(map.annotations ?? []).map((a, i) => (
            <Annotation key={i} a={a} />
          ))}
        </g>

        {map.inset && (
          <g className="theatre-inset">
            {map.inset.w <= 900 && (
              <rect x={map.inset.x} y={map.inset.y} width={map.inset.w} height={map.inset.h} className="theatre-inset-bg" />
            )}
            <rect
              x={map.inset.x + 4.5}
              y={map.inset.y + 4.5}
              width={map.inset.w - 9}
              height={map.inset.h - 9}
              className="theatre-inset-frame"
            />
            <text
              x={map.inset.x + 12}
              y={map.inset.w > 900 ? map.inset.y + map.inset.h - 12 : map.inset.y + 19}
              className="theatre-inset-label"
            >
              {map.inset.label.toUpperCase()}
            </text>
          </g>
        )}

        <g className="theatre-routes">
          {map.routes.map((rt) => {
            const a = byId.get(rt.from);
            const b = byId.get(rt.to);
            if (!a || !b) return null;
            const active = activeRoutes.has(rt.id);
            const pts = [`${a.x},${a.y}`, ...(rt.via ?? []).map((v) => `${v.x},${v.y}`), `${b.x},${b.y}`].join(' ');
            return (
              <polyline
                key={rt.id}
                points={pts}
                data-map-route={rt.id}
                className={`theatre-route theatre-route-${rt.kind} ${active ? 'is-active' : ''}`}
                markerEnd={active ? `url(#${markerId})` : undefined}
              />
            );
          })}
        </g>

        <g className="theatre-points">
          {map.points.map((pt, idx) => {
            const active = activePoints.has(pt.id);
            return (
              <g
                key={pt.id}
                className={`theatre-point theatre-point-${pt.kind} ${active ? 'is-active' : ''}`}
                data-map-point={pt.id}
              >
                {active && <circle cx={pt.x} cy={pt.y} r={17} className="theatre-point-halo" />}
                <PtSymbol pt={pt} active={active} />
                {active && (
                  <g className="theatre-mobile-pin">
                    <circle cx={Math.max(42, Math.min(958, pt.x - 28))} cy={Math.max(42, Math.min(598, pt.y - 28))} r={25} className="theatre-mobile-pin-bg" />
                    <text
                      x={Math.max(42, Math.min(958, pt.x - 28))}
                      y={Math.max(42, Math.min(598, pt.y - 28)) + 10}
                      textAnchor="middle"
                      className="theatre-mobile-pin-num"
                    >
                      {idx + 1}
                    </text>
                  </g>
                )}
                <text
                  x={pt.x + (pt.labelDx ?? 13)}
                  y={pt.y + (pt.labelDy ?? 4)}
                  textAnchor={pt.labelAnchor ?? 'start'}
                  className={`theatre-point-label priority-${pt.labelPriority ?? 2} ${active ? 'is-active' : ''}`}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </g>

        <g className="theatre-callout-layer">
          {placedCallouts.map((pc) => {
            const r = pc.rect;
            return (
              <g
                key={`${pc.index}-${pc.callout.pointId ?? pc.callout.routeId}`}
                className={`theatre-callout callout-${pc.callout.kind}`}
                data-callout-kind={pc.callout.kind}
                data-callout-target={pc.callout.pointId ?? pc.callout.routeId}
              >
                <line x1={pc.edge.x} y1={pc.edge.y} x2={pc.target.x} y2={pc.target.y} className="theatre-callout-leader" />
                <circle cx={pc.target.x} cy={pc.target.y} r={5.5} className="theatre-callout-anchor" />
                <rect x={r.x} y={r.y} width={r.w} height={r.h} className="theatre-callout-bg" />
                <rect x={r.x + 3.5} y={r.y + 3.5} width={r.w - 7} height={r.h - 7} className="theatre-callout-frame" />
                <circle cx={r.x + 21} cy={r.y + 20} r={11} className="theatre-callout-badge" />
                <text x={r.x + 21} y={r.y + 24.5} textAnchor="middle" className="theatre-callout-num">
                  {pc.index + 1}
                </text>
                <text x={r.x + 38} y={r.y + 24} className="theatre-callout-kind-label">
                  {copy.kind[pc.callout.kind].toUpperCase()}
                </text>
                {pc.lines.map((line, i) => (
                  <text key={i} x={r.x + 12} y={r.y + 48 + i * 21} className="theatre-callout-text">
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </g>

        <g className={`theatre-cartouche corner-${cartoucheCorner}`}>
          <rect x={cartoucheRect.x} y={cartoucheRect.y} width={CARTOUCHE_W} height={CARTOUCHE_H} className="theatre-cartouche-bg" />
          <rect x={cartoucheRect.x + 4.5} y={cartoucheRect.y + 4.5} width={CARTOUCHE_W - 9} height={CARTOUCHE_H - 9} className="theatre-cartouche-frame" />
          <text x={cartoucheRect.x + 13} y={cartoucheRect.y + 30} className="theatre-cartouche-title">
            {map.cartouche?.title ?? map.title}
          </text>
          {map.cartouche?.subtitle && (
            <text x={cartoucheRect.x + 13} y={cartoucheRect.y + 48} className="theatre-cartouche-sub">
              {map.cartouche.subtitle}
            </text>
          )}
          <text x={cartoucheRect.x + 13} y={cartoucheRect.y + 66} className="theatre-cartouche-note">
            {map.cartouche?.note ?? 'Esquema · sem escala'}
          </text>
          <line x1={cartoucheRect.x + 13} y1={cartoucheRect.y + 76} x2={cartoucheRect.x + CARTOUCHE_W - 13} y2={cartoucheRect.y + 76} className="theatre-cartouche-rule" />
          <text x={cartoucheRect.x + 13} y={cartoucheRect.y + 95} className="theatre-cartouche-key-title">
            {copy.keyTitle.toUpperCase()}
          </text>
          <g className="theatre-key">
            {([
              ['base', 'keyBase'],
              ['objectivo', 'keyObjectivo'],
              ['desembarque', 'keyDesembarque'],
              ['ponto', 'keyPonto'],
            ] as [TheatreMapPoint['kind'], keyof typeof copy][])
              .map(([kind, labelKey], i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = cartoucheRect.x + 14 + col * 150;
                const y = cartoucheRect.y + 113 + row * 21;
                return (
                  <g key={kind}>
                    <KeyPointSymbol kind={kind} x={x + 7} y={y} />
                    <text x={x + 22} y={y + 5} className="theatre-key-label">
                      {copy[labelKey] as string}
                    </text>
                  </g>
                );
              })}
            {([
              ['terra', 'keyTerra'],
              ['rio', 'keyRio'],
              ['mar', 'keyMar'],
              ['ar', 'keyAr'],
            ] as [TheatreMapRoute['kind'], keyof typeof copy][])
              .map(([kind, labelKey], i) => {
                const col = i % 2;
                const row = Math.floor(i / 2);
                const x = cartoucheRect.x + 14 + col * 150;
                const y = cartoucheRect.y + 155 + row * 21;
                return (
                  <g key={kind}>
                    <line x1={x} y1={y} x2={x + 26} y2={y} className={`theatre-key-route key-route-${kind}`} />
                    <text x={x + 32} y={y + 5} className="theatre-key-label">
                      {copy[labelKey] as string}
                    </text>
                  </g>
                );
              })}
          </g>
        </g>

        {rawStamp && (
          <g className={`theatre-stamp corner-${stampCorner}`} transform={`rotate(-6 ${stampCx} ${stampCy})`}>
            <rect x={stampX} y={stampY} width={stampW} height={stampH} rx={2} className="theatre-stamp-bg" />
            <rect x={stampX + 3} y={stampY + 3} width={stampW - 6} height={stampH - 6} rx={1} className="theatre-stamp-frame" />
            {stampLines.map((line, i) => (
              <text
                key={i}
                x={stampCx}
                y={stampLines.length > 1 ? stampY + 24 + i * 19 : stampY + stampH / 2 + 5.5}
                textAnchor="middle"
                className="theatre-stamp-text"
              >
                {line}
              </text>
            ))}
          </g>
        )}

        <g className="theatre-frame" pointerEvents="none">
          <rect x="9" y="9" width="982" height="622" className="theatre-frame-outer" />
          <rect x="15" y="15" width="970" height="610" className="theatre-frame-inner" />
        </g>
      </svg>
      <figcaption>{map.title}</figcaption>
    </figure>
  );
}
