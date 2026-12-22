import {
  BRANCH_KEYS,
  CONTINGENTE_STEP,
  DOCTRINE_AXES,
  isTaxPolicy,
  isValidContingente,
  type BranchId,
  type DoctrineAxis,
  type GameState,
  type IntelLevel,
  type OperationPlan,
  type Orders,
} from '../sim/types';
import { emptyOrders, MAX_TROPAS_ANGOLA, nextTaxPolicyFor, PERCENT_STEP, PREC_START_TURN, taxPolicyFor } from '../sim/engine';
import { MAX_OPERATIONS, OPERATIONS, operationBlockedReason } from '../content/era1961/operations';
import { requestsForTurn } from '../content/era1961/requests';
import { theatreProfileFor } from '../content/era1961/theatre';

export const ORDERS_DRAFT_PREFIX = 'guerra-colonial-orders-draft-v1';

export interface OrdersDraftScope {
  owner: string;
  turn: number;
  phase: 'warroom' | 'prec' | 'guided';
}

interface OrdersDraftRecord {
  version: 1;
  signature: string;
  orders: unknown;
}

const INTEL_LEVELS: IntelLevel[] = ['minima', 'normal', 'reforcada'];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function resolveStorage(storage?: Storage | null): Storage | null {
  if (storage !== undefined) return storage;
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function ordersDraftSignature(scope: OrdersDraftScope): string {
  return `${scope.owner}|${scope.turn}|${scope.phase}`;
}

export function ordersDraftKey(scope: OrdersDraftScope): string {
  return `${ORDERS_DRAFT_PREFIX}:${scope.owner}:${scope.turn}:${scope.phase}`;
}

function sanitizeMix<K extends string>(
  value: unknown,
  keys: readonly K[],
): Record<K, number> | null {
  if (!isRecord(value)) return null;
  let total = 0;
  const out = {} as Record<K, number>;
  for (const key of keys) {
    const n = value[key];
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > 100 || n % PERCENT_STEP !== 0) return null;
    out[key] = n;
    total += n;
  }
  if (total !== 100) return null;
  return { ...out } as Record<K, number>;
}

function sanitizePlan(raw: unknown, profile: NonNullable<ReturnType<typeof theatreProfileFor>>): OperationPlan | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.funding !== 'string' || !profile.fundingAllowed.includes(raw.funding as OperationPlan['funding'])) {
    return null;
  }
  if (typeof raw.commander !== 'string' || !profile.commanders.some((c) => c.id === raw.commander)) return null;
  if (typeof raw.intel !== 'string' || !INTEL_LEVELS.includes(raw.intel as IntelLevel)) return null;
  let cover: string | undefined;
  if (profile.secrecy === 'secreta') {
    const covers = profile.exposure?.coverOptions ?? [];
    if (typeof raw.cover !== 'string' || !covers.some((c) => c.id === raw.cover)) return null;
    cover = raw.cover;
  }
  return {
    funding: raw.funding as OperationPlan['funding'],
    commander: raw.commander,
    intel: raw.intel as IntelLevel,
    ...(cover ? { cover } : {}),
  };
}

