import {
  constants,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  EVIDENCE_FILES,
  assertRealDirectory,
  assertRealFile,
  auditProofArtifacts,
  jsonBytes,
  readProofEvidence,
  readRegularBytes,
  sha256Hex,
  writeJsonAtomic,
} from './proof-artifacts.mjs';
import { assertSafeCaptureName } from './proof-capture.mjs';
import { assertPublicationProvenance, provenanceSha256, readCurrentProvenance } from './proof-provenance.mjs';

export const PUBLICATION_FILES = Object.freeze(['publication.json', 'publication-status.json']);
const PUBLICATION_FILE = PUBLICATION_FILES[0];
const PUBLICATION_STATUS_FILE = PUBLICATION_FILES[1];
const ATOMIC_TEMP_FILE = /^(?:capture-manifest\.json|run-status\.json|summary\.json|publication\.json|publication-status\.json)\.\d+\.tmp$/;
const PUBLICATION_TEMP_FILE = /^\..+\.publish-tmp$/;

const sortedEntries = (entries) => [...entries].sort((a, b) => a.file.localeCompare(b.file));
const sameInventory = (actual, expected) => JSON.stringify(actual) === JSON.stringify(expected);
const pathExists = (path) => {
  try {
    lstatSync(path);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
};
const fileInventory = (file, bytes) => ({ file, bytes: bytes.length, sha256: sha256Hex(bytes) });

function readJson(filePath) {
  try {
    return JSON.parse(readRegularBytes(filePath, 'publication JSON evidence').toString('utf8'));
  } catch (error) {
    throw new Error(`invalid publication evidence ${filePath}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

export function inventoryFiles(root) {
  if (!existsSync(root)) return [];
  const directory = assertRealDirectory(root, 'proof inventory directory');
  const inventory = [];
  const walk = (current, prefix = '') => {
    const entries = readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const absolute = join(current, entry.name);
      const name = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(assertRealDirectory(absolute, 'proof inventory directory'), name);
      } else {
        const bytes = readRegularBytes(absolute, 'proof inventory file');
        inventory.push(fileInventory(name, bytes));
      }
    }
  };
  walk(directory);
  return inventory;
}

function inventoryRoot(proofDir, includePublication = true, excludedPaths = new Set()) {
  const directory = assertRealDirectory(proofDir, 'published proof root');
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => {
      if ((entry.name === 'tmp' || entry.name === 'platform') && entry.isDirectory()) return false;
      const absolute = join(directory, entry.name);
      if (excludedPaths.has(absolute)) {
        if (!entry.isFile()) throw new Error(`publication temporary entry is not a regular file: ${absolute}`);
        return false;
      }
      return includePublication || !PUBLICATION_FILES.includes(entry.name);
    })
    .map((entry) => fileInventory(entry.name, readRegularBytes(join(directory, entry.name), 'published root entry')))
    .sort((a, b) => a.file.localeCompare(b.file));
}

function assertNoTemporaryEntries(proofDir) {
  const directory = assertRealDirectory(proofDir, 'published proof root');
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (ATOMIC_TEMP_FILE.test(entry.name) || PUBLICATION_TEMP_FILE.test(entry.name)) {
      throw new Error(`publication temporary entry remains in root inventory: ${entry.name}`);
    }
  }
}

export function storyboardReferences(text) {
  const references = [...text.matchAll(/`proof\/([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*\.png)`/g)].map((match) => match[1]);
  return [...new Set(references)].sort();
}

export function assertStoryboardReferences(storyboardPath, manifest, expectedBytes = null) {
  const bytes = readRegularBytes(storyboardPath, 'proof storyboard');
  if (expectedBytes && !bytes.equals(expectedBytes)) throw new Error('storyboard changed during proof publication');
  const references = storyboardReferences(bytes.toString('utf8'));
  if (references.length === 0) throw new Error('storyboard contains no proof PNG references');
  const freshFiles = new Set(manifest.captures.map((capture) => capture.file));
  const stale = references.filter((file) => !freshFiles.has(file));
  if (stale.length > 0) throw new Error(`storyboard references are not in the fresh manifest: ${JSON.stringify(stale)}`);
  return references;
}

function validatedPngNames(names, label) {
  if (!Array.isArray(names)) throw new Error(`${label} must be an array`);
  const validated = names.map((name) => {
    if (typeof name !== 'string' || !name.endsWith('.png')) throw new Error(`unsafe ${label} entry: ${String(name)}`);
    assertSafeCaptureName(name.slice(0, -4));
    return name;
  });
  if (new Set(validated).size !== validated.length) throw new Error(`duplicate ${label} entries`);
  return [...validated].sort();
}

function readPublicationPolicy(policyPath) {
  const bytes = readRegularBytes(policyPath, 'publication policy');
  let policy;
  try {
    policy = JSON.parse(bytes.toString('utf8'));
  } catch (error) {
    throw new Error(`invalid publication policy ${policyPath}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
  if (policy.version !== 1) throw new Error('unsupported publication policy version');
  return {
    bytes,
    approvedRemovals: validatedPngNames(policy.approvedRemovedFiles, 'approved removal'),
    sha256: sha256Hex(bytes),
  };
}

function removalScope(beforeRoot, pngNames, approvedRemovals) {
  const fresh = new Set(pngNames);
  const actual = validatedPngNames(beforeRoot.filter((entry) => entry.file.endsWith('.png') && !fresh.has(entry.file)).map((entry) => entry.file), 'actual removal');
  const approved = validatedPngNames(approvedRemovals, 'approved removal');
  if (!sameInventory(actual, approved)) {
    throw new Error(`proof removal scope mismatch; actual=${JSON.stringify(actual)}; approved=${JSON.stringify(approved)}`);
  }
  return actual;
}

function readProvenance(provenanceReader, allowedDirtyPaths = []) {
  if (typeof provenanceReader !== 'function') throw new Error('publication provenanceReader is required');
  return provenanceReader(allowedDirtyPaths);
}

function assertPreservedEntries(currentRoot, preservedRoot) {
  const current = new Map(currentRoot.map((entry) => [entry.file, entry]));
  for (const expected of preservedRoot) {
    if (JSON.stringify(current.get(expected.file)) !== JSON.stringify(expected)) {
      throw new Error(`publication preserved root file changed: ${expected.file}`);
    }
  }
}

export function readPublicationEvidence({ proofDir, storyboardPath, policyPath = join(proofDir, 'publication-policy.json'), provenanceReader }) {
  assertNoTemporaryEntries(proofDir);
  const core = readProofEvidence(proofDir, { publishedRoot: proofDir });
  const receipt = readJson(join(proofDir, PUBLICATION_FILE));
  const status = readJson(join(proofDir, PUBLICATION_STATUS_FILE));
  const policy = readPublicationPolicy(policyPath);
  if (receipt.version !== 1 || status.version !== 1 || status.status !== 'complete') throw new Error('publication receipt is not complete');
  if (receipt.runId !== core.runId || status.runId !== core.runId) throw new Error('publication run identity does not match proof evidence');
  if (sha256Hex(readRegularBytes(join(proofDir, PUBLICATION_FILE), 'publication receipt')) !== status.publicationSha256) throw new Error('publication receipt hash does not match publication-status');
  if (!sameInventory(receipt.approvedRemovals, policy.approvedRemovals)) throw new Error('publication policy removal scope mismatch');
  if (JSON.stringify(receipt.provenance) !== JSON.stringify(core.summary.provenance)) throw new Error('publication provenance does not match proof evidence');
  if (status.policySha256 !== policy.sha256 || receipt.policySha256 !== policy.sha256) throw new Error('publication policySha256 mismatch');
  const afterRoot = inventoryRoot(proofDir, false);
  const afterWithPublication = inventoryRoot(proofDir, true);
  const platformRoot = assertRealDirectory(join(proofDir, 'platform'), 'proof platform directory');
  const platform = inventoryFiles(platformRoot);
  const storyboardBytes = readRegularBytes(storyboardPath, 'proof storyboard');
  const afterPngFiles = afterWithPublication.filter((entry) => entry.file.endsWith('.png')).length;
  if (
    receipt.captureEvents !== core.manifest.summary.captureEvents ||
    receipt.captureEvents !== core.manifest.captures.length ||
    receipt.rootPngFiles !== afterPngFiles ||
    core.manifest.summary.rootPngFiles !== afterPngFiles
  ) {
    throw new Error('publication capture counts do not match core evidence and root inventory');
  }
  const hashes = {
    afterRootSha256: sha256Hex(jsonBytes(afterRoot)),
    platformSha256: sha256Hex(jsonBytes(platform)),
    storyboardSha256: sha256Hex(storyboardBytes),
    approvedRemovalsSha256: sha256Hex(jsonBytes(policy.approvedRemovals)),
    policySha256: policy.sha256,
    provenanceSha256: provenanceSha256(core.summary.provenance),
  };
  for (const [field, actual] of Object.entries(hashes)) {
    if (status[field] !== actual || receipt[field] !== actual) throw new Error(`publication ${field} mismatch`);
  }
  if (!sameInventory(afterRoot, receipt.afterRoot)) throw new Error('publication after-root inventory mismatch');
  if (!sameInventory(platform, receipt.platform)) throw new Error('publication platform inventory mismatch');
  if (receipt.platformFiles !== platform.length) throw new Error('publication platform count mismatch');
  const references = assertStoryboardReferences(storyboardPath, core.manifest);
  if (!sameInventory(references, receipt.storyboardReferences)) throw new Error('publication storyboard references mismatch');
  const replacementNames = new Set([...core.manifest.captures.map((capture) => capture.file), ...EVIDENCE_FILES, ...PUBLICATION_FILES]);
  const managedNames = new Set([...replacementNames, ...policy.approvedRemovals]);
  const preserved = receipt.previousRoot.filter((entry) => !managedNames.has(entry.file));
  assertPreservedEntries(afterWithPublication, preserved);
  const afterFiles = new Set(afterWithPublication.map((entry) => entry.file));
  const expectedRemoved = receipt.previousRoot.filter((entry) => !afterFiles.has(entry.file)).map((entry) => entry.file).sort();
  if (!sameInventory(expectedRemoved, policy.approvedRemovals) || !sameInventory(receipt.removedFiles, receipt.previousRoot.filter((entry) => expectedRemoved.includes(entry.file)))) {
    throw new Error('publication removal receipt mismatch');
  }
  const publisherOwnedNames = new Set([
    ...core.manifest.captures.map((capture) => capture.file),
    ...EVIDENCE_FILES,
    ...PUBLICATION_FILES,
    ...policy.approvedRemovals,
  ]);
  const publisherDirtyPaths = [...publisherOwnedNames].sort().map((name) => join(proofDir, name));
  assertPublicationProvenance(core.summary.provenance, readProvenance(provenanceReader, publisherDirtyPaths), { requirePinned: true });
  return { core, receipt, status, afterRoot, platform, storyboardReferences: references, policy };
}

function acquirePublicationLock(stagingRoot, runId) {
  const lockPath = join(stagingRoot, 'publish.lock');
  let created = false;
  try {
    mkdirSync(lockPath);
    created = true;
    writeFileSync(join(lockPath, 'owner.json'), `${JSON.stringify({ pid: process.pid, runId })}\n`, { flag: 'wx' });
  } catch (error) {
    if (created) rmSync(lockPath, { recursive: true, force: true });
    throw new Error(`publication lock is already held or cannot be created at ${lockPath}`, { cause: error });
  }
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    rmSync(lockPath, { recursive: true, force: true });
  };
}

export function publishProofRun({ runDir, proofDir, storyboardPath, policyPath = join(proofDir, 'publication-policy.json'), provenanceReader }) {
  const resolvedProof = assertRealDirectory(proofDir, 'published proof root');
  const resolvedStagingRoot = assertRealDirectory(join(resolvedProof, 'tmp'), 'proof staging and backup root');
  if (dirname(resolvedStagingRoot) !== resolvedProof) throw new Error('proof staging root must be a direct real child of the published root');
  const resolvedRun = assertRealDirectory(runDir, 'proof run directory');
  if (dirname(resolvedRun) !== resolvedStagingRoot) throw new Error('proof run must be a direct real child of the ignored staging root');
  const evidence = readProofEvidence(resolvedRun);
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(evidence.runId) || evidence.runId === 'proof') throw new Error(`unsafe proof runId: ${evidence.runId}`);
  const policy = readPublicationPolicy(policyPath);
  const storyboardBytes = readRegularBytes(storyboardPath, 'proof storyboard');
  if (storyboardReferences(storyboardBytes.toString('utf8')).length === 0) throw new Error('storyboard contains no proof PNG references');
  assertPublicationProvenance(evidence.summary.provenance, readProvenance(provenanceReader), { requirePinned: true });
  const releaseLock = acquirePublicationLock(resolvedStagingRoot, basename(resolvedRun));
  try {
    assertPublicationProvenance(evidence.summary.provenance, readProvenance(provenanceReader), { requirePinned: true });
    assertNoTemporaryEntries(resolvedProof);
    const beforeRoot = inventoryRoot(resolvedProof);
    const platformRoot = assertRealDirectory(join(resolvedProof, 'platform'), 'proof platform directory');
    const beforePlatform = inventoryFiles(platformRoot);
    const pngNames = evidence.manifest.captures.map((capture) => capture.file);
    const approved = removalScope(beforeRoot, pngNames, policy.approvedRemovals);
    const replacementNames = new Set([...pngNames, ...EVIDENCE_FILES, ...PUBLICATION_FILES]);
    const managedNames = new Set([...replacementNames, ...approved]);
    const managedRoot = beforeRoot.filter((entry) => managedNames.has(entry.file));
    const preservedRoot = beforeRoot.filter((entry) => !managedNames.has(entry.file));
    const removedFiles = beforeRoot.filter((entry) => approved.includes(entry.file));
    const copyNames = [...pngNames, ...EVIDENCE_FILES];
    const outputNames = new Set([...managedNames, ...pngNames, ...EVIDENCE_FILES, ...PUBLICATION_FILES]);
    const ownedTemporaryPaths = new Set([
      ...copyNames.map((name) => join(resolvedProof, `.${name}.${evidence.runId}.publish-tmp`)),
      ...['run-status.json', ...PUBLICATION_FILES].map((name) => `${join(resolvedProof, name)}.${process.pid}.tmp`),
    ]);
    const publisherDirtyPaths = [...new Set([
      ...[...outputNames].map((name) => join(resolvedProof, name)),
      ...ownedTemporaryPaths,
    ])];
    const backupDir = mkdtempSync(join(resolvedStagingRoot, 'publish-backup-'));
    assertRealDirectory(backupDir, 'publication backup directory');
    const temporary = new Map();
    const backedUp = [];
    const published = [];
    const publishedExpected = new Map();
    let completedRoot = null;
    let committed = false;
    let rollbackVerified = false;
    let report = null;
    const assertBackup = (expected = managedRoot) => {
      if (!sameInventory(inventoryFiles(backupDir), sortedEntries(expected))) throw new Error('publication backup inventory does not match the managed before-root entries');
    };
    const assertCurrentEntry = (entry, root = resolvedProof) => {
      const bytes = readRegularBytes(join(root, entry.file), 'publication root entry');
      if (JSON.stringify(fileInventory(entry.file, bytes)) !== JSON.stringify(entry)) throw new Error(`publication root entry changed before move: ${entry.file}`);
    };
    const assertPreservedFiles = () => {
      for (const entry of preservedRoot) assertCurrentEntry(entry);
    };
    const assertPersistentState = (expectedRoot, label) => {
      assertPublicationProvenance(evidence.summary.provenance, readProvenance(provenanceReader, publisherDirtyPaths), { requirePinned: true });
      if (!readPublicationPolicy(policyPath).bytes.equals(policy.bytes)) throw new Error('publication policy changed during publication');
      if (!sameInventory(inventoryFiles(platformRoot), beforePlatform)) throw new Error('proof platform artifacts changed during publication');
      const currentRoot = inventoryRoot(resolvedProof, true, ownedTemporaryPaths);
      if (!sameInventory(currentRoot, expectedRoot)) throw new Error(`${label} root inventory changed during publication`);
      assertPreservedEntries(currentRoot, preservedRoot);
      assertPreservedFiles();
      return currentRoot;
    };
    const assertFinalInventory = (expectedRoot, label) => {
      assertNoTemporaryEntries(resolvedProof);
      if (!sameInventory(inventoryRoot(resolvedProof), expectedRoot)) throw new Error(`${label} final root inventory changed`);
    };
    const recordPublished = (name) => {
      const entry = fileInventory(name, readRegularBytes(join(resolvedProof, name), 'published output'));
      publishedExpected.set(name, entry);
      published.push(name);
      return entry;
    };
    const moveNew = (name) => {
      const staged = temporary.get(name);
      if (!staged) throw new Error(`publication temporary output is missing: ${name}`);
      const temporaryBytes = readRegularBytes(staged.path, 'publication temporary output');
      if (temporaryBytes.length !== staged.bytes || sha256Hex(temporaryBytes) !== staged.sha256) throw new Error(`publication temporary output changed: ${name}`);
      const target = join(resolvedProof, name);
      if (pathExists(target)) throw new Error(`publication destination appeared concurrently: ${name}`);
      renameSync(staged.path, target);
      temporary.delete(name);
      const entry = recordPublished(name);
      if (entry.bytes !== staged.bytes || entry.sha256 !== staged.sha256) throw new Error(`published output hash changed during move: ${name}`);
      return entry;
    };
    try {
      for (const name of copyNames) {
        const source = assertRealFile(join(resolvedRun, name), 'publication source');
        const bytes = readRegularBytes(source, 'publication source');
        const target = join(resolvedProof, `.${name}.${evidence.runId}.publish-tmp`);
        copyFileSync(source, target, constants.COPYFILE_EXCL);
        const copied = readRegularBytes(target, 'publication temporary output');
        if (!copied.equals(bytes)) throw new Error(`publication temporary copy differs: ${name}`);
        temporary.set(name, { path: target, bytes: copied.length, sha256: sha256Hex(copied) });
      }
      assertPersistentState(beforeRoot, 'pre-move');
      assertBackup([]);
      for (const entry of managedRoot) {
        assertCurrentEntry(entry);
        const destination = join(backupDir, entry.file);
        if (pathExists(destination)) throw new Error(`publication backup destination already exists: ${entry.file}`);
        renameSync(join(resolvedProof, entry.file), destination);
        assertCurrentEntry(entry, backupDir);
        backedUp.push(entry);
        assertPreservedFiles();
      }
      for (const name of [...pngNames, 'capture-manifest.json', 'summary.json']) moveNew(name);
      const preparedRoot = sortedEntries([...preservedRoot, ...published.map((name) => publishedExpected.get(name))]);
      assertPersistentState(preparedRoot, 'post-move');
      assertBackup();
      const rootManifestBytes = readRegularBytes(join(resolvedProof, 'capture-manifest.json'), 'published manifest');
      const rootSummaryBytes = readRegularBytes(join(resolvedProof, 'summary.json'), 'published summary');
      if (sha256Hex(rootManifestBytes) !== evidence.status.manifestSha256 || sha256Hex(rootSummaryBytes) !== evidence.status.summarySha256) {
        throw new Error('published JSON hashes changed before run-status commit');
      }
      const rootSummary = JSON.parse(rootSummaryBytes.toString('utf8'));
      const audited = auditProofArtifacts({ proofDir: resolvedProof, logLines: rootSummary.log, runId: evidence.runId, startedAt: evidence.startedAt });
      if (JSON.stringify(audited) !== JSON.stringify(evidence.manifest)) throw new Error('published artifacts do not match the staged manifest');
      const references = assertStoryboardReferences(storyboardPath, evidence.manifest, storyboardBytes);
      assertPersistentState(preparedRoot, 'pre-commit');
      assertBackup();
      moveNew('run-status.json');
      const coreRoot = sortedEntries([...preservedRoot, ...published.map((name) => publishedExpected.get(name))]);
      if (!sameInventory(inventoryRoot(resolvedProof, true, ownedTemporaryPaths), coreRoot)) throw new Error('core commit root inventory mismatch');
      const publishedEvidence = readProofEvidence(resolvedProof, { publishedRoot: resolvedProof });
      if (publishedEvidence.runId !== evidence.runId || JSON.stringify(publishedEvidence.manifest) !== JSON.stringify(evidence.manifest) || JSON.stringify(publishedEvidence.summary) !== JSON.stringify(evidence.summary)) {
        throw new Error('published evidence identity differs from the staged run');
      }
      assertPersistentState(coreRoot, 'post-evidence-audit');
      assertBackup();
      const afterRoot = coreRoot.filter((entry) => !PUBLICATION_FILES.includes(entry.file));
      if (!sameInventory(inventoryRoot(resolvedProof, false, ownedTemporaryPaths), afterRoot)) throw new Error('post-audit after-root inventory mismatch');
      report = {
        version: 1,
        runId: evidence.runId,
        publishedAt: new Date().toISOString(),
        captureEvents: publishedEvidence.manifest.summary.captureEvents,
        rootPngFiles: publishedEvidence.manifest.summary.rootPngFiles,
        approvedRemovals: approved,
        approvedRemovalsSha256: sha256Hex(jsonBytes(approved)),
        policySha256: policy.sha256,
        provenance: evidence.summary.provenance,
        provenanceSha256: provenanceSha256(evidence.summary.provenance),
        removedFiles,
        previousRoot: beforeRoot,
        afterRoot,
        afterRootSha256: sha256Hex(jsonBytes(afterRoot)),
        platformFiles: beforePlatform.length,
        platformSha256: sha256Hex(jsonBytes(beforePlatform)),
        platform: beforePlatform,
        storyboardReferences: references,
        storyboardSha256: sha256Hex(storyboardBytes),
      };
      const publicationSha256 = writeJsonAtomic(join(resolvedProof, PUBLICATION_FILE), report);
      const publicationEntry = recordPublished(PUBLICATION_FILE);
      if (publicationEntry.sha256 !== publicationSha256) throw new Error('publication receipt hash changed during write');
      writeJsonAtomic(join(resolvedProof, PUBLICATION_STATUS_FILE), {
        version: 1,
        runId: evidence.runId,
        status: 'complete',
        publicationSha256,
        afterRootSha256: report.afterRootSha256,
        platformSha256: report.platformSha256,
        storyboardSha256: report.storyboardSha256,
        approvedRemovalsSha256: report.approvedRemovalsSha256,
        policySha256: report.policySha256,
        provenanceSha256: report.provenanceSha256,
      });
      recordPublished(PUBLICATION_STATUS_FILE);
      completedRoot = sortedEntries([...afterRoot, publishedExpected.get(PUBLICATION_FILE), publishedExpected.get(PUBLICATION_STATUS_FILE)]);
      if (!sameInventory(inventoryRoot(resolvedProof, true, ownedTemporaryPaths), completedRoot)) throw new Error('publication receipt root inventory mismatch');
      readPublicationEvidence({ proofDir: resolvedProof, storyboardPath, policyPath, provenanceReader });
      assertPersistentState(completedRoot, 'post-receipt');
      assertFinalInventory(completedRoot, 'post-receipt');
      assertBackup();
      committed = true;
    } catch (error) {
      const rollbackErrors = [];
      for (const name of [...published].reverse()) {
        try {
          const path = join(resolvedProof, name);
          if (!pathExists(path)) throw new Error(`published output disappeared during rollback: ${name}`);
          const expected = publishedExpected.get(name);
          const bytes = readRegularBytes(path, 'rollback published output');
          if (JSON.stringify(fileInventory(name, bytes)) !== JSON.stringify(expected)) throw new Error(`published output changed during rollback: ${name}`);
          rmSync(path, { force: true });
        } catch (rollbackError) {
          rollbackErrors.push(rollbackError);
        }
      }
      for (const entry of [...backedUp].reverse()) {
        try {
          const backup = join(backupDir, entry.file);
          assertCurrentEntry(entry, backupDir);
          const destination = join(resolvedProof, entry.file);
          if (pathExists(destination)) throw new Error(`rollback destination appeared concurrently: ${entry.file}`);
          copyFileSync(backup, destination, constants.COPYFILE_EXCL);
          assertCurrentEntry(entry);
          rmSync(backup, { force: true });
        } catch (rollbackError) {
          rollbackErrors.push(rollbackError);
        }
      }
      if (rollbackErrors.length === 0) {
        try {
          if (!sameInventory(inventoryRoot(resolvedProof, true, ownedTemporaryPaths), beforeRoot)) throw new Error('root inventory mismatch after rollback');
          if (!sameInventory(inventoryFiles(platformRoot), beforePlatform)) throw new Error('platform inventory mismatch after rollback');
          if (!readPublicationPolicy(policyPath).bytes.equals(policy.bytes)) throw new Error('policy changed during rollback');
          rollbackVerified = true;
        } catch (verificationError) {
          rollbackErrors.push(verificationError);
        }
      }
      if (!rollbackVerified) {
        throw new Error(`proof publication and rollback failed; backup preserved at ${backupDir}: ${error instanceof Error ? error.message : String(error)}; ${rollbackErrors.map(String).join('; ')}`, { cause: error });
      }
      throw new Error(`proof publication failed; previous root restored: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    } finally {
      for (const staged of temporary.values()) rmSync(staged.path, { force: true });
      if (!committed && rollbackVerified) {
        assertNoTemporaryEntries(resolvedProof);
        rmSync(backupDir, { recursive: true, force: true });
      }
    }
    let backupPreservationPath = backupDir;
    try {
      assertPersistentState(completedRoot, 'pre-backup-cleanup');
      assertFinalInventory(completedRoot, 'pre-backup-cleanup');
      assertBackup();
      const trashDir = `${backupDir}-delete`;
      if (pathExists(trashDir)) throw new Error(`publication trash destination exists: ${trashDir}`);
      renameSync(backupDir, trashDir);
      backupPreservationPath = trashDir;
      rmSync(trashDir, { recursive: true, force: true });
    } catch (error) {
      throw new Error(`proof run ${evidence.runId} published but backup preserved at ${backupPreservationPath}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
    return report;
  } finally {
    releaseLock();
  }
}

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  try {
    const proofDir = join(ROOT, 'proof');
    const storyboardPath = join(ROOT, 'docs/media/demo-storyboard.md');
    const provenanceReader = (allowedDirtyPaths = []) => readCurrentProvenance(ROOT, {
      allowedDirtyPaths: allowedDirtyPaths.map((path) => relative(ROOT, path).split('\\').join('/')),
    });
    if (process.argv[2] === '--verify') {
      const evidence = readPublicationEvidence({ proofDir, storyboardPath, provenanceReader });
      console.log(JSON.stringify({ runId: evidence.core.runId, status: evidence.status.status, artifacts: evidence.core.manifest.summary, platformFiles: evidence.platform.length, storyboardReferences: evidence.storyboardReferences.length }, null, 2));
    } else {
      if (!process.argv[2]) throw new Error('usage: node scripts/proof-publish.mjs <proof/tmp/run-id> | --verify');
      const report = publishProofRun({ runDir: resolve(process.argv[2]), proofDir, storyboardPath, provenanceReader });
      console.log(JSON.stringify({ runId: report.runId, captureEvents: report.captureEvents, rootPngFiles: report.rootPngFiles, removedFiles: report.removedFiles.map((entry) => entry.file), platformFiles: report.platformFiles, storyboardReferences: report.storyboardReferences.length }, null, 2));
    }
  } catch (error) {
    console.error(error instanceof Error ? error.stack ?? error.message : String(error));
    process.exitCode = 1;
  }
}
