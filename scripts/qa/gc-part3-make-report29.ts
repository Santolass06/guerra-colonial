import { writeFileSync } from 'node:fs';
import { runProfile } from './engine-runner';
import { PROFILES, arrivalProfile } from './profiles';
const OUT = '/tmp/opencode/qa-p3/saves';
for (const label of ['abril', 'acordo', 'democracia', 'punho', 'junta'] as const) {
  const base = label === 'punho' ? PROFILES['legacy:punho'] : label === 'junta' ? PROFILES['legacy:junta-via-hard<6'] : arrivalProfile(label, 'prec-moderado', 29);
  const r = runProfile({ ...base, stopAtReportTurn: 29 });
  if (r.state.phase !== 'report' || r.state.turn !== 29) throw new Error(`${label} not at report 29: ${r.state.phase}/${r.state.turn}`);
  writeFileSync(`${OUT}/report29_${label}.json`, JSON.stringify(r.state));
  console.log(`report29_${label}: phase=${r.state.phase} turn=${r.state.turn} arrived=${String(r.state.flags.precChegada)} final=${String(r.state.flags.finalEntrega ?? r.state.flags.finalAcordo ?? r.state.flags.finalEleicoes ?? r.state.flags.finalResistir)}`);
}
