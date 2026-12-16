import { describe, expect, it } from 'vitest';
import {
  advanceScene,
  afterReport,
  beginTurn,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  estimatedReservesAfter,
  resolveTurn,
  startPrologue,
  validateOrders,
  STATE_VERSION,
  LAST_TURN,
  EXTRA_POOL,
} from '../src/sim/engine';
import { METER_KEYS, type DoctrineAxis, type GameState, type Orders } from '../src/sim/types';
import { computeEndingId, coupRisk } from '../src/content/era1961/endings';
import { SCENES } from '../src/content/era1961/scenes';

type LegacyOrderInput = Partial<Omit<Orders, 'doutrina' | 'operacoes'>> & {
  doutrina?: string | Record<DoctrineAxis, number>;
  operacoes?: string[];
  operacao?: string | null;
};

function orders(partial: LegacyOrderInput = {}): Orders {
  const base = emptyOrders();
  const { doutrina, operacao, operacoes, ...rest } = partial;
  let doutrinaMix = base.doutrina;
  if (typeof doutrina === 'string') {
    doutrinaMix = { mobilidade: 0, ocupacao: 0, psicossocial: 0 };
    const map: Record<string, DoctrineAxis> = { movel: 'mobilidade', ocupacao: 'ocupacao', psicossocial: 'psicossocial' };
    doutrinaMix[map[doutrina] ?? 'mobilidade'] = 100;
  } else if (doutrina) {
    doutrinaMix = doutrina;
  }
  const ops = operacoes ?? (operacao ? [operacao] : []);
  return { ...base, ...rest, alloc: { ...base.alloc, ...(partial.alloc ?? {}) }, ramos: { ...base.ramos, ...(partial.ramos ?? {}) }, doutrina: doutrinaMix, operacoes: ops };
}

function runScenes(state: GameState, picks: Record<string, string>): GameState {
  let s = state;
  let guard = 0;
  while (s.phase === 'scene') {
    const scene = currentScene(s);
    if (!scene) throw new Error('no scene in scene phase');
    const choice = picks[scene.id] ?? scene.choices[0].id;
    s = chooseOption(s, choice);
    s = advanceScene(s);
    guard++;
    if (guard > 50) throw new Error('scene loop stuck');
  }
  return s;
}

function playFull(
  picks: Record<string, string>,
  ordersByTurn: (turn: number, state: GameState) => Orders,
  seed = 1961,
): { state: GameState; scenesSeen: string[] } {
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  s = runScenes(s, picks);
  const scenesSeen: string[] = [];
  for (let t = 0; t <= LAST_TURN; t++) {
    expect(s.phase).toBe('briefing');
    expect(s.turn).toBe(t);
    s = enterScenes(s, t);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) scenesSeen.push(id);
      s = runScenes(s, picks);
    }
    expect(s.phase).toBe('warroom');
    const o = ordersByTurn(t, s);
    expect(validateOrders(s, o)).toEqual([]);
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
  }
  return { state: s, scenesSeen };
}

const histAlloc = { reforcos: 200, desenvolvimento: 150, educacao: 100, propaganda: 200, diplomacia: 150 };
const historicalOrders = (turn: number, s: GameState): Orders => {
  const doutrina = turn >= 3 ? 'ocupacao' : 'movel';
  if (turn === 0) return orders({ alloc: histAlloc, doutrina, contingente: 15 });
  if (turn === 1) return orders({ alloc: histAlloc, doutrina, contingente: 5, operacao: s.theatres.angola.tropas + 5 >= 12 ? 'op_norte' : null });
  if (turn === 2) return orders({ alloc: histAlloc, doutrina, contingente: 5 });
  if (turn === 3) return orders({ alloc: histAlloc, doutrina, contingente: 5 });
  if (turn === 4) return orders({ alloc: histAlloc, doutrina, contingente: 5, operacao: s.theatres.angola.tropas + 5 >= 20 ? 'op_fronteira' : null });
  return orders({ alloc: histAlloc, doutrina, contingente: 0 });
};

