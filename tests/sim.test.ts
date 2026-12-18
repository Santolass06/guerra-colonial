import { describe, expect, it } from 'vitest';
import {
  advanceScene,
  afterReport,
  applyEffect,
  beginTurn,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  estimatedReservesAfter,
  nextTheatreCue,
  resolveTurn,
  resolveAngolaWar,
  startPrologue,
  troopUpkeepCost,
  validateOrders,
  STATE_VERSION,
  LAST_TURN,
  MAX_CONTINGENTE_PER_TURN,
  MAX_TROPAS_ANGOLA,
  baseNet,
  BASE_NET,
} from '../src/sim/engine';
import { requestsForTurn, REQUESTS } from '../src/content/era1961/requests';
import { isBankrupt, debtSeverity, legacyLegitimacy, warCollapseScore, isMilitaryCollapsed, counterInsurgencyCredit, coercionRecord } from '../src/sim/legacy';
import { CONTINGENTE_STEP, METER_KEYS, stepContingente, type DoctrineAxis, type GameState, type Orders } from '../src/sim/types';
import { computeEndingId, computeSuccessor, coupRisk, interimOutcome, reformScore } from '../src/content/era1961/endings';
import { PREC_ENDING_IDS } from '../src/content/era1974/endings';
import { SCENES } from '../src/content/era1961/scenes';
import { answerRequestsCompatibly } from '../scripts/qa/order-compatibility';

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
  return { ...base, ...rest, answers: { ...(partial.answers ?? {}) }, ramos: { ...base.ramos, ...(partial.ramos ?? {}) }, doutrina: doutrinaMix, operacoes: ops };
}

/** Answer every pending request with a preferred compatible option. */
function withAnswers(state: GameState, o: Orders, prefer = 'nao'): Orders {
  return answerRequestsCompatibly(state, o, (optionIds) =>
    optionIds.includes(prefer) ? prefer : optionIds[0],
  );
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
  lastTurn = LAST_TURN,
): { state: GameState; scenesSeen: string[] } {
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  s = runScenes(s, picks);
  const scenesSeen: string[] = [];
  for (let t = 0; t <= lastTurn; t++) {
    if (s.phase === 'epilogue') break;
    expect(s.phase).toBe('briefing');
    expect(s.turn).toBe(t);
    s = enterScenes(s, t);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) scenesSeen.push(id);
      s = runScenes(s, picks);
    }
    expect(s.phase).toBe('warroom');
    const o = withAnswers(s, ordersByTurn(t, s));
    expect(validateOrders(s, o)).toEqual([]);
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
    while (s.phase === 'theatre') s = nextTheatreCue(s);
  }
  return { state: s, scenesSeen };
}

