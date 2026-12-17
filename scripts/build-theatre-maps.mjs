#!/usr/bin/env node
/**
 * Builds src/content/era1961/theatre/geo.generated.ts from the vendored Natural Earth
 * 1:10m extract (research/assets/geo/ne_extract.geojson). No runtime dependencies.
 *
 * Usage:
 *   node scripts/build-theatre-maps.mjs           # offline: vendor extract -> geo.generated.ts
 *   node scripts/build-theatre-maps.mjs --fetch   # refresh vendor extract from Natural Earth URLs, then build
 *
 * Natural Earth is public domain (https://www.naturalearthdata.com/about/terms-of-use/).
 * Projection: one local equirectangular formula per map, cos-lat corrected, fit to 1000x640.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const VENDOR = `${ROOT}research/assets/geo/ne_extract.geojson`;
const OUT = `${ROOT}src/content/era1961/theatre/geo.generated.ts`;
const FETCHED = '2026-12-17';
const VIEW_W = 1000;
const VIEW_H = 640;
const PAD = 22;

export const GEO_BOXES = {
  angola_norte: { lonMin: 10.83, lonMax: 17.77, latMin: -9.9, latMax: -5.5 },
  guine: { lonMin: -17.05, lonMax: -13.06, latMin: 10.5, latMax: 13.0 },
  guine_como: { lonMin: -15.5, lonMax: -14.9266, latMin: 11.02, latMax: 11.38 },
  cabo_delgado: { lonMin: 36.24, lonMax: 41.36, latMin: -13.7, latMax: -10.5 },
  tete_zambeze: { lonMin: 30.54, lonMax: 36.06, latMin: -17.4, latMax: -14.0 },
};

const NE_BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const NE_LAYERS = [
  { file: 'ne_10m_admin_0_countries.geojson', kind: 'land' },
  { file: 'ne_10m_coastline.geojson', kind: 'coast' },
  { file: 'ne_10m_admin_0_boundary_lines_land.geojson', kind: 'border' },
  { file: 'ne_10m_rivers_lake_centerlines.geojson', kind: 'river' },
  { file: 'ne_10m_lakes.geojson', kind: 'lake' },
];

const boxList = Object.values(GEO_BOXES);
const inBox = (lon, lat, b) => lon >= b.lonMin && lon <= b.lonMax && lat >= b.latMin && lat <= b.latMax;

function clipPolygonRing(ring, b) {
  let pts = ring.map(([x, y]) => [x, y]);
  const edges = [
    [(p) => p[0] >= b.lonMin, (a, c) => [b.lonMin, a[1] + ((c[1] - a[1]) * (b.lonMin - a[0])) / (c[0] - a[0])]],
    [(p) => p[0] <= b.lonMax, (a, c) => [b.lonMax, a[1] + ((c[1] - a[1]) * (b.lonMax - a[0])) / (c[0] - a[0])]],
    [(p) => p[1] >= b.latMin, (a, c) => [a[0] + ((c[0] - a[0]) * (b.latMin - a[1])) / (c[1] - a[1]), b.latMin]],
    [(p) => p[1] <= b.latMax, (a, c) => [a[0] + ((c[0] - a[0]) * (b.latMax - a[1])) / (c[1] - a[1]), b.latMax]],
  ];
  for (const [inside, intersect] of edges) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i];
      const prev = pts[(i + pts.length - 1) % pts.length];
      const ci = inside(cur);
      const pi = inside(prev);
      if (ci) {
        if (!pi) out.push(intersect(prev, cur));
        out.push(cur);
      } else if (pi) {
        out.push(intersect(prev, cur));
      }
    }
    pts = out;
    if (pts.length === 0) break;
  }
  return pts;
}

function clipPolygonGeometry(geom, b) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  const out = [];
  for (const poly of polys) {
    const rings = [];
    for (const ring of poly) {
      const clipped = clipPolygonRing(ring, b);
      if (clipped.length >= 4) rings.push(clipped);
    }
    if (rings.length) out.push(rings);
  }
  if (out.length === 0) return null;
  return out.length === 1 ? { type: 'Polygon', coordinates: out[0] } : { type: 'MultiPolygon', coordinates: out };
}

function clipSegment(a, c, b) {
  let t0 = 0;
  let t1 = 1;
  const dx = c[0] - a[0];
  const dy = c[1] - a[1];
  const checks = [
    [-dx, a[0] - b.lonMin],
    [dx, b.lonMax - a[0]],
    [-dy, a[1] - b.latMin],
    [dy, b.latMax - a[1]],
  ];
  for (const [p, q] of checks) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [
    [a[0] + t0 * dx, a[1] + t0 * dy],
    [a[0] + t1 * dx, a[1] + t1 * dy],
  ];
}

function clipLineString(line, b) {
  const parts = [];
  let cur = [];
  for (let i = 0; i < line.length - 1; i++) {
    const seg = clipSegment(line[i], line[i + 1], b);
    if (!seg) {
      if (cur.length >= 2) parts.push(cur);
      cur = [];
      continue;
    }
    const [s, e] = seg;
    const sameAsEnd = cur.length > 0 && Math.abs(cur[cur.length - 1][0] - s[0]) < 1e-9 && Math.abs(cur[cur.length - 1][1] - s[1]) < 1e-9;
    if (!sameAsEnd) {
      if (cur.length >= 2) parts.push(cur);
      cur = [s];
    }
    cur.push(e);
  }
  if (cur.length >= 2) parts.push(cur);
  return parts.length === 1 ? { type: 'LineString', coordinates: parts[0] } : parts.length ? { type: 'MultiLineString', coordinates: parts } : null;
}

function clipLineGeometry(geom, b) {
  const lines =
    geom.type === 'LineString'
      ? [geom.coordinates]
      : geom.type === 'MultiLineString'
        ? geom.coordinates
        : geom.type === 'Polygon'
          ? geom.coordinates
          : geom.type === 'MultiPolygon'
            ? geom.coordinates.flat()
            : [];
  const out = [];
  for (const line of lines) {
    const clipped = clipLineString(line, b);
    if (!clipped) continue;
    if (clipped.type === 'LineString') out.push(clipped.coordinates);
    else out.push(...clipped.coordinates);
  }
  return out.length === 0 ? null : out.length === 1 ? { type: 'LineString', coordinates: out[0] } : { type: 'MultiLineString', coordinates: out };
}

function dp(points, tol) {
  if (points.length <= 2) return points.slice();
  const sqTol = tol * tol;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxD = 0;
    let index = -1;
    const [x1, y1] = points[first];
    const [x2, y2] = points[last];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const denom = dx * dx + dy * dy;
    for (let i = first + 1; i < last; i++) {
      const [px, py] = points[i];
      let d;
      if (denom === 0) {
        d = (px - x1) * (px - x1) + (py - y1) * (py - y1);
      } else {
        const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / denom));
        const qx = x1 + t * dx;
        const qy = y1 + t * dy;
        d = (px - qx) * (px - qx) + (py - qy) * (py - qy);
      }
      if (d > maxD) {
        maxD = d;
        index = i;
      }
    }
    if (maxD > sqTol && index > 0) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function simplifyGeometry(geom, tol) {
  const simplifyLine = (line) => dp(line, tol);
  const simplifyRing = (ring) => {
    const out = dp(ring, tol);
    if (out.length < 4) return null;
    const a = out[0];
    const z = out[out.length - 1];
    if (a[0] !== z[0] || a[1] !== z[1]) out.push([a[0], a[1]]);
    return out.length >= 4 ? out : null;
  };
  if (geom.type === 'LineString') return { type: 'LineString', coordinates: simplifyLine(geom.coordinates) };
  if (geom.type === 'MultiLineString') return { type: 'MultiLineString', coordinates: geom.coordinates.map(simplifyLine) };
  if (geom.type === 'Polygon') {
    const rings = geom.coordinates.map(simplifyRing).filter(Boolean);
    return rings.length ? { type: 'Polygon', coordinates: rings } : null;
  }
  if (geom.type === 'MultiPolygon') {
    const polys = geom.coordinates
      .map((poly) => poly.map(simplifyRing).filter(Boolean))
      .filter((poly) => poly.length > 0);
    return polys.length ? { type: 'MultiPolygon', coordinates: polys } : null;
  }
  return null;
}

const round4 = (v) => Math.round(v * 1e4) / 1e4;
function roundGeometry(geom) {
  const walk = (c) => (typeof c[0] === 'number' ? [round4(c[0]), round4(c[1])] : c.map(walk));
  return { type: geom.type, coordinates: walk(geom.coordinates) };
}

function collectPoints(geom, acc = []) {
  const walk = (c) => {
    if (typeof c[0] === 'number') acc.push(c);
    else c.forEach(walk);
  };
  walk(geom.coordinates);
  return acc;
}

async function fetchExtract() {
  const features = [];
  for (const layer of NE_LAYERS) {
    const res = await fetch(NE_BASE + layer.file);
    if (!res.ok) throw new Error(`fetch failed ${layer.file}: ${res.status}`);
    const gj = await res.json();
    let kept = 0;
    for (const f of gj.features) {
      const pts = collectPoints(f.geometry);
      for (const b of boxList) {
        if (!pts.some(([x, y]) => inBox(x, y, b))) continue;
        const clipped = layer.kind === 'land' || layer.kind === 'lake' ? clipPolygonGeometry(f.geometry, b) : clipLineGeometry(f.geometry, b);
        if (!clipped) continue;
        const tol = layer.kind === 'land' || layer.kind === 'coast' ? 0.0016 : 0.0008;
        const simplified = simplifyGeometry(clipped, tol);
        if (!simplified) continue;
        const rounded = roundGeometry(simplified);
        const props = { kind: layer.kind };
        const name = f.properties.name || f.properties.ADMIN || f.properties.ADMIN_NAME || '';
        if (name) props.name = name;
        if (layer.kind === 'border') {
          props.left = f.properties.ADM0_A3_L || f.properties.ADM0_LEFT || '';
          props.right = f.properties.ADM0_A3_R || f.properties.ADM0_RIGHT || '';
        }
        features.push({ type: 'Feature', properties: props, geometry: rounded });
        kept++;
      }
    }
    console.log(`${layer.file}: ${kept} clipped pieces`);
  }
  const out = {
    type: 'FeatureCollection',
    metadata: {
      source: 'Natural Earth 1:10m',
      url: NE_BASE,
      fetched: FETCHED,
      licence: 'Public domain (https://www.naturalearthdata.com/about/terms-of-use/)',
      clipBoxes: GEO_BOXES,
    },
    features,
  };
  mkdirSync(`${ROOT}research/assets/geo`, { recursive: true });
  writeFileSync(VENDOR, JSON.stringify(out));
  console.log(`vendor extract written: ${VENDOR} (${(JSON.stringify(out).length / 1024).toFixed(0)} KB, ${features.length} features)`);
}

function projection(b) {
  const latMid = (b.latMin + b.latMax) / 2;
  const cosLat = Math.cos((latMid * Math.PI) / 180);
  const w = VIEW_W - PAD * 2;
  const h = VIEW_H - PAD * 2;
  const scale = Math.min(w / ((b.lonMax - b.lonMin) * cosLat), h / (b.latMax - b.latMin));
  const usedW = (b.lonMax - b.lonMin) * cosLat * scale;
  const usedH = (b.latMax - b.latMin) * scale;
  const offsetX = (VIEW_W - usedW) / 2;
  const offsetY = (VIEW_H - usedH) / 2;
  const project = (lon, lat) => ({
    x: offsetX + (lon - b.lonMin) * cosLat * scale,
    y: offsetY + (b.latMax - lat) * scale,
  });
  return { latMid, cosLat, scale, offsetX, offsetY, project };
}

const fmt = (n) => {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};

function projectLineToPath(line, proj, tolPx) {
  const pts = line.map(([lon, lat]) => {
    const p = proj.project(lon, lat);
    return [p.x, p.y];
  });
  const simplified = dp(pts, tolPx);
  if (simplified.length < 2) return '';
  let d = `M${fmt(simplified[0][0])} ${fmt(simplified[0][1])}`;
  for (let i = 1; i < simplified.length; i++) d += `L${fmt(simplified[i][0])} ${fmt(simplified[i][1])}`;
  return d;
}

function projectPolygonToPaths(geom, proj, tolPx) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const paths = [];
  for (const poly of polys) {
    let d = '';
    for (const ring of poly) {
      const pts = ring.map(([lon, lat]) => {
        const p = proj.project(lon, lat);
        return [p.x, p.y];
      });
      let simplified = dp(pts, tolPx);
      if (simplified.length < 4) continue;
      if (simplified[0][0] !== simplified[simplified.length - 1][0] || simplified[0][1] !== simplified[simplified.length - 1][1]) {
        simplified = [...simplified, simplified[0]];
      }
      d += `M${simplified.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`;
    }
    if (d) paths.push(d);
  }
  return paths;
}

function build() {
  const extract = JSON.parse(readFileSync(VENDOR, 'utf8'));
  const lines = [];
  lines.push('// Generated by scripts/build-theatre-maps.mjs — do not edit by hand.');
  lines.push('// Base geometry: Natural Earth 1:10m (public domain, https://www.naturalearthdata.com/),');
  lines.push(`// vendored extract research/assets/geo/ne_extract.geojson (fetched ${extract.metadata?.fetched ?? FETCHED});`);
  lines.push('// simplified with Douglas–Peucker and projected per map (local equirectangular, cos-lat corrected) to 1000x640.');
  lines.push('// Bundle budget: ≤ 60 KB gzip for this generated module (measured by tests/theatre-maps.test.ts).');
  lines.push('');
  lines.push('export interface GeoMapBase {');
  lines.push('  bounds: { lonMin: number; lonMax: number; latMin: number; latMax: number };');
  lines.push('  cosLat: number;');
  lines.push('  scale: number;');
  lines.push('  offsetX: number;');
  lines.push('  offsetY: number;');
  lines.push('  layers: { land: string[]; coast: string[]; border: string[]; river: string[]; lake: string[] };');
  lines.push('}');
  lines.push('');
  lines.push('export const GEO_SOURCE = {');
  lines.push("  dataset: 'Natural Earth 1:10m',");
  lines.push("  url: 'https://www.naturalearthdata.com/',");
  lines.push(`  fetched: '${extract.metadata?.fetched ?? FETCHED}',`);
  lines.push("  licence: 'Public domain',");
  lines.push('} as const;');
  lines.push('');
  lines.push('export const GEO_MAPS: Record<string, GeoMapBase> = {');
  const stats = {};
  for (const [mapId, b] of Object.entries(GEO_BOXES)) {
    const proj = projection(b);
    const layers = { land: [], coast: [], border: [], river: [], lake: [] };
    for (const f of extract.features) {
      const kind = f.properties.kind;
      if (!(kind in layers)) continue;
      const pts = collectPoints(f.geometry);
      if (!pts.some(([x, y]) => inBox(x, y, b))) continue;
      if (kind === 'land' || kind === 'lake') {
        const clipped = clipPolygonGeometry(f.geometry, b);
        if (!clipped) continue;
        const tol = kind === 'land' ? 1.4 : 0.9;
        layers[kind].push(...projectPolygonToPaths(clipped, proj, tol));
      } else {
        const clipped = clipLineGeometry(f.geometry, b);
        if (!clipped) continue;
        const tol = kind === 'coast' ? 1.15 : kind === 'border' ? 1.1 : 0.9;
        const lineList = clipped.type === 'LineString' ? [clipped.coordinates] : clipped.coordinates;
        for (const line of lineList) {
          const d = projectLineToPath(line, proj, tol);
          if (d) layers[kind].push(d);
        }
      }
    }
    const bytes = JSON.stringify(layers).length;
    stats[mapId] = { pieces: Object.fromEntries(Object.entries(layers).map(([k, v]) => [k, v.length])), bytes };
    lines.push(`  ${mapId}: {`);
    lines.push(`    bounds: ${JSON.stringify(b)},`);
    lines.push(`    cosLat: ${proj.cosLat.toFixed(6)},`);
    lines.push(`    scale: ${proj.scale.toFixed(4)},`);
    lines.push(`    offsetX: ${proj.offsetX.toFixed(2)},`);
    lines.push(`    offsetY: ${proj.offsetY.toFixed(2)},`);
    lines.push('    layers: {');
    for (const k of ['land', 'coast', 'border', 'river', 'lake']) {
      lines.push(`      ${k}: ${JSON.stringify(layers[k])},`);
    }
    lines.push('    },');
    lines.push('  },');
  }
  lines.push('};');
  lines.push('');
  lines.push('/** Local equirectangular projection used for every point in maps.ts and every path in GEO_MAPS. */');
  lines.push('export function projectGeoPoint(mapId: string, lon: number, lat: number): { x: number; y: number } {');
  lines.push('  const m = GEO_MAPS[mapId];');
  lines.push("  if (!m) throw new Error(`Unknown geo map: ${mapId}`);");
  lines.push('  return {');
  lines.push('    x: Math.round((m.offsetX + (lon - m.bounds.lonMin) * m.cosLat * m.scale) * 10) / 10,');
  lines.push('    y: Math.round((m.offsetY + (m.bounds.latMax - lat) * m.scale) * 10) / 10,');
  lines.push('  };');
  lines.push('}');
  lines.push('');
  writeFileSync(OUT, lines.join('\n'));
  console.log(`generated ${OUT}: ${(lines.join('\n').length / 1024).toFixed(1)} KB raw`);
  console.log(JSON.stringify(stats, null, 2));
}

if (process.argv.includes('--fetch')) await fetchExtract();
await build();
