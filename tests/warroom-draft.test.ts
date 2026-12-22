import { describe, expect, it } from 'vitest';
import { createInitialState, emptyOrders } from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { theatreProfileFor } from '../src/content/era1961/theatre';
import type { GameState, Orders } from '../src/sim/types';
import {
  clearOrdersDraft,
  clearOrdersDraftsForOwner,
  clearStaleOrdersDrafts,
  isDefaultOrders,
  loadOrdersDraft,
  ORDERS_DRAFT_PREFIX,
  ordersDraftKey,
  ordersDraftSignature,
  sanitizeOrders,
  saveOrdersDraft,
  type OrdersDraftScope,
} from '../src/ui/ordersDraft';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  clear(): void {
    this.map.clear();
  }

  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }

  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  setItem(key: string, value: string): void {
    this.map.set(String(key), String(value));
  }
}

function stateAt(turn: number, phase: GameState['phase'] = 'warroom'): GameState {
  return {
    ...createInitialState(),
    phase,
    turn,
    theatres: {
      ...createInitialState().theatres,
      angola: { ...createInitialState().theatres.angola, tropas: 20 },
    },
  };
}

function sampleAnswers(turn: number): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const req of requestsForTurn(turn)) answers[req.id] = req.options[0].id;
  return answers;
}

const legacyScope: OrdersDraftScope = { owner: 'slot1', turn: 2, phase: 'warroom' };

function sampleOrders(storageState: GameState): Orders {
  return {
    answers: sampleAnswers(storageState.turn),
    contingente: 5,
    ramos: { exercito: 40, forcaAerea: 20, fuzileiros: 40 },
    doutrina: { mobilidade: 30, ocupacao: 30, psicossocial: 40 },
    operacoes: ['op_comandos'],
    opPlans: {
      op_comandos: {
        funding: 'reservados',
        commander: 'forca_aerea',
        intel: 'reforcada',
      },
    },
  };
}

