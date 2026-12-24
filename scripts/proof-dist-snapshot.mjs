import { createHash } from 'node:crypto';
import { constants, copyFileSync, lstatSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { assertRealDirectory, assertRealFile, readRegularBytes, sha256Hex } from './proof-artifacts.mjs';
import { readDistAssets } from './performance-smoke.mjs';

const memorySnapshots = new WeakMap();
const pathExists = (path) => {
  try {
    lstatSync(path);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
};
const MIME_TYPES = Object.freeze({
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
});

const manifestFiles = (manifest) => manifest.files.map((entry) => ({ file: entry.file, bytes: entry.rawBytes, sha256: entry.sha256 }));
const sameManifest = (left, right) => left.manifestSha256 === right.manifestSha256 && JSON.stringify(manifestFiles(left)) === JSON.stringify(manifestFiles(right));
export const memoryMetadata = (files) => [...files.values()].map((entry) => ({ file: entry.file, bytes: entry.content.length, sha256: sha256Hex(entry.content) })).sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : 0);
const memoryManifestSha256 = (files) => createHash('sha256').update(memoryMetadata(files).map((entry) => `${entry.file}:${entry.sha256}`).join('\n')).digest('hex');

function copyRegularTree(source, destination, onCreate) {
  const stat = lstatSync(source);
  if (stat.isDirectory()) {
    const realSource = assertRealDirectory(source, 'dist snapshot source directory');
    mkdirSync(destination);
    onCreate();
    const realDestination = assertRealDirectory(destination, 'dist snapshot destination directory');
    for (const entry of readdirSync(realSource).sort()) copyRegularTree(join(realSource, entry), join(realDestination, entry), onCreate);
    return;
  }
  const realSource = assertRealFile(source, 'dist snapshot source file');
  copyFileSync(realSource, destination, constants.COPYFILE_EXCL);
  assertRealFile(destination, 'dist snapshot destination file');
}

export const contentType = (file) => {
  const name = basename(file);
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return 'application/octet-stream';
  const extension = name.slice(dot).toLowerCase();
  const mime = MIME_TYPES[extension];
  if (!mime) throw new Error(`unsupported dist asset extension: ${extension}`);
  return mime;
};

export function normalizeProofBase(base) {
  if (typeof base !== 'string' || !base.startsWith('/') || base.startsWith('//') || base.includes('://') || base.includes('?') || base.includes('#')) {
    throw new Error(`unsupported proof base: ${String(base)}`);
  }
  let decoded;
  try {
    decoded = decodeURIComponent(base);
  } catch {
    throw new Error(`unsupported proof base encoding: ${base}`);
  }
  if (decoded.includes('\\') || decoded.includes('\0') || decoded.includes('?') || decoded.includes('#')) throw new Error(`unsupported proof base: ${base}`);
  const segments = decoded.split('/').filter(Boolean);
  if (segments.some((segment) => segment === '.' || segment === '..')) throw new Error(`unsupported proof base path: ${base}`);
  return segments.length === 0 ? '/' : `/${segments.join('/')}/`;
}

export function createDistSnapshot({ sourceRoot, snapshotRoot }) {
  const realSourceRoot = assertRealDirectory(sourceRoot, 'dist snapshot source root');
  const realSnapshotRoot = assertRealDirectory(snapshotRoot, 'dist snapshot destination root');
  const snapshotDir = join(realSnapshotRoot, 'dist');
  if (pathExists(snapshotDir)) throw new Error(`dist snapshot destination already exists: ${snapshotDir}`);
  const sourceDir = assertRealDirectory(join(realSourceRoot, 'dist'), 'dist snapshot source dist');
  let createdDestination = false;
  try {
    const sourceBefore = readDistAssets(realSourceRoot);
    copyRegularTree(sourceDir, snapshotDir, () => {
      createdDestination = true;
    });
    const sourceAfter = readDistAssets(realSourceRoot);
    const diskSnapshot = readDistAssets(realSnapshotRoot);
    if (!sameManifest(sourceBefore, sourceAfter) || !sameManifest(sourceBefore, diskSnapshot)) {
      throw new Error('dist changed while creating the run-local snapshot');
    }
    const files = new Map();
    for (const entry of diskSnapshot.files) {
      const bytes = readRegularBytes(join(realSnapshotRoot, entry.file), 'dist snapshot memory file');
      if (bytes.length !== entry.rawBytes || sha256Hex(bytes) !== entry.sha256) throw new Error(`dist snapshot memory copy differs: ${entry.file}`);
      contentType(entry.file);
      files.set(`/${entry.file.slice('dist/'.length)}`, {
        file: entry.file,
        content: Buffer.from(bytes),
      });
    }
    const initialManifestSha256 = memoryManifestSha256(files);
    if (initialManifestSha256 !== diskSnapshot.manifestSha256) throw new Error('dist snapshot memory manifest differs from disk manifest');
    const snapshot = {
      sourceRoot: realSourceRoot,
      snapshotRoot: realSnapshotRoot,
      snapshotDir,
      initialFiles: memoryMetadata(files),
      initialManifestSha256,
      closed: false,
    };
    memorySnapshots.set(snapshot, {
      files,
      initialFiles: memoryMetadata(files),
      initialManifestSha256,
      initialDiskManifestSha256: diskSnapshot.manifestSha256,
    });
    return snapshot;
  } catch (error) {
    if (createdDestination) rmSync(snapshotDir, { recursive: true, force: true });
    throw error;
  }
}

export function createDistMiddleware(snapshot, base = '/') {
  const memory = memorySnapshots.get(snapshot);
  if (!memory) throw new Error('dist snapshot memory identity is not registered');
  const baseWithTrailing = normalizeProofBase(base);
  return (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.statusCode = 405;
      response.setHeader('Allow', 'GET, HEAD');
      response.end();
      return;
    }
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://proof.local').pathname);
    } catch {
      response.statusCode = 400;
      response.end();
      return;
    }
    if (baseWithTrailing !== '/') {
      const baseWithoutTrailing = baseWithTrailing.slice(0, -1);
      if (pathname === baseWithoutTrailing) pathname = '/';
      else if (pathname.startsWith(baseWithTrailing)) pathname = `/${pathname.slice(baseWithTrailing.length)}`;
      else {
        response.statusCode = 404;
        response.end();
        return;
      }
    }
    if (pathname === '/') pathname = '/index.html';
    let entry = memory.files.get(pathname);
    if (!entry && !pathname.split('/').pop().includes('.')) entry = memory.files.get('/index.html');
    if (!entry) {
      response.statusCode = 404;
      response.end();
      return;
    }
    const content = Buffer.from(entry.content);
    response.statusCode = 200;
    response.setHeader('Content-Type', contentType(entry.file));
    response.setHeader('Content-Length', content.length);
    response.setHeader('Cache-Control', 'no-cache');
    response.end(request.method === 'HEAD' ? undefined : content);
  };
}

