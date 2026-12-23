import { describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findUnexpectedLegacy, legacyHits, readVisibleFragments, scanProductSources } from '../scripts/qa/orthography-policy';
import ruleData from '../research/sources/orthography-pt-pt-rules.json';

function visibleValues(source: string, file = 'fixture.ts'): string[] {
  const dir = mkdtempSync(join(tmpdir(), 'guerra-orthography-'));
  const path = join(dir, file);
  try {
    writeFileSync(path, source);
    return readVisibleFragments(path).fragments.map((fragment) => fragment.value);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('orthography (AO90 PT-PT house style)', () => {
  it('keeps every migration rule sourced and unique', () => {
    expect(ruleData.length).toBeGreaterThan(10);
    expect(new Set(ruleData.map((rule) => rule.legacy)).size).toBe(ruleData.length);
    for (const rule of ruleData) {
      expect(rule.source).toMatch(/^https:\/\//);
      expect(rule.note.trim().length).toBeGreaterThan(20);
      expect(rule.replacement).not.toBe(rule.legacy);
    }
  });

  it('finds no forms outside the sourced PT-PT policy in visible product copy', () => {
    const scan = scanProductSources('src');
    const unexpected = scan.hits.filter((hit) => hit.exception === null);
    expect(scan.files).toBeGreaterThan(30);
    expect(scan.fragments).toBeGreaterThan(500);
    expect(unexpected.map((hit) => `${hit.file}:${hit.line} ${hit.form} -> ${hit.replacement} :: ${hit.excerpt}`)).toEqual([]);
    expect(scan.warnings).toEqual([]);
    expect(scan.unusedExceptions).toEqual([]);
  }, 60_000);

  it('applies the PT-PT recommended forms without rewriting retained PT spellings', () => {
    const hits = legacyHits('Excepcional, recepção, concepção, Decepcionado, interceptadas, respectivos, detectada, heróica, vêem, acção, objectivo, protecção, inspecção, facto, contacto, sector, expectativa, eléctrica.');
    expect(hits.map((hit) => [hit.form, hit.replacement])).toEqual([
      ['Excepcional', 'Excecional'],
      ['recepção', 'receção'],
      ['concepção', 'conceção'],
      ['Decepcionado', 'Dececionado'],
      ['interceptadas', 'intercetadas'],
      ['respectivos', 'respetivos'],
      ['detectada', 'detetada'],
      ['heróica', 'heroica'],
      ['vêem', 'veem'],
    ]);
    expect(legacyHits('sub-sectores sub-setores subsetores').map((hit) => [hit.form, hit.replacement])).toEqual([
      ['sub-sectores', 'subsectores'],
      ['sub-setores', 'subsectores'],
      ['subsetores', 'subsectores'],
    ]);
  });

  it('preserves only registered historical fragments and rejects the same form outside them', () => {
    const exceptions = [{
      file: 'fixture.ts',
      fragment: 'Discurso histórico: «recepção».',
      forms: ['recepção'],
      source: 'synthetic historical quotation',
      note: 'fixture',
    }];
    expect(findUnexpectedLegacy('Discurso histórico: «recepção».', 'fixture.ts', exceptions)).toEqual([]);
    expect(findUnexpectedLegacy('A recepção continua.', 'fixture.ts', exceptions)).toHaveLength(1);
    expect(findUnexpectedLegacy('Factos e contactos num sector.', 'fixture.ts', exceptions)).toEqual([]);
  });

  it('scans nested visible copy and PT lookup keys but not IDs, outcomes or EN values', () => {
    const values = visibleValues(`
      const id = 'inspeccao';
      const exceptionalOutcome = 'excepcional';
      const casaNote = ready ? 'tamanho exacto' : 'outra opção';
      const labels = { psicossocial: 'Acção psicológica' };
      const label = lang === 'en' ? 'Objective' : 'Objectivo';
      const COPY = { pt: 'Protecção', en: 'Protection' };
      const BOND_LEVEL_EN = { Decepcionado: 'Disappointed' };
      const EN_PROFILE = { progress: { excepcional: 'Alternate history' } };
    `);
    expect(values).toEqual(expect.arrayContaining([
      'tamanho exacto',
      'outra opção',
      'Acção psicológica',
      'Objectivo',
      'Protecção',
      'Decepcionado',
    ]));
    expect(values).not.toEqual(expect.arrayContaining([
      'inspeccao',
      'excepcional',
      'Objective',
      'Protection',
      'Disappointed',
      'Alternate history',
    ]));
  });

  it('scans PT lookup keys but not EN values in the authored theatre-role dictionary', () => {
    const values = visibleValues(
      "const AUTHORED_THEATRE_ROLES = { Decepcionado: 'Disappointed' };",
      'fixture.ts',
    );
    expect(values).toContain('Decepcionado');
    expect(values).not.toContain('Disappointed');
  });

  it('scans JSX copy and accessible names but not data selectors', () => {
    const values = visibleValues(
      'export const View = () => <button aria-label="Acção" title="Objectivo" data-id="inspeccao">Protecção</button>;',
      'fixture.tsx',
    );
    expect(values).toEqual(expect.arrayContaining(['Acção', 'Objectivo', 'Protecção']));
    expect(values).not.toContain('inspeccao');
  });

  it('scans visible note receivers and JSX expression containers but not expression data selectors', () => {
    const values = visibleValues(`
      const notes: string[] = [];
      notes.push('recepção');
      export const View = () => <section>
        <p>{'Excepcional'}</p>
        <button aria-label={'concepção'} data-id={'inspeccao'}>{'Protecção'}</button>
      </section>;
    `, 'fixture.tsx');
    expect(values).toEqual(expect.arrayContaining(['recepção', 'Excepcional', 'concepção', 'Protecção']));
    expect(values).not.toContain('inspeccao');
    expect(values.flatMap((value) => legacyHits(value).map((hit) => hit.form))).toEqual(
      expect.arrayContaining(['recepção', 'Excepcional', 'concepção']),
    );
  });
});
