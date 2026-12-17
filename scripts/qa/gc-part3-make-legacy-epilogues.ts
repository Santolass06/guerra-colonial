import { readFileSync, writeFileSync } from 'node:fs';
import {
  advanceScene, afterReport, chooseOption, currentScene, emptyOrders, enterScenes,
  nextTheatreCue, resolveTurn,
} from '../../src/sim/engine';
import { requestsForTurn } from '../../src/content/era1961/requests';
import { isValidGameState } from '../../src/sim/persist';
import type { GameState } from '../../src/sim/types';
import { HARDLINE_PICKS, HARDLINE_ANSWERS } from './profiles';

const DIR = '/tmp/opencode/qa-p3/saves';
function playScenes(s0: GameState, picks: Record<string, string>): GameState {
  let s = s0; let guard = 0;
  while (s.phase === 'scene') {
    const sc = currentScene(s)!;
    const ids = sc.choices.map((c) => c.id);
    const want = picks[sc.id];
    s = chooseOption(s, want && ids.includes(want) ? want : ids[0]);
    s = advanceScene(s);
    if (++guard > 40) throw new Error('scene loop');
  }
  return s;
}
for (const prefix of ['mv_hidden', 'mv_hist']) {
  let s = JSON.parse(readFileSync(`${DIR}/${prefix}_p2.json`, 'utf8')) as GameState;
  s = nextTheatreCue(s); // briefing 27
  let guard = 0;
  while (s.phase !== 'epilogue' && guard++ < 20) {
    const t = s.turn;
    if (s.phase === 'briefing') { s = enterScenes(s, t); s = playScenes(s, HARDLINE_PICKS); }
    if (s.phase === 'epilogue') break;
    if (s.phase === 'warroom') {
      const o = emptyOrders();
      for (const r of requestsForTurn(t)) o.answers[r.id] = HARDLINE_ANSWERS[r.id] ?? r.options[r.options.length - 1].id;
      if (t < 30) o.contingente = 0;
      const res = resolveTurn(s, o);
      s = afterReport(res.state);
      while (s.phase === 'theatre') s = nextTheatreCue(s);
      continue;
    }
    throw new Error(`${prefix}: unexpected ${s.phase} t${s.turn}`);
  }
  if (s.phase !== 'epilogue' || (s.endingId !== 'punho' && s.endingId !== 'junta')) throw new Error(`${prefix}: ended ${s.phase}/${s.endingId}`);
  if (!isValidGameState(s)) throw new Error(`${prefix}: invalid epilogue state`);
  writeFileSync(`${DIR}/${prefix}_epilogue_legacy.json`, JSON.stringify(s));
  console.log(`${prefix}_epilogue_legacy: ending=${s.endingId} flags=${Object.keys(s.flags).filter((k) => k.startsWith('marVerde'))}`);
}
