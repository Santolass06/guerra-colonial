import { writeFileSync } from 'node:fs';
import { runProfile } from './engine-runner';
import { ARRIVAL_PICKS, MODERATE_PREC_PICKS, MODERATE_PREC_ANSWERS } from './profiles';
import { getEnding } from '../../src/content/era1961/endings';

const r = runProfile({
  name: 'T11 ordem-conservadora with democracia arrival',
  picks: { ...ARRIVAL_PICKS.democracia, ...MODERATE_PREC_PICKS, p34_constituicao: 'constituicao_revisao' },
  answers: { ...MODERATE_PREC_ANSWERS, req_escola: 'sim', req_estudantes: 'sim', req_prec_constituicao: 'revisao' },
  answerRule: 'cheapest',
});
console.log('ending', r.ending, 'arrived', r.arrived, 'precChegada', r.state.flags.precChegada, 'seeds tail', getEnding(r.ending as never, r.state).seeds.slice(3));
if (r.ending !== 'ordem-conservadora' || r.state.flags.precChegada !== 'democracia') throw new Error(`unexpected ${r.ending}/${String(r.state.flags.precChegada)}`);
writeFileSync('/tmp/opencode/qa-p3/saves/ending_ordem_democracia.json', JSON.stringify(r.state));