const historicalOrders = (turn: number, s: GameState): Orders => {
  const doutrina = turn >= 3 ? 'ocupacao' : 'movel';
  if (turn === 0) return orders({ doutrina, contingente: 15 });
  if (turn === 1) return orders({ doutrina, contingente: 5, operacao: s.theatres.angola.tropas + 5 >= 12 ? 'op_norte' : null });
  if (turn === 2) return orders({ doutrina, contingente: 5 });
  if (turn === 3) return orders({ doutrina, contingente: 5 });
  if (turn === 4) return orders({ doutrina, contingente: 5, operacao: s.theatres.angola.tropas + 5 >= 20 ? 'op_fronteira' : null });
  return orders({ doutrina, contingente: 0 });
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

  it('runs a full historical-like playthrough through 1961–74 and Livro VI (35 turns, 70 legacy + 10 PREC scripted scenes) plus alternative events', () => {
    const { state, scenesSeen } = playFull({}, historicalOrders);
    expect(state.phase).toBe('epilogue');
    expect(state.turn).toBe(LAST_TURN);
    expect(state.reports).toHaveLength(35);
    expect(state.endingId).toBeTruthy();
    expect(PREC_ENDING_IDS).toContain(state.endingId);
    const legacySeen = scenesSeen.filter((id) => {
      const sc = SCENES.find((x) => x.id === id);
      return sc !== undefined && sc.turn <= 29;
    });
    const precSeen = scenesSeen.filter((id) => {
      const sc = SCENES.find((x) => x.id === id);
      return sc !== undefined && sc.turn >= 30;
    });
    expect(legacySeen).toHaveLength(70);
    expect(precSeen).toHaveLength(10);
    expect(scenesSeen.length).toBeGreaterThanOrEqual(80);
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
        contingente: 0,
        doutrina: 'psicossocial',
        operacao: null,
      });
    const strong = playFull({}, historicalOrders, 1961, 5).state;
    const weak = playFull({}, neglectOrders, 1961, 5).state;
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
      t6_tite: 'reforcar',
      t7_oua: 'contactos',
      t7_declaracao: 'consulta',
      t8_resolucao_183: 'amnistia',
      t9_tridente: 'aprovar',
      t10_comando_bissau: 'quadricula',
      t11_chai: 'dialogo',
      t12_delgado: 'inquerito',
      t12_orgulhosamente: 'abertura',
      t13_aguia: 'aldeamentos',
      t14_udi: 'aderir',
      t15_unita: 'reforcar_leste',
      t16_recrutas: 'recrutar',
      t17_226: 'gesto',
      t18_emigracao: 'legalizar',
      t19_igreja: 'dialogo',
      t20_tete: 'dialogo',
      t20_cheias: 'brigadas',
      t22_spinola: 'apoiar',
      t22_queda: 'delegar',
      t23_cadeira_vazia: 'caetano',
      t24_primavera: 'abertura',
      t25_grandes_operacoes: 'negociar',
      t26_lei_3_71: 'autonomia_real',
      t27_senghor: 'negociar',
      t28_cerco: 'reformar_carreira',
      t29_abril: 'eleicoes',
    };
    const reformOrders = (turn: number, s: GameState): Orders => {
      let o: Orders;
      if (turn === 0) o = orders({ doutrina: 'movel', contingente: 15 });
      else if (turn === 1) {
        o = orders({ doutrina: 'movel', contingente: 5, operacao: s.theatres.angola.tropas + 5 >= 12 ? 'op_norte' : null });
      } else o = orders({ doutrina: 'ocupacao', contingente: 0 });
      for (const req of requestsForTurn(turn)) o.answers[req.id] = req.options[0].id;
      return o;
    };
    const { state } = playFull(picks, reformOrders);
    console.log('reform', state.meters, 'risk', coupRisk(state), 'ending', state.endingId, 'reservas', state.reservas);
    expect(state.flags.precChegada).toBe('democracia');
    expect(PREC_ENDING_IDS).toContain(state.endingId);
    // Refusing every request leaves no reform mandate: the same scene picks arrive at 25 April, not at «Democracia Conquistada».
    const refused = playFull(picks, (turn, s) => {
      const o = reformOrders(turn, s);
      o.answers = {};
      return o;
    }).state;
    expect(refused.flags.precChegada).toBe('abril');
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
      t6_tite: 'esperar',
      t7_oua: 'denunciar',
      t7_declaracao: 'firmeza',
      t8_resolucao_183: 'recusar',
      t9_tridente: 'adiar',
      t10_comando_bissau: 'ofensiva',
      t11_chai: 'esperar',
      t12_delgado: 'propaganda',
      t12_orgulhosamente: 'firmeza',
      t13_aguia: 'continuar',
      t14_udi: 'recusar_sancoes',
      t15_unita: 'ignorar',
      t16_recrutas: 'nenhum',
      t17_226: 'rejeitar',
      t18_emigracao: 'fechar',
      t19_igreja: 'vigiar',
      t20_tete: 'esperar',
      t20_cheias: 'censura',
      t22_spinola: 'limitar',
      t22_queda: 'trabalhar',
      t23_cadeira_vazia: 'nogueira',
      t24_primavera: 'fechar',
      t25_grandes_operacoes: 'autorizar',
      t26_lei_3_71: 'rejeitar',
      t27_senghor: 'recusar',
      t28_cerco: 'reprimir',
      t29_abril: 'resistir',
    };
    const { state } = playFull(picks, historicalOrders);
    console.log('hard', state.meters, 'risk', coupRisk(state), 'ending', state.endingId, 'reservas', state.reservas);
    expect(['punho', 'junta']).toContain(state.endingId);
  });

  it('makes coups reachable and endings deterministic from state', () => {
    const picks: Record<string, string> = { t0_abrilada: 'purga', t3_estudantes: 'reprimir' };
    const neglect = (_turn: number, _s: GameState): Orders =>
      orders({ doutrina: 'psicossocial', contingente: 0 });
    const { state } = playFull(picks, neglect);
    const risk = coupRisk(state);
    console.log('coup-risk play', risk, state.meters, state.endingId);
    expect(risk).toBeGreaterThan(35);
    if (state.turn >= 30) {
      expect(PREC_ENDING_IDS).toContain(state.endingId);
    } else {
      expect(computeEndingId(state)).toBe(state.endingId);
    }
  });

  it('validates orders, request answers and accounts reserves', () => {
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    s = enterScenes(s, 0);
    s = runScenes(s, {});
    expect(s.phase).toBe('warroom');
    // Missing answers are rejected.
    const unanswered = orders({ contingente: 5 });
    expect(validateOrders(s, unanswered).length).toBeGreaterThan(0);
    expect(() => resolveTurn(s, unanswered)).toThrow();
    // Contingent must be a multiple of 5; doctrine/branch mixes must sum 100.
    expect(validateOrders(s, withAnswers(s, orders({ contingente: 7 }))).length).toBeGreaterThan(0);
    expect(validateOrders(s, { ...withAnswers(s, orders()), doutrina: { mobilidade: 100, ocupacao: 0, psicossocial: 10 } }).length).toBeGreaterThan(0);
    expect(validateOrders(s, { ...withAnswers(s, orders()), ramos: { exercito: 50, forcaAerea: 50, fuzileiros: 10 } }).length).toBeGreaterThan(0);
    // Valid order: answered requests (one conceded, one refused) and a contingent.
    const ok: Orders = {
      ...withAnswers(s, orders({ contingente: 10 })),
      answers: { ...withAnswers(s, orders()).answers, req_estrada: 'sim', req_piso: 'x' } as Record<string, string>,
    };
    delete (ok.answers as Record<string, string>).req_piso;
    expect(validateOrders(s, ok)).toEqual([]);
    const estimate = estimatedReservesAfter(s, ok);
    const res = resolveTurn(s, ok);
    expect(res.state.reservas).toBe(estimate);
    expect(res.state.phase).toBe('report');
    expect(res.state.requests.req_estrada).toBe('sim');
    expect(res.report.narrative.join(' ')).toContain('Pedidos do trimestre');
    expect(res.report.war.tropas).toBe(s.theatres.angola.tropas + 10);
  });

  it('delivers delayed request consequences as letters in the inbox', () => {
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    s = enterScenes(s, 0);
    s = runScenes(s, {});
    const o = {
      ...withAnswers(s, orders({ contingente: 15 }), 'nao'),
      answers: { ...withAnswers(s, orders(), 'nao').answers, req_estrada: 'sim', req_escola: 'sim' },
    };
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
    // Turn 1 begins: delayed letters with delay 1 (estrada) arrive in the inbox.
    expect(s.phase).toBe('briefing');
    expect(s.turn).toBe(1);
    expect(s.inbox.some((i) => i.requestId === 'req_estrada')).toBe(true);
    expect(s.inbox.some((i) => i.requestId === 'req_escola')).toBe(false);
    // Effects of the conceded road applied: equipment and control are higher than a plain run.
    expect(s.flags.req_escola_sim).toBe(true);
    expect(s.theatres.angola.equipamento).toBeGreaterThan(25);
  });

  it('opens the Guinea front in 1963 and lets river patrols steady it', () => {
    const playTo1963 = (): GameState => {
      let s = startPrologue(createInitialState());
      s = enterScenes(s, -1);
      s = runScenes(s, {});
      for (let t = 0; t < 6; t++) {
        s = enterScenes(s, t);
        s = runScenes(s, {});
        const o = withAnswers(s, historicalOrders(t, s));
        s = afterReport(resolveTurn(s, o).state);
        while (s.phase === 'theatre') s = nextTheatreCue(s);
      }
      expect(s.phase).toBe('briefing');
      expect(s.turn).toBe(6);
      s = enterScenes(s, 6);
      s = runScenes(s, { t6_tite: 'reforcar' });
      expect(s.phase).toBe('warroom');
      return s;
    };
    const base = playTo1963();
    const before = base.theatres.guine;
    const noPatrol = resolveTurn(base, withAnswers(base, orders({ contingente: 0, operacoes: [] }))).state;
    const withPatrol = resolveTurn(base, withAnswers(base, orders({ contingente: 0, operacoes: ['op_guine_patrulhas'] }))).state;
    expect(withPatrol.theatres.guine.controlo).toBeGreaterThan(noPatrol.theatres.guine.controlo);
    expect(withPatrol.theatres.guine.guerrilha).toBeLessThan(noPatrol.theatres.guine.guerrilha);
    expect(noPatrol.theatres.guine.guerrilha).toBeGreaterThan(before.guerrilha);
  });

  it('opens the Mozambique front in 1964 and lets Águia sweep the Maconde plateau', () => {
    const playTo1965 = (): GameState => {
      let s = startPrologue(createInitialState());
      s = enterScenes(s, -1);
      s = runScenes(s, {});
      for (let t = 0; t < 13; t++) {
        s = enterScenes(s, t);
        let guard = 0;
        while (s.phase === 'scene') {
          const scene = currentScene(s);
          if (!scene) throw new Error('no scene');
          const pick =
            scene.id === 't11_chai' ? 'reforcar' : scene.id === 't13_aguia' ? 'aldeamentos' : scene.choices[0].id;
          s = chooseOption(s, pick);
          s = advanceScene(s);
          if (++guard > 60) throw new Error('scene loop stuck');
        }
        expect(s.phase).toBe('warroom');
        const o = withAnswers(s, historicalOrders(t, s));
        s = afterReport(resolveTurn(s, o).state);
        while (s.phase === 'theatre') s = nextTheatreCue(s);
      }
      expect(s.phase).toBe('briefing');
      expect(s.turn).toBe(13);
      s = enterScenes(s, 13);
      let guard = 0;
      while (s.phase === 'scene') {
        const scene = currentScene(s);
        if (!scene) throw new Error('no scene');
        s = chooseOption(s, scene.id === 't13_aguia' ? 'aldeamentos' : scene.choices[0].id);
        s = advanceScene(s);
        if (++guard > 60) throw new Error('scene loop stuck');
      }
      expect(s.phase).toBe('warroom');
      return s;
    };
    const base = playTo1965();
    expect(base.theatres.mocambique.guerrilha).toBeGreaterThan(4);
    const noAguia = resolveTurn(base, withAnswers(base, orders({ contingente: 0, operacoes: [] }))).state;
    const aguia = resolveTurn(base, withAnswers(base, orders({ contingente: 0, operacoes: ['op_aguia'] }))).state;
    expect(aguia.theatres.mocambique.controlo).toBeGreaterThan(noAguia.theatres.mocambique.controlo);
    expect(aguia.flags.aguiaFeita).toBe(true);
    expect(noAguia.theatres.mocambique.guerrilha).toBeGreaterThan(base.theatres.mocambique.guerrilha - 0.1);
  });

  it('aligns the 1968 successor with the record and funds the IT tax', () => {
    const base = createInitialState();
    expect(computeSuccessor(base, 'guerra')).toBe('caetano');
    expect(computeSuccessor(base, 'golpe')).toBe('deslandes');
    expect(computeSuccessor(base, 'punho')).toBe('nogueira');
    expect(computeSuccessor({ ...base, flags: { consultaNacional1963: true } }, 'abertura')).toBe('caetano');
    expect(computeSuccessor({ ...base, flags: { moreiraMantido: true, consultaNacional1963: true } }, 'abertura')).toBe('moreira');
    expect(computeSuccessor({ ...base, flags: { aconselhouNogueira: true } }, 'abertura')).toBe('nogueira');
    expect(computeSuccessor({ ...base, flags: { aconselhouCaetano: true, moreiraMantido: true, consultaNacional1963: true } }, 'abertura')).toBe('caetano');
    expect(computeSuccessor({ ...base, flags: { aconselhouCaetano: true } }, 'punho')).toBe('caetano');
    expect(computeSuccessor({ ...base, flags: { aconselhouNogueira: true } }, 'golpe')).toBe('deslandes');
    expect(computeSuccessor({ ...base, flags: { aconselhouNogueira: true } }, 'punho')).toBe('nogueira');
    // New scenes record Tomás's explicit nomination directly; old advice flags
    // above remain covered as legacy-save compatibility.
    expect(computeSuccessor({ ...base, flags: { sucessor1968: 'caetano' } }, 'golpe')).toBe('caetano');
    expect(computeSuccessor({ ...base, flags: { sucessor1968: 'moreira' } }, 'golpe')).toBe('moreira');
    // hardAt23 deliberately uses the legacy flags to verify old saves.
    const hardAt23 = {
      ...base,
      phase: 'report' as const,
      turn: 23,
      flags: {
        aconselhouCaetano: true,
        purgas1961: true,
        repressaoEstudantil: true,
        unitarismo: true,
        moreiraDemitido: true,
      },
    };
    expect(interimOutcome(hardAt23)).toBe('punho');
    expect(afterReport(hardAt23).flags.sucessor1968).toBe('caetano');
    expect(afterReport({ ...hardAt23, flags: { ...hardAt23.flags, aconselhouCaetano: false, aconselhouNogueira: true } }).flags.sucessor1968).toBe('nogueira');
    expect(afterReport({ ...hardAt23, flags: { ...hardAt23.flags, aconselhouCaetano: false } }).flags.sucessor1968).toBe('nogueira');
    const collapsed = { ...base, turn: 10, theatres: { ...base.theatres, angola: { ...base.theatres.angola, controlo: 10, guerrilha: 90 } } };
    expect(coupRisk(collapsed)).toBeGreaterThan(coupRisk({ ...base, turn: 10 }));
    expect(baseNet(base)).toBe(BASE_NET);
    expect(baseNet({ ...base, flags: { impostoTransaccoes: true } })).toBe(BASE_NET + 120);
    expect(interimOutcome(base)).toBe('guerra');
  });

  it('honours the alt-event suspension of autonomy in the reform score and ending decision', () => {
    const base = createInitialState();
    const reformFlags = {
      finalEleicoes: true,
      moreiraApoiado: true,
      alfabetizacao: true,
      aberturaUniversitaria: true,
      dialogoOnu: true,
      moreiraMantido: true,
      req_escola_sim: true,
      req_estudantes_sim: true,
      consultaNacional1963: true,
      autonomia1963: true,
      amnistia1963: true,
      req_professores_sim: true,
    };
    const accepted = { ...base, flags: { ...reformFlags, autonomiaAceite: true } };
    expect(reformScore(accepted)).toBe(16);
    expect(computeEndingId(accepted)).toBe('democracia');
    const suspended = { ...base, flags: { ...reformFlags, autonomiaAceite: true, autonomiaSuspensa: true } };
    expect(reformScore(suspended)).toBe(14);
    expect(computeEndingId(suspended)).toBe('abril');
    const applied = applyEffect(accepted, { flags: { altColonosCeder: true, autonomiaSuspensa: true } });
    expect(applied.flags.autonomiaAceite).toBeUndefined();
    expect(applied.flags.autonomiaSuspensa).toBe(true);
    expect(reformScore(applied)).toBe(14);
    expect(computeEndingId(applied)).toBe('abril');
  });

  it('handles deficit warnings when reserves go negative', () => {
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    s = enterScenes(s, 0);
    s = runScenes(s, {});
    const spent = { ...s, reservas: -2000 };
    const res = resolveTurn(spent, withAnswers(spent, orders({ contingente: 15 })));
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


describe('balance H1 mechanics', () => {
  const warState = (): GameState => {
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    s = enterScenes(s, 0);
    return runScenes(s, {});
  };

  it('prices the Angola contingent with progressive upkeep tiers and caps it', () => {
    expect(troopUpkeepCost(0)).toBe(0);
    expect(troopUpkeepCost(25)).toBe(200);
    expect(troopUpkeepCost(40)).toBe(350);
    expect(troopUpkeepCost(60)).toBe(590);
    expect(troopUpkeepCost(64)).toBe(670);
    expect(MAX_CONTINGENTE_PER_TURN).toBe(15);
    expect(MAX_TROPAS_ANGOLA).toBe(60);
    const s = warState();
    expect(validateOrders(s, withAnswers(s, orders({ contingente: 15 })))).toEqual([]);
    for (const contingente of [20, 30]) {
      expect(validateOrders(s, withAnswers(s, orders({ contingente })))).not.toEqual([]);
    }
    expect(validateOrders(s, withAnswers(s, orders({ contingente: 7 })))).not.toEqual([]);
    const nearCap = { ...s, theatres: { ...s.theatres, angola: { ...s.theatres.angola, tropas: 50 } } };
    expect(validateOrders(nearCap, withAnswers(nearCap, orders({ contingente: 15 }))).some((e) => e.includes('60'))).toBe(true);
    expect(validateOrders(nearCap, withAnswers(nearCap, orders({ contingente: 10 })))).toEqual([]);
    const overCap = { ...s, theatres: { ...s.theatres, angola: { ...s.theatres.angola, tropas: 64 } } };
    expect(validateOrders(overCap, withAnswers(overCap, orders({ contingente: 0 })))).toEqual([]);
  });

  it('keeps every WarRoom stepper order valid for the engine', () => {
    const s = warState();
    let uiValue = 0;
    for (let click = 0; click < 10; click++) {
      uiValue = stepContingente(uiValue, CONTINGENTE_STEP);
      expect(validateOrders(s, withAnswers(s, orders({ contingente: uiValue })))).toEqual([]);
    }
    expect(uiValue).toBe(MAX_CONTINGENTE_PER_TURN);
    expect(stepContingente(uiValue, CONTINGENTE_STEP)).toBe(MAX_CONTINGENTE_PER_TURN);
  });

  it('tracks consecutive deficit quarters, crisis clearance and bankruptcy without a death spiral', () => {
    const s = warState();
    const flags: Record<string, number | string | boolean> = {};
    for (let quarter = 1; quarter <= 3; quarter++) {
      const deficitState: GameState = {
        ...s,
        phase: 'warroom',
        turn: 0,
        reservas: -2100,
        flags: { ...flags },
      };
      const res = resolveTurn(deficitState, withAnswers(deficitState, orders({ contingente: 0 }), 'nao'));
      expect(res.state.reservas).toBeLessThan(-1000);
      expect(res.state.flags.deficitQuarters).toBe(quarter);
      if (quarter < 3) expect(res.state.flags.criseTesouro).toBeUndefined();
      else {
        expect(res.state.flags.criseTesouro).toBe(true);
        expect(res.state.flags.criseFinanceiraHist).toBe(true);
        expect(isBankrupt(res.state)).toBe(true);
        expect(res.report.warnings.some((w) => w.includes('crise'))).toBe(true);
      }
      expect(res.report.warnings.some((w) => w.includes('trimestre consecutivo'))).toBe(true);
      flags.deficitQuarters = res.state.flags.deficitQuarters as number;
      flags.criseTesouro = res.state.flags.criseTesouro as boolean;
      flags.criseFinanceiraHist = res.state.flags.criseFinanceiraHist as boolean;
    }
    const clearedState: GameState = {
      ...s,
      phase: 'warroom',
      turn: 0,
      reservas: 2000,
      flags: { criseTesouro: true, criseFinanceiraHist: true, deficitQuarters: 3 },
    };
    const cleared = resolveTurn(clearedState, withAnswers(clearedState, orders({ contingente: 0 }), 'nao'));
    expect(cleared.state.flags.criseTesouro).toBeUndefined();
    expect(cleared.state.flags.criseFinanceiraHist).toBe(true);
    expect(cleared.state.flags.deficitQuarters).toBe(0);
    expect(isBankrupt(cleared.state)).toBe(false);
    const deepDebt = { ...clearedState, reservas: -4500, flags: {} };
    expect(isBankrupt(deepDebt)).toBe(true);
    expect(debtSeverity(deepDebt)).toBeGreaterThan(0.5);
    expect(coupRisk({ ...s, reservas: -100, flags: { deficitQuarters: 2 } })).toBeGreaterThan(
      coupRisk({ ...s, reservas: 100, flags: {} }),
    );
  });

  it('applies survived-deficit arrears to war effort and keeps other theatres independent of Angola troops', () => {
    const base = {
      tropas: 25,
      comando: 60,
      equipamento: 40,
      controlo: 70,
      guerrilha: 30,
      apoio: 50,
      ramos: { exercito: 60, forcaAerea: 20, fuzileiros: 20 },
      doutrina: { mobilidade: 40, ocupacao: 40, psicossocial: 20 },
      ops: [],
      turn: 10,
      flags: {},
      r1: 1,
      r2: 1,
      r3: 1,
    };
    const noArrears = resolveAngolaWar({ ...base, arrears: 0 });
    const deepArrears = resolveAngolaWar({ ...base, arrears: 4 });
    expect(deepArrears.effort).toBeCloseTo(noArrears.effort * 0.76, 6);
    const passiveState = {
      ...warState(),
      turn: 6,
      theatres: { ...warState().theatres, angola: { ...warState().theatres.angola, tropas: 5 } },
    };
    const passive = resolveTurn(passiveState, withAnswers(passiveState, orders({ contingente: 0 }), 'nao'));
    const deployedState = {
      ...warState(),
      turn: 6,
      theatres: { ...warState().theatres, angola: { ...warState().theatres.angola, tropas: 40 } },
    };
    const deployed = resolveTurn(deployedState, withAnswers(deployedState, orders({ contingente: 15 }), 'nao'));
    expect(deployed.state.theatres.guine).toEqual(passive.state.theatres.guine);
    expect(deployed.state.theatres.mocambique).toEqual(passive.state.theatres.mocambique);
  });

  it('scales legacy request costs x1.5 to 5 and keeps every numeric label/summary coherent', () => {
    const legacy = REQUESTS.filter((r) => r.turn < 30);
    let maxTotal = 0;
    let firstTotal = 0;
    let minTotal = 0;
    for (const req of legacy) {
      const costs = req.options.map((o) => o.cost);
      maxTotal += Math.max(...costs);
      firstTotal += costs[0];
      minTotal += Math.min(...costs);
      for (const opt of req.options) {
        expect(opt.cost % 5).toBe(0);
        const labelMatch = opt.label.match(/(\d+)\s+milhares/);
        if (labelMatch) expect(Number(labelMatch[1]), `${req.id}:${opt.id} label`).toBe(opt.cost);
      }
      const summaryMatch = req.summary.match(/(\d+)\s+milhares/);
      if (summaryMatch) expect(Number(summaryMatch[1]), `${req.id} summary`).toBe(Math.max(...costs));
    }
    expect(maxTotal).toBe(5315);
    expect(firstTotal).toBe(5315);
    expect(minTotal).toBe(0);
    for (const req of REQUESTS.filter((r) => r.turn >= 30)) {
      for (const opt of req.options) expect(opt.cost).toBe(0);
    }
  });

  it('credits counter-insurgency operations and records coercion for PREC politics', () => {
    const base = { ...warState(), flags: {} };
    expect(counterInsurgencyCredit(base)).toBe(0);
    const ci = {
      ...base,
      flags: { aldeamentos: true, africanizacao: true, guinePatrulhasFeita: true, sectorF: true, sanzalasFeita: true },
    };
    expect(counterInsurgencyCredit(ci)).toBe(4);
    expect(counterInsurgencyCredit({ ...base, flags: { sanzalasFeita: true } })).toBe(1);
    expect(reformScore(ci)).toBeGreaterThan(reformScore(base));
    expect(coercionRecord(base)).toBe(0);
    const coercive = {
      ...base,
      flags: { maroscaFeita: true, comandosFeito: true, marVerdeExposto: true },
    };
    expect(coercionRecord(coercive)).toBe(3);
    const collapsed = {
      ...base,
      theatres: { ...base.theatres, angola: { ...base.theatres.angola, controlo: 12, guerrilha: 90 } },
    };
    expect(warCollapseScore(collapsed)).toBeGreaterThan(0.2);
    expect(isMilitaryCollapsed(collapsed)).toBe(true);
    expect(legacyLegitimacy(collapsed)).toBeLessThan(legacyLegitimacy(base));
  });
});

  it('exposes expected scene ids per turn', () => {    expect(SCENES.filter((s) => s.turn === -1)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 0)).toHaveLength(4);
    expect(SCENES.filter((s) => s.turn === 1)).toHaveLength(4);
    expect(SCENES.filter((s) => s.turn === 2)).toHaveLength(4);
    expect(SCENES.filter((s) => s.turn === 3)).toHaveLength(4);
    expect(SCENES.filter((s) => s.turn === 4)).toHaveLength(5);
    expect(SCENES.filter((s) => s.turn === 5)).toHaveLength(4);
    expect(SCENES.filter((s) => s.turn === 6)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 7)).toHaveLength(3);
    expect(SCENES.filter((s) => s.turn === 8)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 9)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 10)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 11)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 12)).toHaveLength(3);
    expect(SCENES.filter((s) => s.turn === 13)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 14)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 15)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 16)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 17)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 18)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 19)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 20)).toHaveLength(3);
    expect(SCENES.filter((s) => s.turn === 21)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 22)).toHaveLength(3);
    expect(SCENES.filter((s) => s.turn === 23)).toHaveLength(2);
    expect(SCENES.filter((s) => s.turn === 24)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 25)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 26)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 27)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 28)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 29)).toHaveLength(1);
    expect(SCENES.filter((s) => s.turn === 1).every((s) => !s.when)).toBe(true);
    // a fresh turn keeps briefing phase
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    expect(s.phase).toBe('briefing');
    expect(beginTurn(s, 0).phase).toBe('briefing');
  });
});
