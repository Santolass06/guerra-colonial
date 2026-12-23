import { SCENES } from '../content/era1961/scenes';
import { ALT_SCENES } from '../content/era1961/altEvents';
import { ERA1961_SENTIMENTS, driftEra1961Sentiments } from '../content/era1961/sentiments';
import { PREC_ALT_SCENES } from '../content/era1974/altEvents';
import { ERA1974_SENTIMENTS, driftEra1974Sentiments } from '../content/era1974/sentiments';
import {
  computePrecEndingId,
  normalizePrecFinalFlags,
  precFinalNarrativeOverrides,
  precPathAt34,
} from '../content/era1974/endings';
import {
  applyFlagsResolvingPrecConflicts,
  precSceneRequestConflict,
} from '../content/era1974/flags';
import { precReportNarrative, precReportPress, precReportWarnings } from '../content/era1974/reports';
import { OPERATIONS, MAX_OPERATIONS, operationBlockedReason } from '../content/era1961/operations';
import { theatreProfileFor } from '../content/era1961/theatre';
import {
  exposureCueFor,
  exposureRiskFor,
  exposureRoll,
  initialExposureFor,
  isLeakProfile,
  leakGradesFor,
  opContextFromState,
  outcomeTextFor,
  outcomeTitleFor,
  phaseOutcomeEffects,
  phaseTitleFor,
  planIsHistorical,
  planSecretCost,
  planTreasuryCost,
  progressLineFor,
  scoreOperation,
  validateOperationPlan,
} from './theatre';
import { TURN_INFO } from '../content/era1961/briefings';
import { REQUESTS, requestsForTurn } from '../content/era1961/requests';
import { computeEndingId, computeSuccessor, coupRisk, interimOutcome, type EndingId } from '../content/era1961/endings';
import { privateStats } from '../content/era1961/private';
import { GUIDED_ORDERS, GUIDED_REQUEST_CHOICES } from '../content/guided';
import {
  coercionRecord,
  counterInsurgencyCredit,
  debtSeverity,
  deficitQuarters,
  isBankrupt,
  isMilitaryCollapsed,
  legacyLegitimacy,
  reformRequestScore,
  warCollapseScore,
} from './legacy';
import { canonicalRecord, clamp, hashSeed, mulberry32 } from './rng';
import { altScenesForTurn, clampSentiments, initialSentiments, sentimentMoves } from './sentiments';
import {
  BRANCH_KEYS,
  CONTINGENTE_STEP,
  DOCTRINE_AXES,
  MAX_CONTINGENTE_PER_TURN,
  METER_KEYS,
  isValidContingente,
  mixFit,
  type BranchId,
  type Choice,
  type DoctrineAxis,
  type Effect,
  type GameState,
  type InboxItem,
  type MeterKey,
  type OperationDef,
  type Orders,
  type SceneDef,
  type Snapshot,
  type TaxPolicy,
  type TaxPreset,
  type TurnReport,
  isTaxPolicy,
} from './types';

export { CONTINGENTE_STEP, MAX_CONTINGENTE_PER_TURN };

export const STATE_VERSION = 4;
export const EXTRA_POOL = 800;
export const CONTINGENTE_UNIT_COST = 25;
export const MAX_TROPAS_ANGOLA = 60;
export const TROOP_UPKEEP = 12;
export const BASE_NET = 600;
export const LEGACY_LAST_TURN = 29;
export const PREC_START_TURN = 30;
export const LAST_TURN = 34;
export const PERCENT_STEP = 5;
export const DEFAULT_TAX_POLICY: TaxPolicy = { companies: 'current', population: 'current' };

const COMPANY_REVENUE: Record<TaxPreset, number> = { reduced: -60, current: 0, increased: 90 };
const POPULATION_REVENUE: Record<TaxPreset, number> = { reduced: -45, current: 0, increased: 75 };
const COMPANY_ECONOMY: Record<TaxPreset, number> = { reduced: 0.6, current: 0, increased: -0.6 };
const POPULATION_METER_EFFECTS: Record<TaxPreset, Partial<Record<MeterKey, number>>> = {
  reduced: { opiniao: 0.5, ordem: 0.3 },
  current: {},
  increased: { opiniao: -0.7, ordem: -0.4 },
};
const COMPANY_SENTIMENT_EFFECTS: Record<TaxPreset, Record<string, number>> = {
  reduced: { africanistas: 0.15 },
  current: {},
  increased: { africanistas: -0.15 },
};
const POPULATION_SENTIMENT_EFFECTS: Record<TaxPreset, Record<string, number>> = {
  reduced: { republicanos: -0.1, socialistas: -0.15 },
  current: {},
  increased: { republicanos: 0.2, socialistas: 0.3 },
};

export function taxPolicyFor(state: Pick<GameState, 'taxPolicy'>): TaxPolicy {
  return state.taxPolicy ?? DEFAULT_TAX_POLICY;
}

export function nextTaxPolicyFor(state: GameState, orders: Orders): TaxPolicy {
  return orders.nextTaxPolicy ?? taxPolicyFor(state);
}

export function fiscalMeterEffects(policy: TaxPolicy): Partial<Record<MeterKey, number>> {
  const effects: Partial<Record<MeterKey, number>> = {};
  const economy = COMPANY_ECONOMY[policy.companies];
  if (economy !== 0) effects.economia = economy;
  for (const [key, value] of Object.entries(POPULATION_METER_EFFECTS[policy.population])) {
    if (value) effects[key as MeterKey] = value;
  }
  return effects;
}

export function fiscalSentimentEffects(policy: TaxPolicy): Record<string, number> {
  const effects: Record<string, number> = {};
  for (const table of [COMPANY_SENTIMENT_EFFECTS[policy.companies], POPULATION_SENTIMENT_EFFECTS[policy.population]]) {
    for (const [id, value] of Object.entries(table)) effects[id] = (effects[id] ?? 0) + value;
  }
  return effects;
}

export function openingEconomyFor(state: Pick<GameState, 'meters' | 'turnOpeningEconomy'>): number {
  return state.turnOpeningEconomy ?? state.meters.economia;
}

export function fiscalRevenue(economy: number, policy: TaxPolicy, flags: GameState['flags']): number {
  return (
    Math.max(450, BASE_NET + 3 * (economy - 56)) +
    COMPANY_REVENUE[policy.companies] +
    POPULATION_REVENUE[policy.population] +
    (flags.impostoTransaccoes === true ? 120 : 0)
  );
}

export function baseNet(state: Pick<GameState, 'flags' | 'meters' | 'taxPolicy' | 'turnOpeningEconomy'>): number {
  return fiscalRevenue(openingEconomyFor(state), taxPolicyFor(state), state.flags);
}

/** Quarterly upkeep of the Angola contingent; larger armies become progressively more expensive. */
export function troopUpkeepCost(tropas: number): number {
  const t = Math.max(0, tropas);
  const first = Math.min(t, 25) * 8;
  const second = Math.min(Math.max(t - 25, 0), 15) * 10;
  const third = Math.min(Math.max(t - 40, 0), 20) * 12;
  const beyond = Math.max(t - 60, 0) * 20;
  return first + second + third + beyond;
}

export function emptyOrders(): Orders {
  return {
    answers: {},
    contingente: 0,
    ramos: { exercito: 50, forcaAerea: 30, fuzileiros: 20 },
    doutrina: { mobilidade: 50, ocupacao: 30, psicossocial: 20 },
    operacoes: [],
    opPlans: {},
  };
}

export function createInitialState(seed = 1961): GameState {
  return {
    version: STATE_VERSION,
    phase: 'start',
    turn: -1,
    sceneQueue: [],
    sceneIndex: 0,
    chosenChoiceId: null,
    playedScenes: [],
    meters: {
      economia: 56,
      autoridade: 62,
      exercito: 58,
      opiniao: 55,
      internacional: 42,
      ordem: 62,
    },
    reservas: 2600,
    theatres: {
      angola: { id: 'angola', name: 'Angola', active: true, controlo: 80, guerrilha: 10, apoio: 52, tropas: 5, equipamento: 26, comando: 55 },
      guine: { id: 'guine', name: 'Guiné', active: true, controlo: 86, guerrilha: 6, apoio: 55, tropas: 2, equipamento: 15, comando: 52 },
      mocambique: { id: 'mocambique', name: 'Moçambique', active: true, controlo: 88, guerrilha: 4, apoio: 58, tropas: 3, equipamento: 15, comando: 52 },
    },
    flags: {},
    sentiments: initialSentiments(ERA1961_SENTIMENTS),
    casualties: { militares: 0, civis: 0, guerrilha: 0 },
    history: [],
    reports: [],
    rngSeed: seed,
    lastOrders: null,
    endingId: null,
    requests: {},
    inbox: [],
    operationProgress: {},
    secretFunds: 180,
    theatreQueue: [],
  };
}

export function startPrologue(state: GameState): GameState {
  return { ...state, phase: 'prologue' };
}

export function scenesForTurn(state: GameState, turn: number): SceneDef[] {
  const fixed = SCENES.filter((s) => s.turn === turn && !state.playedScenes.includes(s.id) && (!s.when || s.when(state)));
  if (state.guided) return fixed;
  const alts = turn >= PREC_START_TURN ? PREC_ALT_SCENES : ALT_SCENES;
  return [...altScenesForTurn(alts, state, turn), ...fixed];
}

/** Canonical orders for guided mode ("A História Original"): historical answers and orders, no player input. */
export function guidedOrdersFor(state: GameState): Orders {
  const orders = emptyOrders();
  for (const req of requestsForTurn(state.turn)) {
    const preferred = GUIDED_REQUEST_CHOICES[req.id];
    const option = req.options.find((o) => o.id === preferred) ?? req.options[0];
    if (option) orders.answers[req.id] = option.id;
  }
  if (state.turn < PREC_START_TURN) {
    const policy = GUIDED_ORDERS[state.turn];
    if (policy) {
      orders.contingente = policy.contingente;
      if (policy.ramos) orders.ramos = { ...orders.ramos, ...policy.ramos };
      if (policy.doutrina) orders.doutrina = { ...orders.doutrina, ...policy.doutrina };
      orders.operacoes = policy.operacoes ? [...policy.operacoes] : [];
      orders.opPlans = policy.opPlans ? { ...policy.opPlans } : {};
    }
  }
  return orders;
}

