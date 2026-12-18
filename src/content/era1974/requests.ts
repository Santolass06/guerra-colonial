import type { RequestDef, DelayedLetter } from '../era1961/requests';

const CARTA_SOARES_PAZ: DelayedLetter = {
  title: 'Argel e Lusaka: a assinatura',
  from: 'Mário Soares',
  role: 'Ministro dos Negócios Estrangeiros',
  portrait: 'soares',
  paragraphs: [
    'Senhor Presidente, os acordos com o PAIGC e a FRELIMO foram assinados. A guerra colonial acabou por uma mesa de negociações, não por uma vitória militar.',
    'As independências têm datas marcadas. A partir de agora, o que se decide em Lisboa já não é o Ultramar: é o País que sai de Abril.',
  ],
};

/** Livro VI (PREC) decisions. Cost is always zero: the currency here is political power, not contos. */
export const PREC_REQUESTS: RequestDef[] = [
  // ---------------------------------------------------------------- TURN 30 (1974, Abr–Set)
  {
    id: 'req_prec_pcp',
    turn: 30,
    kind: 'politica',
    from: 'Francisco da Costa Gomes',
    role: 'Presidente da República',
    portrait: 'costagomes',
    title: 'O PCP no Governo provisório?',
    summary: 'Decidir se o primeiro Governo provisório inclui ministros comunistas.',
    letter: [
      'Senhor Presidente, a revolução tem de se governar. O Partido Comunista exige entrar no Governo; parte do MFA e das ruas apoia-o, mas os militares moderados e a Igreja vêem nisso a porta aberta à subversão.',
      'Incluir o PCP dá à revolução uma base operária e evita que os comunistas fiquem como oposição permanente. Excluí-lo tranquiliza o centro e a direita, mas atira para a rua quem tem a maior organização do País.',
    ],
    options: [
      {
        id: 'incluir',
        label: 'Incluir o PCP no Governo provisório',
        cost: 0,
        effects: {
          meters: { autoridade: 1, opiniao: 1 },
          sentiments: { republicanos: 2, comunistas: 5, conservadores: -3, catolicos: -2 },
          flags: { precPcpNoGoverno: true },
        },
        consequence: {
          delay: 1,
          effects: { sentiments: { comunistas: 1, republicanos: 1 } },
          letter: {
            title: 'O Governo incluiu o PCP',
            from: 'Francisco da Costa Gomes',
            role: 'Presidente da República',
            portrait: 'costagomes',
            paragraphs: [
              'Senhor Presidente, o Governo tomou posse com ministros comunistas. A esquerda saiu à rua a aplaudir; os quartéis moderados e a imprensa católica falam de alarme.',
              'A revolução fica mais forte à esquerda e mais desconfiada à direita. É o preço de governar com quem tem organização nas fábricas.',
            ],
          },
        },
      },
      {
        id: 'excluir',
        label: 'Formar Governo sem o PCP',
        cost: 0,
        effects: {
          meters: { ordem: 1, autoridade: 0.5 },
          sentiments: { conservadores: 4, catolicos: 2, comunistas: -5, republicanos: -1 },
          flags: { precPcpFora: true },
        },
      },
      {
        id: 'tolerar',
        label: 'Aceitar o PCP fora do Governo, com garantias',
        cost: 0,
        effects: {
          meters: { autoridade: 0.5 },
          sentiments: { comunistas: -2, republicanos: 2, conservadores: 1 },
          flags: { precPcpTolerado: true },
        },
      },
    ],
  },
  {
    id: 'req_prec_descolonizacao',
    turn: 30,
    kind: 'politica',
    from: 'Mário Soares',
    role: 'Ministro dos Negócios Estrangeiros',
    portrait: 'soares',
    title: 'Argel e Lusaka: negociar já?',
    summary: 'Reconhecer o direito à independência e negociar imediatamente com o PAIGC e a FRELIMO.',
    letter: [
      'Senhor Presidente, a Lei 7/74 reconhece às províncias o direito à autodeterminação e independência. O PAIGC e a FRELIMO querem negociar; esperar só dá tempo aos colonos e aos generais para organizarem a resistência.',
      'Negociar depressa dá a Portugal uma descolonização pacífica e principal liderança moral na nova África. Adiar em nome de um referendo ou de garantias para os portugueses prolonga a guerra e envenena a relação com os novos Estados.',
    ],
    options: [
      {
        id: 'negociar',
        label: 'Negociar imediatamente com o PAIGC e a FRELIMO',
        cost: 0,
        effects: {
          meters: { internacional: 3, autoridade: 1 },
          sentiments: { republicanos: 2, conservadores: -3, retornados: -2 },
          flags: { precArgelLusaka: true },
        },
        consequence: {
          delay: 1,
          effects: { meters: { internacional: 1, opiniao: 1 } },
          letter: CARTA_SOARES_PAZ,
        },
      },
      {
        id: 'referendo',
        label: 'Consultar as populações antes de negociar',
        cost: 0,
        effects: {
          meters: { internacional: -2, autoridade: -1 },
          sentiments: { retornados: 3, conservadores: 2, republicanos: -1 },
          flags: { precReferendoUltramar: true },
        },
      },
      {
        id: 'reter',
        label: 'Reter as províncias até haver garantias para os portugueses',
        cost: 0,
        effects: {
          meters: { internacional: -3, ordem: -1 },
          sentiments: { retornados: 5, conservadores: 3, comunistas: -2, republicanos: -2 },
          flags: { precReterUltramar: true },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 31 (1974 Out–1975 Mar)
  {
    id: 'req_prec_seguranca',
    turn: 31,
    kind: 'politica',
    from: 'Otelo Saraiva de Carvalho',
    role: 'Comandante do COPCON',
    portrait: 'otelo',
    title: 'O COPCON e a ordem nas ruas',
    summary: 'Definir o papel da força militar popular de Otelo na segurança da revolução.',
    letter: [
      'Senhor Presidente, o COPCON é a força que o povo reconhece nas ruas. Sem ele, os grupos armados da direita e os provocadores tomam conta das cidades; com ele, a ordem da revolução é a ordem dos trabalhadores.',
      'O Conselho da Revolução e os oficiais moderados pedem que o COPCON fique sob comando único. Decida: dar-lhe meios e iniciativa, submetê-lo ao Conselho ou dissolver as forças irregulares.',
    ],
    options: [
      {
        id: 'apoiar',
        label: 'Dar ao COPCON meios e iniciativa',
        cost: 0,
        effects: {
          meters: { ordem: 1, exercito: -0.5 },
          sentiments: { comunistas: 5, conservadores: -3, republicanos: -1 },
          flags: { precCopconApoiado: true },
        },
      },
      {
        id: 'limitar',
        label: 'Submeter o COPCON ao Conselho da Revolução',
        cost: 0,
        effects: {
          meters: { autoridade: 1, ordem: 0.5 },
          sentiments: { republicanos: 3, conservadores: 2, comunistas: -3 },
          flags: { precCopconLimitado: true },
        },
      },
      {
        id: 'dissolver',
        label: 'Dissolver as forças irregulares do COPCON',
        cost: 0,
        effects: {
          meters: { ordem: -1, autoridade: 0.5 },
          sentiments: { conservadores: 4, catolicos: 1, comunistas: -5 },
          flags: { precCopconDissolvido: true },
        },
      },
    ],
  },
  {
    id: 'req_prec_economia',
    turn: 31,
    kind: 'politica',
    from: 'Vasco Gonçalves',
    role: 'Primeiro-Ministro',
    portrait: 'goncalves',
    title: 'Nacionalizar a banca e a indústria?',
    summary: 'Aprofundar as nacionalizações e a reforma agrária ou travar a transformação económica.',
    letter: [
      'Senhor Presidente, depois do 11 de Março a banca está em mãos do Estado e as comissões de trabalhadores pedem mais: a indústria, as seguradoras, as terras do Alentejo. A esquerda diz que a revolução pára se parar a economia; os patrões e a Igreja falam de expropriação e caos.',
      'Nacionalizar e avançar com a reforma agrária dá base material à revolução e cria inimigos poderosos. Moderar com compensações acalma o centro; travar dá tempo à economia mas entrega a rua à esquerda radical.',
    ],
    options: [
      {
        id: 'aprofundar',
        label: 'Nacionalizar a banca e aprofundar a reforma agrária',
        cost: 0,
        effects: {
          meters: { economia: -3, autoridade: 0.5 },
          sentiments: { comunistas: 7, conservadores: -5, catolicos: -2, retornados: 2 },
          flags: { precReformaAgraria: true },
        },
        consequence: {
          delay: 1,
          effects: { meters: { economia: -1 }, sentiments: { comunistas: 1, conservadores: 1 } },
          letter: {
            title: 'A reforma agrária avançou',
            from: 'Vasco Gonçalves',
            role: 'Primeiro-Ministro',
            portrait: 'goncalves',
            paragraphs: [
              'Senhor Presidente, as terras do Alentejo passaram para as cooperativas e as comissões de trabalhadores. Há trigo, há conflitos e há latifundiários a fugir para Espanha.',
              'A economia já não é a mesma: a produção caiu nas grandes explorações, mas ninguém no Governo fala em voltar atrás.',
            ],
          },
        },
      },
      {
        id: 'moderar',
        label: 'Nacionalizar a banca com compensações e travar a reforma agrária',
        cost: 0,
        effects: {
          meters: { economia: 1, autoridade: 0.5 },
          sentiments: { republicanos: 3, conservadores: 1, comunistas: -2 },
          flags: { precReformaModerada: true },
        },
      },
      {
        id: 'travar',
        label: 'Suspender as nacionalizações e a reforma agrária',
        cost: 0,
        effects: {
          meters: { economia: 2, autoridade: 1 },
          sentiments: { conservadores: 5, comunistas: -6, catolicos: 1 },
          flags: { precReformaTravada: true },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 32 (1975, Abr–Jul)
  {
    id: 'req_prec_resultados',
    turn: 32,
    kind: 'politica',
    from: 'Mário Soares',
    role: 'Secretário-Geral do PS',
    portrait: 'soares',
    title: 'O mandato e a Constituinte',
    summary: 'Organizar a representatividade e o caminho para o Governo constitucional, sem antecipar o resultado.',
    letter: [
      'Senhor Presidente, se as eleições de 25 de Abril de 1975 se realizarem, o PS poderá reivindicar o mandato segundo o resultado; se foram adiadas, as assembleias populares terão de assumir essa função. O PPD, o CDS, o PCP e o MFA discordam sobre a forma de legitimar a Constituinte.',
      'Se houver urnas, o Governo constitucional só será formado depois das eleições de 1976; se o sufrágio estiver adiado, o calendário terá de ser revisto. O executivo continua provisional em ambos os casos, e as conquistas de Abril não podem ser apagadas por uma decisão partidária.',
    ],
    options: [
      {
        id: 'governar_ps',
        label: 'Dar prioridade ao sufrágio e preparar o Governo constitucional',
        cost: 0,
        effects: {
          meters: { opiniao: 2, internacional: 1 },
          sentiments: { republicanos: 6, comunistas: -2, conservadores: 1, catolicos: 1 },
          flags: { precGovernoPS: true, precRespeitarEleicoes: true },
        },
        consequence: {
          delay: 1,
          effects: { meters: { opiniao: 1 }, sentiments: { republicanos: 1 } },
          letter: {
            title: 'O sufrágio e o mandato',
            from: 'Mário Soares',
            role: 'Secretário-Geral do PS',
            portrait: 'soares',
            paragraphs: [
              'Senhor Presidente, o Governo dá prioridade ao sufrágio e abre conversações com os partidos democráticos. Se as eleições se realizarem, o mandato do partido mais votado será reconhecido; se foram adiadas, a prioridade será reconstituir uma Constituinte legítima.',
              'O executivo continua provisional. A Constituinte vai escrever a Constituição com os olhos no eleitorado; a formação do Governo constitucional dependerá do calendário eleitoral.',
            ],
          },
        },
      },
      {
        id: 'partilhar',
        label: 'Partilhar o poder com o MFA e o PCP',
        cost: 0,
        effects: {
          meters: { autoridade: -1 },
          sentiments: { comunistas: 3, republicanos: -4, conservadores: -2 },
          flags: { precPartilhaPoder: true },
        },
      },
      {
        id: 'frente_popular',
        label: 'Governo de frente popular com o PCP e a esquerda radical',
        cost: 0,
        effects: {
          meters: { autoridade: -1, opiniao: -1 },
          sentiments: { comunistas: 5, republicanos: -3, conservadores: -4, catolicos: -2 },
          flags: { precFrentePopular: true },
        },
      },
    ],
  },
  {
    id: 'req_prec_retornados',
    turn: 32,
    kind: 'politica',
    from: 'Comissão Nacional dos Retornados',
    role: 'Associação de retornados das províncias',
    portrait: 'retornados',
    title: 'Centenas de milhares a caminho de casa',
    summary: 'Alojamento, trabalho e documentos para quem chega das províncias e de zonas em transição.',
    letter: [
      'Senhor Presidente, chegam todos os dias aviões e navios de Luanda, de Lourenço Marques, de Bissau. Gente que nasceu em África e não conhece Lisboa, que perdeu casa, emprego e país numa semana. As estimativas falam de centenas de milhares — e continuarão a chegar enquanto o calendário da descolonização não estiver resolvido.',
      'Um plano nacional de acolhimento dá-lhes tecto e trabalho, mas custa milhões e mexe com o País. Campos de triagem poupam dinheiro e mantêm a ordem, à custa de mais uma ferida. Deixar tudo às famílias e às misericórdias é o mais barato — e o mais cruel.',
    ],
    options: [
      {
        id: 'acolher',
        label: 'Plano nacional de acolhimento e integração',
        cost: 0,
        effects: {
          meters: { economia: -2, opiniao: 1 },
          sentiments: { retornados: 5, catolicos: 2, comunistas: -1 },
          flags: { precAcolhimentoRetornados: true, precIntegracaoRetornados: true },
        },
        consequence: {
          delay: 1,
          effects: { sentiments: { retornados: 2, catolicos: 1 }, meters: { opiniao: 0.5 } },
          letter: {
            title: 'Os retornados têm tecto e trabalho',
            from: 'Comissão Nacional dos Retornados',
            role: 'Associação de retornados das províncias',
            portrait: 'retornados',
            paragraphs: [
              'Senhor Presidente, os centros de acolhimento funcionam em Lisboa, Porto e Setúbal; há documentos, alojamento temporário e trabalho nas obras públicas. Muitos ainda esperam, mas já não estão sozinhos.',
              'Nas escolas há crianças que chegaram de Angola e falam de uma terra que deixaram para trás. Portugal começa a perceber que também elas são o País.',
            ],
          },
        },
      },
      {
        id: 'campos',
        label: 'Centros de triagem e campos temporários',
        cost: 0,
        effects: {
          meters: { economia: -1, ordem: 1 },
          sentiments: { retornados: -2, catolicos: 1, conservadores: 1 },
          flags: { precCamposRetornados: true },
        },
      },
      {
        id: 'negar',
        label: 'Deixar as famílias e as misericórdias a resolver',
        cost: 0,
        effects: {
          meters: { economia: 1, ordem: -1 },
          sentiments: { retornados: -5, catolicos: -2, conservadores: 1 },
          flags: { precRetornadosAbandonados: true },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 33 (1975, Jul–Nov)
  {
    id: 'req_prec_verao',
    turn: 33,
    kind: 'politica',
    from: 'Francisco da Costa Gomes',
    role: 'Presidente da República',
    portrait: 'costagomes',
    title: 'A violência no Norte',
    summary: 'Atentados contra sedes de partidos e jornais de esquerda atribuídos a grupos anticomunistas; decidir a resposta do Governo.',
    letter: [
      'Senhor Presidente, no Norte e no Centro há sedes de partidos e jornais de esquerda atacadas e incendiadas todos os dias. Em Aveiro, Guimarães, Famalicão e Fafe houve mortos. A autoria é atribuída a grupos anticomunistas clandestinos — sem comando único, mas com complicitidades locais e apoio de sectores da Igreja e do estrangeiro.',
      'O Governo pode defender a legalidade democrática e proteger todos os partidos, pode impor o estado de emergência e ocupar militarmente a região, ou pode mobilizar trabalhadores e esquerda contra a «reacção». Cada caminho tem um custo — e o Verão Quente não espera.',
    ],
    options: [
      {
        id: 'legalidade',
        label: 'Defender a legalidade democrática e proteger todos os partidos',
        cost: 0,
        effects: {
          meters: { ordem: 1, opiniao: 1, autoridade: 1 },
          sentiments: { republicanos: 5, catolicos: -1, conservadores: -3, comunistas: 1 },
          flags: { precLegalidadeDemocratica: true },
        },
        consequence: {
          delay: 1,
          effects: { meters: { ordem: 0.5, internacional: 0.5 }, sentiments: { republicanos: 1 } },
          letter: {
            title: 'A legalidade aguentou o Verão',
            from: 'Francisco da Costa Gomes',
            role: 'Presidente da República',
            portrait: 'costagomes',
            paragraphs: [
              'Senhor Presidente, a Guarda e o Exército escoltaram sedes do PCP e do PS, e os atentados diminuíram sem que o País caísse numa guerra de todos contra todos. A imprensa estrangeira fala de contenção.',
              'Os grupos clandestinos não desapareceram; apenas voltaram à sombra. A 25 de Novembro, a legalidade será testada outra vez.',
            ],
          },
        },
      },
      {
        id: 'emergencia',
        label: 'Estado de emergência e ocupação militar das zonas em conflito',
        cost: 0,
        effects: {
          meters: { ordem: 2, autoridade: 1, opiniao: -1 },
          sentiments: { catolicos: -2, comunistas: 1, republicanos: -2, conservadores: 1 },
          flags: { precEstadoEmergencia: true },
        },
      },
      {
        id: 'mobilizar',
        label: 'Mobilizar os trabalhadores e a esquerda contra a reacção',
        cost: 0,
        effects: {
          meters: { ordem: -2, autoridade: -1, opiniao: -1 },
          sentiments: { comunistas: 6, conservadores: -5, catolicos: -4, republicanos: -1 },
          flags: { precMobilizacaoEsquerda: true },
        },
      },
    ],
  },
  {
    id: 'req_prec_norte',
    turn: 33,
    kind: 'politica',
    from: 'Padre Manuel Torres',
    role: 'Pároco no Norte · grupo de sacerdotes',
    portrait: 'padre',
    title: 'A Igreja do Norte e a revolução',
    summary: 'O clero e as populações católicas do Norte pedem protecção contra a campanha anticlerical.',
    letter: [
      'Senhor Presidente, no Norte, as paróquias são acusadas de conspirar e os padres são insultados nas ruas; em troca, grupos de jovens católicos e de retornados atacam sedes da esquerda. A minha diocese pede que o Governo proteja as igrejas e ponha fim à campanha anticlerical — antes que a violência tome conta de tudo.',
      'Mas atenção, Senhor Presidente: os que me pedem para falar consigo não são todos homens de paz. Há quem queira usar o púlpito para derrubar a revolução. Escolha se protege a Igreja, se negocia com os bispos e as autarquias, ou se manda a polícia contra as organizações anticomunistas do Norte.',
    ],
    options: [
      {
        id: 'proteger_igreja',
        label: 'Garantir protecção às paróquias e condenar a campanha anticlerical',
        cost: 0,
        effects: {
          meters: { ordem: 0.5, autoridade: 0.5 },
          sentiments: { catolicos: 5, conservadores: 2, comunistas: -3, republicanos: -1 },
          flags: { precProtecaoIgreja: true },
        },
      },
      {
        id: 'pacto_norte',
        label: 'Receber bispos e autarcas do Norte e negociar a paz social',
        cost: 0,
        effects: {
          meters: { ordem: 1, autoridade: 0.5 },
          sentiments: { catolicos: 3, republicanos: 2, conservadores: 1, comunistas: -1 },
          flags: { precPactoNorte: true },
        },
        consequence: {
          delay: 1,
          effects: { meters: { ordem: 0.5 }, sentiments: { catolicos: 1, republicanos: 1 } },
          letter: {
            title: 'A paz social no Norte',
            from: 'Padre Manuel Torres',
            role: 'Pároco no Norte · grupo de sacerdotes',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, os bispos e os presidentes de câmara do Norte assinaram uma trégua: as paróquias condenam os atentados e o Governo suspende as acusações colectivas aos católicos.',
              'Não é amizade nem conversão: é a paz possível. Nas ruas do Porto e de Braga voltou a haver menos bombas — e mais palavras.',
            ],
          },
        },
      },
      {
        id: 'reprimir_norte',
        label: 'Mandar a polícia contra as organizações anticomunistas do Norte',
        cost: 0,
        effects: {
          meters: { ordem: 0.5, autoridade: 1 },
          sentiments: { conservadores: -4, catolicos: -2, comunistas: 3, republicanos: 1 },
          flags: { precRepressaoNorte: true },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 34 (1975 Dez–1976 Jul)
  {
    id: 'req_prec_constituicao',
    turn: 34,
    kind: 'politica',
    from: 'Mário Soares',
    role: 'Secretário-Geral do PS',
    portrait: 'soares',
    title: 'A Constituição de 1976',
    summary: 'Fixar o compromisso constitucional: conquistas de Abril, propriedade e eleições.',
    letter: [
      'Senhor Presidente, o texto constitucional será discutido em Abril, com ou sem uma Constituinte eleita. Há três caminhos: uma Constituição de compromisso entre a democracia pluralista e as conquistas de Abril; uma Constituição de transição para o socialismo, que subordina a propriedade ao poder popular; ou uma revisão conservadora, que trave as nacionalizações e a reforma agrária.',
      'O texto que sair daqui vai governar Portugal durante décadas — ou ser apenas uma folha de papel entre dois regimes.',
    ],
    options: [
      {
        id: 'compromisso',
        label: 'Constituição de compromisso: conquistas de Abril e democracia pluralista',
        cost: 0,
        effects: {
          meters: { opiniao: 1, internacional: 1, autoridade: 1 },
          sentiments: { republicanos: 5, catolicos: 2, comunistas: -1, conservadores: -1 },
          flags: { precConstituicaoCompromisso: true },
        },
      },
      {
        id: 'revolucionaria',
        label: 'Constituição de transição para o socialismo',
        cost: 0,
        effects: {
          meters: { economia: -1, internacional: -1 },
          sentiments: { comunistas: 5, conservadores: -4, republicanos: -2 },
          flags: { precConstituicaoRevolucionaria: true },
        },
      },
      {
        id: 'revisao',
        label: 'Revisão conservadora: travar nacionalizações e reforma agrária',
        cost: 0,
        effects: {
          meters: { economia: 1, ordem: 1 },
          sentiments: { conservadores: 5, catolicos: 2, comunistas: -5, republicanos: -1 },
          flags: { precConstituicaoConservadora: true },
        },
      },
    ],
  },
  {
    id: 'req_prec_presidencia',
    turn: 34,
    kind: 'politica',
    from: 'António Ramalho Eanes',
    role: 'Chefe do Estado-Maior do Exército',
    portrait: 'eanes',
    title: 'As eleições de 25 de Abril de 1976',
    summary: 'Consolidar o regime com eleições livres ou manter a tutela militar e uma Presidência forte.',
    letter: [
      'Senhor Presidente, a 25 de Abril de 1976 podemos decidir se fecha o ciclo aberto em 1961 com eleições legislativas livres ou com um novo adiamento do sufrágio. O País está cansado de revoluções e de bombas; quer votar e quer ver o Governo respeitar o voto.',
      'Há quem proponha manter o Conselho da Revolução como tutela militar, e quem queira um Presidente forte com poderes excepcionais. A escolha decide se a democracia portuguesa nasce inteira ou tutelada.',
    ],
    options: [
      {
        id: 'eleicoes',
        label: 'Eleições livres e Governo constitucional',
        cost: 0,
        effects: {
          meters: { opiniao: 2, internacional: 1, autoridade: 1 },
          sentiments: { republicanos: 5, catolicos: 2, conservadores: 1, comunistas: -1 },
          flags: { precEleicoes1976: true },
        },
      },
      {
        id: 'tutela',
        label: 'Manter o Conselho da Revolução em tutela',
        cost: 0,
        effects: {
          meters: { autoridade: 0.5 },
          sentiments: { comunistas: 2, republicanos: -4 },
          flags: { precTutelaMilitar: true },
        },
      },
      {
        id: 'presidente',
        label: 'Reforçar a Presidência e o poder militar',
        cost: 0,
        effects: {
          meters: { autoridade: 1, ordem: 1 },
          sentiments: { conservadores: 4, catolicos: 1, republicanos: -2, comunistas: -2, monarquicos: 2 },
          flags: { precPresidenteForte: true },
        },
      },
    ],
  },
];

export function precRequestsForTurn(turn: number): RequestDef[] {
  return PREC_REQUESTS.filter((r) => r.turn === turn);
}
