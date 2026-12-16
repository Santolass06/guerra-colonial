import { SCENES } from '../content/era1961/scenes';
import { OPERATIONS, DOCTRINES, operationAvailable } from '../content/era1961/operations';
import { TURN_INFO } from '../content/era1961/briefings';
import { computeEndingId, coupRisk, type EndingId } from '../content/era1961/endings';
import { clamp, hashSeed, mulberry32 } from './rng';
import {
  ALLOC_KEYS,
  METER_KEYS,
  type AllocKey,
  type Choice,
  type DoctrineId,
  type Effect,
  type GameState,
  type MeterKey,
  type Orders,
  type SceneDef,
  type Snapshot,
  type TurnReport,
} from './types';

// The content pack is the single era loaded by this slice; seat/era packs plug in here.

export const STATE_VERSION = 1;
export const EXTRA_POOL = 800;
export const CONTINGENTE_STEP = 5;
export const CONTINGENTE_UNIT_COST = 25;
export const TROOP_UPKEEP = 12;
export const BASE_NET = 600;
export const LAST_TURN = 5;

export function emptyOrders(): Orders {
  return {
    alloc: { reforcos: 0, desenvolvimento: 0, educacao: 0, propaganda: 0, diplomacia: 0 },
    contingente: 0,
    doutrina: 'movel',
    operacao: null,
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
      angola: {
        id: 'angola',
        name: 'Angola',
        active: true,
        controlo: 80,
        guerrilha: 10,
        apoio: 52,
        tropas: 5,
        equipamento: 26,
        comando: 55,
      },
      guine: {
        id: 'guine',
        name: 'Guiné',
        active: true,
        controlo: 86,
        guerrilha: 6,
        apoio: 55,
        tropas: 2,
        equipamento: 15,
        comando: 52,
      },
      mocambique: {
        id: 'mocambique',
        name: 'Moçambique',
        active: true,
        controlo: 88,
        guerrilha: 4,
        apoio: 58,
        tropas: 3,
        equipamento: 15,
        comando: 52,
      },
    },
    flags: {},
    casualties: { militares: 0, civis: 0, guerrilha: 0 },
    history: [],
    reports: [],
    rngSeed: seed,
    lastOrders: null,
    endingId: null,
  };
}

export function startPrologue(state: GameState): GameState {
  return { ...state, phase: 'prologue' };
}

export function scenesForTurn(state: GameState, turn: number): SceneDef[] {
  return SCENES.filter(
    (s) =>
      s.turn === turn &&
      !state.playedScenes.includes(s.id) &&
      (!s.when || s.when(state)),
  );
}

export function enterScenes(state: GameState, turn: number): GameState {
  const queue = scenesForTurn(state, turn).map((s) => s.id);
  if (queue.length === 0) {
    if (turn === -1) return beginTurn(state, 0);
    return { ...state, phase: 'warroom' };
  }
  return {
    ...state,
    phase: 'scene',
    turn,
    sceneQueue: queue,
    sceneIndex: 0,
    chosenChoiceId: null,
  };
}

export function beginTurn(state: GameState, turn: number): GameState {
  return {
    ...state,
    phase: 'briefing',
    turn,
    sceneQueue: [],
    sceneIndex: 0,
    chosenChoiceId: null,
  };
}

