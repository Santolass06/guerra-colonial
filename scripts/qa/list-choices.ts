import { SCENES } from '../../src/content/era1961/scenes';
import { ALT_SCENES } from '../../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../../src/content/era1974/altEvents';
const seen = new Set<string>();
for (const s of [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES]) {
  if (seen.has(s.id)) continue; seen.add(s.id);
  console.log(`${s.id} (t${s.turn}, ${s.title}): ${s.choices.map(c => c.id).join(', ')}`);
}
