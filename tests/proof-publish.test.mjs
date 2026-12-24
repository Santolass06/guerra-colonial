import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { URL } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';

const moveFault = vi.hoisted(() => ({ enabled: false, afterRename: 0, file: null, content: null, renames: 0 }));
vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    renameSync: (source, destination) => {
      const result = actual.renameSync(source, destination);
      if (moveFault.enabled) {
        moveFault.renames += 1;
        if (moveFault.renames === moveFault.afterRename && moveFault.file) actual.writeFileSync(moveFault.file, moveFault.content);
      }
      return result;
    },
  };
});

import { readProofEvidence, sha256Hex } from '../scripts/proof-artifacts.mjs';
import { inventoryFiles, publishProofRun, readPublicationEvidence } from '../scripts/proof-publish.mjs';
import { readCurrentProvenance } from '../scripts/proof-provenance.mjs';
import { TEST_DIST_INTEGRITY, TEST_PROVENANCE, TEST_RUN_ID, createEvidenceRun, writePng } from './proof-evidence-helpers.mjs';

const temporaryDirectories = [];
const makeRoot = () => {
  const directory = mkdtempSync(join(tmpdir(), 'gc-proof-publish-'));
  temporaryDirectories.push(directory);
  return directory;
};
const provenanceReader = () => TEST_PROVENANCE;

const rootSnapshot = (proofDir) => Object.fromEntries(
  readdirSync(proofDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && (entry.name.endsWith('.png') || entry.name.endsWith('.json')))
    .map((entry) => {
      const bytes = readFileSync(join(proofDir, entry.name));
      return [entry.name, { bytes: bytes.length, sha256: sha256Hex(bytes) }];
    })
    .sort(([a], [b]) => a.localeCompare(b)),
);

const writeStoryboard = (root, names) => {
  const path = join(root, 'storyboard.md');
  writeFileSync(path, names.map((name) => `proof/${name}.png`).map((name) => `\`${name}\``).join('\n'));
  return path;
};

const writePolicy = (proofDir, approvedRemovedFiles = ['old.png']) => {
  writeFileSync(join(proofDir, 'publication-policy.json'), `${JSON.stringify({ version: 1, approvedRemovedFiles }, null, 2)}\n`);
};

const createOldRoot = (root) => {
  const proofDir = join(root, 'proof');
  mkdirSync(join(proofDir, 'platform', 'raw'), { recursive: true });
  mkdirSync(join(proofDir, 'tmp'), { recursive: true });
  writePng(proofDir, 'old.png', 'old-root');
  writePng(proofDir, '04-scene.png', 'old-same-name');
  writeFileSync(join(proofDir, 'summary.json'), 'old-summary');
  writeFileSync(join(proofDir, 'capture-manifest.json'), 'old-manifest');
  writeFileSync(join(proofDir, 'run-status.json'), 'old-status');
  writeFileSync(join(proofDir, 'publication.json'), 'old-publication');
  writeFileSync(join(proofDir, 'publication-status.json'), 'old-publication-status');
  writeFileSync(join(proofDir, 'a11y-report.json'), 'old-a11y-report');
  writePolicy(proofDir);
  writeFileSync(join(proofDir, 'platform', 'raw', 'evidence.log'), 'platform-evidence');
  return proofDir;
};

const publish = (created, proofDir, storyboardPath, reader = provenanceReader) =>
  publishProofRun({ runDir: created.runDir, proofDir, storyboardPath, provenanceReader: reader });
const verify = (proofDir, storyboardPath, reader = provenanceReader) =>
  readPublicationEvidence({ proofDir, storyboardPath, provenanceReader: reader });

const backupDirectories = (proofDir) => readdirSync(join(proofDir, 'tmp')).filter((name) => name.startsWith('publish-backup-'));