export function currentScene(state: GameState): SceneDef | null {
  if (state.phase !== 'scene' || state.sceneIndex >= state.sceneQueue.length) return null;
  return SCENES.find((s) => s.id === state.sceneQueue[state.sceneIndex]) ?? null;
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
  if (effect.flags) Object.assign(flags, effect.flags);
  if (effect.flagAdd) {
    for (const [k, v] of Object.entries(effect.flagAdd)) {
      const cur = typeof flags[k] === 'number' ? (flags[k] as number) : 0;
      flags[k] = cur + v;
    }
  }
  const theatres = { ...state.theatres };
  if (effect.angola) {
    const cur = theatres.angola;
    const delta = effect.angola;
    const a = {
      ...cur,
      controlo: clamp(cur.controlo + (delta.controlo ?? 0), 0, 100),
      guerrilha: clamp(cur.guerrilha + (delta.guerrilha ?? 0), 0, 100),
      apoio: clamp(cur.apoio + (delta.apoio ?? 0), 0, 100),
      equipamento: clamp(cur.equipamento + (delta.equipamento ?? 0), 0, 100),
      comando: clamp(cur.comando + (delta.comando ?? 0), 0, 100),
      tropas: Math.max(0, Math.round(cur.tropas + (delta.tropas ?? 0))),
    };
    theatres.angola = a;
  }
  return {
    ...state,
    meters,
    flags,
    theatres,
    reservas: state.reservas + (effect.reservas ?? 0),
  };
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
    history: [
      ...withEffect.history,
      { turn: state.turn, title: scene.title, choiceLabel: choice.label },
    ],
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

export function allocationTotal(orders: Orders): number {
  return ALLOC_KEYS.reduce((sum, k) => sum + orders.alloc[k], 0);
}

export function validateOrders(state: GameState, orders: Orders): string[] {
  const errors: string[] = [];
  const total = allocationTotal(orders);
  if (total > EXTRA_POOL) errors.push(`A alocação excede o envelope extraordinário em ${total - EXTRA_POOL} milhares de contos.`);
  if (total < 0) errors.push('A alocação não pode ser negativa.');
  if (orders.contingente < 0 || orders.contingente > 30 || orders.contingente % CONTINGENTE_STEP !== 0) {
    errors.push('O contingente deve ser um múltiplo de 5, entre 0 e 30 mil homens.');
  }
  const op = orders.operacao ? OPERATIONS.find((o) => o.id === orders.operacao) : null;
  if (orders.operacao && !op) errors.push('Operação desconhecida.');
  if (op) {
    const tropas = state.theatres.angola.tropas + orders.contingente;
    if (!operationAvailable(op, state.turn, tropas, state.flags)) {
      errors.push('Essa operação não está disponível neste trimestre.');
    }
  }
  if (!(orders.doutrina in DOCTRINES)) errors.push('Doutrina desconhecida.');
  return errors;
}

export function estimatedReservesAfter(state: GameState, orders: Orders): number {
  const op = orders.operacao ? OPERATIONS.find((o) => o.id === orders.operacao) : null;
  const tropasAfter = state.theatres.angola.tropas + orders.contingente;
  return (
    state.reservas +
    BASE_NET +
    (EXTRA_POOL - allocationTotal(orders)) -
    orders.contingente * CONTINGENTE_UNIT_COST -
    tropasAfter * TROOP_UPKEEP -
    (op?.cost ?? 0)
  );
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

export function resolveTurn(
  state: GameState,
  orders: Orders,
): { state: GameState; report: TurnReport } {
  const errors = validateOrders(state, orders);
  if (errors.length > 0) throw new Error(errors.join(' '));

  const before = snapshot(state);
  const rand = mulberry32(
    hashSeed(state.rngSeed, state.turn, orders.contingente, orders.doutrina, orders.operacao ?? 'nenhuma'),
  );
  const r1 = 0.85 + rand() * 0.3;
  const r2 = 0.85 + rand() * 0.3;
  const r3 = 0.85 + rand() * 0.3;

  const flags: Record<string, number | string | boolean> = { ...state.flags };
  const meters: Record<MeterKey, number> = { ...state.meters };
  const a = Object.fromEntries(ALLOC_KEYS.map((k) => [k, orders.alloc[k] / 100])) as Record<AllocKey, number>;

  const d = orders.doutrina;
  const ang = { ...state.theatres.angola };
  const op = orders.operacao ? OPERATIONS.find((o) => o.id === orders.operacao) ?? null : null;

  if (flags.fronteiraAtivaAte !== undefined && state.turn > Number(flags.fronteiraAtivaAte)) {
    delete flags.fronteiraInterditada;
  }

  ang.tropas = ang.tropas + orders.contingente;
  const equipWithAlloc = clamp(ang.equipamento + a.reforcos * 4, 0, 100);
  const equipamento = clamp(equipWithAlloc - 1.5, 0, 100);

  const war = resolveAngolaWar({
    tropas: ang.tropas,
    comando: ang.comando,
    equipamento,
    controlo: ang.controlo,
    guerrilha: ang.guerrilha,
    apoio: ang.apoio,
    doutrina: d,
    desenv: a.desenvolvimento,
    educ: a.educacao,
    op,
    turn: state.turn,
    flags,
    r1,
    r2,
    r3,
  });

  ang.controlo = war.controlo;
  ang.guerrilha = war.guerrilha;
  ang.apoio = war.apoio;
  ang.equipamento = equipamento;

  if (op?.id === 'op_fronteira') {
    flags.opFronteiraFeita = true;
    flags.fronteiraInterditada = true;
    flags.fronteiraAtivaAte = state.turn + 1;
  }

  // National effects of orders
  meters.opiniao += a.propaganda * 0.6 - war.militaresMortos * 0.014 - war.civisMortos * 0.00055 - 0.2;
  meters.autoridade += a.propaganda * 0.3 + 0.2;
  meters.exercito += 0.4 - war.militaresMortos * 0.011 + (equipamento > 55 ? 0.3 : 0) - (ang.tropas > 32 ? 0.4 : 0);
  meters.economia += 0.4 + a.educacao * 0.3 + a.desenvolvimento * 0.15;
  meters.internacional +=
    -0.9 +
    a.diplomacia * 0.8 +
    (flags.alfabetizacao ? 0.3 : 0) +
    (flags.autonomiaAceite ? 0.3 : 0) -
    (war.civisMortos > 2400 ? 0.8 : 0);
  meters.ordem += 0.2 - (op ? 0.2 : 0);
  if (d === 'psicossocial') meters.opiniao += 0.2;

  // National effects of the fighting
  meters.autoridade += war.controloDelta * 0.25;
  meters.opiniao += war.guerrilhaDelta < 0 ? 0.3 : -0.2;

  const opCost = op?.cost ?? 0;
  const mkReservas =
    state.reservas +
    BASE_NET +
    (EXTRA_POOL - allocationTotal(orders)) -
    orders.contingente * CONTINGENTE_UNIT_COST -
    ang.tropas * TROOP_UPKEEP -
    opCost;
  const warnings: string[] = [];
  if (mkReservas < 0) {
    meters.economia -= 6;
    meters.autoridade -= 2;
    warnings.push('As reservas do Tesouro ficaram negativas: o Governo teve de recorrer a crédito e a cortes.');
  }
  if (war.civisMortos > 2400) {
    warnings.push('Os relatórios de baixas civis são pesados: a imagem externa de Portugal e a relação com as populações ressentem-se.');
  }
  if (d === 'psicossocial' && ang.tropas < 14) {
    warnings.push('Sem meios suficientes, a Acção Psicológica pouco trava a guerrilha no terreno.');
  }
  if (flags.purgas1961 && state.turn <= 2) {
    warnings.push('O Exército continua a ressentir-se das purgas de abril.');
  }

  for (const k of METER_KEYS) meters[k] = clamp(meters[k], 0, 100);

  const casualties = {
    militares: state.casualties.militares + war.militaresMortos,
    civis: state.casualties.civis + war.civisMortos,
    guerrilha: state.casualties.guerrilha + war.guerrilhaMortos,
  };

  const nextState: GameState = {
    ...state,
    phase: 'report',
    meters,
    reservas: mkReservas,
    theatres: { ...state.theatres, angola: ang },
    flags,
    casualties,
    lastOrders: orders,
  };

  const report = buildReport(nextState, before, orders, war, warnings, op?.name ?? null);
  return {
    state: { ...nextState, reports: [...state.reports, report] },
    report,
  };
}

interface WarInput {
  tropas: number;
  comando: number;
  equipamento: number;
  controlo: number;
  guerrilha: number;
  apoio: number;
  doutrina: DoctrineId;
  desenv: number;
  educ: number;
  op: (typeof OPERATIONS)[number] | null;
  turn: number;
  flags: Record<string, number | string | boolean>;
  r1: number;
  r2: number;
  r3: number;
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
}

const DOCTRINE = {
  movel: { mil: 1.25, control: 0.9, apoio: -0.4, civ: 1.25, govCas: 1.1, eqW: 1.3 },
  ocupacao: { mil: 1.0, control: 1.2, apoio: 0.3, civ: 1.42, govCas: 0.9, eqW: 1.0 },
  psicossocial: { mil: 0.75, control: 0.8, apoio: 1.2, civ: 0.82, govCas: 0.85, eqW: 0.8 },
} as const;

export function resolveAngolaWar(inp: WarInput): WarOutput {
  const doc = DOCTRINE[inp.doutrina];
  const effortBase =
    Math.pow(Math.max(inp.tropas, 1), 0.85) *
    1.35 *
    (0.72 + inp.comando / 230) *
    (0.78 + (inp.equipamento / 260) * doc.eqW) *
    doc.mil *
    (0.82 + inp.apoio / 280);
  const effort = effortBase + (inp.op?.effortBonus ?? 0);

  const exterBase = [0, 0.25, 0.6, 0.8, 1.2, 1.5][Math.min(Math.max(inp.turn, 0), 5)] ?? 0;
  const interditada =
    inp.flags.fronteiraInterditada === true &&
    typeof inp.flags.fronteiraAtivaAte === 'number' &&
    inp.turn <= (inp.flags.fronteiraAtivaAte as number);
  const exter = Math.max(0, exterBase - (interditada ? 0.5 : 0));

  const growth =
    (2.3 +
      (100 - inp.controlo) * 0.05 +
      (100 - inp.apoio) * 0.035 +
      (inp.guerrilha < 55 ? 1.0 : 0)) *
    (1 + exter * 0.5);
  const attrition = effort * 0.2;
  const gDeltaRaw = growth - attrition;
  const gDelta = clamp(gDeltaRaw, -10, 10);
  const guerrilha = clamp(inp.guerrilha + gDelta, 4, 100);

  const cDeltaRaw =
    effort * 0.21 * doc.control * (0.5 + (0.5 * (100 - inp.controlo)) / 100) -
    guerrilha * 0.075 -
    (100 - inp.apoio) * 0.028 +
    inp.desenv * 0.5 +
    0.1 +
    (inp.op ? 0.5 : 0);
  const cDelta = clamp(cDeltaRaw, -7, 7);
  const controlo = clamp(inp.controlo + cDelta, 8, 98);

  const aDeltaRaw =
    doc.apoio * 0.9 +
    inp.desenv * 1.4 +
    inp.educ * 0.9 +
    (inp.doutrina === 'psicossocial' ? 0.5 : 0) +
    (inp.flags.reformaAlgodao ? 0.15 : 0) -
    guerrilha * 0.035 -
    (inp.op ? 1.2 : 0) -
    (inp.doutrina === 'movel' && inp.tropas > 25 ? 0.3 : 0);
  const aDelta = clamp(aDeltaRaw, -8, 8);
  const apoio = clamp(inp.apoio + aDelta, 4, 100);

  const militaresMortos = Math.round(
    (40 + guerrilha * 1.4 + (inp.op?.extraGovDead ?? 0)) *
      doc.govCas *
      (0.8 + (100 - inp.equipamento) / 250) *
      inp.r1,
  );
  const civisMortos = Math.round(
    (300 + guerrilha * 38 * doc.civ + (inp.op?.extraCivDead ?? 0) + (inp.doutrina === 'ocupacao' ? 250 : 0)) *
      (inp.desenv > 1.5 ? 0.92 : 1) *
      inp.r2,
  );
  const guerrilhaMortos = Math.round((effort * 3.2 + 30 + (inp.op?.extraGuerDead ?? 0)) * inp.r3);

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
  };
}

function fmtSigned(n: number, digits = 1): string {
  const v = Math.round(n * 10 ** digits) / 10 ** digits;
  return `${v >= 0 ? '+' : '−'}${Math.abs(v).toLocaleString('pt-PT', { maximumFractionDigits: digits })}`;
}

export function allocationSummary(orders: Orders): string {
  const parts: string[] = [];
  const labels: Record<AllocKey, string> = {
    reforcos: 'Reforço militar',
    desenvolvimento: 'Desenvolvimento',
    educacao: 'Educação',
    propaganda: 'Propaganda',
    diplomacia: 'Diplomacia',
  };
  for (const k of ALLOC_KEYS) if (orders.alloc[k] > 0) parts.push(`${labels[k]} ${orders.alloc[k]}`);
  return parts.length ? parts.join(' · ') : 'Sem meios extraordinários atribuídos';
}

function buildReport(
  state: GameState,
  before: Snapshot,
  orders: Orders,
  war: WarOutput & { effort?: number },
  warnings: string[],
  opName: string | null,
): TurnReport {
  const info = TURN_INFO[state.turn];
  const ang = state.theatres.angola;
  const narrative: string[] = [];
  const doc = DOCTRINES[orders.doutrina];

  narrative.push(
    `Em Angola, o Exército passa a ${ang.tropas} mil homens e adopta a doutrina «${doc.name}». ${
      opName ? `É autorizada a ${opName}.` : 'Não se autoriza nenhuma operação de grande envergadura neste trimestre.'
    }`,
  );

  const pieces: string[] = [];
  if (war.controloDelta > 1.5) pieces.push('o controlo do território avança de forma sensível');
  else if (war.controloDelta < -1.5) pieces.push('o controlo do território recua');
  else pieces.push('o controlo do território quase não se altera');
  if (war.guerrilhaDelta < -1.5) pieces.push('a capacidade da guerrilha diminui');
  else if (war.guerrilhaDelta > 1.5) pieces.push('a guerrilha continua a crescer e a refazer-se');
  else pieces.push('a guerrilha mantém-se');
  if (war.apoioDelta > 0.8) pieces.push('as populações dão sinais de maior colaboração');
  else if (war.apoioDelta < -0.8) pieces.push('as populações afastam-se da administração');
  else pieces.push('as populações continuam divididas entre o medo e o cálculo');
  narrative.push(`No terreno, ${pieces.join('; ')}.`);

  if (war.civisMortos > 2000) {
    narrative.push(
      `Os relatórios falam de ${war.civisMortos.toLocaleString('pt-PT')} mortos civis no trimestre. As missões e as administrações locais registam o número em letra pequena; os jornais não registam nada.`,
    );
  } else if (war.civisMortos > 800) {
    narrative.push(`As baixas civis somam cerca de ${war.civisMortos.toLocaleString('pt-PT')} no trimestre — sobretudo nas zonas onde a guerrilha e o Exército se cruzam.`);
  }

  if (state.turn === 0) {
    narrative.push('O ano começou com o Santa Maria e com o Cassange; em março, o Norte de Angola pegou fogo. A partir de agora já ninguém em Lisboa fala de "incidentes". Fala-se de guerra.');
  }
  if (state.turn === 1) {
    narrative.push('A Resolução 163 do Conselho de Segurança fica na memória diplomática de todos. Portugal aprendeu que, a partir de agora, cada trimestre terá uma conta em Nova Iorque.');
  }
  if (state.turn === 2) {
    narrative.push('Goa caiu em 36 horas. O ano fecha com o Império mais pequeno e com o Governo a jurar que não é o fim.');
  }
  if (state.turn === 3) {
    narrative.push('Primavera de 1962: os estudantes descobriram a rua, os colonos descobriram o medo das reformas, e o Governo descobriu que já não bastava mandar tropas para Angola.');
  }
  if (state.turn === 4) {
    narrative.push('As universidades em Angola e em Moçambique são talvez a única boa notícia do ano. Em Angola, a FNLA e o MPLA já não são só grupos armados: têm projectos de Estado.');
  }
  if (state.turn === 5) {
    narrative.push('O ano de 1962 chega ao fim com o Governo a olhar para os dois lados do Ultramar: para as províncias, onde a guerra cresce; para Lisboa, onde as reformas dividem mais do que unem.');
  }

  const press: { paper: string; line: string }[] = [];
  press.push({
    paper: 'Diário da Nação',
    line:
      war.controloDelta >= 0
        ? 'ESFORÇO DE GUERRA: "A ordem avança em Angola"'
        : 'GOVERNO REAFIRMA DETERMINAÇÃO: "Portugal não recua em Angola"',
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
    line: state.flags.alfabetizacao || state.flags.autonomiaAceite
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
      controloDelta: war.controloDelta,
      guerrilhaDelta: war.guerrilhaDelta,
      apoioDelta: war.apoioDelta,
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
  if (state.turn >= LAST_TURN) {
    return {
      ...state,
      phase: 'epilogue',
      endingId: computeEndingId(state),
    };
  }
  return beginTurn(state, state.turn + 1);
}

export function endingFor(state: GameState): EndingId {
  return (state.endingId as EndingId | null) ?? computeEndingId(state);
}

export { coupRisk };

export function deltaText(before: Snapshot, after: Snapshot): { key: MeterKey; delta: number }[] {
  return METER_KEYS.map((key) => ({ key, delta: after.meters[key] - before.meters[key] }));
}

export function meterLabel(key: MeterKey): string {
  const labels: Record<MeterKey, string> = {
    economia: 'Economia',
    autoridade: 'Autoridade',
    exercito: 'Exército',
    opiniao: 'Opinião',
    internacional: 'Internacional',
    ordem: 'Ordem interna',
  };
  return labels[key];
}

export { fmtSigned };
