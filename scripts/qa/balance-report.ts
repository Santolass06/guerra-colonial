import { execSync } from 'node:child_process';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LAST_TURN, STATE_VERSION } from '../../src/sim/engine';
import { isValidGameState } from '../../src/sim/persist';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { runProfile, type RunSummary } from './engine-runner';
import { isBudgetConsciousSeed } from './random-orders';
import { runRandom, type RunResult } from './random-playthrough';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const BALANCE_JSON_PATH = fileURLToPath(new URL('../../research/qa/2026-12-23-balance.json', import.meta.url));
export const BALANCE_MARKDOWN_PATH = fileURLToPath(new URL('../../research/qa/2026-12-23-balance.md', import.meta.url));
export const ENDING_FAMILIES = [
  'punho',
  'junta',
  'democracia1976',
  'republica-popular',
  'ordem-conservadora',
  'guerra-civil',
  'presidencialismo-spinolista',
] as const;
const ALT_EVENT_IDS = [...ALT_SCENES, ...PREC_ALT_SCENES].map((scene) => scene.id);
export const MIN_ENDING_SHARE = 0.05;
export const MAX_ENDING_SHARE = 0.35;

interface CohortReport {
  runs: number;
  endings: Record<string, number>;
  negativeReserveRuns: number;
  negativeReserveTurns: number;
  negativeReservePaths: Array<{ seed: number; turns: number[] }>;
  treasuryCrisisRuns: number;
  treasuryCrisisTurns: number;
  bankruptRuns: number;
  bankruptTurns: number;
  minReserves: number | null;
}

export interface BalancePayload {
  version: 1;
  runs: number;
  seedFirst: number;
  seedLast: number;
  sampler: string;
  endings: Record<string, number>;
  arrivals: Record<string, number>;
  alternativeEvents: Record<string, number>;
  invariantFailingRuns: number;
  invariantErrors: string[];
  cohorts: {
    all: CohortReport;
    budgetConscious: CohortReport;
    freeSpending: CohortReport;
  };
  guided: {
    ending: string | null;
    phase: string;
    guided: boolean;
    turnsPlayed: number;
    scenes: number;
    alternativeEvents: string[];
    reserves: number;
    validState: boolean;
  };
}

function increment(counts: Record<string, number>, key: string): void {
  counts[key] = (counts[key] ?? 0) + 1;
}

function summarizeCohort(results: RunResult[]): CohortReport {
  const endings: Record<string, number> = {};
  const negativeReservePaths: Array<{ seed: number; turns: number[] }> = [];
  let negativeReserveTurns = 0;
  let treasuryCrisisTurns = 0;
  let bankruptTurns = 0;
  let minReserves: number | null = null;
  for (const result of results) {
    increment(endings, result.ending);
    if (result.negativeReservesTurns.length > 0) {
      negativeReservePaths.push({ seed: result.seed, turns: result.negativeReservesTurns });
      negativeReserveTurns += result.negativeReservesTurns.length;
    }
    treasuryCrisisTurns += result.treasuryCrisisTurns.length;
    bankruptTurns += result.bankruptTurns.length;
    minReserves = minReserves === null ? result.minReserves : Math.min(minReserves, result.minReserves);
  }
  return {
    runs: results.length,
    endings,
    negativeReserveRuns: negativeReservePaths.length,
    negativeReserveTurns,
    negativeReservePaths,
    treasuryCrisisRuns: results.filter((result) => result.treasuryCrisisTurns.length > 0).length,
    treasuryCrisisTurns,
    bankruptRuns: results.filter((result) => result.bankruptTurns.length > 0).length,
    bankruptTurns,
    minReserves,
  };
}

export function buildBalancePayload(results: RunResult[], guided: RunSummary): BalancePayload {
  const endings: Record<string, number> = {};
  const arrivals: Record<string, number> = {};
  const alternativeEvents: Record<string, number> = Object.fromEntries(ALT_EVENT_IDS.map((id) => [id, 0]));
  for (const result of results) {
    increment(endings, result.ending);
    increment(arrivals, typeof result.state.flags.precChegada === 'string' ? result.state.flags.precChegada : result.ending);
    for (const id of result.altSeen) increment(alternativeEvents, id);
  }
  const invariantErrors = results.flatMap((result) => result.invariantErrors);
  return {
    version: 1,
    runs: results.length,
    seedFirst: results[0]?.seed ?? 0,
    seedLast: results.at(-1)?.seed ?? 0,
    sampler: 'runRandom seeds 1..N; randomOrdersFor uses isBudgetConsciousSeed (seed % 7 !== 0), so cohorts are reported separately',
    endings,
    arrivals,
    alternativeEvents,
    invariantFailingRuns: results.filter((result) => result.invariantErrors.length > 0).length,
    invariantErrors,
    cohorts: {
      all: summarizeCohort(results),
      budgetConscious: summarizeCohort(results.filter((result) => isBudgetConsciousSeed(result.seed))),
      freeSpending: summarizeCohort(results.filter((result) => !isBudgetConsciousSeed(result.seed))),
    },
    guided: {
      ending: guided.ending,
      phase: guided.phase,
      guided: guided.state.guided === true,
      turnsPlayed: guided.state.reports.length,
      scenes: guided.scenes.length,
      alternativeEvents: guided.alt,
      reserves: guided.state.reservas,
      validState: isValidGameState(guided.state),
    },
  };
}

