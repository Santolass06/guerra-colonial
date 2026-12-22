import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { shouldEnableTelemetry, telemetryEnabled, telemetryErrorDetails, track } from '../src/devTelemetry';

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
});
