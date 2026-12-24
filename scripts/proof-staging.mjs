import { lstatSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { assertRealDirectory } from './proof-artifacts.mjs';

const pathExists = (path) => {
  try {
    lstatSync(path);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
};

export function createProofStaging(repositoryRoot) {
  const root = assertRealDirectory(repositoryRoot, 'repository root');
  const proofRoot = assertRealDirectory(join(root, 'proof'), 'proof root');
  if (dirname(proofRoot) !== root) throw new Error('proof root must be a direct real child of the repository root');
  const stagingRoot = join(proofRoot, 'tmp');
  if (!pathExists(stagingRoot)) mkdirSync(stagingRoot);
  const realStagingRoot = assertRealDirectory(stagingRoot, 'proof staging root');
  if (dirname(realStagingRoot) !== proofRoot) throw new Error('proof staging root must be a direct real child of the proof root');
  const created = mkdtempSync(join(realStagingRoot, 'run-'));
  try {
    const out = assertRealDirectory(created, 'proof run staging directory');
    if (dirname(out) !== realStagingRoot) throw new Error('proof run staging directory must be a direct real child of the staging root');
    return { proofRoot, stagingRoot: realStagingRoot, out, runId: basename(out) };
  } catch (error) {
    rmSync(created, { recursive: true, force: true });
    throw error;
  }
}