export function createBalancePayload(runs = 300): BalancePayload {
  const results = Array.from({ length: runs }, (_, index) => runRandom(index + 1));
  const guided = runProfile({ name: 'guided-balance-artifact', guided: true });
  return buildBalancePayload(results, guided);
}

export function balanceGateFailures(payload: BalancePayload): string[] {
  const failures: string[] = [];
  if (payload.runs < 300) failures.push(`runs=${payload.runs}; expected >=300`);
  if (payload.cohorts.all.runs !== payload.runs) failures.push('overall cohort does not match run count');
  if (payload.cohorts.budgetConscious.runs === 0) failures.push('budget-conscious cohort is empty');
  if (payload.cohorts.freeSpending.runs === 0) failures.push('free-spending cohort is empty');
  const unknownEndings = Object.keys(payload.endings).filter((ending) => !ENDING_FAMILIES.includes(ending as typeof ENDING_FAMILIES[number]));
  if (unknownEndings.length > 0) failures.push(`unknown ending keys: ${unknownEndings.join(',')}`);
  const endingTotal = Object.values(payload.endings).reduce((sum, count) => sum + count, 0);
  if (endingTotal !== payload.runs) failures.push(`ending total=${endingTotal}; expected ${payload.runs}`);
  for (const [ending, count] of Object.entries(payload.endings)) {
    if (!Number.isInteger(count) || count < 0) failures.push(`invalid ending count ${ending}=${count}`);
  }
  for (const family of ENDING_FAMILIES) {
    const count = payload.endings[family] ?? 0;
    const share = count / payload.runs;
    if (count === 0) failures.push(`ending family missing: ${family}`);
    else if (share < MIN_ENDING_SHARE || share > MAX_ENDING_SHARE) {
      failures.push(`ending family ${family} share=${share.toFixed(4)}; expected ${MIN_ENDING_SHARE}..${MAX_ENDING_SHARE}`);
    }
  }
  if (payload.invariantFailingRuns !== 0 || payload.invariantErrors.length !== 0) {
    failures.push(`invariant failures: ${payload.invariantFailingRuns} runs / ${payload.invariantErrors.length} errors`);
  }
  if (payload.cohorts.all.negativeReserveRuns === 0) failures.push('no negative-reserve path');
  if (payload.cohorts.freeSpending.negativeReserveRuns === 0) failures.push('no negative-reserve path in free-spending cohort');
  if (payload.guided.ending !== 'democracia1976') failures.push(`guided ending=${String(payload.guided.ending)}`);
  if (payload.guided.phase !== 'epilogue' || !payload.guided.guided || !payload.guided.validState) {
    failures.push('guided run did not finish in a valid guided epilogue');
  }
  if (payload.guided.turnsPlayed !== LAST_TURN + 1) failures.push(`guided turns=${payload.guided.turnsPlayed}`);
  if (payload.guided.alternativeEvents.length !== 0) failures.push(`guided alternative events=${payload.guided.alternativeEvents.join(',')}`);
  return failures;
}

function percent(count: number, total: number): string {
  return total === 0 ? '0.0%' : `${(100 * count / total).toFixed(1)}%`;
}

function decimal(value: number | null): string {
  return value === null ? 'n/a' : value.toFixed(1);
}

