import { useId } from 'react';
import type { TheatreMapDef } from '../sim/theatre';

interface TheatreMapProps {
  map: TheatreMapDef;
  highlightPoints: string[];
  highlightRoutes: string[];
  variant?: 'inline' | 'expanded';
  testId?: string;
}

export function TheatreMap({ map, highlightPoints, highlightRoutes, variant = 'inline', testId }: TheatreMapProps) {
  const activePoints = new Set(highlightPoints);
  const activeRoutes = new Set(highlightRoutes);
  const byId = new Map(map.points.map((p) => [p.id, p]));
  const rawId = useId();
  const markerId = `theatre-arrow-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <figure
      className={`theatre-map ${variant === 'expanded' ? 'theatre-map-expanded' : ''}`.trim()}
      data-testid={testId ?? 'theatre-map'}
      aria-hidden="true"
    >
      <svg viewBox={map.viewBox} className="theatre-map-svg" focusable="false">
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" className="theatre-arrow-head" />
          </marker>
        </defs>
        <g className="theatre-shapes">
          {map.shapes.map((sh, i) => (
            <path key={i} d={sh.d} className={`theatre-shape theatre-shape-${sh.kind}`} />
          ))}
        </g>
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
                className={`theatre-route theatre-route-${rt.kind} ${active ? 'is-active' : ''}`}
                markerEnd={active ? `url(#${markerId})` : undefined}
              />
            );
          })}
        </g>
        <g className="theatre-points">
          {map.points.map((pt) => {
            const active = activePoints.has(pt.id);
            return (
              <g key={pt.id} className={`theatre-point theatre-point-${pt.kind} ${active ? 'is-active' : ''}`} data-map-point={pt.id}>
                <circle cx={pt.x} cy={pt.y} r={active ? 10 : 7} />
                <circle cx={pt.x} cy={pt.y} r={active ? 4 : 3} className="theatre-point-core" />
                <text x={pt.x + 13} y={pt.y + 4} className="theatre-point-label">
                  {pt.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <figcaption>{map.title}</figcaption>
    </figure>
  );
}
