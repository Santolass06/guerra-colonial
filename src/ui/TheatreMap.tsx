import { useId } from 'react';
import type {
  OperationCallout,
  TheatreMapAnnotation,
  TheatreMapCorner,
  TheatreMapDef,
  TheatreMapPoint,
  TheatreMapRoute,
} from '../sim/theatre';
import {
  WORLD_RECT,
  layoutCallouts,
  layoutFurnitureAndLabels,
  projectMapToRoot,
  rectContainsPoint,
  rectToViewBox,
  type Rect,
  type TheatreMapLang,
  type VisibleMapSet,
} from './theatreMapGeometry';
import { theatreMapInLang } from '../content/era1961/enTheatre';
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
    schematicNote: 'Esquema · sem escala',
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
    schematicNote: 'Schematic · not to scale',
  },
} as const;

export type { TheatreMapLang } from './theatreMapGeometry';

interface TheatreMapProps {
  map: TheatreMapDef;
  visible: VisibleMapSet;
  camera?: Rect;
  callouts?: OperationCallout[];
  dateLabel?: string;
  lang?: TheatreMapLang;
  variant?: 'inline' | 'expanded';
  testId?: string;
  selectedPointId?: string;
  selectedRouteId?: string;
}

const CARTOUCHE_W = 320;
const CARTOUCHE_H = 188;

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
  map: rawMap,
  visible,
  camera: cameraProp,
  callouts = [],
  dateLabel,
  lang = 'pt',
  variant = 'inline',
  testId,
  selectedPointId,
  selectedRouteId,
}: TheatreMapProps) {
  const copy = THEATRE_MAP_COPY[lang];
  const { map } = theatreMapInLang(rawMap, lang);
  const camera = cameraProp ?? WORLD_RECT;
  const projected = projectMapToRoot(map, camera);
  const inset = map.inset && projected.inset
    ? { ...projected.inset, label: map.inset.label, wide: map.inset.w > 900 }
    : null;
  const byId = new Map(map.points.map((p) => [p.id, p]));
  const projectedById = new Map(projected.points.map((p) => [p.id, p]));
  const pointOrder = new Map(map.points.map((p, i) => [p.id, i]));
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const markerId = `theatre-arrow-${uid}`;
  const hatchId = `theatre-hatch-${uid}`;
  const stippleId = `theatre-stipple-${uid}`;

  const visibleProjected = visible.points.flatMap((p) => {
    const pp = projectedById.get(p.id);
    return pp ? [pp] : [];
  });
  const onscreenProjected = visibleProjected.filter((pt) => rectContainsPoint(WORLD_RECT, pt));
  const labeledProjected = onscreenProjected.filter((p) => visible.labelPointIds.has(p.id));

  const preferredCartoucheCorner: TheatreMapCorner = map.layout?.cartouche ?? 'tl';
  const preferredStampCorner: TheatreMapCorner = map.layout?.stamp ?? (preferredCartoucheCorner === 'tr' ? 'tl' : 'br');
  const rawStamp = (dateLabel ?? '').trim().toUpperCase();
  const stampSplit = rawStamp.length > 22 ? rawStamp.split(/\s+[—–-]\s+/) : [rawStamp];
  const stampLines = stampSplit.length === 2 ? stampSplit : [rawStamp];
  const stampLongest = Math.max(...stampLines.map((l) => l.length));
  const stampW = Math.min(290, Math.max(148, stampLongest * 8.2 + 40));
  const stampH = stampLines.length > 1 ? 56 : 38;
  const {
    cartoucheCorner,
    stampCorner,
    cartoucheRect,
    stampRect,
    reservedRoot,
    placements: placementsList,
  } = layoutFurnitureAndLabels({
    preferredCartoucheCorner,
    preferredStampCorner,
    cartoucheWidth: CARTOUCHE_W,
    cartoucheHeight: CARTOUCHE_H,
    stampWidth: stampW,
    stampHeight: stampH,
    hasStamp: Boolean(rawStamp),
    inset: inset ?? undefined,
    points: onscreenProjected,
    labeledPoints: labeledProjected,
    annotations: projected.annotations ?? [],
  });
  const stampX = stampRect.x;
  const stampY = stampRect.y;
  const stampCx = stampX + stampW / 2;
  const stampCy = stampY + stampH / 2;
  const placements = new Map(placementsList.map((placement) => [placement.pointId, placement]));

  const placedCallouts = layoutCallouts(projected, callouts, reservedRoot, lang, {
    targetBounds: WORLD_RECT,
    labelPlacements: placementsList,
  });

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

        <svg className="theatre-map-content" x="0" y="0" width="1000" height="640" viewBox={rectToViewBox(camera)}>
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

          <g className="theatre-routes">
            {visible.routes.map((rt) => {
              const a = byId.get(rt.from);
              const b = byId.get(rt.to);
              if (!a || !b) return null;
              const active = visible.activeRouteIds.has(rt.id);
              const context = visible.contextRouteIds.has(rt.id);
              const selected = selectedRouteId === rt.id;
              const pts = [`${a.x},${a.y}`, ...(rt.via ?? []).map((v) => `${v.x},${v.y}`), `${b.x},${b.y}`].join(' ');
              return (
                <g key={rt.id}>
                  {selected && <polyline points={pts} className="theatre-route-selection" pointerEvents="none" />}
                  <polyline
                    points={pts}
                    data-map-route={rt.id}
                    className={`theatre-route theatre-route-${rt.kind}${active ? ' is-active' : ''}${context ? ' is-context' : ''}${selected ? ' is-selected' : ''}`}
                    markerEnd={active ? `url(#${markerId})` : undefined}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {inset && (
          <g className="theatre-inset">
            {!inset.wide && (
              <rect x={inset.x} y={inset.y} width={inset.w} height={inset.h} className="theatre-inset-bg" />
            )}
            <rect
              x={inset.x + 4.5}
              y={inset.y + 4.5}
              width={inset.w - 9}
              height={inset.h - 9}
              className="theatre-inset-frame"
            />
            <text
              x={inset.x + 12}
              y={inset.wide ? inset.y + inset.h - 12 : inset.y + 19}
              className="theatre-inset-label"
            >
              {inset.label.toUpperCase()}
            </text>
          </g>
        )}

        <g className="theatre-annotations">
          {(projected.annotations ?? []).map((a, i) => (
            <Annotation key={i} a={a} />
          ))}
        </g>

        <g className="theatre-points">
          {onscreenProjected.map((pt) => {
            const active = visible.activePointIds.has(pt.id);
            const context = visible.contextPointIds.has(pt.id);
            const selected = selectedPointId === pt.id;
            const placement = placements.get(pt.id);
            const pinNumber = (pointOrder.get(pt.id) ?? 0) + 1;
            return (
              <g
                key={pt.id}
                className={`theatre-point theatre-point-${pt.kind}${active ? ' is-active' : ''}${context ? ' is-context' : ''}${selected ? ' is-selected' : ''}`}
                data-map-point={pt.id}
                data-map-x={pt.x}
                data-map-y={pt.y}
              >
                {selected && <circle cx={pt.x} cy={pt.y} r={14} className="theatre-point-selection" pointerEvents="none" />}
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
                      {pinNumber}
                    </text>
                  </g>
                )}
                {placement && (
                  <text
                    x={pt.x + placement.dx}
                    y={pt.y + placement.dy}
                    textAnchor={placement.anchor}
                    className={`theatre-point-label priority-${pt.labelPriority ?? 2}${active ? ' is-active' : ''}`}
                  >
                    {pt.label}
                  </text>
                )}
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
            {map.cartouche?.note ?? copy.schematicNote}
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
