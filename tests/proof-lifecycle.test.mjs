import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { runProofLifecycle } from '../scripts/proof-lifecycle.mjs';

const harness = (options = {}) => {
  const events = [];
  const failures = [];
  const errors = {
    start: new Error('start failed'),
    run: new Error('run failed'),
    cleanup: new Error('cleanup failed'),
    onEvidence: new Error('evidence callback failed'),
    writeEvidence: new Error('evidence write failed'),
    writeFailure: new Error('status write failed'),
  };
  const state = { outcome: null };
  const dependencies = {
    start: async () => {
      events.push('start');
      if (options.startError) throw errors.start;
    },
    run: async () => {
      events.push('run');
      if (options.runError) throw errors.run;
      state.outcome = {
        runStatus: 'complete',
        summary: { consoleErrors: options.runStatus === 'failed' ? ['game error'] : [], overflow: [] },
      };
      return state.outcome;
    },
    cleanup: async () => {
      events.push('cleanup');
      if (options.lateConsoleError) state.outcome.summary.consoleErrors.push('late cleanup error');
      if (options.lateOverflow) state.outcome.summary.overflow.push({ name: 'late-overflow' });
      if (options.cleanupError) throw errors.cleanup;
    },
    statusFor: (outcome) => {
      events.push('statusFor');
      if (options.invalidStatus) return 'invalid';
      return outcome.summary.consoleErrors.length === 0 && outcome.summary.overflow.length === 0 ? 'complete' : 'failed';
    },
    onEvidence: async () => {
      events.push('onEvidence');
      if (options.onEvidenceError) throw errors.onEvidence;
    },
    writeEvidence: async (outcome, status) => {
      events.push('writeEvidence');
      if (options.writeEvidenceError) throw errors.writeEvidence;
      return { status, summary: { status } };
    },
    writeFailure: async (error) => {
      events.push('writeFailure');
      failures.push(error);
      if (options.writeFailureError) throw errors.writeFailure;
    },
    onFailure: async () => {
      events.push('onFailure');
    },
  };
  return { events, failures, errors, dependencies, state };
};

const rejection = async (promise) => {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('expected promise to reject');
};

describe('runProofLifecycle', () => {
  it('performs every callback before the final commit and leaves writeEvidence last', async () => {
    const h = harness();
    const result = await runProofLifecycle(h.dependencies);
    expect(result.status).toBe('complete');
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'statusFor', 'onEvidence', 'writeEvidence']);
    expect(h.failures).toEqual([]);
  });

  it('marks startup failure and still attempts cleanup', async () => {
    const h = harness({ startError: true });
    const result = await runProofLifecycle(h.dependencies);
    expect(result.status).toBe('failed');
    expect(result.error).toBe(h.errors.start);
    expect(h.events).toEqual(['start', 'cleanup', 'writeFailure', 'onFailure']);
    expect(h.failures).toEqual([h.errors.start]);
  });

  it('never writes complete evidence when cleanup rejects', async () => {
    const h = harness({ cleanupError: true });
    const result = await runProofLifecycle(h.dependencies);
    expect(result.status).toBe('failed');
    expect(result.error).toBe(h.errors.cleanup);
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'writeFailure', 'onFailure']);
    expect(h.events).not.toContain('writeEvidence');
  });

  it.each(['lateConsoleError', 'lateOverflow'])('computes failed status after a non-throwing %s during cleanup', async (option) => {
    const h = harness({ [option]: true });
    const result = await runProofLifecycle(h.dependencies);
    expect(h.state.outcome.runStatus).toBe('complete');
    expect(result.status).toBe('failed');
    expect(result.written.summary.status).toBe('failed');
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'statusFor', 'onEvidence', 'writeEvidence']);
    expect(h.failures).toEqual([]);
  });

  it('handles callback failure before any complete evidence is written', async () => {
    const h = harness({ onEvidenceError: true });
    const result = await runProofLifecycle(h.dependencies);
    expect(result.status).toBe('failed');
    expect(result.error).toBe(h.errors.onEvidence);
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'statusFor', 'onEvidence', 'writeFailure', 'onFailure']);
    expect(h.events).not.toContain('writeEvidence');
  });

  it('propagates combined callback and invalidation failure without a post-commit path', async () => {
    const h = harness({ onEvidenceError: true, writeFailureError: true });
    const error = await rejection(runProofLifecycle(h.dependencies));
    expect(error).toBeInstanceOf(AggregateError);
    expect(error.errors).toEqual([h.errors.onEvidence, h.errors.writeFailure]);
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'statusFor', 'onEvidence', 'writeFailure', 'onFailure']);
    expect(h.events).not.toContain('writeEvidence');
  });

  it('preserves both run and cleanup failures in an AggregateError', async () => {
    const h = harness({ runError: true, cleanupError: true });
    const result = await runProofLifecycle(h.dependencies);
    expect(result.status).toBe('failed');
    expect(result.error).toBeInstanceOf(AggregateError);
    expect(result.error.errors).toEqual([h.errors.run, h.errors.cleanup]);
    expect(h.failures).toEqual([result.error]);
  });

  it('returns failed game evidence without converting it to an exception', async () => {
    const h = harness({ runStatus: 'failed' });
    const result = await runProofLifecycle(h.dependencies);
    expect(result.status).toBe('failed');
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'statusFor', 'onEvidence', 'writeEvidence']);
    expect(h.failures).toEqual([]);
  });

  it('rejects invalid status before callbacks or commit', async () => {
    const h = harness({ invalidStatus: true });
    const result = await runProofLifecycle(h.dependencies);
    expect(result.status).toBe('failed');
    expect(result.error.message).toBe('evidence status is invalid');
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'statusFor', 'writeFailure', 'onFailure']);
  });

  it('propagates a failure-status write error alongside the original failure', async () => {
    const h = harness({ startError: true, writeFailureError: true });
    const error = await rejection(runProofLifecycle(h.dependencies));
    expect(error).toBeInstanceOf(AggregateError);
    expect(error.errors).toEqual([h.errors.start, h.errors.writeFailure]);
    expect(h.events).toEqual(['start', 'cleanup', 'writeFailure', 'onFailure']);
  });

  it('propagates commit errors to the outer handler instead of catching them after commit', async () => {
    const h = harness({ writeEvidenceError: true });
    const error = await rejection(runProofLifecycle(h.dependencies));
    expect(error).toBe(h.errors.writeEvidence);
    expect(h.events).toEqual(['start', 'run', 'cleanup', 'statusFor', 'onEvidence', 'writeEvidence']);
    expect(h.failures).toEqual([]);
  });

  it('wires the real proof through post-cleanup status and a final commit outside the catch', () => {
    const source = readFileSync(new URL('../scripts/proof.mjs', import.meta.url), 'utf8');
    expect(source).toContain('runProofLifecycle({');
    expect(source).toContain('start: startPreview');
    expect(source).toContain('cleanup: cleanupProof');
    expect(source).toContain('statusFor: finalizeProofStatus');
    expect(source).toContain('createDistSnapshot({ sourceRoot: ROOT, snapshotRoot: OUT })');
    expect(source).toContain('configFile: false');
    expect(source).toContain('createDistMiddleware(distSnapshot');
    expect(source).toContain('proof-immutable-dist');
    expect(source).toContain('normalizeProofBase(process.env.VITE_BASE');
    expect(source).toContain('BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}${proofBase}`');
    expect(source).toContain('writeEvidence: (outcome, status) => writeProofRunEvidence({');
    expect(source).not.toContain('const runStatus =');
    expect(source).not.toContain('const server = await preview');
    expect(source).not.toContain('main()\n  .catch');
  });
});
