import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  resolveTurn,
  startPrologue,
  LAST_TURN,
} from '../src/sim/engine';
import type { GameState, Orders } from '../src/sim/types';
import { coupRisk } from '../src/content/era1961/endings';

function runScenes(state: GameState, picks: Record<string, string>): GameState {
  let s = state;
  while (s.phase === 'scene') {
    const scene = currentScene(s)!;
    s = chooseOption(s, picks[scene.id] ?? scene.choices[0].id);
    s = advanceScene(s);
  }
  return s;
}

function play(name: string, picks: Record<string, string>, ordersByTurn: (t: number, s: GameState) => Orders) {
  let s = startPrologue(createInitialState());
  s = enterScenes(s, -1);
  s = runScenes(s, picks);
  console.log(`\n=== ${name} ===`);
  for (let t = 0; t <= LAST_TURN; t++) {
    s = enterScenes(s, t);
    s = runScenes(s, picks);
    const o = ordersByTurn(t, s);
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
    const a = s.theatres.angola;
    const w = res.report.war;
    console.log(
      `T${t}: c=${a.controlo.toFixed(1)} g=${a.guerrilha.toFixed(1)} a=${a.apoio.toFixed(1)} tropas=${a.tropas} eq=${a.equipamento.toFixed(1)} | dead mil=${w.militaresMortos} civ=${w.civisMortos} guer=${w.guerrilhaMortos} | res=${s.reservas.toFixed(0)} met=${Object.values(s.meters).map((v) => v.toFixed(0)).join('/')} risk=${coupRisk(s)}`,
    );
  }
  console.log(`ENDING: ${s.endingId} | total dead: mil=${s.casualties.militares} civ=${s.casualties.civis} guer=${s.casualties.guerrilha}`);
}

const historicalOrders = (t: number, s: GameState): Orders => ({
  ...emptyOrders(),
  alloc: { reforcos: 200, desenvolvimento: 150, educacao: 100, propaganda: 200, diplomacia: 150 },
  contingente: t === 0 ? 15 : t === 1 || t === 2 || t === 3 || t === 4 ? 5 : 0,
  doutrina: t >= 3 ? 'ocupacao' : 'movel',
  operacao: t === 1 ? 'op_norte' : t === 4 ? 'op_fronteira' : null,
});

const maxMil = (t: number, s: GameState): Orders => ({
  ...emptyOrders(),
  alloc: { reforcos: 500, desenvolvimento: 100, educacao: 0, propaganda: 100, diplomacia: 100 },
  contingente: t === 0 ? 20 : t <= 3 ? 10 : 0,
  doutrina: 'movel',
  operacao: t === 1 ? 'op_norte' : t === 4 ? 'op_fronteira' : null,
});

const neglect = (t: number, s: GameState): Orders => ({
  ...emptyOrders(),
  alloc: { reforcos: 0, desenvolvimento: 0, educacao: 200, propaganda: 300, diplomacia: 300 },
  contingente: 0,
  doutrina: 'psicossocial',
  operacao: null,
});

const balanced = (t: number, s: GameState): Orders => ({
  ...emptyOrders(),
  alloc: { reforcos: 250, desenvolvimento: 200, educacao: 150, propaganda: 100, diplomacia: 100 },
  contingente: t === 0 ? 10 : t <= 3 ? 5 : 0,
  doutrina: 'ocupacao',
  operacao: t === 1 ? 'op_norte' : t === 4 ? 'op_fronteira' : null,
});

play('historical', {}, historicalOrders);
play('maxMilitary', {}, maxMil);
play('neglect', {}, neglect);
play('balanced', {}, balanced);
