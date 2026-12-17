import { writeFileSync } from 'node:fs';
import { advanceScene, chooseOption, createInitialState, currentScene, enterScenes, startPrologue } from '../../src/sim/engine';
import { REFORM_PICKS } from './profiles';
import { isValidGameState } from '../../src/sim/persist';
let s = startPrologue(createInitialState(1961));
s = enterScenes(s, -1);
while (s.phase === 'scene') {
  const sc = currentScene(s)!;
  const pick = REFORM_PICKS[sc.id] && sc.choices.some((c) => c.id === REFORM_PICKS[sc.id]) ? REFORM_PICKS[sc.id] : sc.choices[0].id;
  s = chooseOption(s, pick);
  s = advanceScene(s);
}
s = enterScenes(s, 0);
while (s.phase === 'scene') {
  const sc = currentScene(s)!;
  const pick = REFORM_PICKS[sc.id] && sc.choices.some((c) => c.id === REFORM_PICKS[sc.id]) ? REFORM_PICKS[sc.id] : sc.choices[0].id;
  s = chooseOption(s, pick);
  s = advanceScene(s);
}
if (s.phase !== 'warroom' || !isValidGameState(s)) throw new Error(`unexpected ${s.phase}`);
writeFileSync('/tmp/opencode/qa-p3/saves/warroom_t0.json', JSON.stringify(s));
console.log('saved warroom_t0', s.turn, s.phase);