export function finishDistSnapshot(snapshot) {
  if (snapshot.closed) return snapshot.finalEvidence;
  snapshot.closed = true;
  const memory = memorySnapshots.get(snapshot);
  if (!memory) throw new Error('dist snapshot memory identity is not registered');
  let auditError = null;
  let finalManifestSha256 = null;
  let memoryMatches = false;
  try {
    finalManifestSha256 = memoryManifestSha256(memory.files);
    memoryMatches = finalManifestSha256 === memory.initialManifestSha256 && JSON.stringify(memoryMetadata(memory.files)) === JSON.stringify(memory.initialFiles);
  } catch (error) {
    auditError = error instanceof Error ? error.message : String(error);
  }
  let filesystemUnchanged = false;
  let filesystemManifestSha256 = null;
  try {
    const filesystem = readDistAssets(snapshot.snapshotRoot);
    filesystemManifestSha256 = filesystem.manifestSha256;
    filesystemUnchanged = filesystemManifestSha256 === memory.initialDiskManifestSha256;
  } catch {
    filesystemUnchanged = false;
  }
  const finalEvidence = {
    snapshotUnchanged: !auditError && memoryMatches,
    mutationEvents: memoryMatches ? [] : [{ scope: 'memory', eventType: 'served-bytes-changed' }],
    initialDistManifestSha256: memory.initialManifestSha256,
    finalDistManifestSha256: finalManifestSha256,
    filesystemUnchanged,
    filesystemManifestSha256,
    auditError,
  };
  snapshot.finalEvidence = finalEvidence;
  return finalEvidence;
}