afterEach(() => {
  moveFault.enabled = false;
  moveFault.afterRename = 0;
  moveFault.file = null;
  moveFault.content = null;
  moveFault.renames = 0;
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('publishProofRun', () => {
  it('publishes a verified staged set with bound before/after inventories and preserved platform/staging', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    const platformBefore = inventoryFiles(join(proofDir, 'platform'));
    const report = publish(created, proofDir, storyboardPath);
    expect(report.runId).toBe(created.runId);
    expect(report.captureEvents).toBe(2);
    expect(report.rootPngFiles).toBe(2);
    expect(report.removedFiles.map((entry) => entry.file)).toEqual(['old.png']);
    expect(report.platformFiles).toBe(1);
    expect(report.storyboardReferences).toEqual(['04-scene.png', '04b-scene.png']);
    expect(report.previousRoot.length).toBeGreaterThan(0);
    expect(report.afterRoot).toHaveLength(7);
    expect(readdirSync(proofDir).filter((name) => name.endsWith('.png')).sort()).toEqual(['04-scene.png', '04b-scene.png']);
    expect(readFileSync(join(proofDir, '04-scene.png')).equals(readFileSync(join(created.runDir, '04-scene.png')))).toBe(true);
    const verified = verify(proofDir, storyboardPath);
    expect(verified.core.runId).toBe(created.runId);
    expect(verified.status.status).toBe('complete');
    expect(verified.afterRoot).toEqual(report.afterRoot);
    expect(verified.platform).toEqual(platformBefore);
    expect(readProofEvidence(created.runDir).runId).toBe(created.runId);
    expect(backupDirectories(proofDir)).toEqual([]);
    expect(JSON.parse(readFileSync(join(proofDir, 'publication-status.json'), 'utf8')).runId).toBe(created.runId);
    expect(existsSync(join(proofDir, 'tmp', 'publish.lock'))).toBe(false);
  });

  it('restores the exact previous root when post-copy storyboard verification fails', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const before = rootSnapshot(proofDir);
    const platformBefore = inventoryFiles(join(proofDir, 'platform'));
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['missing']);
    expect(() => publish(created, proofDir, storyboardPath)).toThrow('previous root restored');
    expect(rootSnapshot(proofDir)).toEqual(before);
    expect(inventoryFiles(join(proofDir, 'platform'))).toEqual(platformBefore);
    expect(backupDirectories(proofDir)).toEqual([]);
    expect(readProofEvidence(created.runDir).runId).toBe(created.runId);
  });

  it('does not touch the published root for a failed or tampered staged run', () => {
    for (const mode of ['failed', 'tampered']) {
      const root = makeRoot();
      const proofDir = createOldRoot(root);
      const before = rootSnapshot(proofDir);
      const created = createEvidenceRun(proofDir, ['04-scene', '04b-scene'], { status: mode === 'failed' ? 'failed' : 'complete' });
      if (mode === 'tampered') writePng(created.runDir, '04-scene.png', 'tampered');
      const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
      expect(() => publish(created, proofDir, storyboardPath)).toThrow();
      expect(rootSnapshot(proofDir)).toEqual(before);
      expect(backupDirectories(proofDir)).toEqual([]);
    }
  });

  it('rejects additional and missing approved removals before moving any root file', () => {
    for (const mode of ['additional', 'missing']) {
      const root = makeRoot();
      const proofDir = createOldRoot(root);
      if (mode === 'additional') writePng(proofDir, 'unapproved.png', 'unapproved');
      const before = rootSnapshot(proofDir);
      const created = createEvidenceRun(proofDir, mode === 'missing' ? ['04-scene', '04b-scene', 'old'] : ['04-scene', '04b-scene']);
      const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
      expect(() => publish(created, proofDir, storyboardPath)).toThrow('removal scope mismatch');
      expect(rootSnapshot(proofDir)).toEqual(before);
      expect(backupDirectories(proofDir)).toEqual([]);
    }
  });

  it('does not follow a symlinked publication temporary destination', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    const target = join(root, 'outside-target');
    writeFileSync(target, 'do-not-overwrite');
    const temporary = join(proofDir, `.04-scene.png.${created.runId}.publish-tmp`);
    symlinkSync(target, temporary);
    const before = rootSnapshot(proofDir);
    expect(() => publish(created, proofDir, storyboardPath)).toThrow();
    expect(readFileSync(target, 'utf8')).toBe('do-not-overwrite');
    expect(lstatSync(temporary).isSymbolicLink()).toBe(true);
    expect(rootSnapshot(proofDir)).toEqual(before);
    expect(backupDirectories(proofDir)).toEqual([]);
  });

  it('fails closed when another publisher holds the lock', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    mkdirSync(join(proofDir, 'tmp', 'publish.lock'));
    const before = rootSnapshot(proofDir);
    expect(() => publishProofRun({ runDir: created.runDir, proofDir, storyboardPath, provenanceReader, backupRoot: join(root, 'alternative-backup') })).toThrow('publication lock');
    expect(rootSnapshot(proofDir)).toEqual(before);
    expect(backupDirectories(proofDir)).toEqual([]);
  });

  it.each([3, 5])('revalidates the complete root when a concurrent mutation occurs at provenance check %i', (mutationCall) => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    const before = rootSnapshot(proofDir);
    let calls = 0;
    const reader = () => {
      calls += 1;
      if (calls === mutationCall) writePng(proofDir, 'concurrent.png', 'concurrent-root-mutation');
      return TEST_PROVENANCE;
    };
    expect(() => publish(created, proofDir, storyboardPath, reader)).toThrow(/root inventory changed|rollback failed/);
    const after = rootSnapshot(proofDir);
    for (const [name, metadata] of Object.entries(before)) expect(after[name]).toEqual(metadata);
    expect(after['concurrent.png']).toBeDefined();
    expect(backupDirectories(proofDir)).toHaveLength(1);
    expect(existsSync(join(proofDir, 'tmp', 'publish.lock'))).toBe(false);
  });

  it('revalidates unmanaged persistent root files instead of filtering them out', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    let calls = 0;
    const reader = () => {
      calls += 1;
      if (calls === 3) writeFileSync(join(proofDir, 'unmanaged.txt'), 'unmanaged-root-mutation');
      return TEST_PROVENANCE;
    };
    expect(() => publish(created, proofDir, storyboardPath, reader)).toThrow(/root inventory changed|rollback failed/);
    expect(readFileSync(join(proofDir, 'unmanaged.txt'), 'utf8')).toBe('unmanaged-root-mutation');
    expect(readFileSync(join(proofDir, 'a11y-report.json'), 'utf8')).toBe('old-a11y-report');
    expect(backupDirectories(proofDir)).toHaveLength(1);
  });

  it('binds verification to the exact publication policy bytes and removal list', () => {
    for (const mode of ['bytes', 'scope']) {
      const root = makeRoot();
      const proofDir = createOldRoot(root);
      const created = createEvidenceRun(proofDir);
      const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
      publish(created, proofDir, storyboardPath);
      const policyPath = join(proofDir, 'publication-policy.json');
      if (mode === 'bytes') writeFileSync(policyPath, `${readFileSync(policyPath, 'utf8')} `);
      else writePolicy(proofDir, ['other.png']);
      expect(() => verify(proofDir, storyboardPath)).toThrow(mode === 'bytes' ? 'policySha256 mismatch' : 'policy removal scope mismatch');
    }
  });

  it('rejects source/build provenance drift and dirty publication', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    publish(created, proofDir, storyboardPath);
    expect(() => verify(proofDir, storyboardPath, () => ({ ...TEST_PROVENANCE, distManifestSha256: 'changed-dist' }))).toThrow('distManifestSha256');
    const dirtyRoot = makeRoot();
    const dirtyProof = createOldRoot(dirtyRoot);
    const dirty = { ...TEST_PROVENANCE, workingTreeDirty: true };
    const dirtyCreated = createEvidenceRun(dirtyProof, ['04-scene', '04b-scene'], { provenance: dirty });
    const dirtyStoryboard = writeStoryboard(dirtyRoot, ['04-scene', '04b-scene']);
    const before = rootSnapshot(dirtyProof);
    expect(() => publish(dirtyCreated, dirtyProof, dirtyStoryboard, () => dirty)).toThrow('clean pinned source tree');
    expect(rootSnapshot(dirtyProof)).toEqual(before);
    expect(backupDirectories(dirtyProof)).toEqual([]);
  });

  it('preserves unmanaged non-PNG files byte-for-byte on successful publication', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    const unmanaged = join(proofDir, 'unmanaged.txt');
    writeFileSync(unmanaged, 'preserve-this-file');
    const report = publish(created, proofDir, storyboardPath);
    expect(readFileSync(unmanaged, 'utf8')).toBe('preserve-this-file');
    expect(report.afterRoot.find((entry) => entry.file === 'unmanaged.txt')).toEqual({
      file: 'unmanaged.txt',
      bytes: 18,
      sha256: sha256Hex(readFileSync(unmanaged)),
    });
    expect(verify(proofDir, storyboardPath).afterRoot).toEqual(report.afterRoot);
  });

  it('rejects non-PNG removal policy entries before moving any root file', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    writeFileSync(join(proofDir, 'unmanaged.txt'), 'do-not-delete');
    writePolicy(proofDir, ['old.png', 'unmanaged.txt']);
    const before = rootSnapshot(proofDir);
    expect(() => publish(created, proofDir, storyboardPath)).toThrow('unsafe approved removal');
    expect(rootSnapshot(proofDir)).toEqual(before);
    expect(readFileSync(join(proofDir, 'unmanaged.txt'), 'utf8')).toBe('do-not-delete');
    expect(backupDirectories(proofDir)).toEqual([]);
  });

  it('rejects a symlinked staged run without touching the published root', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    const externalRoot = makeRoot();
    const external = createEvidenceRun(externalRoot, ['04-scene', '04b-scene'], {
      runId: 'run-link',
      distIntegrity: { ...TEST_DIST_INTEGRITY, snapshotRunId: 'run-link' },
    });
    const link = join(proofDir, 'tmp', 'run-link');
    symlinkSync(external.runDir, link);
    const before = rootSnapshot(proofDir);
    expect(() => publishProofRun({ runDir: link, proofDir, storyboardPath, provenanceReader })).toThrow(/real directory|symlinked parent/);
    expect(rootSnapshot(proofDir)).toEqual(before);
    expect(backupDirectories(proofDir)).toEqual([]);
  });

  it('rejects a symlinked staged parent without touching the published root', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    const externalRoot = makeRoot();
    const external = createEvidenceRun(externalRoot);
    const parentLink = join(proofDir, 'tmp', 'linked-parent');
    symlinkSync(join(externalRoot, 'tmp'), parentLink);
    const before = rootSnapshot(proofDir);
    expect(() => publishProofRun({ runDir: join(parentLink, external.runId), proofDir, storyboardPath, provenanceReader })).toThrow(/real directory|symlinked parent/);
    expect(rootSnapshot(proofDir)).toEqual(before);
    expect(backupDirectories(proofDir)).toEqual([]);
  });

  it('rejects symlinked staging/backup and published roots', () => {
    const stagingRoot = makeRoot();
    const stagingProof = createOldRoot(stagingRoot);
    const staged = createEvidenceRun(stagingProof);
    const stagingStoryboard = writeStoryboard(stagingRoot, ['04-scene', '04b-scene']);
    const realTemporary = join(stagingRoot, 'tmp-real');
    renameSync(join(stagingProof, 'tmp'), realTemporary);
    symlinkSync(realTemporary, join(stagingProof, 'tmp'));
    expect(() => publish(staged, stagingProof, stagingStoryboard)).toThrow(/real directory|symlinked parent/);
    const publishedRoot = makeRoot();
    const actualProof = createOldRoot(publishedRoot);
    const created = createEvidenceRun(actualProof);
    const storyboardPath = writeStoryboard(publishedRoot, ['04-scene', '04b-scene']);
    const proofLink = join(publishedRoot, 'proof-link');
    symlinkSync(actualProof, proofLink);
    expect(() => publishProofRun({ runDir: created.runDir, proofDir: proofLink, storyboardPath, provenanceReader })).toThrow(/real directory|symlinked parent/);
  });

  it.each([
    ['old.png', /root entry changed|rollback failed/],
    ['a11y-report.json', /preserved root file changed|rollback failed/],
  ])('detects mutation between individual backup moves for %s', (target, expected) => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    moveFault.enabled = true;
    moveFault.afterRename = 1;
    moveFault.file = join(proofDir, target);
    moveFault.content = 'concurrent-move-mutation';
    expect(() => publish(created, proofDir, storyboardPath)).toThrow(expected);
    expect(readFileSync(moveFault.file, 'utf8')).toBe('concurrent-move-mutation');
    expect(backupDirectories(proofDir)).toHaveLength(1);
  });

  it.each(['concurrent.log', 'concurrent.txt'])('does not adopt a new root file during the deep evidence audit for %s', (filename) => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    let calls = 0;
    const reader = () => {
      calls += 1;
      if (calls === 6) writeFileSync(join(proofDir, filename), 'created-during-deep-audit');
      return TEST_PROVENANCE;
    };
    expect(() => publish(created, proofDir, storyboardPath, reader)).toThrow(/post-evidence-audit root inventory changed|rollback failed/);
    expect(readFileSync(join(proofDir, filename), 'utf8')).toBe('created-during-deep-audit');
    expect(backupDirectories(proofDir)).toHaveLength(1);
  });

  it.each(['.stale.publish-tmp', 'summary.json.123.tmp'])('rejects stale temporary entries during final verification for %s', (filename) => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    publish(created, proofDir, storyboardPath);
    writeFileSync(join(proofDir, filename), 'stale-temporary');
    expect(() => verify(proofDir, storyboardPath)).toThrow('temporary entry remains');
  });

  it('re-hashes the backup before deletion and preserves it after a late mutation', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    let calls = 0;
    let backupDir = null;
    const reader = () => {
      calls += 1;
      if (calls === 9) {
        const temporaryRoot = join(proofDir, 'tmp');
        const backupName = readdirSync(temporaryRoot).find((name) => name.startsWith('publish-backup-') && !name.endsWith('-delete'));
        backupDir = join(temporaryRoot, backupName);
        writePng(backupDir, 'old.png', 'late-backup-mutation');
      }
      return TEST_PROVENANCE;
    };
    expect(() => publish(created, proofDir, storyboardPath, reader)).toThrow('published but backup preserved');
    expect(backupDir).not.toBeNull();
    expect(existsSync(backupDir)).toBe(true);
    expect(() => verify(proofDir, storyboardPath)).not.toThrow();
  });

  it('rejects re-signed receipt count mutations', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    publish(created, proofDir, storyboardPath);
    const receiptPath = join(proofDir, 'publication.json');
    const statusPath = join(proofDir, 'publication-status.json');
    const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
    receipt.rootPngFiles = 999;
    writeFileSync(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`);
    const status = JSON.parse(readFileSync(statusPath, 'utf8'));
    status.publicationSha256 = sha256Hex(readFileSync(receiptPath));
    writeFileSync(statusPath, `${JSON.stringify(status, null, 2)}\n`);
    expect(() => verify(proofDir, storyboardPath)).toThrow('publication capture counts');
  });

  it('verifies legitimate publisher outputs and rejects post-publication documentation edits through real Git', () => {
    const repository = makeRoot();
    const git = (args) => execFileSync('git', args, { cwd: repository, encoding: 'utf8' }).trim();
    git(['init', '-q']);
    git(['config', 'user.email', 'proof-fixture@example.com']);
    git(['config', 'user.name', 'Proof Fixture']);
    mkdirSync(join(repository, 'src'), { recursive: true });
    mkdirSync(join(repository, 'dist', 'assets'), { recursive: true });
    mkdirSync(join(repository, 'plan'), { recursive: true });
    mkdirSync(join(repository, 'research'), { recursive: true });
    writeFileSync(join(repository, '.gitignore'), 'dist\nproof/tmp\n');
    writeFileSync(join(repository, 'package.json'), '{"private":true}\n');
    writeFileSync(join(repository, 'src', 'fixture.ts'), 'export const fixture = true;\n');
    writeFileSync(join(repository, 'dist', 'index.html'), '<html>fixture</html>\n');
    writeFileSync(join(repository, 'dist', 'assets', 'app.js'), 'console.log("fixture");\n');
    const documentation = new Map([
      ['README.md', 'original readme\n'],
      ['plan/note.md', 'original plan\n'],
      ['research/note.md', 'original research\n'],
    ]);
    for (const [path, bytes] of documentation) writeFileSync(join(repository, path), bytes);
    const proofDir = createOldRoot(repository);
    const storyboardPath = writeStoryboard(repository, ['04-scene', '04b-scene']);
    git(['add', '-A']);
    git(['commit', '-qm', 'clean proof fixture']);
    const recorded = readCurrentProvenance(repository);
    expect(recorded.workingTreeDirty).toBe(false);
    const created = createEvidenceRun(proofDir, ['04-scene', '04b-scene'], {
      provenance: recorded,
      distIntegrity: {
        ...TEST_DIST_INTEGRITY,
        snapshotRunId: TEST_RUN_ID,
        initialDistManifestSha256: recorded.distManifestSha256,
        finalDistManifestSha256: recorded.distManifestSha256,
        filesystemManifestSha256: recorded.distManifestSha256,
      },
    });
    const reader = (allowedDirtyPaths = []) => readCurrentProvenance(repository, {
      allowedDirtyPaths: allowedDirtyPaths.map((path) => relative(repository, path).split('\\').join('/')),
    });
    const report = publishProofRun({ runDir: created.runDir, proofDir, storyboardPath, provenanceReader: reader });
    expect(report.rootPngFiles).toBe(2);
    expect(report.afterRoot.some((entry) => entry.file === 'a11y-report.json')).toBe(true);
    expect(report.afterRoot.some((entry) => entry.file === 'publication-policy.json')).toBe(true);
    expect(git(['status', '--porcelain=v1', '--untracked-files=all']).length).toBeGreaterThan(0);
    const verified = readPublicationEvidence({ proofDir, storyboardPath, provenanceReader: reader });
    expect(verified.core.runId).toBe(created.runId);
    expect(verified.status.status).toBe('complete');
    expect(existsSync(join(proofDir, 'tmp', 'publish.lock'))).toBe(false);
    for (const [path, original] of documentation) {
      writeFileSync(join(repository, path), 'post-publication edit\n');
      expect(() => readPublicationEvidence({ proofDir, storyboardPath, provenanceReader: reader })).toThrow(`unexpected=["${path}"]`);
      writeFileSync(join(repository, path), original);
    }
    expect(() => readPublicationEvidence({ proofDir, storyboardPath, provenanceReader: reader })).not.toThrow();
  });

  it('detects receipt, platform and storyboard tampering after publication', () => {
    for (const mode of ['receipt', 'platform', 'storyboard']) {
      const root = makeRoot();
      const proofDir = createOldRoot(root);
      const created = createEvidenceRun(proofDir);
      const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
      publish(created, proofDir, storyboardPath);
      if (mode === 'receipt') {
        const path = join(proofDir, 'publication.json');
        const receipt = JSON.parse(readFileSync(path, 'utf8'));
        receipt.rootPngFiles = 999;
        writeFileSync(path, JSON.stringify(receipt));
      } else if (mode === 'platform') {
        writeFileSync(join(proofDir, 'platform', 'raw', 'evidence.log'), 'tampered-platform');
      } else {
        writeFileSync(storyboardPath, '`proof/missing.png`');
      }
      expect(() => verify(proofDir, storyboardPath)).toThrow(mode === 'receipt' ? 'receipt hash' : `${mode}Sha256 mismatch`);
    }
  });

  it('detects post-publication PNG tampering through the bound root evidence', () => {
    const root = makeRoot();
    const proofDir = createOldRoot(root);
    const created = createEvidenceRun(proofDir);
    const storyboardPath = writeStoryboard(root, ['04-scene', '04b-scene']);
    publish(created, proofDir, storyboardPath);
    writePng(proofDir, '04-scene.png', 'post-publication-tampering');
    expect(() => readProofEvidence(proofDir, { publishedRoot: proofDir })).toThrow('manifest does not match fresh artifact bytes');
    expect(() => verify(proofDir, storyboardPath)).toThrow('manifest does not match fresh artifact bytes');
  });

  it('deletes a backup only after positive exact rollback verification', () => {
    const source = readFileSync(new URL('../scripts/proof-publish.mjs', import.meta.url), 'utf8');
    expect(source).toContain('rollbackVerified = true');
    expect(source).toContain('if (!committed && rollbackVerified) {');
    expect(source).toContain('assertNoTemporaryEntries(resolvedProof)');
    expect(source).not.toContain('preserveBackup');
  });
});
