import { runProfile } from './engine-runner';
import { REFORM_PICKS } from './profiles';
const base = runProfile({
  name: 'reform+refuse-all+passive war + moderate PREC',
  picks: { ...REFORM_PICKS, p30_junta: 'governo_moderado', p30_majoria_silencio: 'compromisso_belém', p31_onze_marco: 'moderar_11_marco', p31_pacto_eleicoes: 'pacto_eleicoes', p32_constituinte: 'respeitar_urnas', p32_descolonizacao: 'integrar', p33_verao_quente: 'defender_legalidade', p33_25_novembro: 'nove_vitoria', p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976', prec_restauracao: 'republica_legal', prec_ordem_conservadora: 'pacto_norte_alt', prec_republica_popular: 'conter_radicais', prec_guerra_civil: 'unidade_nacional' },
  answerRule: 'last', contingente: () => 0, ops: 'none',
});
// override PREC answers? answerRule last gives hardline answers; create second with explicit moderate answers
import { MODERATE_PREC_ANSWERS } from './profiles';
const base2 = runProfile({
  name: 'reform+refuse-all+passive war + moderate PREC + moderate answers',
  picks: { ...REFORM_PICKS, p30_junta: 'governo_moderado', p30_majoria_silencio: 'compromisso_belém', p31_onze_marco: 'moderar_11_marco', p31_pacto_eleicoes: 'pacto_eleicoes', p32_constituinte: 'respeitar_urnas', p32_descolonizacao: 'integrar', p33_verao_quente: 'defender_legalidade', p33_25_novembro: 'nove_vitoria', p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976', prec_restauracao: 'republica_legal', prec_ordem_conservadora: 'pacto_norte_alt', prec_republica_popular: 'conter_radicais', prec_guerra_civil: 'unidade_nacional' },
  answers: MODERATE_PREC_ANSWERS, answerRule: 'last', contingente: () => 0, ops: 'none',
});
console.log('probe1:', base.ending, base.arrived, 'reserves', base.reserves, 'risk', base.risk);
console.log('probe2:', base2.ending, base2.arrived, 'reserves', base2.reserves, 'angola', base2.state.theatres.angola.controlo.toFixed(0), base2.state.theatres.angola.guerrilha.toFixed(0));
