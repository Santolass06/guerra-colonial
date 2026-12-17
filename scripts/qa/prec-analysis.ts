import { readFileSync } from 'node:fs';
import { runRandom } from './playthrough';
import { runProfile } from './engine-runner';
import { arrivalProfile, MODERATE_PREC_ANSWERS } from './profiles';
import { computePrecEndingId } from '../../src/content/era1974/endings';

const N = 300;
const precEndings: Record<string, number> = {};
const triggers: Record<string, number> = {};
const nokeEndings: Record<string, number> = {};
const moderateFinalNotDemocracy: Record<string, number> = {};
const bandCounts: Record<string, number> = {};
let precRuns = 0;
for (let seed = 1; seed <= N; seed++) {
  const r = runRandom(seed);
  const s = r.state;
  if (s.turn < 30 || r.ending === 'punho' || r.ending === 'junta') continue;
  precRuns++;
  precEndings[r.ending] = (precEndings[r.ending] ?? 0) + 1;
  const f = s.flags;
  const sv = s.sentiments;
  const com = sv.comunistas ?? 44;
  const con = sv.conservadores ?? 38;
  const noke = f.precNoveVitoria === true;
  const unidade = f.precUnidadeNacional === true;
  const compromisso = f.precConstituicaoCompromisso === true;
  if (noke) nokeEndings[r.ending] = (nokeEndings[r.ending] ?? 0) + 1;
  if (noke && f.precConstituicaoCompromisso === true && f.precEleicoes1976 === true) {
    moderateFinalNotDemocracy[r.ending] = (moderateFinalNotDemocracy[r.ending] ?? 0) + 1;
  }
  for (const [k, v] of Object.entries(sv)) {
    const b = v >= 80 ? 'ruptura>=80' : v >= 65 ? 'mobilizado 65-79' : v >= 45 ? 'vivo 45-64' : v >= 25 ? 'latente 25-44' : 'adormecido <25';
    bandCounts[`${k}:${b}`] = (bandCounts[`${k}:${b}`] ?? 0) + 1;
  }
  // trigger classification (same order as computePrecEndingId)
  let trig: string;
  if (f.precLeiMarcial === true) trig = 'guerra:leiMarcial';
  else if (f.precMobilizacaoEsquerda === true && (f.precOrdemRestaurada === true || f.precApoioNorte === true)) trig = 'guerra:mobilizacao+ordem/apoiO';
  else if (f.precRadicaisVitoria === true && f.precOrdemRestaurada === true) trig = 'guerra:radicais+ordem';
  else if (com >= 64 && con >= 58 && !noke && !unidade && !compromisso) trig = 'guerra:correntes';
  else if (f.precConstituicaoConservadora === true) trig = 'ordem:constituicaoConservadora';
  else if (f.precOrdemRestaurada === true && !noke) trig = 'ordem:ordemRestaurada';
  else if (f.precPresidenteForte === true && con >= 58 && !noke) trig = 'ordem:presidenteForte+cons';
  else if (f.precRepressaoNorte === true && f.precProtecaoIgreja === true && (sv.catolicos ?? 55) >= 58 && !noke) trig = 'ordem:repressao+protecao+cat';
  else if (f.precCoroaAceita === true) trig = 'presidencial:coroa';
  else if (f.precPresidenteForte === true && !noke) trig = 'presidencial:presidenteForte';
  else if (f.precSpinolaForte === true && f.precSpinolaCaiu !== true && !noke) trig = 'presidencial:spinolaForte';
  else if (f.precPoderPopular === true) trig = 'popular:poderPopular';
  else if (f.precRadicaisVitoria === true && !noke) trig = 'popular:radicais';
  else if (f.precConstituicaoRevolucionaria === true && com >= 52 && !noke) trig = 'popular:constRevolucionaria';
  else if (f.precEleicoesAdiadas === true && com >= 52 && !noke) trig = 'popular:eleicoesAdiadas';
  else if (f.precAutogestao === true && com >= 55 && !noke) trig = 'popular:autogestao';
  else trig = 'democracia:default';
  triggers[`${r.ending} <= ${trig}`] = (triggers[`${r.ending} <= ${trig}`] ?? 0) + 1;
  if (computePrecEndingId(s) !== r.ending) console.log('MISMATCH', seed);
}
console.log('PREC runs:', precRuns, 'of', N);
console.log('PREC endings:', precEndings);
console.log('Endings of runs where 25 Nov won (precNoveVitoria=true):', nokeEndings);
console.log('Runs with noke + constituicao_compromisso + eleicoes1976:', moderateFinalNotDemocracy);
console.log('Trigger counts:');
for (const [k, v] of Object.entries(triggers).sort()) console.log(`  ${k}: ${v}`);
console.log('Sentiment bands (counts across runs):');
for (const [k, v] of Object.entries(bandCounts).sort()) console.log(`  ${k}: ${v}`);

