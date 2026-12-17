import { advanceScene, afterReport, chooseOption, createInitialState, currentScene, enterScenes, resolveTurn, startPrologue, LAST_TURN, nextTheatreCue } from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { mulberry32 } from '../../src/sim/rng';
import { randomInt, randomOrdersFor } from './random-orders';
import { computePrecEndingId } from '../../src/content/era1974/endings';
import { getEnding } from '../../src/content/era1961/endings';

const sums: Record<string, any> = {};
const mismatchSamples: any[] = [];
const samplesByEnding: Record<string, any[]> = {};
let total = 0; let precRuns = 0;
for (let seed = 1; seed <= 300; seed++) {
  const rng = mulberry32(seed * 7919 + 13);
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  for (let t = -1; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (t >= 0) s = enterScenes(s, t);
    let guard = 0;
    while (s.phase === 'scene') { const sc = currentScene(s)!; s = chooseOption(s, sc.choices[randomInt(rng, sc.choices.length - 1)].id); s = advanceScene(s); if (++guard > 40) throw new Error('stuck'); }
    if (t >= 0) { const res = resolveTurn(s, randomOrdersFor(s, mulberry32(seed * 104729 + s.turn * 17 + 7), seed)); s = afterReport(res.state); while (s.phase === 'theatre') s = nextTheatreCue(s); }
  }
  total++;
  if (s.turn >= 30) precRuns++;
  const ending = s.endingId ?? 'NONE';
  sums[ending] = sums[ending] ?? { count: 0, freeElectionsInFinalReport: 0, compromiseConstInFinalReport: 0, defaultNoFlagsFinalReport: 0, locked: 0, flagSets: {} };
  const b = sums[ending]; b.count++;
  const f = s.flags;
  const rep = s.reports[s.reports.length - 1];
  if (rep) {
    const txt = rep.narrative.join(' ');
    const free = /realizaram-se em liberdade|votou nas primeiras legislativas livres/.test(txt);
    const comp = /Constituinte aprovou um texto de compromisso/.test(txt) || /texto é um compromisso difícil/.test(txt);
    const noSettlementFlags = !f.precConstituicaoCompromisso && !f.precConstituicaoRevolucionaria && !f.precConstituicaoConservadora && !f.precEleicoes1976 && !f.precTutelaMilitar && !f.precPresidenteForte;
    if (free) b.freeElectionsInFinalReport++;
    if (comp) b.compromiseConstInFinalReport++;
    if (noSettlementFlags) b.defaultNoFlagsFinalReport++;
    if (typeof f.precCaminho === 'string' && f.precCaminho !== 'open') b.locked++;
    const key = `auto=${f.precAutogestao === true} lei=${f.precLeiMarcial === true} nove=${f.precNoveVitoria === true} comp=${f.precConstituicaoCompromisso === true} elei=${f.precEleicoes1976 === true} rev=${f.precConstituicaoRevolucionaria === true} cons=${f.precConstituicaoConservadora === true} tut=${f.precTutelaMilitar === true} pres=${f.precPresidenteForte === true} caminho=${String(f.precCaminho ?? '-')}`;
    b.flagSets[key] = (b.flagSets[key] ?? 0) + 1;
    if (free && (ending === 'republica-popular' || ending === 'ordem-conservadora') && (samplesByEnding[ending]?.length ?? 0) < 2) {
      (samplesByEnding[ending] ??= []).push({ seed, ending, flags: { eleicoes1976: f.precEleicoes1976 ?? null, constRev: f.precConstituicaoRevolucionaria ?? null, constCons: f.precConstituicaoConservadora ?? null, caminho: f.precCaminho ?? null }, decisions: rep.narrative.find((p) => p.startsWith('Decisões do período')) ?? null, finalText: txt.slice(0, 500) });
    }
    if (ending === 'guerra-civil' && free && mismatchSamples.length < 3) {
      mismatchSamples.push({ seed, ending, flags: { autogestao: f.precAutogestao ?? null, leiMarcial: f.precLeiMarcial ?? null, caminho: f.precCaminho ?? null, unidade: f.precUnidadeNacional ?? null }, decisions: rep.narrative.find((p) => p.startsWith('Decisões do período')) ?? null, finalText: txt.slice(0, 700) });
    }
  }
}
console.log('TOTAL', total, 'PREC', precRuns);
for (const [k, v] of Object.entries(sums)) {
  console.log('\nENDING', k, 'count', v.count, 'locked', v.locked, 'freeElectionsInFinalReport', v.freeElectionsInFinalReport, 'compromiseConstInFinalReport', v.compromiseConstInFinalReport, 'defaultNoFlagsFinalReport', v.defaultNoFlagsFinalReport);
  const top = Object.entries(v.flagSets as Record<string, number>).sort((a, b) => b[1] - a[1]).slice(0, 8);
  for (const [fk, n] of top) console.log('   ', n, fk);
}
console.log('\nGUERRA-CIVIL FREE-ELECTIONS SAMPLES', JSON.stringify(mismatchSamples, null, 2));
console.log('\nOTHER FREE-ELECTIONS CONTRADICTION SAMPLES', JSON.stringify(samplesByEnding, null, 2));