describe('simulation core', () => {
  it('creates a sane initial state', () => {
    const s = createInitialState();
    expect(s.version).toBe(STATE_VERSION);
    expect(s.phase).toBe('start');
    expect(s.reservas).toBe(2600);
    for (const k of METER_KEYS) {
      expect(s.meters[k]).toBeGreaterThan(0);
      expect(s.meters[k]).toBeLessThan(100);
    }
    expect(s.theatres.angola.guerrilha).toBe(10);
    expect(s.theatres.guine).toBeDefined();
    expect(s.theatres.mocambique).toBeDefined();
  });

  it('runs a full historical-like playthrough with 6 turns and 14 scenes', () => {
    const { state, scenesSeen } = playFull({}, historicalOrders);
    expect(state.phase).toBe('epilogue');
    expect(state.turn).toBe(LAST_TURN);
    expect(state.reports).toHaveLength(6);
    expect(state.endingId).toBeTruthy();
    expect(scenesSeen).toHaveLength(14);
    expect(state.casualties.militares).toBeGreaterThan(200);
    expect(state.casualties.civis).toBeGreaterThan(2000);
    expect(state.history).toHaveLength(1 + scenesSeen.length);
    // replay determinism
    const again = playFull({}, historicalOrders);
    expect(again.state).toEqual(state);
  });

  it('rewards troop commitment and punishes neglect of Angola', () => {
    const neglectOrders = (_turn: number, _s: GameState): Orders =>
      orders({
        alloc: { reforcos: 0, desenvolvimento: 0, educacao: 200, propaganda: 300, diplomacia: 300 },
        contingente: 0,
        doutrina: 'psicossocial',
        operacao: null,
      });
    const strong = playFull({}, historicalOrders).state;
    const weak = playFull({}, neglectOrders).state;
    console.log('strong angola', JSON.stringify(strong.theatres.angola), 'ending', strong.endingId, 'coup', coupRisk(strong), 'reservas', strong.reservas, 'meters', JSON.stringify(strong.meters));
    console.log('weak angola', JSON.stringify(weak.theatres.angola), 'ending', weak.endingId, 'coup', coupRisk(weak), 'reservas', weak.reservas, 'meters', JSON.stringify(weak.meters));
    expect(strong.theatres.angola.guerrilha).toBeLessThan(weak.theatres.angola.guerrilha);
    expect(strong.theatres.angola.controlo).toBeGreaterThan(weak.theatres.angola.controlo);
  });

  it('reaches the reform ending with consistent choices', () => {
    const picks: Record<string, string> = {
      p_santa_maria: 'silencio',
      t0_cassanje: 'inspeccao',
      t0_marco: 'forca',
      t0_abrilada: 'assume',
      t1_chegada: 'locais',
      t1_onu: 'dialogo',
      t2_goa: 'poupar',
      t2_balanco: 'franqueza',
      t3_estudantes: 'recuar',
      t3_reformas: 'apoiar',
      t4_estudos: 'alfabetizar',
      t4_guerra: 'angolanos',
      t5_conselho: 'autonomia',
      t5_moreira: 'manter',
    };
    const { state } = playFull(picks, historicalOrders);
    console.log('reform', state.meters, 'risk', coupRisk(state), 'ending', state.endingId, 'reservas', state.reservas);
    expect(state.endingId).toBe('abertura');
  });

  it('reaches the iron fist ending with a hardline record', () => {
    const picks: Record<string, string> = {
      p_santa_maria: 'dura',
      t0_cassanje: 'esmagar',
      t0_marco: 'esperar',
      t0_abrilada: 'purga',
      t1_chegada: 'defender',
      t1_onu: 'rejeitar',
      t2_goa: 'resistir',
      t2_balanco: 'censura',
      t3_estudantes: 'reprimir',
      t3_reformas: 'travar',
      t4_estudos: 'adiar',
      t4_guerra: 'metropole',
      t5_conselho: 'unitarismo',
      t5_moreira: 'demitir',
    };
    const { state } = playFull(picks, historicalOrders);
    console.log('hard', state.meters, 'risk', coupRisk(state), 'ending', state.endingId, 'reservas', state.reservas);
    expect(['punho', 'golpe']).toContain(state.endingId);
  });

  it('makes coups reachable and endings deterministic from state', () => {
    const picks: Record<string, string> = { t0_abrilada: 'purga', t3_estudantes: 'reprimir' };
    const neglect = (_turn: number, _s: GameState): Orders =>
      orders({ doutrina: 'psicossocial', contingente: 0 });
    const { state } = playFull(picks, neglect);
    const risk = coupRisk(state);
    console.log('coup-risk play', risk, state.meters, state.endingId);
    expect(risk).toBeGreaterThan(35);
    expect(computeEndingId(state)).toBe(state.endingId);
  });

  it('validates orders and accounts reserves', () => {
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    s = enterScenes(s, 0);
    s = runScenes(s, {});
    expect(s.phase).toBe('warroom');
    const tooMuch = orders({ alloc: { reforcos: 500, desenvolvimento: 500, educacao: 0, propaganda: 0, diplomacia: 0 } });
    expect(validateOrders(s, tooMuch).length).toBeGreaterThan(0);
    expect(() => resolveTurn(s, tooMuch)).toThrow();
    const ok = orders({ alloc: { reforcos: 200, desenvolvimento: 200, educacao: 100, propaganda: 100, diplomacia: 100 }, contingente: 10 });
    expect(validateOrders(s, ok)).toEqual([]);
    const estimate = estimatedReservesAfter(s, ok);
    const res = resolveTurn(s, ok);
    expect(res.state.reservas).toBe(estimate);
    expect(res.state.phase).toBe('report');
    expect(res.report.before.meters.autoridade).not.toBeNaN();
    expect(res.report.war.tropas).toBe(s.theatres.angola.tropas + 10);
  });

  it('handles deficit warnings when reserves go negative', () => {
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    s = enterScenes(s, 0);
    s = runScenes(s, {});
    const spent = { ...s, reservas: -50 };
    const res = resolveTurn(
      spent,
      orders({
        alloc: { reforcos: 400, desenvolvimento: 400, educacao: 0, propaganda: 0, diplomacia: 0 },
        contingente: 30,
        operacao: null,
      }),
    );
    expect(res.report.warnings.some((w) => w.includes('reservas'))).toBe(true);
  });

  it('serialises and restores state cleanly (save/load)', () => {
    const { state } = playFull({}, historicalOrders);
    const json = JSON.stringify(state);
    const restored = JSON.parse(json) as GameState;
    expect(restored).toEqual(state);
    expect(restored.endingId).toBe(state.endingId);
    expect(Object.keys(restored.theatres)).toEqual(['angola', 'guine', 'mocambique']);
  });

  it('exposes expected scene ids per turn', () => {
    expect(SCENES.filter((s) => s.turn === -1)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 0)).toHaveLength(3);
    expect(SCENES.filter((s) => s.turn === 1)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 2)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 1).every((s) => !s.when)).toBe(true);
    expect(EXTRA_POOL).toBe(800);
    // a fresh turn keeps briefing phase
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    expect(s.phase).toBe('briefing');
    expect(beginTurn(s, 0).phase).toBe('briefing');
  });
});
