import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUDGETS, evaluateSmoke, readDistAssets, summarizeSamples } from '../scripts/performance-smoke.mjs';

const healthyInput = () => ({
  coldStartsMs: [1200, 1300, 1100],
  actionResponsesMs: [12, 15, 11, 14, 13],
  consoleErrors: [],
});

describe('summarizeSamples', () => {
  it('returns null stats when there are no samples', () => {
    expect(summarizeSamples([])).toEqual({ count: 0, minMs: null, maxMs: null, meanMs: null });
  });

  it('computes count, min, max and mean over unsorted samples', () => {
    expect(summarizeSamples([1300, 1100, 1200])).toEqual({ count: 3, minMs: 1100, maxMs: 1300, meanMs: 1200 });
  });

  it('handles a single sample', () => {
    expect(summarizeSamples([42.5])).toEqual({ count: 1, minMs: 42.5, maxMs: 42.5, meanMs: 42.5 });
  });
});

describe('evaluateSmoke', () => {
  it('passes a healthy run and summarizes both measurement groups', () => {
    const result = evaluateSmoke(healthyInput());
    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
    expect(result.budgets).toEqual(DEFAULT_BUDGETS);
    expect(result.coldStart).toEqual({ count: 3, minMs: 1100, maxMs: 1300, meanMs: 1200 });
    expect(result.actionResponse).toEqual({ count: 5, minMs: 11, maxMs: 15, meanMs: 13 });
    expect(result.consoleErrorCount).toBe(0);
  });

  it('accepts samples just under each budget', () => {
    const result = evaluateSmoke({
      coldStartsMs: [4999.99, 1, 2],
      actionResponsesMs: [99.99, 1, 2, 3, 4],
      consoleErrors: [],
    });
    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
  });

  it('fails a cold start at exactly 5000 ms because budgets are strict less-than', () => {
    const result = evaluateSmoke({ ...healthyInput(), coldStartsMs: [1200, 5000, 1100] });
    expect(result.ok).toBe(false);
    expect(result.violations).toEqual([{ kind: 'cold-start', index: 1, ms: 5000, budgetMs: 5000 }]);
  });

  it('fails an action response at exactly 100 ms', () => {
    const result = evaluateSmoke({ ...healthyInput(), actionResponsesMs: [12, 15, 11, 14, 100] });
    expect(result.ok).toBe(false);
    expect(result.violations).toEqual([{ kind: 'action-response', index: 4, ms: 100, budgetMs: 100 }]);
  });

  it('fails on any console or page error', () => {
    const result = evaluateSmoke({ ...healthyInput(), consoleErrors: [{ kind: 'pageerror', text: 'boom' }] });
    expect(result.ok).toBe(false);
    expect(result.violations).toEqual([{ kind: 'console-errors', count: 1 }]);
    expect(result.consoleErrorCount).toBe(1);
  });

  it('fails when there are fewer than three cold starts or five action responses', () => {
    const result = evaluateSmoke({ coldStartsMs: [100, 100], actionResponsesMs: [10, 10, 10, 10], consoleErrors: [] });
    expect(result.ok).toBe(false);
    expect(result.violations).toEqual([
      { kind: 'sample-count', scope: 'cold-starts', count: 2, min: 3 },
      { kind: 'sample-count', scope: 'action-responses', count: 4, min: 5 },
    ]);
  });

  it('treats non-finite measurements as violations instead of passing them', () => {
    const result = evaluateSmoke({ ...healthyInput(), coldStartsMs: [Number.NaN, 1200, 1100] });
    expect(result.ok).toBe(false);
    expect(result.violations).toHaveLength(1);
    expect(result.violations[0].kind).toBe('cold-start');
    expect(result.violations[0].index).toBe(0);
    expect(Number.isNaN(result.violations[0].ms)).toBe(true);
  });

  it('honours custom budgets and reports every offending sample', () => {
    const result = evaluateSmoke(healthyInput(), { coldStartMs: 1000, actionResponseMs: 10, minColdStarts: 1, minActionResponses: 1 });
    expect(result.ok).toBe(false);
    expect(result.violations.map((violation) => violation.kind)).toEqual([
      'cold-start',
      'cold-start',
      'cold-start',
      'action-response',
      'action-response',
      'action-response',
      'action-response',
      'action-response',
    ]);
    expect(result.budgets).toEqual({ coldStartMs: 1000, actionResponseMs: 10, minColdStarts: 1, minActionResponses: 1 });
  });
});