export function enterScenes(state: GameState, turn: number): GameState {
  if (
    turn === PREC_START_TURN + 4 &&
    state.turn === turn &&
    typeof state.flags.precCaminho !== 'string'
  ) {
    const baseGov = [
      state.flags.precPresidenteForte === true ? 'p' : '',
      state.flags.precTutelaMilitar === true ? 't' : '',
    ].join('');
    state = {
      ...state,
      flags: { ...state.flags, precCaminho: precPathAt34(state), precBaseGov: baseGov },
    };
  }
  if (turn >= 0 && state.turnOpeningEconomy === undefined) {
    state = { ...state, turnOpeningEconomy: state.meters.economia };
  }
  const queue = scenesForTurn(state, turn).map((s) => s.id);
  if (queue.length === 0) {
    if (turn === -1) return beginTurn(state, 0);
    return { ...state, phase: 'warroom' };
  }
  return { ...state, phase: 'scene', turn, sceneQueue: queue, sceneIndex: 0, chosenChoiceId: null };
}

export function beginTurn(state: GameState, turn: number): GameState {
  let s = state;
  const marker = `inbox_due_${turn}`;
  if (turn >= 0 && s.flags[marker] !== true) {
    let next: GameState = { ...s, flags: { ...s.flags, [marker]: true } };
    const items: InboxItem[] = [];
    for (const req of REQUESTS) {
      const ans = next.requests[req.id];
      if (!ans) continue;
      const opt = req.options.find((o) => o.id === ans);
      if (!opt?.consequence) continue;
      if (req.turn + opt.consequence.delay !== turn) continue;
      next = applyEffect(next, opt.consequence.effects);
      items.push({
        turn,
        requestId: req.id,
        title: opt.consequence.letter.title,
        from: opt.consequence.letter.from,
        role: opt.consequence.letter.role,
        portrait: opt.consequence.letter.portrait,
        paragraphs: opt.consequence.letter.paragraphs,
      });
    }
    s = { ...next, inbox: [...next.inbox, ...items] };
  }
  return { ...s, phase: 'briefing', turn, sceneQueue: [], sceneIndex: 0, chosenChoiceId: null, turnOpeningEconomy: s.meters.economia };
}

export function sceneById(id: string): SceneDef | undefined {
  return SCENES.find((s) => s.id === id) ?? ALT_SCENES.find((s) => s.id === id) ?? PREC_ALT_SCENES.find((s) => s.id === id);
}

export interface PrecSceneDecision {
  sceneId: string;
  choiceId: string;
  sceneTitle: string;
  choiceLabel: string;
}

/** Recover the choices already narrated this turn; requests are resolved afterwards. */
export function precSceneDecisions(state: GameState): PrecSceneDecision[] {
  if (state.turn < PREC_START_TURN) return [];
  const decisions: PrecSceneDecision[] = [];
  for (const scene of SCENES) {
    if (scene.turn !== state.turn) continue;
    const entry = state.history.find((item) => item.turn === state.turn && item.title === scene.title);
    let choice = entry ? scene.choices.find((item) => item.label === entry.choiceLabel) : undefined;
    if (!choice && state.playedScenes.includes(scene.id)) {
      choice = scene.choices.find((item) => {
        const flags = Object.entries(item.effects?.flags ?? {});
        return flags.length > 0 && flags.every(([key, value]) => state.flags[key] === value);
      });
    }
    if (choice) {
      decisions.push({
        sceneId: scene.id,
        choiceId: choice.id,
        sceneTitle: scene.title,
        choiceLabel: choice.label,
      });
    }
  }
  return decisions;
}

interface PrecConflict {
  message: string;
}

