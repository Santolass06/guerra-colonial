import { EN_SCENES, EN_REQUESTS, EN_BRIEFINGS, EN_OPERATIONS, EN_ENDINGS, EN_SUCCESSORS } from '../../src/content/era1961/en';
import { REQUESTS, requestsForTurn } from '../../src/content/era1961/requests';
import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
import { OPERATIONS } from '../../src/content/era1961/operations';
import { PREC_ENDING_IDS } from '../../src/content/era1974/endings';
import { getEnding } from '../../src/content/era1961/endings';
import { createInitialState } from '../../src/sim/engine';

console.log('EN_SCENES keys:', Object.keys(EN_SCENES));
console.log('EN_OPERATIONS keys:', Object.keys(EN_OPERATIONS).length, 'of', OPERATIONS.length);
console.log('EN_ENDINGS keys:', Object.keys(EN_ENDINGS));
console.log('PREC endings missing from EN_ENDINGS:', PREC_ENDING_IDS.filter((id) => !(id in EN_ENDINGS)));
console.log('EN_SUCCESSORS:', Object.keys(EN_SUCCESSORS));
console.log('EN_BRIEFINGS turns:', Object.keys(EN_BRIEFINGS).map(Number).sort((a, b) => a - b).join(','));
const missingReq = REQUESTS.filter((r) => !(r.id in EN_REQUESTS));
console.log(`EN_REQUESTS: ${Object.keys(EN_REQUESTS).length}/${REQUESTS.length}; missing (${missingReq.length}):`, missingReq.map((r) => `t${r.turn}:${r.id}`).join(', '));
console.log('Per-turn translated requests:', Array.from({ length: 35 }, (_, t) => {
  const rs = requestsForTurn(t);
  return `${t}:${rs.filter((r) => r.id in EN_REQUESTS).length}/${rs.length}`;
}).join(' '));
const allScenes = [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES];
const uniqueScenes = [...new Map(allScenes.map((s) => [s.id, s])).values()];
console.log('Scenes without EN:', uniqueScenes.filter((s) => !(s.id in EN_SCENES)).length, 'of', uniqueScenes.length);

// ending extra seeds/paragraphs comparison PT vs EN
const state = createInitialState();
const st = { ...state, flags: { precChegada: 'abril', precPcpNoGoverno: true, maroscaFeita: true, maroscaExposta: true, noGordioFeito: true, marVerdeFeito: true, sucessor1968: 'moreira', negociacao1972: true } };
for (const id of ['abril', 'acordo', 'democracia', 'democracia1976', 'republica-popular', 'ordem-conservadora', 'guerra-civil', 'presidencialismo-spinolista'] as const) {
  const pt = getEnding(id as any, st as any);
  const en = (EN_ENDINGS as any)[id];
  console.log(`ending ${id}: PT paragraphs=${pt.paragraphs.length} seeds=${pt.seeds.length} | EN paragraphs=${en.paragraphs.length} seeds=${en.seeds.length}`);
}
