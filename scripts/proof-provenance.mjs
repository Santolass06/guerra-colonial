import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { assertRealDirectory, jsonBytes, readRegularBytes, sha256Hex } from './proof-artifacts.mjs';
import { readDistAssets } from './performance-smoke.mjs';

const SOURCE_PATHS = Object.freeze([
  '.github',
  'eslint.config.js',
  'index.html',
  'package.json',
  'package-lock.json',
  'public',
  'scripts',
  'src',
  'src-tauri',
  'tests',
  'tsconfig.json',
  'vite.config.ts',
]);

const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const gitRaw = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });

function readDirtyPaths(root) {
  const entries = gitRaw(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all']).split('\0').filter(Boolean);
  const paths = [];
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    paths.push(entry.slice(3));
    if (['R', 'C'].includes(entry[0]) || ['R', 'C'].includes(entry[1])) {
      index += 1;
      if (index < entries.length) paths.push(entries[index]);
    }
  }
  return [...new Set(paths)].sort();
}

export function readCurrentProvenance(root, { distRoot = root, allowedDirtyPaths = [] } = {}) {
  const repositoryRoot = assertRealDirectory(root, 'provenance repository root');
  const sourceCommit = git(repositoryRoot, ['rev-parse', 'HEAD']);
  const dirtyPaths = readDirtyPaths(repositoryRoot);
  const allowed = new Set(allowedDirtyPaths);
  const unexpectedDirtyPaths = dirtyPaths.filter((path) => !allowed.has(path));
  const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...SOURCE_PATHS], { cwd: repositoryRoot, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean)
    .sort();
  const sourceHash = createHash('sha256');
  for (const path of paths) {
    const bytes = readRegularBytes(join(repositoryRoot, path), 'provenance source file');
    sourceHash.update(`${path}\0${bytes.length}\0`);
    sourceHash.update(bytes);
    sourceHash.update('\0');
  }
  const dist = readDistAssets(distRoot);
  const distFiles = dist.files.map((entry) => ({ file: entry.file, bytes: entry.rawBytes, sha256: entry.sha256 }));
  return {
    sourceCommit,
    sourceTreeSha256: sourceHash.digest('hex'),
    sourceFiles: paths.length,
    workingTreeDirty: dirtyPaths.length > 0,
    dirtyPaths,
    unexpectedDirtyPaths,
    distManifestSha256: dist.manifestSha256,
    distFileCount: distFiles.length,
    distFiles,
  };
}

export function provenanceSha256(provenance) {
  return sha256Hex(jsonBytes(provenance));
}

export function assertPublicationProvenance(recorded, current, { requirePinned = true } = {}) {
  if (!recorded || !current) throw new Error('publication provenance is required');
  for (const field of ['sourceCommit', 'sourceTreeSha256', 'sourceFiles', 'distManifestSha256', 'distFileCount']) {
    if (recorded[field] !== current[field]) throw new Error(`publication ${field} does not match the current source/build`);
  }
  if (JSON.stringify(recorded.distFiles) !== JSON.stringify(current.distFiles)) throw new Error('publication dist file inventory does not match the current build');
  if (typeof recorded.workingTreeDirty !== 'boolean' || typeof current.workingTreeDirty !== 'boolean') throw new Error('publication working-tree state is invalid');
  const unexpectedDirtyPaths = Array.isArray(current.unexpectedDirtyPaths)
    ? current.unexpectedDirtyPaths
    : current.workingTreeDirty ? ['<unclassified dirty path>'] : [];
  if (requirePinned && (recorded.workingTreeDirty || unexpectedDirtyPaths.length > 0)) {
    throw new Error(`publication requires a clean pinned source tree; commit and rerun the proof first; unexpected=${JSON.stringify(unexpectedDirtyPaths)}`);
  }
  return true;
}