function precConflicts(
  state: GameState,
  answers: Record<string, string>,
  onlyRequestId?: string,
): PrecConflict[] {
  const conflicts: PrecConflict[] = [];
  const seen = new Set<string>();
  for (const decision of precSceneDecisions(state)) {
    for (const req of requestsForTurn(state.turn)) {
      if (onlyRequestId && req.id !== onlyRequestId) continue;
      const optionId = answers[req.id];
      const option = req.options.find((item) => item.id === optionId);
      if (!option || !precSceneRequestConflict(decision.sceneId, decision.choiceId, req.id, option.id)) continue;
      const key = `${decision.sceneId}:${decision.choiceId}:${req.id}:${option.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      conflicts.push({
        message: `Decisão PREC incompatível: «${decision.sceneTitle}» — «${decision.choiceLabel}» não pode ser combinada com «${req.title}» — «${option.label}».`,
      });
    }
  }
  return conflicts;
}

/** Reason to disable one request option in the council, or null when it is compatible. */
export function precRequestOptionError(
  state: GameState,
  orders: Orders,
  requestId: string,
  optionId: string,
): string | null {
  const answers = { ...orders.answers, [requestId]: optionId };
  return precConflicts(state, answers, requestId)[0]?.message ?? null;
}

export function currentScene(state: GameState): SceneDef | null {
  if (state.phase !== 'scene' || state.sceneIndex >= state.sceneQueue.length) return null;
  return sceneById(state.sceneQueue[state.sceneIndex]) ?? null;
}

export function currentChoice(state: GameState): Choice | null {
  const scene = currentScene(state);
  if (!scene || !state.chosenChoiceId) return null;
  return scene.choices.find((c) => c.id === state.chosenChoiceId) ?? null;
}

export function applyEffect(state: GameState, effect?: Effect): GameState {
  if (!effect) return state;
  const meters = { ...state.meters };
  if (effect.meters) {
    for (const [k, v] of Object.entries(effect.meters)) {
      const key = k as MeterKey;
      meters[key] = clamp(meters[key] + (v ?? 0), 0, 100);
    }
  }
  const flags = { ...state.flags };
  if (effect.flags) applyFlagsResolvingPrecConflicts(flags, effect.flags);
  if (effect.flagAdd) {
    for (const [k, v] of Object.entries(effect.flagAdd)) {
      const cur = typeof flags[k] === 'number' ? (flags[k] as number) : 0;
      flags[k] = cur + v;
    }
  }
  const sentiments = effect.sentiments ? clampSentiments(state.sentiments, effect.sentiments) : state.sentiments;
  const theatres = { ...state.theatres };
  const applyTheatre = (id: 'angola' | 'guine' | 'mocambique', d: Partial<Pick<typeof theatres.angola, 'controlo' | 'guerrilha' | 'apoio' | 'tropas' | 'equipamento' | 'comando'>>) => {
    const cur = theatres[id];
    theatres[id] = {
      ...cur,
      controlo: clamp(cur.controlo + (d.controlo ?? 0), 0, 100),
      guerrilha: clamp(cur.guerrilha + (d.guerrilha ?? 0), 0, 100),
      apoio: clamp(cur.apoio + (d.apoio ?? 0), 0, 100),
      equipamento: clamp(cur.equipamento + (d.equipamento ?? 0), 0, 100),
      comando: clamp(cur.comando + (d.comando ?? 0), 0, 100),
      tropas: Math.max(0, Math.round(cur.tropas + (d.tropas ?? 0))),
    };
  };
  if (effect.angola) applyTheatre('angola', effect.angola);
  if (effect.guine) applyTheatre('guine', effect.guine);
  if (effect.mocambique) applyTheatre('mocambique', effect.mocambique);
  return { ...state, meters, flags, sentiments, theatres, reservas: state.reservas + (effect.reservas ?? 0) };
}

export function chooseOption(state: GameState, choiceId: string): GameState {
  const scene = currentScene(state);
  if (!scene || state.chosenChoiceId) return state;
  const choice = scene.choices.find((c) => c.id === choiceId);
  if (!choice) return state;
  const withEffect = applyEffect(state, choice.effects);
  return {
    ...withEffect,
    chosenChoiceId: choiceId,
    playedScenes: [...withEffect.playedScenes, scene.id],
    history: [...withEffect.history, { turn: state.turn, title: scene.title, choiceLabel: choice.label }],
  };
}

export function advanceScene(state: GameState): GameState {
  if (!state.chosenChoiceId) return state;
  if (state.sceneIndex + 1 < state.sceneQueue.length) {
    return { ...state, sceneIndex: state.sceneIndex + 1, chosenChoiceId: null };
  }
  if (state.turn === -1) return beginTurn(state, 0);
  return { ...state, phase: 'warroom', chosenChoiceId: null };
}

export function percentTotal(rec: Record<string, number>): number {
  return Object.values(rec).reduce((a, b) => a + b, 0);
}

/** Total committed to the quarter's requests (thousands of contos). */
export function requestCommitment(orders: Pick<Orders, 'answers'>): number {
  let total = 0;
  for (const req of REQUESTS) {
    const ans = orders.answers[req.id];
    if (!ans) continue;
    const opt = req.options.find((o) => o.id === ans);
    if (opt) total += opt.cost;
  }
  return total;
}

function validShares(rec: Record<string, number>, keys: string[]): boolean {
  let total = 0;
  for (const k of keys) {
    const v = rec[k];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v % PERCENT_STEP !== 0) return false;
    total += v;
  }
  return total === 100;
}

export function validateOrders(state: GameState, orders: Orders): string[] {
  const errors: string[] = [];
  const turnRequests = requestsForTurn(state.turn);
  for (const req of turnRequests) {
    const ans = orders.answers[req.id];
    if (!ans) {
      errors.push(`Falta responder ao pedido «${req.title}».`);
    } else if (!req.options.some((o) => o.id === ans)) {
      errors.push(`Resposta inválida ao pedido «${req.title}».`);
    }
  }
  for (const id of Object.keys(orders.answers)) {
    if (!turnRequests.some((r) => r.id === id)) errors.push('Resposta a pedido desconhecido.');
  }
  if (state.turn >= PREC_START_TURN) {
    if (orders.nextTaxPolicy !== undefined) errors.push('A política fiscal não se aplica ao período revolucionário.');
    errors.push(...precConflicts(state, orders.answers).map((conflict) => conflict.message));
    return errors;
  }
  if (orders.nextTaxPolicy !== undefined && !isTaxPolicy(orders.nextTaxPolicy)) {
    errors.push('Política fiscal inválida.');
  }
  if (!isValidContingente(orders.contingente)) {
    errors.push(`O contingente deve ser um múltiplo de 5, entre 0 e ${MAX_CONTINGENTE_PER_TURN} mil homens.`);
  }
  if (
    orders.contingente > 0 &&
    state.theatres.angola.tropas + orders.contingente > MAX_TROPAS_ANGOLA
  ) {
    errors.push(
      `O contingente em Angola não pode exceder ${MAX_TROPAS_ANGOLA} mil homens (actual: ${state.theatres.angola.tropas} mil).`,
    );
  }
  if (!validShares(orders.ramos, BRANCH_KEYS)) errors.push('Os ramos das Forças Armadas têm de somar 100%.');
  if (!validShares(orders.doutrina, DOCTRINE_AXES)) errors.push('A doutrina de emprego tem de somar 100%.');
  if (new Set(orders.operacoes).size !== orders.operacoes.length) errors.push('Operação repetida.');
  if (orders.operacoes.length > MAX_OPERATIONS) errors.push(`No máximo ${MAX_OPERATIONS} operações por trimestre.`);
  const tropas = state.theatres.angola.tropas + orders.contingente;
  for (const id of orders.operacoes) {
    const op = OPERATIONS.find((o) => o.id === id);
    if (!op) {
      errors.push('Operação desconhecida.');
      continue;
    }
    const reason = operationBlockedReason(op, state.turn, tropas, state.flags, orders, state.operationProgress);
    if (reason) errors.push(`${op.name}: ${reason}.`);
    const profile = theatreProfileFor(id);
    if (profile) {
      const plan = orders.opPlans?.[id] ?? profile.historicalPlan;
      const planError = validateOperationPlan(profile, plan, {
        secretFunds: state.secretFunds,
        internacional: state.meters.internacional,
        opCost: op.cost,
      });
      if (planError) errors.push(`${op.name}: ${planError}.`);
    }
  }
  return errors;
}

export function operationCosts(orders: Orders): number {
  return orders.operacoes.reduce((sum, id) => {
    const op = OPERATIONS.find((o) => o.id === id);
    if (!op) return sum;
    const profile = theatreProfileFor(id);
    const plan = profile ? orders.opPlans?.[id] ?? profile.historicalPlan : undefined;
    return sum + planTreasuryCost(op.cost, profile, plan);
  }, 0);
}

export function operationSecretCosts(orders: Orders): number {
  return orders.operacoes.reduce((sum, id) => {
    const op = OPERATIONS.find((o) => o.id === id);
    if (!op) return sum;
    const profile = theatreProfileFor(id);
    const plan = profile ? orders.opPlans?.[id] ?? profile.historicalPlan : undefined;
    return sum + planSecretCost(op.cost, profile, plan);
  }, 0);
}

function reservesAfterOrders(state: GameState, orders: Orders, reserves: number, tropasAfter: number): number {
  return (
    reserves +
    baseNet(state) -
    requestCommitment(orders) -
    orders.contingente * CONTINGENTE_UNIT_COST -
    troopUpkeepCost(tropasAfter) -
    operationCosts(orders)
  );
}

export function estimatedReservesAfter(state: GameState, orders: Orders): number {
  return reservesAfterOrders(
    state,
    orders,
    state.reservas,
    state.theatres.angola.tropas + orders.contingente,
  );
}

/** Reserve change from delayed request letters applied when the turn opens. */
export function delayedConsequenceReserveDelta(state: GameState, turn: number): number {
  let delta = 0;
  for (const req of REQUESTS) {
    const ans = state.requests[req.id];
    if (!ans) continue;
    const opt = req.options.find((o) => o.id === ans);
    if (!opt?.consequence) continue;
    if (req.turn + opt.consequence.delay !== turn) continue;
    delta += opt.consequence.effects?.reservas ?? 0;
  }
  return delta;
}

/** Reserve change from scene choices already taken in this turn before the council. */
export function sceneChoiceReserveDelta(state: GameState, turn: number): number {
  let delta = 0;
  for (const entry of state.history) {
    if (entry.turn !== turn) continue;
    const scene = [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES].find(
      (s) => s.turn === turn && s.title === entry.title,
    );
    const choice = scene?.choices.find((c) => c.label === entry.choiceLabel);
    delta += choice?.effects?.reservas ?? 0;
  }
  return delta;
}

export interface ReserveBridge {
  priorReserves: number | null;
  priorTurn: number | null;
  delayedConsequences: number;
  sceneDecisions: number;
  other: number;
}

/** Bridge between the previous report's closing reserves and the current turn's reserves. */
export function reserveBridgeForTurn(state: GameState, turn: number = state.turn): ReserveBridge {
  const prior = [...state.reports].reverse().find((r) => r.turn < turn) ?? null;
  const delayedConsequences = delayedConsequenceReserveDelta(state, turn);
  const sceneDecisions = sceneChoiceReserveDelta(state, turn);
  if (!prior) {
    return { priorReserves: null, priorTurn: null, delayedConsequences, sceneDecisions, other: 0 };
  }
  const other = state.reservas - prior.after.reservas - delayedConsequences - sceneDecisions;
  return {
    priorReserves: prior.after.reservas,
    priorTurn: prior.turn,
    delayedConsequences,
    sceneDecisions,
    other,
  };
}



function snapshot(s: GameState): Snapshot {
  return {
    reservas: s.reservas,
    meters: { ...s.meters },
    angola: {
      controlo: s.theatres.angola.controlo,
      guerrilha: s.theatres.angola.guerrilha,
      apoio: s.theatres.angola.apoio,
      tropas: s.theatres.angola.tropas,
    },
  };
}

interface TheatreTurnResult {
  state: GameState;
  notes: string[];
  press: { paper: string; line: string }[];
  warnings: string[];
}

function resolveTheatreTurn(state: GameState, orders: Orders): TheatreTurnResult {
  let s = state;
  const cues: { opId: string; sceneId: string; phaseIndex: number }[] = [];
  const cueKeys = new Set<string>();
  const pushCue = (cue: { opId: string; sceneId: string; phaseIndex: number }): void => {
    const key = `${cue.opId}:${cue.sceneId}:${cue.phaseIndex}`;
    if (cueKeys.has(key)) return;
    cueKeys.add(key);
    cues.push(cue);
  };
  const notes: string[] = [];
  const theatreNoteIndex = new Map<string, number>();
  const pushTheatreNote = (opId: string, line: string, replace = false): void => {
    const existing = theatreNoteIndex.get(opId);
    if (existing !== undefined) {
      if (replace) notes[existing] = line;
      return;
    }
    theatreNoteIndex.set(opId, notes.length);
    notes.push(line);
  };
  const press: { paper: string; line: string }[] = [];
  const warnings: string[] = [];

  // Advance pending phases of theatre operations launched in earlier turns.
  const progress: GameState['operationProgress'] = { ...s.operationProgress };
  for (const [opId, prog] of Object.entries(progress)) {
    if (prog.status !== 'emCurso') continue;
    const profile = theatreProfileFor(opId);
    if (!profile) continue;
    if (isLeakProfile(profile)) {
      const leakGrades = leakGradesFor(profile);
      if (!leakGrades.includes(prog.grade)) {
        progress[opId] = { ...prog, phaseIndex: profile.phases.length, status: 'concluida' };
        continue;
      }
      if (prog.leakedAtTurn !== undefined || prog.exposed) {
        progress[opId] = { ...prog, phaseIndex: profile.phases.length, status: 'concluida' };
        continue;
      }
      if (s.turn >= (profile.leakTurn as number)) {
        s = applyEffect(s, profile.exposure?.effects);
        const exposureCue = exposureCueFor(profile, opId);
        if (exposureCue) pushCue(exposureCue);
        progress[opId] = {
          ...prog,
          exposed: true,
          leakedAtTurn: s.turn,
          phaseIndex: profile.phases.length,
          status: 'concluida',
        };
        warnings.push(
          'O que se passou em Tete em Dezembro de 1972 começa a circular em cartas de missionários: a imprensa estrangeira prepara-se para publicar (Internacional −1,2).',
        );
        const leakPhase = profile.phases[exposureCue?.phaseIndex ?? profile.phases.length - 1];
        if (leakPhase) {
          pushTheatreNote(
            opId,
            `Teatro de Operações — ${profile.name}: ${phaseTitleFor(profile, leakPhase, true)}. ${progressLineFor(profile, leakPhase, prog.grade, true)}${prog.alternateHistory ? ' [História alternativa]' : ''}`,
          );
        }
      }
      continue;
    }
    const phase = profile.phases[prog.phaseIndex];
    if (!phase) {
      progress[opId] = { ...prog, status: 'concluida' };
      continue;
    }
    if (s.turn >= prog.startedTurn + phase.turnOffset) {
      s = applyEffect(s, phaseOutcomeEffects(phase, prog.grade));
      const scene = profile.scenes[phase.sceneId];
      if (scene) pushCue({ opId, sceneId: scene.id, phaseIndex: prog.phaseIndex });
      const nextIndex = prog.phaseIndex + 1;
      progress[opId] = { ...prog, phaseIndex: nextIndex, status: nextIndex >= profile.phases.length ? 'concluida' : 'emCurso' };
      if (opId === 'op_tridente') {
        warnings.push(`${profile.name}: ${progressLineFor(profile, phase, prog.grade, prog.exposed)}`);
      }
      pushTheatreNote(
        opId,
        `Teatro de Operações — ${profile.name}: ${phaseTitleFor(profile, phase, prog.exposed)}. ${progressLineFor(profile, phase, prog.grade, prog.exposed)}${prog.alternateHistory ? ' [História alternativa]' : ''}`,
      );
    }
  }
  s = { ...s, operationProgress: progress };

  // Launch operations selected this turn that have a theatre profile.
  for (const opId of orders.operacoes) {
    const profile = theatreProfileFor(opId);
    if (!profile) continue;
    const op = OPERATIONS.find((o) => o.id === opId);
    if (!op) continue;
    const plan = orders.opPlans?.[opId] ?? profile.historicalPlan;
    const ctx = opContextFromState(
      { turn: s.turn, theatres: s.theatres, meters: s.meters, flags: s.flags },
      orders,
      profile.theatre,
    );
    const scored = scoreOperation(profile, plan, ctx);
    const risk = exposureRiskFor(profile, plan);
    const roll = exposureRoll(state.rngSeed, state.turn, opId, plan);
    const leakProfile = isLeakProfile(profile);
    const immediateExposed = initialExposureFor(profile, plan, scored.grade, risk, roll);
    const outcome = profile.outcomes[scored.grade];
    const outcomeText = outcomeTextFor(profile, scored.grade, immediateExposed);
    s = applyEffect(s, outcome.effects);
    if (immediateExposed && profile.exposure) s = applyEffect(s, profile.exposure.effects);
    if (plan.funding === 'colonos') {
      s = applyEffect(s, { sentiments: { africanistas: 4 }, flags: { colonosAgradecidos: true } });
    } else if (plan.funding === 'estrangeiro') {
      s = applyEffect(s, { flags: { apoioEstrangeiroTeatro: true } });
    } else if (plan.funding === 'requisicao') {
      if (profile.theatre === 'angola') s = applyEffect(s, { angola: { apoio: -3 } });
      else if (profile.theatre === 'guine') s = applyEffect(s, { guine: { apoio: -3 } });
      else s = applyEffect(s, { mocambique: { apoio: -3 } });
    }
    const alternateHistory = !(planIsHistorical(profile, plan) && scored.grade === 'historico');
    const phase0 = profile.phases[0];
    const scene0 = phase0 ? profile.scenes[phase0.sceneId] : undefined;
    const noLeakGrade = leakProfile && !leakGradesFor(profile).includes(scored.grade);
    const concludedAtLaunch = leakProfile ? immediateExposed || noLeakGrade : profile.phases.length <= 1;
    const prog = {
      opId,
      plan,
      startedTurn: s.turn,
      resolvedTurn: s.turn,
      score: scored.score,
      grade: scored.grade,
      alternateHistory,
      phaseIndex: leakProfile && concludedAtLaunch ? profile.phases.length : 1,
      status: concludedAtLaunch ? ('concluida' as const) : ('emCurso' as const),
      exposed: immediateExposed,
      exposureRisk: risk,
      coverStory: profile.coverStory,
      ...(leakProfile && immediateExposed ? { leakedAtTurn: s.turn } : {}),
    };
    s = { ...s, operationProgress: { ...s.operationProgress, [opId]: prog } };
    if (scene0) pushCue({ opId, sceneId: scene0.id, phaseIndex: 0 });
    if (leakProfile && immediateExposed) {
      const exposureCue = exposureCueFor(profile, opId);
      if (exposureCue) pushCue(exposureCue);
    }
    if (profile.secrecy === 'secreta') {
      notes.push(`Comunicado oficial — ${profile.name}: ${profile.coverStory ?? 'sem comentários.'}`);
      if (immediateExposed) {
        notes.push(`${profile.name}: ${outcomeText} A operação foi exposta; a imprensa estrangeira e a ONU preparam-se para actuar.`);
      } else {
        notes.push(`${profile.name}: ${outcomeText} A cobertura aguentou-se; não há crédito público.`);
      }
    } else {
      pushTheatreNote(
        opId,
        `Teatro de Operações — ${profile.name}: ${outcomeTitleFor(profile, scored.grade, immediateExposed)}. ${outcomeText}${alternateHistory ? ' [História alternativa]' : ''}`,
        true,
      );
    }
    if (outcome.press && profile.secrecy !== 'secreta') {
      press.push({ paper: 'A Hora Nova', line: outcome.press });
    }
    // Keep the authored historical caveat only for the historical grade. Other
    // grades use the profile's own outcome (including hidden exposure text).
    const gradeAwareWarning = (historicalWarning: string): string =>
      scored.grade === 'historico'
        ? historicalWarning
        : `${profile.name}: ${outcomeTextFor(profile, scored.grade, immediateExposed)}`;
    if (opId === 'op_mar_verde' && scored.grade !== 'falha') {
      if (scored.grade === 'excepcional') {
        const exceptionalOutcome = outcomeTextFor(profile, scored.grade, immediateExposed);
        warnings.push(
          immediateExposed
            ? `${exceptionalOutcome} A operação foi exposta; a OUA e a ONU condenam Portugal.`
            : exceptionalOutcome,
        );
      } else if (scored.grade === 'historico') {
        warnings.push(
          immediateExposed
            ? 'Mar Verde libertou 26 prisioneiros, mas Sékou Touré sobreviveu e Cabral não estava em Conacri: a OUA e a ONU condenam Portugal (Internacional −1,2).'
            : 'Mar Verde libertou 26 prisioneiros e a cobertura aguentou-se: não há crédito público nem campanha internacional contra Portugal.',
        );
      } else {
        warnings.push(`${profile.name}: ${outcomeTextFor(profile, scored.grade, immediateExposed)}`);
      }
    }
    if (opId === 'op_norte' && scored.grade !== 'falha') {
      warnings.push(gradeAwareWarning('Viriato reocupou Nambuangongo, mas a povoação foi encontrada deserta: napalm e operações no Dembos deixaram entre 150 e 300 mil deslocados e as baixas civis nunca foram contadas.'));
    }
    if (opId === 'op_grifo' && scored.grade === 'historico') {
      warnings.push('Operação Grifo: a emboscada no corredor do Guileje foi dura — o capitão Luís Tinoco de Faria morreu e três guerrilheiros foram abatidos; sem crédito político.');
    }
    if (scored.grade === 'falha' && profile.secrecy !== 'publica') {
      warnings.push(`${profile.name} falhou: ${outcomeTextFor(profile, scored.grade, immediateExposed)}`);
    }
    if (opId === 'op_no_gordio' && scored.grade !== 'falha') {
      warnings.push(gradeAwareWarning('Nó Górdio tomou os objectivos, mas as bases da FRELIMO estavam abandonadas: a população saiu e a guerrilha desloca-se para Tete.'));
    }
    if (opId === 'op_fronteira' && scored.grade !== 'falha') {
      warnings.push(gradeAwareWarning('Fronteira Norte: a «barragem» contínua nunca foi montada — o terreno, a mata e a falta de homens tornam-na impossível; as buscas a sanzalas e colheitas deixam refugiados pelo caminho.'));
    }
    if (opId === 'op_aldeamentos' && scored.grade !== 'falha') {
      warnings.push(gradeAwareWarning('Aldeamentos no Norte: a concentração forçada protege as povoações mas afasta as populações — o apoio popular cai com a coerção, a fome e o abandono.'));
    }
    if (opId === 'op_guine_patrulhas' && scored.grade !== 'falha') {
      warnings.push(gradeAwareWarning('Patrulhas da Guiné: as lanchas e os fuzileiros seguram os rios e as bolanhas, mas as marés, a fronteira aberta e as buscas a canoas e arrozais deixam o PAIGC passar e a população desconfiada.'));
    }
    if (opId === 'op_africanizacao' && scored.grade !== 'falha') {
      warnings.push(gradeAwareWarning('Recrutamento local em Angola: o Exército fica mais africano e alivia a metrópole, mas o soldo desigual, a coerção no recrutamento e a violência das Flechas pesam no apoio das populações.'));
    }
    if (opId === 'op_tete' && scored.grade !== 'falha') {
      warnings.push(gradeAwareWarning('Sector F: Tete e o corredor do Zambeze ficam guarnecidos antes da ofensiva da FRELIMO, mas a frente abre a 8 de Março de 1968 e Cahora Bassa só começa em 1969; o reordenamento das populações do Zambeze vai pesar no apoio.'));
      if (plan.funding === 'estrangeiro' && (scored.grade === 'historico' || scored.grade === 'parcial')) {
        warnings.push('Sector F: o financiamento estrangeiro ligado a Cahora Bassa (Zamco e África do Sul) alivia o Tesouro, mas amarra Portugal ao apartheid e alimenta a campanha internacional contra a barragem.');
      }
    }
  }
  return { state: { ...s, theatreQueue: [...s.theatreQueue, ...cues] }, notes, press, warnings };
}

interface LegacyRequestApplication {
  state: GameState;
  committedItems: { title: string; answer: string; cost: number }[];
}

function applyLegacyRequestAnswers(state: GameState, orders: Orders): LegacyRequestApplication {
  let working = state;
  const committedItems: LegacyRequestApplication['committedItems'] = [];
  for (const req of requestsForTurn(state.turn)) {
    const ans = orders.answers[req.id];
    const opt = req.options.find((o) => o.id === ans);
    if (!opt) continue;
    working = applyEffect(working, opt.effects);
    working = applyEffect(working, { flags: { [`ans_${req.id}`]: opt.id } });
    committedItems.push({ title: req.title, answer: opt.label, cost: opt.cost });
  }
  return { state: working, committedItems };
}

export function forecastOperationContext(state: GameState, orders: Orders, opId: string) {
  const profile = theatreProfileFor(opId);
  const op = OPERATIONS.find((candidate) => candidate.id === opId);
  if (!profile || !op) return null;
  const requestApplication = applyLegacyRequestAnswers(state, orders);
  const opIndex = orders.operacoes.indexOf(opId);
  const priorOrders: Orders = {
    ...orders,
    operacoes: orders.operacoes.slice(0, Math.max(0, opIndex)),
  };
  const prior = resolveTheatreTurn(requestApplication.state, priorOrders).state;
  const plan = orders.opPlans?.[opId] ?? profile.historicalPlan;
  const ctx = opContextFromState(
    { turn: prior.turn, theatres: prior.theatres, meters: prior.meters, flags: prior.flags },
    orders,
    profile.theatre,
  );
  return {
    profile,
    op,
    plan,
    scored: scoreOperation(profile, plan, ctx),
    risk: exposureRiskFor(profile, plan),
  };
}

/**
 * Effort for the simplified Guinea/Mozambique drift. Keep the legacy scale:
 * 35k own troops are one garrison unit and ten operation bonus points are one
 * unit. The linear coefficients keep the drift conservative and monotonic.
 */
function theatreEffort(tropas: number, ops: OperationDef[]): number {
  const garrison = Math.max(0, tropas) / 35;
  const operationBonus = ops.reduce((sum, op) => sum + op.effortBonus, 0) / 10;
  return garrison + operationBonus;
}

export function resolveTurn(state: GameState, orders: Orders): { state: GameState; report: TurnReport } {
  const errors = validateOrders(state, orders);
  if (errors.length > 0) throw new Error(errors.join(' '));
  if (state.turn >= PREC_START_TURN) return resolvePrecTurn(state, orders);

  const activeTaxPolicy = taxPolicyFor(state);
  const before = snapshot(state);
  const rand = mulberry32(hashSeed(state.rngSeed, state.turn, orders.contingente, canonicalRecord(orders.doutrina), canonicalRecord(orders.ramos), orders.operacoes.join(','), canonicalRecord(orders.answers)));
  const r1 = 0.85 + rand() * 0.3;
  const r2 = 0.85 + rand() * 0.3;
  const r3 = 0.85 + rand() * 0.3;

  const requestApplication = applyLegacyRequestAnswers(state, orders);
  let working = requestApplication.state;
  const committedItems = requestApplication.committedItems;
  const committed = requestCommitment(orders);
  const theatre = resolveTheatreTurn(working, orders);
  working = theatre.state;

  const flags: Record<string, number | string | boolean> = { ...working.flags };
  const meters: Record<MeterKey, number> = { ...working.meters };

  const ang = { ...working.theatres.angola };
  ang.tropas = ang.tropas + orders.contingente;
  const equipamento = clamp(ang.equipamento - 0.6, 0, 100);

  const ops: OperationDef[] = orders.operacoes
    .map((id) => OPERATIONS.find((o) => o.id === id))
    .filter((o): o is OperationDef => Boolean(o));
  const angolaOps = ops.filter((o) => (o.theatre ?? 'angola') === 'angola');
  const guineOps = ops.filter((o) => o.theatre === 'guine');
  const mozOps = ops.filter((o) => o.theatre === 'mocambique');
  for (const op of ops) {
    if (op.flag && !theatreProfileFor(op.id)) flags[op.flag] = true;
  }

  const startDeficit = deficitQuarters(working);
  const war = resolveAngolaWar({
    tropas: ang.tropas,
    comando: ang.comando,
    equipamento,
    controlo: ang.controlo,
    guerrilha: ang.guerrilha,
    apoio: ang.apoio,
    ramos: orders.ramos,
    doutrina: orders.doutrina,
    ops: angolaOps,
    turn: state.turn,
    flags,
    r1,
    r2,
    r3,
    arrears: startDeficit,
  });

  ang.controlo = clamp(war.controlo, 8, 98);
  ang.guerrilha = war.guerrilha;
  ang.apoio = clamp(war.apoio, 4, 100);
  ang.equipamento = equipamento;

  meters.opiniao += -war.militaresMortos * 0.005 - war.civisMortos * 0.00025 + 1.2;
  meters.autoridade += 0.2;
  meters.exercito += 0.8 - war.militaresMortos * 0.0045 + (equipamento > 55 ? 0.3 : 0) - (ang.tropas > 32 ? 0.4 : 0);
  meters.economia += 0.4;
  meters.internacional +=
    -0.9 + (flags.alfabetizacao ? 0.3 : 0) + (flags.autonomiaAceite ? 0.3 : 0) - (war.civisMortos > 2400 ? 0.8 : 0);
  meters.ordem += 0.2 - (ops.length > 0 ? 0.2 : 0);
  if (flags.africanizacao === true) meters.exercito += 0.15;
  meters.autoridade += war.controloDelta * 0.25;
  meters.opiniao += war.guerrilhaDelta < 0 ? 0.3 : -0.2;
  if (state.turn >= 6) meters.internacional -= 0.2;

  // Guinea theatre: PAIGC insurgency from Conakry bases; only Guinea's own
  // troops and operations contribute to its effort.
  const pendingWarnings: string[] = [];
  const gu = { ...working.theatres.guine };
  const guineActive = state.turn >= 6;
  if (guineActive) {
    const effort = theatreEffort(gu.tropas, guineOps);
    gu.guerrilha = clamp(
      gu.guerrilha + 1.8 - effort * 0.5 + (100 - gu.controlo) * 0.012,
      4,
      100,
    );
    gu.controlo = clamp(gu.controlo + effort * 0.25 - (gu.guerrilha > 24 ? 0.9 : 0.4), 8, 98);
    gu.apoio = clamp(gu.apoio - 0.4, 4, 100);
  }

  // Mozambique theatre: FRELIMO opens the third front in September 1964.
  // Resolve its drift from Mozambique's own state and operations as well.
  const mo = { ...working.theatres.mocambique };
  const mozActive = state.turn >= 11;
  if (mozActive) {
    const effort = theatreEffort(mo.tropas, mozOps);
    mo.guerrilha = clamp(
      mo.guerrilha + 1.9 - effort * 0.5 + (100 - mo.controlo) * 0.012,
      4,
      100,
    );
    mo.controlo = clamp(
      mo.controlo - (mo.guerrilha > 22 ? 0.9 : 0.4) + effort * 0.25,
      8,
      98,
    );
    mo.apoio = clamp(mo.apoio - 0.5, 4, 100);
  }

  const reservasAfter = reservesAfterOrders(state, orders, working.reservas, ang.tropas);
  const secretFundsAfter = clamp((working.secretFunds ?? 180) + 35 - operationSecretCosts(orders), 0, 400);
  const warnings: string[] = [...pendingWarnings];
  const prevDeficitRun = deficitQuarters(working);
  const deficitRun = reservasAfter < 0 ? prevDeficitRun + 1 : 0;
  flags.deficitQuarters = deficitRun;
  const wasCrisis = flags.criseTesouro === true;
  if ((deficitRun >= 3 && reservasAfter < -1500) || reservasAfter < -4000) {
    flags.criseTesouro = true;
    flags.criseFinanceiraHist = true;
  }
  if (reservasAfter >= -1000 && deficitRun < 3) delete flags.criseTesouro;
  if (reservasAfter < 0) {
    const over = Math.min(8, 3.5 + Math.abs(reservasAfter) / 3500 + Math.min(1, deficitRun * 0.2));
    meters.economia -= over;
    meters.autoridade -= over * 0.3;
    warnings.push(
      `As reservas do Tesouro ficaram negativas (${Math.round(reservasAfter)} milhares de contos, ${deficitRun}.º trimestre consecutivo): crédito caro, cortes e perda de autoridade (Economia −${over.toFixed(1)}, Autoridade −${(over * 0.3).toFixed(1)}).`,
    );
  }
  if (flags.criseTesouro === true && !wasCrisis) {
    warnings.push(
      'O Tesouro entrou em crise: salários em atraso, obras paradas e credores à porta. O Governo perde margem política e os quartéis começam a murmurar.',
    );
  }
  if (war.civisMortos > 2400) {
    warnings.push('Os relatórios de baixas civis são pesados: a imagem externa de Portugal ressente-se (Internacional −0,8).');
  }
  if (orders.doutrina.psicossocial >= 35 && ang.tropas < 14) {
    warnings.push('Com tanto peso na Acção Psicológica e poucas tropas, a guerrilha quase não é travada no terreno.');
  }
  if (mixFit(orders.ramos, orders.doutrina) < 0.75) {
    warnings.push('A doutrina escolhida não corresponde às forças que a executam: parte do esforço perde-se.');
  }
  if (flags.purgas1961 && state.turn <= 2) warnings.push('O Exército continua a ressentir-se das purgas de abril.');
  if (guineActive && gu.controlo < 70) {
    warnings.push('Na Guiné, o controlo do território continua a recuar: as bases do PAIGC em Conacri alimentam as infiltrações (controlo ' + Math.round(gu.controlo) + '%).');
  }
  if (mozActive && mo.controlo < 74) {
    warnings.push('Em Moçambique, o controlo do Norte recua: a FRELIMO entra pelo Rovuma e pelo Niassa e a população do planalto dos Macondes afasta-se (controlo ' + Math.round(mo.controlo) + '%).');
  }
  const priv = privateStats(working);
  if (priv.saude >= 70) {
    meters.autoridade += 0.3;
  } else if (priv.saude < 35) {
    meters.autoridade -= 0.5;
    warnings.push('O esgotamento do Presidente do Conselho começa a notar-se: os despachos arrastam-se e a autoridade ressente-se (Autoridade −0,5).');
  }

  for (const [key, value] of Object.entries(fiscalMeterEffects(activeTaxPolicy))) {
    meters[key as MeterKey] += value;
  }
  for (const k of METER_KEYS) meters[k] = clamp(meters[k], 0, 100);

  const casualties = {
    militares: working.casualties.militares + war.militaresMortos,
    civis: working.casualties.civis + war.civisMortos,
    guerrilha: working.casualties.guerrilha + war.guerrilhaMortos,
  };
  const sentimentDrift = driftEra1961Sentiments({ ...working, meters, flags });
  for (const [id, value] of Object.entries(fiscalSentimentEffects(activeTaxPolicy))) {
    sentimentDrift[id] = (sentimentDrift[id] ?? 0) + value;
  }
  const sentiments = clampSentiments(working.sentiments, sentimentDrift);

  const nextState: GameState = {
    ...working,
    phase: 'report',
    meters,
    reservas: reservasAfter,
    secretFunds: secretFundsAfter,
    theatres: { ...working.theatres, angola: ang, guine: gu, mocambique: mo },
    flags,
    sentiments,
    casualties,
    lastOrders: orders,
    requests: { ...working.requests, ...orders.answers },
    taxPolicy: nextTaxPolicyFor(state, orders),
  };

  const report = buildReport(nextState, before, orders, ops, war, warnings, committedItems, committed);
  report.narrative.push(...theatre.notes);
  report.press.push(...theatre.press);
  report.warnings.push(...theatre.warnings);
  const moves = sentimentMoves(ERA1961_SENTIMENTS, state.sentiments, sentiments, 0.5);
  if (moves.length > 0) {
    const summary = moves.slice(0, 3).map((m) => `${m.name} ${fmtSigned(m.delta, 1)}`).join(' · ');
    report.narrative.push(`Sentimentos históricos: ${summary}.`);
  }
  return { state: { ...nextState, reports: [...state.reports, report] }, report };
}

function clampPct(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v * 10) / 10));
}

/** Carry the 1961–74 currents into the PREC's own six currents when Livro VI opens. */
export function convertToPrec(state: GameState): GameState {
  const old = state.sentiments;
  const arrival = typeof state.flags.precChegada === 'string' ? state.flags.precChegada : 'abril';
  const w = warCollapseScore(state);
  const d = debtSeverity(state);
  const collapsed = isMilitaryCollapsed(state);
  const bankrupt = isBankrupt(state);
  const healthy = state.reservas >= 1500 && !bankrupt;
  const ci = counterInsurgencyCredit(state);
  const coercion = coercionRecord(state);
  const reformReq = reformRequestScore(state);
  const base = {
    monarquicos: 18 + ((old.monarquicos ?? 26) - 26) * 0.7,
    catolicos: 55 + ((old.catolicos ?? 52) - 52) * 0.7,
    republicanos:
      46 + ((old.republicanos ?? 30) - 30) * 0.6 + (arrival === 'democracia' ? 6 : arrival === 'acordo' ? 3 : 0),
    comunistas: 44 + ((old.socialistas ?? 24) - 24) * 0.6,
    conservadores:
      38 +
      Math.max(0, (old.nacionalistas ?? 58) - 58) * 0.5 +
      Math.max(0, (old.africanistas ?? 48) - 48) * 0.3,
    retornados: 42 + Math.max(0, (old.africanistas ?? 48) - 48) * 0.5,
  };
  const sentiments: Record<string, number> = {
    monarquicos: clampPct(base.monarquicos + 6 * w + 4 * d),
    catolicos: clampPct(base.catolicos + (ci >= 2 ? 2 : 0) - 2 * coercion),
    republicanos: clampPct(
      base.republicanos +
        2 * Math.min(4, reformReq) +
        2 * ci -
        26 * w -
        16 * d +
        (healthy ? 4 : 0) -
        (collapsed ? 8 : 0) -
        2 * coercion,
    ),
    comunistas: clampPct(base.comunistas + 10 * w + 8 * d + (collapsed ? 4 : 0) + 2 * coercion),
    conservadores: clampPct(
      base.conservadores + 14 * w + 12 * d + (collapsed ? 6 : 0) + 3 * coercion + (bankrupt ? 4 : 0),
    ),
    retornados: clampPct(base.retornados + 6 * w + 4 * d),
  };
  const legacyFlags: Record<string, number | string | boolean> = {
    ...state.flags,
    precAtivo: true,
    precLegadoGuerra: Math.round(w * 100),
    precLegadoDivida: Math.round(d * 100),
    precLegitimidade: legacyLegitimacy(state),
  };
  if (collapsed) legacyFlags.precGuerraPerdida = true;
  if (bankrupt || state.flags.criseTesouro === true) legacyFlags.precCriseFinanceira = true;
  if (healthy) legacyFlags.precTesouroSaudavel = true;
  return {
    ...state,
    flags: legacyFlags,
    sentiments,
    theatres: {
      angola: { ...state.theatres.angola, active: false },
      guine: { ...state.theatres.guine, active: false },
      mocambique: { ...state.theatres.mocambique, active: false },
    },
  };
}

/** Livro VI (PREC): political resolution — requests, currents, meters; no war model. */
function resolvePrecTurn(state: GameState, orders: Orders): { state: GameState; report: TurnReport } {
  // Keep this guard here as well as in validateOrders: no caller can silently rewrite a scene.
  const errors = validateOrders(state, orders);
  if (errors.length > 0) throw new Error(errors.join(' '));
  const before = snapshot(state);
  let working: GameState = state;
  const turnRequests = requestsForTurn(state.turn);
  const committedItems: { title: string; answer: string; cost: number }[] = [];
  for (const req of turnRequests) {
    const ans = orders.answers[req.id];
    const opt = req.options.find((o) => o.id === ans);
    if (!opt) continue;
    working = applyEffect(working, opt.effects);
    working = applyEffect(working, { flags: { [`ans_${req.id}`]: opt.id } });
    committedItems.push({ title: req.title, answer: opt.label, cost: opt.cost });
  }
  if (state.turn === LAST_TURN) {
    working = { ...working, flags: { ...working.flags } };
    normalizePrecFinalFlags(working.flags);
  }
  const committed = requestCommitment(orders);
  const meters: Record<MeterKey, number> = { ...working.meters };
  const s = working.sentiments;
  const comunistas = s.comunistas ?? 44;
  const conservadores = s.conservadores ?? 38;
  const republicanos = s.republicanos ?? 46;
  if (comunistas >= 58 && conservadores >= 52) {
    meters.ordem -= 1.2;
    meters.autoridade -= 0.6;
  }
  if (republicanos >= 58) {
    meters.autoridade += 0.4;
    meters.internacional += 0.3;
  }
  if (meters.economia < 35) meters.opiniao -= 0.5;
  meters.economia += 0.2;
  meters.internacional += 0.2;
  meters.opiniao += 0.1;
  meters.ordem += 0.1;
  for (const k of METER_KEYS) meters[k] = clamp(meters[k], 0, 100);
  const sentiments = clampSentiments(working.sentiments, driftEra1974Sentiments({ ...working, meters }));
  const reservasAfter = working.reservas - committed;
  const nextState: GameState = {
    ...working,
    phase: 'report',
    meters,
    reservas: reservasAfter,
    sentiments,
    lastOrders: orders,
    requests: { ...working.requests, ...orders.answers },
  };
  if (state.turn === LAST_TURN) {
    const ending = computePrecEndingId(nextState);
    // Explicit mixed settlements already describe both answers; locked/fallback paths keep the old labels.
    const preserveMixedAnswers = Object.keys(precFinalNarrativeOverrides(nextState, ending)).length > 0;
    const labelFor = (reqId: string, optId: string): string | undefined => {
      const req = turnRequests.find((r) => r.id === reqId);
      return req?.options.find((o) => o.id === optId)?.label;
    };
    const setItemText = (reqId: string, text: string | undefined): void => {
      if (!text) return;
      const req = turnRequests.find((r) => r.id === reqId);
      const item = req ? committedItems.find((x) => x.title === req.title) : undefined;
      if (item) item.answer = text;
    };
    if (!preserveMixedAnswers) {
      if (ending === 'democracia1976') {
        setItemText('req_prec_constituicao', labelFor('req_prec_constituicao', 'compromisso'));
        setItemText('req_prec_presidencia', labelFor('req_prec_presidencia', 'eleicoes'));
      } else if (ending === 'guerra-civil') {
        setItemText('req_prec_constituicao', 'Constituinte suspensa pela crise institucional');
        setItemText('req_prec_presidencia', 'Eleições adiadas; o País divide-se');
      } else if (ending === 'republica-popular') {
        setItemText('req_prec_constituicao', labelFor('req_prec_constituicao', 'revolucionaria'));
        setItemText('req_prec_presidencia', 'Eleições subordinadas ao poder popular ou adiadas');
      } else if (ending === 'ordem-conservadora') {
        setItemText('req_prec_constituicao', labelFor('req_prec_constituicao', 'revisao'));
        setItemText('req_prec_presidencia', 'Eleições adiadas ou limitadas; Governo forte');
      } else {
        setItemText('req_prec_constituicao', 'Constituição outorgada ou aprovada sob tutela');
        setItemText(
          'req_prec_presidencia',
          nextState.flags.precTutelaMilitar === true
            ? labelFor('req_prec_presidencia', 'tutela')
            : labelFor('req_prec_presidencia', 'presidente'),
        );
      }
    }
  }
  const info = TURN_INFO[state.turn];
  const narrative = precReportNarrative(nextState, committedItems);
  const moves = sentimentMoves(ERA1974_SENTIMENTS, state.sentiments, sentiments, 0.5);
  if (moves.length > 0) {
    const summary = moves
      .slice(0, 3)
      .map((m) => `${m.name} ${fmtSigned(m.delta, 1)}`)
      .join(' · ');
    narrative.push(`Sentimentos históricos: ${summary}.`);
  }
  const warnings = precReportWarnings(nextState);
  const report: TurnReport = {
    turn: state.turn,
    periodLabel: info.period,
    title: `${info.chapter} — Relatório do período`,
    narrative,
    war: {
      militaresMortos: 0,
      civisMortos: 0,
      guerrilhaMortos: 0,
      controloDelta: 0,
      guerrilhaDelta: 0,
      apoioDelta: 0,
      tropas: state.theatres.angola.tropas,
    },
    before,
    after: snapshot(nextState),
    press: precReportPress(nextState),
    warnings,
  };
  return { state: { ...nextState, reports: [...state.reports, report] }, report };
}

interface WarInput {
  tropas: number;
  comando: number;
  equipamento: number;
  controlo: number;
  guerrilha: number;
  apoio: number;
  ramos: Record<BranchId, number>;
  doutrina: Record<DoctrineAxis, number>;
  ops: OperationDef[];
  turn: number;
  flags: Record<string, number | string | boolean>;
  r1: number;
  r2: number;
  r3: number;
  arrears?: number;
}

interface WarOutput {
  controlo: number;
  guerrilha: number;
  apoio: number;
  controloDelta: number;
  guerrilhaDelta: number;
  apoioDelta: number;
  militaresMortos: number;
  civisMortos: number;
  guerrilhaMortos: number;
  effort: number;
  fit: number;
}

export function resolveAngolaWar(inp: WarInput): WarOutput {
  const movel = inp.doutrina.mobilidade / 100;
  const ocup = inp.doutrina.ocupacao / 100;
  const psico = inp.doutrina.psicossocial / 100;
  const fit = mixFit(inp.ramos, inp.doutrina);
  const fitFactor = 0.6 + 0.4 * fit;

  const mil = movel * 1.25 + ocup * 0.95 + psico * 0.75;
  const control = movel * 0.9 + ocup * 1.2 + psico * 0.85;
  const apoioDoc = movel * -0.4 + ocup * 0.3 + psico * 1.2;
  const civ = movel * 1.25 + ocup * 1.42 + psico * 0.82;
  const govCas = movel * 1.1 + ocup * 0.9 + psico * 0.85;
  const eqW = movel * 1.3 + ocup * 1.0 + psico * 0.8;

  const effortBase =
    Math.pow(Math.max(inp.tropas, 1), 0.85) *
    1.35 *
    (0.72 + inp.comando / 230) *
    (0.78 + (inp.equipamento / 260) * eqW) *
    mil *
    (0.85 + inp.apoio / 300) *
    fitFactor;
  const opsBonusRaw = inp.ops.reduce((s, o) => s + o.effortBonus, 0);
  const opsFactor = inp.ramos.fuzileiros >= 40 ? 1.15 : 1;
  const opsBonus = opsBonusRaw * (0.75 + 0.5 * fit) * opsFactor;
  const arrears = Math.max(0, Math.min(4, inp.arrears ?? 0));
  const effort = (effortBase + opsBonus) * (1 - 0.06 * arrears);

  const exter = [0, 0.25, 0.6, 0.8, 1.2, 1.5, 1.5, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8, 1.85, 1.9][Math.min(Math.max(inp.turn, 0), 14)] ?? 1.9;

  const growth =
    (1.8 + (100 - inp.controlo) * 0.024 + (100 - inp.apoio) * 0.018 + (inp.guerrilha < 55 ? 0.9 : 0)) *
    (1 + exter * 0.40);
  const attrition = effort * 0.2;
  const gDelta = clamp(growth - attrition, -10, 10);
  const guerrilha = clamp(inp.guerrilha + gDelta, 4, 100);

  const cDelta = clamp(
    effort * 0.14 * control * (0.5 + (0.5 * (100 - inp.controlo)) / 100) -
      guerrilha * 0.055 -
      (100 - inp.apoio) * 0.023 +
      0.06 +
      (inp.ops.length > 0 ? 0.3 : 0),
    -7,
    7,
  );
  const controlo = clamp(inp.controlo + cDelta, 8, 98);

  const opCiv = inp.ops.reduce((s, o) => s + o.extraCivDead, 0);
  const aDeltaRaw =
    apoioDoc +
    (inp.doutrina.psicossocial >= 30 ? 0.3 : 0) -
    guerrilha * 0.022 -
    (opCiv > 300 ? 1.0 : 0) -
    (movel > 0.55 && inp.tropas > 25 ? 0.3 : 0);
  const aDelta = clamp(aDeltaRaw, -8, 8);
  const apoio = clamp(inp.apoio + aDelta, 4, 100);

  const opGov = inp.ops.reduce((s, o) => s + o.extraGovDead, 0);
  const opGuer = inp.ops.reduce((s, o) => s + o.extraGuerDead, 0);
  const militaresMortos = Math.round((40 + guerrilha * 1.4 + opGov) * govCas * (0.8 + (100 - inp.equipamento) / 250) * inp.r1);
  const civisMortos = Math.round((300 + guerrilha * 38 * civ + opCiv + (ocup > 0.5 ? 150 : 0)) * inp.r2);
  const guerrilhaMortos = Math.round((effort * 3.2 + 30 + opGuer) * inp.r3);

  return {
    controlo,
    guerrilha,
    apoio,
    controloDelta: controlo - inp.controlo,
    guerrilhaDelta: guerrilha - inp.guerrilha,
    apoioDelta: apoio - inp.apoio,
    militaresMortos,
    civisMortos,
    guerrilhaMortos,
    effort,
    fit,
  };
}

function fmtSigned(n: number, digits = 1): string {
  const v = Math.round(n * 10 ** digits) / 10 ** digits;
  return `${v >= 0 ? '+' : '−'}${Math.abs(v).toLocaleString('pt-PT', { maximumFractionDigits: digits })}`;
}

function buildReport(
  state: GameState,
  before: Snapshot,
  orders: Orders,
  ops: OperationDef[],
  war: WarOutput,
  warnings: string[],
  committedItems: { title: string; answer: string; cost: number }[],
  committed: number,
): TurnReport {
  const info = TURN_INFO[state.turn];
  const ang = state.theatres.angola;
  const narrative: string[] = [];
  const topBranch = [...BRANCH_KEYS].sort((a, b) => orders.ramos[b] - orders.ramos[a])[0];
  const topAxis = [...DOCTRINE_AXES].sort((a, b) => orders.doutrina[b] - orders.doutrina[a])[0];
  const branchNames: Record<BranchId, string> = { exercito: 'Exército', forcaAerea: 'Força Aérea', fuzileiros: 'Fuzileiros e Comandos' };
  const axisNames: Record<DoctrineAxis, string> = { mobilidade: 'mobilidade', ocupacao: 'ocupação', psicossocial: 'acção psicológica' };
  narrative.push(
    `Em Angola, o Exército passa a ${ang.tropas} mil homens, com ${orders.ramos[topBranch]}% do esforço entregue ao ${branchNames[topBranch]} e ${orders.doutrina[topAxis]}% da doutrina virada para ${axisNames[topAxis]}. ${
      ops.length ? `São lançadas: ${ops.map((o) => o.name).join('; ')}.` : 'Não se autoriza nenhuma operação de grande envergadura neste trimestre.'
    }`,
  );
  if (ops.length > 0) {
    narrative.push(
      war.fit >= 1.05
        ? 'As forças empregadas correspondem à doutrina escolhida: as operações correm com a rapidez e a coordenação que o Estado-Maior esperava.'
        : war.fit >= 0.8
          ? 'As operações cumprem-se, ainda que com atritos entre o que se pede às forças e aquilo para que estão preparadas.'
          : 'A doutrina escolhida não é a destas forças: as operações atrasam-se, gastam-se meios a dobrar e os comandantes queixam-se por escrito.',
    );
  }

  const pieces: string[] = [];
  const totalControlDelta = ang.controlo - before.angola.controlo;
  if (totalControlDelta > 1.5) pieces.push('o controlo do território avança de forma sensível');
  else if (totalControlDelta < -1.5) pieces.push('o controlo do território recua');
  else pieces.push('o controlo do território quase não se altera');
  if (war.guerrilhaDelta < -1.5) pieces.push('a capacidade da guerrilha diminui');
  else if (war.guerrilhaDelta > 1.5) pieces.push('a guerrilha continua a crescer e a refazer-se');
  else pieces.push('a guerrilha mantém-se');
  if (war.apoioDelta > 0.8) pieces.push('as populações dão sinais de maior colaboração');
  else if (war.apoioDelta < -0.8) pieces.push('as populações afastam-se da administração');
  else pieces.push('as populações continuam divididas entre o medo e o cálculo');
  narrative.push(`No terreno, ${pieces.join('; ')}.`);

  if (committedItems.length > 0) {
    const parts = committedItems.map((it) => `${it.title} — «${it.answer.toLowerCase()}»${it.cost > 0 ? ` (${it.cost} milhares de contos)` : ''}`);
    narrative.push(`Pedidos do trimestre: ${parts.join('; ')}. Total comprometido: ${committed} milhares de contos. As respostas aos pedidos darão fruto — ou cobrar-se-ão — nos próximos meses.`);
  }

  if (war.civisMortos > 2000) {
    narrative.push(
      `Os relatórios falam de ${war.civisMortos.toLocaleString('pt-PT')} mortos civis no trimestre. As missões e as administrações locais registam o número em letra pequena; os jornais não registam nada.`,
    );
  } else if (war.civisMortos > 800) {
    narrative.push(`As baixas civis somam cerca de ${war.civisMortos.toLocaleString('pt-PT')} no trimestre — sobretudo nas zonas onde a guerrilha e o Exército se cruzam.`);
  }

  if (state.turn === 0) narrative.push('O ano começou com o Santa Maria e com o Cassange; em março, o Norte de Angola pegou fogo. A partir de agora já ninguém em Lisboa fala de "incidentes". Fala-se de guerra.');
  if (state.turn === 1) narrative.push('A Resolução 163 do Conselho de Segurança fica na memória diplomática de todos. Portugal aprendeu que, a partir de agora, cada trimestre terá uma conta em Nova Iorque.');
  if (state.turn === 2) narrative.push('Goa caiu em 36 horas. O ano fecha com o Império mais pequeno e com o Governo a jurar que não é o fim.');
  if (state.turn === 3) narrative.push('Primavera de 1962: os estudantes descobriram a rua, os colonos descobriram o medo das reformas, e o Governo descobriu que já não bastava mandar tropas para Angola.');
  if (state.turn === 4) narrative.push('As universidades em Angola e em Moçambique são talvez a única boa notícia do ano. Em Angola, a FNLA e o MPLA já não são só grupos armados: têm projectos de Estado.');
  if (state.turn === 5) narrative.push('O ano de 1962 chega ao fim com o Governo a olhar para os dois lados do Ultramar: para as províncias, onde a guerra cresce; para Lisboa, onde as reformas dividem mais do que unem.');
  if (state.turn === 6) narrative.push('A guerra abriu uma segunda frente: a Guiné. Com pouco mais de cinco mil homens numa província plana e atravessada por rios, Lisboa descobre que não há mapa onde a guerra caiba inteira.');
  if (state.turn === 7) narrative.push('Em Adis Abeba nasceu a OUA e, em Nova Iorque, a Resolução 180 pôs a diplomacia portuguesa entre a firmeza e a consulta. A declaração de 12 de Agosto fica na memória de todos — e a frase sobre o «acto solene e público» também.');
  if (state.turn === 8) narrative.push('Onze de Dezembro: a Resolução 183 pede uma amnistia e marca o fim do ano. A Guiné pegou fogo, a OUA existe, e a guerra já não é só Angola.');
  if (state.turn === 9) narrative.push('No sul da Guiné, a Operação Tridente levou mais de mil homens às ilhas de Como: setenta e um dias de ofensiva convencional — e a antiga lição de que a guerrilha regressa quando a força se retira.');
  if (state.turn === 10) narrative.push('Em Bissau, o Brigadeiro Arnaldo Schulz reuniu numa só mão o governo e o comando militar da Guiné. Em Cassacá, o PAIGC elegeu Amílcar Cabral secretário-geral e deu ao partido o comando da luta armada.');
  if (state.turn === 11) narrative.push('A 25 de Setembro, a FRELIMO abriu a terceira frente em Moçambique, com ataques a Cóbue e a Chai. A independência da Zâmbia, um mês depois, deixou Tete e o Niassa expostos.');
  if (state.turn === 12) narrative.push('A 13 de Fevereiro, Humberto Delgado foi morto perto de Olivença, com a sua secretária Arajaryr Campos. A 18, Salazar disse que os portugueses combatem «orgulhosamente sós»; em Março, o Ultramar passou para Joaquim da Silva Cunha.');
  if (state.turn === 13) narrative.push('Entre Julho e Setembro, a Operação Águia varreu o planalto dos Macondes. A FRELIMO evitou a batalha e manteve a população; em Julho, Américo Tomás fora reeleito pelo Colégio Eleitoral.');
  if (state.turn === 14) narrative.push('A 11 de Novembro, a Rodésia declarou unilateralmente a independência; Lisboa recusou aderir às sanções e ficou mais perto de Salisbury e mais longe de Londres. A 23 de Novembro, a Resolução 218 do Conselho de Segurança voltou a condenar Portugal.');
  if (state.turn === 15) narrative.push('Em Março, em Tchocué do Muangai, no Moxico, Jonas Savimbi e dissidentes fundam a UNITA. O Leste de Angola ganha um terceiro movimento e o Exército, uma frente a mais.');
  if (state.turn === 16) narrative.push('A guerra entra no sexto ano. Começa a africanização do Exército em Angola e, em 1966, nasce o Imposto sobre as Transações para financiar o esforço militar no Ultramar.');
  if (state.turn === 17) narrative.push('A 14 de Outubro, o Conselho de Segurança aprova a Resolução 226 sobre os territórios portugueses. Em Lisboa, o Governo responde com a mesma linha: a ONU não tem competência.');
  if (state.turn === 18) narrative.push('O País cresce a 6,9% ao ano e emigra: perto de um milhão de portugueses parte na década, muitos sem passaporte, para fugir à conscrição e à pobreza.');
  if (state.turn === 19) narrative.push('A Igreja divide-se: missionários e bispos denunciam a guerra e a PIDE vigia; em Lisboa, o Governo continua a contar com a hierarquia para justificar o Ultramar.');
  if (state.turn === 20) narrative.push('Em Outubro, um despacho conjunto do Ultramar e da Defesa propõe a criação do Sector F, em Tete. A 25 e 26 de Novembro, cheias catastróficas arrasam a região de Lisboa: centenas de mortos, milhares de casas destruídas, estudantes nas brigadas de socorro.');
  if (state.turn === 21) narrative.push('1968 começa com três frentes acesas e uma economia que cresce enquanto o País emigra. Em Lisboa, ninguém fala em sucessão — todos pensam nela.');
  if (state.turn === 22) narrative.push('A 2 de Maio, Spínola é nomeado Governador-Geral e Comandante-Chefe da Guiné; toma posse em Lisboa a 20 e chega a Bissau a 24. Em Julho, a FRELIMO reúne o II Congresso em Matchedje. A 3 de Agosto, Salazar cai de uma cadeira no Forte de Santo António, no Estoril.');
  if (state.turn === 23) narrative.push('A 16 de Setembro, Salazar sofre um AVC. A 26, Américo Tomás exonera-o e nomeia o sucessor; a 27, o novo Presidente do Conselho toma posse. A cadeira vazia é preenchida — e o País continua a fingir que ele ainda governa.');
  if (state.turn === 24) narrative.push('1969 abre com a Primavera Marcelista: eleições em Outubro, listas da União Nacional e uma Ala Liberal que promete liberdades. A guerra continua nas três frentes.');
  if (state.turn === 25) narrative.push('1970: Nó Górdio no planalto dos Macondes e Mar Verde em Conacri. A 27 de Julho morre Salazar em São Bento, sem nunca ter sabido que fora substituído; o País despede-se dele em Vimieiro.');
  if (state.turn === 26) narrative.push('1971: a Lei n.º 3/71 escreve «autonomia progressiva» na Constituição e rejeita todas as propostas liberais. Em Julho, doze deputados da Ala Liberal abandonam a Assembleia; no Verão, a polícia quebra uma manifestação sindical.');
  if (state.turn === 27) narrative.push('1972: em Cap Skiring, Senghor apresenta a Spínola um plano em três fases para a Guiné; Caetano recusa. A ONU reconhece o PAIGC como representante legítimo; em Dezembro, a vigília da Capela do Rato é desmantelada e em Tete uma represália fica em segredo.');
  if (state.turn === 28) narrative.push('1973: Cabral é assassinado em Conacri, a Guiné-Bissau declara a independência, a imprensa britânica publica Wiriyamu e o decreto 353/73 sobre a carreira dos capitães acende o Movimento dos Capitães. Em Outubro, o choque do petróleo abala a economia.');
  if (state.turn === 29) narrative.push('1974: «Portugal e o Futuro» e o 25 de Abril põem fim ao Estado Novo. A junta do MFA abre caminho à descolonização: Lei 7/74, acordo de Argel com o PAIGC e acordo de Lusaka com a FRELIMO.');

  const press: { paper: string; line: string }[] = [];
  press.push({
    paper: 'Diário da Nação',
    line: totalControlDelta >= 0 ? 'ESFORÇO DE GUERRA: "A ordem avança em Angola"' : 'GOVERNO REAFIRMA DETERMINAÇÃO: "Portugal não recua em Angola"',
  });
  press.push({
    paper: 'A Hora',
    line:
      state.meters.opiniao < 45
        ? 'Censura corta 3 das 5 páginas. "Não sabemos o que se passa em Angola", dizem as mães à porta dos quartéis.'
        : 'Carta de um leitor: "Quem paga esta guerra somos nós — e os que não voltam."',
  });
  press.push({
    paper: 'A Tribuna (circular clandestina)',
    line:
      state.flags.alfabetizacao || state.flags.autonomiaAceite
        ? '«Há reformas que a rua aplaude e o Governo não explica. Amanhã saberemos se são manobra ou promessa.»'
        : '«Continuam as prisões, os despedimentos, as culturas obrigatórias. O Ultramar é uma fazenda e Lisboa, a casa do feitor.»',
  });
  press.push({
    paper: 'Correspondência de Londres',
    line:
      state.meters.internacional < 35
        ? '«Lisboa está cada vez mais isolada nas Nações Unidas. Os aliados limitam-se a compassar as condenações.»'
        : '«Em Nova Iorque, a delegação portuguesa começa a ser ouvida com mais atenção. Não por simpatia — por curiosidade.»',
  });

  return {
    turn: state.turn,
    periodLabel: info.period,
    title: `${info.chapter} — Relatório do trimestre`,
    narrative,
    war: {
      militaresMortos: war.militaresMortos,
      civisMortos: war.civisMortos,
      guerrilhaMortos: war.guerrilhaMortos,
      controloDelta: ang.controlo - before.angola.controlo,
      guerrilhaDelta: ang.guerrilha - before.angola.guerrilha,
      apoioDelta: ang.apoio - before.angola.apoio,
      tropas: ang.tropas,
    },
    before,
    after: snapshot(state),
    press,
    warnings,
  };
}

export function afterReport(state: GameState): GameState {
  if (state.phase !== 'report') return state;
  if (state.theatreQueue.length > 0) return { ...state, phase: 'theatre' };
  if (state.turn === LEGACY_LAST_TURN) {
    const arrival = computeEndingId(state);
    if (arrival === 'punho' || arrival === 'junta') {
      return { ...state, phase: 'epilogue', endingId: arrival };
    }
    const flags = { ...state.flags, precChegada: arrival, precAtivo: true };
    return beginTurn(convertToPrec({ ...state, flags }), PREC_START_TURN);
  }
  if (state.turn >= LAST_TURN) {
    return { ...state, phase: 'epilogue', endingId: computePrecEndingId(state) };
  }
  if (state.turn === 23 && typeof state.flags.sucessor1968 !== 'string') {
    const successor = computeSuccessor(state, interimOutcome(state));
    return beginTurn({ ...state, flags: { ...state.flags, sucessor1968: successor } }, 24);
  }
  return beginTurn(state, state.turn + 1);
}

export function theatreCueIdentity(state: GameState): string {
  const cue = state.theatreQueue[0];
  return cue
    ? `${state.turn}:${state.theatreQueue.length}:${cue.opId}:${state.operationProgress[cue.opId]?.startedTurn ?? 'unknown'}:${cue.sceneId}:${cue.phaseIndex}`
    : '';
}

export function nextTheatreCue(state: GameState): GameState {
  if (state.phase !== 'theatre') return state;
  const rest = state.theatreQueue.slice(1);
  if (rest.length > 0) return { ...state, theatreQueue: rest };
  return afterReport({ ...state, phase: 'report', theatreQueue: [] });
}

export function skipTheatreCues(state: GameState): GameState {
  let next = state;
  const guard = state.theatreQueue.length + 1;
  for (let i = 0; i < guard && next.phase === 'theatre'; i++) next = nextTheatreCue(next);
  return next;
}

export function endingFor(state: GameState): EndingId {
  if (state.endingId) return state.endingId as EndingId;
  return state.turn >= PREC_START_TURN ? computePrecEndingId(state) : computeEndingId(state);
}

export { coupRisk, fmtSigned };
