import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { assertSafeCaptureName } from './proof-capture.mjs';
import { assertCompletePng } from './proof-png.mjs';

export { assertCompletePng } from './proof-png.mjs';

const CAPTURE_LINE = /^capture ([^:]+): captureScrollX=(-?\d+(?:\.\d+)?), captureScrollY=(-?\d+(?:\.\d+)?), restoredScrollX=(-?\d+(?:\.\d+)?), restoredScrollY=(-?\d+(?:\.\d+)?); (.+)$/;
export const EVIDENCE_FILES = Object.freeze(['summary.json', 'capture-manifest.json', 'run-status.json']);

export function assertRealDirectory(directory, label = 'proof directory') {
  const resolved = resolve(directory);
  const stat = lstatSync(resolved);
  if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error(`${label} is not a real directory: ${resolved}`);
  const real = realpathSync(resolved);
  if (real !== resolved) throw new Error(`${label} contains a symlinked parent: ${resolved} -> ${real}`);
  return resolved;
}

export function assertRealFile(filePath, label = 'proof file') {
  const resolved = resolve(filePath);
  const stat = lstatSync(resolved);
  if (stat.isSymbolicLink() || !stat.isFile()) throw new Error(`${label} is not a regular file: ${resolved}`);
  const real = realpathSync(resolved);
  if (real !== resolved) throw new Error(`${label} contains a symlinked parent: ${resolved} -> ${real}`);
  return resolved;
}

export function readRegularBytes(filePath, label = 'proof file') {
  return readFileSync(assertRealFile(filePath, label));
}

export function sha256Hex(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function jsonBytes(value) {
  return Buffer.from(`${JSON.stringify(value, null, 2)}\n`);
}

export function writeFileAtomic(filePath, bytes) {
  const destination = join(assertRealDirectory(dirname(filePath), 'atomic write parent'), basename(filePath));
  const temporary = `${destination}.${process.pid}.tmp`;
  let created = false;
  try {
    writeFileSync(temporary, bytes, { flag: 'wx' });
    created = true;
    assertRealFile(temporary, 'atomic temporary entry');
    renameSync(temporary, destination);
  } catch (error) {
    if (created) {
      try {
        rmSync(temporary, { force: true });
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], 'atomic write and temporary cleanup failed');
      }
    }
    throw error;
  }
}

export function writeJsonAtomic(filePath, value) {
  const bytes = jsonBytes(value);
  const hash = sha256Hex(bytes);
  writeFileAtomic(filePath, bytes);
  return hash;
}

