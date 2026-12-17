import { runProfile, summarize } from './engine-runner';
import { PROFILES, PREC_SCENARIOS, arrivalProfile } from './profiles';

const verbose = process.argv.includes('-v');
console.log('=== Single-target ending profiles ===');
for (const p of Object.values(PROFILES)) {
  try {
    const r = runProfile(p);
    console.log(summarize(r));
    if (verbose) console.log('  alts:', r.alt.join(', ') || '(none)', '| scenes:', r.scenes.length);
  } catch (e) {
    console.log('ERROR', p.name, (e as Error).message);
  }
}
console.log('\n=== Arrival x PREC scenario matrix (final ending after turn 34) ===');
for (const arrival of ['abril', 'acordo', 'democracia'] as const) {
  const row: string[] = [];
  for (const sc of Object.keys(PREC_SCENARIOS)) {
    try {
      const r = runProfile(arrivalProfile(arrival, sc));
      row.push(`${sc}=${r.ending}`);
    } catch (e) {
      row.push(`${sc}=ERROR(${(e as Error).message})`);
    }
  }
  console.log(arrival, '->', row.join(' | '));
}
