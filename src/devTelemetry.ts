type TelemetryEnv = { DEV?: boolean; VITE_TELEMETRY?: string };

interface TelemetryEvent {
  type: string;
  ts: string;
  seq: number;
  sessionId: string;
  [key: string]: unknown;
}

const SESSION_KEY = 'quinto-imperio-dev-telemetry-session';

export function shouldEnableTelemetry(env: TelemetryEnv | undefined, hasWindow: boolean): boolean {
  if (!hasWindow || !env) return false;
  return env.DEV === true || env.VITE_TELEMETRY === '1';
}

const env = (import.meta as unknown as { env?: TelemetryEnv }).env;
const enabled = shouldEnableTelemetry(env, typeof window !== 'undefined' && typeof fetch === 'function');

let sessionId = '';
let seq = 0;
let queue: TelemetryEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let initialized = false;

function makeId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function ensureSession(): string {
  if (sessionId) return sessionId;
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) {
      sessionId = existing;
      return sessionId;
    }
    sessionId = makeId();
    window.sessionStorage.setItem(SESSION_KEY, sessionId);
  } catch {
    sessionId = makeId();
  }
  return sessionId;
}

function flush(): void {
  if (!enabled || queue.length === 0) return;
  const events = queue;
  queue = [];
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const payload = JSON.stringify({ sessionId: ensureSession(), events });
  try {
    const p = fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
    if (p && typeof p.catch === 'function') p.catch(() => undefined);
  } catch {
    /* local dev telemetry is best-effort */
  }
}

function scheduleFlush(): void {
  if (timer) return;
  timer = setTimeout(flush, 150);
}

function flushBeacon(): void {
  if (!enabled || queue.length === 0) return;
  try {
    const payload = JSON.stringify({ sessionId: ensureSession(), events: queue });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const accepted = navigator.sendBeacon('/api/telemetry', new Blob([payload], { type: 'application/json' }));
      if (accepted) {
        queue = [];
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        return;
      }
    }
  } catch {
    /* ignore */
  }
  flush();
}

export function telemetryEnabled(): boolean {
  return enabled;
}

export function telemetryErrorDetails(error: unknown): Record<string, unknown> {
  if (error instanceof Error) return { message: error.message, stack: error.stack };
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    const stack = (error as { stack?: unknown }).stack;
    return { message: String(message), ...(typeof stack === 'string' ? { stack } : {}) };
  }
  return { message: String(error) };
}

export function initTelemetry(meta: Record<string, unknown> = {}): void {
  if (!enabled) return;
  const sid = ensureSession();
  const first = !initialized;
  initialized = true;
  if (first) {
    window.addEventListener('pagehide', flushBeacon);
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushBeacon();
    });
    window.addEventListener('error', (event) => {
      track('client_error', {
        kind: 'window_error',
        ...telemetryErrorDetails(event.error ?? event.message),
        source: event.filename,
        line: event.lineno,
        column: event.colno,
      });
    });
    window.addEventListener('unhandledrejection', (event) => {
      track('client_error', { kind: 'unhandledrejection', ...telemetryErrorDetails(event.reason) });
    });
  }
  queue.push({
    type: first ? 'session_start' : 'session_resume',
    ts: new Date().toISOString(),
    seq: ++seq,
    sessionId: sid,
    ...meta,
  });
  flush();
}

export function track(type: string, payload: Record<string, unknown> = {}): void {
  if (!enabled) return;
  if (!initialized) initTelemetry();
  queue.push({
    type,
    ts: new Date().toISOString(),
    seq: ++seq,
    sessionId: ensureSession(),
    ...payload,
  });
  if (queue.length >= 8) flush();
  else scheduleFlush();
}
