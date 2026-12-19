import { describe, expect, it } from 'vitest';
import { createInitialState, emptyOrders, resolveTurn, validateOrders } from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import type { GameState, Orders } from '../src/sim/types';

function stateAt(turn: number): GameState {
  const base = createInitialState();
  return { ...base, phase: 'warroom', turn, playedScenes: ['p_santa_maria'] };
}

function answersInOrder(state: GameState, reverse: boolean): Record<string, string> {
  const requests = requestsForTurn(state.turn);
  const answers: Record<string, string> = {};
  for (const req of reverse ? [...requests].reverse() : requests) answers[req.id] = req.options[0].id;
  return answers;
}

describe('order-record key order must not affect turn RNG', () => {
  it('resolves semantically identical orders with shuffled answers/ramos/doutrina key order to identical result and report', () => {
    const state = stateAt(0);
    const plain: Orders = {
      ...emptyOrders(),
      answers: answersInOrder(state, false),
      ramos: { exercito: 50, forcaAerea: 30, fuzileiros: 20 },
      doutrina: { mobilidade: 50, ocupacao: 30, psicossocial: 20 },
      contingente: 5,
    };
    const shuffled: Orders = {
      ...emptyOrders(),
      answers: answersInOrder(state, true),
      ramos: { fuzileiros: 20, exercito: 50, forcaAerea: 30 },
      doutrina: { psicossocial: 20, mobilidade: 50, ocupacao: 30 },
      contingente: 5,
    };
    expect(validateOrders(state, plain)).toEqual([]);
    expect(validateOrders(state, shuffled)).toEqual([]);
    expect(JSON.stringify(shuffled.answers)).not.toBe(JSON.stringify(plain.answers));
    expect(JSON.stringify(shuffled.ramos)).not.toBe(JSON.stringify(plain.ramos));
    expect(JSON.stringify(shuffled.doutrina)).not.toBe(JSON.stringify(plain.doutrina));

    const a = resolveTurn(state, plain);
    const b = resolveTurn(state, shuffled);
    expect(JSON.stringify(b.report)).toBe(JSON.stringify(a.report));
    expect(b.state).toEqual(a.state);
    expect(b.state.casualties).toEqual(a.state.casualties);
    expect(b.report.war).toEqual(a.report.war);
  });

  it('keeps same-seed replay deterministic for identical orders', () => {
    const state = stateAt(0);
    const orders: Orders = { ...emptyOrders(), answers: answersInOrder(state, false), contingente: 5 };
    const first = resolveTurn(state, orders);
    const second = resolveTurn(state, orders);
    expect(second.report).toEqual(first.report);
    expect(second.state).toEqual(first.state);
  });
});