function readJson(filePath) {
  try {
    return JSON.parse(readRegularBytes(filePath, 'proof JSON evidence').toString('utf8'));
  } catch (error) {
    throw new Error(`invalid proof evidence ${filePath}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

export function parseCaptureLog(logLines) {
  if (!Array.isArray(logLines)) throw new Error('proof capture log must be an array');
  const captures = [];
  const seen = new Set();
  for (const [index, line] of logLines.entries()) {
    if (typeof line !== 'string') throw new Error(`proof log line ${index + 1} is not a string`);
    if (!/^\s*capture(?:\s|:)/.test(line)) continue;
    const match = line.match(CAPTURE_LINE);
    if (!match) throw new Error(`unparsed proof capture log line ${index + 1}: ${line}`);
    const [, name, captureX, captureY, restoredX, restoredY, imageStatus] = match;
    try {
      assertSafeCaptureName(name);
    } catch (error) {
      throw new Error(`unsafe proof capture name on log line ${index + 1}: ${name}`, { cause: error });
    }
    if (seen.has(name)) throw new Error(`duplicate proof capture name on log line ${index + 1}: ${name}`);
    seen.add(name);
    captures.push({
      id: name,
      file: `${name}.png`,
      captureScroll: { x: Number(captureX), y: Number(captureY) },
      restoredScroll: { x: Number(restoredX), y: Number(restoredY) },
      imageStatus,
    });
  }
  if (captures.length === 0) throw new Error('proof capture log contains no captures');
  return captures;
}

export function auditProofArtifacts({ proofDir, logLines, runId, startedAt }) {
  if (typeof runId !== 'string' || !runId) throw new Error('proof runId is required');
  if (typeof startedAt !== 'string' || Number.isNaN(Date.parse(startedAt))) throw new Error('proof startedAt must be an ISO date');
  const captures = parseCaptureLog(logLines);
  const directory = assertRealDirectory(proofDir, 'proof artifact directory');
  const entries = readdirSync(directory, { withFileTypes: true });
  const actualFiles = entries
    .filter((entry) => entry.name.endsWith('.png'))
    .map((entry) => {
      if (!entry.isFile()) throw new Error(`proof artifact is not a regular file: ${entry.name}`);
      return entry.name;
    })
    .sort();
  const expectedFiles = captures.map((capture) => capture.file).sort();
  const actualSet = new Set(actualFiles);
  const expectedSet = new Set(expectedFiles);
  const missing = expectedFiles.filter((file) => !actualSet.has(file));
  const unexpected = actualFiles.filter((file) => !expectedSet.has(file));
  if (missing.length > 0 || unexpected.length > 0) {
    throw new Error(`proof artifact set mismatch; missing=${JSON.stringify(missing)}; unexpected=${JSON.stringify(unexpected)}`);
  }
  const manifestCaptures = captures.map((capture) => {
    const bytes = readRegularBytes(join(directory, capture.file), 'proof PNG artifact');
    assertCompletePng(bytes, capture.file);
    return {
      id: capture.id,
      file: capture.file,
      bytes: bytes.length,
      sha256: sha256Hex(bytes),
      captureScroll: capture.captureScroll,
      restoredScroll: capture.restoredScroll,
      imageStatus: capture.imageStatus,
    };
  });
  return {
    version: 1,
    runId,
    startedAt,
    captures: manifestCaptures,
    summary: {
      captureEvents: manifestCaptures.length,
      uniqueCaptureNames: new Set(manifestCaptures.map((capture) => capture.id)).size,
      rootPngFiles: actualFiles.length,
    },
  };
}

export function assertStableDistIntegrity(summary) {
  const integrity = summary?.distIntegrity;
  if (
    !integrity ||
    integrity.snapshotRunId !== summary.runId ||
    integrity.snapshotUnchanged !== true ||
    integrity.filesystemUnchanged !== true ||
    integrity.currentProvenanceMatches !== true ||
    !Array.isArray(integrity.mutationEvents) ||
    integrity.mutationEvents.length > 0 ||
    integrity.auditError !== null ||
    typeof integrity.initialDistManifestSha256 !== 'string' ||
    integrity.initialDistManifestSha256.length === 0 ||
    integrity.initialDistManifestSha256 !== summary.provenance?.distManifestSha256 ||
    integrity.initialDistManifestSha256 !== integrity.finalDistManifestSha256 ||
    integrity.filesystemManifestSha256 !== summary.provenance?.distManifestSha256
  ) {
    throw new Error('complete proof summary lacks stable dist/source integrity');
  }
}

export function writeProofRunEvidence({ runDir, runId, startedAt, status, manifest, summary }) {
  const directory = assertRealDirectory(runDir, 'proof run directory');
  if (status !== 'complete' && status !== 'failed') throw new Error(`invalid proof run status: ${status}`);
  if (status === 'complete' && (!Array.isArray(summary.consoleErrors) || !Array.isArray(summary.overflow) || summary.consoleErrors.length > 0 || summary.overflow.length > 0)) {
    throw new Error('complete proof evidence requires zero console errors and zero overflow');
  }
  if (status === 'complete') assertStableDistIntegrity({ ...summary, runId });
  writeJsonAtomic(join(directory, 'run-status.json'), {
    version: 1,
    runId,
    startedAt,
    status: 'failed',
    error: 'evidence write in progress',
  });
  const manifestSha256 = writeJsonAtomic(join(directory, 'capture-manifest.json'), manifest);
  const boundSummary = { ...summary, runId, startedAt, status, artifactManifestSha256: manifestSha256 };
  const summarySha256 = writeJsonAtomic(join(directory, 'summary.json'), boundSummary);
  writeJsonAtomic(join(directory, 'run-status.json'), {
    version: 1,
    runId,
    startedAt,
    status,
    manifestSha256,
    summarySha256,
  });
  return { status, summary: boundSummary, manifestSha256, summarySha256 };
}

export function writeProofRunFailure({ runDir, runId, startedAt, error }) {
  const directory = assertRealDirectory(runDir, 'proof run directory');
  const status = {
    version: 1,
    runId,
    startedAt,
    status: 'failed',
    error: error instanceof Error ? error.stack ?? error.message : String(error),
  };
  const statusPath = join(directory, 'run-status.json');
  try {
    writeJsonAtomic(statusPath, status);
    return { invalidated: false };
  } catch (error) {
    try {
      rmSync(statusPath, { force: true });
    } catch (removeError) {
      throw new AggregateError([error, removeError], 'proof failure status removal failed');
    }
    throw error;
  }
}

export function readProofEvidence(runDir, { publishedRoot = null } = {}) {
  const directory = assertRealDirectory(runDir, 'proof evidence directory');
  const status = readJson(join(directory, 'run-status.json'));
  const resolvedRun = directory;
  const directoryId = basename(resolvedRun);
  const isPublishedRoot = publishedRoot !== null && resolvedRun === assertRealDirectory(publishedRoot, 'published proof root');
  if (!isPublishedRoot && (directoryId !== status.runId || directoryId === 'proof')) throw new Error(`proof evidence directory/runId mismatch: ${directoryId} != ${status.runId}`);
  if (status.version !== 1 || status.status !== 'complete') {
    throw new Error(`proof run is not complete: ${status.status ?? 'missing status'}`);
  }
  const summary = readJson(join(directory, 'summary.json'));
  const manifest = readJson(join(directory, 'capture-manifest.json'));
  for (const [name, evidence] of [['summary', summary], ['manifest', manifest]]) {
    if (evidence.runId !== status.runId || evidence.startedAt !== status.startedAt) {
      throw new Error(`proof ${name} run identity does not match run-status`);
    }
  }
  if (summary.status !== 'complete') throw new Error('proof summary run identity does not match run-status');
  if (!Array.isArray(summary.consoleErrors) || !Array.isArray(summary.overflow)) throw new Error('complete proof summary lacks error/overflow arrays');
  if (summary.consoleErrors.length > 0 || summary.overflow.length > 0) throw new Error('complete proof run contains console errors or overflow');
  assertStableDistIntegrity(summary);
  const manifestBytes = readRegularBytes(join(directory, 'capture-manifest.json'), 'proof manifest');
  const summaryBytes = readRegularBytes(join(directory, 'summary.json'), 'proof summary');
  if (sha256Hex(manifestBytes) !== status.manifestSha256 || summary.artifactManifestSha256 !== status.manifestSha256) {
    throw new Error('proof manifest hash does not match run-status/summary');
  }
  if (sha256Hex(summaryBytes) !== status.summarySha256) throw new Error('proof summary hash does not match run-status');
  const audited = auditProofArtifacts({
    proofDir: directory,
    logLines: summary.log,
    runId: status.runId,
    startedAt: status.startedAt,
  });
  if (JSON.stringify(audited) !== JSON.stringify(manifest)) throw new Error('proof manifest does not match fresh artifact bytes');
  if (summary.shots !== audited.summary.captureEvents || JSON.stringify(summary.artifacts) !== JSON.stringify(audited.summary)) {
    throw new Error('proof summary counts do not match the artifact manifest');
  }
  return { runDir: directory, runId: status.runId, startedAt: status.startedAt, status, summary, manifest };
}
