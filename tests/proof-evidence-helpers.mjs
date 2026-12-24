import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { auditProofArtifacts, writeProofRunEvidence } from '../scripts/proof-artifacts.mjs';

export const TEST_RUN_ID = 'run-test';
export const TEST_STARTED_AT = '2026-12-24T00:00:00.000Z';
export const TEST_PROVENANCE = Object.freeze({
  sourceCommit: 'test-source-commit',
  sourceTreeSha256: 'test-source-tree',
  sourceFiles: 1,
  workingTreeDirty: false,
  distManifestSha256: 'test-dist-manifest',
  distFileCount: 0,
  distFiles: [],
});
export const TEST_DIST_INTEGRITY = Object.freeze({
  snapshotRunId: TEST_RUN_ID,
  snapshotUnchanged: true,
  mutationEvents: [],
  initialDistManifestSha256: TEST_PROVENANCE.distManifestSha256,
  finalDistManifestSha256: TEST_PROVENANCE.distManifestSha256,
  filesystemUnchanged: true,
  filesystemManifestSha256: TEST_PROVENANCE.distManifestSha256,
  currentProvenanceMatches: true,
  auditError: null,
});

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function fixtureCrc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data = Buffer.alloc(0)) {
  const chunk = Buffer.alloc(12 + data.length);
  chunk.writeUInt32BE(data.length, 0);
  chunk.write(type, 4, 'ascii');
  data.copy(chunk, 8);
  chunk.writeUInt32BE(fixtureCrc32(chunk.subarray(4, 8 + data.length)), 8 + data.length);
  return chunk;
}

export function makePng(payload = 'proof-image', { includeIdat = true } = {}) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(1, 0);
  header.writeUInt32BE(1, 4);
  header[8] = 8;
  header[9] = 6;
  const digest = createHash('sha256').update(payload).digest();
  const chunks = [PNG_SIGNATURE, pngChunk('IHDR', header)];
  if (includeIdat) chunks.push(pngChunk('IDAT', deflateSync(Buffer.concat([Buffer.from([0]), digest.subarray(0, 4)]))));
  else chunks.push(pngChunk('tEXt', Buffer.from(payload)));
  chunks.push(pngChunk('IEND'));
  return Buffer.concat(chunks);
}

export function writePng(directory, name, payload) {
  const bytes = makePng(payload);
  writeFileSync(join(directory, name), bytes);
  return bytes;
}

export function captureLine(name, status = 'visible viewport images ready') {
  return `capture ${name}: captureScrollX=0, captureScrollY=12, restoredScrollX=0, restoredScrollY=4; ${status}`;
}

export function createEvidenceRun(root, names = ['04-scene', '04b-scene'], options = {}) {
  const runId = options.runId ?? TEST_RUN_ID;
  const startedAt = options.startedAt ?? TEST_STARTED_AT;
  const runDir = join(root, 'tmp', runId);
  mkdirSync(runDir, { recursive: true });
  names.forEach((name, index) => writePng(runDir, `${name}.png`, `${runId}-${index}`));
  const logLines = names.map((name) => captureLine(name));
  const manifest = auditProofArtifacts({ proofDir: runDir, logLines, runId, startedAt });
  const written = writeProofRunEvidence({
    runDir,
    runId,
    startedAt,
    status: options.status ?? 'complete',
    manifest,
    summary: {
      shots: names.length,
      scenes: 1,
      altEvents: [],
      artifacts: manifest.summary,
      provenance: options.provenance ?? TEST_PROVENANCE,
      distIntegrity: options.distIntegrity ?? TEST_DIST_INTEGRITY,
      log: logLines,
      consoleErrors: [],
      overflow: [],
      ...options.summaryOverrides,
    },
  });
  return { runDir, runId, startedAt, manifest, logLines, summary: written.summary };
}
