import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, resolveTurn, startPrologue, validateOrders, LAST_TURN, PREC_START_TURN, nextTheatreCue,
  MAX_TROPAS_ANGOLA,
} from '../../src/sim/engine';
import { METER_KEYS, type GameState, type Orders } from '../../src/sim/types';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { coupRisk, reformScore, hardScore, interimOutcome, computeEndingId } from '../../src/content/era1961/endings';
import { mulberry32 } from '../../src/sim/rng';

type Profile = {
  name: string;
  order: (t: number, s: GameState) => Orders;
  pick?: (sceneId: string, choiceIds: string[], t: number, s: GameState) => string;
};
function pickBy(stance: 'first'|'last'|'middle'|'random', ids: string[], rng: () => number) {
  if (stance === 'first') return ids[0];
  if (stance === 'last') return ids[ids.length - 1];
  if (stance === 'middle') return ids[Math.min(1, ids.length - 1)];
  return ids[Math.floor(rng() * ids.length)];
}
function baseAnswers(s: GameState, choose: (opts: {id:string}[], kind: string) => string): Record<string,string> {
  const a: Record<string,string> = {};
  for (const r of requestsForTurn(s.turn)) a[r.id] = choose(r.options, r.kind);
  return a;
}
function mkOrders(s: GameState, partial: Partial<Orders> & { answers: Record<string,string> }): Orders {
  const o = emptyOrders();
  return { ...o, ...partial, answers: { ...o.answers, ...partial.answers }, ramos: { ...o.ramos, ...(partial.ramos ?? {}) }, doutrina: { ...o.doutrina, ...(partial.doutrina ?? {}) }, operacoes: partial.operacoes ?? [] };
}

function runProfile(profile: Profile, seed = 1961, verbose = false, maxTurn = LAST_TURN) {
  const rng = mulberry32(seed * 7919 + 13);
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  const runScenes = () => {
    let guard = 0;
    while (s.phase === 'scene') {
      const scene = currentScene(s)!;
      const ids = scene.choices.map(c => c.id);
      let pick = profile.pick?.(scene.id, ids, s.turn, s) ?? ids[0];
      if (pick === '$random') pick = pickBy('random', ids, rng);
      if (!ids.includes(pick)) throw new Error(`bad pick ${scene.id}:${pick}`);
      s = chooseOption(s, pick); s = advanceScene(s);
      if (++guard > 40) throw new Error('loop');
    }
  };
  runScenes();
  const rows: any[] = [];
  for (let t = 0; t <= maxTurn; t++) {
    if (s.phase === 'epilogue') break;
    s = enterScenes(s, t);
    runScenes();
    if (s.phase !== 'warroom') break;
    const o = profile.order(t, s);
    const errs = validateOrders(s, o);
    if (errs.length) throw new Error(`${profile.name} t${t}: ${errs.join('; ')}`);
    const before = { ...s.meters };
    const res = resolveTurn(s, o);
    const rep = res.report;
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
    rows.push({
      t, turnShort: rep.periodLabel, reservas: Math.round(s.reservas), neg: s.reservas < 0,
      meters: METER_KEYS.map(k => `${Math.round(before[k])}→${Math.round(s.meters[k])}`).join(' '),
      angola: `${s.theatres.angola.controlo.toFixed(0)}/${s.theatres.angola.guerrilha.toFixed(0)}/${s.theatres.angola.apoio.toFixed(0)}`,
      guine: `${s.theatres.guine.controlo.toFixed(0)}/${s.theatres.guine.guerrilha.toFixed(0)}`,
      moz: `${s.theatres.mocambique.controlo.toFixed(0)}/${s.theatres.mocambique.guerrilha.toFixed(0)}`,
      tropas: s.theatres.angola.tropas, ops: o.operacoes.join('+') || '-', risk: coupRisk(s), reforms: reformScore(s), hard: hardScore(s),
      mil: rep.war.militaresMortos, civ: rep.war.civisMortos, gue: rep.war.guerrilhaMortos,
      warn: rep.warnings.length,
      prec: s.turn >= 30 ? `${s.sentiments.comunistas?.toFixed(0)}/${s.sentiments.conservadores?.toFixed(0)}/${s.sentiments.republicanos?.toFixed(0)}/${s.sentiments.monarquicos?.toFixed(0)}` : undefined,
    });
  }
  if (verbose) {
    console.log(`\n=== ${profile.name} ===`);
    console.log('t | reserves | meters(eco aut exe opi int ord) | Angola c/g/a | Guine c/g | Moz c/g | tropas | ops | risk ref hard | dead m/c/g | warns');
    for (const r of rows) console.log(`${r.t} | ${r.reservas}${r.neg?'!':''} | ${r.meters} | ${r.angola} | ${r.guine} | ${r.moz} | ${r.tropas} | ${r.ops} | ${r.risk} ${r.reforms} ${r.hard} | ${r.mil}/${r.civ}/${r.gue} | ${r.warn}`);
  }
  return { state: s, rows, ending: s.endingId, arrived: s.flags.precChegada };
}

