import { PRIVATE_SCENES } from './private';
import { PREC_SCENES } from '../era1974/scenes';
import type { SceneDef } from '../../sim/types';

export const SCENES: SceneDef[] = [
  {
    id: 'p_santa_maria',
    turn: -1,
    eyebrow: 'Palácio de São Bento · Gabinete do Presidente do Conselho',
    dateLabel: '24 de janeiro de 1961',
    title: 'O paquete desaparecido',
    blocks: [
      {
        kind: 'narrator',
        text: 'O telefone toca antes das sete da manhã. Do outro lado, a voz contida de um oficial da Marinha: o paquete Santa Maria, o maior navio da Companhia Colonial, não chegou a Miami. Partiu de Lisboa a 9 de janeiro, fez escala em La Guaira e em Curaçau, e a partir daí — silêncio.',
      },
      {
        kind: 'narrator',
        text: 'Nas horas seguintes o quadro completa-se. Na madrugada de 22 de janeiro, um comando de cerca de duas dezenas de portugueses e espanhóis tomou o navio. À frente deles, o capitão Henrique Galvão, antigo oficial do regime, exilado na Venezuela, que fala em nome de um "Directório Revolucionário Ibérico de Libertação". A bordo seguiam cerca de seiscentos passageiros e trezentos e cinquenta tripulantes. O terceiro-piloto tentou resistir e foi morto a tiro.',
      },
      {
        kind: 'narrator',
        text: 'O navio desapareceu no Atlântico. A imprensa de meio mundo vive do caso. Fala-se de um rumo para África, de um desembarque em Angola, de uma revolta contra o Governo. Os americanos puseram aviões à procura. O telefone volta a tocar: é o Ministro da Defesa, general Botelho Moniz, a pedir instruções — e o Presidente da República, contra-almirante Américo Tomás, a perguntar o que se responde aos jornais.',
      },
      {
        kind: 'speech',
        speaker: 'General Botelho Moniz',
        role: 'Ministro da Defesa Nacional',
        text: 'Senhor Presidente do Conselho, isto não é um assalto: é uma afronta política montada de fora. Se respondermos com fogo, damos a Galvão a razão que procura. Se respondermos com silêncio, o mundo decide por nós.',
      },
    ],
    choices: [
      {
        id: 'dura',
        label: 'Pirataria é pirataria. Que se exija o navio e que Galvão seja tratado como criminoso comum.',
        effects: { meters: { autoridade: 2, internacional: -2, opiniao: 1 }, flags: { santaMariaDura: true } },
        outcome:
          'A nota oficial não pronuncia a palavra política: fala de pirataria, de bandidos ao serviço de interesses estrangeiros. A imprensa da situação repete-a. Lá fora, porém, o nome de Galvão enche páginas de jornais e noticiários, e o Santa Maria — rebaptizado Santa Liberdade — entra no Recife a 2 de fevereiro. Os passageiros desembarcam; os assaltantes recebem asilo no Brasil; o navio regressa ao Tejo a 16, embandeirado, como se nada fosse. O mundo viu o regime humilhado.',
      },
      {
        id: 'silencio',
        label: 'Silêncio. A Marinha e as Necessidades resolvem o caso longe dos jornais.',
        effects: { meters: { autoridade: 1, internacional: -1, opiniao: -1 }, reservas: -10, flags: { santaMariaSilencio: true } },
        outcome:
          'Durante dias, o Governo não diz palavra. A Marinha procura o navio; os diplomatas no Rio e em Washington trabalham discretamente. O Santa Maria chega ao Recife a 2 de fevereiro e a crise dissolve-se em poucos dias. O país soube pouco e tarde. O estrangeiro, esse, tomou nota de que o regime tinha um flanco frágil.',
      },
      {
        id: 'mobiliza',
        label: 'Transformar a afronta em bandeira: denunciar a mão estrangeira e mobilizar o país.',
        effects: { meters: { opiniao: 2, internacional: -3, autoridade: 1 }, flags: { santaMariaMobiliza: true } },
        outcome:
          'A rádio e os jornais falam de uma conspiração internacional contra Portugal. As manifestações de apoio ao Governo sucedem-se em Lisboa e no Porto. O Santa Maria chega ao Recife a 2 de fevereiro e os assaltantes recebem asilo no Brasil. A rua, convocada pela União Nacional, responde; as chancelarias, não. E ninguém em Lisboa sabe ainda que, enquanto o navio cruzava o Atlântico, um outro fogo se preparava em Angola.',
      },
    ],
  },

  {
    id: 't0_cassanje',
    turn: 0,
    eyebrow: 'Ministério do Ultramar · Relatório reservado',
    dateLabel: 'janeiro de 1961',
    title: 'A revolta da Baixa do Cassange',
    blocks: [
      {
        kind: 'document',
        text: 'RELATÓRIO RESERVADO — Província de Angola, distrito de Malanje. Na Baixa do Cassange, os cultivadores recusam-se a semear. Queimaram as sementes de algodão e atacaram feitores da Companhia Geral dos Algodões de Angola (Cotonang). Por trás da recusa corre um culto, um movimento religioso, dizem, em torno de Maria, que manda não trabalhar para os brancos. A companhia exige mão forte. A administração local pede instruções.',
      },
      {
        kind: 'narrator',
        text: 'É o algodão que sustenta a região: culturas obrigatórias, preços baixos, cadernos de trabalho. Não é a primeira vez que a Baixa range. É a primeira vez que range assim, com sementes no chão e guardas desarmados.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Subsecretário de Estado da Administração Ultramarina',
        text: 'Senhor Presidente, há duas maneiras de acabar com uma revolta. Uma é calá-la. A outra é ouvi-la antes que ela cresça. E ouvi-la não é bondade: é contabilidade. A Cotonang não manda em Angola — mas em Malanje manda muito.',
      },
    ],
    choices: [
      {
        id: 'esmagar',
        label: 'Ordem primeiro: esmagar a revolta e punir os cabeças.',
        effects: {
          meters: { ordem: 3, autoridade: 1, internacional: -1 },
          angola: { apoio: -4 },
          flags: { cassanjeMaoDuracao: true },
        },
        outcome:
          'A revolta é esmagada em poucos dias. Os relatórios militares falam em algumas centenas de mortos; missionários e opositores falam em milhares. A Cotonang respira; os cadernos voltam a encher-se. Na Baixa do Cassange fica um silêncio novo, e a certeza, entre quem sobreviveu, de que o Estado só sabe responder de uma maneira.',
      },
      {
        id: 'inspeccao',
        label: 'Suspender as culturas obrigatórias e mandar uma inspecção.',
        effects: {
          meters: { autoridade: -1, economia: -1, internacional: 1 },
          reservas: -20,
          angola: { apoio: 3 },
          flags: { reformaAlgodao: true },
        },
        outcome:
          'A inspecção parte para Malanje e a Cotonang protesta junto do Ministério. Os cultivadores voltam às suas terras e semeiam o que querem. Em Lisboa fica registada a ideia incómoda de que a ordem não se compra só com força. Os colonos do Norte tomam nota: o Governo hesita.',
      },
      {
        id: 'cotonang',
        label: 'É uma questão de trabalho, não de política. Que a Cotonang e a administração local resolvam.',
        effects: {
          meters: { autoridade: 1, ordem: 1 },
          angola: { apoio: -2 },
          flags: { cassanjeLaissezFaire: true },
        },
        outcome:
          'A companhia e o administrador entendem-se como sempre: pela força. A revolta apaga-se sem chegar aos jornais de Lisboa. Em Luanda e na Baixa, ninguém a esquece. E a poucas semanas de distância, no Norte, começa a correr a notícia de que há quem prepare outra coisa.',
      },
    ],
  },

  {
    id: 't0_marco',
    turn: 0,
    eyebrow: 'Conselho de Ministros · Palácio da Presidência',
    dateLabel: '20 de março de 1961',
    title: 'O Norte de Angola',
    blocks: [
      {
        kind: 'narrator',
        text: 'A 15 de março, a UPA — União das Populações de Angola, de Holden Roberto — lançou ataques coordenados a fazendas, povoações e postos no Norte de Angola, a partir de redes locais e das bases no Congo. A UPA reivindica os ataques como o início da luta armada. As primeiras notícias são um catálogo de horror: famílias de colonos mortas, trabalhadores africanos mortos, casas queimadas, gente em fuga para o mato e para o Congo.',
      },
      {
        kind: 'narrator',
        text: 'Em Angola há poucos soldados e menos estradas. A Força Aérea fala de voar sem meios. Em Luanda, os colonos armam-se como podem e exigem protecção. Nas Nações Unidas, a Libéria já pediu para se discutir Angola. O embaixador americano, Elbrick, insiste junto do Governo em "reformas imediatas".',
      },
      {
        kind: 'speech',
        speaker: 'Contra-almirante Vasco Lopes Alves',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, com os meios que lá estão não se pacifica nada. Ou se manda gente, e muita, e depressa, ou se perde o Norte. E se o Norte se perder, não respondo por Luanda.',
      },
      {
        kind: 'speech',
        speaker: 'General Botelho Moniz',
        role: 'Ministro da Defesa Nacional',
        text: 'Mandar gente, sim. Mas mandar gente sem uma palavra nova sobre o Ultramar é deitar gasolina no fogo. O mundo não nos perdoa duas vezes. Precisamos de reformas, e precisamos de as dizer alto, antes que a ONU as diga por nós.',
      },
    ],
    choices: [
      {
        id: 'forca',
        label: '«Para Angola, rapidamente e em força».',
        effects: {
          meters: { autoridade: 2, internacional: -1, opiniao: 1 },
          angola: { guerrilha: 22, controlo: -12, apoio: -4 },
          flags: { rapidamenteEmForca: true },
        },
        outcome:
          'A ordem sai nos dias seguintes, e a 13 de abril, à noite, Salazar anuncia ao país pelo rádio e pela televisão: «A explicação é Angola, e andar rapidamente e em força é o objectivo que vai pôr à prova a capacidade de decisão da Nação.» Nos dias seguintes, navios e aviões começam a despejar em Luanda os primeiros contingentes. O país percebe que há uma guerra; os que partem, também.',
      },
      {
        id: 'limitado',
        label: 'Reforço limitado e uma comissão de inquérito com reformas.',
        effects: {
          meters: { internacional: 1, autoridade: -1, exercito: -1 },
          angola: { guerrilha: 24, controlo: -12, apoio: -3 },
          flags: { reforcoLimitado: true },
        },
        outcome:
          'Anunciam-se reforços contidos e uma comissão de estudo do Ultramar. Meia medida para uma guerra inteira: em Lisboa ninguém rompe com ninguém, e em Angola continua-se à espera. A ala dura do regime ferve em surdina; Botelho Moniz aplaude em público e conspira em privado.',
      },
      {
        id: 'esperar',
        label: 'Condenar a subversão estrangeira e deixar a administração local responder.',
        effects: {
          meters: { autoridade: -2, internacional: -1, opiniao: -1 },
          angola: { guerrilha: 28, controlo: -18, apoio: -5 },
          flags: { esperar1961: true },
        },
        outcome:
          'O comunicado oficial fala de terroristas vindos do estrangeiro e de uma administração que sabe cumprir o seu dever. Em Luanda, os colonos sentem-se abandonados. Em Nova Iorque, o caso de Angola entra na ordem do dia do Conselho de Segurança. E no Norte, a UPA passeia-se por povoações onde já não há bandeira portuguesa.',
      },
    ],
  },

  {
    id: 't0_abrilada',
    turn: 0,
    when: (s) => s.flags.abriladaResolvida !== true,
    eyebrow: 'Gabinete do Presidente do Conselho · Noite de 13 de abril',
    dateLabel: '13 de abril de 1961',
    title: 'A Abrilada',
    blocks: [
      {
        kind: 'narrator',
        text: 'O telefone volta a tocar. Do outro lado está um oficial da Aeronáutica que se manteve leal: o general Botelho Moniz encontrou-se com o embaixador americano, generais e oficiais da Força Aérea encontraram-se longe dos olhos do Governo e falou-se em «reformas imediatas» e em demitir Salazar. Ao início da tarde de 13 de abril, os conspiradores reuniram-se para consumar a substituição. Não contavam com a rapidez de São Bento.',
      },
      {
        kind: 'narrator',
        text: 'O Presidente da República está no Palácio, à espera de uma decisão. A Guarda Nacional e a PIDE ocupam os pontos sensíveis de Lisboa. Botelho Moniz, Almeida Fernandes — o Ministro do Exército — e Vasco Lopes Alves pediram demissão. Do lado de lá, ninguém disparou um tiro.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Professor do Instituto Superior de Estudos Ultramarinos',
        text: 'Senhor Presidente, Vossa Excelência sabe que eu não sou homem de quartel. Mas se é para fazer reformas no Ultramar, agora é o momento: quem se lhe opunha está de saída. Se Vossa Excelência me chamar, vou.',
      },
    ],
    choices: [
      {
        id: 'assume',
        label: 'Aceitar as demissões: o Presidente do Conselho assume a Defesa e chama Adriano Moreira para o Ultramar.',
        effects: {
          meters: { autoridade: 3, exercito: -4 },
          angola: { comando: 4 },
          flags: { salazarDefesa: true, moreiraUltramar: true, abriladaResolvida: true },
        },
        outcome:
          'Os decretos saem ainda no dia 13: Botelho Moniz, Almeida Fernandes e Vasco Lopes Alves são exonerados, a seu pedido. Salazar é Ministro da Defesa; Mário Silva, Ministro do Exército; Adriano Moreira, Ministro do Ultramar. A 4 de maio, Franco Nogueira assume os Negócios Estrangeiros. A ala conspiratória dos quartéis foi decapitada — e guardou o golpe na memória.',
      },
      {
        id: 'perdoa',
        label: 'Perdoar e manter Botelho Moniz: um Governo de abertura nacional.',
        effects: {
          meters: { autoridade: -3, exercito: 2, internacional: 2, opiniao: 1 },
          flags: { aberturaAbril1961: true, moreiraUltramar: true, abriladaResolvida: true },
        },
        outcome:
          'Botelho Moniz fica na Defesa e sai reforçado; o País e a América respiram. Adriano Moreira entra no Ultramar e Franco Nogueira nas Necessidades. Mas a ala dura do regime — e os generais que se julgavam traídos por um chefe que perdoa — não perdoam a clemência. O golpe falhou; a divisão fica dentro de casa.',
      },
      {
        id: 'purga',
        label: 'Punição exemplar: demitir e afastar das Forças Armadas todos os implicados.',
        effects: {
          meters: { autoridade: 2, exercito: -7, ordem: 2 },
          angola: { comando: 2 },
          flags: { salazarDefesa: true, purgas1961: true, moreiraUltramar: true, abriladaResolvida: true },
        },
        outcome:
          'Não há clemência: os implicados são demitidos, alguns passam à reserva, outros são vigiados. Salazar assume a Defesa, Mário Silva o Exército, Adriano Moreira o Ultramar. A oficialidade fecha-se em copas. Obedece — e conta. Cada oficial que vê um companheiro de armas humilhado sem culpa formada é mais um homem que, um dia, pode ouvir quem fale em mudar isto. À noite, Salazar explica ao país que assumiu a Defesa porque a explicação é Angola.',
      },
    ],
  },

  {
    id: 't1_gente',
    turn: 1,
    eyebrow: 'Gabinete do Presidente do Conselho · Audiências',
    dateLabel: 'Maio de 1961',
    title: 'Gente que vem de longe',
    blocks: [
      {
        kind: 'narrator',
        text: 'Maio de 1961. Esta semana, o gabinete abriu as portas a gente que não veio tratar de protocolo: trouxeram cartas, queixas e agradecimentos. Alguns fizeram centenas de quilómetros; outros escreveram do outro lado do Atlântico.',
      },
      {
        kind: 'speech',
        speaker: 'Padre Manuel Torres',
        role: 'Missionário no Norte de Angola',
        when: (s) => s.flags.ans_req_missoes === 'sim' || s.flags.ans_req_missoes === 'parcial',
        text: 'Senhor Presidente, vim de Uíge para lhe agradecer em nome de três missões. Os telhados estão novos e as crianças já têm quinino. Não lhe prometo que rezem por si — mas esta semana ninguém passou medo sozinho.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.ans_req_missoes === 'nao',
        text: 'O Padre Manuel Torres não chegou a ser recebido: a missão de Quibaxe foi queimada poucos dias antes e ele ficou no Norte a enterrar três catequistas. Chegou uma carta sua, escrita a lápis, que o chefe de gabinete leu em voz alta.',
      },
      {
        kind: 'speech',
        speaker: 'D. Aida Ramalho',
        role: 'Mãe de um universitário convocado',
        when: (s) => s.flags.ans_req_estudantes === 'sim',
        text: 'Senhor Presidente, sou a mãe do Manuel. Vim de Coimbra só para lhe dizer obrigada. Ele fez os exames, passou, e apresentou-se no quartel como prometi. Sei que os oficiais resmungaram; eu também resmungo todos os dias contra a guerra — mas hoje não.',
      },
      {
        kind: 'speech',
        speaker: 'Capitão Álvaro Mendes',
        role: 'Oficial do Exército em Angola, de licença',
        when: (s) => s.flags.ans_req_helicopteros === 'nao',
        text: 'Senhor Presidente, vim de licença e pedi para o ver. O senhor não me conhece: sou o capitão Mendes, do Norte. Não venho pedir nada — os meus feridos já morreram ou sararam. Vim só dizer-lhe que os números que lhe chegam à mesa têm nomes, e que os nomes ficam.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.ans_req_helicopteros === 'sim',
        text: 'O capitão Mendes não veio: mandou um bilhete do Norte, em papel de carta militar, a agradecer os helicópteros. «Hoje dois feridos chegaram a Luanda em duas horas», escreveu. «Os meus homens já não olham para o céu como se fosse mentira.»',
      },
    ],
    daysLater: 'Na semana seguinte',
    choices: [
      {
        id: 'um_a_um',
        label: 'Ouvir cada um, um por um, e prometer apenas o que se pode cumprir.',
        effects: { meters: { opiniao: 1, autoridade: 0.5 } },
        outcome:
          'Salazar ouve cada caso um a um, sem imprensa e sem fotografias. Cada caso termina com uma promessa escrita ou com um silêncio que dura até à porta. Em Lisboa comenta-se que o Presidente do Conselho perdeu uma tarde inteira a ouvir gente que não vota.',
      },
      {
        id: 'todos_juntos',
        label: 'Recebê-los todos juntos, à porta do gabinete, para a fotografia da imprensa.',
        effects: { meters: { opiniao: 0.5, autoridade: 1 } },
        outcome:
          'A fotografia da audiência colectiva sai em todos os jornais da situação. O País comove-se. Os que estavam na sala, esses, saem com a sensação estranha de terem servido de cenário.',
      },
      {
        id: 'chefe_gabinete',
        label: 'Mandá-los ao chefe de gabinete: o Presidente do Conselho não recebe queixas.',
        effects: { meters: { autoridade: 0.5, opiniao: -1 } },
        outcome:
          'O Dr. Vasconcelos trata dos pedidos no gabinete ao lado e toma nota de tudo. Uma pergunta sobre cartas de soldados chega a um contínuo. O contínuo não sabe responder. A história chega a Lisboa antes do fim da semana.',
      },
    ],
  },

  {
    id: 't1_chegada',
    turn: 1,
    eyebrow: 'Comando Militar de Angola · Relatório ao Presidente do Conselho',
    dateLabel: 'maio de 1961',
    title: 'As primeiras tropas',
    blocks: [
      {
        kind: 'document',
        text: 'RELATÓRIO — LUANDA, MAIO DE 1961. Chegaram os primeiros contingentes; o Norte continua às escuras. Estradas cortadas, fazendas abandonadas, povoações sem autoridade. A UPA move-se nas matas e volta a atravessar a fronteira quando lhe convém. Os colonos pedem armas e protecção. Faltam guias, faltam mapas, falta aviação de transporte.',
      },
      {
        kind: 'narrator',
        text: 'O comandante pede uma linha clara: o que fazer com os homens que chegam. O tempo das colunas é o tempo das chuvas e das picadas; cada dia de indecisão custa vidas, colheitas e autoridade.',
      },
      {
        kind: 'speech',
        speaker: 'General Monteiro Libório',
        role: 'Comandante das forças em Angola',
        text: 'Senhor Presidente, os soldados que vão para o Norte não conhecem aquela terra. Quem a conhece são os angolanos. Sem eles, andamos às cegas e a terra fica por conquistar duas vezes.',
      },
    ],
    choices: [
      {
        id: 'reocupar',
        label: 'Reocupar as povoações do Norte e reabrir as fazendas: a bandeira onde estava.',
        effects: {
          meters: { autoridade: 1, opiniao: 1 },
          angola: { controlo: 4, guerrilha: 1, apoio: -1 },
          flags: { reocupacaoNorte: true },
        },
        outcome:
          'As colunas partem para norte. Povoação a povoação, a bandeira volta a ser içada; as fazendas reabrem com medo e com pressa. A UPA recua para as matas e para o outro lado da fronteira, onde se refaz. O Norte é português de dia e ninguém o é de noite.',
      },
      {
        id: 'defender',
        label: 'Defender os colonos e os centros urbanos; não dispersar forças.',
        effects: {
          meters: { autoridade: 1 },
          angola: { controlo: 1, guerrilha: 2 },
          flags: { defensiva: true },
        },
        outcome:
          'As cidades ficam seguras e os colonos acalmam-se. Mas o interior fica entregue a si próprio: a UPA instala-se nas povoações abandonadas, cobra impostos, julga e recruta. Quando enfim se olhar para o mapa, haverá lá um outro país a crescer.',
      },
      {
        id: 'locais',
        label: 'Colunas com guias locais e recrutamento de soldados angolanos.',
        effects: {
          meters: { exercito: 1, autoridade: -1 },
          reservas: -60,
          angola: { controlo: 2, guerrilha: -1, apoio: 2 },
          flags: { tropasLocais: true },
        },
        outcome:
          'Compram-se guias, recrutam-se carregadores e soldados angolanos que conhecem cada picada e cada língua. Metade dos guias são antigos trabalhadores das roças; sabem os nomes dos sobas e as horas em que os rios se atravessam. As colunas andam mais depressa e erram menos. Nas fazendas e nas sanzalas, porém, mais de um colono torce o nariz: "agora é que eles têm armas". E há quem diga que se está a armar o inimigo para o servir.',
      },
    ],
  },

  {
    id: 't1_onu',
    turn: 1,
    eyebrow: 'Ministério dos Negócios Estrangeiros · Palácio das Necessidades',
    dateLabel: '9 de junho de 1961',
    title: 'Nova Iorque condena',
    blocks: [
      {
        kind: 'narrator',
        text: 'O Conselho de Segurança acaba de aprovar a Resolução 163: Angola é território não autónomo e o Subcomité da ONU fica encarregado de estudar a situação. Portugal recusa prestar informações e contesta a competência da Assembleia-Geral. Franco Nogueira, o novo Ministro dos Negócios Estrangeiros, pede instruções antes do próximo debate.',
      },
      {
        kind: 'speech',
        speaker: 'Franco Nogueira',
        role: 'Ministro dos Negócios Estrangeiros',
        text: 'Senhor Presidente, a tese jurídica é clara: Angola é província ultramarina, Portugal é uno e indivisível, e a ONU não tem jurisdição sobre o que se passa dentro de Portugal. Podemos defendê-la com unhas e dentes, e perdê-la todos os anos. Ou podemos ganhar tempo, e alguns amigos, com uma concessão de forma. A decisão cabe a Vossa Excelência.',
      },
    ],
    choices: [
      {
        id: 'rejeitar',
        label: 'Províncias ultramarinas: Portugal não presta contas. Rejeitar a resolução e contestar a competência da ONU.',
        effects: {
          meters: { autoridade: 2, internacional: -4, opiniao: 1 },
          flags: { teseUnitarista: true },
        },
        outcome:
          'A delegação portuguesa recusa a competência da ONU e recusa prestar informações. A tese unitarista fica gravada como doutrina de Estado. O país aplaude a firmeza; em Nova Iorque, a agenda contra Portugal enche-se de novos pontos. A Resolução 163 é a primeira de muitas.',
      },
      {
        id: 'dialogo',
        label: 'Aceitar conversas e convidar a ONU a visitar Angola.',
        effects: {
          meters: { internacional: 3, autoridade: -2, opiniao: -1 },
          flags: { dialogoOnu: true },
        },
        outcome:
          'Portugal responde que não tem nada a esconder e abre a porta a uma visita. Em Nova Iorque a surpresa é grande; em Lisboa, os jornais da situação falam de cedência — e há quem fale em traição. A ala dura acusa o Governo de dar a mão a quem quer desmembrar o Império. Mas pela primeira vez, em meses, alguém em Londres e em Washington diz que Portugal talvez não seja impossível de ouvir.',
      },
      {
        id: 'aliados',
        label: 'Guerra diplomática: mobilizar Londres e Washington para travar o debate.',
        effects: {
          reservas: -60,
          meters: { internacional: 1, autoridade: 1 },
          flags: { aliadosOnu: true },
        },
        outcome:
          'Telegramas para Londres, Washington e Paris; argumentos da NATO, do Atlântico, do anticomunismo. Os aliados ouvem, agradecem e prometem «compreensão». Na votação, França e Reino Unido abstêm-se e Washington vota a favor com um discurso sobre o diálogo. A ONU continua a condenar Portugal por maioria esmagadora, mas a máquina diplomática aprendeu a arte de perder mais devagar.',
      },
    ],
  },

  {
    id: 't2_goa',
    turn: 2,
    eyebrow: 'Estado da Índia · Comunicado urgente',
    dateLabel: '18 de dezembro de 1961',
    title: 'Trinta e seis horas',
    blocks: [
      {
        kind: 'narrator',
        text: 'Na noite de 17 para 18 de dezembro, o Exército indiano atravessou a fronteira de Goa, Damão e Diu. Entre trinta e quarenta e cinco mil homens, aviões e navios contra alguns milhares de soldados dispersos. O aeroporto de Dabolim foi bombardeado na primeira hora; as comunicações com Lisboa caíram.',
      },
      {
        kind: 'narrator',
        text: 'Goa é o símbolo de um império que o regime diz do Minho a Timor. Quatro dias antes, Lisboa enviou ao governador-geral, general Vassalo e Silva, uma ordem expressa: resistir até ao fim e não admitir tréguas nem negociação — «apenas poderá haver soldados e marinheiros vitoriosos ou mortos». Em Lisboa, os jornais preparam edições que falam de resistência heróica.',
      },
      {
        kind: 'speech',
        speaker: 'Franco Nogueira',
        role: 'Ministro dos Negócios Estrangeiros',
        text: 'Senhor Presidente, não temos navios nem aviões que cheguem a Goa em socorro de ninguém. A União Indiana tem dezenas de milhares de homens e nós alguns milhares. Resistir é uma ordem que só pode acabar de uma maneira; não resistir é uma rendição que este país não perdoa. Em Nova Iorque, pelo menos, ainda podemos obrigar o Conselho de Segurança a ouvir-nos.',
      },
    ],
    choices: [
      {
        id: 'resistir',
        label: 'Resistir até ao fim. Não há rendição portuguesa.',
        effects: {
          meters: { autoridade: 1, opiniao: -2, internacional: -2, exercito: -1 },
          flags: { goaResistir: true },
        },
        outcome:
          'A ordem era resistir até ao fim. Goa resiste trinta e seis horas; a 19 de dezembro, Vassalo e Silva desobedece e assina a rendição incondicional às 20h30, alegando evitar um massacre inútil. Entre três mil e quatro mil e quinhentos soldados são feitos prisioneiros. Em Lisboa, o Governo fala de traição; o governador será julgado e expulso do Exército. Nas casas dos soldados prisioneiros, reza-se e espera-se.',
      },
      {
        id: 'poupar',
        label: 'Autorizar o governador a poupar vidas, se a resistência for inútil.',
        effects: {
          meters: { autoridade: -2, opiniao: 1, internacional: 1, exercito: 1 },
          flags: { goaRendicao: true },
        },
        outcome:
          'Vassalo e Silva rende-se a 19 de dezembro, com Goa já perdida, e poupa os seus homens a um sacrifício sem sentido. A ala dura fala de humilhação e de traição; nas casas dos soldados que voltam, respira-se. O Estado da Índia está perdido — e, por uma vez, Lisboa poupou vidas e chamou-lhe rendição.',
      },
      {
        id: 'apelo',
        label: 'Apelo dramático aos aliados e ao Conselho de Segurança.',
        effects: {
          reservas: -40,
          meters: { internacional: -1, autoridade: 1, opiniao: 0 },
          flags: { goaApelo: true },
        },
        outcome:
          'Portugal pede a convocação urgente do Conselho de Segurança. O órgão reúne-se, ouve; o veto soviético trava tudo e franceses e britânicos limitam-se a lamentar. Goa cai em trinta e seis horas. Nos corredores da ONU fica a ideia de que Portugal acredita mesmo que os aliados morrerão por Goa. Os aliados, esses, mandam condolências.',
      },
    ],
  },

  {
    id: 't2_rostos',
    turn: 2,
    eyebrow: 'Gabinete do Presidente do Conselho · Audiências de Novembro',
    dateLabel: 'Novembro de 1961',
    title: 'O que se semeou',
    blocks: [
      {
        kind: 'narrator',
        text: 'Novembro de 1961. O gabinete recebe esta semana gente que veio trazer notícias do que se decidiu nos meses anteriores. Não há protocolo nem fotógrafos: há cartas, mãos e rostos.',
      },
      {
        kind: 'speech',
        speaker: 'Padre Manuel Torres',
        role: 'Missionário no Norte de Angola',
        when: (s) => s.flags.ans_req_refugiados === 'sim',
        text: 'Senhor Presidente, venho de Uíge. Os acampamentos têm telhado, há sopa todas as noites e as crianças voltaram a dormir sem frio. Esta semana ninguém me chamou para enterrar ninguém.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.ans_req_refugiados === 'nao',
        text: 'O Padre Manuel Torres não veio. Mandou uma carta de duas linhas: «As chuvas levaram três crianças de uma só família. Enterrei-as eu. Rezo pelo senhor Presidente.»',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Joaquim Mbala',
        role: 'Professor primário em Malanje',
        when: (s) => s.flags.ans_req_escola === 'sim' || s.flags.ans_req_escola === 'parcial',
        text: 'Senhor Presidente, a escola de Malanje abriu. Quarenta e cinco crianças têm banco e livro; as mães mandam-me perguntar se para o ano há segunda sala. Vim de propósito a Lisboa para lhe dizer isto.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.ans_req_escola === 'nao',
        text: 'O Dr. Joaquim Mbala escreveu uma carta curta: «A escola continua fechada. Quarenta e cinco crianças continuam à porta. Não as esqueci, nem me esqueci do senhor.»',
      },
      {
        kind: 'speech',
        speaker: 'Capitão Álvaro Mendes',
        role: 'Oficial do Exército em Angola',
        when: (s) => s.flags.ans_req_guias === 'sim',
        text: 'Senhor Presidente, sou o capitão Mendes. Vim de licença e pedi para lhe agradecer: os guias abriram-nos as picadas e chegámos antes da UPA. Os meus homens já não dizem que estão sozinhos.',
      },
    ],
    daysLater: 'Na semana seguinte',
    choices: [
      {
        id: 'prometer_mais',
        label: 'Prometer mais meios às obras que estão a resultar.',
        effects: { reservas: -30, angola: { apoio: 1 } },
        outcome:
          'Salazar autoriza um reforço discreto para as obras que ainda estão de pé. O dinheiro sai das reservas sem passar pelo Conselho. As cartas de agradecimento chegam ao gabinete; os pedidos de novas verbas ficam por responder.',
      },
      {
        id: 'rumo',
        label: 'Manter o rumo: o que foi decidido, decidido fica.',
        effects: { meters: { autoridade: 0.5 } },
        outcome:
          'Sem novas promessas nem novos gastos, o gabinete fecha a semana como a abriu. Quem saiu satisfeito voltará a pedir; quem saiu de mãos vazias escreverá outra vez. O Presidente do Conselho não deve favores a ninguém.',
      },
      {
        id: 'imprensa',
        label: 'Chamar a imprensa para mostrar as obras que se fizeram.',
        effects: { meters: { opiniao: 0.8, autoridade: -0.3 } },
        outcome:
          'A fotografia dos visitantes sai em três jornais. O País comove-se; os adversários do Ministro Moreira perguntam por que razão as obras só aparecem quando há fotógrafos. Os que estavam presentes saem com a sensação de terem servido de cenário.',
      },
    ],
  },

  {
    id: 't2_balanco',
    turn: 2,
    eyebrow: 'Conselho de Ministros · Fim de ano',
    dateLabel: '28 de dezembro de 1961',
    title: 'O balanço do ano',
    blocks: [
      {
        kind: 'narrator',
        text: 'O ano acaba em surdina. Em Nova Iorque foi criado o Comité dos Sete para tratar dos territórios sob administração portuguesa. Em Angola, a guerra não tem fim à vista. Em Lisboa, as famílias contam os filhos que partiram e os que não voltaram. Ninguém faz o balanço em voz alta.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, o país aguenta muito, mas não aguenta o que não compreende. Se lhe dissermos a verdade — que a guerra será longa e que as reformas são a única maneira de a ganhar —, talvez ele nos siga. Se lhe mentirmos, mais cedo ou mais tarde a mentira cobra juros.',
      },
    ],
    choices: [
      {
        id: 'franqueza',
        label: 'Falar ao país com franqueza: o ano foi mau e a guerra será longa.',
        effects: {
          meters: { opiniao: 3, autoridade: -1, internacional: 1 },
          flags: { franqueza1961: true },
        },
        outcome:
          'O discurso de fim de ano não promete vitórias fáceis. Fala de sacrifício, de anos difíceis, de reformas necessárias. Os jornais da situação engolem a seco; a oposição não sabe bem o que dizer. Nas cidades, muitos respiram; nas bolsas, os títulos cedem; nos quartéis, fala-se em fraqueza. Nos quartéis, alguns oficiais perguntam se um Governo que admite dificuldades não estará a admitir fraqueza.',
      },
      {
        id: 'firmeza',
        label: 'Firmeza e optimismo: a Nação está unida e nada abalará a sua determinação.',
        effects: {
          meters: { opiniao: 1, autoridade: 2, internacional: -1 },
          flags: { otimismo1961: true },
        },
        outcome:
          'O discurso é um hino: Portugal cumpre o seu dever, os soldados são heróis, o Ultramar é uno e indivisível. Os jornais aplaudem em manchetes; a rua, nos primeiros dias. Quem tem um filho em Angola à espera de carta não se engana: a guerra continua, e o Governo não disse quanto tempo.',
      },
      {
        id: 'censura',
        label: 'Silêncio e censura: que o país não saiba o que custou.',
        effects: {
          meters: { ordem: 3, opiniao: -2, autoridade: 1 },
          flags: { censura1961: true },
        },
        outcome:
          'As listas de baixas encolhem nos jornais; as notícias de Angola falam de calma e de progresso. A censura trabalha dia e noite. Nas casas onde falta um filho, ninguém precisa de jornais para saber. E nas universidades, entre os jovens que vão ser chamados amanhã, começa a formar-se uma raiva surda.',
      },
    ],
  },

  {
    id: 't3_estudantes',
    turn: 3,
    eyebrow: 'Ministério do Interior · Nota urgente',
    dateLabel: '24 de março de 1962',
    title: 'A Cidade Universitária',
    blocks: [
      {
        kind: 'narrator',
        text: 'Os estudantes de Lisboa querem comemorar o Dia do Estudante, a 24 de março. O Ministério da Educação proibiu. A Reunião Inter-Associações decidiu desafiar a proibição. Esta manhã, a Polícia de Choque ocupou a Cidade Universitária e carregou sobre centenas de jovens.',
      },
      {
        kind: 'narrator',
        text: 'O reitor da Universidade de Lisboa, Marcelo Caetano, protesta contra a invasão da Universidade. Se o Governo não recuar, diz, não lhe restará outra saída senão demitir-se. Em Coimbra, os estudantes votam o "luto académico" — greve às aulas. A censura impede que os jornais portugueses noticiem o caso; lá fora, a imprensa estrangeira já fala da crise universitária.',
      },
      {
        kind: 'speech',
        speaker: 'Marcelo Caetano',
        role: 'Reitor da Universidade de Lisboa',
        text: 'Senhor Presidente, eu servi o Estado Novo desde o seu início e não é agora que lhe vou faltar. Mas a Universidade não é um quartel, e os estudantes não são inimigos. Se a proibição se mantiver e a polícia continuar dentro da Universidade, não poderei continuar à frente da reitoria.',
      },
    ],
    choices: [
      {
        id: 'reprimir',
        label: 'A ordem primeiro: a polícia mantém a Cidade Universitária e o Dia do Estudante não se celebra.',
        effects: {
          meters: { ordem: 2, autoridade: -1, opiniao: -2, internacional: -1 },
          flags: { repressaoEstudantil: true },
        },
        aideLine: 'Senhor Presidente, a polícia mantém a Cidade Universitária ocupada. Há estudantes detidos e o reitor quer falar consigo.',
        outcome:
          'A proibição mantém-se e a Polícia de Choque ocupa a Cidade Universitária. O Governo chega a autorizar as celebrações para 7 e 8 de abril, mas volta atrás a 5 de abril; nesse dia Marcelo Caetano demite-se de reitor. O luto académico dura até junho; em maio, uma greve de fome iniciada por oitenta e um estudantes na cantina termina com centenas de detidos quando a polícia cerca o edifício. Os jornais portugueses não dão uma linha; a imprensa estrangeira noticia. Nos corredores de Letras e de Direito, os nomes dos detidos passam de mão em mão.',
      },
      {
        id: 'recuar',
        label: 'Recuar: autorizar as celebrações e receber Caetano no gabinete.',
        effects: {
          meters: { autoridade: -1, opiniao: 3, ordem: -1 },
          flags: { aberturaUniversitaria: true, caetanoAliado: true },
        },
        aideLine: 'Senhor Presidente, a polícia já saiu da Cidade Universitária. Os estudantes receptionam a decisão e o reitor quer falar consigo.',
        outcome:
          'O Governo autoriza as celebrações para 7 e 8 de abril e a polícia deixa a Cidade Universitária. Caetano fica na reitoria e sai dela com mais prestígio do que entrou: agradece a Salazar em privado e não promete nada sobre a liberdade de associação. A Universidade fica protegida, não mais livre. Os estudantes cantam e discursam sem polícia à porta. Nas fileiras da ala dura do regime fala-se de fraqueza e de um reitor que se julga chefe do Governo. O Presidente do Conselho comprou tempo — e talvez um aliado para o dia em que a cadeira apertar.',
      },
      {
        id: 'negociar',
        label: 'Proibir a rua, mas negociar com Caetano uma saída honrosa.',
        effects: {
          reservas: -20,
          meters: { ordem: 1, opiniao: 0, autoridade: 0 },
          flags: { caetanoNegociado: true },
        },
        aideLine: 'Senhor Presidente, a Cidade Universitária foi evacuada sem prisões. A comissão mista estuda o regimento e o reitor pede uma reunião consigo.',
        outcome:
          'A Cidade Universitária é evacuada sem cargas, e uma comissão mista estuda o regimento das associações. Caetano não se demite, mas também não ganha. Os estudantes voltam às aulas com a sensação de que ganharam meias vitórias. Em Lisboa e em Coimbra, o movimento continua vivo, à espera de outra ocasião.',
      },
    ],
  },

  {
    id: 't3_o_que_o_norte_pede',
    turn: 3,
    eyebrow: 'Gabinete do Presidente do Conselho · Março de 1962',
    dateLabel: 'Março de 1962',
    title: 'O que o Norte pede',
    blocks: [
      {
        kind: 'narrator',
        text: 'Março de 1962. Chegam do Ultramar as notícias do que os postos médicos, as escolas e os livros compraram — ou não compraram.',
      },
      {
        kind: 'speech',
        speaker: 'General Venâncio Deslandes',
        role: 'Governador-Geral e Comandante-Chefe de Angola',
        when: (s) => s.flags.ans_req_deslandes_saude === 'sim',
        text: 'Senhor Presidente, o posto médico de Uíge atendeu duzentas pessoas no primeiro mês. Os sobas das sanzalas vizinhas já não vão pedir justiça à UPA: vêm bater à porta do administrador.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.ans_req_deslandes_saude === 'nao',
        text: 'O posto médico não abriu. Em Uíge, os doentes continuam a ser levados de carroça a Malanje, quando há carroça. O administrador escreve que os chefes das sanzalas deixaram de aparecer.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Joaquim Mbala',
        role: 'Professor primário em Malanje',
        when: (s) => s.flags.ans_req_mbala_2 === 'sim',
        text: 'Senhor Presidente, as lanternas estão acesas até às nove da noite em Malanje. Trinta crianças estudam depois do jantar; os pais pagam-me em milho e em galinhas o que o Estado não paga.',
      },
      {
        kind: 'speech',
        speaker: 'D. Aida Ramalho',
        role: 'Mãe de um universitário convocado',
        when: (s) => s.flags.ans_req_aida_2 === 'sim',
        text: 'Senhor Presidente, as mães de Coimbra ouviram o seu discurso. O meu Manuel leu-o em voz alta no quartel e os oficiais fizeram cara feia — mas as mães, essas, ouviram.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.ans_req_aida_2 === 'nao',
        text: 'As mães de Coimbra leram os jornais e não encontraram lá os nomes dos filhos. D. Aida Ramalho voltou a escrever, em papel de carta escolar: «O senhor falou da Nação. Nós somos a Nação que tem filhos em Angola».',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'discurso',
        label: 'Citar estas obras no discurso de Páscoa, sem prometer mais nada.',
        effects: { meters: { opiniao: 0.8, autoridade: 0.3 } },
        outcome:
          'O discurso de Páscoa enumera escolas, postos médicos e estradas com números exactos. É seco, quase contabilístico, e por isso mesmo ninguém o pode acusar de demagogia. Em Malanje, o Dr. Mbala manda afixar o recorte na parede da escola.',
      },
      {
        id: 'dobro',
        label: 'Prometer o dobro para o ano.',
        effects: { meters: { opiniao: 0.5, autoridade: -0.5 } },
        outcome:
          'O gabinete anuncia que as obras vão duplicar em 1963. O Padre Torres agradece; o Ministro das Finanças pede para falar consigo antes do próximo orçamento. As promessas de hoje são as contas de amanhã.',
      },
      {
        id: 'feito',
        label: 'Dizer que o Governo já fez o que podia.',
        effects: { meters: { autoridade: 0.6, opiniao: -0.8 } },
        outcome:
          'A frase sai curta e definitiva: «O Governo fez o que estava ao seu alcance». Em Lisboa, os jornais da situação aplaudem a firmeza. No Norte, quem esperava mais encolhe os ombros e volta para casa.',
      },
    ],
  },

  {
    id: 't3_reformas',
    turn: 3,
    eyebrow: 'Ministério do Ultramar · Anteprojecto de decreto',
    dateLabel: '27 de abril de 1962',
    title: 'O Código e os colonos',
    blocks: [
      {
        kind: 'narrator',
        text: 'Adriano Moreira tem pronto um Código do Trabalho Rural para as províncias de África: contrato escrito, salário mínimo, horários e fiscalização do trabalho. A proibição das culturas obrigatórias — o algodão da Cotonang — já tinha sido decidida em 1961; o Código é o complemento que falta. É o que resta da promessa de autonomia progressiva e irreversível dos territórios.',
      },
      {
        kind: 'narrator',
        text: 'A reacção não se fez esperar. As associações de colonos de Angola e Moçambique falam de "traição aos interesses de Portugal". A Cotonang e as companhias de café e sisal movem influências em Lisboa. Na imprensa da situação, Moreira é tratado por "o ministro dos indígenas". A ala dura do Governo aguarda uma palavra do Presidente do Conselho.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, quem trabalha nas culturas obrigatórias não é um inimigo: é um homem a quem se prometeu trabalho e que só recebeu um caderno. Se lhe dermos contrato e salário, damos-lhe uma razão para ficar do lado de Portugal. Se o deixarmos como está, a UPA não precisa de recrutar ninguém.',
      },
      {
        kind: 'speech',
        speaker: 'Associações de colonos',
        role: 'Associação Comercial de Angola · parecer entregue ao Ministério',
        text: 'Senhor Presidente, o senhor ministro chama-lhe justiça. Em Malanje e no Huambo chamam-lhe ruína. Quem lavrou aquela terra não tem contrato escrito nem salário mínimo: tem uma dívida ao banco e uma família em Lisboa. Mexam no algodão e no café, e o Norte fica sem colonos. Sem colonos, não há quem pague a guerra.',
      },
    ],
    choices: [
      {
        id: 'apoiar',
        label: 'Apoiar Moreira: publicar o Código do Trabalho Rural e alargar a protecção das terras.',
        effects: {
          reservas: -60,
          meters: { autoridade: -2, internacional: 2, economia: -1 },
          angola: { apoio: 5 },
          flags: { moreiraApoiado: true },
        },
        outcome:
          'O Código do Trabalho Rural (Decreto n.º 44 309) é publicado a 27 de abril e entra em vigor a 1 de outubro. A Organização Internacional do Trabalho, que desde 1961 conduzia um inquérito por queixa do Gana, acompanha agora a aplicação do Código — e não esconde as dúvidas. Nas sanzalas corre a notícia de que o papel agora vale mais do que a palavra do capataz. Nas associações de colonos fala-se em conspiração; em Lisboa, há ministros que já não cumprimentam Moreira.',
      },
      {
        id: 'controlada',
        label: 'Publicar o Código, mas travar a autonomia: o Ultramar é uno e indivisível.',
        effects: {
          meters: { internacional: 1, autoridade: 0, economia: 0 },
          angola: { apoio: 2 },
          flags: { reformaControlada: true },
        },
        outcome:
          'O Código sai, mas acompanhado de um aviso: não há autonomia, não há federalismo, não há cedências à ONU. Moreira agradece em público e engole em privado. Os colonos acalmam-se; os diplomáticos estrangeiros anotam que Lisboa continua a mudar de linguagem sem mudar de doutrina.',
      },
      {
        id: 'travar',
        label: 'Chamar Moreira à razão: primeiro a guerra, depois as reformas.',
        effects: {
          meters: { autoridade: 1, internacional: -1 },
          angola: { apoio: -2 },
          flags: { moreiraTravado: true },
        },
        outcome:
          'O Código fica na gaveta. As culturas obrigatórias acabaram por decreto em 1961, mas o trabalho nas roças continua o mesmo. Moreira sai do gabinete sem dizer palavra. A Cotonang e os colonos rejubilam em silêncio; nas associações comerciais de Luanda fala-se de vitória. Em Nova Iorque, o representante da Libéria lê em voz alta os números da mortalidade infantil em Angola; ninguém em Lisboa lhe responde.',
      },
    ],
  },

  {
    id: 't4_guerra',
    turn: 4,
    eyebrow: 'Estado-Maior do Exército · Relatório de situação',
    dateLabel: 'julho de 1962',
    title: 'A guerrilha aprende',
    blocks: [
      {
        kind: 'document',
        text: 'SITUAÇÃO EM ANGOLA — LUANDA, JULHO DE 1962. A 27 de março nasceu a FNLA, da fusão da UPA de Holden Roberto com outros grupos; a 5 de abril foi anunciado o GRAE, governo no exílio. Mantém bases no Congo e reaparece onde não há tropa. O MPLA de Agostinho Neto, dividido e a reconstruir-se, tenta instalar-se nos Dembos e em Cabinda e mantém redes em Luanda. As colunas portuguesas reocupam povoações de dia; à noite, o mato é de quem o conhece. O dispositivo precisa de mais homens, ou de mais asas, ou de melhores olhos.',
      },
      {
        kind: 'narrator',
        text: 'O comandante em Angola pede uma decisão de fundo sobre a força: mais soldados da metrópole, mais angolanos alistados, ou mais aviação e mobilidade. Cada opção custa dinheiro, vidas ou tranquilidade em Lisboa.',
      },
    ],
    choices: [
      {
        id: 'angolanos',
        label: 'Mais soldados angolanos e guias locais: conhecem a terra.',
        effects: {
          reservas: -40,
          meters: { exercito: 1, autoridade: -1 },
          angola: { tropas: 4, apoio: 1, guerrilha: -1 },
          flags: { tropasLocais: true },
        },
        outcome:
          'Alistam-se mais angolanos nas companhias de caçadores e nas milícias. Conhecem a língua, os caminhos, as estações das chuvas. O Exército fica mais presente e mais barato do que mandar contingentes da metrópole. Mas cada vez mais colonos olham para os soldados negros com desconfiança e cada vez mais chefes tradicionais recebem armas que um dia podem virar-se.',
      },
      {
        id: 'metropole',
        label: 'Mais contingente da metrópole: a Nação cumpre o seu dever.',
        effects: {
          reservas: -80,
          meters: { opiniao: -2, exercito: -1 },
          angola: { tropas: 7, guerrilha: -1 },
          flags: { maisContingente: true },
        },
        outcome:
          'Os navios voltam a encher-se de rapazes de vinte anos. As famílias despedem-se no cais de Alcântara; as listas de chamada chegam a aldeias onde nunca ninguém tinha visto um mapa de Angola. Em Lisboa, as mães falam mais alto. O Exército ganha homens; o regime gasta um pouco da paciência do país.',
      },
      {
        id: 'aviacao',
        label: 'Reforçar a aviação e a mobilidade em vez de mais homens.',
        effects: {
          reservas: -100,
          meters: { autoridade: 0 },
          angola: { equipamento: 10, guerrilha: -1 },
          flags: { maisAviacao: true },
        },
        outcome:
          'Chegam helicópteros e aviões de transporte; abrem-se pistas no interior. As colunas deixam de andar semanas a pé. O Governo ganha mobilidade sem chamar mais gente. Os pilotos e os pára-quedistas tornam-se a ponta de lança da guerra — e os oficiais da Força Aérea, os mais cansados de todos.',
      },
    ],
  },

  {
    id: 't4_recepcao',
    turn: 4,
    eyebrow: 'Palácio Foz · Recepção da União Nacional',
    dateLabel: 'Julho de 1962',
    title: 'Um brinde no Palácio Foz',
    blocks: [
      {
        kind: 'narrator',
        text: 'A União Nacional dá uma recepção no Palácio Foz. Salazar raramente comparece a festas; esta noite, aconselhado pelo chefe de gabinete, aparece. Copos de vinho do Porto, generais de gala, deputados e a imprensa da situação à porta. Lá dentro, três jornalistas estrangeiros conseguiram convite.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Nuno de Vasconcelos',
        role: 'Chefe de Gabinete',
        portrait: 'aide',
        text: 'Senhor Presidente, o senhor ministro Moreira trouxe dois professores de Luanda. Se lhes falar esta noite, amanhã sabe-se em Nova Iorque; se não falar, sabe-se em Lisboa.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, basta uma palavra sua. Diga que o Ultramar não é uma fazenda e que a reforma continua — ou diga que está tudo como dantes, e eu saberei o que fazer amanhã.',
      },
    ],
    daysLater: 'Na manhã seguinte',
    choices: [
      {
        id: 'reformas',
        label: 'Falar aos convidados: defender as reformas e prometer que continuam.',
        effects: { meters: { internacional: 1, autoridade: -1, opiniao: 1 }, flags: { recepcaoReformista: true } },
        outcome:
          'O discurso é breve e frio, como sempre. Mas os jornalistas estrangeiros citam-no à letra e os professores de Luanda saem da sala com o passo mais firme. Nas mesas dos generais, alguém comenta que o Presidente do Conselho promete reformas a quem nunca as pediu. A ala dura toma nota mais uma vez.',
      },
      {
        id: 'unidade',
        label: 'Brindar à unidade do Estado Novo e não prometer nada de novo.',
        effects: { meters: { autoridade: 2, opiniao: -1 }, flags: { recepcaoUnidade: true } },
        outcome:
          'O brinde é aplaudido de pé. Os generais e os deputados saem reconfortados: tudo continua como dantes. Os jornalistas estrangeiros escrevem que Lisboa preferiu não dizer nada; os professores de Luanda saem calados, sem saber o que os espera amanhã.',
      },
      {
        id: 'sair',
        label: 'Sair cedo, sem discurso: o gabinete espera.',
        effects: { meters: { autoridade: 1, opiniao: -1, internacional: -1 }, flags: { recepcaoAusente: true } },
        outcome:
          'Salazar cumprimenta meia sala e retira-se antes do brinde. A recepção continua sem ele; a imprensa da situação fala de «trabalho que não espera». Lá fora, os jornais estrangeiros registam apenas uma ausência e perguntam o que ela significa.',
      },
    ],
  },

  {
    id: 't4_leste',
    turn: 4,
    eyebrow: 'Correspondência militar · Leste de Angola',
    dateLabel: 'Agosto de 1962',
    title: 'Notícias do Leste',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1962. Sobre a mesa do gabinete está uma carta escrita à máquina, em papel de carta militar, com o carimbo do Leste de Angola. O chefe de gabinete leu-a antes de a entregar.',
      },
      {
        kind: 'document',
        text: 'QUARTEL DO LESTE, AGOSTO DE 1962 — Senhor Presidente do Conselho. Escrevo-lhe do Leste, onde fui colocado com a minha companhia. Aqui não há estradas, há picadas; não há fazendas, há mato. A FNLA e o MPLA já aparecem em povoações onde ainda ontem só havia bandeira portuguesa. Os meus homens são bons; faltam-lhes camiões, guias e pão. Se me perguntar por que escrevo a Vossa Excelência e não ao meu comandante, respondo: porque o meu comandante escreve números, e eu escrevo nomes. Capitão Álvaro Mendes.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Nuno de Vasconcelos',
        role: 'Chefe de Gabinete',
        text: 'Senhor Presidente, o capitão Mendes não pede nada para si: pede camiões, guias e pão para os homens. Se lhe respondermos, saberemos amanhã se o Leste está perdido. Se não respondermos, saberemos de qualquer maneira.',
      },
    ],
    daysLater: 'Duas semanas depois',
    choices: [
      {
        id: 'reforcar',
        label: 'Responder-lhe e mandar abrir caminho para o Leste.',
        effects: { reservas: -40, angola: { controlo: 0.8, equipamento: 1 }, meters: { exercito: 0.6 } },
        outcome:
          'Partem de Luanda quatro camiões, dois bulldozers e um destacamento de guias. O capitão Mendes responde por telegrama, três palavras: «Chegámos. Obrigado. Mendes.» As reservas descem 40 milhares de contos; o dispositivo no Leste respira.',
      },
      {
        id: 'arquivar',
        label: 'Guardar a carta no arquivo reservado.',
        effects: { meters: { autoridade: 0.4, opiniao: -0.4 } },
        outcome:
          'A carta é arquivada numa pasta com o carimbo «Pessoal e reservado». Ninguém em Lisboa volta a falar do Leste esta semana. No fim do mês, o capitão Mendes escreve outra vez — e desta vez não escreve a Vossa Excelência.',
      },
      {
        id: 'chamar',
        label: 'Chamá-lo a Lisboa para depor no Conselho.',
        effects: { reservas: -10, angola: { controlo: -0.3 }, meters: { exercito: 0.8, opiniao: 0.4 } },
        outcome:
          'O capitão Mendes viaja de Luanda a Lisboa, farda lavada, e fala durante uma hora ao Conselho de Ministros. Ninguém o interrompe. Dois generais saem da sala em silêncio; o País lê no dia seguinte que «um oficial do Leste esteve com o Presidente do Conselho».',
      },
    ],
  },

  {
    id: 't4_estudos',
    turn: 4,
    eyebrow: 'Ministério do Ultramar · Decreto-Lei',
    dateLabel: '21 de agosto de 1962',
    title: 'Estudos Gerais',
    blocks: [
      {
        kind: 'narrator',
        text: 'Sobre a mesa do Conselho, pronto a assinar, está o Decreto-Lei n.º 44 530, que cria os Estudos Gerais Universitários em Angola e em Moçambique, integrados na Universidade Portuguesa. As aulas só começarão em 1963, mas é a primeira vez que o Governo institui ensino superior nas províncias. Ao lado do decreto, Moreira pousa outro papel: um plano de escolas primárias, magistério e alfabetização — feito de números que assustam o Ministério das Finanças.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, uma universidade em Luanda para formar médicos, engenheiros e professores é barata. O que é caro é governar, durante trinta anos, gente que não sabe ler. O analfabetismo é o melhor recrutador que os nossos inimigos têm.',
      },
    ],
    choices: [
      {
        id: 'alfabetizar',
        label: 'Criar os Estudos Gerais e lançar um plano de alfabetização e escolas primárias.',
        effects: {
          reservas: -120,
          meters: { economia: 1, internacional: 1 },
          angola: { apoio: 4 },
          flags: { estudosGerais: true, alfabetizacao: true },
        },
        outcome:
          'Assinado o decreto, os Estudos Gerais nascem em Luanda e em Lourenço Marques, e com eles um plano de escolas primárias e de formação de professores. As missões católicas e as administrações locais recebem ordem para abrir salas onde houver alunos. Os resultados não se verão em meses, mas em anos — se o país aguentar até lá. No orçamento, a linha da educação no Ultramar triplica.',
      },
      {
        id: 'elites',
        label: 'Criar os Estudos Gerais, e mais nada por agora: as elites primeiro.',
        effects: {
          reservas: -40,
          meters: { internacional: 1 },
          angola: { apoio: 1 },
          flags: { estudosGerais: true },
        },
        outcome:
          'Assinado o decreto, os Estudos Gerais nascem com poucos cursos e poucos alunos. É um sinal para o mundo e para as elites das províncias. A escola primária continua a ser, para a esmagadora maioria, um privilégio de poucos. Em 1962, quase ninguém em Angola ou Moçambique sabe ler uma carta do Governo que o governa.',
      },
      {
        id: 'adiar',
        label: 'Adiar: os escudos vão para a guerra.',
        effects: {
          meters: { autoridade: 1, internacional: -1, economia: -1 },
          angola: { apoio: -2 },
          flags: { estudosAdiados: true },
        },
        outcome:
          'O decreto dos Estudos Gerais fica por assinar; o plano de alfabetização morre na gaveta. Os milhões que sobram engordam a linha da Defesa. Os adversários de Portugal na ONU citam os números do analfabetismo em Angola — 97 por cento — como prova de que a tese das "províncias ultramarinas" é uma farsa.',
      },
    ],
  },

  {
    id: 't5_conselho',
    turn: 5,
    eyebrow: 'Conselho Ultramarino · Plenário de outubro',
    dateLabel: 'outubro de 1962',
    title: 'O Conselho Ultramarino',
    blocks: [
      {
        kind: 'narrator',
        text: 'O Conselho Ultramarino reúne-se para rever a Lei Orgânica do Ultramar. Em fevereiro, um Memorial atribuído a Marcelo Caetano propunha uma solução federal para o Ultramar; Salazar mandou recolhê-lo, mas as suas teses continuam presentes no plenário, ao lado dos unitaristas e dos que, com Moreira, falam de autonomia progressiva. Um estudo antigo lembra ainda que se pensou dar a Cabo Verde um estatuto semelhante ao das ilhas adjacentes — Açores e Madeira.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, a unidade não se defende com a palavra "indivisível" escrita na Constituição. Defende-se com instituições onde as gentes do Ultramar possam decidir dos seus interesses. Açores e Madeira têm órgãos próprios de governo. Porque não havemos de estudar o mesmo para Cabo Verde, para a Guiné, para Angola, para Moçambique?',
      },
      {
        kind: 'speech',
        speaker: 'Franco Nogueira',
        role: 'Ministro dos Negócios Estrangeiros',
        text: 'Senhor Presidente, com todo o respeito pelo senhor ministro do Ultramar, cada estatuto de autonomia que dermos é uma página que a ONU lerá em voz alta amanhã, a pedir a independência no dia seguinte. A tese unitarista é a nossa trincheira jurídica. Quem sai dela, entrega o campo.',
      },
    ],
    choices: [
      {
        id: 'unitarismo',
        label: 'Manter a unidade: o Ultramar é Portugal, uno e indivisível.',
        effects: {
          meters: { autoridade: 1, internacional: -1 },
          flags: { unitarismo: true },
        },
        outcome:
          'O parecer do Conselho termina sem abrir a porta a autonomias. A revisão da Lei Orgânica, no ano seguinte, negará a autonomia política das províncias. A trincheira jurídica aguenta mais uma década; os que pediam reformas dentro do regime ficam sem argumentos.',
      },
      {
        id: 'autonomia',
        label: 'Aceitar o parecer: autonomia progressiva, com um estatuto especial para Cabo Verde.',
        effects: {
          reservas: -30,
          meters: { autoridade: -2, internacional: 3 },
          angola: { apoio: 2 },
          flags: { autonomiaAceite: true },
        },
        outcome:
          'O Conselho aprova o princípio da autonomia progressiva e manda estudar um estatuto para Cabo Verde semelhante ao das ilhas adjacentes. É um documento tímido, cheio de condições, mas diz o que nunca se disse: que o Ultramar pode ter governos próprios. A ala dura fala de traição. Em Nova Iorque, os diplomatas que pediam audiências começam a ser recebidos.',
      },
      {
        id: 'federalismo',
        label: 'Ir mais longe: estudar uma solução federal para o Ultramar.',
        effects: {
          reservas: -40,
          meters: { autoridade: -2, internacional: 2 },
          angola: { apoio: 1 },
          flags: { federalismo: true },
        },
        outcome:
          'Mandam-se juristas estudar uma federação portuguesa, com câmaras e representação das províncias nos órgãos de soberania. O parecer é vago, as resistências enormes, e a ala dura fala de "federalismo à Caetano" como se fosse uma doença. Mas a ideia fica escrita. Um dia, alguém há-de voltar a abrir este dossiê.',
      },
    ],
  },

  {
    id: 't5_moreira',
    turn: 5,
    eyebrow: 'Palácio da Presidência · Gabinete do Presidente do Conselho',
    dateLabel: '4 de dezembro de 1962',
    title: 'O ministro incómodo',
    blocks: [
      {
        kind: 'narrator',
        text: 'Adriano Moreira está por um fio. Os colonos e as companhias pedem a sua cabeça; metade do Governo não o suporta. Moreira pediu demissão depois de uma conversa em que Salazar lhe confessou ser impossível continuar a linha descentralizadora. O Presidente da República e os ministros mais antigos aguardam uma decisão do Presidente do Conselho.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, eu não me agarro ao lugar. Se me mandar sair, saio e agradeço. Só lhe peço que pense no que fica: umas reformas a meio, umas escolas abertas, uns quantos funcionários convencidos de que o Estado ainda pode ser reformado. Se eu sair e tudo parar, ninguém acredita outra vez em reformas feitas por este regime.',
      },
    ],
    choices: [
      {
        id: 'demitir',
        label: 'Exonerar Moreira.',
        effects: {
          meters: { autoridade: 1, internacional: -1 },
          angola: { apoio: -1 },
          flags: { moreiraDemitido: true },
        },
        outcome:
          'A 4 de dezembro, numa remodelação mais vasta — que também faz sair Salazar da Defesa e troca as pastas do Exército, da Educação, da Economia e da Saúde —, Adriano Moreira deixa o Ministério do Ultramar. A ala dura respira; os colonos rejubilam em Luanda e em Lourenço Marques. As reformas ficam sem padrinho e sem pressa. O caminho volta a ser o de sempre: a guerra primeiro, tudo o resto depois.',
      },
      {
        id: 'manter',
        label: 'Manter Moreira e defender publicamente as reformas.',
        effects: {
          meters: { autoridade: -2, internacional: 1, exercito: -1 },
          angola: { apoio: 2 },
          flags: { moreiraMantido: true },
        },
        outcome:
          'Moreira fica. A ala dura do regime, os colonos e boa parte dos ministros passam para a oposição interna. O Presidente da República faz chegar o seu desagrado. O Presidente do Conselho ganhou um ministro leal e uma política — e pagou por eles com capital político de que vai precisar noutras frentes.',
      },
      {
        id: 'limitar',
        label: 'Mantê-lo, mas submetê-lo ao Conselho Ultramarino: reformas com travão.',
        effects: {
          meters: { autoridade: 0, internacional: 0 },
          angola: { apoio: 1 },
          flags: { moreiraLimitado: true },
        },
        outcome:
          'Moreira fica no Ultramar, mas cada reforma passa a depender do plenário do Conselho Ultramarino, onde os unitaristas têm maioria. As reformas continuam a existir no papel e a andar em passo de procissão. Os colonos acalmam-se, os reformistas desconfiam, e o Governo ganha uns meses de sossego.',
      },
    ],
  },
  {
    id: 't5_natal',
    turn: 5,
    eyebrow: 'Palácio de São Bento · Véspera de Natal de 1962',
    dateLabel: 'Dezembro de 1962',
    title: 'O Natal de 1962',
    blocks: [
      {
        kind: 'narrator',
        text: 'Dezembro de 1962. Lisboa enfeita-se para o Natal. No gabinete, o chefe de gabinete pousa sobre a mesa um embrulho pequeno e três cartas que chegaram do Norte e de Coimbra.',
      },
      {
        kind: 'speech',
        speaker: 'D. Aida Ramalho',
        role: 'Mãe de um universitário convocado',
        when: (s) => s.flags.ans_req_estudantes === 'sim',
        text: 'Senhor Presidente, o meu Manuel está de licença e veio passar o Natal a casa. Trouxe uma fotografia do quartel e uma carta para o senhor. Não lhe digo que a guerra acabou; digo-lhe que, este ano, a cadeira dele está à mesa.',
      },
      {
        kind: 'speech',
        speaker: 'D. Aida Ramalho',
        role: 'Mãe de um universitário convocado',
        when: (s) => s.flags.ans_req_estudantes === 'nao',
        text: 'Senhor Presidente, o meu Manuel não vem passar o Natal. Ficou em Angola, de serviço. Mandei-lhe uma encomenda com doce e meias; não sei se chega. Sei que a cadeira dele continua vazia à mesa.',
      },
      {
        kind: 'speech',
        speaker: 'Padre Manuel Torres',
        role: 'Missionário no Norte de Angola',
        when: (s) => s.flags.ans_req_padre_2 === 'sim',
        text: 'Senhor Presidente, a enfermaria de Uíge tem hoje nove raparigas a tratar dos doentes e doze camas ocupadas. Este ano, pela primeira vez, celebrei a missa do Galo sem enterrar ninguém na véspera.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.ans_req_padre_2 === 'nao',
        text: 'A enfermaria de Uíge não abriu. O Padre Torres não escreveu este Natal; mandou apenas uma imagem do Menino Jesus com uma nota de duas palavras: «Rezamos por Vossa Excelência».',
      },
    ],
    daysLater: 'Na manhã de Natal',
    choices: [
      {
        id: 'quartel',
        label: 'Passar a consoada com as famílias dos soldados no Quartel-General.',
        effects: { meters: { opiniao: 1, exercito: 0.5 } },
        outcome:
          'Salazar aparece de surpresa na messe do Quartel-General, onde estão as famílias dos soldados de licença. Não faz discurso: aperta mãos, pergunta nomes, promete lembrar-se. As fotografias correm o País no dia 26. Os soldados falam disso durante meses.',
      },
      {
        id: 'gabinete',
        label: 'Ficar no gabinete a despachar.',
        effects: { meters: { autoridade: 0.5, opiniao: -0.5 } },
        outcome:
          'A luz do gabinete de São Bento fica acesa até tarde na noite de Natal. Os jornais escrevem que o Presidente do Conselho trabalha enquanto o País ceia. Em Coimbra, uma mãe lê a notícia e diz às outras: «Também eu trabalho, e não me fazem elogios».',
      },
      {
        id: 'mesa',
        label: 'Convidar D. Aida e o Padre Torres para a mesa presidencial.',
        effects: { meters: { opiniao: 1.2, autoridade: -0.3 } },
        outcome:
          'A mesa do Presidente do Conselho tem este ano dois convidados que não estão nos anuários: uma mãe de Coimbra e um missionário do Norte. O País comenta; a ala dura estranha. D. Aida leva para casa uma recordação que nunca contará a ninguém.',
      },
    ],
  },

  {
    id: 't6_tite',
    turn: 6,
    eyebrow: 'Quartel de Tite · Sul da Guiné',
    dateLabel: '23 de janeiro de 1963',
    title: 'Tite',
    blocks: [
      {
        kind: 'narrator',
        text: '23 de Janeiro de 1963. Antes do amanhecer, o PAIGC ataca o quartel de Tite, a sul de Bissau. É o primeiro grande ataque da luta armada na Guiné: a província pequena, plana e atravessada por bolanhas acorda em guerra.',
      },
      {
        kind: 'document',
        text: 'RELATÓRIO DO COMANDO DA GUINÉ — «O ataque foi feito por grupos vindos da fronteira sul, com armas automáticas e morteiros ligeiros. A guarnição resistiu; há mortos e feridos. As bases de abastecimento estão em Conacri. A província tem hoje cerca de dois mil homens para cobrir rios, bolanhas e uma fronteira aberta de duzentos quilómetros.»',
      },
      {
        kind: 'speech',
        speaker: 'Capitão-de-mar-guerra Vasco Rodrigues',
        role: 'Governador-Geral da Guiné',
        portrait: 'vasco',
        text: 'Senhor Presidente, a Guiné é pequena demais para uma guerra longa e plana demais para se esconder. Ou lhe mandamos meios agora, ou teremos de explicar em Lisboa por que razão Bissau fica a dois dias de marcha de uma base inimiga.',
      },
      {
        kind: 'narrator',
        text: 'Em Lisboa, o Conselho divide-se. A Guiné parece longe; a Marinha diz que chega; o Exército lembra que em Angola também se dizia o mesmo em 1961.',
      },
    ],
    daysLater: 'Alguns dias depois',
    choices: [
      {
        id: 'reforcar',
        label: 'Mandar reforços para a Guiné e abrir guarnições no sul.',
        effects: { reservas: -40, guine: { controlo: -4, guerrilha: 8, apoio: -1.5 }, meters: { exercito: 0.5 } },
        outcome:
          'Chegam a Bissau dois batalhões, uma esquadrilha de lanchas e sacos de areia suficientes para guarnecer Bissau, Bolama e Catió. O Governador escreve que os postos do sul já não estão sós. As bolanhas continuam abertas, mas agora há quem as patrulhe.',
      },
      {
        id: 'esperar',
        label: 'Confiar na Marinha e deixar a Guiné com os meios que tem.',
        effects: { guine: { controlo: -7, guerrilha: 10, apoio: -2 }, meters: { autoridade: 0.3, exercito: -0.3 } },
        outcome:
          'O Governo decide que a Guiné é assunto da Marinha e da vizinhança. Nas semanas seguintes, os ataques multiplicam-se nas bolanhas do sul e os postos avançados passam a ser abastecidos de noite, por barcos, quando o rio deixa.',
      },
      {
        id: 'negociar',
        label: 'Enviar emissários discretos a Conacri para abrir negociações com o PAIGC.',
        effects: { guine: { controlo: -6, guerrilha: 8, apoio: -2 }, meters: { internacional: 0.6, opiniao: 0.3, autoridade: -0.3 }, flags: { contactoPaigc1963: true } },
        outcome:
          'Os emissários são recebidos em Conacri e voltam com uma condição do PAIGC: liberdades cívicas e negociações de independência. O Governo não aceita; a tentativa esvazia-se em semanas. Em Lisboa, os jornais oficiais não dizem uma palavra; a oposição, em Paris, diz que houve medo de negociar.',
      },
    ],
  },
  {
    id: 't7_oua',
    turn: 7,
    eyebrow: 'Adis Abeba · Fundação da OUA',
    dateLabel: '25 de maio de 1963',
    title: 'A voz da África',
    blocks: [
      {
        kind: 'narrator',
        text: '25 de Maio de 1963. Trinta e dois Estados independentes assinam em Adis Abeba a Carta da Organização da Unidade Africana. Em Dar es Salaam nasce um Comité de Libertação com dinheiro, armas e promessas para os movimentos que lutam contra o colonialismo.',
      },
      {
        kind: 'narrator',
        text: 'A 31 de Julho, em Nova Iorque, o Conselho de Segurança aprova a Resolução 180: oito votos a favor, três abstenções. O texto afirma que a tese das províncias ultramarinas é contrária à Carta e pede ao Secretário-Geral que estabeleça contactos com Portugal e com os Estados africanos.',
      },
      {
        kind: 'speech',
        speaker: 'Alberto Franco Nogueira',
        role: 'Ministro dos Negócios Estrangeiros',
        portrait: 'nogueira',
        text: 'Senhor Presidente, a OUA mudou o mapa das nossas amizades. Onde antes havia Estados que nos vendiam armas e nos ouviam, haverá agora um comité que financia quem nos combate. E a Resolução 180 já não é uma condenação moral: é um convite a que nos sentemos com os africanos.',
      },
      {
        kind: 'narrator',
        text: 'Os aliados de Lisboa — Londres, Washington, Paris — dizem em privado que compreendem a posição portuguesa e em público que ela é incómoda. O Vaticano fala de missões e de povos, não de províncias.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'contra_ofensiva',
        label: 'Intensificar a diplomacia bilateral: Londres, Washington, Paris e o Vaticano.',
        effects: { meters: { internacional: 1, autoridade: 0.2 } },
        outcome:
          'Franco Nogueira multiplica-se em viagens e memorandos. Em Londres, Whitehall promete «compreensão»; em Washington, o Departamento de Estado fala de África e de paciência; o Vaticano recebe-o com chá e cautela. Portugal ganha alguns meses e nenhum aliado novo.',
      },
      {
        id: 'denunciar',
        label: 'Denunciar a OUA como instrumento de Moscovo e recusar qualquer contacto.',
        effects: { meters: { autoridade: 0.5, ordem: 0.3, internacional: -1 }, flags: { recusaOua: true } },
        outcome:
          'A resposta é curta e definitiva: Portugal não se senta com quem financia terroristas. Em Lisboa, os jornais aplaudem. Em Adis Abeba e em Dar es Salaam, a delegação portuguesa passa a ter uma cadeira vazia ao lado das dos movimentos.',
      },
      {
        id: 'contactos',
        label: 'Aceitar contactos discretos com Estados africanos moderados.',
        effects: { meters: { internacional: 0.6, autoridade: -0.2 }, flags: { contactosAfrican1963: true } },
        outcome:
          'Por intermédio de um embaixador sul-americano, Lisboa envia sinais a dois Estados africanos que não querem Moscovo em África. As conversas não produzem nada de imediato — mas, pela primeira vez, há africanos dispostos a ouvir Lisboa sem que seja pela imprensa.',
      },
    ],
  },
  {
    id: 't7_declaracao',
    turn: 7,
    eyebrow: 'Emissão nacional · Rádio e imprensa',
    dateLabel: '12 de agosto de 1963',
    title: 'Não está para venda',
    blocks: [
      {
        kind: 'narrator',
        text: '12 de Agosto de 1963. Três semanas depois da Resolução 180, o Presidente do Conselho fala ao País pelo rádio e pela imprensa. A declaração foi escrita e reescrita durante dias; o Governo, os embaixadores e as províncias esperam a linha final.',
      },
      {
        kind: 'document',
        text: 'DECLARAÇÃO SOBRE POLÍTICA ULTRAMARINA (12 de Agosto de 1963) — «Portugal não está para venda.» «Angola é uma criação portuguesa e não existe sem Portugal.» E mais adiante: se for necessário, o povo português «se pronunciará em acto solene e público sobre o que pensa da política ultramarina».',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Nuno de Vasconcelos',
        role: 'Chefe de Gabinete',
        portrait: 'aide',
        text: 'Senhor Presidente, a frase sobre o acto solene e público está no discurso há duas versões e ninguém lhe tocou. Se for levada a sério, muda tudo — e não só em Nova Iorque. A União Nacional e os generais vão perguntar quem vota, sobre o quê e com que garantias.',
      },
      {
        kind: 'narrator',
        text: 'A Rua grita «Portugal não está para venda» e os jornais da situação falam de firmeza. Em Nova Iorque, os delegados africanos lêem a declaração com atenção e anotam a única frase que abre uma porta: a do acto solene e público.',
      },
    ],
    daysLater: 'Na semana seguinte',
    choices: [
      {
        id: 'firmeza',
        label: 'Fechar a porta: a declaração é a política e não há consulta nem negociação.',
        effects: { meters: { autoridade: 0.8, ordem: 0.3, internacional: -0.5 }, flags: { linhaFirme1963: true } },
        outcome:
          'A declaração fica como está: firmeza sem consulta. Em Lisboa, os generais respiram aliviados; em Nova Iorque, a delegação portuguesa toma nota de que não há nada para negociar. A palavra «autodeterminação» volta a ser pronunciada à porta fechada — e só em inglês.',
      },
      {
        id: 'consulta',
        label: 'Levar a sério o «acto solene e público»: prometer consultar o País sobre a política ultramarina.',
        effects: { meters: { autoridade: -0.4, opiniao: 1, internacional: 0.6 }, flags: { consultaNacional1963: true } },
        outcome:
          'O gabinete começa a estudar o que seria uma consulta nacional: quem votaria, com que perguntas e que garantias. O País não sabe ainda se é para levar a sério; a União Nacional também não. Mas em Nova Iorque e em Londres, pela primeira vez, há quem pergunte o que Portugal faria se o povo falasse.',
      },
      {
        id: 'autonomia',
        label: 'Anunciar um estudo de autonomia progressiva para as províncias.',
        effects: { meters: { internacional: 0.8, autoridade: -0.6, exercito: -0.3 }, flags: { autonomia1963: true } },
        outcome:
          'Ao lado da firmeza, o Governo anuncia que mandou estudar uma autonomia progressiva para as províncias. Os colonos do Norte chamam-lhe traição em voz alta; os generais fazem cara feia; alguns africanos que já não acreditam em Lisboa ficam, por um instante, a olhar para a porta.',
      },
    ],
  },
  {
    id: 't8_resolucao_183',
    turn: 8,
    eyebrow: 'Conselho de Segurança · Nova Iorque',
    dateLabel: '11 de dezembro de 1963',
    title: 'Onze de Dezembro',
    blocks: [
      {
        kind: 'narrator',
        text: '11 de Dezembro de 1963. O Conselho de Segurança aprova a Resolução 183: dez votos a favor, nenhum contra, a França absteve-se. O texto deplora que os contactos entre Portugal e os Estados africanos tenham falhado, reafirma o direito à autodeterminação e pede a Portugal uma amnistia como prova de boa-fé.',
      },
      {
        kind: 'document',
        text: 'RESOLUÇÃO 183 (1963) — «... deplora que os contactos estabelecidos em cumprimento da resolução 180 não tenham conduzido a acordo... reafirma o direito dos povos à autodeterminação... apela a Portugal para que conceda uma amnistia como prova de boa-fé... pede ao Governo português que informe o Secretário-Geral até 1 de Junho de 1964.»',
      },
      {
        kind: 'speech',
        speaker: 'Alberto Franco Nogueira',
        role: 'Ministro dos Negócios Estrangeiros',
        portrait: 'nogueira',
        text: 'Senhor Presidente, a resolução não nos obriga a nada que não tenhamos recusado. Mas a palavra amnistia é a única que ainda nos pode comprar tempo em Nova Iorque. Se a recusarmos em bloco, ficamos sitiados até à próxima resolução — e haverá sempre uma próxima.',
      },
      {
        kind: 'narrator',
        text: 'Em Lisboa, o Natal aproxima-se. Nas casas onde há soldados em África, as cartas contam mais do que os jornais; nas chancelarias, os telegramas contam mais do que tudo.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'amnistia',
        label: 'Conceder uma amnistia limitada e responder por escrito até junho.',
        effects: { flags: { amnistia1963: true }, meters: { internacional: 1.4, opiniao: 0.6, ordem: -0.5, autoridade: -0.3 } },
        outcome:
          'O Governo prepara uma amnistia limitada — libertação de alguns presos políticos, pena suspensa para outros — e promete responder à ONU até Junho. Em Nova Iorque, os delegados reconhecem o gesto sem se iludirem; em Lisboa, a ala dura fala de fraqueza e a oposição não acredita.',
      },
      {
        id: 'recusar',
        label: 'Recusar a resolução e reafirmar a soberania.',
        effects: { flags: { recusa183: true }, meters: { autoridade: 0.6, ordem: 0.4, internacional: -1 } },
        outcome:
          'A resposta de Lisboa é uma recusa e uma afirmação de soberania. Os jornais da situação falam de dignidade; em Nova Iorque, a delegação portuguesa começa a preparar o relatório de Junho como quem prepara uma trincheira.',
      },
      {
        id: 'silencio',
        label: 'Não responder: deixar a resolução cair no esquecimento.',
        effects: { flags: { silencio183: true }, meters: { internacional: -0.4, autoridade: 0.2 } },
        outcome:
          'O Governo não responde oficialmente. A resolução fica sem destinatário; o Secretário-Geral anota o silêncio de Lisboa. Em Lisboa, ninguém fala dela; em Nova Iorque, ninguém a esquece.',
      },
    ],
  },
  {
    id: 't9_tridente',
    turn: 9,
    eyebrow: 'Estado-Maior do Exército · Lisboa',
    dateLabel: 'Janeiro de 1964',
    title: 'Tridente',
    blocks: [
      {
        kind: 'narrator',
        text: 'Janeiro de 1964. O tenente-coronel Fernando Cavaleiro apresenta no Estado-Maior o plano da Operação Tridente: reconquistar as ilhas de Como, no sul da Guiné, com cerca de mil e cem homens, fuzileiros, pára-quedistas, artilharia e aviação, em setenta e um dias.',
      },
      {
        kind: 'document',
        text: 'PLANO TRIDENTE — «As ilhas de Caiar, Como e Catungo servem de base às incursões do PAIGC contra Bissau e o sul da província. Objectivo: destruir as instalações, reconquistar o terreno e instalar uma guarnição em Cachil. Meios: BCav 490, destacamentos de fuzileiros, pára-quedistas, artilharia e aviação.»',
      },
      {
        kind: 'narrator',
        text: 'A Marinha apoia o plano. O Governador-Geral da Guiné pede que a operação não deixe as populações do sul sem assistência. Os oficiais do Estado-Maior lembram que, em Angola, as grandes operações também prometeram muito.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'aprovar',
        label: 'Aprovar o plano: mil e cem homens, setenta e um dias, ilhas de Como.',
        effects: { reservas: -30, guine: { controlo: 1, guerrilha: -0.5 }, meters: { exercito: 0.5 }, flags: { tridenteAprovado: true } },
        aideLine: 'Senhor Presidente, Tridente está em curso. O Estado-Maior prepara o balanço das ilhas; o Governador pede assistência às populações do sul.',
        outcome:
          'A 14 de Janeiro começa a Operação Tridente. Durante setenta e um dias, as ilhas de Como são bombardeadas, assaltadas e reconquistadas. Os relatórios portugueses falam de nove mortos e quarenta e sete feridos, e de setenta e seis guerrilheiros mortos; o PAIGC recua para o interior e para a Guiné-Conacri. Quando a maior parte das forças se retira, a guerrilha regressa às ilhas.',
      },
      {
        id: 'quadricula',
        label: 'Recusar a ofensiva: ficar pela quadrícula e pela protecção das populações.',
        effects: { guine: { controlo: 0.5, apoio: 0.6 }, meters: { exercito: -0.2 }, flags: { tridenteRecusado: true } },
        aideLine: 'Senhor Presidente, Tridente ficou na gaveta. O Governador agradece as guarnições e os meios para as populações do sul.',
        outcome:
          'Em vez de uma ofensiva convencional, a Guiné recebe mais guarnições e menos homens em coluna. Os oficiais de Cavaleiro ficam com o plano na gaveta; o Governador-Geral agradece os meios para as populações do sul. A guerra na Guiné será mais lenta, mais barata e mais parecida com uma ocupação.',
      },
      {
        id: 'adiar',
        label: 'Adiar Tridente e esperar pelo congresso do PAIGC em Cassacá.',
        effects: { guine: { guerrilha: 0.6 }, meters: { autoridade: 0.2 }, flags: { tridenteAdiado: true } },
        aideLine: 'Senhor Presidente, o plano de Tridente continua suspenso. O Estado-Maior pede meios para o trimestre seguinte.',
        outcome:
          'O plano fica suspenso até depois do congresso do PAIGC em Cassacá, onde Amílcar Cabral sai eleito secretário-geral e o partido adopta uma estrutura militar. O PAIGC ganha semanas de tempo; o Estado-Maior ganha um argumento para pedir mais meios no trimestre seguinte.',
      },
    ],
  },
  {
    id: 't10_comando_bissau',
    turn: 10,
    eyebrow: 'Palácio do Governo · Bissau',
    dateLabel: '20 de maio de 1964',
    title: 'Comando unido em Bissau',
    blocks: [
      {
        kind: 'narrator',
        text: '20 de Maio de 1964. O Brigadeiro Arnaldo Schulz toma posse em Bissau como Governador-Geral e Comandante-Chefe da Guiné, reunindo numa só mão os poderes civis e militares. Em Cassacá, no sul, o PAIGC elegeu Amílcar Cabral secretário-geral e deu ao partido o comando da luta armada.',
      },
      {
        kind: 'speech',
        speaker: 'Brigadeiro Arnaldo Schulz',
        role: 'Governador-Geral e Comandante-Chefe da Guiné',
        portrait: 'schulz',
        text: 'Senhor Presidente, na Guiné não se ganha com colunas que vão e voltam. Peço meios para a quadrícula: guarnições, aldeamentos, arroz, estradas e gente da terra. E peço uma coisa que nenhum decreto dá: tempo.',
      },
      {
        kind: 'narrator',
        text: 'A Guiné é pequena, plana, atravessada por rios e bolanhas. A população é a verdadeira aposta — e a verdadeira arma. O PAIGC sabe-o tão bem como Schulz.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'quadricula',
        label: 'Dar a Schulz a quadrícula: guarnições, aldeamentos e protecção das populações.',
        effects: { reservas: -35, guine: { controlo: 1.4, apoio: 0.8, guerrilha: -0.3 }, meters: { exercito: 0.3 }, flags: { quadriculaGuine: true } },
        outcome:
          'Schulz divide a província em quadrículas, cobre as tabancas com guarnições e põe os soldados a cavar poços e a abrir estradas. As grandes colunas desaparecem do mapa. O PAIGC continua a entrar pelo rio e pela fronteira, mas encontra menos quem lhe dê jantar e mais quem avise a guarnição.',
      },
      {
        id: 'ofensiva',
        label: 'Manter as grandes operações: fogo sobre as bases do PAIGC.',
        effects: { guine: { controlo: -0.5, guerrilha: -1, apoio: -0.5 }, meters: { autoridade: 0.3 }, flags: { ofensivaGuine: true } },
        outcome:
          'O Governo autoriza novas operações de grande envergadura, com fogo de artilharia e aviação sobre as bases do PAIGC. Algumas bases são destruídas; outras reaparecem noutro bolão. A população das bolanhas aprende a afastar-se dos dois lados.',
      },
      {
        id: 'politica',
        label: 'Autorizar Schulz a abrir contactos com chefes das tabancas e com enviados do PAIGC.',
        effects: { guine: { apoio: 0.6 }, meters: { internacional: 0.4, autoridade: -0.3 }, flags: { contactosGuine1964: true } },
        outcome:
          'Schulz recebe chefes de tabanca em Bissau e, por interposta pessoa, manda dizer a Conacri que ouve propostas. Nada fica assinado; em Lisboa, a ala dura cheira a traição. Mas em Nova Iorque e em Londres, alguns diplomatas tomam nota de que existe alguém na Guiné disposto a falar.',
      },
    ],
  },
  {
    id: 't11_chai',
    turn: 11,
    eyebrow: 'Cabo Delgado e Niassa · Moçambique',
    dateLabel: '25 de setembro de 1964',
    title: 'Chai',
    blocks: [
      {
        kind: 'narrator',
        text: '25 de Setembro de 1964. Na noite de 24 para 25, a FRELIMO ataca Cóbue, no Niassa, e Chai, em Cabo Delgado. A terceira frente da guerra abriu-se em Moçambique. Um mês depois, a Zâmbia fica independente e Tete e o Niassa passam a ter fronteira aberta.',
      },
      {
        kind: 'document',
        text: 'COMUNICADO DO COMANDO DE MOÇAMBIQUE — «Grupos armados atacaram postos em Cóbue e Chai. A FRELIMO reivindica os ataques. A província tem pouco mais de vinte mil homens para cobrir um território do tamanho da França.»',
      },
      {
        kind: 'speech',
        speaker: 'José Augusto da Costa Almeida',
        role: 'Governador-Geral de Moçambique',
        portrait: 'almeida',
        text: 'Senhor Presidente, o Norte é grande, a tropa é pouca e a fronteira com a Tanzânia não tem muro. Ou mandamos meios e estradas para o planalto dos Macondes, ou a FRELIMO instala-se lá como se estivesse em casa.',
      },
      {
        kind: 'narrator',
        text: 'Em Lisboa, a notícia chega ao mesmo tempo que os relatórios da Guiné e de Angola. O País tem agora três frentes — e um Exército que ainda pensa como se tivesse uma.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'reforcar',
        label: 'Mandar reforços para o Norte de Moçambique e abrir estradas para o planalto.',
        effects: { reservas: -45, mocambique: { controlo: -4, guerrilha: 7, apoio: -1 }, meters: { exercito: 0.4 } },
        outcome:
          'Seguem para o Norte dois batalhões, engenheiros e uma companhia de caçadores. As estradas avançam devagar entre o Rovuma e o Messalo; a FRELIMO recua para as matas do planalto e evita o choque. O Governador escreve que o Norte tem agora uma oportunidade — e continua a precisar de tudo.',
      },
      {
        id: 'esperar',
        label: 'Confiar no dispositivo existente: a FRELIMO é um grupo pequeno.',
        effects: { mocambique: { controlo: -8, guerrilha: 11, apoio: -2.5 }, meters: { autoridade: 0.2, exercito: -0.3 } },
        outcome:
          'O Governo decide que Moçambique tem homens suficientes. Nas semanas seguintes, os ataques multiplicam-se em Cabo Delgado e no Niassa, e as povoações do planalto dos Macondes começam a ver passar grupos armados que ninguém persegue. A três frentes, o Exército começa a esticar-se.',
      },
      {
        id: 'dialogo',
        label: 'Propor um plano de desenvolvimento para o Norte e abrir canal com a FRELIMO.',
        effects: { mocambique: { controlo: -6, guerrilha: 9, apoio: -1.5 }, meters: { internacional: 0.5, opiniao: 0.2, autoridade: -0.3 }, flags: { dialogoMocambique1964: true } },
        outcome:
          'O Governo aprova um plano de escolas, saúde e estradas para o Norte e, por intermediários em Dar es Salaam, faz saber que ouviria uma proposta da FRELIMO. A resposta é fria: liberdade e independência. Os ataques continuam; a proposta fica em cima da mesa de Lisboa como uma porta entreaberta.',
      },
    ],
  },
  {
    id: 't12_delgado',
    turn: 12,
    eyebrow: 'Olivença · Fronteira com Espanha',
    dateLabel: '13 de fevereiro de 1965',
    title: 'Treze de Fevereiro',
    blocks: [
      {
        kind: 'narrator',
        text: '13 de Fevereiro de 1965. Humberto Delgado, o general sem medo, é morto perto de Olivença, do outro lado da fronteira espanhola, junto com a sua secretária brasileira Arajaryr Campos. A PIDE segue-o há meses; em Lisboa, ninguém assume o crime — e todos sabem quem o podia ter mandado.',
      },
      {
        kind: 'document',
        text: 'NOTA DA PIDE — «O general Humberto Delgado e a sua secretária foram encontrados sem vida em Villar de Maçada. Prosseguem as investigações. A polícia política não confirma nem desmente qualquer participação.»',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Nuno de Vasconcelos',
        role: 'Chefe de Gabinete',
        portrait: 'aide',
        text: 'Senhor Presidente, a oposição em Paris e no Brasil vai chamar-lhe assassinato. A imprensa estrangeira também. Se o Governo ficar em silêncio, o silêncio será lido como confissão; se abrir inquérito, os jornais vão perguntar quem deu a ordem.',
      },
      {
        kind: 'narrator',
        text: 'O corpo de Arajaryr Campos fica dois dias por identificar. A oposição tem agora um mártir; o Governo, um problema que não se resolve com censura.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'silencio',
        label: 'Guardar silêncio oficial: não comentar a morte nem abrir inquérito.',
        effects: { meters: { autoridade: 0.3, internacional: -0.6, opiniao: -0.4 }, flags: { delgadoSilencio: true } },
        outcome:
          'A imprensa portuguesa publica três linhas e uma nota de condolências à família. Em Paris e no Rio de Janeiro, a oposição enche salas e jornais com o nome de Delgado; em Nova Iorque, os delegados africanos citam o crime como prova de que Portugal não mudou. O silêncio de Lisboa fala mais alto do que qualquer comunicado.',
      },
      {
        id: 'inquerito',
        label: 'Abrir um inquérito e deixar a imprensa noticiar a morte.',
        effects: { meters: { internacional: 0.6, opiniao: 0.4, autoridade: -0.4, ordem: -0.2 }, flags: { delgadoInquerito: true } },
        outcome:
          'O Governo promete apurar responsabilidades e levanta a censura sobre a notícia. Os jornais estrangeiros registam a novidade; a oposição divide-se entre quem acredita no inquérito e quem o chama farsa. Em Lisboa, a PIDE recebe o processo com um silêncio gelado.',
      },
      {
        id: 'propaganda',
        label: 'Atribuir a morte a ajustes de contas da oposição e à imprensa estrangeira.',
        effects: { meters: { autoridade: 0.4, ordem: 0.3, internacional: -0.8, opiniao: -0.3 }, flags: { delgadoPropaganda: true } },
        outcome:
          'A imprensa da situação escreve que Delgado foi vítima dos seus próprios aliados e que a imprensa estrangeira inventa crimes para desacreditar Portugal. Em Lisboa, poucos acreditam; em Londres e em Nova Iorque, ninguém. O nome de Delgado entra na história da oposição como uma acusação permanente.',
      },
    ],
  },
  {
    id: 't12_orgulhosamente',
    turn: 12,
    eyebrow: 'Posse da União Nacional · Lisboa',
    dateLabel: '18 de fevereiro de 1965',
    title: 'Orgulhosamente sós',
    blocks: [
      {
        kind: 'narrator',
        text: '18 de Fevereiro de 1965. Cinco dias depois da morte de Delgado, o Presidente do Conselho discursa na posse da direcção da União Nacional. Fala do esforço de defesa — três milhões e meio de contos por ano, mais centenas de milhares das províncias — e dos quatro anos de luta.',
      },
      {
        kind: 'document',
        text: 'DISCURSO DE 18 DE FEVEREIRO DE 1965 — «Os portugueses europeus e africanos combatemos sem espectáculo e sem alianças, orgulhosamente sós.» Mais adiante: «em quatro anos de lutas»; e admite que «nos sete anos a seguir» o País não poderá evitar opções.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Nuno de Vasconcelos',
        role: 'Chefe de Gabinete',
        portrait: 'aide',
        text: 'Senhor Presidente, a frase vai correr o mundo. O Ultramar está cansado, a Economia cresce mas emigra, e lá fora dizem que Portugal está cada vez mais só. O senhor quer acentuar essa solidão — ou abrir uma porta que se possa atravessar?',
      },
      {
        kind: 'narrator',
        text: 'A Rua aplaude a frase. Em Londres e em Washington, os jornais escrevem que Portugal se isolou. No Ultramar, três frentes esperam pelo próximo orçamento.',
      },
    ],
    daysLater: 'Na semana seguinte',
    choices: [
      {
        id: 'firmeza',
        label: 'Acentuar a linha: orgulhosamente sós, sem negociar com a ONU.',
        effects: { meters: { autoridade: 0.6, ordem: 0.3, internacional: -0.6 }, flags: { orgulhosamente1965: true } },
        outcome:
          'O discurso fica como está, e o Governo repete-o em cada ocasião. Em Lisboa, os jornais da situação falam de dignidade; no estrangeiro, de teimosia. Os aliados continuam a vender o que podem e a condenar o que devem. Portugal entra no quinto ano de guerra sem uma porta política à vista.',
      },
      {
        id: 'abertura',
        label: 'Manter a firmeza no discurso, mas abrir discretamente a porta a uma solução política.',
        effects: { meters: { internacional: 0.6, opiniao: 0.4, autoridade: -0.3 }, flags: { abertura1965: true } },
        outcome:
          'Ao lado da firmeza, o gabinete começa a estudar o que poderia ser uma solução política: autonomia, consulta, negociação em condições. Os generais e os colonos desconfiam; em Londres e em Nova Iorque, alguns diplomatas voltam a atender os telefonemas de Lisboa com curiosidade.',
      },
      {
        id: 'reformar',
        label: 'Anunciar uma remodelação: Silva Cunha no Ultramar, Correia de Oliveira na Economia, Ulisses Cortês nas Finanças.',
        effects: { meters: { economia: 0.4, autoridade: 0.3, internacional: 0.2 }, flags: { reformaGoverno1965: true } },
        outcome:
          'Em Março, o Governo remodela-se: Joaquim da Silva Cunha assume o Ultramar, José Gonçalo Correia de Oliveira a Economia e, em Junho, Ulisses Cortês as Finanças. O País nota que o Presidente do Conselho continua a mandar; os ministros novos juram fidelidade e prometem eficiência. A guerra continua igual.',
      },
    ],
  },
  {
    id: 't13_aguia',
    turn: 13,
    eyebrow: 'Planalto dos Macondes · Cabo Delgado',
    dateLabel: 'Agosto de 1965',
    title: 'Águia',
    blocks: [
      {
        kind: 'narrator',
        text: 'Agosto de 1965. A Operação Águia cumpre as últimas fases no planalto dos Macondes, entre o Rovuma e o Messalo: o Agrupamento 23, com BCaç 558 e BCaç de Nampula, artilharia e aviação, varre o planalto há semanas. A FRELIMO não dá batalha: recua, dispersa-se e leva a população consigo.',
      },
      {
        kind: 'document',
        text: 'COMUNICADO DO COMANDO DE MOÇAMBIQUE — «As fases Águia Branca, Amarela, d’Ouro e Vermelha cumpriram os objectivos. As baixas portuguesas são de cerca de dez mortos e quarenta e cinco feridos. Os principais postos de Mueda, Nangololo, Diaca e Mocímboa do Rovuma mantêm-se guarnecidos.»',
      },
      {
        kind: 'speech',
        speaker: 'José Augusto da Costa Almeida',
        role: 'Governador-Geral de Moçambique',
        portrait: 'almeida',
        text: 'Senhor Presidente, tomámos os postos e perdemos o planalto. A guerrilha evita a batalha e leva a população; quando os nossos homens saem, ficam as bases vazias e o mato de novo.',
      },
      {
        kind: 'narrator',
        text: 'Em Julho, o Colégio Eleitoral reelegeu Américo Tomás para o mandato de 1965–1972. Em Novembro haverá eleições legislativas; a União Nacional apresenta-se sem concorrência. No planalto, a guerra não espera por eleições.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'continuar',
        label: 'Prosseguir as grandes varreduras no planalto.',
        effects: { reservas: -50, mocambique: { controlo: 1.2, guerrilha: -0.5, apoio: -1.2 }, meters: { exercito: 0.3 }, flags: { aguiaContinuar: true } },
        outcome:
          'O Governo autoriza novas varreduras e mais fogo sobre o planalto. As bases da FRELIMO são desalojadas; os guerrilheiros dispersam-se e reaparecem noutro sector. A população dos Macondes foge para as matas e para a Tanzânia, e o planalto fica sem quem trabalhe a terra nem quem informe os portugueses.',
      },
      {
        id: 'aldeamentos',
        label: 'Parar as varreduras e fixar homens, escolas e saúde no planalto.',
        effects: { mocambique: { controlo: 0.4, apoio: 1, guerrilha: 0.3 }, meters: { autoridade: 0.2 }, flags: { aldeamentosMocambique: true } },
        outcome:
          'O Governo suspende as grandes operações e manda fixar postos administrativos, professores e enfermeiros no planalto. É pouco, é lento e não dá manchetes; nas povoações onde há médico e escola, a FRELIMO começa a encontrar menos portas abertas.',
      },
      {
        id: 'retirar',
        label: 'Retirar para os principais postos e poupar a tropa.',
        effects: { mocambique: { controlo: -1, guerrilha: 0.2, apoio: -0.3 }, reservas: 20, meters: { autoridade: -0.2 } },
        outcome:
          'As forças regressam aos principais postos e o planalto fica entregue a si próprio. A tropa descansa e o Tesouro respira; em Lisboa, os jornais falam de «consolidação». Nas matas dos Macondes, a FRELIMO volta a instalar-se.',
      },
    ],
  },
  {
    id: 't14_udi',
    turn: 14,
    eyebrow: 'Salisbury · Londres · Nova Iorque',
    dateLabel: '11 de novembro de 1965',
    title: 'Onze de Novembro',
    blocks: [
      {
        kind: 'narrator',
        text: '11 de Novembro de 1965. Ian Smith declara unilateralmente a independência da Rodésia. O Reino Unido fala em sanções, petróleo e bloqueio naval no canal da Beira; Lisboa recusa aderir, troca Londres por Salisbury e aproxima-se de Pretória. A 23 de Novembro, o Conselho de Segurança aprova a Resolução 218, que volta a condenar Portugal — sete votos a favor, quatro abstenções.',
      },
      {
        kind: 'document',
        text: 'RESOLUÇÃO 218 (1965) — «... deplora a atitude de Portugal, considera que a situação nos territórios sob a sua administração constitui uma ameaça à paz e à segurança internacionais e apela a todos os Estados para que se abstenham de prestar assistência que permita a Portugal continuar a sua política.»',
      },
      {
        kind: 'speech',
        speaker: 'Alberto Franco Nogueira',
        role: 'Ministro dos Negócios Estrangeiros',
        portrait: 'nogueira',
        text: 'Senhor Presidente, Londres quer que nos juntemos às sanções contra a Rodésia. Se o fizermos, perdemos o corredor de Moçambique e ficamos à mercê de um Governo que já nos condenou na ONU. Se recusarmos, ficamos mais perto de Salisbury e mais longe de Londres.',
      },
      {
        kind: 'narrator',
        text: 'A 7 de Novembro, a União Nacional venceu todas as cadeiras da Assembleia Nacional. Em Moçambique, a fronteira com a Rodésia é a única estrada que ainda liga o Norte ao mar sem passar por adversários. Em Lisboa, ninguém quer perder essa estrada.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'recusar_sancoes',
        label: 'Recusar as sanções contra a Rodésia e manter abertas as fronteiras de Moçambique.',
        effects: { meters: { autoridade: 0.5, ordem: 0.3, economia: 0.2, internacional: -1 }, flags: { recusaSancoesRodesia: true } },
        outcome:
          'Portugal recusa aderir às sanções e mantém o tráfego de petróleo e mercadorias por Moçambique. Em Londres, a aliança de seis séculos fica reduzida a palavras; em Salisbury e em Pretória, Lisboa ganha amigos que não a defendem na ONU. A Resolução 218 é arquivada sem resposta.',
      },
      {
        id: 'aderir',
        label: 'Aderir às sanções e à Beira patrol, ao lado de Londres.',
        effects: { meters: { internacional: 1.2, autoridade: -0.5, economia: -0.5, exercito: -0.2 }, flags: { sancoesRodesia: true } },
        outcome:
          'Contra a ala dura e contra os interesses do corredor de Moçambique, Portugal junta-se às sanções. Londres agradece em notas discretas; em Nova Iorque, a delegação portuguesa deixa de estar completamente sozinha. Em Moçambique, as tropas passam a ter de vigiar também a fronteira ocidental, e os colonos falam de traição.',
      },
      {
        id: 'mediar',
        label: 'Oferecer mediação discreta entre Londres e Salisbury, sem sanções nem ruptura.',
        effects: { meters: { internacional: 0.4, autoridade: -0.2 }, flags: { mediacaoRodesia: true } },
        outcome:
          'Lisboa oferece-se como intermediário discreto entre Londres e Salisbury. Nem Londres nem Salisbury levam a oferta a sério; em Nova Iorque, a delegação portuguesa evita o pior da Resolução 218. Em Moçambique, nada muda: a fronteira continua aberta e a guerra continua.',
      },
    ],
  },
  {
    id: 't15_unita',
    turn: 15,
    eyebrow: 'Moxico · Leste de Angola',
    dateLabel: 'Março de 1966',
    title: 'Tchocué do Muangai',
    blocks: [
      {
        kind: 'narrator',
        text: 'Março de 1966. Em Tchocué do Muangai, no Moxico, Jonas Savimbi e um grupo de dissidentes da FNLA e do MPLA fundam a UNITA. A PIDE confirma a criação do movimento a 11 de Abril. O Leste de Angola, até agora atravessado por guerrilhas pequenas, passa a ter um terceiro movimento.',
      },
      {
        kind: 'document',
        text: 'RELATÓRIO DA PIDE — «O grupo de Savimbi instalou-se no Leste, com apoio de bases no exterior e contacto com as populações ovimbundu. Não tem a força da FNLA nem a organização do MPLA, mas conhece o mato e fala a língua da terra.»',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Nuno de Vasconcelos',
        role: 'Chefe de Gabinete',
        portrait: 'aide',
        text: 'Senhor Presidente, a UNITA é uma cisão entre inimigos. Pode ser um alívio — ou um terceiro Exército a combater no Leste. O Governador de Angola pede estradas e guarnições antes que o movimento se enraíze.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'ignorar',
        label: 'Ignorar a UNITA: é uma cisão entre inimigos que se destroem uns aos outros.',
        effects: { meters: { autoridade: 0.2, ordem: 0.2 } },
        outcome:
          'O Governo decide não dar importância à cisão. Nos meses seguintes, a UNITA instala-se nas povoações do Moxico, abre escolas e promete justiça; em Lisboa, continua a ser tratada nos relatórios como «grupo de bandidos».',
      },
      {
        id: 'canal',
        label: 'Abrir um canal discreto com Savimbi para o dividir da FNLA e do MPLA.',
        effects: { meters: { autoridade: -0.2, internacional: 0.2 }, flags: { canalUnita: true } },
        outcome:
          'Por intermédio de um comerciante do Leste, Lisboa manda sinais a Savimbi: dinheiro, armas e tolerância em troca de combater a FNLA e o MPLA. O canal fica em segredo; os serviços de informação chamam-lhe «a carta do Leste».',
      },
      {
        id: 'reforcar_leste',
        label: 'Reforçar o Leste: estradas, guarnições e administração antes que a UNITA cresça.',
        effects: { reservas: -30, angola: { controlo: 0.8, apoio: 0.3 } },
        outcome:
          'Seguem para o Leste engenheiros, dois pelotões e dinheiro para estradas. O Governador de Angola escreve que a UNITA já não encontra povoações sem administrador; em Lisboa, o Tesouro paga a conta.',
      },
    ],
  },
  {
    id: 't16_recrutas',
    turn: 16,
    eyebrow: 'Palácio da Cidade · Luanda e Lisboa',
    dateLabel: 'Junho de 1966',
    title: 'Tropas da terra',
    blocks: [
      {
        kind: 'narrator',
        text: '1966. A guerra entra no sexto ano e o Exército começa a recrutar soldados da terra em Angola: de cerca de um quarto dos efectivos, os africanos vão passar a mais de um terço. Ao mesmo tempo, as Finanças estudam o Imposto sobre as Transações (IT) para financiar o esforço militar no Ultramar.',
      },
      {
        kind: 'narrator',
        text: 'Os oficiais dividem-se: uns dizem que os soldados angolanos conhecem o terreno e as línguas; outros lembram que, em 1961, muitos desertaram ou mudaram de lado. Em Lisboa, o País emigra para fugir à conscrição.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'recrutar',
        label: 'Apostar no recrutamento local: mais soldados angolanos, cabos e sargentos da terra.',
        effects: { angola: { controlo: 0.5, equipamento: 1.5 }, meters: { exercito: 0.4 }, flags: { recrutamentoLocal: true } },
        outcome:
          'Formam-se novas companhias de soldados angolanos e as primeiras promoções de cabos e sargentos da terra. O Exército ganha intérpretes e guias; alguns oficiais metropolitanos resmungam, mas as colunas passam a andar mais depressa.',
      },
      {
        id: 'imposto',
        label: 'Criar o Imposto sobre as Transações para financiar o Ultramar.',
        effects: { meters: { economia: -0.3, autoridade: -0.2 }, flags: { impostoTransaccoes: true } },
        outcome:
          'O Imposto sobre as Transações entra em vigor: uma pequena taxa sobre cada compra, cobrada sem grande alarido, que passa a render ao Tesouro mais 120 milhares de contos por trimestre para a guerra. O País paga a guerra sem dar por isso — ou dá, e cala-se.',
      },
      {
        id: 'nenhum',
        label: 'Manter o Exército como está: nem recrutas da terra nem impostos novos.',
        effects: { meters: { autoridade: 0.3, economia: 0.2 } },
        outcome:
          'Nada muda: o recrutamento local continua devagar e as Finanças não criam impostos. Em Lisboa, o comércio respira; no Leste de Angola, as colunas continuam a precisar de guias que não têm.',
      },
    ],
  },
  {
    id: 't17_226',
    turn: 17,
    eyebrow: 'Conselho de Segurança · Nova Iorque',
    dateLabel: '14 de outubro de 1966',
    title: 'Resolução 226',
    blocks: [
      {
        kind: 'narrator',
        text: '14 de Outubro de 1966. O Conselho de Segurança das Nações Unidas aprova a Resolução 226 sobre os territórios sob administração portuguesa, reafirmando a condenação da política ultramarina de Portugal e apelando aos Estados para que não prestem assistência ao esforço de guerra.',
      },
      {
        kind: 'speech',
        speaker: 'Alberto Franco Nogueira',
        role: 'Ministro dos Negócios Estrangeiros',
        portrait: 'nogueira',
        text: 'Senhor Presidente, a Resolução 226 não nos diz nada de novo: é a mesma condenação com outro número. Se respondermos com um gesto, os aliados respiram e os africanos pedem mais. Se recusarmos, ficamos como sempre — orgulhosamente sós.',
      },
      {
        kind: 'narrator',
        text: 'Em Nova Iorque, a delegação portuguesa espera instruções. Em Londres e em Washington, os diplomatas aconselham «contenção»; em Dar es Salaam e em Conakry, os movimentos preparam nova ofensiva diplomática.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'rejeitar',
        label: 'Recusar a Resolução 226 e reafirmar que a ONU não tem competência.',
        effects: { meters: { autoridade: 0.5, ordem: 0.2, internacional: -0.6 }, flags: { recusa226: true } },
        outcome:
          'A resposta portuguesa é curta: a ONU não tem competência para se pronunciar sobre províncias portuguesas. Os jornais da situação aplaudem; em Nova Iorque, a delegação portuguesa volta a ficar sozinha e os aliados limitam-se a encolher os ombros.',
      },
      {
        id: 'gesto',
        label: 'Fazer um gesto mínimo: responder à ONU e estudar uma medida humanitária.',
        effects: { meters: { internacional: 0.8, autoridade: -0.3 }, flags: { gesto226: true } },
        outcome:
          'Portugal responde por escrito ao Secretário-Geral e deixa estudar uma medida humanitária para as populações deslocadas. Não é muito; em Nova Iorque, alguns delegados registam a novidade. Em Lisboa, a ala dura fala de fraqueza.',
      },
      {
        id: 'aliados',
        label: 'Reforçar a diplomacia bilateral com Londres, Washington e Paris.',
        effects: { meters: { internacional: 0.3, autoridade: 0.1 } },
        outcome:
          'Franco Nogueira multiplica-se em visitas e memorandos. Os aliados prometem compreensão e continuam a vender o que podem; a Resolução 226 fica sem resposta formal, como tantas outras.',
      },
    ],
  },
  {
    id: 't18_emigracao',
    turn: 18,
    eyebrow: 'Cais de Alcântara · Lisboa',
    dateLabel: 'Abril de 1967',
    title: 'Os que partem',
    blocks: [
      {
        kind: 'narrator',
        text: '1967. A economia cresce 6,9% ao ano e, ao mesmo tempo, perto de um milhão de portugueses parte na década — muitos sem passaporte, por caminhos de contrabando em Trás-os-Montes para França, outros para o Brasil. Fogem da pobreza e da conscrição: são os «faltosos» e os «refratários».',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Nuno de Vasconcelos',
        role: 'Chefe de Gabinete',
        portrait: 'aide',
        text: 'Senhor Presidente, cada aldeia do interior tem mais homens em França do que na praça. O Exército queixa-se de que não há braços para a tropa; a Economia diz que as remessas dos emigrantes sustentam o País. Não podemos fechar as portas e a guerra ao mesmo tempo.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'fechar',
        label: 'Apertar a fiscalização da emigração clandestina e punir os que fogem à tropa.',
        effects: { meters: { ordem: 0.3, autoridade: 0.2, opiniao: -0.4, economia: -0.2 } },
        outcome:
          'A Guarda Fiscal recebe ordens para apertar os caminhos de Trás-os-Montes e as listas de faltosos passam a ser lidas nos quartéis. Alguns milhares são apanhados; outros tantos partem mais cedo, por caminhos mais caros. Nas aldeias, o Governo fica ainda mais longe.',
      },
      {
        id: 'legalizar',
        label: 'Abrir a emigração legal e negociar com França o envio organizado de trabalhadores.',
        effects: { meters: { economia: 0.4, opiniao: 0.5, ordem: -0.2 }, flags: { emigracaoLegal: true } },
        outcome:
          'Lisboa abre negociações com Paris para a emigração legal e controlada. As remessas dos emigrantes crescem e aliviam a balança de pagamentos; nas aldeias, as famílias têm dinheiro francês e filhos longe. O Exército continua a queixar-se da falta de braços.',
      },
      {
        id: 'interior',
        label: 'Investir no interior: estradas, escolas e trabalho para fixar gente em Portugal.',
        effects: { reservas: -40, angola: { apoio: 0.6 }, meters: { opiniao: 0.4, autoridade: 0.2 }, flags: { interior1967: true } },
        outcome:
          'O Governo lança um plano de estradas e escolas nas províncias do interior. É pouco dinheiro para tanto Portugal, mas em algumas aldeias há obras e jovens que ficam. A emigração continua; a fuga apenas fica menos total.',
      },
    ],
  },
  {
    id: 't19_igreja',
    turn: 19,
    eyebrow: 'Lisboa e o Ultramar · Igreja dividida',
    dateLabel: 'Junho de 1967',
    title: 'A Igreja dividida',
    blocks: [
      {
        kind: 'narrator',
        text: '1967. A morte do bispo da Beira, D. Sebastião Soares de Resende, crítico da ordem colonial, deixa a Igreja portuguesa mais dividida. Missionários no Ultramar denunciam violências e a PIDE vigia os mais críticos; em Lisboa, a hierarquia continua a defender o dever cristão de civilizar o Ultramar.',
      },
      {
        kind: 'narrator',
        text: 'A Igreja foi sempre um pilar do Estado Novo. Agora, padres e bispos dividem-se entre a fidelidade a Roma e a fidelidade a Lisboa. O Governo precisa dela para justificar a guerra; a guerra começa a manchar a Igreja por dentro.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'dialogo',
        label: 'Abrir um canal com a hierarquia e ouvir os missionários do Ultramar.',
        effects: { meters: { internacional: 0.4, opiniao: 0.3, autoridade: -0.2 }, flags: { dialogoIgreja: true } },
        outcome:
          'O Governo recebe bispos e missionários e promete estudar as queixas sobre abusos. A hierarquia agradece a atenção; alguns missionários continuam a escrever cartas, agora com mais medo de as enviar. Roma observa.',
      },
      {
        id: 'vigiar',
        label: 'Pôr a PIDE a vigiar os missionários estrangeiros mais críticos.',
        effects: { meters: { ordem: 0.3, autoridade: 0.3, internacional: -0.4, opiniao: -0.2 }, flags: { vigiarIgreja: true } },
        outcome:
          'Agentes da PIDE passam a assistir às missas e a ler a correspondência das missões. Dois padres estrangeiros são expulsos. Em Lisboa, a hierarquia cala-se; na imprensa católica estrangeira, o nome de Portugal começa a aparecer ao lado da palavra «missão» com outro sentido.',
      },
      {
        id: 'missoes',
        label: 'Financiar missões e escolas para recuperar a influência da Igreja no Ultramar.',
        effects: { reservas: -35, angola: { apoio: 0.7 }, meters: { internacional: 0.2 } },
        outcome:
          'O Governo aumenta as verbas para missões, escolas e hospitais em Angola e Moçambique. A hierarquia agradece em cartas discretas; nas missões onde há escolas abertas, a Igreja volta a apoiar o Estado à mesa e no púlpito.',
      },
    ],
  },
  {
    id: 't20_tete',
    turn: 20,
    eyebrow: 'Tete · Moçambique',
    dateLabel: 'Outubro de 1967',
    title: 'Sector F',
    blocks: [
      {
        kind: 'narrator',
        text: 'Outubro de 1967. Um despacho conjunto dos ministros do Ultramar e da Defesa redefine os conceitos de contra-subversão e propõe a criação do Sector F, em Tete, no oeste de Moçambique. A FRELIMO ainda não chegou ao Zambeze, mas avança no Niassa e prepara-se para descer para o centro do País.',
      },
      {
        kind: 'speech',
        speaker: 'José Augusto da Costa Almeida',
        role: 'Governador-Geral de Moçambique',
        portrait: 'almeida',
        text: 'Senhor Presidente, Tete é hoje uma província tranquila e um futuro campo de batalha. Se garantirmos a fronteira com a Zâmbia e o corredor do Zambeze, a FRELIMO não entra no centro; se esperarmos, encontra estradas abertas até à Beira.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'sector_f',
        label: 'Criar o Sector F e enviar meios para Tete e Cahora Bassa.',
        effects: { reservas: -40, mocambique: { controlo: 1.2, apoio: 0.3 }, flags: { sectorF: true } },
        aideLine: 'Senhor Presidente, o Sector F está criado. O Governador de Moçambique pede meios para as guarnições e as estradas.',
        outcome:
          'O Sector F nasce com estado-maior próprio, engenheiros e guarnições ao longo do Zambeze. A fronteira da Zâmbia passa a ter postos; a futura barragem de Cahora Bassa, uma protecção. A FRELIMO vai precisar de mais tempo para chegar ao centro.',
      },
      {
        id: 'esperar',
        label: 'Não criar novos comandos: Tete que espere pela FRELIMO.',
        effects: { mocambique: { controlo: -0.8 }, meters: { autoridade: 0.2 } },
        aideLine: 'Senhor Presidente, o despacho do Sector F ficou por aplicar. Tete continua dependente de Nampula e o Governador pede instruções.',
        outcome:
          'O despacho fica por aplicar e Tete continua dependente do comando de Nampula. A província é tranquila, mas fina de meios. Quando a FRELIMO descer do Niassa, encontrará estradas e administração por proteger.',
      },
      {
        id: 'dialogo',
        label: 'Aproveitar Tete para abrir estradas e escolas, não só quartéis.',
        effects: { reservas: -30, mocambique: { controlo: 0.4, apoio: 0.7 }, meters: { internacional: 0.3 }, flags: { teteDesenvolvimento: true } },
        aideLine: 'Senhor Presidente, Tete recebeu engenheiros e professores. O Governador de Moçambique pede meios para as escolas e as estradas.',
        outcome:
          'O despacho é aplicado com uma novidade: engenheiros e professores a trabalhar ao lado das guarnições. Em Tete, povoações que nunca viram administrador recebem estrada, escola e posto de saúde. Em Lisboa, alguns chamam-lhe «paciência»; outros, «fraqueza».',
      },
    ],
  },
  {
    id: 't20_cheias',
    turn: 20,
    eyebrow: 'Lisboa · 25 e 26 de novembro de 1967',
    dateLabel: 'Novembro de 1967',
    title: 'As cheias',
    blocks: [
      {
        kind: 'narrator',
        text: '25 e 26 de Novembro de 1967. Chuvas torrenciais caem sobre a região de Lisboa durante a noite. Riachos e ribeiras transbordam, casas desabam, ruas enchem-se de água e de lama. Centenas de pessoas morrem — talvez mais de setecentas — e milhares de casas ficam destruídas.',
      },
      {
        kind: 'narrator',
        text: 'Na manhã seguinte, estudantes de Lisboa organizam brigadas de socorro e recolhem mantimentos e roupas para os desalojados. A PIDE observa: para o Governo, os jovens que salvam gente nas cheias são os mesmos que protestam nas universidades.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'brigadas',
        label: 'Aceitar e apoiar as brigadas de estudantes no socorro às vítimas.',
        effects: { meters: { opiniao: 0.8, autoridade: -0.2 }, flags: { brigadas1967: true } },
        outcome:
          'O Governo abre estradas e escolas às brigadas de estudantes, que passam a ser vistas na rua como heróis. A PIDE recebe ordem para não prender ninguém durante o socorro. Nas universidades, os mesmos jovens descobrem que a rua também é deles.',
      },
      {
        id: 'censura',
        label: 'Controlar a informação sobre as cheias e vigiar os estudantes.',
        effects: { meters: { ordem: 0.3, autoridade: 0.2, opiniao: -0.6 }, flags: { censuraCheias: true } },
        outcome:
          'A censura corta fotografias e números; a PIDE identifica estudantes e faz prisões dias depois. O País percebe que o Governo teve mais medo dos jovens do que das cheias. O número oficial de mortos fica abaixo do real.',
      },
      {
        id: 'ajuda',
        label: 'Lançar um plano de emergência e reconstrução com dinheiro do Tesouro.',
        effects: { reservas: -50, meters: { opiniao: 0.6, autoridade: 0.2, economia: 0.1 } },
        outcome:
          'O Governo liberta verbas para alojamento, hospitais e reconstrução. As obras começam devagar, como sempre; mas em muitas casas há telhado novo e em Lisboa há quem reconheça que o Estado estava lá.',
      },
    ],
  },
  {
    id: 't22_spinola',
    turn: 22,
    eyebrow: 'Bissau · 24 de maio de 1968',
    dateLabel: 'Maio de 1968',
    title: 'Spínola em Bissau',
    blocks: [
      {
        kind: 'narrator',
        text: '20 e 24 de Maio de 1968. O Brigadeiro António de Spínola toma posse em Lisboa como Governador-Geral e Comandante-Chefe da Guiné e chega a Bissau quatro dias depois, substituindo Arnaldo Schulz. Traz um programa próprio: mais contacto com as populações, mais tropas locais e uma linha política que não cabe só no Exército.',
      },
      {
        kind: 'speech',
        speaker: 'Brigadeiro António de Spínola',
        role: 'Governador-Geral e Comandante-Chefe da Guiné',
        portrait: 'spinola',
        text: 'Senhor Presidente, na Guiné não se vence só com tiros. Vossa Excelência deu-me uma província pequena, cansada e cheia de gente que ainda não escolheu lado nenhum. Peço-lhe meios para a ganhar — ou pelo menos para evitar que a percamos a ela e ao País.',
      },
      {
        kind: 'narrator',
        text: 'Em Bissau, Spínola começa a percorrer o interior. Em Lisboa, alguns ministros desconfiam do brigadeiro que fala de povos e de futuro; Américo Tomás observa. No Niassa, a FRELIMO reúne o seu II Congresso e reforça a linha militar em torno de Samora Machel.',
      },
    ],
    daysLater: 'Semanas depois',
    choices: [
      {
        id: 'apoiar',
        label: 'Apoiar Spínola: dar-lhe meios para ganhar as populações da Guiné.',
        effects: { reservas: -30, guine: { controlo: 1, apoio: 1.2, guerrilha: -0.3 }, meters: { exercito: 0.3 }, flags: { spinolaApoiado: true } },
        outcome:
          'Spínola recebe meios para escolas, saúde e tropas locais na Guiné. Em Bissau e nas tabancas, o novo Governador é recebido com curiosidade. O PAIGC chama-lhe «o inimigo mais perigoso»; em Lisboa, os generais mais velhos torcem o nariz.',
      },
      {
        id: 'limitar',
        label: 'Apoiar Spínola, mas sem lhe dar autonomia política: a Guiné é uma província militar.',
        effects: { guine: { controlo: 0.2, apoio: 0.2 }, meters: { autoridade: 0.2 } },
        outcome:
          'Spínola recebe meios limitados e instruções estritas: nada de política, só guerra. O Governador cumpre e cala-se. Em Bissau, os chefes das tabancas continuam à espera de saber quem manda; em Lisboa, ninguém se compromete.',
      },
      {
        id: 'contactos',
        label: 'Autorizar Spínola a abrir contactos discretos com chefes do PAIGC.',
        effects: { guine: { apoio: 0.5 }, meters: { internacional: 0.5, autoridade: -0.3 }, flags: { contactosPaigc1968: true } },
        outcome:
          'Por intermédio de missionários e de chefes de tabanca, Spínola manda sinais a Conacri. O PAIGC responde com condições que Lisboa ainda não pode aceitar; a conversa fica em segredo, como uma porta encostada.',
      },
    ],
  },
  {
    id: 't22_queda',
    turn: 22,
    eyebrow: 'Forte de Santo António · Estoril',
    dateLabel: '3 de agosto de 1968',
    title: 'A queda no Estoril',
    blocks: [
      {
        kind: 'narrator',
        text: '3 de Agosto de 1968. No Forte de Santo António, no Estoril, onde passa o Verão, o Presidente do Conselho cai de uma cadeira de lona na varanda e bate com a cabeça. Parece apenas abalado; continua a receber visitas e a despachar. A imprensa estrangeira fala de cansaço e de boatos sobre a sua saúde.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Antero Guedes',
        role: 'Médico e amigo de Coimbra',
        portrait: 'guedes',
        text: 'António, isso na cabeça não é nada de somenos. Deixe-me levar-lhe o médico de Lisboa e faça um exame a sério. Vossa Excelência tem setenta e nove anos e governa três frentes — não é de ferro.',
      },
      {
        kind: 'narrator',
        text: 'O hematoma ainda não se revelou. Salazar insiste em trabalhar; o gabinete prepara a operação de Setembro. Em Lisboa, ninguém fala de sucessão — todos olham para o Estoril.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'sigilo',
        label: 'Manter segredo sobre a queda e continuar a rotina como se nada fosse.',
        effects: { meters: { autoridade: 0.3, opiniao: 0.1 }, flags: { quedaSigilo: true } },
        outcome:
          'A queda fica em segredo. Salazar aparece nas fotografias oficiais, lê despachos e recebe ministros; o País continua a vê-lo como sempre. Só o Dr. Antero e D. Emília sabem que a cabeça lhe doi e que o passo já não é o mesmo.',
      },
      {
        id: 'trabalhar',
        label: 'Continuar a trabalhar ainda mais: o País não pode parar por causa de uma cadeira.',
        effects: { meters: { autoridade: 0.4, economia: 0.1 }, flags: { quedaTrabalho: true } },
        outcome:
          'Salazar trabalha o dobro nas semanas seguintes, como se pudesse vencer o hematoma por cansaço. Os despachos saem assinados; o corpo, esse, começa a passar-lhe a factura.',
      },
      {
        id: 'delegar',
        label: 'Recolher a São Bento, delegar despachos e descansar.',
        effects: { meters: { autoridade: -0.2, economia: 0.2 }, flags: { quedaDelegar: true } },
        outcome:
          'Salazar recolhe a São Bento e delega mais nos ministros. O gabinete respira; os ministros descobrem que conseguem decidir sem ele. A saúde agradece — e o poder, que nunca se delega de bom grado, fica um pouco mais longe.',
      },
    ],
  },
  {
    id: 't23_cadeira_vazia',
    turn: 23,
    eyebrow: 'São Bento e Belém · Setembro de 1968',
    dateLabel: 'Setembro de 1968',
    title: 'A Cadeira Vazia',
    blocks: [
      {
        kind: 'narrator',
        text: 'Setembro de 1968. Salazar está no Hospital da Cruz Vermelha depois de operado a um hematoma cerebral. A 16 de Setembro, às 13h45, sofre um acidente vascular cerebral que o deixa gravemente incapacitado: já não pode falar nem governar. A cadeira do Presidente do Conselho está vazia.',
      },
      {
        kind: 'narrator',
        text: 'Pela Constituição, cabe a Américo Tomás exonerar o Presidente do Conselho e nomear o sucessor. Tomás consulta o Conselho de Estado, os chefes militares e os notáveis. Marcelo Caetano, Franco Nogueira e o general Deslandes são os nomes em discussão; a decisão não pode sair de Salazar.',
      },
      {
        kind: 'narrator',
        text: 'Tomás procura uma solução de continuidade que não transforme a vacância do cargo num golpe. Caetano representa a sucessão documentada; Nogueira, Deslandes e Moreira são hipóteses de história alternativa, não a vontade de Salazar.',
      },
      {
        kind: 'narrator',
        text: 'A decisão fica em Belém. A 26 de Setembro, Tomás exonera Salazar por razões de saúde e anuncia o nome escolhido; a 27, o sucessor toma posse. Salazar não fala, não aconselha e não escolhe nesta sucessão.',
      },
    ],
    daysLater: 'Na semana seguinte',
    // Tomás decides. The `aconselhou*` keys are legacy mirrors for older saves,
    // not Salazar's advice; `sucessor1968` records his explicit nomination.
    choices: [
      {
        id: 'caetano',
        label: 'Tomás nomeia Marcelo Caetano e a continuidade do Governo.',
        effects: { flags: { sucessor1968: 'caetano', aconselhouCaetano: true }, meters: { autoridade: 0.2 } },
        aideLine: 'Senhor Presidente da República, o Conselho de Estado e os chefes militares foram ouvidos. Belém está pronto a anunciar a decisão.',
        outcome:
          'Tomás exonera Salazar por razões de saúde a 26 de Setembro e nomeia Marcelo Caetano depois de ouvir o Conselho de Estado e os chefes militares. A 27, Caetano toma posse com a promessa de «continuidade que é movimento». Esta é a sucessão documentada; Salazar não intervém.',
      },
      {
        id: 'nogueira',
        label: 'História alternativa: Tomás nomeia Franco Nogueira e a linha dura do Ultramar.',
        effects: { flags: { sucessor1968: 'nogueira', aconselhouNogueira: true }, meters: { autoridade: 0.3 } },
        aideLine: 'Senhor Presidente da República, o Conselho de Estado e os chefes militares foram ouvidos. Belém está pronto a anunciar a decisão.',
        outcome:
          'História alternativa: Tomás exonera Salazar por razões de saúde a 26 de Setembro e nomeia Franco Nogueira depois de ouvir os generais. A 27, Nogueira toma posse com um programa de resistência total. Não é a designação documentada; Salazar não intervém.',
      },
      {
        id: 'silencio',
        label: 'Tomás decide depois da consulta, sem fixar o nome antes de ouvir o Conselho de Estado.',
        effects: { flags: { aconselhouSilencio: true }, meters: { autoridade: 0.1 } },
        aideLine: 'Senhor Presidente da República, o Conselho de Estado e os chefes militares foram ouvidos. Belém está pronto a anunciar a decisão.',
        outcome:
          'Tomás ouve o Conselho de Estado e os chefes militares e faz a escolha. A 26 de Setembro exonera Salazar por razões de saúde; a 27, o sucessor toma posse. Caetano é o rumo documentado; Nogueira, Deslandes e Moreira são história alternativa. Salazar não intervém.',
      },
    ],
  },
  {
    id: 't24_primavera',
    turn: 24,
    eyebrow: 'Lisboa · 1969',
    dateLabel: '1969',
    title: 'A Primavera',
    blocks: [
      {
        kind: 'narrator',
        text: '1969. O novo Governo promete continuidade. Em Outubro há eleições: a União Nacional abre as listas a candidatos independentes e nasce uma Ala Liberal — Sá Carneiro, Miller Guerra, Balsemão — que fala de liberdades, de imprensa e de uma revisão da Constituição.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.sucessor1968 === 'moreira',
        text: 'História alternativa: Adriano Moreira governa com o crédito das reformas de 1961–62: a Ala Liberal olha para ele com esperança; os colonos e os generais, com desconfiança.',
      },
      {
        kind: 'narrator',
        when: (s) => s.flags.sucessor1968 === 'nogueira' || s.flags.sucessor1968 === 'deslandes',
        text: 'História alternativa: o novo Governo fala de ordem e de continuidade, não de Primavera. As eleições de Outubro são uma formalidade; a PIDE vigia quem fala de liberdades.',
      },
      {
        kind: 'narrator',
        text: 'Nas três frentes, a guerra continua. Em Lisboa, uma parte do País acredita que desta vez a abertura é a sério; outra parte prepara-se para a fechar.',
      },
    ],
    daysLater: 'Meses depois',
    choices: [
      {
        id: 'abertura',
        label: 'Dar espaço à Ala Liberal: afrouxar a censura e deixar as eleições serem disputadas.',
        effects: { flags: { abertura1969: true }, meters: { opiniao: 0.8, autoridade: -0.4, internacional: 0.3 } },
        outcome:
          'A censura afrouxa e a Ala Liberal consegue eleger deputados em Outubro. Nas ruas, os estudantes e os jornalistas voltam a falar alto. Os ultras e a PIDE falam de traição; Tomás observa em silêncio.',
      },
      {
        id: 'continuidade',
        label: 'Controlar a abertura: eleições dentro da União Nacional e reformas pelo Governo.',
        effects: { meters: { autoridade: 0.3, ordem: 0.2, opiniao: -0.1 } },
        outcome:
          'As eleições fazem-se sob controlo e a Ala Liberal entra na Assembleia sem poder mudar nada. O Governo promete reformas para depois; a rua desconfia, os ultras respiram.',
      },
      {
        id: 'fechar',
        label: 'Fechar a Primavera: prender os agitadores e travar qualquer abertura.',
        effects: { flags: { fecho1969: true }, meters: { autoridade: 0.5, ordem: 0.4, opiniao: -0.7, internacional: -0.4 } },
        outcome:
          'A PIDE recebe ordem para agir e as listas da Ala Liberal são depuradas. A Primavera dura um Verão. Em 1970, o País volta ao silêncio dos jornais alinhados.',
      },
    ],
  },
  {
    id: 't25_grandes_operacoes',
    turn: 25,
    eyebrow: 'Lisboa · 1970',
    dateLabel: '1970',
    title: 'O Ano das Grandes Operações',
    blocks: [
      {
        kind: 'narrator',
        text: '1970. Nó Górdio está preparado para levar mais de oito mil homens ao planalto dos Macondes; Mar Verde está em estudo para atacar Conacri. A 27 de Julho morre Salazar em São Bento, sem nunca ter sabido que fora substituído; o funeral em Vimieiro é nacional.',
      },
      {
        kind: 'narrator',
        text: 'Nó Górdio é apresentado como uma possível vitória: as três bases da FRELIMO podem estar abandonadas e a guerrilha pode recuar para Tete. Mar Verde promete libertar 26 prisioneiros, mas Sékou Touré pode sobreviver e Cabral pode estar fora do País; a OUA e a ONU já condenam a aventura.',
      },
      {
        kind: 'speech',
        speaker: 'Brigadeiro António de Spínola',
        role: 'Governador-Geral e Comandante-Chefe da Guiné',
        portrait: 'spinola',
        text: 'Senhor Presidente, Mar Verde pode falhar o essencial: Touré governa e Cabral vive. A Guiné não se decide em Conacri, decide-se nas tabancas. Deixe-me negociar antes que a guerra nos coma a todos.',
      },
    ],
    daysLater: 'Meses depois',
    choices: [
      {
        id: 'autorizar',
        label: 'Autorizar as grandes operações e apresentar Nó Górdio como vitória.',
        effects: { meters: { exercito: 0.4, autoridade: 0.5, internacional: -0.7, opiniao: 0.2 } },
        aideLine: 'Senhor Presidente do Conselho, Nó Górdio foi autorizado e Mar Verde mantém-se em preparação. O Estado-Maior aguarda os relatórios; o País prepara o funeral de Salazar em Vimieiro.',
        outcome:
          'Nó Górdio enche os jornais e Mar Verde é segredo até deixar de o ser. O País acredita numa vitória; em Tete e em Conacri, a guerra continua. A imprensa estrangeira fala de isolamento e de aventura.',
      },
      {
        id: 'limitar',
        label: 'Limitar as operações: nada de Mar Verde e contenção em Moçambique.',
        effects: { meters: { autoridade: -0.2, internacional: 0.3, exercito: -0.1, economia: 0.2 } },
        aideLine: 'Senhor Presidente do Conselho, Mar Verde foi cancelada e Nó Górdio fica limitada a acções de presença. O Estado-Maior prepara o novo dispositivo em Moçambique.',
        outcome:
          'O Governo cancela Mar Verde e limita Nó Górdio a acções de presença. A OUA não tem um novo crime para denunciar; os generais falam de fraqueza e a FRELIMO continua a instalar-se em Tete.',
      },
      {
        id: 'negociar',
        label: 'Manter as operações, mas dar a Spínola sinal verde para negociar com o PAIGC.',
        effects: { flags: { sinais1970: true }, meters: { internacional: 0.6, autoridade: -0.3 } },
        aideLine: 'Senhor Presidente do Conselho, as operações mantêm-se, mas Spínola recebe sinal verde para ouvir Conacri. As conversas decorrem em segredo.',
        outcome:
          'Spínola recebe autorização discreta para ouvir Conacri. As conversas não param a guerra, mas abrem uma porta que, dois anos mais tarde, Senghor tentará atravessar.',
      },
    ],
  },
  {
    id: 't26_lei_3_71',
    turn: 26,
    eyebrow: 'Assembleia Nacional · Lisboa',
    dateLabel: 'Agosto de 1971',
    title: 'Autonomia progressiva',
    blocks: [
      {
        kind: 'narrator',
        text: '16 de Agosto de 1971. A Lei n.º 3/71 revê a Constituição e escreve pela primeira vez «autonomia progressiva das províncias ultramarinas». Todas as propostas da Ala Liberal — eleição directa do Presidente, liberdades públicas, reforma da imprensa — são rejeitadas. Em Julho, doze deputados liberais abandonaram a Assembleia.',
      },
      {
        kind: 'document',
        text: 'LEI N.º 3/71 — «A autonomia progressiva das províncias ultramarinas...» No mesmo mês, o Governo fecha sedes sindicais depois de uma manifestação de bancários em Lisboa. A Ala Liberal fala de «revisão mínima»; os ultras falam de cedência.',
      },
      {
        kind: 'narrator',
        text: 'O Governo pode transformar a autonomia progressiva numa política a sério — estatutos, conselhos eleitos, negociação — ou deixá-la como letra morta para acalmar Nova Iorque e os aliados.',
      },
    ],
    daysLater: 'Meses depois',
    choices: [
      {
        id: 'autonomia_real',
        label: 'Levar a autonomia progressiva a sério: estatutos, conselhos eleitos e negociação.',
        effects: { flags: { autonomiaReal1971: true }, meters: { internacional: 0.9, opiniao: 0.4, autoridade: -0.5, exercito: -0.2 } },
        outcome:
          'O Governo aprova estatutos com conselhos eleitos e abre negociações com as províncias. Em Nova Iorque, a delegação portuguesa deixa de estar sozinha; em Lisboa, os colonos e os generais falam de entrega.',
      },
      {
        id: 'letra_morta',
        label: 'Deixar a autonomia como letra morta: uma frase para a ONU e para os aliados.',
        effects: { meters: { internacional: 0.3, autoridade: 0.2, opiniao: -0.2 } },
        outcome:
          'A lei fica nos códigos e a vida continua igual. A ONU registra a palavra «autonomia» e não muda de posição; a Ala Liberal denuncia a farsa e os ultras respiram.',
      },
      {
        id: 'rejeitar',
        label: 'Travar a autonomia: reforçar a unidade do Estado e a censura.',
        effects: { flags: { fecho1969: true }, meters: { autoridade: 0.5, ordem: 0.3, internacional: -0.6, opiniao: -0.3 } },
        outcome:
          'A autonomia fica esquecida e a PIDE volta às redacções. Portugal responde à Resolução 294 com a mesma linha de sempre; em Lisboa, a Primavera acaba oficialmente.',
      },
    ],
  },
  {
    id: 't27_senghor',
    turn: 27,
    eyebrow: 'Cap Skiring · Senegal · 1972',
    dateLabel: '1972',
    title: 'O Plano de Senghor',
    blocks: [
      {
        kind: 'narrator',
        text: '1972. A 18 de Maio, em Cap Skiring, o Presidente senegalês Léopold Sédar Senghor apresenta a Spínola um plano em três fases para a Guiné: cessar-fogo e negociações; autonomia interna; independência numa comunidade luso-africana. Em Lisboa, o Governo divide-se.',
      },
      {
        kind: 'speech',
        speaker: 'Brigadeiro António de Spínola',
        role: 'Governador-Geral e Comandante-Chefe da Guiné',
        portrait: 'spinola',
        text: 'Senhor Presidente, Senghor oferece-nos uma saída honrosa para a Guiné. Se recusarmos, a guerra continua e a ONU reconhece o PAIGC como governo legítimo. A História não perdoa a quem prefere uma derrota militar a uma negociação.',
      },
      {
        kind: 'narrator',
        text: 'Em Novembro, a Assembleia-Geral da ONU reconhece o PAIGC como representante legítimo da Guiné e Cabo Verde. Em Dezembro, a polícia desmantela a vigília de paz da Capela do Rato.',
      },
    ],
    daysLater: 'Meses depois',
    choices: [
      {
        id: 'negociar',
        label: 'Aceitar o plano de Senghor: abrir negociações com o PAIGC sobre autonomia e independência.',
        effects: { flags: { negociacao1972: true, planoSenghorAceite: true }, meters: { internacional: 1.2, opiniao: 0.5, autoridade: -0.5, exercito: -0.3 } },
        outcome:
          'Portugal aceita sentar-se com o PAIGC por interposta pessoa de Senghor. As conversas são lentas e sinuosas; a ala dura fala de traição, os aliados respiram. Pela primeira vez, a guerra pode acabar numa mesa, não numa revolução.',
      },
      {
        id: 'recusar',
        label: 'Recusar o plano: não se negocia com quem fala em nome de bandidos.',
        effects: { flags: { recusaSenghor: true }, meters: { autoridade: 0.5, exercito: 0.2, internacional: -0.8 } },
        outcome:
          'A resposta é a de sempre: Portugal não negoceia com movimentos armados. Spínola recebe ordem para interromper contactos; em Conacri, o PAIGC prepara novas ofensivas.',
      },
      {
        id: 'congelar',
        label: 'Congelar: ouvir Senghor sem aceitar nem recusar.',
        effects: { meters: { internacional: 0.2, autoridade: 0.1 } },
        outcome:
          'Lisboa deixa o plano em cima da mesa sem responder. Senghor espera; o PAIGC reforça a diplomacia. A guerra continua com uma porta entreaberta.',
      },
    ],
  },
  {
    id: 't28_cerco',
    turn: 28,
    eyebrow: 'Lisboa · 1973',
    dateLabel: '1973',
    title: 'O Cerco',
    blocks: [
      {
        kind: 'narrator',
        text: '1973. A 20 de Janeiro, Amílcar Cabral é assassinado em Conacri. Em Julho, o jornal britânico The Times publica as denúncias dos missionários sobre Wiriyamu. A 24 de Setembro, a Guiné-Bissau declara unilateralmente a independência. Em Outubro, o choque do petróleo abala a economia.',
      },
      {
        kind: 'narrator',
        text: 'O decreto 353/73, de 13 de Julho, permite aos oficiais do Quadro Especial de Oficiais (Q.E.O.) passarem para o quadro permanente, ameaçando os capitães. Em Setembro, 136 capitães e subalternos reúnem-se em Alcáçovas. Nasceu o Movimento dos Capitães.',
      },
      {
        kind: 'narrator',
        text: 'O Governo pode corrigir a injustiça da carreira militar, reprimir os capitães ou negar Wiriyamu. Cada caminho muda o que resta do regime.',
      },
    ],
    daysLater: 'Meses depois',
    choices: [
      {
        id: 'reformar_carreira',
        label: 'Corrigir a carreira dos capitães e abrir inquérito às denúncias de Wiriyamu.',
        effects: { flags: { carreiraMilitar1973: true }, meters: { exercito: 0.6, internacional: 0.5, autoridade: -0.4 } },
        outcome:
          'O decreto é revisto e os capitães respiram; o inquérito a Wiriyamu é anunciado em voz alta. A ala dura fala de traição; em Lisboa, os oficiais começam a acreditar que o Governo ainda os ouve.',
      },
      {
        id: 'reprimir',
        label: 'Reprimir o Movimento dos Capitães: prisões e transferências.',
        effects: { flags: { reprimir1973: true }, meters: { autoridade: 0.4, ordem: 0.2, exercito: -0.6, opiniao: -0.2 } },
        outcome:
          'A PIDE recebe listas de capitães e alguns são transferidos para as três frentes. Os que ficam em Lisboa fecham-se em silêncio. O regime parece mais forte — e os quartéis, mais perigosos.',
      },
      {
        id: 'negar',
        label: 'Negar tudo: Wiriyamu é uma campanha estrangeira contra Portugal.',
        effects: { flags: { negarWiriyamu: true }, meters: { internacional: -0.7, autoridade: 0.3, opiniao: 0.1 } },
        outcome:
          'A imprensa da situação fala de calúnia e campanha estrangeira. Em Londres e em Genebra, os missionários são ouvidos; em Lisboa, a palavra Wiriyamu entra nos dossiês da PIDE e nas conversas de rua.',
      },
    ],
  },
  {
    id: 't29_abril',
    turn: 29,
    eyebrow: 'Lisboa · 1974',
    dateLabel: '1974',
    title: 'O 25 de Abril',
    blocks: [
      {
        kind: 'narrator',
        text: '1974. Em Fevereiro, «Portugal e o Futuro», de Spínola, põe em causa a solução militar. Em Março, Costa Gomes e Spínola são exonerados; o Movimento dos Capitães alarga-se. A 25 de Abril, as colunas do MFA saem à rua e o Governo cai em Lisboa sem grande resistência.',
      },
      {
        kind: 'document',
        text: 'COMUNICADO DO MOVIMENTO DAS FORÇAS ARMADAS — «O Movimento das Forças Armadas, no cumprimento do seu programa, entrega o poder à Junta de Salvação Nacional. O Governo cessante fica responsável pelos actos praticados até hoje.»',
      },
      {
        kind: 'narrator',
        text: 'A 27 de Julho, a Lei 7/74 reconhece o direito das províncias à autodeterminação e independência. Argel (26 de Agosto) e Lusaka (7 de Setembro) negociam com o PAIGC e a FRELIMO. O País entra numa revolução que ninguém sabe onde vai parar.',
      },
    ],
    daysLater: 'Depois de Abril',
    choices: [
      {
        id: 'entrega',
        label: 'Entregar o poder ao MFA e negociar a descolonização.',
        effects: { flags: { finalEntrega: true }, meters: { autoridade: -0.4, opiniao: 0.5, internacional: 0.4 } },
        outcome:
          'O Governo entrega o poder sem resistir. A Junta de Salvação Nacional abre as negociações com o PAIGC e a FRELIMO; a descolonização faz-se em Argel e em Lusaka. É o 25 de Abril que a História recordará.',
      },
      {
        id: 'acordo',
        label: 'Assinar um acordo negociado com os movimentos, com cessar-fogo e autodeterminação.',
        effects: { flags: { finalAcordo: true }, meters: { internacional: 0.6, opiniao: 0.3, autoridade: -0.3 } },
        outcome:
          'Se os contactos dos últimos anos deram fruto, o País chega a 1974 com uma mesa de negociações aberta: cessar-fogo, autonomia e independência em etapas. Se não deram, o acordo é letra morta e Abril faz o resto.',
      },
      {
        id: 'eleicoes',
        label: 'Convocar eleições livres e uma Assembleia Constituinte.',
        effects: { flags: { finalEleicoes: true }, meters: { opiniao: 0.8, internacional: 0.6, autoridade: -0.4 } },
        outcome:
          'O Governo convoca eleições livres e uma Assembleia Constituinte. Se as reformas dos últimos anos criaram raiz, é a democracia que chega em 1974; se não, a rua e os quartéis decidem por ela.',
      },
      {
        id: 'resistir',
        label: 'Resistir com as forças leais: chamar os generais e defender o Estado.',
        effects: { flags: { finalResistir: true }, meters: { autoridade: 0.4, ordem: 0.3, exercito: -0.4, opiniao: -0.5 } },
        outcome:
          'O Governo chama os generais leais e manda fechar as ruas. Se o Exército ainda obedecer e o regime tiver força, Portugal fica nas mãos de quem sempre o governou; se não, são os militares que tomam o Palácio em nome da ordem.',
      },
    ],
  },
  ...PREC_SCENES,
  ...PRIVATE_SCENES,
];
