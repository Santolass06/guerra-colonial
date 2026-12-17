import { runProfile, type Profile } from './engine-runner';
import { REFORM_PICKS, HARDLINE_PICKS } from './profiles';
import { computeSuccessor, coupRisk } from '../../src/content/era1961/endings';
import { MAX_TROPAS_ANGOLA } from '../../src/sim/engine';

const sceneSets: Record<string, { picks: Record<string, string>; defaultPick?: 'first' | 'last' }> = {
  reform: { picks: REFORM_PICKS },
  hardline: { picks: HARDLINE_PICKS },
  'click-first': { picks: {}, defaultPick: 'first' },
  'click-last': { picks: {}, defaultPick: 'last' },
};
const answerRules: Record<string, 'last' | 'cheapest' | 'first' | 'priciest'> = {
  'refuse-last': 'last',
  cheapest: 'cheapest',
  'grant-first': 'first',
  'grant-max': 'priciest',
};
const warPlans: Record<string, Pick<Profile, 'contingente' | 'ops'>> = {
  passive: { contingente: () => 0, ops: 'none' },
  modest: { contingente: (t) => (t === 0 ? 15 : t === 1 ? 5 : 0), ops: 'none' },
  'modest+ops': { contingente: (t) => (t === 0 ? 15 : t === 1 ? 5 : 0), ops: 'historical' },
  'max-exhaust': { contingente: (_t, s) => Math.max(0, Math.min(15, Math.floor((MAX_TROPAS_ANGOLA - s.theatres.angola.tropas) / 5) * 5)), ops: 'all' },
};

const rows: string[] = [];
const summary: Record<string, number> = {};
console.log('scenes | answers | war | arrival | ending | reserves | negTurns | reform/hard | risk | Angola c/g/a | successor');
for (const [sName, sDef] of Object.entries(sceneSets)) {
  for (const [aName, rule] of Object.entries(answerRules)) {
    for (const [wName, wDef] of Object.entries(warPlans)) {
      const p: Profile = {
        name: `${sName}/${aName}/${wName}`,
        picks: { ...sDef.picks },
        defaultPick: sDef.defaultPick,
        answerRule: rule,
        ...wDef,
      };
      try {
        const r = runProfile(p);
        const key = `${r.arrived ?? r.ending}`;
        summary[key] = (summary[key] ?? 0) + 1;
        const ang = r.state.theatres.angola;
        const row = `${sName} | ${aName} | ${wName} | ${r.arrived ?? '-'} | ${r.ending} | ${r.reserves} | ${r.negTurns.length} | ${r.reform}/${r.hard} | ${r.risk} | ${ang.controlo.toFixed(0)}/${ang.guerrilha.toFixed(0)}/${ang.apoio.toFixed(0)} | ${computeSuccessor(r.state)}`;
        rows.push(row);
      } catch (e) {
        rows.push(`${sName} | ${aName} | ${wName} | ERROR ${(e as Error).message}`);
      }
    }
  }
}
console.log(rows.join('\n'));
console.log('\nSUMMARY by ending/arrival:', summary);

// Cost aggregates (legacy requests 0..29)
const { REQUESTS, requestsForTurn } = await import('../../src/content/era1961/requests');
let grantMax = 0, cheapest = 0, grantFirst = 0;
for (let t = 0; t < 30; t++) for (const r of requestsForTurn(t)) {
  grantMax += Math.max(...r.options.map((o) => o.cost));
  cheapest += Math.min(...r.options.map((o) => o.cost));
  grantFirst += r.options[0].cost;
}
console.log('\nLegacy requests 0-29: total cost if choose priciest each =', grantMax, '| cheapest each =', cheapest, '| first option each =', grantFirst, '| base income 30 turns =', 600 * 30, '| + IT tax 14 turns =', 600 * 30 + 120 * 14);
console.log('Requests total (all 75):', REQUESTS.length);
void coupRisk;
