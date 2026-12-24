import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { preview } from 'vite';
import { contentType, createDistMiddleware, createDistSnapshot, finishDistSnapshot, memoryMetadata, normalizeProofBase } from '../scripts/proof-dist-snapshot.mjs';
import { sha256Hex } from '../scripts/proof-artifacts.mjs';

const temporaryDirectories = [];
const snapshots = [];
const makeFixture = () => {
  const root = mkdtempSync(join(tmpdir(), 'gc-proof-dist-snapshot-'));
  temporaryDirectories.push(root);
  const sourceRoot = join(root, 'source');
  const snapshotRoot = join(root, 'snapshot');
  mkdirSync(join(sourceRoot, 'dist', 'assets'), { recursive: true });
  mkdirSync(join(sourceRoot, 'dist', 'places'), { recursive: true });
  mkdirSync(snapshotRoot);
  writeFileSync(join(sourceRoot, 'dist', 'index.html'), '<html>original</html>\n');
  writeFileSync(join(sourceRoot, 'dist', 'assets', 'app.js'), 'console.log("original");\n');
  writeFileSync(join(sourceRoot, 'dist', 'places', 'bissau.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
  return { root, sourceRoot, snapshotRoot };
};
const request = (middleware, url) => {
  const response = {
    statusCode: 0,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    end(body) {
      this.body = body;
    },
  };
  middleware({ method: 'GET', url }, response);
  return response;
};

afterEach(() => {
  for (const snapshot of snapshots.splice(0)) {
    if (!snapshot.closed) finishDistSnapshot(snapshot);
  }
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('run-local immutable dist snapshot', () => {
  it('copies the complete build and finishes stable without served-byte mutations', () => {
    const { sourceRoot, snapshotRoot } = makeFixture();
    const snapshot = createDistSnapshot({ sourceRoot, snapshotRoot });
    snapshots.push(snapshot);
    expect(readFileSync(join(snapshotRoot, 'dist', 'index.html'), 'utf8')).toBe('<html>original</html>\n');
    expect(snapshot.initialFiles.map((entry) => entry.file).sort()).toEqual(['dist/assets/app.js', 'dist/index.html', 'dist/places/bissau.jpg']);
    const final = finishDistSnapshot(snapshot);
    expect(final.snapshotUnchanged).toBe(true);
    expect(final.mutationEvents).toEqual([]);
    expect(final.filesystemUnchanged).toBe(true);
    expect(final.finalDistManifestSha256).toBe(final.initialDistManifestSha256);
  });

  it('serves the original memory bytes after a same-turn filesystem mutation and revert', () => {
    const { sourceRoot, snapshotRoot } = makeFixture();
    const snapshot = createDistSnapshot({ sourceRoot, snapshotRoot });
    snapshots.push(snapshot);
    const middleware = createDistMiddleware(snapshot);
    const file = join(snapshotRoot, 'dist', 'index.html');
    const original = readFileSync(file, 'utf8');
    const retained = request(middleware, '/');
    const originalBody = Buffer.from(retained.body);
    retained.body[0] ^= 0xff;
    expect(request(middleware, '/').body.equals(originalBody)).toBe(true);
    retained.body[0] ^= 0xff;
    expect(retained.body.equals(originalBody)).toBe(true);
    writeFileSync(file, 'mutated-build');
    writeFileSync(file, original);
    expect(request(middleware, '/').body.toString()).toBe(original);
    const final = finishDistSnapshot(snapshot);
    expect(final.snapshotUnchanged).toBe(true);
    expect(final.mutationEvents).toEqual([]);
    expect(final.filesystemUnchanged).toBe(true);
    expect(final.finalDistManifestSha256).toBe(final.initialDistManifestSha256);
  });

  it('computes audit metadata from current content bytes instead of stored metadata', () => {
    const content = Buffer.from('abc');
    const files = new Map([['/index.html', { file: 'dist/index.html', bytes: 999, sha256: 'stale', content }]]);
    const first = memoryMetadata(files);
    expect(first[0].bytes).toBe(3);
    expect(first[0].sha256).toBe(sha256Hex(content));
    content[0] ^= 0xff;
    const second = memoryMetadata(files);
    expect(second[0].sha256).toBe(sha256Hex(content));
    expect(second[0].sha256).not.toBe(first[0].sha256);
  });

  it('serves actual Vite HTTP responses from memory after filesystem mutation', async () => {
    const { sourceRoot, snapshotRoot } = makeFixture();
    const snapshot = createDistSnapshot({ sourceRoot, snapshotRoot });
    snapshots.push(snapshot);
    const middleware = createDistMiddleware(snapshot);
    const htmlPath = join(snapshotRoot, 'dist', 'index.html');
    const jsPath = join(snapshotRoot, 'dist', 'assets', 'app.js');
    const jpegPath = join(snapshotRoot, 'dist', 'places', 'bissau.jpg');
    const originalHtml = readFileSync(htmlPath, 'utf8');
    const originalJs = readFileSync(jsPath, 'utf8');
    const originalJpeg = readFileSync(jpegPath);
    let server;
    try {
      server = await preview({
        configFile: false,
        root: snapshotRoot,
        base: '/',
        plugins: [{
          name: 'test-immutable-dist',
          configurePreviewServer: (previewServer) => {
            previewServer.middlewares.use(middleware);
          },
        }],
        logLevel: 'silent',
        preview: { host: '127.0.0.1', port: 0, strictPort: true },
      });
      const address = server.httpServer.address();
      const origin = `http://127.0.0.1:${address.port}`;
      expect(await (await fetch(`${origin}/`)).text()).toBe(originalHtml);
      expect(await (await fetch(`${origin}/assets/app.js`)).text()).toBe(originalJs);
      const jpegBefore = await fetch(`${origin}/places/bissau.jpg`);
      expect(jpegBefore.headers.get('content-type')).toBe('image/jpeg');
      expect(Buffer.from(await jpegBefore.arrayBuffer()).equals(originalJpeg)).toBe(true);
      writeFileSync(htmlPath, 'mutated-http-html');
      writeFileSync(jsPath, 'mutated-http-js');
      writeFileSync(jpegPath, 'mutated-http-jpeg');
      expect(await (await fetch(`${origin}/`)).text()).toBe(originalHtml);
      expect(await (await fetch(`${origin}/assets/app.js`)).text()).toBe(originalJs);
      const jpegAfter = await fetch(`${origin}/places/bissau.jpg`);
      expect(jpegAfter.headers.get('content-type')).toBe('image/jpeg');
      expect(Buffer.from(await jpegAfter.arrayBuffer()).equals(originalJpeg)).toBe(true);
      writeFileSync(htmlPath, originalHtml);
      writeFileSync(jsPath, originalJs);
      writeFileSync(jpegPath, originalJpeg);
    } finally {
      if (server) await server.close();
      writeFileSync(htmlPath, originalHtml);
      writeFileSync(jsPath, originalJs);
      writeFileSync(jpegPath, originalJpeg);
    }
    const final = finishDistSnapshot(snapshot);
    expect(final.snapshotUnchanged).toBe(true);
    expect(final.filesystemUnchanged).toBe(true);
  });

  it('normalizes supported bases, rejects unsupported bases and covers the production MIME contract', () => {
    expect(normalizeProofBase('/')).toBe('/');
    expect(normalizeProofBase('/guerra-colonial')).toBe('/guerra-colonial/');
    expect(normalizeProofBase('/guerra-colonial/')).toBe('/guerra-colonial/');
    for (const base of ['guerra-colonial/', 'https://example.com/game/', '//example.com/game/', '/../game/', '/game/?x=1']) {
      expect(() => normalizeProofBase(base)).toThrow('unsupported proof base');
    }
    const expected = new Map([
      ['.css', 'text/css; charset=utf-8'],
      ['.html', 'text/html; charset=utf-8'],
      ['.js', 'text/javascript; charset=utf-8'],
      ['.jpg', 'image/jpeg'],
      ['.jpeg', 'image/jpeg'],
      ['.png', 'image/png'],
      ['.svg', 'image/svg+xml'],
      ['.txt', 'text/plain; charset=utf-8'],
      ['.woff', 'font/woff'],
      ['.woff2', 'font/woff2'],
    ]);
    for (const [extension, mime] of expected) expect(contentType(`asset${extension}`)).toBe(mime);
    expect(() => contentType('asset.unknown')).toThrow('unsupported dist asset extension');
  });

  it('serves a non-root Vite base from immutable memory', async () => {
    const { sourceRoot, snapshotRoot } = makeFixture();
    const snapshot = createDistSnapshot({ sourceRoot, snapshotRoot });
    snapshots.push(snapshot);
    const base = '/guerra-colonial/';
    const middleware = createDistMiddleware(snapshot, base);
    const htmlPath = join(snapshotRoot, 'dist', 'index.html');
    const originalHtml = readFileSync(htmlPath, 'utf8');
    let server;
    try {
      server = await preview({
        configFile: false,
        root: snapshotRoot,
        base,
        plugins: [{
          name: 'test-non-root-immutable-dist',
          configurePreviewServer: (previewServer) => {
            previewServer.middlewares.use(middleware);
          },
        }],
        logLevel: 'silent',
        preview: { host: '127.0.0.1', port: 0, strictPort: true },
      });
      const address = server.httpServer.address();
      const origin = `http://127.0.0.1:${address.port}`;
      expect(await (await fetch(`${origin}${base}`)).text()).toBe(originalHtml);
      expect(await (await fetch(`${origin}${base}assets/app.js`)).text()).toBe('console.log("original");\n');
      expect((await fetch(`${origin}/`)).status).toBe(404);
      writeFileSync(htmlPath, 'mutated-non-root');
      expect(await (await fetch(`${origin}${base}`)).text()).toBe(originalHtml);
      writeFileSync(htmlPath, originalHtml);
    } finally {
      if (server) await server.close();
      writeFileSync(htmlPath, originalHtml);
    }
    expect(finishDistSnapshot(snapshot).snapshotUnchanged).toBe(true);
  });

  it.each(['existing-destination', 'source-error'])('preserves a pre-existing destination and sentinel on %s', (mode) => {
    const { sourceRoot, snapshotRoot } = makeFixture();
    const destination = join(snapshotRoot, 'dist');
    mkdirSync(destination);
    const sentinel = join(destination, 'sentinel.txt');
    writeFileSync(sentinel, 'do-not-delete');
    if (mode === 'source-error') rmSync(join(sourceRoot, 'dist'), { recursive: true, force: true });
    expect(() => createDistSnapshot({ sourceRoot, snapshotRoot })).toThrow();
    expect(readFileSync(sentinel, 'utf8')).toBe('do-not-delete');
    expect(() => readFileSync(join(destination, 'index.html'))).toThrow();
  });

  it('rejects a symlinked destination root before writing at the external target', () => {
    const { root, sourceRoot } = makeFixture();
    const external = join(root, 'external');
    mkdirSync(external);
    writeFileSync(join(external, 'sentinel'), 'unchanged');
    const destination = join(root, 'destination-link');
    symlinkSync(external, destination);
    expect(() => createDistSnapshot({ sourceRoot, snapshotRoot: destination })).toThrow(/real directory|symlinked parent/);
    expect(readFileSync(join(external, 'sentinel'), 'utf8')).toBe('unchanged');
    expect(() => readFileSync(join(external, 'dist', 'index.html'))).toThrow();
  });
});
