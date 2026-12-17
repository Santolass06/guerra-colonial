import { readFileSync } from 'node:fs';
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

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), thirdPartyNoticesPlugin()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
