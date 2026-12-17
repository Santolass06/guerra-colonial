import { mkdirSync, writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, nextTheatreCue, resolveTurn, startPrologue, validateOrders, PREC_START_TURN, guidedOrdersFor,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { isValidGameState } from '../../src/sim/persist';
import { runProfile } from './engine-runner';
import { REFORM_PICKS, ARRIVAL_PICKS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS } from './profiles';
import type { GameState } from '../../src/sim/types';

const OUT = '/tmp/opencode/qa-p4/saves';
mkdirSync(OUT, { recursive: true });
function save(name: string, state: GameState) {
  if (!isValidGameState(state)) throw new Error(`invalid state for ${name}: ${state.phase} t${state.turn}`);
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(state));
  console.log(`saved ${name}: phase=${state.phase} turn=${state.turn} ending=${state.endingId} guided=${Boolean(state.guided)}`);
}
function runScenes(st: GameState, picks: Record<string, string>): GameState {
  let s = st; let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const pick = picks[sc.id] ?? ids[0];
    s = chooseOption(s, ids.includes(pick) ? pick : ids[0]);
    s = advanceScene(s);
    if (++guard > 80) throw new Error('scene loop');
  }
  return s;
}

// warroom_t0
{
  let s = startPrologue(createInitialState(1961));
  s = enterScenes(s, -1); s = runScenes(s, REFORM_PICKS);
  s = enterScenes(s, 0); s = runScenes(s, REFORM_PICKS);
  if (s.phase !== 'warroom') throw new Error('not warroom t0');
  save('warroom_t0', s);
}

// scene-map
writeFileSync(`${OUT}/scene-map.json`, JSON.stringify(Object.fromEntries([...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES].map((sc) => [sc.title, sc.id])), null, 2));

// Guided save: play guided to turn 0 warroom / and first turns to t1 warroom
{
  let s = startPrologue(createInitialState(1961));
  s = { ...s, guided: true };
  s = enterScenes(s, -1);
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    s = chooseOption(s, sc.choices[0].id); s = advanceScene(s);
  }
  s = enterScenes(s, 0);
  while (s.phase === 'scene') { const sc = currentScene(s)!; s = chooseOption(s, sc.choices[0].id); s = advanceScene(s); }
  if (s.phase !== 'warroom') throw new Error('guided not warroom t0: ' + s.phase);
  save('guided_warroom_t0', s);
  const o0 = guidedOrdersFor(s);
  if (validateOrders(s, o0).length) throw new Error('guided t0 invalid');
  let r = afterReport(resolveTurn(s, o0).state);
  while (r.phase === 'theatre') r = nextTheatreCue(r);
  save('guided_briefing_t1', r);
}
