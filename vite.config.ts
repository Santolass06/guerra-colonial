import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const NOTICES_FILE = fileURLToPath(new URL('THIRD-PARTY-NOTICES.md', import.meta.url));

function thirdPartyNoticesPlugin(): Plugin {
  return {
    name: 'emit-third-party-notices',
    buildStart() {
      this.addWatchFile(NOTICES_FILE);
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'third-party-notices.txt',
        source: readFileSync(NOTICES_FILE, 'utf8'),
      });
    },
    configureServer(server) {
      server.middlewares.use('/third-party-notices.txt', (_req, res) => {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(readFileSync(NOTICES_FILE, 'utf8'));
      });
    },
  };
}

function telemetryLogPath(): string {
  return process.env.TELEMETRY_LOG || '/tmp/opencode/guerra-telemetry.jsonl';
}

function telemetryMiddleware(req: IncomingMessage, res: ServerResponse, next: () => void): void {
  const urlPath = (req.url ?? '').split('?')[0];
  if (!urlPath.endsWith('/api/telemetry')) {
    next();
    return;
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('method not allowed');
    return;
  }
  let body = '';
  req.on('data', (chunk: Buffer | string) => {
    body += chunk.toString();
    if (body.length > 2_000_000) req.destroy();
  });
  req.on('end', () => {
    try {
      const parsed = JSON.parse(body) as {
        sessionId?: string;
        events?: Array<Record<string, unknown>>;
      } & Record<string, unknown>;
      const receivedAt = new Date().toISOString();
      const sid = typeof parsed.sessionId === 'string' ? parsed.sessionId : null;
      const events = Array.isArray(parsed.events) ? parsed.events : [parsed];
      const lines =
        events
          .map((ev) =>
            JSON.stringify({
              receivedAt,
              sessionId: sid ?? (typeof ev.sessionId === 'string' ? ev.sessionId : null),
              ...ev,
            }),
          )
          .join('\n') + '\n';
      const logPath = telemetryLogPath();
      mkdirSync(dirname(logPath), { recursive: true });
      appendFileSync(logPath, lines);
      res.statusCode = 204;
      res.end();
    } catch {
      res.statusCode = 400;
      res.end('invalid telemetry payload');
    }
  });
}

function devTelemetryPlugin(): Plugin {
  return {
    name: 'dev-telemetry',
    configureServer(server) {
      server.middlewares.use(telemetryMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(telemetryMiddleware);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), thirdPartyNoticesPlugin(), devTelemetryPlugin()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.mjs'],
  },
});
