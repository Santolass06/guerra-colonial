import { describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { shouldEnableTelemetry, telemetryEnabled, telemetryErrorDetails, track } from '../src/devTelemetry';

const summarizeFixture = (events: Array<Record<string, unknown>>) => {
  const directory = mkdtempSync(join(tmpdir(), 'guerra-telemetry-summary-'));
  const file = join(directory, 'telemetry.jsonl');
  try {
    writeFileSync(file, events.map((event) => JSON.stringify(event)).join('\n'));
    const run = (json: boolean) => execFileSync(
      process.execPath,
      ['scripts/telemetry-summary.mjs', ...(json ? ['--json'] : []), file],
      { encoding: 'utf8' },
    );
    return { result: JSON.parse(run(true)), text: run(false) };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
};

describe('dev telemetry (local dev-phase only)', () => {
  it('is enabled only in Vite dev mode or with VITE_TELEMETRY=1', () => {
    expect(shouldEnableTelemetry({ DEV: true }, true)).toBe(true);
    expect(shouldEnableTelemetry({ DEV: false, VITE_TELEMETRY: '1' }, true)).toBe(true);
    expect(shouldEnableTelemetry({ DEV: false, VITE_TELEMETRY: '0' }, true)).toBe(false);
    expect(shouldEnableTelemetry({ DEV: false }, true)).toBe(false);
    expect(shouldEnableTelemetry({ DEV: true }, false)).toBe(false);
    expect(shouldEnableTelemetry(undefined, true)).toBe(false);
  });

  it('stays disabled in Node / production builds and track is a safe no-op', () => {
    expect(telemetryEnabled()).toBe(false);
    expect(() => track('test_event', { ok: true })).not.toThrow();
  });

  it('serialises Error and non-Error failures without throwing', () => {
    expect(telemetryErrorDetails(new Error('boom'))).toMatchObject({ message: 'boom' });
    expect(telemetryErrorDetails({ message: 'rejected', stack: 'stack' })).toEqual({ message: 'rejected', stack: 'stack' });
    expect(telemetryErrorDetails('failed')).toEqual({ message: 'failed' });
  });

  it('captures the outgoing phase start before the transition overwrites it', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    const capture = app.indexOf('const phaseStartedAt = telemetryPhaseStartRef.current;');
    const transition = app.indexOf('if (prev.phase !== state.phase || prev.turn !== state.turn)');
    const duration = app.indexOf('const turnDurationMs = phaseStartedAt.turn === rep.turn ? now - phaseStartedAt.t : undefined;');
    expect(capture).toBeGreaterThanOrEqual(0);
    expect(transition).toBeGreaterThan(capture);
    expect(duration).toBeGreaterThan(transition);
  });

  it('wires global and render failures into the local telemetry stream', () => {
    const telemetry = readFileSync('src/devTelemetry.ts', 'utf8');
    const boundary = readFileSync('src/ui/ErrorBoundary.tsx', 'utf8');
    const app = readFileSync('src/App.tsx', 'utf8');
    const main = readFileSync('src/main.tsx', 'utf8');
    expect(telemetry).toContain("window.addEventListener('error'");
    expect(telemetry).toContain("window.addEventListener('unhandledrejection'");
    expect(boundary).toContain("track('error_boundary'");
    expect(boundary).toContain("track('error_boundary_reload'");
    expect(boundary).toContain('deleteRecoverySave(target)');
    expect(app).toContain("mode: state.guided ? 'guided' : 'campaign'");
    expect(app.split('<ErrorBoundary resetTarget={recoveryTarget}>')).toHaveLength(3);
    expect(main).toContain('<ErrorBoundary>');
  });

  it('falls back to fetch without dropping queued events when sendBeacon is unavailable', async () => {
    vi.useFakeTimers();
    vi.stubEnv('VITE_TELEMETRY', '1');
    const listeners = new Map<string, () => void>();
    const session = new Map<string, string>();
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
      Promise.resolve({ ok: Boolean(input), method: init?.method }),
    );
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('document', { visibilityState: 'visible' });
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (key: string) => session.get(key) ?? null,
        setItem: (key: string, value: string) => session.set(key, value),
      },
      addEventListener: (type: string, handler: () => void) => listeners.set(type, handler),
    });
    try {
      vi.resetModules();
      const telemetry = await import('../src/devTelemetry');
      expect(telemetry.telemetryEnabled()).toBe(true);
      telemetry.track('queued_event', { ok: true });
      fetchMock.mockClear();
      const pagehide = listeners.get('pagehide');
      expect(pagehide).toBeTypeOf('function');
      pagehide!();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const init = fetchMock.mock.calls[0]?.[1];
      const payload = JSON.parse(String(init?.body)) as { events: Array<{ type: string; ok?: boolean }> };
      expect(payload.events).toEqual(expect.arrayContaining([expect.objectContaining({ type: 'queued_event', ok: true })]));
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it('marks headless sessions as automated QA rather than human playtest evidence', () => {
    const { result, text } = summarizeFixture([
      {
        sessionId: 'qa-headless',
        type: 'session_start',
        ts: '2026-12-23T07:13:34.040Z',
        receivedAt: '2026-12-23T07:13:34.040Z',
        userAgent: 'Mozilla/5.0 HeadlessChrome/156.0.0.0 Safari/537.36',
      },
    ]);
    expect(result.evidenceClass).toBe('automated-qa');
    expect(result.humanPlaytestEvidence).toBe(false);
    expect(text).toContain('AUTOMATED QA — not human playtest evidence');
  });

  it('does not infer a verified human playtest from an unclassified user agent', () => {
    const { result, text } = summarizeFixture([
      {
        sessionId: 'unclassified',
        type: 'session_start',
        ts: '2026-12-23T07:13:34.040Z',
        receivedAt: '2026-12-23T07:13:34.040Z',
        userAgent: 'Mozilla/5.0',
      },
    ]);
    expect(result.evidenceClass).toBe('unclassified');
    expect(result.humanPlaytestEvidence).toBe(false);
    expect(text).toContain('UNCLASSIFIED — human playtest not verified');
  });
});
