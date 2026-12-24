import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readCurrentProvenance } from '../scripts/proof-provenance.mjs';

const temporaryDirectories = [];
const makeRepository = () => {
  const root = mkdtempSync(join(tmpdir(), 'gc-proof-provenance-'));
  temporaryDirectories.push(root);
  const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git(['init', '-q']);
  git(['config', 'user.email', 'provenance-fixture@example.com']);
  git(['config', 'user.name', 'Provenance Fixture']);
  mkdirSync(join(root, 'src'), { recursive: true });
  mkdirSync(join(root, 'dist', 'assets'), { recursive: true });
  writeFileSync(join(root, '.gitignore'), 'dist\nexternal*\nproof/tmp\n');
  writeFileSync(join(root, 'package.json'), '{"private":true}\n');
  writeFileSync(join(root, 'src', 'fixture.ts'), 'export const fixture = true;\n');
  writeFileSync(join(root, 'dist', 'index.html'), '<html>fixture</html>\n');
  writeFileSync(join(root, 'dist', 'assets', 'app.js'), 'console.log("fixture");\n');
  git(['add', '-A']);
  git(['commit', '-qm', 'provenance fixture']);
  return { root, git };
};

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('strict provenance inputs', () => {
  it('reads a clean real source and dist inventory', () => {
    const { root, git } = makeRepository();
    const provenance = readCurrentProvenance(root);
    expect(provenance.workingTreeDirty).toBe(false);
    expect(git(['status', '--porcelain'])).toBe('');
    expect(provenance.sourceFiles).toBeGreaterThan(0);
    expect(provenance.distFileCount).toBe(2);
  });

  it('rejects a committed source symlink even when Git is clean and the external target is readable', () => {
    const { root, git } = makeRepository();
    const target = join(root, 'external-source.ts');
    writeFileSync(target, 'export const external = true;\n');
    rmSync(join(root, 'src', 'fixture.ts'));
    symlinkSync(target, join(root, 'src', 'fixture.ts'));
    git(['add', '-A']);
    git(['commit', '-qm', 'tracked source symlink']);
    expect(git(['status', '--porcelain'])).toBe('');
    const before = readFileSync(target, 'utf8');
    expect(() => readCurrentProvenance(root)).toThrow(/regular file|symlinked parent/);
    expect(readFileSync(target, 'utf8')).toBe(before);
  });

  it('rejects an ignored dist-file symlink to an external target', () => {
    const { root, git } = makeRepository();
    const target = join(root, 'external-app.js');
    writeFileSync(target, 'console.log("external");\n');
    rmSync(join(root, 'dist', 'assets', 'app.js'));
    symlinkSync(target, join(root, 'dist', 'assets', 'app.js'));
    expect(git(['status', '--porcelain'])).toBe('');
    const before = readFileSync(target, 'utf8');
    expect(() => readCurrentProvenance(root)).toThrow(/regular file|symlinked parent/);
    expect(readFileSync(target, 'utf8')).toBe(before);
  });

  it('rejects a symlinked dist parent before reading the external build', () => {
    const { root, git } = makeRepository();
    const external = join(root, 'external-dist');
    renameSync(join(root, 'dist'), external);
    symlinkSync(external, join(root, 'dist'));
    expect(git(['status', '--porcelain'])).toBe('');
    const before = readFileSync(join(external, 'index.html'), 'utf8');
    expect(() => readCurrentProvenance(root)).toThrow(/real directory|symlinked parent/);
    expect(readFileSync(join(external, 'index.html'), 'utf8')).toBe(before);
  });
});
