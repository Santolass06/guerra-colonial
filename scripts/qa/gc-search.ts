import { runProfile, summarize, type Profile } from './engine-runner';

const REFORM_BASE: Record<string, string> = {
  p_santa_maria: 'silencio', t0_cassanje: 'inspeccao', t0_marco: 'forca', t0_abrilada: 'assume',
  t1_chegada: 'locais', t1_onu: 'dialogo', t2_goa: 'poupar', t2_balanco: 'franqueza',
  t3_estudantes: 'recuar', t3_reformas: 'apoiar', t4_estudos: 'alfabetizar', t4_guerra: 'angolanos',
  t5_conselho: 'autonomia', t5_moreira: 'manter', t6_tite: 'reforcar', t7_oua: 'contactos',
  t7_declaracao: 'consulta', t8_resolucao_183: 'amnistia', t9_tridente: 'aprovar', t10_comando_bissau: 'quadricula',
  t11_chai: 'dialogo', t12_delgado: 'inquerito', t12_orgulhosamente: 'abertura', t13_aguia: 'aldeamentos',
  t14_udi: 'aderir', t15_unita: 'reforcar_leste', t16_recrutas: 'recrutar', t17_226: 'gesto',
  t18_emigracao: 'legalizar', t19_igreja: 'dialogo', t20_tete: 'dialogo', t20_cheias: 'brigadas',
  t22_spinola: 'apoiar', t22_queda: 'delegar', t23_cadeira_vazia: 'caetano', t24_primavera: 'abertura',
  t25_grandes_operacoes: 'negociar', t26_lei_3_71: 'autonomia_real', t27_senghor: 'negociar',
  t28_cerco: 'reformar_carreira', t29_abril: 'eleicoes',
  priv_t0: 'cozinha', priv_t1: 'caminhada', priv_t2: 'falar_goa', priv_t3: 'semana', priv_t4: 'despedida', priv_t5: 'ceia',
};

const CANDIDATES: { name: string; picks: Record<string, string>; answers?: Record<string, string> }[] = [
  {
    name: 'gc-A: alt ordem conservadora -> ordem_restaurada + mobilizar esquerda',
    picks: {
      ...REFORM_BASE,
      // turn 30
      p30_junta: 'governo_moderado', p30_majoria_silencio: 'apoiar_spinola',
      // turn 31
      p31_onze_marco: 'moderar_11_marco', p31_pacto_eleicoes: 'eleicoes_sem_pacto',
      // turn 32
      p32_constituinte: 'respeitar_urnas', p32_descolonizacao: 'aquartelar',
      // turn 33
      p33_verao_quente: 'mobilizar_esquerda', p33_25_novembro: 'nove_vitoria',
      // turn 34
      p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976',
      prec_ordem_conservadora: 'ordem_restaurada',
      prec_restauracao: 'republica_legal',
      prec_republica_popular: 'conter_radicais',
      prec_guerra_civil: 'unidade_nacional',
    },
    answers: {
      req_prec_pcp: 'tolerar', req_prec_descolonizacao: 'negociar', req_prec_seguranca: 'limitar',
      req_prec_economia: 'moderar', req_prec_resultados: 'governar_ps', req_prec_retornados: 'campos',
      req_prec_verao: 'legalidade', req_prec_norte: 'proteger_igreja', req_prec_constituicao: 'compromisso',
      req_prec_presidencia: 'eleicoes',
    },
  },
  {
    name: 'gc-B: alt ordem conservadora -> ordem_restaurada + mobilizar + norte pacto_norte',
    picks: {
      ...REFORM_BASE,
      p30_junta: 'governo_moderado', p30_majoria_silencio: 'apoiar_spinola',
      p31_onze_marco: 'moderar_11_marco', p31_pacto_eleicoes: 'pacto_eleicoes',
      p32_constituinte: 'respeitar_urnas', p32_descolonizacao: 'aquartelar',
      p33_verao_quente: 'mobilizar_esquerda', p33_25_novembro: 'nove_vitoria',
      p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976',
      prec_ordem_conservadora: 'ordem_restaurada',
      prec_restauracao: 'republica_legal',
      prec_republica_popular: 'conter_radicais',
      prec_guerra_civil: 'unidade_nacional',
    },
    answers: {
      req_prec_pcp: 'excluir', req_prec_descolonizacao: 'reter', req_prec_seguranca: 'dissolver',
      req_prec_economia: 'travar', req_prec_resultados: 'governar_ps', req_prec_retornados: 'campos',
      req_prec_verao: 'mobilizar', req_prec_norte: 'proteger_igreja', req_prec_constituicao: 'compromisso',
      req_prec_presidencia: 'eleicoes',
    },
  },
  {
    name: 'gc-C: alt guerra civil -> lei_marcial (boost conservative currents)',
    picks: {
      ...REFORM_BASE,
      p30_junta: 'governo_moderado', p30_majoria_silencio: 'apoiar_spinola',
      p31_onze_marco: 'nacionalizar', p31_pacto_eleicoes: 'eleicoes_sem_pacto',
      p32_constituinte: 'partilhar_poder', p32_descolonizacao: 'aquartelar',
      p33_verao_quente: 'estado_sitio', p33_25_novembro: 'negociar_25',
      p34_constituicao: 'constituicao_compromisso', p34_eleicoes_1976: 'eleicoes_1976',
      prec_guerra_civil: 'lei_marcial', prec_ordem_conservadora: 'ordem_restaurada',
      prec_restauracao: 'republica_legal', prec_republica_popular: 'conter_radicais',
    },
    answers: {
      req_prec_pcp: 'incluir', req_prec_descolonizacao: 'reter', req_prec_seguranca: 'apoiar',
      req_prec_economia: 'aprofundar', req_prec_resultados: 'partilhar', req_prec_retornados: 'campos',
      req_prec_verao: 'emergencia', req_prec_norte: 'proteger_igreja', req_prec_constituicao: 'compromisso',
      req_prec_presidencia: 'tutela',
    },
  },
];

for (const c of CANDIDATES) {
  const p: Profile = { name: c.name, picks: c.picks, answers: c.answers ?? {}, answerRule: 'cheapest' };
  try {
    const r = runProfile(p);
    console.log(summarize(r));
    console.log('  prec sentiments:', JSON.stringify(r.state.sentiments));
  } catch (e) {
    console.log('ERROR', c.name, (e as Error).message);
  }
}