describe('readDistAssets', () => {
  it('hashes every served file recursively and keeps JS/CSS totals separate', () => {
    const root = mkdtempSync(resolve(tmpdir(), 'guerra-dist-manifest-'));
    try {
      mkdirSync(resolve(root, 'dist/assets'), { recursive: true });
      mkdirSync(resolve(root, 'dist/portraits'), { recursive: true });
      mkdirSync(resolve(root, 'dist/fonts'), { recursive: true });
      writeFileSync(resolve(root, 'dist/index.html'), '<html>ok</html>\n');
      writeFileSync(resolve(root, 'dist/assets/index.js'), 'console.log("ok");\n');
      writeFileSync(resolve(root, 'dist/assets/index.css'), 'body{}\n');
      writeFileSync(resolve(root, 'dist/portraits/a.svg'), '<svg/>\n');
      writeFileSync(resolve(root, 'dist/fonts/font.woff2'), Buffer.from([0, 1, 2, 3]));
      const result = readDistAssets(root);
      expect(result.files.map((entry) => entry.file)).toEqual([
        'dist/assets/index.css',
        'dist/assets/index.js',
        'dist/fonts/font.woff2',
        'dist/index.html',
        'dist/portraits/a.svg',
      ]);
      expect(result.bundleFiles.map((entry) => entry.file)).toEqual(['dist/assets/index.css', 'dist/assets/index.js']);
      let servedRaw = 0;
      let servedGzip = 0;
      let bundleRaw = 0;
      let bundleGzip = 0;
      for (const entry of result.files) {
        const raw = readFileSync(resolve(root, entry.file));
        const gzip = gzipSync(raw);
        expect(entry.rawBytes).toBe(raw.length);
        expect(entry.gzipBytes).toBe(gzip.length);
        expect(entry.sha256).toBe(createHash('sha256').update(raw).digest('hex'));
        servedRaw += raw.length;
        servedGzip += gzip.length;
        if (result.bundleFiles.includes(entry)) {
          bundleRaw += raw.length;
          bundleGzip += gzip.length;
        }
      }
      expect(result.servedTotalRawBytes).toBe(servedRaw);
      expect(result.servedTotalGzipBytes).toBe(servedGzip);
      expect(result.totalRawBytes).toBe(bundleRaw);
      expect(result.totalGzipBytes).toBe(bundleGzip);
      const manifest = createHash('sha256').update(result.files.map((entry) => `${entry.file}:${entry.sha256}`).join('\n')).digest('hex');
      expect(result.manifestSha256).toBe(manifest);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('module guard', () => {
  it('exposes pure helpers without running main or mutating TELEMETRY_LOG on import', async () => {
    const original = process.env.TELEMETRY_LOG;
    vi.resetModules();
    delete process.env.TELEMETRY_LOG;
    try {
      const mod = await import('../scripts/performance-smoke.mjs');
      expect(typeof mod.evaluateSmoke).toBe('function');
      expect(typeof mod.summarizeSamples).toBe('function');
      expect(process.env.TELEMETRY_LOG).toBeUndefined();
    } finally {
      if (original === undefined) delete process.env.TELEMETRY_LOG;
      else process.env.TELEMETRY_LOG = original;
    }
  });

  it('keeps the harness free of fixed sleeps and guards main execution', () => {
    const source = readFileSync(new URL('../scripts/performance-smoke.mjs', import.meta.url), 'utf8');
    expect(source).not.toContain('waitForTimeout');
    expect(source).not.toContain('setTimeout');
    expect(source).toContain('invokedDirectly');
    expect(source).toContain('pathToFileURL');
  });
});
