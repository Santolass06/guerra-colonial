import {
  MAX_TROPAS_ANGOLA,
  baseNet,
  emptyOrders,
  estimatedReservesAfter,
  troopUpkeepCost,
} from '../../src/sim/engine';
import { BRANCH_KEYS, DOCTRINE_AXES, type GameState, type Orders } from '../../src/sim/types';
import { OPERATIONS, operationAvailable } from '../../src/content/era1961/operations';
import { answerRequestsCompatibly } from './order-compatibility';

export function randomInt(rng: () => number, maxInclusive: number): number {
  return Math.floor(rng() * (maxInclusive + 1));
}

export function isBudgetConsciousSeed(seed: number): boolean {
  return seed % 7 !== 0;
}

export function randomShares(rng: () => number, keys: readonly string[]): Record<string, number> {
  const cuts: number[] = [];
  for (let i = 0; i < keys.length - 1; i++) cuts.push(randomInt(rng, 20));
  cuts.sort((a, b) => a - b);
  const parts: number[] = [];
  let prev = 0;
  for (const c of cuts) {
    parts.push((c - prev) * 5);
    prev = c;
  }
  parts.push((20 - prev) * 5);
  const rec: Record<string, number> = {};
  keys.forEach((k, i) => (rec[k] = parts[i]));
  return rec;
}

/**
 * Random staff-work orders. One in seven runs ignores the ledger and spends freely (covering
 * deficit/bankruptcy paths); the rest are budget-conscious: they cap the upkeep an average
 * request load can sustain and trim operations/contingent rather than drift into permanent debt.
 */
export function randomOrdersFor(s: GameState, rng: () => number, seed: number): Orders {
  const o = answerRequestsCompatibly(s, emptyOrders(), (optionIds) =>
    optionIds[randomInt(rng, optionIds.length - 1)],
  );
  o.ramos = randomShares(rng, BRANCH_KEYS) as Orders['ramos'];
  o.doutrina = randomShares(rng, DOCTRINE_AXES) as Orders['doutrina'];
  const prefCont = Math.max(
    0,
    Math.min(
      randomInt(rng, 3) * 5,
      Math.floor((MAX_TROPAS_ANGOLA - s.theatres.angola.tropas) / 5) * 5,
    ),
  );
  o.contingente = prefCont;
  const budgetConscious = isBudgetConsciousSeed(seed);
  if (budgetConscious) {
    const upkeepBudget = baseNet(s) - 100;
    let guard = 0;
    while (
      o.contingente >= 5 &&
      troopUpkeepCost(s.theatres.angola.tropas + o.contingente) > upkeepBudget &&
      guard++ < 20
    ) {
      o.contingente -= 5;
    }
  }
  const tropas = s.theatres.angola.tropas + o.contingente;
  const avail = OPERATIONS.filter((op) => operationAvailable(op, s.turn, tropas, s.flags, o, s.operationProgress));
  const max = Math.min(2, avail.length);
  const want = max > 0 ? randomInt(rng, max) : 0;
  for (let i = 0; i < want; i++) o.operacoes.push(avail[i].id);
  if (!budgetConscious) return o;

  let guard = 0;
  while (estimatedReservesAfter(s, o) < 100 && guard++ < 40) {
    if (o.operacoes.length > 0) {
      o.operacoes.pop();
      continue;
    }
    if (o.contingente >= 5) {
      o.contingente -= 5;
      const tropasAfter = s.theatres.angola.tropas + o.contingente;
      o.operacoes = o.operacoes.filter((id) => {
        const op = OPERATIONS.find((x) => x.id === id);
        return Boolean(op && operationAvailable(op, s.turn, tropasAfter, s.flags, o, s.operationProgress));
      });
      continue;
    }
    break;
  }
  return o;
}