/** Validate and sanitize arbitrary draft data against the current turn state. */
export function sanitizeOrders(raw: unknown, state: GameState): Orders | null {
  if (!isRecord(raw) || !isRecord(raw.answers)) return null;
  const fallback = emptyOrders();
  const turnRequests = requestsForTurn(state.turn);
  const answers: Record<string, string> = {};
  for (const req of turnRequests) {
    const value = raw.answers[req.id];
    if (typeof value === 'string' && req.options.some((o) => o.id === value)) answers[req.id] = value;
  }
  if (state.turn >= PREC_START_TURN) {
    return { ...fallback, answers };
  }

  let contingente = 0;
  if (typeof raw.contingente === 'number' && Number.isFinite(raw.contingente)) {
    const rounded = Math.round(raw.contingente);
    if (isValidContingente(rounded)) contingente = rounded;
  }
  while (contingente > 0 && state.theatres.angola.tropas + contingente > MAX_TROPAS_ANGOLA) {
    contingente -= CONTINGENTE_STEP;
  }

  const ramos = sanitizeMix<BranchId>(raw.ramos, BRANCH_KEYS) ?? { ...fallback.ramos };
  const doutrina = sanitizeMix<DoctrineAxis>(raw.doutrina, DOCTRINE_AXES) ?? { ...fallback.doutrina };

  const opsThisTurn = OPERATIONS.filter((o) => state.turn >= o.fromTurn && state.turn <= o.toTurn);
  const operacoes: string[] = [];
  if (Array.isArray(raw.operacoes)) {
    for (const id of raw.operacoes) {
      if (typeof id !== 'string' || operacoes.includes(id) || operacoes.length >= MAX_OPERATIONS) continue;
      const op = opsThisTurn.find((candidate) => candidate.id === id);
      if (!op) continue;
      const reason = operationBlockedReason(
        op,
        state.turn,
        state.theatres.angola.tropas + contingente,
        state.flags,
        { ramos, doutrina },
        state.operationProgress,
      );
      if (reason) continue;
      operacoes.push(id);
    }
  }

  const plansRaw = isRecord(raw.opPlans) ? raw.opPlans : {};
  const opPlans: Record<string, OperationPlan> = {};
  for (const id of operacoes) {
    const profile = theatreProfileFor(id);
    if (!profile) continue;
    opPlans[id] = sanitizePlan(plansRaw[id], profile) ?? profile.historicalPlan;
  }

  const nextTaxPolicy = isTaxPolicy(raw.nextTaxPolicy) ? raw.nextTaxPolicy : undefined;
  return { answers, contingente, ramos, doutrina, operacoes, opPlans, ...(nextTaxPolicy ? { nextTaxPolicy } : {}) };
}

export function loadOrdersDraft(
  storage: Storage | null | undefined,
  scope: OrdersDraftScope,
  state: GameState,
): Orders | null {
  const store = resolveStorage(storage);
  if (!store) return null;
  const key = ordersDraftKey(scope);
  let raw: string | null;
  try {
    raw = store.getItem(key);
  } catch {
    return null;
  }
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1 || parsed.signature !== ordersDraftSignature(scope)) {
      store.removeItem(key);
      return null;
    }
    const sanitized = sanitizeOrders(parsed.orders, state);
    if (!sanitized) {
      store.removeItem(key);
      return null;
    }
    return sanitized;
  } catch {
    try {
      store.removeItem(key);
    } catch {
      /* ignore */
    }
    return null;
  }
}

export function saveOrdersDraft(
  storage: Storage | null | undefined,
  scope: OrdersDraftScope,
  orders: Orders,
): boolean {
  const store = resolveStorage(storage);
  if (!store) return false;
  const record: OrdersDraftRecord = {
    version: 1,
    signature: ordersDraftSignature(scope),
    orders,
  };
  try {
    store.setItem(ordersDraftKey(scope), JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function clearOrdersDraft(storage: Storage | null | undefined, scope: OrdersDraftScope): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.removeItem(ordersDraftKey(scope));
  } catch {
    /* ignore */
  }
}

function removeKeys(store: Storage, prefix: string, keepKey?: string): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (key && key.startsWith(prefix) && key !== keepKey) keys.push(key);
    }
    for (const key of keys) store.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function clearStaleOrdersDrafts(storage: Storage | null | undefined, scope: OrdersDraftScope): void {
  const store = resolveStorage(storage);
  if (!store) return;
  removeKeys(store, `${ORDERS_DRAFT_PREFIX}:${scope.owner}:`, ordersDraftKey(scope));
}

export function clearOrdersDraftsForOwner(storage: Storage | null | undefined, owner: string): void {
  const store = resolveStorage(storage);
  if (!store) return;
  removeKeys(store, `${ORDERS_DRAFT_PREFIX}:${owner}:`);
}

export function isDefaultOrders(orders: Orders, state: GameState): boolean {
  if (Object.keys(orders.answers).length > 0) return false;
  if (state.turn >= PREC_START_TURN) return true;
  if (orders.contingente !== 0 || orders.operacoes.length > 0) return false;
  const activeTaxPolicy = taxPolicyFor(state);
  const nextTaxPolicy = nextTaxPolicyFor(state, orders);
  if (nextTaxPolicy.companies !== activeTaxPolicy.companies || nextTaxPolicy.population !== activeTaxPolicy.population) return false;
  const base = emptyOrders();
  for (const key of BRANCH_KEYS) if (orders.ramos[key] !== base.ramos[key]) return false;
  for (const key of DOCTRINE_AXES) if (orders.doutrina[key] !== base.doutrina[key]) return false;
  return true;
}
