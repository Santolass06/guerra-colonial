import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import {
  assertCompletePng,
  auditProofArtifacts,
  jsonBytes,
  parseCaptureLog,
  readProofEvidence,
  sha256Hex,
  writeProofRunFailure,
} from '../scripts/proof-artifacts.mjs';
import {
  TEST_DIST_INTEGRITY,
  TEST_PROVENANCE,
  TEST_RUN_ID,
  TEST_STARTED_AT,
  captureLine,
  createEvidenceRun,
  fixtureCrc32,
  makePng,
  writePng,
} from './proof-evidence-helpers.mjs';

const temporaryDirectories = [];
const makeProofDir = () => {
  const directory = mkdtempSync(join(tmpdir(), 'gc-proof-artifacts-'));
  temporaryDirectories.push(directory);
  return directory;
};
const audit = (proofDir, logLines) => auditProofArtifacts({ proofDir, logLines, runId: TEST_RUN_ID, startedAt: TEST_STARTED_AT });

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('parseCaptureLog', () => {
  it('parses every capture with its event id, coordinates and image status', () => {
    const captures = parseCaptureLog([
      'scene: example',
      captureLine('05-briefing-1961-I'),
      captureLine('15b-epilogue-full', 'fullPage; image wait skipped and below-fold images not awaited'),
    ]);
    expect(captures).toEqual([
      {
        id: '05-briefing-1961-I',
        file: '05-briefing-1961-I.png',
        captureScroll: { x: 0, y: 12 },
        restoredScroll: { x: 0, y: 4 },
        imageStatus: 'visible viewport images ready',
      },
      {
        id: '15b-epilogue-full',
        file: '15b-epilogue-full.png',
        captureScroll: { x: 0, y: 12 },
        restoredScroll: { x: 0, y: 4 },
        imageStatus: 'fullPage; image wait skipped and below-fold images not awaited',
      },
    ]);
  });

  it('rejects duplicate, unsafe, unparsed, leading-whitespace and missing records', () => {
    expect(() => parseCaptureLog([captureLine('04-scene'), captureLine('04-scene')])).toThrow('duplicate proof capture name');
    expect(() => parseCaptureLog([captureLine('../04-scene')])).toThrow('unsafe proof capture name');
    expect(() => parseCaptureLog(['capture broken'])).toThrow('unparsed proof capture log line 1');
    expect(() => parseCaptureLog([`  ${captureLine('04-scene')}`])).toThrow('unparsed proof capture log line 1');
    expect(() => parseCaptureLog(['scene: no captures'])).toThrow('contains no captures');
  });
});

describe('assertCompletePng', () => {
  it('uses independent standard CRC vectors and accepts a real proof PNG', () => {
    expect(fixtureCrc32(Buffer.from('123456789'))).toBe(0xcbf43926);
    expect(fixtureCrc32(Buffer.from('IEND'))).toBe(0xae426082);
    const real = readFileSync(new URL('../proof/01-start.png', import.meta.url));
    expect(() => assertCompletePng(real, '01-start.png')).not.toThrow();
  });
});

