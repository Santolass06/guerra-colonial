#!/usr/bin/env node
/**
 * Builds src/content/era1961/strategicMapGeo.generated.ts from Natural Earth 1:10m
 * administrative-0 country outlines (public domain). No runtime dependencies.
 *
 * Usage:
 *   node scripts/build-strategic-map-geo.mjs           # offline: vendored extract -> generated TS
 *   node scripts/build-strategic-map-geo.mjs --fetch   # refresh vendored extract from Natural Earth, then build
 *
 * Each country is simplified with Douglas-Peucker and projected into a common
 * 120x80 card viewBox using a local equirectangular projection (cos-lat corrected),
 * preserving true proportions (never stretched to fill the frame).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const VENDOR = `${ROOT}research/assets/geo/ne_countries.geojson`;
const OUT = `${ROOT}src/content/era1961/strategicMapGeo.generated.ts`;
const FETCHED = '2026-12-17';
const NE_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson';
const VIEW_W = 120;
const VIEW_H = 80;
const PAD = 4;

export const COUNTRY_SPECS = [
  { key: 'portugal', a3: 'PRT', onlyLargest: true, minAreaRatio: 1 },
  { key: 'angola', a3: 'AGO', onlyLargest: false, minAreaRatio: 0.004 },
  { key: 'guine', a3: 'GNB', onlyLargest: false, minAreaRatio: 0.003 },
  { key: 'mocambique', a3: 'MOZ', onlyLargest: false, minAreaRatio: 0.0001 },
];

function ringArea(ring) {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return Math.abs(sum) / 2;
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
      if (denom === 0) d = (px - x1) * (px - x1) + (py - y1) * (py - y1);
      else {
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

function simplifyClosedRing(ring, tol) {
  let pts = ring.slice();
  if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
  if (pts.length < 3) return [];
  let far = 1;
  let maxD = -1;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[0][0];
    const dy = pts[i][1] - pts[0][1];
    const d = dx * dx + dy * dy;
    if (d > maxD) {
      maxD = d;
      far = i;
    }
  }
  const chainA = dp(pts.slice(0, far + 1), tol);
  const chainB = dp([...pts.slice(far), pts[0]], tol);
  const out = [...chainA, ...chainB.slice(1, -1)];
  return out.length >= 3 ? out : [];
}

const round4 = (v) => Math.round(v * 1e4) / 1e4;
function simplifyGeometry(geom, tol) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  const out = [];
  for (const poly of polys) {
    const rings = [];
    for (const ring of poly) {
      const sim = simplifyClosedRing(ring, tol);
      if (sim.length >= 3) rings.push(sim.map(([x, y]) => [round4(x), round4(y)]));
    }
    if (rings.length) out.push(rings);
  }
  if (!out.length) return null;
  return out.length === 1 ? { type: 'Polygon', coordinates: out[0] } : { type: 'MultiPolygon', coordinates: out };
}

async function fetchVendor() {
  const res = await fetch(NE_URL);
  if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
  const gj = await res.json();
  const wanted = new Map(COUNTRY_SPECS.map((c) => [c.a3, c.key]));
  const features = [];
  for (const f of gj.features) {
    const a3 = f.properties.ADM0_A3 || f.properties.ISO_A3;
    if (!wanted.has(a3)) continue;
    const simplified = simplifyGeometry(f.geometry, 0.002);
    if (!simplified) continue;
    features.push({
      type: 'Feature',
      properties: {
        key: wanted.get(a3),
        iso: a3,
        name: f.properties.ADMIN || f.properties.NAME || a3,
        namePt: f.properties.NAME_PT || f.properties.ADMIN || a3,
      },
      geometry: simplified,
    });
  }
  if (features.length !== COUNTRY_SPECS.length) {
    throw new Error(`expected ${COUNTRY_SPECS.length} countries, got ${features.length}: ${features.map((f) => f.properties.iso).join(',')}`);
  }
  const out = {
    type: 'FeatureCollection',
    metadata: {
      source: 'Natural Earth 1:10m admin-0 countries',
      url: NE_URL,
      fetched: FETCHED,
      licence: 'Public domain (https://www.naturalearthdata.com/about/terms-of-use/)',
      note: 'Filtered to PRT, AGO, GNB, MOZ; simplified with Douglas-Peucker 0.002 deg.',
    },
    features,
  };
  mkdirSync(`${ROOT}research/assets/geo`, { recursive: true });
  writeFileSync(VENDOR, JSON.stringify(out));
  console.log(`vendor extract written: ${VENDOR} (${(JSON.stringify(out).length / 1024).toFixed(0)} KB, ${features.length} countries)`);
}

function selectPolygons(geom, spec) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const ranked = polys
    .map((poly) => ({ poly, area: ringArea(poly[0]) }))
    .sort((a, b) => b.area - a.area);
  const maxArea = ranked[0]?.area ?? 0;
  if (spec.onlyLargest) return ranked.slice(0, 1);
  return ranked.filter((p) => p.area >= maxArea * spec.minAreaRatio);
}

function projectCountry(feature, spec) {
  const selected = selectPolygons(feature.geometry, spec);
  const all = selected.flatMap((p) => p.poly[0]);
  const lons = all.map((c) => c[0]);
  const lats = all.map((c) => c[1]);
  const lonMin = Math.min(...lons);
  const lonMax = Math.max(...lons);
  const latMin = Math.min(...lats);
  const latMax = Math.max(...lats);
  const cosLat = Math.cos((((latMin + latMax) / 2) * Math.PI) / 180);
  const w = VIEW_W - PAD * 2;
  const h = VIEW_H - PAD * 2;
  const scale = Math.min(w / ((lonMax - lonMin) * cosLat), h / (latMax - latMin));
  const usedW = (lonMax - lonMin) * cosLat * scale;
  const usedH = (latMax - latMin) * scale;
  const offsetX = (VIEW_W - usedW) / 2;
  const offsetY = (VIEW_H - usedH) / 2;
  const project = ([lon, lat]) => [
    offsetX + (lon - lonMin) * cosLat * scale,
    offsetY + (latMax - lat) * scale,
  ];
  const fmt = (n) => {
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  };
  const paths = [];
  for (const { poly } of selected) {
    const pts = simplifyClosedRing(poly[0].map(project), 0.45);
    if (pts.length < 3) continue;
    const d = `M${pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`;
    paths.push(d);
  }
  const path = paths.join(' ');
  return {
    path,
    polygons: paths.length,
    viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
    bounds: { lonMin, lonMax, latMin, latMax },
    scale,
  };
}

function build() {
  const gj = JSON.parse(readFileSync(VENDOR, 'utf8'));
  const byKey = new Map(gj.features.map((f) => [f.properties.key, f]));
  const lines = [];
  lines.push('// Generated by scripts/build-strategic-map-geo.mjs — do not edit by hand.');
  lines.push('// Country outlines: Natural Earth 1:10m admin-0 (public domain, https://www.naturalearthdata.com/),');
  lines.push(`// vendored extract research/assets/geo/ne_countries.geojson (fetched ${gj.metadata?.fetched ?? FETCHED});`);
  lines.push('// simplified with Douglas-Peucker and projected unchanged-aspect into a 120x80 schematic card.');
  lines.push('');
  lines.push('export interface StrategicCountryGeo {');
  lines.push('  viewBox: string;');
  lines.push('  path: string;');
  lines.push('  polygons: number;');
  lines.push('  bounds: { lonMin: number; lonMax: number; latMin: number; latMax: number };');
  lines.push('}');
  lines.push('');
  lines.push('export const STRATEGIC_GEO_SOURCE = {');
  lines.push("  dataset: 'Natural Earth 1:10m admin-0 countries',");
  lines.push("  url: 'https://www.naturalearthdata.com/',");
  lines.push(`  fetched: '${gj.metadata?.fetched ?? FETCHED}',`);
  lines.push("  licence: 'Public domain',");
  lines.push('} as const;');
  lines.push('');
  lines.push('export const STRATEGIC_MAP_GEO: Record<\'portugal\' | \'angola\' | \'guine\' | \'mocambique\', StrategicCountryGeo> = {');
  for (const spec of COUNTRY_SPECS) {
    const feature = byKey.get(spec.key);
    if (!feature) throw new Error(`missing country ${spec.key}`);
    const geo = projectCountry(feature, spec);
    lines.push(`  ${spec.key}: {`);
    lines.push(`    viewBox: '${geo.viewBox}',`);
    lines.push(`    path: ${JSON.stringify(geo.path)},`);
    lines.push(`    polygons: ${geo.polygons},`);
    lines.push(`    bounds: ${JSON.stringify(geo.bounds)},`);
    lines.push('  },');
  }
  lines.push('};');
  lines.push('');
  writeFileSync(OUT, lines.join('\n'));
  const bytes = Buffer.byteLength(lines.join('\n'));
  console.log(`generated: ${OUT} (${(bytes / 1024).toFixed(1)} KB raw)`);
  for (const spec of COUNTRY_SPECS) {
    const feature = byKey.get(spec.key);
    const geo = projectCountry(feature, spec);
    console.log(`  ${spec.key}: ${geo.polygons} polygon(s), ${geo.path.length} path chars, bounds ${JSON.stringify(geo.bounds)}`);
  }
}

if (process.argv.includes('--fetch')) await fetchVendor();
build();