export function renderBalanceMarkdown(payload: BalancePayload): string {
  const lines = [
    '# Reproducible balance evidence',
    '',
    `Runs: **${payload.runs}** (seeds ${payload.seedFirst}–${payload.seedLast}). Sampler: ${payload.sampler}.`,
    '',
    '## Ending families',
    '',
    '| Family | Runs | Share | Gate |',
    '|---|---:|---:|---|',
  ];
  for (const family of ENDING_FAMILIES) {
    const count = payload.endings[family] ?? 0;
    const share = count / payload.runs;
    const gate = count > 0 && share >= MIN_ENDING_SHARE && share <= MAX_ENDING_SHARE ? 'PASS' : 'FAIL';
    lines.push(`| ${family} | ${count} | ${percent(count, payload.runs)} | ${gate} |`);
  }
  const zeroAlternativeEvents = Object.entries(payload.alternativeEvents).filter(([, count]) => count === 0).map(([id]) => id);
  const seenAlternativeEvents = Object.keys(payload.alternativeEvents).length - zeroAlternativeEvents.length;
  lines.push(
    '',
    `Alternative events seen: **${seenAlternativeEvents}/${Object.keys(payload.alternativeEvents).length}**; zero-count: **${zeroAlternativeEvents.join(', ') || 'none'}**. Natural alt-event tuning remains separate from this gate.`,
    '',
    '## Financial paths by sampler cohort',
    '',
    '| Cohort | Runs | Negative-reserve runs | Negative turns | Treasury-crisis runs | Bankrupt runs | Minimum reserves |',
    '|---|---:|---:|---:|---:|---:|---:|',
  );
  for (const [name, cohort] of Object.entries(payload.cohorts)) {
    lines.push(`| ${name} | ${cohort.runs} | ${cohort.negativeReserveRuns} (${percent(cohort.negativeReserveRuns, cohort.runs)}) | ${cohort.negativeReserveTurns} | ${cohort.treasuryCrisisRuns} | ${cohort.bankruptRuns} | ${decimal(cohort.minReserves)} |`);
  }
  lines.push(
    '',
    'Negative reserves mean `reservas < 0` when sampled after `afterReport` and theatre-queue drainage; paths are labelled with the resolved turn, and any next-turn begin effects in that state are included. Treasury crisis means `flags.criseTesouro === true`. Bankrupt uses `isBankrupt` (`reservas < -4000` or treasury crisis), so bankrupt and crisis counts can overlap. The automated gate requires negative-reserve paths overall and in the free-spending cohort; it sets no upper share tolerance and gives no fiscal-tuning or CEO approval.',
    '',
    '## Invariants and guided run',
    '',
    `- Invariant-failing runs: **${payload.invariantFailingRuns}**; recorded errors: **${payload.invariantErrors.length}**.`,
    `- Guided: **${String(payload.guided.ending)}**, ${payload.guided.turnsPlayed} turns, ${payload.guided.scenes} scenes, ${payload.guided.alternativeEvents.length} alternative events, valid state=${payload.guided.validState}, reserves=${decimal(payload.guided.reserves)}.`,
    '',
    `Ending-family gate: every family present and within ${percent(MIN_ENDING_SHARE, 1)}–${percent(MAX_ENDING_SHARE, 1)}. Guided gate: valid guided epilogue at \`democracia1976\`, ${LAST_TURN + 1} turns and zero alternative events.`,
    '',
  );
  return lines.join('\n');
}

export function balanceArtifactDrift(committedPayload: unknown, committedMarkdown: string, payload: BalancePayload): string[] {
  const failures: string[] = [];
  if (!isDeepStrictEqual(committedPayload, payload)) failures.push('committed JSON payload differs from a fresh 300-run calculation');
  if (committedMarkdown !== renderBalanceMarkdown(payload)) failures.push('committed Markdown differs from the fresh payload rendering');
  return failures;
}

function writeAtomic(path: string, content: string): void {
  const temporary = `${path}.tmp`;
  writeFileSync(temporary, content);
  renameSync(temporary, path);
}

function main(): void {
  const check = process.argv.includes('--check');
  const payload = createBalancePayload(300);
  const markdown = renderBalanceMarkdown(payload);
  const failures = balanceGateFailures(payload);
  if (check) {
    const committed = JSON.parse(readFileSync(BALANCE_JSON_PATH, 'utf8')) as { payload?: BalancePayload };
    failures.push(...balanceArtifactDrift(committed.payload, readFileSync(BALANCE_MARKDOWN_PATH, 'utf8'), payload));
  } else {
    const artifact = {
      generatedAt: new Date().toISOString(),
      provenance: {
        baselineGitHead: execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(),
        workingTreeDirty: execSync('git status --porcelain', { cwd: ROOT }).toString().trim().length > 0,
        measuredCode: 'current working tree, including uncommitted changes',
        node: process.version,
        stateVersion: STATE_VERSION,
        telemetry: 'none; headless simulation only',
      },
      payload,
    };
    writeAtomic(BALANCE_JSON_PATH, `${JSON.stringify(artifact, null, 2)}\n`);
    writeAtomic(BALANCE_MARKDOWN_PATH, markdown);
  }
  if (failures.length > 0) {
    console.error(`Balance evidence FAIL (${failures.length})`);
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Balance evidence PASS: ${payload.runs} runs, ${ENDING_FAMILIES.length} ending families, 0 invariant failures, guided ${payload.guided.ending}`);
  console.log(`Negative-reserve runs: all=${payload.cohorts.all.negativeReserveRuns}, budget-conscious=${payload.cohorts.budgetConscious.negativeReserveRuns}, free-spending=${payload.cohorts.freeSpending.negativeReserveRuns}`);
  console.log(check ? 'Committed JSON and Markdown match the fresh calculation.' : `${BALANCE_JSON_PATH}\n${BALANCE_MARKDOWN_PATH}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error('Balance evidence ERROR:', error);
    process.exitCode = 1;
  }
}