describe('auditProofArtifacts', () => {
  it('accepts exactly the fresh root PNG set and records bound bytes and SHA-256', () => {
    const proofDir = makeProofDir();
    const first = writePng(proofDir, '04-scene.png', 'first');
    const second = writePng(proofDir, '04b-scene.png', 'second');
    mkdirSync(join(proofDir, 'platform'));
    writePng(join(proofDir, 'platform'), 'old-platform.png');
    const manifest = audit(proofDir, [captureLine('04-scene'), captureLine('04b-scene')]);
    expect(manifest.runId).toBe(TEST_RUN_ID);
    expect(manifest.startedAt).toBe(TEST_STARTED_AT);
    expect(manifest.summary).toEqual({ captureEvents: 2, uniqueCaptureNames: 2, rootPngFiles: 2 });
    expect(manifest.captures.map(({ id, file, bytes }) => ({ id, file, bytes }))).toEqual([
      { id: '04-scene', file: '04-scene.png', bytes: first.length },
      { id: '04b-scene', file: '04b-scene.png', bytes: second.length },
    ]);
    expect(manifest.captures[0].sha256).toHaveLength(64);
    expect(manifest.captures[1].sha256).toHaveLength(64);
  });

  it('rejects missing, stale and duplicate captures', () => {
    const missingDir = makeProofDir();
    writePng(missingDir, '04-scene.png');
    expect(() => audit(missingDir, [captureLine('04-scene'), captureLine('04b-scene')])).toThrow('missing=["04b-scene.png"]');
    const staleDir = makeProofDir();
    writePng(staleDir, '04-scene.png');
    writePng(staleDir, 'stale.png');
    expect(() => audit(staleDir, [captureLine('04-scene')])).toThrow('unexpected=["stale.png"]');
    expect(() => audit(staleDir, [captureLine('04-scene'), captureLine('04-scene')])).toThrow('duplicate proof capture name');
  });

  it('rejects corrupt, truncated, signature-only, no-IDAT, bad-CRC and trailing-byte PNGs', () => {
    const badCrc = makePng();
    badCrc[badCrc.length - 1] ^= 1;
    for (const bytes of [
      Buffer.from('not-a-png'),
      makePng().subarray(0, 20),
      makePng().subarray(0, 8),
      makePng('no-idat', { includeIdat: false }),
      badCrc,
      Buffer.concat([makePng(), Buffer.from('trailing')]),
    ]) {
      const proofDir = makeProofDir();
      writeFileSync(join(proofDir, '04-scene.png'), bytes);
      expect(() => audit(proofDir, [captureLine('04-scene')])).toThrow('not a complete PNG');
    }
  });

  it('rejects directory and symlink entries named as PNGs', () => {
    const directoryDir = makeProofDir();
    mkdirSync(join(directoryDir, '04-scene.png'));
    expect(() => audit(directoryDir, [captureLine('04-scene')])).toThrow('not a regular file');
    const symlinkDir = makeProofDir();
    writeFileSync(join(symlinkDir, 'target'), makePng());
    symlinkSync(join(symlinkDir, 'target'), join(symlinkDir, '04-scene.png'));
    expect(() => audit(symlinkDir, [captureLine('04-scene')])).toThrow('not a regular file');
  });
});

