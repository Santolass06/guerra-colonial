import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createProofStaging } from '../scripts/proof-staging.mjs';

const temporaryDirectories = [];
const makeRoot = () => {
  const root = mkdtempSync(join(tmpdir(), 'gc-proof-staging-'));
  temporaryDirectories.push(root);
  return root;
};

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('proof staging creation', () => {
  it('creates a unique direct real child only after validating the parents', () => {
    const root = makeRoot();
    mkdirSync(join(root, 'proof'));
    const staging = createProofStaging(root);
    expect(dirname(staging.out)).toBe(staging.stagingRoot);
    expect(dirname(staging.stagingRoot)).toBe(staging.proofRoot);
    expect(staging.runId).toBe(basename(staging.out));
    expect(staging.runId.startsWith('run-')).toBe(true);
    expect(existsSync(staging.out)).toBe(true);
  });

  it('rejects a symlinked proof root before creating anything at the external target', () => {
    const root = makeRoot();
    const external = join(root, 'external');
    mkdirSync(external);
    writeFileSync(join(external, 'sentinel'), 'unchanged');
    symlinkSync(external, join(root, 'proof'));
    expect(() => createProofStaging(root)).toThrow(/real directory|symlinked parent/);
    expect(readdirSync(external)).toEqual(['sentinel']);
    expect(existsSync(join(external, 'tmp'))).toBe(false);
  });

  it('rejects a symlinked staging parent without creating a run at the external target', () => {
    const root = makeRoot();
    const external = join(root, 'external');
    mkdirSync(join(root, 'proof'));
    mkdirSync(external);
    writeFileSync(join(external, 'sentinel'), 'unchanged');
    symlinkSync(external, join(root, 'proof', 'tmp'));
    expect(() => createProofStaging(root)).toThrow(/real directory|symlinked parent/);
    expect(readdirSync(external)).toEqual(['sentinel']);
    expect(readdirSync(external).some((name) => name.startsWith('run-'))).toBe(false);
  });
});
