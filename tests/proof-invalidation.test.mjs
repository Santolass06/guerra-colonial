import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const flags = vi.hoisted(() => ({ failFinalStatus: false, failRemove: false, statusRenames: 0 }));
vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    renameSync: (source, destination) => {
      if (flags.failFinalStatus && String(destination).endsWith('run-status.json')) {
        flags.statusRenames += 1;
        if (flags.statusRenames === 2) throw new Error('injected final complete-status rename failure');
      }
      return actual.renameSync(source, destination);
    },
    rmSync: (...args) => {
      if (flags.failRemove) throw new Error('injected post-commit cleanup failure');
      return actual.rmSync(...args);
    },
  };
});

import { readProofEvidence, writeProofRunEvidence } from '../scripts/proof-artifacts.mjs';
import { TEST_DIST_INTEGRITY, TEST_PROVENANCE, createEvidenceRun } from './proof-evidence-helpers.mjs';

const temporaryDirectories = [];

afterEach(() => {
  flags.failFinalStatus = false;
  flags.failRemove = false;
  flags.statusRenames = 0;
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('atomic evidence commit', () => {
  it('keeps the initial failed marker readable as non-complete when the final complete rename fails', () => {
    const root = mkdtempSync(join(tmpdir(), 'gc-proof-invalidation-'));
    temporaryDirectories.push(root);
    const created = createEvidenceRun(root);
    expect(() => readProofEvidence(created.runDir)).not.toThrow();
    flags.failFinalStatus = true;
    flags.statusRenames = 0;
    let failure = null;
    try {
      writeProofRunEvidence({
        runDir: created.runDir,
        runId: created.runId,
        startedAt: created.startedAt,
        status: 'complete',
        manifest: created.manifest,
        summary: {
          shots: 2,
          scenes: 1,
          altEvents: [],
          artifacts: created.manifest.summary,
          distIntegrity: TEST_DIST_INTEGRITY,
          provenance: TEST_PROVENANCE,
          log: created.logLines,
          consoleErrors: [],
          overflow: [],
        },
      });
    } catch (error) {
      failure = error;
    }
    expect(failure).toBeInstanceOf(Error);
    expect(flags.statusRenames).toBe(2);
    const status = JSON.parse(readFileSync(join(created.runDir, 'run-status.json'), 'utf8'));
    expect(status.status).toBe('failed');
    expect(status.error).toBe('evidence write in progress');
    expect(() => readProofEvidence(created.runDir)).toThrow('proof run is not complete: failed');
  });

  it('has no fallible temporary cleanup after the final complete rename', () => {
    const root = mkdtempSync(join(tmpdir(), 'gc-proof-invalidation-'));
    temporaryDirectories.push(root);
    const created = createEvidenceRun(root);
    flags.failRemove = true;
    const written = writeProofRunEvidence({
      runDir: created.runDir,
      runId: created.runId,
      startedAt: created.startedAt,
      status: 'complete',
      manifest: created.manifest,
      summary: {
        shots: 2,
        scenes: 1,
        altEvents: [],
        artifacts: created.manifest.summary,
        distIntegrity: TEST_DIST_INTEGRITY,
        provenance: TEST_PROVENANCE,
        log: created.logLines,
        consoleErrors: [],
        overflow: [],
      },
    });
    expect(written.status).toBe('complete');
    expect(() => readProofEvidence(created.runDir)).not.toThrow();
  });
});
