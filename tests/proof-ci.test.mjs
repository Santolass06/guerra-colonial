import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const proofSource = readFileSync(new URL('../scripts/proof.mjs', import.meta.url), 'utf8');
const proofPublishSource = readFileSync(new URL('../scripts/proof-publish.mjs', import.meta.url), 'utf8');
const visualRightsRegister = JSON.parse(readFileSync(new URL('../research/sources/visual-rights-register.json', import.meta.url), 'utf8'));

function jobBlock(name) {
  const lines = workflow.split('\n');
  const start = lines.indexOf(`  ${name}:`);
  if (start < 0) throw new Error(`missing ${name} job`);
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^ {2}\S/.test(lines[index])) {
      end = index;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

const check = jobBlock('check');
const proof = jobBlock('proof');

const DATED_ADDENDA_HEADING = '## Dated exact-commit addenda (not current state)';
const DATED_RIGHTS_HEADING = "## Dated revision-5 reference and tables (status/counts are not current; only section 7's release-gating rule remains active)";
const DATED_READINESS_HEADING = '## Dated publishing reference and active legal decision prompts (technical/status wording is not current)';
const RIGHTS_OPEN_ITEMS_HEADING = '### 3. Dated revision-5 open items and gate state';
const RIGHTS_CLAIM_LIMITS_HEADING = '### 5. Dated revision-5 claim limits';
const RIGHTS_RELEASE_RULE_HEADING = '### 7. Release-gating rule (active; use revision 6 for current item status)';
const RIGHTS_REPRODUCTION_HEADING = '### 8. Dated revision-5 reproduction and verification';
const READINESS_GAP_HEADING = '### 7. Gap list with owners (dated technical/status rows; legal decisions still follow the reading rule above)';
const PROCESS_CLOSURES_CLAUSE = 'OI-08/OI-15/OI-17/OI-18/OI-19 retain their exact-commit process closures and OI-23 is unchanged';
const EXTERNAL_RIGHTS_OPEN_CLAUSE = 'OI-10, OI-13, OI-21, OI-22 and every external source/rights item remain open';
const RIGHTS_OI10_DECISION_CLAUSE = 'OI-10 needs a written Lead-scope + CEO delete/preserve decision, with preservation of the nine alternate SVGs outside the distributed game recommended';
const READINESS_OI10_DECISION_CLAUSE = 'OI-10 still needs a written Lead-scope + CEO delete/preserve decision';
const APPROVED_RIGHTS_CURRENT_SHA256 = '6cb08c78391827dce50dc60df649e2a7bd69b1cc4de7aac29e35058983ef5dbf';
const APPROVED_READINESS_CURRENT_SHA256 = '436dc81aa1cbc003a4b255278b0b976ab77eaaad50df6167328f443e83cbb930';
const APPROVED_RIGHTS_DOCUMENT_SHA256 = '0003a0eaac5a300720102049ea59db9a0408dce0ef5c1d018b366c002e264028';
const APPROVED_READINESS_DOCUMENT_SHA256 = 'a89fcc4704bf2e600e034ea1fa92def04d925d13d6f5e7ad56b81d4222cda081';
const APPROVED_RIGHTS_HEADINGS = [
  '# Publishing note — visual historical/rights register (revision 6 current)',
  DATED_ADDENDA_HEADING,
  DATED_RIGHTS_HEADING,
  '### 1. Dated revision-5 derived inventory',
  '### 2. Rights and source semantics',
  RIGHTS_OPEN_ITEMS_HEADING,
  '### 4. Dated revision-5 claims',
  RIGHTS_CLAIM_LIMITS_HEADING,
  '### 6. Dated revision-5 owner table',
  RIGHTS_RELEASE_RULE_HEADING,
  RIGHTS_REPRODUCTION_HEADING,
  '### 9. Files changed in revision 5',
];
const APPROVED_READINESS_HEADINGS = [
  '# Publishing readiness — privacy, legal, ratings, store copy, IP, accessibility',
  DATED_ADDENDA_HEADING,
  DATED_READINESS_HEADING,
  '### 1. Privacy & no-telemetry statement (verified in code)',
  '### 2. EULA / legal position — questions for CEO & counsel',
  '### 3. IARC / PEGI age-rating pre-questionnaire (publisher pre-answers; **not a rating**)',
  '### 4. Store-page copy guardrails',
  '### 5. Copyright / IP ownership note',
  '### 6. Accessibility features for the store page',
  READINESS_GAP_HEADING,
];
const APPROVED_RELEASE_RULE_BODY = 'Do not publish, declare G6 closure, or describe any asset as rights-cleared while the applicable open items stand. The process prerequisite for OI-08/OI-15/OI-17/OI-18/OI-19 is met only at product commit `8fad925b8e69eec1c53e4073f623544910e3a308` and only for process/gate scope. Before any release claim: (a) counsel/CEO must record decisions and actual licence/permission evidence for rights items; (b) attribution/share-alike/change/permission obligations must be closed with evidence and any rights-cleared row must have a verified clearanceReview plus a repo-local JSON evidence record matching assetId/reference/reviewer/date and recording clearanceVerified=true and obligationsClosed=true; (c) external source/history/CEO items and accepted exclusions must be explicit; and (d) the generated mirror and semantic validator must pass on the exact release tree. A recorded licence tag or process checkpoint alone never satisfies these conditions.';

function segmentSha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function headingLines(text) {
  return text.split('\n').filter((line) => /^#{1,6} /.test(line));
}

function assertHeadingInventory(text, expected, label) {
  if (JSON.stringify(headingLines(text)) !== JSON.stringify(expected)) throw new Error(`${label} heading inventory or order differs from the approved structure`);
}

function headingStart(text, heading, label) {
  let offset = 0;
  let found = null;
  for (const line of text.split('\n')) {
    if (line === heading) {
      if (found !== null) throw new Error(`${label} has duplicate heading line: ${heading}`);
      found = offset;
    }
    offset += line.length + 1;
  }
  if (found === null) throw new Error(`${label} is missing exact full heading line: ${heading}`);
  return found;
}

function currentSegment(text, label) {
  return text.slice(0, headingStart(text, DATED_ADDENDA_HEADING, label));
}

function requiredSegment(text, start, end, label) {
  const startIndex = headingStart(text, start, label);
  const endIndex = headingStart(text.slice(startIndex + start.length), end, label) + startIndex + start.length;
  return text.slice(startIndex, endIndex);
}

function readRegisterStatus(register) {
  const openIds = new Set(register.openItems.map((item) => item.id));
  const resolvedIds = new Set(register.resolvedItems.map((item) => item.id));
  const oi11 = register.resolvedItems.find((item) => item.id === 'OI-11');
  const oi11Commit = oi11?.commitEvidence?.productCommit;
  const processCommit = register.resolvedItems.find((item) => item.id === 'OI-08')?.commitEvidence?.productCommit;
  if (!oi11Commit || !processCommit) throw new Error('register resolved commit evidence is missing');
  const items = register.summary.items;
  const rightsCleared = register.summary.rights.rightsClearedAssets;
  const approvedNumericPhrases = new Set([
    `${items.totalOpen} open`,
    `${items.resolved} resolved`,
    `${items.process} open`,
    `${register.summary.provenance.sourceOpenAssets} open`,
    `${register.summary.rights.rightsOpenAssets} open`,
  ].map((phrase) => phrase.toLowerCase()));
  const approvedOiClauses = new Set([
    `OI-11 is resolved for process/gate scope at \`${oi11Commit}\``,
    `OI-11 is closed for process/gate scope at \`${oi11Commit}\``,
    PROCESS_CLOSURES_CLAUSE,
    EXTERNAL_RIGHTS_OPEN_CLAUSE,
    RIGHTS_OI10_DECISION_CLAUSE,
    READINESS_OI10_DECISION_CLAUSE,
    `The process prerequisite for OI-08/OI-15/OI-17/OI-18/OI-19 is met only at product commit \`${processCommit}\` and only for process/gate scope`,
  ]);
  return {
    revision: register.revision,
    totalOpen: items.totalOpen,
    resolved: items.resolved,
    process: items.process,
    openIds,
    resolvedIds,
    oi11Commit,
    rightsClearedPhrase: rightsCleared === 0 ? 'zero rights-cleared' : `${rightsCleared} rights-cleared`,
    approvedNumericPhrases,
    approvedOiClauses,
  };
}

function statusClauses(text) {
  return text.split(/[.;]/);
}

function assertApprovedStatus(text, label, register, { requireTotals = false, requireProcess = false } = {}) {
  const status = readRegisterStatus(register);
  for (const clause of statusClauses(text)) {
    const ids = [...new Set([...clause.matchAll(/OI-\d{2}/g)].map((match) => match[0]))];
    if (ids.length === 0) continue;
    const approvedClause = clause.trim();
    if (!status.approvedOiClauses.has(approvedClause)) throw new Error(`${label} contains an unapproved OI clause: ${approvedClause}`);
    const open = /\bopen\b/i.test(clause);
    const resolved = /\b(?:resolved|closed|closures?)\b/i.test(clause);
    if (!open && !resolved) continue;
    if (open && resolved) throw new Error(`${label} has an ambiguous mixed-status clause: ${clause.trim()}`);
    if (/\b(?:not|no\s+longer|never)\b/i.test(clause)) throw new Error(`${label} has a negated non-canonical status clause: ${clause.trim()}`);
    for (const id of ids) {
      const isOpen = status.openIds.has(id);
      const isResolved = status.resolvedIds.has(id);
      if (!isOpen && !isResolved) throw new Error(`${label} mentions unknown register item ${id}`);
      if (open && !isOpen) throw new Error(`${label} contradicts the register by marking ${id} open`);
      if (resolved && !isResolved) throw new Error(`${label} contradicts the register by marking ${id} resolved/closed`);
    }
  }
  for (const match of text.matchAll(/\b\d+\s+(?:open|resolved)\b/gi)) {
    const claim = match[0].toLowerCase();
    if (!status.approvedNumericPhrases.has(claim)) throw new Error(`${label} contains unapproved numeric status: ${claim}`);
  }
  for (const match of text.matchAll(/\brevision[-\s](\d+)\b/gi)) {
    if (Number(match[1]) !== status.revision) throw new Error(`${label} contradicts register revision ${status.revision}`);
  }
  for (const match of text.matchAll(/\b(?:\d+|zero)\s+rights-cleared\b/gi)) {
    if (match[0].toLowerCase() !== status.rightsClearedPhrase) throw new Error(`${label} contradicts rights-cleared status ${status.rightsClearedPhrase}`);
  }
  if (requireTotals) {
    const totals = `${status.totalOpen} open / ${status.resolved} resolved`;
    if (!text.includes(totals)) throw new Error(`${label} is missing approved register totals: ${totals}`);
    if (!text.includes(status.rightsClearedPhrase)) throw new Error(`${label} is missing approved clearance status: ${status.rightsClearedPhrase}`);
  }
  if (requireProcess) {
    const process = `${status.process} open process ${status.process === 1 ? 'item' : 'items'}`;
    if (!text.includes(process)) throw new Error(`${label} is missing approved process status: ${process}`);
  }
}

function assertRequiredItemStatus(text, id, label, register) {
  const status = readRegisterStatus(register);
  const expectedOpen = status.openIds.has(id);
  if (!expectedOpen && !status.resolvedIds.has(id)) throw new Error(`${label} requires unknown register item ${id}`);
  const found = statusClauses(text).some((clause) => {
    if (!clause.includes(id)) return false;
    const open = /\bopen\b/i.test(clause);
    const resolved = /\b(?:resolved|closed|closures?)\b/i.test(clause);
    return expectedOpen ? open && !resolved : resolved && !open;
  });
  if (!found) throw new Error(`${label} is missing required ${expectedOpen ? 'open' : 'resolved/closed'} status for ${id}`);
}

function validatePublishingDocuments(publishingRights, publishingReadiness, register = visualRightsRegister) {
  if (segmentSha256(publishingRights) !== APPROVED_RIGHTS_DOCUMENT_SHA256) throw new Error('rights complete document differs from the approved bytes');
  if (segmentSha256(publishingReadiness) !== APPROVED_READINESS_DOCUMENT_SHA256) throw new Error('readiness complete document differs from the approved bytes');
  assertHeadingInventory(publishingRights, APPROVED_RIGHTS_HEADINGS, 'rights');
  assertHeadingInventory(publishingReadiness, APPROVED_READINESS_HEADINGS, 'readiness');
  const status = readRegisterStatus(register);
  const rightsCurrent = currentSegment(publishingRights, 'rights');
  const readinessCurrent = currentSegment(publishingReadiness, 'readiness');
  if (segmentSha256(rightsCurrent) !== APPROVED_RIGHTS_CURRENT_SHA256) throw new Error('rights current segment differs from the approved complete text');
  if (segmentSha256(readinessCurrent) !== APPROVED_READINESS_CURRENT_SHA256) throw new Error('readiness current segment differs from the approved complete text');
  const oi11Resolved = `OI-11 is resolved for process/gate scope at \`${status.oi11Commit}\``;
  const oi11Closed = `OI-11 is closed for process/gate scope at \`${status.oi11Commit}\``;
  for (const needle of [oi11Resolved, PROCESS_CLOSURES_CLAUSE, EXTERNAL_RIGHTS_OPEN_CLAUSE, RIGHTS_OI10_DECISION_CLAUSE]) {
    if (!rightsCurrent.includes(needle)) throw new Error(`rights current segment is missing: ${needle}`);
  }
  for (const needle of ['Current candidate scope', oi11Closed, EXTERNAL_RIGHTS_OPEN_CLAUSE, READINESS_OI10_DECISION_CLAUSE, 'human audio', 'Manual screen-reader', 'CEO playtest', 'hosted CI']) {
    if (!readinessCurrent.includes(needle)) throw new Error(`readiness current segment is missing: ${needle}`);
  }
  assertApprovedStatus(rightsCurrent, 'rights current segment', register, { requireTotals: true, requireProcess: true });
  assertApprovedStatus(readinessCurrent, 'readiness current segment', register, { requireTotals: true });
  for (const id of ['OI-10', 'OI-13', 'OI-21', 'OI-22', 'OI-11']) {
    assertRequiredItemStatus(rightsCurrent, id, 'rights current segment', register);
    assertRequiredItemStatus(readinessCurrent, id, 'readiness current segment', register);
  }
  const rightsDatedIndex = headingStart(publishingRights, DATED_RIGHTS_HEADING, 'rights dated reference');
  const rightsOpenItemsIndex = headingStart(publishingRights, RIGHTS_OPEN_ITEMS_HEADING, 'rights open items');
  const rightsClaimLimitsIndex = headingStart(publishingRights, RIGHTS_CLAIM_LIMITS_HEADING, 'rights claim limits');
  if (rightsOpenItemsIndex < rightsDatedIndex) throw new Error('rights open-items table is not inside dated history');
  if (rightsClaimLimitsIndex < rightsDatedIndex) throw new Error('rights claim limits are not inside dated history');
  const readinessDatedIndex = headingStart(publishingReadiness, DATED_READINESS_HEADING, 'readiness dated reference');
  const readinessGapIndex = headingStart(publishingReadiness, READINESS_GAP_HEADING, 'readiness gap list');
  if (readinessGapIndex < readinessDatedIndex) throw new Error('readiness gap list is not inside dated history');
  const releaseSegment = requiredSegment(publishingRights, RIGHTS_RELEASE_RULE_HEADING, RIGHTS_REPRODUCTION_HEADING, 'active release-gating rule');
  const releaseBody = releaseSegment.slice(RIGHTS_RELEASE_RULE_HEADING.length).trim();
  if (releaseBody !== APPROVED_RELEASE_RULE_BODY) throw new Error('active release-gating rule body differs from the approved protective text');
  assertApprovedStatus(releaseBody, 'active release-gating rule', register);
  return true;
}

describe('proof CI workflow', () => {
  it('preserves check and gives proof an isolated, dependent toolchain', () => {
    for (const required of [
      'actions/checkout@v4',
      'node-version: 22',
      'cache: npm',
      'npm ci',
      'npx playwright install --with-deps chromium',
      'npm run check',
    ]) {
      expect(check).toContain(required);
    }
    expect(proof).toMatch(/needs:\s*check/);
    expect(proof).toContain('actions/checkout@v4');
    expect(proof).toMatch(/clean:\s*true/);
    expect(proof).toMatch(/node-version:\s*22/);
    expect(proof).toMatch(/cache:\s*npm/);
    expect(proof).toContain('npm ci');
    expect(proof).toContain('npx playwright install --with-deps chromium');
  });

  it('builds and runs the real proof with isolated telemetry and its port-0 server', () => {
    expect(proof).toMatch(/export VITE_BASE=\//);
    expect(proof).toMatch(/export VITE_TELEMETRY=0/);
    expect(proof).toMatch(/TELEMETRY_LOG=.*mktemp.*\$RUNNER_TEMP/);
    expect(proof).toContain('npm run build');
    expect(proof).toContain('npm run proof');
    expect(proof).not.toContain('npm run preview');
    expect(proof).not.toContain('4173');
    expect(proofSource).toMatch(/preview:\s*\{[^}]*\bport:\s*0\b/s);
  });

  it('requires a clean worktree before and after the proof', () => {
    const before = proof.indexOf('Require a clean worktree before');
    const build = proof.indexOf('npm run build');
    const run = proof.indexOf('npm run proof');
    const after = proof.indexOf('Require a clean worktree after');
    expect(before).toBeGreaterThanOrEqual(0);
    expect(before).toBeLessThan(build);
    expect(after).toBeGreaterThan(run);
    expect(proof.slice(before, build)).toContain('git status --porcelain');
    expect(proof.slice(after)).toContain('git status --porcelain');
    expect(proof.slice(after)).toMatch(/if:\s*always\(\)/);
    expect(proof.match(/git status --porcelain/g)).toHaveLength(2);
    expect(proof).toContain('git diff --exit-code');
    expect(proof).toContain('git diff --cached --exit-code');
  });

  it('validates the staged run and current operational evidence guidance', () => {
    expect(proof).toContain("entry.name.startsWith('run-')");
    expect(proof).toContain('runs.length !== 1');
    const evidenceCall = 'const evidence = readProofEvidence(runDir);';
    const provenanceCall = 'const current = readCurrentProvenance(root, { distRoot: runDir });';
    const assertionCall = 'assertPublicationProvenance(evidence.summary.provenance, current, { requirePinned: true });';
    expect(proof).toContain(evidenceCall);
    expect(proof).toContain(provenanceCall);
    expect(proof).toContain(assertionCall);
    expect(proof.indexOf(evidenceCall)).toBeLessThan(proof.indexOf(provenanceCall));
    expect(proof.indexOf(provenanceCall)).toBeLessThan(proof.indexOf(assertionCall));
    expect(proof).toContain('captureEvents');
    expect(proof).toContain('rootPngFiles');
    expect(proof).toContain('proof run ${evidence.runId}');
    expect(proofPublishSource).not.toContain('requirePinned = false');
    expect(proofPublishSource).toContain('const publisherOwnedNames = new Set([');
    expect(proofPublishSource).toContain('readProvenance(provenanceReader, publisherDirtyPaths)');
    const handoff = readFileSync(new URL('../HANDOFF.md', import.meta.url), 'utf8');
    const context = readFileSync(new URL('../plan/CONTEXT.md', import.meta.url), 'utf8');
    expect(handoff).toContain('explicit `proof/tmp/run-<id>` path');
    expect(handoff).toContain('separate fresh-clean-worktree check/proof legs');
    expect(handoff).toContain('Do not run `git clean`');
    expect(handoff).toContain('fixed-port a11y');
    expect(handoff).toContain('proof/a11y-report.json');
    expect(context).toContain('empty `proof/tmp`');
    const agents = readFileSync(new URL('../AGENTS.md', import.meta.url), 'utf8');
    const playbook = readFileSync(new URL('../plan/agent-playbook.md', import.meta.url), 'utf8');
    const lessons = readFileSync(new URL('../plan/lessons.md', import.meta.url), 'utf8');
    const releaseChecklist = readFileSync(new URL('../plan/release-checklist.md', import.meta.url), 'utf8');
    const productionLog = readFileSync(new URL('../plan/production-log.md', import.meta.url), 'utf8');
    const publishingRights = readFileSync(new URL('../plan/publishing-visual-rights.md', import.meta.url), 'utf8');
    const publishingReadiness = readFileSync(new URL('../plan/publishing-readiness.md', import.meta.url), 'utf8');
    expect(agents).toContain('no in-place evidence mutation');
    expect(agents).not.toContain('never edited manually');
    expect(agents).toContain('D33 publication HEAD freeze — supersession for every active instruction in this file');
    const agentLines = agents.split('\n');
    for (const prefix of [
      '3. Continue autonomously',
      '6. **Evidence gate before commit:**',
      '7. **One home per fact:**',
      '8. **Quality bar:**',
      '10. **Generated-copy hygiene:**',
    ]) {
      const rule = agentLines.find((line) => line.startsWith(prefix));
      expect(rule).toBeDefined();
      expect(rule).toContain('D33 publication HEAD freeze');
      expect(rule).toContain('immediate `--verify`');
    }
    const evidenceRule = agentLines.find((line) => line.startsWith('6. **Evidence gate before commit:**'));
    const generatedCopyRule = agentLines.find((line) => line.startsWith('10. **Generated-copy hygiene:**'));
    expect(evidenceRule).toContain('do not commit or push');
    expect(generatedCopyRule).toContain('log them in `plan/lessons.md` only after the immediate `--verify`');
    expect(playbook).toContain('D33 publication HEAD freeze — supersession for every active instruction below');
    expect(playbook).toContain('make no non-publisher repository edits');
    const playbookLines = playbook.split('\n');
    for (const prefix of [
      '- **Lead / Director',
      '- The lead integrates:',
      '2. **Plan and delegate:**',
      '5. **Docs:**',
      '6. **Checkpoint / push authorisation:**',
      '4. Continue from `plan/CONTEXT.md`',
      '- **Generated-copy hygiene:**',
    ]) {
      const rule = playbookLines.find((line) => line.startsWith(prefix));
      expect(rule).toBeDefined();
      expect(rule).toContain('D33 publication HEAD freeze');
      expect(rule).toContain('immediate `--verify`');
    }
    expect(handoff).not.toContain('must not be edited manually');
    expect(handoff).toContain('no non-publisher dirty paths');
    expect(context).toContain('no non-publisher dirty paths');
    expect(lessons).toContain('D33 evidence-rule supersession');
    expect(releaseChecklist.split('\n')).toContain('## Dated cycle-9 and earlier history (all addenda and tables below are not current state; authoritative current state is the D36 combined-candidate addendum above and register revision 6)');
    expect(productionLog).toContain('## Dated production history');
    const releaseCurrent = releaseChecklist.split('## Dated cycle-9 and earlier history')[0];
    const productionCurrent = productionLog.split('## Dated production history')[0];
    expect(releaseCurrent).toContain('D36 combined-candidate status addendum (authoritative;');
    expect(releaseCurrent).toContain('Clean-worktree legs require that new reviewed HEAD, not `c3c306d`');
    expect(releaseCurrent).toContain('Pre-checkpoint proof-hygiene/full-proof-CI status addendum (dated pre-proof snapshot; superseded');
    expect(productionCurrent).toContain('D36 combined-candidate production addendum (authoritative;');
    expect(productionCurrent).toContain('clean-worktree legs only at that new reviewed HEAD');
    expect(productionCurrent).toContain('Register revision 6');
    expect(validatePublishingDocuments(publishingRights, publishingReadiness)).toBe(true);
    const duplicateSectionReplay = publishingRights
      .replace(APPROVED_RELEASE_RULE_BODY, 'OI-11 is open')
      .replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n\n${RIGHTS_RELEASE_RULE_HEADING}\n\n${APPROVED_RELEASE_RULE_BODY}\n\n${RIGHTS_REPRODUCTION_HEADING}`);
    const documentMutations = [
      ['rights open-items dated qualifier', publishingRights.replace(RIGHTS_OPEN_ITEMS_HEADING, '### 3. Open items and gate state'), null],
      ['rights claim-limits dated qualifier', publishingRights.replace(RIGHTS_CLAIM_LIMITS_HEADING, '### 5. What must not be claimed'), null],
      ['readiness gap-list dated qualifier', null, publishingReadiness.replace(READINESS_GAP_HEADING, '### 7. Gap list with owners')],
      ['release-rule active qualifier', publishingRights.replace(RIGHTS_RELEASE_RULE_HEADING, '### 7. Release-gating rule'), null],
      ['rights current OI-11-open injection', publishingRights.replace(DATED_ADDENDA_HEADING, `OI-11 remains formally open\n\n${DATED_ADDENDA_HEADING}`), null],
      ['readiness current revision-5 injection', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `Revision 5 remains 17 open / 6 resolved\n\n${DATED_ADDENDA_HEADING}`)],
      ['release-rule OI-11-open injection', publishingRights.replace(RIGHTS_RELEASE_RULE_HEADING, `${RIGHTS_RELEASE_RULE_HEADING}\nOI-11 remains open`), null],
      ['rights dated-reference boundary removal', publishingRights.replace(DATED_RIGHTS_HEADING, '## Revision 5 reference'), null],
      ['readiness dated-reference boundary removal', null, publishingReadiness.replace(DATED_READINESS_HEADING, '## Publishing reference')],
      ['rights current/dated boundary removal', publishingRights.replace(DATED_ADDENDA_HEADING, '## Addenda'), null],
      ['rights current OI-11-is-open injection', publishingRights.replace(DATED_ADDENDA_HEADING, `OI-11 is open\n\n${DATED_ADDENDA_HEADING}`), null],
      ['release-rule OI-11-is-open injection', publishingRights.replace(APPROVED_RELEASE_RULE_BODY, `${APPROVED_RELEASE_RULE_BODY}\nOI-11 is open`), null],
      ['release-rule rights-cleared clause deletion', publishingRights.replace(APPROVED_RELEASE_RULE_BODY, APPROVED_RELEASE_RULE_BODY.replace(' or describe any asset as rights-cleared while the applicable open items stand', '')), null],
      ['release-rule licence-evidence clause deletion', publishingRights.replace(APPROVED_RELEASE_RULE_BODY, APPROVED_RELEASE_RULE_BODY.replace(' and actual licence/permission evidence for rights items', '')), null],
      ['release-rule clearance-record clause deletion', publishingRights.replace(APPROVED_RELEASE_RULE_BODY, APPROVED_RELEASE_RULE_BODY.replace(' plus a repo-local JSON evidence record matching assetId/reference/reviewer/date and recording clearanceVerified=true and obligationsClosed=true', '')), null],
      ['rights OI-10 decision-clause deletion', publishingRights.replace(RIGHTS_OI10_DECISION_CLAUSE, 'OI-10 requires a decision'), null],
      ['readiness external-rights clause deletion', null, publishingReadiness.replace(EXTERNAL_RIGHTS_OPEN_CLAUSE, 'External rights require review')],
      ['lowercase OI identifier injection', publishingRights.replace(DATED_ADDENDA_HEADING, `oi-11 is open\n\n${DATED_ADDENDA_HEADING}`), null],
      ['Unicode-dash OI identifier injection', publishingRights.replace(DATED_ADDENDA_HEADING, `OI\u201311 is open\n\n${DATED_ADDENDA_HEADING}`), null],
      ['lowercase closed-item injection', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `oi-10 is closed\n\n${DATED_ADDENDA_HEADING}`)],
      ['noun-form numeric injection', publishingRights.replace(DATED_ADDENDA_HEADING, `17 items open\n\n${DATED_ADDENDA_HEADING}`), null],
      ['colon-form revision injection', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `revision: 5\n\n${DATED_ADDENDA_HEADING}`)],
      ['nonnumeric clearance injection', publishingRights.replace(DATED_ADDENDA_HEADING, `all rights-cleared\n\n${DATED_ADDENDA_HEADING}`), null],
      ['wrong-subject zero-open injection', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `0 open external rights items\n\n${DATED_ADDENDA_HEADING}`)],
      ['rights complete-heading active replacement', publishingRights.replace(DATED_ADDENDA_HEADING, '## Dated exact-commit addenda — ACTIVE: OI-11 is open'), null],
      ['readiness complete-heading active replacement', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, '## Dated exact-commit addenda — ACTIVE: OI-11 is open')],
      ['duplicate active-section replay', duplicateSectionReplay, null],
      ['unapproved active-heading injection', publishingRights.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n## ACTIVE: OI-11 is open`), null],
      ['rights indented ATXX heading', publishingRights.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n  ## ACTIVE: OI-11 is open`), null],
      ['readiness indented ATXX heading', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n  ## ACTIVE: OI-11 is open`)],
      ['rights Setext heading', publishingRights.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\nACTIVE: OI-11 is open\n---`), null],
      ['readiness Setext heading', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\nACTIVE: OI-11 is open\n---`)],
      ['rights raw-HTML heading', publishingRights.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n<h2>ACTIVE: OI-11 is open</h2>`), null],
      ['readiness raw-HTML heading', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n<h2>ACTIVE: OI-11 is open</h2>`)],
      ['rights indented duplicate release', publishingRights.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n  ${RIGHTS_RELEASE_RULE_HEADING}\n\nOI-11 is open`), null],
      ['readiness indented duplicate gap list', null, publishingReadiness.replace(DATED_ADDENDA_HEADING, `${DATED_ADDENDA_HEADING}\n  ${READINESS_GAP_HEADING}\n\nOI-11 is open`)],
    ];
    for (const [label, rights, readiness] of documentMutations) {
      const mutatedRights = rights ?? publishingRights;
      const mutatedReadiness = readiness ?? publishingReadiness;
      if (mutatedRights === publishingRights && mutatedReadiness === publishingReadiness) throw new Error(`ineffective document mutation: ${label}`);
      expect(() => validatePublishingDocuments(mutatedRights, mutatedReadiness), label).toThrow();
    }
    for (const [label, text] of [
      ['direct OI-11-is-open contradiction', 'OI-11 is open'],
      ['direct negated open-item contradiction', 'OI-10 is not open'],
      ['direct unapproved numeric status', '17 open'],
      ['direct mixed-status clause', 'OI-11 is resolved and OI-10 is open'],
      ['direct unresolved paraphrase', 'OI-11 is unresolved'],
      ['direct pending paraphrase', 'OI-11 is pending'],
      ['direct awaiting-closure paraphrase', 'OI-11 awaits closure'],
    ]) {
      expect(() => assertApprovedStatus(text, label, visualRightsRegister), label).toThrow();
    }
    const wrongRevision = JSON.parse(JSON.stringify(visualRightsRegister));
    wrongRevision.revision = 5;
    expect(() => validatePublishingDocuments(publishingRights, publishingReadiness, wrongRevision)).toThrow();
    const wrongCommit = JSON.parse(JSON.stringify(visualRightsRegister));
    wrongCommit.resolvedItems.find((item) => item.id === 'OI-11').commitEvidence.productCommit = '0'.repeat(40);
    expect(() => validatePublishingDocuments(publishingRights, publishingReadiness, wrongCommit)).toThrow();
  });

  it('uploads only the validated run directory with bounded retention', () => {
    expect(proof).toContain('actions/upload-artifact@v4');
    expect(proof).toMatch(/path:\s*\$\{\{ steps\.evidence\.outputs\.run_dir \}\}/);
    expect(proof).toMatch(/if-no-files-found:\s*error/);
    const retentionDays = Number(proof.match(/retention-days:\s*(\d+)/)?.[1]);
    expect(retentionDays).toBeGreaterThan(0);
    expect(retentionDays).toBeLessThanOrEqual(90);
    expect(proof).not.toMatch(/path:\s*proof\/?\s*$/m);
  });

  it('keeps publication, deletion, fixed waits, and dependency changes out of the job', () => {
    expect(workflow).not.toContain('proof:publish');
    expect(proof).not.toContain('publication-policy.json');
    expect(proof).not.toMatch(/\b(?:sleep|waitForTimeout|setTimeout|rmSync)\b/);
    expect(proof).not.toMatch(/(?:^|\s)rm\s-/m);
    expect(proof).not.toContain('git clean');
    expect(proof).not.toContain('git reset --hard');
    expect(proof).not.toMatch(/\bnpm (?:install|add)\b|\b(?:yarn|pnpm) add\b/);
    expect(proof).not.toMatch(/proof\/\*\.png/);
  });
});
