import { readFileSync, writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, createInitialState, currentScene, emptyOrders,
  enterScenes, nextTheatreCue, resolveTurn, startPrologue, validateOrders,
} from '../../src/sim/engine';
import { isValidGameState } from '../../src/sim/persist';
import { requestsForTurn } from '../../src/content/era1961/requests';
import type { GameState, Orders } from '../../src/sim/types';

const OUT = '/tmp/opencode/qa-saves';
const natural = JSON.parse(readFileSync(`${OUT}/natural-run.json`, 'utf8')) as {
  picks: Record<string, string>; answers: Record<string, string>;
};

function playScenes(s0: GameState): GameState {
  let s = s0; let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const want = natural.picks[sc.id];
    s = chooseOption(s, want && ids.includes(want) ? want : ids[0]);
    s = advanceScene(s);
    if (++guard > 80) throw new Error('scene loop');
  }
  return s;
}

const targets = [9, 25];
let s = startPrologue(createInitialState(1961));
s = enterScenes(s, -1); s = playScenes(s);
for (let t = 0; t <= 29; t++) {
  s = enterScenes(s, t); s = playScenes(s);
  if (s.phase !== 'warroom') throw new Error(`expected warroom t${t} got ${s.phase}`);
  if (targets.includes(t)) {
    const copy = JSON.parse(JSON.stringify(s)) as GameState;
    if (!isValidGameState(copy)) throw new Error(`invalid save at t${t}`);
    writeFileSync(`${OUT}/warroom_t${t}.json`, JSON.stringify(copy));
    console.log(`saved warroom_t${t}: reservas=${s.reservas} internacional=${s.meters.internacional.toFixed(1)} secretFunds=${s.secretFunds} angola=${JSON.stringify(s.theatres.angola)} guine=${JSON.stringify(s.theatres.guine)}`);
    if (t === 25) {
      const low = JSON.parse(JSON.stringify(copy)) as GameState;
      low.meters.internacional = 30;
      writeFileSync(`${OUT}/warroom_t25_lowint.json`, JSON.stringify(low));
      console.log('saved warroom_t25_lowint (internacional forced to 30 for blocked-funding UI test)');
      const valid = JSON.parse(JSON.stringify(copy)) as GameState;
      valid.meters.internacional = 45;
      writeFileSync(`${OUT}/warroom_t25_hiint.json`, JSON.stringify(valid));
      console.log('saved warroom_t25_hiint (internacional forced to 45 for estrangeiro UI test)');
    }
  }
  const o: Orders = emptyOrders();
  for (const r of requestsForTurn(t)) o.answers[r.id] = natural.answers[r.id] ?? r.options[0].id;
  if (t < 30) o.contingente = t === 0 ? 15 : t === 1 ? 5 : 0;
  const errs = validateOrders(s, o);
  if (errs.length) throw new Error(`t${t}: ${errs.join(' ')}`);
  s = afterReport(resolveTurn(s, o).state);
  while (s.phase === 'theatre') s = nextTheatreCue(s);
}