describe('orders draft helper', () => {
  it('roundtrips a valid legacy draft and keeps keys separated per slot/turn/phase', () => {
    const storage = new MemoryStorage();
    const state = stateAt(2);
    const orders = sampleOrders(state);
    expect(saveOrdersDraft(storage, legacyScope, orders)).toBe(true);
    expect(ordersDraftKey(legacyScope)).toBe(`${ORDERS_DRAFT_PREFIX}:slot1:2:warroom`);
    expect(ordersDraftSignature(legacyScope)).toBe('slot1|2|warroom');
    expect(loadOrdersDraft(storage, legacyScope, state)).toEqual(orders);

    const slot2: OrdersDraftScope = { owner: 'slot2', turn: 2, phase: 'warroom' };
    expect(loadOrdersDraft(storage, slot2, state)).toBeNull();
    expect(loadOrdersDraft(storage, { owner: 'slot1', turn: 3, phase: 'warroom' }, state)).toBeNull();
    expect(loadOrdersDraft(storage, { owner: 'slot1', turn: 2, phase: 'prec' }, state)).toBeNull();
    expect(loadOrdersDraft(storage, legacyScope, state)).toEqual(orders);
  });

  it('roundtrips PREC answers and ignores legacy-only draft fields', () => {
    const storage = new MemoryStorage();
    const state = stateAt(30);
    state.sentiments = {
      monarquicos: 18,
      catolicos: 55,
      republicanos: 46,
      comunistas: 44,
      conservadores: 38,
      retornados: 42,
    };
    const scope: OrdersDraftScope = { owner: 'slot1', turn: 30, phase: 'prec' };
    const orders: Orders = {
      ...emptyOrders(),
      answers: sampleAnswers(30),
      contingente: 15,
      operacoes: ['op_comandos'],
    };
    expect(saveOrdersDraft(storage, scope, orders)).toBe(true);
    const loaded = loadOrdersDraft(storage, scope, state);
    expect(loaded).toEqual({ ...emptyOrders(), answers: sampleAnswers(30) });
  });

  it('sanitizes corrupt fields against current requests, operations and constants', () => {
    const state = stateAt(2);
    const profile = theatreProfileFor('op_comandos')!;
    const firstReq = requestsForTurn(2)[0];
    const raw = {
      answers: { [firstReq.id]: firstReq.options[0].id, req_desconhecido: 'x', outro: 5 },
      contingente: 7,
      ramos: { exercito: 50, forcaAerea: 30, fuzileiros: 10 },
      doutrina: { mobilidade: 50, ocupacao: 33, psicossocial: 17 },
      operacoes: ['op_fake', 'op_comandos', 'op_comandos', 'op_tridente', 'op_norte'],
      opPlans: {
        op_comandos: { funding: 'colonos', commander: 'invalido', intel: 'normal' },
        op_norte: profile.historicalPlan,
      },
    };
    const sanitized = sanitizeOrders(raw, state)!;
    expect(sanitized.answers).toEqual({ [firstReq.id]: firstReq.options[0].id });
    expect(sanitized.contingente).toBe(0);
    expect(sanitized.ramos).toEqual(emptyOrders().ramos);
    expect(sanitized.doutrina).toEqual(emptyOrders().doutrina);
    expect(sanitized.operacoes).toEqual(['op_norte']);
    expect(sanitized.opPlans?.op_comandos).toBeUndefined();
    expect(sanitized.opPlans?.op_norte).toEqual(theatreProfileFor('op_norte')!.historicalPlan);

    const valid = sampleOrders(state);
    expect(sanitizeOrders(valid, state)).toEqual(valid);

    const overCap = stateAt(2);
    overCap.theatres = { ...overCap.theatres, angola: { ...overCap.theatres.angola, tropas: 58 } };
    expect(sanitizeOrders({ ...valid, contingente: 10, operacoes: [] }, overCap)?.contingente).toBe(0);
    overCap.theatres.angola.tropas = 50;
    expect(sanitizeOrders({ ...valid, contingente: 15, operacoes: [] }, overCap)?.contingente).toBe(10);

    // Over-length operation lists keep only the first two valid operations.
    const manyOps = sanitizeOrders(
      { ...valid, operacoes: ['op_comandos', 'op_sanzalas', 'op_norte'] },
      state,
    )!;
    expect(manyOps.operacoes).toEqual(['op_comandos', 'op_sanzalas']);
  });

  it('drops blocked operations when restoring a draft but preserves concluded renewals', () => {
    const state = stateAt(2);
    const storage = new MemoryStorage();
    const orders = sampleOrders(state);
    const profile = theatreProfileFor('op_comandos')!;
    const progress: GameState['operationProgress'][string] = {
      opId: 'op_comandos',
      plan: profile.historicalPlan,
      startedTurn: 2,
      resolvedTurn: 2,
      score: 50,
      grade: 'historico',
      alternateHistory: false,
      phaseIndex: 1,
      status: 'emCurso',
      exposed: false,
      exposureRisk: 0,
    };
    expect(saveOrdersDraft(storage, legacyScope, orders)).toBe(true);
    const pendingState = { ...state, operationProgress: { op_comandos: progress } };
    expect(loadOrdersDraft(storage, legacyScope, pendingState)?.operacoes).toEqual([]);

    const concludedState = {
      ...state,
      operationProgress: { op_comandos: { ...progress, status: 'concluida' as const, phaseIndex: 2 } },
    };
    expect(loadOrdersDraft(storage, legacyScope, concludedState)?.operacoes).toEqual(['op_comandos']);

    const viriatoOrders: Orders = {
      ...orders,
      operacoes: ['op_norte'],
      opPlans: { op_norte: theatreProfileFor('op_norte')!.historicalPlan },
    };
    expect(saveOrdersDraft(storage, legacyScope, viriatoOrders)).toBe(true);
    const flagState = { ...state, flags: { ...state.flags, viriatoFeita: true } };
    expect(loadOrdersDraft(storage, legacyScope, flagState)?.operacoes).toEqual([]);
  });

  it('ignores and clears corrupt JSON, wrong version and signature mismatch without throwing', () => {
    const state = stateAt(2);
    const storage = new MemoryStorage();
    const key = ordersDraftKey(legacyScope);
    storage.setItem(key, '{bad json');
    expect(loadOrdersDraft(storage, legacyScope, state)).toBeNull();
    expect(storage.getItem(key)).toBeNull();

    storage.setItem(key, JSON.stringify({ version: 99, signature: ordersDraftSignature(legacyScope), orders: {} }));
    expect(loadOrdersDraft(storage, legacyScope, state)).toBeNull();
    expect(storage.getItem(key)).toBeNull();

    storage.setItem(
      key,
      JSON.stringify({ version: 1, signature: 'slot1|999|warroom', orders: sampleOrders(state) }),
    );
    expect(loadOrdersDraft(storage, legacyScope, state)).toBeNull();
    expect(storage.getItem(key)).toBeNull();

    storage.setItem(
      key,
      JSON.stringify({ version: 1, signature: ordersDraftSignature(legacyScope), orders: { answers: 'nope' } }),
    );
    expect(loadOrdersDraft(storage, legacyScope, state)).toBeNull();
    expect(storage.getItem(key)).toBeNull();
  });

  it('clears one draft, stale drafts for the owner and all drafts for an owner', () => {
    const storage = new MemoryStorage();
    const state = stateAt(2);
    const orders = sampleOrders(state);
    const current: OrdersDraftScope = { owner: 'slot1', turn: 2, phase: 'warroom' };
    const staleTurn: OrdersDraftScope = { owner: 'slot1', turn: 1, phase: 'warroom' };
    const prec: OrdersDraftScope = { owner: 'slot1', turn: 30, phase: 'prec' };
    const otherSlot: OrdersDraftScope = { owner: 'slot2', turn: 2, phase: 'warroom' };
    const guided: OrdersDraftScope = { owner: 'guided', turn: 2, phase: 'guided' };
    for (const scope of [current, staleTurn, prec, otherSlot, guided]) {
      expect(saveOrdersDraft(storage, scope, orders)).toBe(true);
    }

    clearStaleOrdersDrafts(storage, current);
    expect(storage.getItem(ordersDraftKey(current))).not.toBeNull();
    expect(storage.getItem(ordersDraftKey(staleTurn))).toBeNull();
    expect(storage.getItem(ordersDraftKey(prec))).toBeNull();
    expect(storage.getItem(ordersDraftKey(otherSlot))).not.toBeNull();
    expect(storage.getItem(ordersDraftKey(guided))).not.toBeNull();

    saveOrdersDraft(storage, staleTurn, orders);
    clearOrdersDraftsForOwner(storage, 'slot1');
    expect(storage.getItem(ordersDraftKey(current))).toBeNull();
    expect(storage.getItem(ordersDraftKey(staleTurn))).toBeNull();
    expect(storage.getItem(ordersDraftKey(otherSlot))).not.toBeNull();
    expect(storage.getItem(ordersDraftKey(guided))).not.toBeNull();

    clearOrdersDraft(storage, otherSlot);
    expect(storage.getItem(ordersDraftKey(otherSlot))).toBeNull();
    expect(storage.length).toBe(1);
  });

  it('distinguishes default orders from real work for legacy and PREC', () => {
    const legacy = stateAt(2);
    expect(isDefaultOrders(emptyOrders(), legacy)).toBe(true);
    expect(isDefaultOrders({ ...emptyOrders(), contingente: 5 }, legacy)).toBe(false);
    expect(isDefaultOrders({ ...emptyOrders(), operacoes: ['op_comandos'] }, legacy)).toBe(false);
    expect(isDefaultOrders({ ...emptyOrders(), answers: { [requestsForTurn(2)[0].id]: requestsForTurn(2)[0].options[0].id } }, legacy)).toBe(false);
    expect(
      isDefaultOrders({ ...emptyOrders(), ramos: { exercito: 60, forcaAerea: 20, fuzileiros: 20 } }, legacy),
    ).toBe(false);
    expect(
      isDefaultOrders({ ...emptyOrders(), doutrina: { mobilidade: 60, ocupacao: 20, psicossocial: 20 } }, legacy),
    ).toBe(false);

    const prec = stateAt(30);
    expect(isDefaultOrders(emptyOrders(), prec)).toBe(true);
    expect(isDefaultOrders({ ...emptyOrders(), contingente: 5 }, prec)).toBe(true);
    expect(
      isDefaultOrders(
        { ...emptyOrders(), answers: { [requestsForTurn(30)[0].id]: requestsForTurn(30)[0].options[0].id } },
        prec,
      ),
    ).toBe(false);
  });

  it('returns null when storage is unavailable or absent', () => {
    const state = stateAt(2);
    const storage = new MemoryStorage();
    expect(loadOrdersDraft(storage, legacyScope, state)).toBeNull();
    expect(saveOrdersDraft(null, legacyScope, sampleOrders(state))).toBe(false);
    expect(loadOrdersDraft(null, legacyScope, state)).toBeNull();
    expect(() => clearOrdersDraft(null, legacyScope)).not.toThrow();
  });
});