describe('proof run evidence', () => {
  it('round-trips a complete run with matching identities and hashes', () => {
    const root = makeProofDir();
    const created = createEvidenceRun(root);
    const evidence = readProofEvidence(created.runDir);
    expect(evidence.runId).toBe(TEST_RUN_ID);
    expect(evidence.startedAt).toBe(TEST_STARTED_AT);
    expect(evidence.status.status).toBe('complete');
    expect(evidence.manifest.summary).toEqual({ captureEvents: 2, uniqueCaptureNames: 2, rootPngFiles: 2 });
  });

  it('rejects complete evidence with unstable dist integrity at write and read time', () => {
    const writerRoot = makeProofDir();
    expect(() => createEvidenceRun(writerRoot, ['04-scene', '04b-scene'], { distIntegrity: { ...TEST_DIST_INTEGRITY, snapshotUnchanged: false } })).toThrow('stable dist/source integrity');
    const readerRoot = makeProofDir();
    const created = createEvidenceRun(readerRoot);
    const summaryPath = join(created.runDir, 'summary.json');
    const statusPath = join(created.runDir, 'run-status.json');
    const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
    summary.distIntegrity = { ...summary.distIntegrity, mutationEvents: [{ scope: 'snapshot', eventType: 'change' }] };
    writeFileSync(summaryPath, jsonBytes(summary));
    const status = JSON.parse(readFileSync(statusPath, 'utf8'));
    status.summarySha256 = sha256Hex(readFileSync(summaryPath));
    writeFileSync(statusPath, jsonBytes(status));
    expect(() => readProofEvidence(created.runDir)).toThrow('stable dist/source integrity');
  });

  it('rejects re-signed provenance and dist-integrity hash mismatches', () => {
    const writerRoot = makeProofDir();
    expect(() => createEvidenceRun(writerRoot, ['04-scene', '04b-scene'], { provenance: { ...TEST_PROVENANCE, distManifestSha256: 'different-build' } })).toThrow('stable dist/source integrity');
    const readerRoot = makeProofDir();
    const created = createEvidenceRun(readerRoot);
    const summaryPath = join(created.runDir, 'summary.json');
    const statusPath = join(created.runDir, 'run-status.json');
    const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
    summary.provenance = { ...summary.provenance, distManifestSha256: 'different-build' };
    writeFileSync(summaryPath, jsonBytes(summary));
    const status = JSON.parse(readFileSync(statusPath, 'utf8'));
    status.summarySha256 = sha256Hex(readFileSync(summaryPath));
    writeFileSync(statusPath, jsonBytes(status));
    expect(() => readProofEvidence(created.runDir)).toThrow('stable dist/source integrity');
  });

  it('binds staged directory names and limits the published-root exception to the exact resolved root', () => {
    const renamedRoot = makeProofDir();
    const renamed = createEvidenceRun(renamedRoot);
    const renamedPath = join(renamedRoot, 'tmp', 'renamed');
    renameSync(renamed.runDir, renamedPath);
    expect(() => readProofEvidence(renamedPath)).toThrow('directory/runId mismatch');
    const root = makeProofDir();
    const created = createEvidenceRun(root);
    const stagedProof = join(root, 'tmp', 'proof');
    renameSync(created.runDir, stagedProof);
    expect(() => readProofEvidence(stagedProof)).toThrow('directory/runId mismatch');
    const unrelatedRoot = join(root, 'unrelated');
    mkdirSync(unrelatedRoot);
    expect(() => readProofEvidence(stagedProof, { publishedRoot: unrelatedRoot })).toThrow('directory/runId mismatch');
    const publishedRoot = join(root, 'proof');
    renameSync(stagedProof, publishedRoot);
    expect(() => readProofEvidence(publishedRoot)).toThrow('directory/runId mismatch');
    expect(() => readProofEvidence(publishedRoot, { publishedRoot: root })).toThrow('directory/runId mismatch');
    expect(() => readProofEvidence(publishedRoot, { publishedRoot: publishedRoot })).not.toThrow();
  });

  it('invalidates a prior success when a later failure is recorded', () => {
    const root = makeProofDir();
    const created = createEvidenceRun(root);
    writeProofRunFailure({ runDir: created.runDir, runId: created.runId, startedAt: created.startedAt, error: new Error('later failure') });
    expect(() => readProofEvidence(created.runDir)).toThrow('proof run is not complete: failed');
  });

  it('rejects same-name byte tampering and manifest tampering', () => {
    const byteRoot = makeProofDir();
    const byteRun = createEvidenceRun(byteRoot);
    writePng(byteRun.runDir, '04-scene.png', 'same-name-tampering');
    expect(() => readProofEvidence(byteRun.runDir)).toThrow('manifest does not match fresh artifact bytes');
    const manifestRoot = makeProofDir();
    const manifestRun = createEvidenceRun(manifestRoot);
    const manifestPath = join(manifestRun.runDir, 'capture-manifest.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    manifest.captures[0].bytes += 1;
    writeFileSync(manifestPath, JSON.stringify(manifest));
    expect(() => readProofEvidence(manifestRun.runDir)).toThrow('manifest hash does not match');
  });

  it('rejects re-signed summary count mismatches', () => {
    const root = makeProofDir();
    const created = createEvidenceRun(root, ['04-scene', '04b-scene'], { summaryOverrides: { shots: 999 } });
    expect(() => readProofEvidence(created.runDir)).toThrow('summary counts do not match');
  });
});

describe('atomic temporary files', () => {
  it('does not overwrite the target of a pre-existing temporary symlink', () => {
    const root = makeProofDir();
    const target = join(root, 'outside-target');
    writeFileSync(target, 'do-not-overwrite');
    const statusPath = join(root, 'run-status.json');
    const temporary = `${statusPath}.${process.pid}.tmp`;
    symlinkSync(target, temporary);
    expect(() => writeProofRunFailure({ runDir: root, runId: TEST_RUN_ID, startedAt: TEST_STARTED_AT, error: new Error('blocked') })).toThrow();
    expect(readFileSync(target, 'utf8')).toBe('do-not-overwrite');
    expect(lstatSync(temporary).isSymbolicLink()).toBe(true);
  });
});

describe('late failure invalidation', () => {
  it.each(['consoleErrors', 'overflow'])('rejects complete writer and re-signed reader evidence with %s', (field) => {
    const writerRoot = makeProofDir();
    const value = field === 'consoleErrors' ? ['late cleanup error'] : [{ name: 'late-overflow' }];
    expect(() => createEvidenceRun(writerRoot, ['04-scene', '04b-scene'], { summaryOverrides: { [field]: value } })).toThrow('complete proof evidence requires zero');
    const readerRoot = makeProofDir();
    const created = createEvidenceRun(readerRoot);
    const summaryPath = join(created.runDir, 'summary.json');
    const statusPath = join(created.runDir, 'run-status.json');
    const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
    summary[field] = value;
    writeFileSync(summaryPath, jsonBytes(summary));
    const status = JSON.parse(readFileSync(statusPath, 'utf8'));
    status.summarySha256 = sha256Hex(readFileSync(summaryPath));
    writeFileSync(statusPath, jsonBytes(status));
    expect(() => readProofEvidence(created.runDir)).toThrow('complete proof run contains console errors or overflow');
  });

  it('removes the active status when the failed-status write itself is obstructed', () => {
    const root = makeProofDir();
    const created = createEvidenceRun(root);
    expect(() => readProofEvidence(created.runDir)).not.toThrow();
    const temporary = join(created.runDir, `run-status.json.${process.pid}.tmp`);
    symlinkSync(tmpdir(), temporary);
    let failure = null;
    try {
      writeProofRunFailure({ runDir: created.runDir, runId: created.runId, startedAt: created.startedAt, error: new Error('callback failed') });
    } catch (error) {
      failure = error;
    }
    expect(failure).toBeInstanceOf(Error);
    expect(failure).not.toBeInstanceOf(AggregateError);
    expect(existsSync(join(created.runDir, 'run-status.json'))).toBe(false);
    expect(existsSync(join(created.runDir, 'summary.json'))).toBe(true);
    expect(() => readProofEvidence(created.runDir)).toThrow('invalid proof evidence');
  });
});

describe('proof artifact integration', () => {
  it('uses unique staging, an ephemeral port and bound evidence instead of direct-root writes', () => {
    const source = readFileSync(new URL('../scripts/proof.mjs', import.meta.url), 'utf8');
    expect(source).toContain('createProofStaging(ROOT)');
    expect(source).toContain("preview: { host: '127.0.0.1', port: 0, strictPort: true }");
    expect(source).toContain('auditProofArtifacts({ proofDir: OUT, logLines: log, runId: RUN_ID, startedAt: STARTED_AT })');
    expect(source).toContain('writeProofRunEvidence({');
    expect(source).toContain('writeFailure: (error) => writeProofRunFailure({ runDir: OUT, runId: RUN_ID, startedAt: STARTED_AT, error })');
    expect(source).not.toContain('const PORT = 4173');
    expect(source).not.toContain('server.kill');
    expect(source).not.toContain('writeFileSync(`${OUT}/summary.json`');
  });
});
