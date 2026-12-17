import { describe, expect, it } from 'vitest';
import { shouldEnableTelemetry, telemetryEnabled, track } from '../src/devTelemetry';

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
});