// PREC final-period dominance: snapshot at start of turn 34 (before turn 34 decisions)
import { advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders, enterScenes, resolveTurn, startPrologue, LAST_TURN, nextTheatreCue } from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { mulberry32 } from '../../src/sim/rng';
import type { GameState, Orders } from '../../src/sim/types';

function randomPrecRunWithSnapshot(seed: number): { at34: string; final: string } {
  const rng = mulberry32(seed * 7919 + 13);
  const randomInt = (maxInclusive: number) => Math.floor(rng() * (maxInclusive + 1));
  const randomShares = (keys: readonly string[]) => {
    const cuts: number[] = [];
    for (let i = 0; i < keys.length - 1; i++) cuts.push(randomInt(20));
    cuts.sort((a, b) => a - b);
    const parts: number[] = []; let prev = 0;
    for (const c of cuts) { parts.push((c - prev) * 5); prev = c; }
    parts.push((20 - prev) * 5);
    const rec: Record<string, number> = {};
    keys.forEach((k, i) => (rec[k] = parts[i]));
    return rec;
  };
  const randomOrders = (s: GameState): Orders => {
    const o = emptyOrders();
    for (const req of requestsForTurn(s.turn)) o.answers[req.id] = req.options[randomInt(req.options.length - 1)].id;
    o.contingente = randomInt(6) * 5;
    o.ramos = randomShares(['exercito', 'forcaAerea', 'fuzileiros']) as Orders['ramos'];
    o.doutrina = randomShares(['mobilidade', 'ocupacao', 'psicossocial']) as Orders['doutrina'];
    const tropas = s.theatres.angola.tropas + o.contingente;
    const avail = OPERATIONS.filter((op) => operationAvailable(op, s.turn, tropas, s.flags, o));
    const max = Math.min(2, avail.length);
    const want = max > 0 ? randomInt(max) : 0;
    for (let i = 0; i < want; i++) o.operacoes.push(avail[i].id);
    return o;
  };
  let at34 = '';
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  for (let t = -1; t <= LAST_TURN; t++) {
    if (s.phase === 'epilogue') break;
    if (t >= 0) s = enterScenes(s, t);
    if (t === 34) at34 = computePrecEndingId(s);
    let guard = 0;
    while (s.phase === 'scene') {
      const sc = currentScene(s)!;
      const choice = sc.choices[randomInt(sc.choices.length - 1)];
      s = chooseOption(s, choice.id);
      s = advanceScene(s);
      if (++guard > 40) throw new Error('stuck');
    }
    if (t >= 0) { s = afterReport(resolveTurn(s, randomOrders(s)).state); while (s.phase === 'theatre') s = nextTheatreCue(s); }
  }
  return { at34, final: s.endingId ?? 'NONE' };
}

const flips: Record<string, number> = {};
let precCount = 0; let flipCount = 0;
for (let seed = 1; seed <= N; seed++) {
  const r = randomPrecRunWithSnapshot(seed);
  if (!r.at34) continue;
  precCount++;
  if (r.at34 !== r.final) {
    flipCount++;
    flips[`${r.at34} -> ${r.final}`] = (flips[`${r.at34} -> ${r.final}`] ?? 0) + 1;
  }
}
console.log(`\nTurn-34 (final period) override: ${flipCount}/${precCount} random PREC runs changed ending during the last period.`);
for (const [k, v] of Object.entries(flips).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);

// Full-run probes
const strongAfterNove = runProfile({
  ...arrivalProfile('democracia', 'prec-moderado'),
  name: 'probe: strongman after 25 Nov victory',
  picks: { ...arrivalProfile('democracia', 'prec-moderado').picks, p34_eleicoes_1976: 'presidente_forte_1976' },
  answers: { ...MODERATE_PREC_ANSWERS, req_prec_presidencia: 'presidente' },
});
const reportText = strongAfterNove.state.reports[strongAfterNove.state.reports.length - 1].narrative.join(' ');
console.log('\nProbe strongman after 25 Nov victory:', strongAfterNove.ending, '| final report mentions tutor:', /tutor|poderes excepcionais/.test(reportText), '| flags:', { noke: strongAfterNove.state.flags.precNoveVitoria, forte: strongAfterNove.state.flags.precPresidenteForte, eleicoes: strongAfterNove.state.flags.precEleicoes1976 });
console.log('  final report narrative tail:', strongAfterNove.state.reports[strongAfterNove.state.reports.length - 1].narrative.slice(0, 3).join(' || ').slice(0, 500));

const revProfile = arrivalProfile('democracia', 'prec-moderado');
const revAfterNove = runProfile({ ...revProfile, name: 'probe: revision after 25 Nov', picks: { ...revProfile.picks, p33_25_novembro: 'nove_vitoria', p34_constituicao: 'constituicao_revisao' } });
console.log('Probe conservative revision after 25 Nov victory + 1976 elections:', revAfterNove.ending);
