import type { GameState, SceneDef } from '../../sim/types';

const electionsPostponed = (s: GameState): boolean => s.flags.precEleicoesAdiadas === true;
const notElectionsPostponed = (s: GameState): boolean => !electionsPostponed(s);
const overseasPath = (s: GameState): 'retained' | 'referendum' | 'negotiated' | 'open' => {
  if (s.flags.precReterUltramar === true) return 'retained';
  if (s.flags.precReferendoUltramar === true) return 'referendum';
  if (s.flags.precArgelLusaka === true) return 'negotiated';
  return 'open';
};

/**
 * Livro VI — PREC (1974–1976): ten authored scenes, two per period. Anchored on the History Desk
 * dossier; speakers are the historical actors of the transition or fictional collective voices.
 * Political violence is narrated through reports and consequences, never graphic; authorship of
 * attacks is always attributed.
 */
export const PREC_SCENES: SceneDef[] = [
  {
    id: 'p30_junta',
    turn: 30,
    eyebrow: 'Palácio de São Bento · Maio de 1974',
    dateLabel: 'Lisboa, depois do 25 de Abril',
    title: 'A Junta de Salvação Nacional',
    blocks: [
      {
        kind: 'narrator',
        text: 'A 25 de Abril de 1974, o Movimento das Forças Armadas derrubou o Estado Novo em poucas horas. As ruas de Lisboa enchem-se de gente com cravos nas armas dos soldados; os presos políticos saem de Caxias; a censura acaba. O poder está agora nas mãos da Junta de Salvação Nacional e de um general que o País aprendeu a admirar nos jornais: António de Spínola.',
      },
      {
        kind: 'narrator',
        text: 'O primeiro Governo Provisório discute-se em poucos dias. O PS, o PPD, o PCP e o MFA empurram-se para os ministérios; Spínola quer uma presidência forte e um Governo moderado; a esquerda quer o Partido Comunista dentro do executivo e a descolonização imediata.',
      },
      {
        kind: 'speech',
        speaker: 'Francisco da Costa Gomes',
        role: 'Chefe do Estado-Maior-General das Forças Armadas',
        text: 'Senhor Presidente, a revolução venceu em Lisboa, mas o País não é só Lisboa. Se o Governo nascer fraco ou partidário, os quartéis e a rua tratam de o derrubar em poucas semanas.',
      },
      {
        kind: 'narrator',
        text: 'A forma do Governo vai decidir a confiança dos partidos, dos militares e da Igreja. O momento exige uma escolha fundadora.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'governo_amplo',
        label: 'Governo amplo, com PCP, PS, PPD e MDP.',
        effects: {
          meters: { autoridade: 1, opiniao: 2 },
          sentiments: { republicanos: 4, comunistas: 4, conservadores: -3, catolicos: 1 },
          flags: { prec30governo: 'amplo' },
        },
        outcome:
          'O Governo provisório toma posse com ministros do PCP, PS, PPD e MDP. Em Lisboa, os trabalhadores aplaudem; os quartéis moderados e a imprensa católica falam de «governo de facção». A revolução ganha apoio social e inimigos dentro do próprio Estado.',
      },
      {
        id: 'governo_moderado',
        label: 'Governo moderado, sem o PCP, com Spínola e as direitas.',
        effects: {
          meters: { ordem: 1, autoridade: 1 },
          sentiments: { conservadores: 4, catolicos: 2, comunistas: -5, republicanos: -1 },
          flags: { prec30governo: 'moderado' },
        },
        outcome:
          'O Governo toma posse sem ministros comunistas e com militares moderados em lugares-chave. O centro e a Igreja respiram; nas fábricas e nos bairros, o PCP e a esquerda radical falam de «traidores de Abril». A revolução fica com dois Governos: o de São Bento e o das ruas.',
      },
      {
        id: 'governo_militar',
        label: 'Governo liderado pelo MFA, com supervisão directa da Junta.',
        effects: {
          meters: { autoridade: -1, ordem: -1 },
          sentiments: { comunistas: 2, conservadores: -2, republicanos: -2, catolicos: -1 },
          flags: { prec30governo: 'militar' },
        },
        outcome:
          'O Governo nasce sob tutela militar: oficiais do MFA nos ministérios, os partidos em segundo plano. A Junta governa por comunicados e em poucas semanas a política transforma-se em conspiração entre capitães e generais. Muitos portugueses começam a perguntar quando é que vão poder votar.',
      },
    ],
  },
  {
    id: 'p30_majoria_silencio',
    turn: 30,
    eyebrow: 'Palácio de Belém · 28 de Setembro de 1974',
    dateLabel: 'A «maioria silenciosa»',
    title: 'A maioria silenciosa',
    blocks: [
      {
        kind: 'narrator',
        text: 'Spínola apela à «maioria silenciosa»: diz que o País está cansado de manifestações, de greves e de palavras de ordem, e convida os portugueses a reunirem-se em Lisboa em apoio à sua presidência. Os partidos de esquerda e o MFA respondem com barricadas nas ruas; os manifestantes de Spínola não conseguem chegar ao centro.',
      },
      {
        kind: 'narrator',
        text: 'Nos bastidores, fala-se de um golpe de força com generais fiéis ao Presidente. A Junta de Salvação Nacional e os oficiais do MFA pesam os apoios: ou Spínola se impôe, ou será substituído por Costa Gomes. O País está a dois passos de uma crise política aberta.',
      },
      {
        kind: 'speech',
        speaker: 'António de Spínola',
        role: 'Presidente da República',
        text: 'Não sou contra a liberdade: sou contra o País a ser governado pela rua. Se este Governo não me deixa usar os poderes que a Junta me deu, então que me digam quem manda em Portugal.',
      },
      {
        kind: 'narrator',
        text: 'O gabinete apresta-se para a noite mais longa desde Abril. A resposta que der decidirá quem sai do Palácio de Belém e quem governa.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'apoiar_spinola',
        label: 'Recentralizar o poder na Presidência de Spínola.',
        effects: {
          meters: { autoridade: 1, ordem: -1 },
          sentiments: { conservadores: 6, catolicos: 2, monarquicos: 5, comunistas: 4, republicanos: -4 },
          flags: { precSpinolaForte: true },
        },
        outcome:
          'Spínola mantém-se em Belém com poderes reforçados e a esquerda é afastada das instituições. A direita católica e os notáveis respiram, mas as fábricas e os bairros ocupam-se em protesto; a rua e o Presidente olham-se como dois exércitos. A revolução continua — apenas já não passa pelo Palácio.',
      },
      {
        id: 'defender_mfa',
        label: 'Defender o MFA e as barricadas da esquerda contra Spínola.',
        effects: {
          meters: { autoridade: 1, opiniao: 1 },
          sentiments: { comunistas: 5, republicanos: 3, conservadores: -4, catolicos: -1 },
          flags: { precSpinolaCaiu: true },
        },
        outcome:
          'Spínola é isolado e demite-se nos dias seguintes; Costa Gomes assume a Presidência da República. O MFA sai fortalecido, os partidos de esquerda e os militares radicais sentem-se donos de Abril; a direita e parte do centro falam de golpe de esquerda e começam a organizar-se.',
      },
      {
        id: 'compromisso_belém',
        label: 'Negociar uma saída institucional: Spínola demite-se, Costa Gomes preside.',
        effects: {
          meters: { autoridade: 1 },
          sentiments: { republicanos: 3, catolicos: 1, conservadores: -1, comunistas: -1 },
          flags: { precCostaGomes: true },
        },
        outcome:
          'Spínola demite-se da Presidência em 30 de Setembro; Costa Gomes, oficial respeitado por todos os quadrantes do MFA, toma posse. A crise fecha-se sem tiros e sem vencedores claros. A esquerda e a direita continuam a desconfiar uma da outra — mas o País ganhou algumas semanas para respirar.',
      },
    ],
  },
  {
    id: 'p31_onze_marco',
    turn: 31,
    eyebrow: 'Regimento de Artilharia Ligeira 1 · 11 de Março de 1975',
    dateLabel: 'Lisboa, madrugada de 11 de Março',
    title: 'Onze de Março',
    blocks: [
      {
        kind: 'narrator',
        text: 'Na madrugada de 11 de Março, pára-quedistas e militares ligados a Spínola atacam o RAL 1 e tentam tomar o poder. A operação falha: os oficiais do MFA reagem, os pára-quedistas dividem-se e Spínola foge para Espanha num avião. Em poucas horas, o País sabe que a direita militar tentou um golpe — e que perdeu.',
      },
      {
        kind: 'narrator',
        text: 'A resposta da esquerda é imediata: manifestações, ocupações de empresas, exigências de nacionalização. A 14 de Março, o Governo nacionaliza a banca (DL 132-A/75) e cria o Conselho da Revolução (Lei 5/75). O MFA concentra poderes; Vasco Gonçalves e a ala radical ganham força; os moderados e a Igreja olham para o que está a acontecer com alarme.',
      },
      {
        kind: 'speech',
        speaker: 'Otelo Saraiva de Carvalho',
        role: 'Comandante do COPCON',
        text: 'Senhor Presidente, o povo e o MFA salvaram a revolução de um golpe fascista. Seria uma vergonha parar agora: quem conspirou contra o povo não pode continuar a mandar na banca, na terra e nas fábricas.',
      },
      {
        kind: 'narrator',
        text: 'O Governo pode escolher entre nacionalizar e radicalizar, moderar o processo ou entregar a segurança aos militares revolucionários. A resposta define se Março é o início ou o fim do PREC.',
      },
    ],
    daysLater: 'Duas semanas depois',
    choices: [
      {
        id: 'nacionalizar',
        label: 'Responder ao golpe com a nacionalização da banca e o Conselho da Revolução.',
        effects: {
          meters: { economia: -2, autoridade: 0.5 },
          sentiments: { comunistas: 7, conservadores: -6, republicanos: 2, catolicos: -2 },
          flags: { precNacionalizacao: true },
        },
        outcome:
          'A banca e as seguradoras passam para o Estado; o Conselho da Revolução concentra a fiscalização da Constituição. A esquerda fala de vitória histórica; os patrões, a Igreja e os militares moderados falam de socialização forçada. A revolução muda de velocidade — e já não a podem travar os que apenas queriam democratizar o País.',
      },
      {
        id: 'moderar_11_marco',
        label: 'Conter a radicalização: nacionalizações limitadas e frente democrática.',
        effects: {
          meters: { economia: 1, autoridade: 1 },
          sentiments: { republicanos: 4, conservadores: 1, comunistas: -4, catolicos: 1 },
          flags: { prec11MarModerado: true },
        },
        outcome:
          'O Governo nacionaliza apenas os sectores estratégicos e mantém uma frente larga com os partidos da Constituinte. A esquerda radical grita traição; o centro e os militares moderados ganham espaço. O Verão vai ser igualmente quente, mas a revolução ainda tem uma direcção pluralista.',
      },
      {
        id: 'militarizar_11_marco',
        label: 'Entregar a segurança à ala militar revolucionária e ao COPCON.',
        effects: {
          meters: { ordem: -1, exercito: -1, autoridade: -0.5 },
          sentiments: { comunistas: 5, conservadores: -4, republicanos: -2, catolicos: -2 },
          flags: { precCopconForte: true },
        },
        outcome:
          'Otelo e o COPCON passam a controlar as ruas e as comissões de trabalhadores armam-se. Os partidos moderados perdem poder; a Igreja denuncia uma «ditadura militar de esquerda»; os militares conservadores e os retornados refugiam-se na clandestinidade. O Estado está dividido em forças que cada um chama suas.',
      },
    ],
  },
  {
    id: 'p31_pacto_eleicoes',
    turn: 32,
    eyebrow: 'Palácio de Belém · Abril de 1975',
    dateLabel: 'O Pacto MFA-Partidos e a eleição',
    title: 'O Pacto e as eleições',
    blocks: [
      {
        kind: 'narrator',
        text: 'A 11 de Abril de 1975, o MFA e os principais partidos discutem um pacto que submete a futura Constituição às conquistas de Abril e garante eleições livres para a Assembleia Constituinte a 25 de Abril. Os partidos preparam as listas; o PCP, o PS, o PPD e o CDS enchem as ruas de cartazes; mas a ala radical do MFA continua a desconfiar das «eleições da burguesia».',
      },
      {
        kind: 'narrator',
        text: 'A campanha prevista é rápida e entusiástica: pela primeira vez em cinquenta anos, os portugueses poderiam escolher livremente os seus deputados. Há, porém, quem proponha adiar o sufrágio e substituí-lo por assembleias populares, e quem queira realizar a Constituinte sem qualquer pacto com os militares.',
      },
      {
        kind: 'speech',
        speaker: 'Mário Soares',
        role: 'Secretário-Geral do PS',
        text: 'Senhor Presidente, deixem o povo votar. Se o MFA e os partidos acreditam na liberdade que proclamam, o 25 de Abril de 1975 será a prova — e o povo saberá recompensá-los com a sua confiança.',
      },
      {
        kind: 'narrator',
        text: 'O Governo decide se o pacto se aplica, se se vota sem ele ou se se adiam as eleições. A escolha vai ecoar em todas as urnas — e em todos os quartéis.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'pacto_eleicoes',
        label: 'Assinar o Pacto MFA-Partidos e realizar as eleições de 25 de Abril.',
        effects: {
          meters: { opiniao: 2, internacional: 1, autoridade: 1 },
          sentiments: { republicanos: 6, comunistas: 2, conservadores: -2, catolicos: 1 },
          flags: { precPactoEleicoes: true },
        },
        outcome:
          'O Pacto é assinado e a Constituinte é eleita em liberdade a 25 de Abril. A esquerda moderada, o centro e a direita clamam vitória; a ala radical do MFA fala de «legalidade burguesa». Mas o País tem agora uma Assembleia com quem falar — e o mundo democrático reconhece Portugal.',
      },
      {
        id: 'eleicoes_sem_pacto',
        label: 'Realizar eleições livres sem pacto com o MFA.',
        effects: {
          meters: { autoridade: 0.5, opiniao: 1 },
          sentiments: { republicanos: 4, catolicos: 2, conservadores: 2, comunistas: -2 },
          flags: { precEleicoesSemPacto: true },
        },
        outcome:
          'As eleições realizam-se em liberdade, mas o MFA não aceita limitar previamente os poderes da futura Constituinte. Durante semanas, ninguém sabe se o Governo vai respeitar o voto ou se os militares o vão reinterpretar. A vontade popular fica mais livre — e mais frágil.',
      },
      {
        id: 'adiar_eleicoes',
        label: 'Adiar as eleições e convocar assembleias populares.',
        effects: {
          meters: { internacional: -2, opiniao: -1, autoridade: -1 },
          sentiments: { comunistas: 5, republicanos: -6, conservadores: -5, catolicos: -2 },
          flags: { precEleicoesAdiadas: true },
        },
        outcome:
          'As eleições são adiadas «até que o povo esteja maduro»; comissões de trabalhadores e soldados organizam assembleias. A esquerda revolucionária aplaude; o PS, o PPD, o CDS e a Igreja denunciam um golpe. Os Estados Unidos e a Europa falam de democracia popular; em Lisboa, começa a contar-se quem tem armas.',
      },
    ],
  },
  {
    id: 'p32_constituinte',
    turn: 32,
    eyebrow: 'Lisboa · Abril de 1975',
    dateLabel: 'O sufrágio e a representatividade',
    title: 'A Constituinte e o mandato',
    blocks: [
      {
        kind: 'narrator',
        text: 'Em Abril de 1975, o País prepara o sufrágio para a Assembleia Constituinte e o futuro do executivo. A campanha enche as ruas de cartazes; nas fábricas, nos quartéis e nas paróquias discute-se se as urnas de 25 de Abril se realizarão e quem sairá delas.',
      },
      {
        kind: 'narrator',
        when: notElectionsPostponed,
        text: 'A 25 de Abril de 1975, 91,7% dos eleitores portugueses vão às urnas — a maior participação de sempre. O PS é o partido mais votado, com 37,9%; o PPD obtém 26,4%, o PCP 12,5%, o CDS 7,6%. O resultado não dá maioria a ninguém e desmente todos os que diziam que o País era comunista ou reaccionário.',
      },
      {
        kind: 'narrator',
        when: notElectionsPostponed,
        text: 'A Assembleia Constituinte abre em Junho. O PS reivindica o mandato para formar Governo; o executivo continua provisional. O MFA e o PCP lembram que as urnas não apagam as conquistas de Abril; os partidos do centro-direita exigem que o resultado seja respeitado sem tutelas. Nas ruas, a esquerda radical fala de «democracia burguesa» e a direita católica de «traição das urnas».',
      },
      {
        kind: 'narrator',
        when: electionsPostponed,
        text: 'Como as eleições de 25 de Abril de 1975 foram adiadas, não há um resultado eleitoral a reconhecer. As assembleias populares assumem a discussão do mandato e da Constituinte; o executivo continua provisional e o calendário do Governo constitucional terá de ser revisto.',
      },
      {
        kind: 'speech',
        speaker: 'Mário Soares',
        role: 'Secretário-Geral do PS',
        when: notElectionsPostponed,
        text: 'Senhor Presidente, 91,7% dos portugueses votaram. Quem quiser governar contra este resultado terá de explicar por que razão pediu o voto. O nosso mandato é claro: liberdade, pão e democracia.',
      },
      {
        kind: 'narrator',
        text: 'O Governo pode dar prioridade ao sufrágio, partilhar o poder com o MFA e o PCP ou acelerar as reformas sociais com legitimidade popular. Cada caminho abre uma via diferente para a Constituinte e para o Governo constitucional; a escolha do Governo definirá qual delas prevalecerá.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'respeitar_urnas',
        label: 'Dar prioridade ao sufrágio e reconhecer um mandato democrático.',
        effects: {
          meters: { opiniao: 2, autoridade: 1, internacional: 1 },
          sentiments: { republicanos: 6, comunistas: -1, conservadores: 1, catolicos: 1 },
          flags: { precRespeitarEleicoes: true, precGovernoPS: true },
        },
        outcome:
          'O Governo dá prioridade ao sufrágio e abre conversações com os partidos democráticos. Se as eleições se realizarem, o mandato do partido mais votado é reconhecido; se foram adiadas, a prioridade é reconstituir uma Constituinte legítima. O executivo continua provisional e a formação do Governo constitucional depende do calendário eleitoral.',
      },
      {
        id: 'partilhar_poder',
        label: 'Partilhar o poder com o MFA e o PCP.',
        effects: {
          meters: { autoridade: -1 },
          sentiments: { comunistas: 4, republicanos: -4, conservadores: -3 },
          flags: { precPoderPartilhado: true, precPartilhaPoder: true },
        },
        outcome:
          'O Governo inclui militares do MFA e comunistas na solução institucional. A esquerda fica dentro das instituições; os partidos democráticos denunciam uma decisão sem mandato claro. Se houve urnas, o resultado é invocado em disputa; se foram adiadas, não se pode apresentar esta composição como a expressão de um voto.',
      },
      {
        id: 'aprofundar_revolucao',
        label: 'Acelerar as reformas sociais com legitimidade popular.',
        effects: {
          meters: { economia: -1, opiniao: 0.5 },
          sentiments: { comunistas: 2, republicanos: 2, catolicos: -1, conservadores: -1 },
          flags: { precAprofundarRevolucao: true },
        },
        outcome:
          'O Governo lança nacionalizações e a reforma agrária sem esperar pela Constituição, apresentando-as como uma resposta à vontade popular. Se houve urnas, invoca o sufrágio; se foram adiadas, procura legitimidade nas assembleias. O centro aplaude a democracia e assusta-se com a pressa; a esquerda critica a lentidão; a direita fala de uma «via chilena para o comunismo».',
      },
    ],
  },
  {
    id: 'p32_descolonizacao',
    turn: 32,
    eyebrow: 'Cais de Lisboa · Junho–Julho de 1975',
    dateLabel: 'O regresso',
    title: 'O regresso',
    blocks: [
      {
        kind: 'narrator',
        when: (s) => overseasPath(s) === 'negotiated',
        text: 'As negociações de Argel e Lusaka abriram um calendário de independências: Moçambique a 25 de Junho, Cabo Verde a 5 de Julho e São Tomé e Príncipe a 12 de Julho; Angola prepara-se para 11 de Novembro. Nos aeroportos e nos cais de Lisboa, desembarcam famílias que nasceram em África: funcionários, comerciantes, professores, crianças que nunca viram Portugal.',
      },
      {
        kind: 'narrator',
        when: (s) => overseasPath(s) === 'retained',
        text: 'O Governo reteve as províncias ultramarinas até haver garantias para os portugueses, e a guerra continua. Os aviões e navios que chegam a Lisboa trazem famílias de trajectórias diferentes: há retornados de territórios já independentes e outros que fogem de zonas ainda em conflito. Ninguém pode dar a descolonização por concluída.',
      },
      {
        kind: 'narrator',
        when: (s) => overseasPath(s) === 'referendum',
        text: 'A consulta às populações foi escolhida antes de negociar, mas não produziu um calendário comum aceite. Há independências já proclamadas, disputas por resolver e famílias que fogem de zonas em guerra. A descolonização continua contestada e inconclusa; nos cais de Lisboa chegam retornados de trajectórias diferentes.',
      },
      {
        kind: 'narrator',
        when: (s) => overseasPath(s) === 'open',
        text: 'O calendário da descolonização está em aberto. Nos aeroportos e nos cais de Lisboa, desembarcam todos os dias famílias que nasceram em África: funcionários, comerciantes, professores, crianças que nunca viram Portugal.',
      },
      {
        kind: 'narrator',
        text: 'As estimativas falam de centenas de milhares de retornados — e continuam a chegar. Muitos perderam casa e emprego; alguns trazem o que puderam; outros chegam sem nada. O País, que ainda não sabe bem que regime terá, tem de decidir como os recebe.',
      },
      {
        kind: 'speech',
        speaker: 'Comissão Nacional dos Retornados',
        role: 'Porta-voz dos que chegam das províncias',
        text: 'Senhor Presidente, não pedimos caridade: pedimos tecto, trabalho e respeito. Lutámos, construímos e agora somos estrangeiros na nossa própria terra. O que o Governo fizer por nós dirá o que é o Portugal de Abril.',
      },
      {
        kind: 'narrator',
        text: 'Um plano de acolhimento nacional custa dinheiro e paciência; centros de triagem e campos mantêm a ordem mas humilham; deixar tudo às famílias e às misericórdias é o mais fácil — e o que mais marca uma geração.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'integrar',
        label: 'Plano nacional de acolhimento e integração.',
        effects: {
          meters: { economia: -2, opiniao: 1 },
          sentiments: { retornados: 6, catolicos: 2, comunistas: -1 },
          flags: { precIntegracaoRetornados: true },
        },
        outcome:
          'O Governo cria centros de acolhimento, documentos provisórios e programas de trabalho. As câmaras e as misericórdias colaboram; as escolas recebem milhares de crianças. É caro e confuso, mas nas ruas de Lisboa já não há famílias de retornados a dormir ao relento — e muitos começam a chamar Portugal «casa» outra vez.',
      },
      {
        id: 'aquartelar',
        label: 'Centros de triagem e campos temporários sob controlo militar.',
        effects: {
          meters: { economia: -1, ordem: 1 },
          sentiments: { retornados: -3, catolicos: 1, conservadores: 1 },
          flags: { precCamposRetornados: true },
        },
        outcome:
          'Os retornados passam por centros de triagem e campos provisórios antes de serem distribuídos pelo País. A ordem mantém-se e os custos são menores; mas as imagens de famílias atrás de redes e a burocracia dos campos alimentam o ressentimento de quem já perdeu tudo.',
      },
      {
        id: 'abandonar',
        label: 'Deixar as famílias e as misericórdias a resolver.',
        effects: {
          meters: { economia: 1, ordem: -1 },
          sentiments: { retornados: -6, catolicos: -2, conservadores: 1 },
          flags: { precRetornadosAbandonados: true },
        },
        outcome:
          'O Estado lava as mãos: as famílias, as paróquias e as misericórdias fazem o que podem. Muitos retornados dormem em pensões, garagens e casas de parentes; outros partem para França. Nos bairros do Norte e da cintura de Lisboa começa a nascer um rancor que os grupos da direita radical vão capitalizar.',
      },
    ],
  },
  {
    id: 'p33_verao_quente',
    turn: 33,
    eyebrow: 'Porto, Braga, Famalicão · Julho–Setembro de 1975',
    dateLabel: 'O Verão Quente',
    title: 'O Verão Quente',
    blocks: [
      {
        kind: 'narrator',
        text: 'O Verão de 1975 é o mais quente da memória política portuguesa. No Norte e no Centro, sedes do PCP, da esquerda radical e de jornais são atacadas e incendiadas; em Aveiro, Guimarães, Famalicão e Fafe há mortos. A autoria é atribuída a grupos anticomunistas clandestinos — sem comando único comprovado, mas com cumplicidades locais, apoio de sectores do clero e contactos com o estrangeiro.',
      },
      {
        kind: 'narrator',
        text: 'A 10 de Julho, o PS e os ministros do PPD deixam o IV Governo Provisório. A Fonte Luminosa enche-se de manifestantes a 19 de Julho; Braga vive uma enorme marcha contra «o comunismo» a 10 de Agosto. No Exército, o Documento dos Nove (8 de Agosto) propõe uma saída pluralista; Vasco Gonçalves cai no fim do mês e, em Setembro, o VI Governo Provisório de Pinheiro de Azevedo toma posse.',
      },
      {
        kind: 'document',
        text: '«O País está dividido entre o medo da revolução e o medo da reacção. Quem quiser governar tem de escolher que medo combate primeiro — e com que meios.» — relatório reservado da Presidência da República',
      },
      {
        kind: 'narrator',
        text: 'O Governo pode defender a legalidade democrática e proteger todos os partidos, impor o estado de emergência e ocupar militarmente as zonas em conflito, ou mobilizar trabalhadores e esquerda contra a «reacção». O Outono vai depender desta escolha.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'defender_legalidade',
        label: 'Defender a legalidade democrática e proteger todos os partidos.',
        effects: {
          meters: { ordem: 1, opiniao: 1, autoridade: 1 },
          sentiments: { republicanos: 6, catolicos: -1, conservadores: -3, comunistas: 1 },
          flags: { precFirmezaDemocratica: true, precLegalidadeDemocratica: true },
        },
        outcome:
          'O Governo põe a Guarda e o Exército a escoltar sedes de todos os partidos, condena os atentados e prende alguns dos seus executores. A violência não desaparece, mas o Estado reafirma o monopólio da força e da lei. A esquerda e o centro reconhecem-no; a direita radical chama-lhe «protecção ao comunismo».',
      },
      {
        id: 'estado_sitio',
        label: 'Estado de emergência e ocupação militar das zonas em conflito.',
        effects: {
          meters: { ordem: 2, autoridade: 1, opiniao: -1 },
          sentiments: { catolicos: -2, comunistas: 2, republicanos: -2, conservadores: 1 },
          flags: { precEstadoSitio: true },
        },
        outcome:
          'O estado de emergência é declarado no Norte e no Centro; as tropas ocupam ruas e sedes. Os atentados diminuem, mas as prisões em massa, as detenções arbitrárias e os abusos dos militares locais envenenam a relação entre o Governo e as populações. A ordem volta à força; a política continua suspensa.',
      },
      {
        id: 'mobilizar_esquerda',
        label: 'Mobilizar trabalhadores e esquerda contra a «reacção».',
        effects: {
          meters: { ordem: -2, autoridade: -1, opiniao: -1 },
          sentiments: { comunistas: 7, conservadores: -5, catolicos: -4, republicanos: -1 },
          flags: { precMobilizacaoEsquerda: true },
        },
        outcome:
          'Comissões de trabalhadores e milícias de esquerda organizam-se em todo o País; respondem aos ataques com ocupações, piquetes e violência. O Norte católico e os retornados sentem-se ainda mais cercados; os quartéis moderados começam a preparar uma solução de força. O Verão Quente transforma-se em guerra de rua.',
      },
    ],
  },
  {
    id: 'p33_25_novembro',
    turn: 33,
    eyebrow: 'Região Aérea de Monsanto · 25 de Novembro de 1975',
    dateLabel: 'Lisboa, a noite de 25 de Novembro',
    title: '25 de Novembro',
    blocks: [
      {
        kind: 'narrator',
        text: 'A 25 de Novembro de 1975, cerca de mil pára-quedistas de Tancos ocupam a Região Aérea de Monsanto e outras bases aéreas. É uma tentativa de golpe da esquerda militar, com apoio de unidades radicais e do COPCON. Costa Gomes declara o estado de sítio na região de Lisboa e autoriza a resposta; os oficiais do Grupo dos Nove preparam a sua intervenção enquanto as unidades radicais avaliam os apoios.',
      },
      {
        kind: 'narrator',
        text: 'Durante horas, Lisboa teme a guerra civil. As rádios dividem-se, os quartéis barricam-se e os partidos pedem calma. O desfecho depende da resposta do Governo e do equilíbrio de força entre os oficiais moderados e os amotinados; nas ruas e nos quartéis, ninguém sabe ainda quem controlará Lisboa ao amanhecer.',
      },
      {
        kind: 'speech',
        speaker: 'Pára-quedista anónimo',
        role: 'Testemunho citado no relatório reservado',
        text: 'Disseram-nos que íamos salvar a revolução do golpe da direita. Quando percebemos que estávamos a tomar bases aéreas contra o nosso próprio chefe, a crise ainda estava por decidir. Não sei como terminará esta crise; sei apenas que os oficiais têm de decidir depressa.',
      },
      {
        kind: 'narrator',
        text: 'O Governo tem de escolher como responde ao 25 de Novembro: apoiar a solução do Grupo dos Nove e a legalidade; negociar uma saída política com os amotinados; ou alinhar com o golpe radical.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'nove_vitoria',
        label: 'Apoiar o Grupo dos Nove e a legalidade democrática.',
        effects: {
          meters: { exercito: 2, ordem: 2, autoridade: 1, opiniao: 1 },
          sentiments: { republicanos: 5, comunistas: -4, conservadores: -1, catolicos: 1 },
          flags: { precNoveVitoria: true },
        },
        aideLine:
          'Senhor Presidente, os oficiais dos Nove recuperam o controlo de Lisboa. Os pára-quedistas renderam-se e o COPCON está a ser dissolvido; o Governo retoma funções.',
        outcome:
          'O 25 de Novembro fecha o PREC radical. Otelo é afastado, o COPCON dissolve-se, o Governo retoma funções e o caminho para a Constituição de 1976 fica aberto. A esquerda revolucionária acusa os Nove de golpe moderado; a maioria do País, cansada de violência, respira. Portugal pode agora escolher entre democracia pluralista e novas tentações autoritárias.',
      },
      {
        id: 'negociar_25',
        label: 'Negociar uma saída política com os amotinados, sem vencedores.',
        effects: {
          meters: { ordem: -1, exercito: -1, autoridade: -1 },
          sentiments: { comunistas: 2, republicanos: 1, conservadores: 1 },
          flags: { precNoveNegociado: true },
        },
        aideLine:
          'Senhor Presidente, o Governo negoceia a rendição dos pára-quedistas. Não há vencedores claros: o COPCON e as unidades radicais mantêm influência e o acordo fica frágil.',
        outcome:
          'O Governo negoceia a rendição dos pára-quedistas em troca de garantias para os militares radicais. Evita-se o banho de sangue, mas ninguém é verdadeiramente derrotado: o COPCON e as unidades radicais mantêm influência, os moderados desconfiam e o País fica com um acordo frágil que empurra a decisão para a Constituinte.',
      },
      {
        id: 'apoiar_radicais',
        label: 'Apoiar os militares radicais e a revolução contra os Nove.',
        effects: {
          meters: { ordem: -2, autoridade: -2, exercito: -2, internacional: -2 },
          sentiments: { comunistas: 7, conservadores: -6, republicanos: -5, catolicos: -2 },
          flags: { precRadicaisVitoria: true },
        },
        aideLine:
          'Senhor Presidente, o Governo alinhou com os amotinados. Otelo e o COPCON conservam a dianteira, os oficiais moderados foram afastados e os Nove não controlam Lisboa.',
        outcome:
          'O Governo alinha com os amotinados e o 25 de Novembro vence. Otelo e o COPCON tomam a dianteira; os oficiais moderados são afastados e o Grupo dos Nove desmantelado. O País acorda com um poder revolucionário que promete pão e socialismo — e com metade do Exército, da Igreja e das classes médias contra si. A guerra civil fica mais perto.',
      },
    ],
  },
  {
    id: 'p34_constituicao',
    turn: 34,
    eyebrow: 'Palácio de São Bento · Abril de 1976',
    dateLabel: 'O texto constitucional e o futuro do Governo',
    title: 'A Constituição',
    blocks: [
      {
        kind: 'narrator',
        text: 'Abril de 1976. A Constituição está no centro da política portuguesa: em São Bento, deputados, militares do MFA e movimentos sociais disputam cada artigo do texto que dará ao País uma lei fundamental. Do que ali se decidir depende o regime que sair do PREC e a forma do próximo Governo.',
      },
      {
        kind: 'narrator',
        when: notElectionsPostponed,
        text: 'A 2 de Abril de 1976, a Assembleia Constituinte, eleita a 25 de Abril de 1975, reúne-se para a votação final do texto constitucional. Depois de um ano de debates, deputados de todos os partidos apertam-se nos corredores e acusam-se; o País espera o momento decisivo da legislatura.',
      },
      {
        kind: 'narrator',
        when: electionsPostponed,
        text: 'Como as eleições de 1975 foram adiadas, não há uma Constituinte eleita nesse sufrágio. O texto constitucional é discutido por partidos, movimentos e assembleias populares; nenhuma aprovação pode invocar um voto que o País não realizou.',
      },
      {
        kind: 'narrator',
        when: notElectionsPostponed,
        text: 'Três leituras disputam o texto: um pacto entre partidos e Exército que consagre a democracia pluralista e as conquistas de Abril; um programa de transição para o socialismo que subordine a propriedade ao poder popular; ou uma revisão conservadora que trave as nacionalizações e a reforma agrária.',
      },
      {
        kind: 'narrator',
        when: electionsPostponed,
        text: 'Sem uma Constituinte eleita, o texto continua em debate entre três leituras: um pacto entre partidos e Exército, um programa de transição para o socialismo ou um travão conservador às nacionalizações e à reforma agrária.',
      },
      {
        kind: 'speech',
        speaker: 'Deputada constituinte',
        role: 'Intervenção na Assembleia',
        when: notElectionsPostponed,
        text: 'Senhor Presidente da Assembleia, o País espera de nós uma lei fundamental que sirva a todos, não a uma facção. Se a cumprirmos, Portugal terá democracia; se a usarmos como trincheira, teremos outra vez a revolução ou a ordem a governar-nos.',
      },
      {
        kind: 'narrator',
        text: 'O Governo prepara a sua posição sobre o texto e o futuro do executivo. O executivo continua provisional e as eleições legislativas estão marcadas para 25 de Abril; se o sufrágio se realizar, o I Governo Constitucional só tomará posse depois das urnas, a 23 de Julho de 1976.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'constituicao_compromisso',
        label: 'Defender o texto de compromisso: democracia pluralista e conquistas de Abril.',
        effects: {
          meters: { opiniao: 1, autoridade: 1, internacional: 1 },
          sentiments: { republicanos: 5, catolicos: 2, comunistas: -1, conservadores: -1 },
          flags: { precConstituicaoCompromisso: true },
        },
        outcome:
          'O Governo defende um texto de compromisso entre a democracia pluralista e as conquistas de Abril. Se a Constituinte foi eleita, o texto é aprovado como pacto nacional; se as eleições foram adiadas, torna pública a necessidade de reconstituir a representatividade e o texto fica em debate. O PS, o PPD e o CDS podem reconhecer-lhe legitimidade; o PCP e os militares radicais discordam do alcance do texto.',
      },
      {
        id: 'constituicao_revolucionaria',
        label: 'Impor uma Constituição de transição para o socialismo.',
        effects: {
          meters: { economia: -1, internacional: -1 },
          sentiments: { comunistas: 5, conservadores: -4, republicanos: -2 },
          flags: { precConstituicaoRevolucionaria: true },
        },
        outcome:
          'O Governo impõe um texto de transição para o socialismo e consagra o poder popular. Se a Constituinte foi eleita, o texto é aprovado como programa de transição; se as eleições foram adiadas, a transição é discutida nas assembleias. A esquerda radical celebra; o centro e a direita denunciam uma Constituição de partido; as chancelarias ocidentais fecham a torneira.',
      },
      {
        id: 'constituicao_revisao',
        label: 'Rever o texto para travar nacionalizações e reforma agrária.',
        effects: {
          meters: { economia: 1, ordem: 1 },
          sentiments: { conservadores: 5, catolicos: 2, comunistas: -5, republicanos: -1 },
          flags: { precConstituicaoConservadora: true },
        },
        outcome:
          'O Governo revê o texto para devolver propriedade e limitar as nacionalizações e a reforma agrária. Se a Constituinte foi eleita, a revisão é aprovada e a Constituição nasce com uma guerra de legitimidade por dentro; se as eleições foram adiadas, a revisão fica limitada ao debate institucional. A Igreja e os retornados aplaudem; a esquerda fala de golpe constitucional e o PCP abandona a Assembleia.',
      },
    ],
  },
  {
    id: 'p34_eleicoes_1976',
    turn: 34,
    eyebrow: 'Lisboa · 25 de Abril de 1976',
    dateLabel: 'A data do sufrágio e do futuro institucional',
    title: '25 de Abril de 1976',
    blocks: [
      {
        kind: 'narrator',
        text: 'Em 25 de Abril de 1976, o País vive o momento decisivo do ciclo aberto em 1961. O executivo continua provisional e a data do sufrágio tornou-se o centro da vida política: em Lisboa, os partidos, os quartéis e as ruas discutem se o voto decidirá o Governo ou se o poder ficará acima dele.',
      },
      {
        kind: 'narrator',
        when: notElectionsPostponed,
        text: 'A data de 25 de Abril de 1976 está marcada para as primeiras eleições legislativas livres em cinquenta anos. Os partidos preparam listas e comícios; os retornados fazem fila para se recensear; as mulheres inscrevem-se em massa. O PS, o PPD, o CDS e o PCP disputam cada voto, mas nas sedes partidárias e nos quartéis ninguém ignora que o resultado só valerá se quem tem as armas o aceitar.',
      },
      {
        kind: 'narrator',
        when: electionsPostponed,
        text: 'Como as eleições de 1975 foram adiadas, a 25 de Abril de 1976 não há urnas: o País discute como reconstituir a representação nacional. O executivo continua provisional e o calendário do Governo constitucional terá de ser revisto.',
      },
      {
        kind: 'narrator',
        when: notElectionsPostponed,
        text: 'O Conselho da Revolução mantém poderes de veto, oficiais moderados e radicais continuam a disputar influência e há quem proponha um Presidente forte para «pôr ordem» no País. As urnas vão falar em Abril — resta saber se o Governo que nascer delas poderá governar, ou se continuará tutelado por quem tem as armas.',
      },
      {
        kind: 'narrator',
        when: electionsPostponed,
        text: 'Sem eleições em 1975, nenhum partido pode reivindicar um mandato que as urnas não deram; o executivo continua provisional e a democracia dependerá da decisão que o País souber construir.',
      },
      {
        kind: 'speech',
        speaker: 'António Ramalho Eanes',
        role: 'Chefe do Estado-Maior do Exército',
        text: 'Senhor Presidente, a minha espada está ao serviço da Constituição e do voto popular. Um Exército que se respeite não governa: garante que o Governo surge de um voto válido e pode governar. Se assim for, Portugal terá uma democracia; se não, terá apenas outra forma de autoritarismo.',
      },
      {
        kind: 'narrator',
        text: 'O Governo decide como fecha o ciclo aberto em 1961: dar prioridade ao sufrágio, manter a tutela militar ou reforçar a Presidência e o poder dos quartéis. O País saberá se o próximo executivo nasce das urnas ou das armas.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'eleicoes_1976',
        label: 'Aceitar as eleições e entregar o Governo ao vencedor.',
        effects: {
          meters: { opiniao: 2, autoridade: 1, internacional: 1 },
          sentiments: { republicanos: 5, catolicos: 2, conservadores: 1, comunistas: -1 },
          flags: { precEleicoes1976: true },
        },
        outcome:
          'O Governo abre caminho ao sufrágio e aceita entregar o poder a quem ganhar. Se as eleições se realizam, o PS fica à frente com maioria relativa, o PPD, o CDS e o PCP entram no Parlamento e, a 27 de Junho, Ramalho Eanes é eleito Presidente da República; a 23 de Julho de 1976, Mário Soares assume a chefia do I Governo Constitucional. O Conselho da Revolução perde poderes e a democracia, ainda frágil, passa a depender da aplicação das instituições. Se o País se dividir em guerra civil, esse Governo nascerá sem autoridade sobre metade do território. Se as eleições foram adiadas, a prioridade é fixar um calendário válido, sem dar por formado um governo com base num voto inexistente.',
      },
      {
        id: 'tutela_militar',
        label: 'Manter o Conselho da Revolução como tutor do Governo.',
        effects: {
          meters: { autoridade: 0.5, opiniao: -1 },
          sentiments: { comunistas: 2, republicanos: -4, conservadores: -1, catolicos: 1 },
          flags: { precTutelaMilitar: true },
        },
        outcome:
          'O Governo tenta manter o Conselho da Revolução como tutor do executivo. Se houver eleições, o voto será limitado por poderes de veto e demissão de ministros; se foram adiadas, a tutela aplica-se ao executivo provisório. A esquerda tolera-o; o centro e a direita falam de «democracia de fachada».',
      },
      {
        id: 'presidente_forte_1976',
        label: 'Reforçar a Presidência e o poder militar para «estabilizar» o País.',
        effects: {
          meters: { autoridade: 1, ordem: 1, opiniao: -1 },
          sentiments: { conservadores: 4, catolicos: 2, monarquicos: 3, republicanos: -2, comunistas: -2 },
          flags: { precPresidenteForte: true },
        },
        outcome:
          'O Presidente da República recebe poderes excepcionais e governa com um executivo militarizado. Se houver um voto válido, os partidos sabem que a última palavra pode ficar em Belém; se o sufrágio estiver adiado, o regime fica ainda mais tutelado. A ordem volta às ruas, mas uma parte do País nunca perdoará esta solução.',
      },
    ],
  },
];