const REFUSE = (opts: {id:string}[]) => opts[opts.length - 1].id; // last = no/refuse/most hardline usually
const GRANT_FIRST = (opts: {id:string}[]) => opts[0].id;
const CHEAPEST = (opts: {id:string; cost:number}[]) => [...opts].sort((a,b)=>a.cost-b.cost)[0].id;
const PRICIEST = (opts: {id:string; cost:number}[]) => [...opts].sort((a,b)=>b.cost-a.cost)[0].id;

const profiles: Profile[] = [
  {
    name: 'A: do-nothing-minimal (refuse all, 0 contingent, no ops, default mix)',
    order: (_t, s) => mkOrders(s, { answers: baseAnswers(s, REFUSE) }),
  },
  {
    name: 'B: cheap-sensible (cheapest answers, 0 contingent, no ops, occupation, best fit exercito)',
    order: (_t, s) => mkOrders(s, { answers: baseAnswers(s, CHEAPEST), doutrina: { mobilidade: 0, ocupacao: 100, psicossocial: 0 }, ramos: { exercito: 100, forcaAerea: 0, fuzileiros: 0 } }),
  },
  {
    name: 'C: historical-like (15k at t0 then 5k t1-4, occupation, ops when avail, first answers)',
    order: (t, s) => {
      const cont = t === 0 ? 15 : t <= 4 ? 5 : 0;
      const ops: string[] = [];
      const tAfter = s.theatres.angola.tropas + cont;
      const mk = mkOrders(s, { answers: baseAnswers(s, GRANT_FIRST), contingente: cont, doutrina: { mobilidade: t<3?60:10, ocupacao: t<3?20:80, psicossocial: t<3?20:10 }, ramos: { exercito: 70, forcaAerea: 20, fuzileiros: 10 } });
      for (const id of ['op_norte','op_fronteira','op_aldeamentos','op_guine_patrulhas','op_tridente','op_aguia','op_grifo','op_tete','op_mar_verde','op_no_gordio']) {
        const op = OPERATIONS.find(o => o.id === id)!;
        if (operationAvailable(op, t, tAfter, s.flags, mk, s.operationProgress) && ops.length < 2) ops.push(id);
      }
      return { ...mk, operacoes: ops };
    },
  },
  {
    name: 'D: all-grant + max legal contingent (15/turn to 60k) + all affordable ops (first answers, 100% occupation/exercito)',
    order: (t, s) => {
      const cont = Math.max(0, Math.min(15, Math.floor((MAX_TROPAS_ANGOLA - s.theatres.angola.tropas) / 5) * 5));
      const mk = mkOrders(s, { answers: baseAnswers(s, GRANT_FIRST), contingente: cont, doutrina: { mobilidade: 0, ocupacao: 100, psicossocial: 0 }, ramos: { exercito: 100, forcaAerea: 0, fuzileiros: 0 } });
      const tAfter = s.theatres.angola.tropas + cont;
      const ops: string[] = [];
      for (const op of OPERATIONS) if (operationAvailable(op, t, tAfter, s.flags, mk, s.operationProgress) && ops.length < 2) ops.push(op.id);
      return { ...mk, operacoes: ops };
    },
  },
  {
    name: 'E: all-grant + 0 contingent + affordable ops (first answers, occupation/exercito)',
    order: (t, s) => {
      const mk = mkOrders(s, { answers: baseAnswers(s, GRANT_FIRST), contingente: 0, doutrina: { mobilidade: 0, ocupacao: 100, psicossocial: 0 }, ramos: { exercito: 100, forcaAerea: 0, fuzileiros: 0 } });
      const tAfter = s.theatres.angola.tropas;
      const ops: string[] = [];
      for (const op of OPERATIONS) if (operationAvailable(op, t, tAfter, s.flags, mk, s.operationProgress) && ops.length < 2) ops.push(op.id);
      return { ...mk, operacoes: ops };
    },
  },
  {
    name: 'F: cheapest requests + 15k contingent every turn (capped at 60k) + ops (occupation/exercito)',
    order: (t, s) => {
      const cont = Math.max(0, Math.min(15, Math.floor((MAX_TROPAS_ANGOLA - s.theatres.angola.tropas) / 5) * 5));
      const mk = mkOrders(s, { answers: baseAnswers(s, CHEAPEST), contingente: cont, doutrina: { mobilidade: 0, ocupacao: 100, psicossocial: 0 }, ramos: { exercito: 100, forcaAerea: 0, fuzileiros: 0 } });
      const tAfter = s.theatres.angola.tropas + cont;
      const ops: string[] = [];
      for (const op of OPERATIONS) if (operationAvailable(op, t, tAfter, s.flags, mk, s.operationProgress) && ops.length < 2) ops.push(op.id);
      return { ...mk, operacoes: ops };
    },
  },
];

const which = process.argv[2];
for (const p of profiles) {
  if (which && !p.name.startsWith(which)) continue;
  const r = runProfile(p, 1961, true);
  console.log(`>>> ${p.name}: ending=${r.ending} precChegada=${r.arrived} phase=${r.state.phase} turn=${r.state.turn}`);
}
