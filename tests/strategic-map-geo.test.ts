import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STRATEGIC_GEO_SOURCE, STRATEGIC_MAP_GEO } from '../src/content/era1961/strategicMapGeo.generated';

const ROOT = process.cwd();
const KEYS = ['portugal', 'angola', 'guine', 'mocambique'] as const;

function coordsOf(path: string): number[] {
  return (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
}

describe('strategic map country outlines (Natural Earth 1:10m, public domain)', () => {
  it('ships accurate projected country geometry for Portugal, Angola, Guiné-Bissau and Moçambique', () => {
    expect(STRATEGIC_GEO_SOURCE.dataset).toBe('Natural Earth 1:10m admin-0 countries');
    expect(STRATEGIC_GEO_SOURCE.licence).toBe('Public domain');
    for (const key of KEYS) {
      const geo = STRATEGIC_MAP_GEO[key];
      expect(geo, key).toBeTruthy();
      expect(geo.viewBox).toBe('0 0 120 80');
      expect(geo.path.startsWith('M')).toBe(true);
      expect(geo.path.endsWith('Z')).toBe(true);
      expect(geo.path.length, `${key} path detail`).toBeGreaterThan(500);
      expect(geo.path).not.toMatch(/NaN|undefined|Infinity/);
      const nums = coordsOf(geo.path);
      expect(nums.length % 2, `${key} coordinate pairs`).toBe(0);
      expect(nums.length, `${key} vertices`).toBeGreaterThan(40);
      for (let i = 0; i < nums.length; i += 2) {
        expect(nums[i], `${key} x`).toBeGreaterThanOrEqual(-0.01);
        expect(nums[i], `${key} x`).toBeLessThanOrEqual(120.01);
        expect(nums[i + 1], `${key} y`).toBeGreaterThanOrEqual(-0.01);
        expect(nums[i + 1], `${key} y`).toBeLessThanOrEqual(80.01);
      }
      expect(geo.bounds.lonMin).toBeLessThan(geo.bounds.lonMax);
      expect(geo.bounds.latMin).toBeLessThan(geo.bounds.latMax);
    }
  });

  it('keeps the real political geography: mainland Portugal, Angola with Cabinda, Guiné-Bissau with islands, Moçambique', () => {
    expect(STRATEGIC_MAP_GEO.portugal.polygons).toBe(1);
    expect(STRATEGIC_MAP_GEO.portugal.bounds.lonMin).toBeLessThan(-9);
    expect(STRATEGIC_MAP_GEO.portugal.bounds.lonMax).toBeGreaterThan(-6.5);
    expect(STRATEGIC_MAP_GEO.portugal.bounds.latMin).toBeGreaterThan(36.8);
    expect(STRATEGIC_MAP_GEO.portugal.bounds.latMax).toBeLessThan(42.3);
    expect(STRATEGIC_MAP_GEO.angola.polygons).toBeGreaterThanOrEqual(2);
    expect(STRATEGIC_MAP_GEO.angola.bounds.lonMin).toBeLessThan(12);
    expect(STRATEGIC_MAP_GEO.angola.bounds.lonMax).toBeGreaterThan(23.5);
    expect(STRATEGIC_MAP_GEO.angola.bounds.latMin).toBeLessThan(-17.5);
    expect(STRATEGIC_MAP_GEO.angola.bounds.latMax).toBeGreaterThan(-4.8);
    expect(STRATEGIC_MAP_GEO.guine.polygons).toBeGreaterThanOrEqual(4);
    expect(STRATEGIC_MAP_GEO.guine.bounds.lonMin).toBeLessThan(-16.5);
    expect(STRATEGIC_MAP_GEO.guine.bounds.latMax).toBeGreaterThan(12.5);
    expect(STRATEGIC_MAP_GEO.mocambique.bounds.lonMin).toBeLessThan(31);
    expect(STRATEGIC_MAP_GEO.mocambique.bounds.lonMax).toBeGreaterThan(40.5);
    expect(STRATEGIC_MAP_GEO.mocambique.bounds.latMin).toBeLessThan(-26.5);
    expect(STRATEGIC_MAP_GEO.mocambique.bounds.latMax).toBeGreaterThan(-11);
  });

  it('keeps vendored extract, generator script, credit and docs aligned', () => {
    const vendorPath = resolve(ROOT, 'research/assets/geo/ne_countries.geojson');
    expect(existsSync(vendorPath)).toBe(true);
    const vendor = JSON.parse(readFileSync(vendorPath, 'utf8')) as {
      metadata: { licence: string; source: string };
      features: { properties: { key: string; iso: string } }[];
    };
    expect(vendor.metadata.licence).toContain('Public domain');
    expect(vendor.metadata.source).toContain('Natural Earth 1:10m');
    const isos = Object.fromEntries(vendor.features.map((f) => [f.properties.key, f.properties.iso]));
    expect(isos).toMatchObject({ portugal: 'PRT', angola: 'AGO', guine: 'GNB', mocambique: 'MOZ' });
    expect(existsSync(resolve(ROOT, 'scripts/build-strategic-map-geo.mjs'))).toBe(true);
    const generated = readFileSync(resolve(ROOT, 'src/content/era1961/strategicMapGeo.generated.ts'), 'utf8');
    expect(generated).toContain('scripts/build-strategic-map-geo.mjs');
    expect(generated).toContain('Natural Earth');
    const mapComponent = readFileSync(resolve(ROOT, 'src/ui/StrategicMap.tsx'), 'utf8');
    expect(mapComponent).toContain('STRATEGIC_MAP_GEO');
    expect(mapComponent).toContain('data-geo="natural-earth-10m"');
    expect(mapComponent).not.toContain("body: 'M6 58 C20 54");
    expect(mapComponent).not.toContain("body: 'M16 15 L44 12");
    const readme = readFileSync(resolve(ROOT, 'research/assets/geo/README.md'), 'utf8');
    expect(readme).toContain('ne_countries.geojson');
    expect(readme.toLowerCase()).toContain('strategic map');
    expect(readme).toMatch(/public domain/i);
    const credits = readFileSync(resolve(ROOT, 'src/ui/Credits.tsx'), 'utf8');
    expect(credits).toContain('Natural Earth');
    expect(credits).toContain('mapa estratégico');
    const notices = readFileSync(resolve(ROOT, 'THIRD-PARTY-NOTICES.md'), 'utf8');
    expect(notices).toContain('ne_countries.geojson');
    expect(notices).toContain('strategic map');
  });
});
