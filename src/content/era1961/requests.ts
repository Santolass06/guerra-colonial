import type { Effect } from '../../sim/types';
import { PREC_REQUESTS } from '../era1974/requests';

export interface DelayedLetter {
  title: string;
  from: string;
  role: string;
  portrait: string;
  paragraphs: string[];
}

export interface RequestOption {
  id: string;
  label: string;
  /** Cost in thousands of contos, deducted from the Treasury. */
  cost: number;
  /** Applied immediately when the quarter resolves. */
  effects?: Effect;
  /** Applied when the turn arrives (req.turn + delay === turn), together with the letter. */
  consequence?: {
    delay: number;
    letter: DelayedLetter;
    effects?: Effect;
  };
}

export interface RequestDef {
  id: string;
  turn: number;
  kind: 'verba' | 'politica';
  from: string;
  role: string;
  portrait: string;
  title: string;
  summary: string;
  letter: string[];
  options: RequestOption[];
}

const EDUARDO_MBALA_LETTER = (ok: boolean): DelayedLetter => ({
  title: ok ? 'A escola de Malanje abriu' : 'A escola que não abriu',
  from: 'Dr. Joaquim Mbala',
  role: 'Professor primário em Malanje',
  portrait: 'mbala',
  paragraphs: ok
    ? [
        'Senhor Presidente, escrevo-lhe da nova sala de Malanje, com quarenta e cinco alunos sentados em bancos de madeira nova. O senhor não me conhece e eu não sou homem de agradecer a governos — mas prometi escrever-lhe se a escola abrisse.',
        'Aprendem a ler o nome, a conta, e o mapa de Portugal. Ao lado, na sanzala, há quem diga que agora já não precisam dos panfletos que vêm do Congo. Oxalá tenham razão.',
      ]
    : [
        'Senhor Presidente, a escola continua fechada. Os meus alunos de Malanje passam os dias à porta, e à noite ouve-se ler em voz alta os panfletos que chegam do Congo.',
        'Não lhe escrevo para o acusar. Escrevo para lhe dizer o que se perde quando não se gasta: quarenta e cinco crianças que este ano não aprenderam a ler.',
      ],
});

const ERA1961_REQUESTS: RequestDef[] = [
  // ---------------------------------------------------------------- TURN 0 (1961 I)
  {
    id: 'req_estrada',
    turn: 0,
    kind: 'verba',
    from: 'Álvaro da Silva Tavares',
    role: 'Governador-Geral de Angola',
    portrait: 'tavares',
    title: 'A picada entre Uíge e Sanza Pombo',
    summary: '225 milhares de contos para abrir a picada Uíge–Sanza Pombo e guarnecer doze sanzalas.',
    letter: [
      'Senhor Presidente, o Norte está cortado por falta de estradas. A UPA chega a Sanza Pombo numa noite; a minha coluna leva duas semanas. Peço 225 milhares de contos para abrir sessenta quilómetros de picada entre Uíge e Sanza Pombo, com pontões e doze sanzalas guarnecidas.',
      'Não lhe prometo que resolve a guerra. Prometo-lhe que, quando a coluna chegar, já lá não encontra cinza.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 225 milhares de contos',
        cost: 225,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 2.5, equipamento: 3 }, meters: { autoridade: 1 } },
          letter: {
            title: 'A picada de Sanza Pombo está aberta',
            from: 'Álvaro da Silva Tavares',
            role: 'Governador-Geral de Angola',
            portrait: 'tavares',
            paragraphs: [
              'Senhor Presidente, a picada está aberta. A coluna do capitão Mendes subiu de Uíge a Sanza Pombo em três dias, com água, munições e uma companhia inteira.',
              'As sanzalas do percurso receberam guarida. O capitão Mendes pede-me para lhe transmitir que, pela primeira vez, os seus homens chegaram antes da UPA.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 115 milhares',
        cost: 115,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 1, equipamento: 1.5 } },
          letter: {
            title: 'A picada chega a meio',
            from: 'Álvaro da Silva Tavares',
            role: 'Governador-Geral de Angola',
            portrait: 'tavares',
            paragraphs: [
              'Senhor Presidente, os trinta primeiros quilómetros estão abertos. Do outro lado do rio, a picada acaba no mato e as colunas ainda perdem uma semana a contornar.',
              'Fizemos o que os escudos permitiram. Ficou meio caminho — e o outro meio continua a ser do inimigo.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — sem verba para estradas',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: -1.5 }, meters: { opiniao: -1 } },
          letter: {
            title: 'A coluna chegou tarde a Sanza Pombo',
            from: 'Álvaro da Silva Tavares',
            role: 'Governador-Geral de Angola',
            portrait: 'tavares',
            paragraphs: [
              'Senhor Presidente, sem estrada a coluna levou dez dias a chegar a Sanza Pombo. Quando chegou, três sanzalas tinham sido queimadas e o chefe da povoação estava morto.',
              'Não lhe pedirei outra vez para a mesma coisa. Mas que fique registado: não foi a tropa que faltou — foi o caminho.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_helicopteros',
    turn: 0,
    kind: 'verba',
    from: 'General Monteiro Libório',
    role: 'Comandante das forças em Angola',
    portrait: 'liborio',
    title: 'Helicópteros e aviação de transporte',
    summary: '180 milhares de contos para helicópteros e aviões de transporte no Norte.',
    letter: [
      'Senhor Presidente, os meus soldados vão a pé e os feridos voltam às costas dos camaradas. Peço 180 milhares de contos para helicópteros e aviões de transporte: uma hora de voo vale uma semana de coluna.',
      'Com aviação, chego às sanzalas atacadas no mesmo dia. Sem ela, chego para enterrar os mortos.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 180 milhares de contos',
        cost: 180,
        consequence: {
          delay: 2,
          effects: { angola: { equipamento: 6, guerrilha: -2 }, meters: { exercito: 1 } },
          letter: {
            title: 'Chegaram os primeiros helicópteros',
            from: 'General Monteiro Libório',
            role: 'Comandante das forças em Angola',
            portrait: 'liborio',
            paragraphs: [
              'Senhor Presidente, os primeiros helicópteros começaram a voar no Norte. Os feridos chegam a Luanda em duas horas, não em quatro dias; duas sanzalas atacadas receberam socorro antes do anoitecer.',
              'Os pilotos pedem mais pistas. Os oficiais do Exército, esses, olham para o céu com respeito — e com uma ponta de inveja.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 90 milhares',
        cost: 90,
        consequence: {
          delay: 2,
          effects: { angola: { equipamento: 2.5, guerrilha: -1 } },
          letter: {
            title: 'Dois aviões e nenhum helicóptero',
            from: 'General Monteiro Libório',
            role: 'Comandante das forças em Angola',
            portrait: 'liborio',
            paragraphs: [
              'Senhor Presidente, com 90 milhares comprei dois aviões de transporte e aluguei uma pista. Servem para levar mantimentos e ordens; não servem para tirar feridos do mato.',
              'Ficámos com metade do que pedi. Também ficámos com metade das ilusões.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a guerra faz-se a pé',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { guerrilha: 1 }, meters: { exercito: -1, opiniao: -0.5 } },
          letter: {
            title: 'Os feridos continuam a vir às costas',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, escrevo do Norte, onde o senhor não me conhece. O meu pelotão levou seis feridos numa operação; dois morreram no caminho, às costas de camaradas, porque não havia avião.',
              'Ninguém aqui discute as suas razões. Só lhe peço que, quando assinar um despacho sobre Angola, se lembre de que os números que lá estão em cima da mesa têm nomes.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_missoes',
    turn: 0,
    kind: 'verba',
    from: 'Padre Manuel Torres',
    role: 'Missionário no Norte de Angola',
    portrait: 'padre',
    title: 'Telhados e medicamentos para três missões',
    summary: '105 milhares de contos para telhados, medicamentos e protecção das missões do Norte.',
    letter: [
      'Senhor Presidente, tenho três missões no Norte, entre Uíge e o Congo. Faltam telhas, quinino e leite em pó; e faltam homens que garantam que as sanzalas vizinhas não são queimadas por ninguém — nem por uns, nem pelos outros.',
      'Peço 105 milhares de contos. Não é caridade: é a única presença do Estado que aquela gente vê há anos.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 105 milhares de contos',
        cost: 105,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 1.5 }, meters: { internacional: 0.5 } },
          letter: {
            title: 'As missões resistiram',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, os telhados estão novos e o quinino chegou a tempo. Quando os homens da UPA passaram pela missão de Quibaxe, encontraram as sanzalas cheias e ninguém fugiu.',
              'Não lhe prometo que rezem por si. Prometo-lhe que, esta semana, ninguém naquelas três missões passou fome nem teve medo sozinho.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 55 milhares',
        cost: 55,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.5 } },
          letter: {
            title: 'Deu para os telhados',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, 55 milhares deram para telhar duas missões e comprar metade do quinino que pedi. A terceira missão continua com o telhado de palha e as crianças com febre.',
              'Fico grato pelo que veio. Deus e o senhor saberão o que fazer com o que faltou.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — as missões que se governem',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -1.5 }, meters: { opiniao: -1 } },
          letter: {
            title: 'A missão de Quibaxe foi queimada',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, escrevo-lhe do mato, com o que restou da missão de Quibaxe. A noite passada entraram homens armados; queimaram o telhado, as camas e a escola. Três catequistas morreram.',
              'Não vou pedir-lhe nada. Só lhe peço que mande dizer às famílias, se algum dia lhe perguntarem, que o senhor soube.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_escola',
    turn: 0,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Uma escola em Malanje',
    summary: '70 milhares de contos para abrir uma escola primária em Malanje e pagar a quatro professores.',
    letter: [
      'Senhor Presidente, sou professor em Malanje e tenho quarenta e cinco crianças à porta de uma sala que não existe. Peço 70 milhares de contos: um telhado, bancos, livros e o ordenado de quatro professores.',
      'Há quem lhe diga que ensinar é perigoso. Eu digo-lhe o contrário: é a única coisa que ainda não está do lado de lá.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 70 milhares de contos',
        cost: 70,
        effects: { flags: { req_escola_sim: true } },
        consequence: {
          delay: 2,
          effects: { angola: { apoio: 2 }, meters: { internacional: 0.5, economia: 0.5 } },
          letter: EDUARDO_MBALA_LETTER(true),
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 40 milhares',
        cost: 40,
        consequence: {
          delay: 2,
          effects: { angola: { apoio: 0.8 } },
          letter: {
            title: 'Uma sala com vinte alunos',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, com 40 milhares abri uma sala com vinte alunos e um professor. Os outros vinte e cinco ficaram à porta.',
              'É melhor do que nada. Mas não me peça para lhe dizer que é uma escola.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — não é prioridade',
        cost: 0,
        consequence: {
          delay: 2,
          effects: { angola: { apoio: -1 } },
          letter: EDUARDO_MBALA_LETTER(false),
        },
      },
    ],
  },
  {
    id: 'req_milicias',
    turn: 0,
    kind: 'verba',
    from: 'Anacleto Bento',
    role: 'Agricultor português no Uíge',
    portrait: 'anacleto',
    title: 'Armas para as milícias do Norte',
    summary: '105 milhares de contos para armas e munições das milícias de autodefesa do Uíge.',
    letter: [
      'Senhor Presidente, sou lavrador no Uíge, ex-sargento do Exército. Quando a UPA caiu sobre as fazendas, os homens do Norte defenderam-se com caçadeiras e catanas. Peço 105 milhares de contos para armas e munições para as milícias de autodefesa.',
      'Não lhe peço que nos mande soldados — já vi que não chegam a tempo. Peço-lhe que nos deixe defender o que é nosso.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 105 milhares de contos',
        cost: 105,
        effects: { flags: { req_milicias_sim: true } },
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 1, apoio: -1 }, meters: { internacional: -1, autoridade: 1 } },
          letter: {
            title: 'As milícias do Uíge bateram-se bem',
            from: 'Anacleto Bento',
            role: 'Agricultor português no Uíge',
            portrait: 'anacleto',
            paragraphs: [
              'Senhor Presidente, as armas chegaram e os homens do Uíge já não fogem. Na semana passada rechaçámos um grupo da UPA junto à nossa fazenda.',
              'Houve quem falasse em represálias contra as sanzalas vizinhas. Não sei de nada disso; sei que os colonos voltaram a dormir em casa — e que lá fora, na ONU, já nos chamam outra vez de selvagens.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 55 milhares',
        cost: 55,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.5, apoio: -0.5 }, meters: { internacional: -0.5 } },
          letter: {
            title: 'Poucas armas, muitas promessas',
            from: 'Anacleto Bento',
            role: 'Agricultor português no Uíge',
            portrait: 'anacleto',
            paragraphs: [
              'Senhor Presidente, 55 milhares deram para armas velhas e para metade das munições que pedi. Os colonos agradecem, mas não esquecem que foram os primeiros a ser atacados.',
              'Ficamos com o que nos mandou. Oxalá não tenha de lhe escrever outra vez a dizer que não bastou.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — só o Exército tem armas',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { meters: { autoridade: -1.5 } },
          letter: {
            title: 'Os colonos estão a embarcar',
            from: 'Anacleto Bento',
            role: 'Agricultor português no Uíge',
            portrait: 'anacleto',
            paragraphs: [
              'Senhor Presidente, não me respondeu. Já embarcaram para Luanda onze famílias do Uíge; outras tantas vendem a terra por qualquer preço.',
              'O senhor sabe melhor do que eu o que isto significa. Eu só lhe digo o que vejo: quem devia defender o Norte está a sair do Norte.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_pide',
    turn: 0,
    kind: 'verba',
    from: 'Dr. Armando Lobo',
    role: 'Inspector da PIDE',
    portrait: 'lobo',
    title: 'Rede de informadores em Luanda e no Norte',
    summary: '75 milhares de contos para uma rede de informadores e postos de escuta em Luanda e no Norte.',
    letter: [
      'Senhor Presidente, a polícia política sabe hoje menos do que os inimigos. Peço 75 milhares de contos para montar uma rede de informadores em Luanda e no Norte, com postos de escuta nas estações e nos cais.',
      'Sem informação, só nos resta prender depois do estrago feito. Com ela, podemos prender antes.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 75 milhares de contos',
        cost: 75,
        effects: { flags: { req_pide_sim: true } },
        consequence: {
          delay: 1,
          effects: { meters: { ordem: 2.5, opiniao: -1, internacional: -0.5 } },
          letter: {
            title: 'A rede de informadores está montada',
            from: 'Dr. Armando Lobo',
            role: 'Inspector da PIDE',
            portrait: 'lobo',
            paragraphs: [
              'Senhor Presidente, a rede está montada. Na semana passada desmantelámos uma reunião clandestina em Luanda e detivemos quarenta e sete pessoas; algumas não tinham culpa formada, mas todas sabem agora que a PIDE escuta.',
              'Os círculos católicos e os estudantes queixam-se. Não é da minha conta: a minha conta é a ordem.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 40 milhares',
        cost: 40,
        consequence: {
          delay: 1,
          effects: { meters: { ordem: 1.2, opiniao: -0.4 } },
          letter: {
            title: 'Informadores só em Luanda',
            from: 'Dr. Armando Lobo',
            role: 'Inspector da PIDE',
            portrait: 'lobo',
            paragraphs: [
              'Senhor Presidente, com 40 milhares montei informadores em Luanda; no Norte, continuamos às cegas. Chegaram-nos rumores de uma reunião nos Dembos, mas ninguém a viu.',
              'A ordem cresce devagar, como tudo o que se compra a metade do preço.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a PIDE não precisa de mais',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { meters: { ordem: -1.5 }, angola: { guerrilha: 1 } },
          letter: {
            title: 'Soubemos tarde',
            from: 'Dr. Armando Lobo',
            role: 'Inspector da PIDE',
            portrait: 'lobo',
            paragraphs: [
              'Senhor Presidente, sem a rede, soubemos tarde de uma reunião no Dembos. Quando os nossos homens chegaram, já lá não estava ninguém. Três dias depois, uma coluna foi emboscada.',
              'Registo o facto para o arquivo. O senhor decidirá se o arquivo lhe interessa.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_estudantes',
    turn: 0,
    kind: 'politica',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'O meu filho e os exames',
    summary: 'Adiar por um ano a incorporação dos universitários convocados para 1961.',
    letter: [
      'Senhor Presidente, o meu filho Manuel tem dezanove anos e frequenta o segundo ano de Direito em Coimbra. Chegou-lhe a nota de convocação para o contingente que parte para Angola. Peço-lhe que o deixe acabar o ano; prometo que se apresenta no contingente seguinte.',
      'Não sou política. Sou mãe. Sei que o senhor tem muitos rapazes para mandar. Peço-lhe só por um.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Adiar a incorporação dos universitários por um ano',
        cost: 0,
        effects: { flags: { req_estudantes_sim: true }, meters: { opiniao: 1.5, exercito: -1.5 } },
        consequence: {
          delay: 1,
          letter: {
            title: 'O meu Manuel apresentou-se',
            from: 'D. Aida Ramalho',
            role: 'Mãe de um universitário convocado',
            portrait: 'aida',
            paragraphs: [
              'Senhor Presidente, o meu Manuel fez os exames e passou. Apresentou-se ontem no quartel, como prometi, e vai partir no próximo contingente.',
              'Sei que os oficiais resmungaram contra a sua decisão. Eu não durmo melhor desde que soube — mas durmo com uma gratidão que não sei explicar por escrito.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — todos partem por igual',
        cost: 0,
        effects: { flags: { req_estudantes_nao: true } },
        consequence: {
          delay: 1,
          effects: { meters: { opiniao: -0.5, exercito: 0.5 } },
          letter: {
            title: 'O meu filho embarcou ontem',
            from: 'D. Aida Ramalho',
            role: 'Mãe de um universitário convocado',
            portrait: 'aida',
            paragraphs: [
              'Senhor Presidente, o meu Manuel embarcou ontem para Angola. Deixou os livros em cima da mesa e pediu-me que os guardasse.',
              'Não lhe desejo mal. Desejo-lhe apenas que, quando os rapazes de Coimbra lhe pedirem para falar, se lembre de que eram filhos de alguém.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 1 (1961 II)
  {
    id: 'req_guias',
    turn: 1,
    kind: 'verba',
    from: 'General Monteiro Libório',
    role: 'Comandante das forças em Angola',
    portrait: 'liborio',
    title: 'Guias e soldados angolanos',
    summary: '90 milhares de contos para recrutar guias e soldados angolanos para as colunas do Norte.',
    letter: [
      'Senhor Presidente, os soldados da metrópole não conhecem estas picadas nem estas línguas. Peço 90 milhares de contos para recrutar guias e soldados angolanos: homens que sabem onde estão as sanzalas e por onde se atravessam os rios.',
      'Com eles, as colunas andam depressa e erram menos. Sem eles, andamos às cegas — e pagamos com vidas.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 90 milhares de contos',
        cost: 90,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 2, equipamento: 1 }, meters: { exercito: 0.5 } },
          letter: {
            title: 'Os guias abriram as picadas',
            from: 'General Monteiro Libório',
            role: 'Comandante das forças em Angola',
            portrait: 'liborio',
            paragraphs: [
              'Senhor Presidente, os guias e soldados angolanos seguiram com as colunas. Em duas semanas, três picadas foram atravessadas sem uma baixa e duas sanzalas receberam socorro a tempo.',
              'O capitão Mendes escreveu-me de próprio punho: «agora chegamos antes da UPA». Os colonos do Uíge, esses, ainda olham de lado para os nossos novos soldados.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 45 milhares',
        cost: 45,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.8, equipamento: 0.4 } },
          letter: {
            title: 'Guias para metade das colunas',
            from: 'General Monteiro Libório',
            role: 'Comandante das forças em Angola',
            portrait: 'liborio',
            paragraphs: [
              'Senhor Presidente, com 45 milhares alistei guias para metade das colunas. Essas andam depressa; as outras continuam a andar às cegas, e uma delas perdeu um dia inteiro num cruzamento de picadas.',
              'Fizemos o que os escudos deram. A outra metade do Norte continua à espera de olhos.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a tropa da metrópole basta',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: -1 }, meters: { exercito: -0.5 } },
          letter: {
            title: 'As colunas continuam às cegas',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, sem guias, a minha coluna perdeu-se dois dias no mato e caiu numa emboscada junto a uma sanzala que os mapas não tinham. Dois mortos, cinco feridos.',
              'Os meus homens perguntam-me por que razão havemos de descobrir sozinhos um país que os da terra conhecem. Não lhes soube responder.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_refugiados',
    turn: 1,
    kind: 'verba',
    from: 'Padre Manuel Torres',
    role: 'Missionário no Norte de Angola',
    portrait: 'padre',
    title: 'Mantimentos para os refugiados do Norte',
    summary: '120 milhares de contos para mantimentos, cobertores e medicamentos a famílias fugidas das sanzalas.',
    letter: [
      'Senhor Presidente, há milhares de pessoas fugidas das sanzalas do Norte, acampadas à volta de Luanda e de Uíge, sem telhado nem comida. As chuvas começam dentro de semanas. Peço 120 milhares de contos para mantimentos, cobertores e medicamentos.',
      'Não lhe peço para salvar a guerra. Peço-lhe para salvar esta estação das chuvas.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 120 milhares de contos',
        cost: 120,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 1.5 }, meters: { internacional: 0.5, opiniao: 0.5 } },
          letter: {
            title: 'Os acampamentos têm telhado',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, os cobertores e o milho chegaram antes das chuvas. Nos acampamentos de Uíge e de Luanda há agora telhado de lona, latrinas e uma panela de sopa por família.',
              'Ainda morrem crianças de febre, mas já não morrem de frio e de fome. Esta semana, ninguém me chamou para enterrar ninguém.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 60 milhares',
        cost: 60,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.6 }, meters: { opiniao: 0.2 } },
          letter: {
            title: 'Metade dos cobertores',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, 60 milhares deram para telhar dois acampamentos e comprar metade dos cobertores. Nas filas à porta, ficaram as mulheres com filhos pequenos e os velhos sem família.',
              'Fico grato pelo que veio. Não lhe escondo o que faltou.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — cada um que trate dos seus',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -1 }, meters: { opiniao: -0.5, internacional: -0.3 } },
          letter: {
            title: 'As chuvas levaram três crianças',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, as chuvas chegaram e os acampamentos não tinham telhado. Na semana passada enterrei três crianças de uma só família, mortas de frio e de febre.',
              'Não lhe escrevo para o acusar. Escrevo porque prometi que lhe diria o que se passa, e o que se passa é isto.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 2 (1961 III)
  {
    id: 'req_deslandes_saude',
    turn: 2,
    kind: 'verba',
    from: 'General Venâncio Deslandes',
    role: 'Governador-Geral e Comandante-Chefe de Angola',
    portrait: 'deslandes',
    title: 'Postos médicos e escolas no Norte',
    summary: '150 milhares de contos para quatro postos médicos e escolas rurais nas zonas reconquistadas do Norte.',
    letter: [
      'Senhor Presidente, reconquistámos povoações, mas o Estado ainda não entrou nelas: não há médico, não há escola, não há quem registe um nascimento. Peço 150 milhares de contos para quatro postos médicos e escolas rurais no Norte.',
      'Uma povoação com médico e escola é uma povoação que não volta a chamar a UPA.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 150 milhares de contos',
        cost: 150,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 2, controlo: 1 }, meters: { internacional: 0.5 } },
          letter: {
            title: 'O posto médico de Uíge abriu',
            from: 'General Venâncio Deslandes',
            role: 'Governador-Geral e Comandante-Chefe de Angola',
            portrait: 'deslandes',
            paragraphs: [
              'Senhor Presidente, o posto médico de Uíge abriu com um enfermeiro, uma parteira e duzentas consultas no primeiro mês. Duas escolas rurais começaram as aulas debaixo de telha nova.',
              'Os sobas das sanzalas vizinhas vieram trazer-me galinhas e milho. Não é votos: é a primeira vez que eles veem o Estado a fazer alguma coisa por eles.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 75 milhares',
        cost: 75,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.9, controlo: 0.4 } },
          letter: {
            title: 'Um posto médico, nenhuma escola',
            from: 'General Venâncio Deslandes',
            role: 'Governador-Geral e Comandante-Chefe de Angola',
            portrait: 'deslandes',
            paragraphs: [
              'Senhor Presidente, com 75 milhares abri um posto médico em Uíge e deixei as escolas para melhor ocasião. As consultas enchem-se; as crianças continuam sem aula.',
              'Foi metade do que pedi. Também é metade do que o Norte precisa.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — primeiro as armas',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -1 } },
          letter: {
            title: 'O Norte continua sem médico',
            from: 'General Venâncio Deslandes',
            role: 'Governador-Geral e Comandante-Chefe de Angola',
            portrait: 'deslandes',
            paragraphs: [
              'Senhor Presidente, o posto médico não abriu. Os doentes de Uíge continuam a ser levados de carroça a Malanje, quando há carroça e quando há estrada.',
              'Os chefes das sanzalas deixaram de vir pedir-me coisas. Receio que já tenham percebido a quem devem pedir.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_mbala_2',
    turn: 2,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Livros e lanternas para as escolas',
    summary: '55 milhares de contos para livros, lanternas e material escolar em Malanje.',
    letter: [
      'Senhor Presidente, escrevo de novo de Malanje. As escolas que existem precisam de livros, de giz e de lanternas para estudar à noite; e há quem queira abrir uma segunda sala.',
      'Peço 55 milhares de contos. Não para mim: para as crianças que ainda têm de partilhar um livro entre cinco.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 55 milhares de contos',
        cost: 55,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 1 }, meters: { economia: 0.3 } },
          letter: {
            title: 'Livros e lanternas em Malanje',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, os livros e as lanternas chegaram. À noite, Malanje tem agora trinta candeias acesas sobre trinta cadernos — e uma segunda sala com mais vinte e cinco alunos.',
              'Os pais pagam-me em milho e em galinhas o que o Estado não paga. Se me perguntar se vale a pena, olhe para as luzes.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 30 milhares',
        cost: 30,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.4 } },
          letter: {
            title: 'Um livro para cada três alunos',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, 30 milhares deram para comprar doze livros e seis lanternas. Um livro para cada três alunos; à noite, estuda-se por turnos.',
              'É pouco, e é nosso. Obrigado por não se ter esquecido de Malanje.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — não há verba',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -0.5 } },
          letter: {
            title: 'As lanternas não chegaram',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, as lanternas não chegaram. À noite, a escola de Malanje fecha às cinco e as crianças estudam de memória, à luz do candeeiro da cozinha.',
              'Continuo a dar aulas. Continuo a escrever-lhe, também.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 3 (1962 I)
  {
    id: 'req_colonos_estradas',
    turn: 3,
    kind: 'verba',
    from: 'Anacleto Bento',
    role: 'Agricultor português no Uíge',
    portrait: 'anacleto',
    title: 'Estradas para escoar a produção do Norte',
    summary: '135 milhares de contos para reparar pontes e estradas nas zonas de colonização do Uíge.',
    letter: [
      'Senhor Presidente, as fazendas que ficaram de pé têm café e algodão para escoar, mas as pontes foram rebentadas e os camiões não passam. Peço 135 milhares de contos para reparar pontes e estradas no Uíge.',
      'Quem tem terra e estrada tem razão para ficar. Quem não tem, vende e vai-se.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 135 milhares de contos',
        cost: 135,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 1.5 }, meters: { economia: 0.8, autoridade: 0.5 } },
          letter: {
            title: 'As pontes do Uíge estão compostas',
            from: 'Anacleto Bento',
            role: 'Agricultor português no Uíge',
            portrait: 'anacleto',
            paragraphs: [
              'Senhor Presidente, as pontes estão compostas e os camiões voltaram a passar. O café do Uíge seguiu para o porto e onze famílias que iam embarcar para o Brasil ficaram nas suas terras.',
              'Os colonos dizem agora que o Governo, quando quer, governa. Que Deus lhe dê saúde para continuar a querer.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 70 milhares',
        cost: 70,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.5 }, meters: { economia: 0.3 } },
          letter: {
            title: 'Uma ponte, duas semanas de espera',
            from: 'Anacleto Bento',
            role: 'Agricultor português no Uíge',
            portrait: 'anacleto',
            paragraphs: [
              'Senhor Presidente, 70 milhares deram para compor uma ponte e meia estrada. O café chega ao porto com duas semanas de atraso e metade fica por escoar.',
              'Melhor do que nada, dizem os colonos. Mas ainda há famílias a fazer as malas.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — os colonos que esperem',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { meters: { autoridade: -1 } },
          letter: {
            title: 'As fazendas do Uíge estão a fechar',
            from: 'Anacleto Bento',
            role: 'Agricultor português no Uíge',
            portrait: 'anacleto',
            paragraphs: [
              'Senhor Presidente, sem estradas, o café apodrece nos armazéns e os colonos vão-se. Vinte e duas famílias embarcaram este mês para Luanda; outras tantas escrevem para o Brasil.',
              'Já não lhe peço nada. Só lhe digo que o Norte que o senhor quer defender está a ser abandonado por quem o defendia.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_aida_2',
    turn: 3,
    kind: 'politica',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'Uma carta do meu filho',
    summary: 'Responder publicamente às cartas das mães dos soldados.',
    letter: [
      'Senhor Presidente, o meu Manuel escreve-me de Angola que os rapazes leem os jornais e não encontram uma palavra sobre eles. As mães de Coimbra perguntam-me se o senhor as ouve.',
      'Peço-lhe uma coisa que não custa dinheiro: que fale ao País dos soldados que estão em África — e não só dos que voltam.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Falar ao País sobre as famílias e os soldados',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { meters: { opiniao: 1.5, autoridade: -0.3 } },
          letter: {
            title: 'As mães ouviram o seu discurso',
            from: 'D. Aida Ramalho',
            role: 'Mãe de um universitário convocado',
            portrait: 'aida',
            paragraphs: [
              'Senhor Presidente, ouvi o seu discurso na rádio, sentada com outras mães de Coimbra. Quando o senhor disse que os soldados de África não são números, uma delas chorou e outra disse: «finalmente».',
              'O meu Manuel leu-o em voz alta no quartel, diz ele. Os oficiais não gostaram. As mães, essas, ouviram.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Não fazer promessas sobre a guerra',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { meters: { autoridade: 0.4, opiniao: -0.8 } },
          letter: {
            title: 'As mães de Coimbra leram os jornais',
            from: 'D. Aida Ramalho',
            role: 'Mãe de um universitário convocado',
            portrait: 'aida',
            paragraphs: [
              'Senhor Presidente, o seu discurso falou da Nação, do Ultramar e da história. Não falou dos nossos filhos.',
              'As mães de Coimbra leram os jornais e guardaram-nos. O meu Manuel continua a escrever-me; eu continuo a ler-lhe as cartas em voz alta para as outras.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 4 (1962 II)
  {
    id: 'req_deslandes_2',
    turn: 4,
    kind: 'verba',
    from: 'General Venâncio Deslandes',
    role: 'Governador-Geral e Comandante-Chefe de Angola',
    portrait: 'deslandes',
    title: 'Camiões e estradas para o Leste',
    summary: '165 milhares de contos para estradas e camiões que liguem o Norte ao Leste de Angola.',
    letter: [
      'Senhor Presidente, a guerrilha muda-se para o Leste e nós continuamos com as estradas do Norte. Peço 165 milhares de contos para abrir caminho e comprar camiões para o Leste.',
      'Quem chega primeiro fica com o terreno. Quem chega depois encontra a bandeira do inimigo.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 165 milhares de contos',
        cost: 165,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 2, equipamento: 2 } },
          letter: {
            title: 'Os camiões chegaram ao Leste',
            from: 'General Venâncio Deslandes',
            role: 'Governador-Geral e Comandante-Chefe de Angola',
            portrait: 'deslandes',
            paragraphs: [
              'Senhor Presidente, os camiões e as picadas novas puseram o Leste ao alcance das colunas. Duas bases da guerrilha foram encontradas antes de serem ocupadas.',
              'O comandante do Leste pediu-me para lhe dizer que, pela primeira vez, a iniciativa é nossa.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 85 milhares',
        cost: 85,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.8, equipamento: 0.8 } },
          letter: {
            title: 'Meio caminho para o Leste',
            from: 'General Venâncio Deslandes',
            role: 'Governador-Geral e Comandante-Chefe de Angola',
            portrait: 'deslandes',
            paragraphs: [
              'Senhor Presidente, 85 milhares compraram quatro camiões e abriram metade do caminho para o Leste. A outra metade continua por abrir, e a guerrilha já lá chegou primeiro.',
              'Ficámos com a iniciativa em metade do terreno.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — o Leste que espere',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: -1 } },
          letter: {
            title: 'O Leste ficou à espera',
            from: 'General Venâncio Deslandes',
            role: 'Governador-Geral e Comandante-Chefe de Angola',
            portrait: 'deslandes',
            paragraphs: [
              'Senhor Presidente, sem camiões nem estradas, o Leste ficou entregue a si próprio. A guerrilha instalou-se em duas povoações antes de os nossos homens lá chegarem.',
              'Cumpri a sua ordem. Registo apenas que a ordem custou território.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_padre_2',
    turn: 4,
    kind: 'verba',
    from: 'Padre Manuel Torres',
    role: 'Missionário no Norte de Angola',
    portrait: 'padre',
    title: 'Uma enfermaria para o Norte',
    summary: '90 milhares de contos para uma enfermaria e uma escola de enfermeiras em Uíge.',
    letter: [
      'Senhor Presidente, as missões do Norte enchem-se de doentes que não têm onde ser tratados. Peço 90 milhares de contos para uma enfermaria em Uíge e para ensinar raparigas da terra a tratar dos seus.',
      'Não lhe peço médicos: peço-lhe gente da terra, que fique quando nós nos formos.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 90 milhares de contos',
        cost: 90,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 1.5 }, meters: { internacional: 0.4 } },
          letter: {
            title: 'A enfermaria de Uíge abriu',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, a enfermaria de Uíge abriu com doze camas e nove raparigas a aprender a tratar dos doentes. Duas delas já sabem pôr uma sutura e dar injeções.',
              'No primeiro mês, atenderam cento e sessenta pessoas. Destas, cento e cinquenta nunca tinham visto um enfermeiro.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — não há verba para enfermarias',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -0.6 } },
          letter: {
            title: 'A enfermaria não abriu',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, a enfermaria não abriu. Continuamos a tratar os doentes no chão da sacristia, com os poucos remédios que mandam as senhoras de Braga.',
              'Uma das raparigas que eu queria mandar estudar foi para o Congo. Não lhe digo para onde foi; digo-lhe só que tinha jeito para curar.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 5 (1962 III)
  {
    id: 'req_final_deslandes',
    turn: 5,
    kind: 'verba',
    from: 'Coronel Silvino Silvério Marques',
    role: 'Governador-Geral nomeado de Angola',
    portrait: 'silvino',
    title: 'Meios para o Inverno no Leste',
    summary: '135 milhares de contos para munições, mantimentos e evacuações antes da estação das chuvas.',
    letter: [
      'Senhor Presidente, fui nomeado para governar Angola e assumo a província com as chuvas à porta. Antes de tomar posse tenho de abastecer os postos do Leste e evacuar os feridos. Peço 135 milhares de contos para munições, mantimentos e transporte.',
      'Se o Inverno nos apanhar sem isto, os postos aguentam-se — os homens, não sei.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 135 milhares de contos',
        cost: 135,
        effects: { angola: { equipamento: 3, controlo: 1 } },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 70 milhares',
        cost: 70,
        effects: { angola: { equipamento: 1.2 } },
      },
      {
        id: 'nao',
        label: 'Recusar — o Tesouro está vazio',
        cost: 0,
        effects: { angola: { controlo: -1 }, meters: { exercito: -0.8 } },
      },
    ],
  },
  {
    id: 'req_cartas_natal',
    turn: 5,
    kind: 'politica',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'As cartas dos soldados no Natal',
    summary: 'Permitir que as famílias enviem encomendas e cartas sem censura prévia aos soldados em Angola.',
    letter: [
      'Senhor Presidente, no Natal as mães de Coimbra querem mandar cartas e encomendas aos filhos em Angola. Dizem-me que a censura abre tudo e que muitas nem chegam.',
      'Peço-lhe que deixe passar as cartas das mães. Não é política: é Natal.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Permitir as encomendas e cartas sem censura prévia',
        cost: 0,
        effects: { meters: { opiniao: 1.5, ordem: -0.5 } },
      },
      {
        id: 'nao',
        label: 'Manter a censura também no Natal',
        cost: 0,
        effects: { meters: { ordem: 0.5, opiniao: -1 } },
      },
    ],
  },
  // ---------------------------------------------------------------- TURN 6 (1963 I)
  {
    id: 'req_guine_defesa',
    turn: 6,
    kind: 'verba',
    from: 'Capitão-de-mar-guerra Vasco Rodrigues',
    role: 'Governador-Geral da Guiné',
    portrait: 'vasco',
    title: 'Baterias e guarnições para o sul da Guiné',
    summary: '120 milhares de contos para baterias, guarnições e lanchas no sul da Guiné, depois do ataque a Tite.',
    letter: [
      'Senhor Presidente, o PAIGC atacou o quartel de Tite a 23 de Janeiro e a Guiné passou a ter uma guerra dentro de casa. As bases deles estão em Conacri, a poucos dias de marcha; as nossas guarnições do sul são postos de palha.',
      'Peço 120 milhares de contos para baterias, guarnições em Bissau, Bolama e Catió e duas lanchas para patrulhar os rios e as bolanhas. Sem isto, a província é um alvo estreito e sem defesa.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 120 milhares de contos',
        cost: 120,
        consequence: {
          delay: 1,
          effects: { guine: { controlo: 3, guerrilha: -1.5, apoio: 1 }, meters: { exercito: 0.4, internacional: 0.2 } },
          letter: {
            title: 'As guarnições do sul estão de pé',
            from: 'Capitão-de-mar-guerra Vasco Rodrigues',
            role: 'Governador-Geral da Guiné',
            portrait: 'vasco',
            paragraphs: [
              'Senhor Presidente, as guarnições de Bissau, Bolama e Catió receberam homens, sacos de areia e baterias. As duas lanchas já patrulham o rio; na semana passada impediram uma travessia nocturna perto de Catió.',
              'Os chefes das tabancas do sul começaram a mandar-me recados em vez de esperar pela noite. A província continua pequena e exposta — mas já não está sozinha.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 60 milhares',
        cost: 60,
        consequence: {
          delay: 1,
          effects: { guine: { controlo: 1.2, guerrilha: -0.5 }, meters: { exercito: 0.2 } },
          letter: {
            title: 'Metade das guarnições',
            from: 'Capitão-de-mar-guerra Vasco Rodrigues',
            role: 'Governador-Geral da Guiné',
            portrait: 'vasco',
            paragraphs: [
              'Senhor Presidente, 60 milhares deram para reforçar Bissau e Bolama e comprar uma lancha. Catió continua com o mesmo pelotão de sempre, e as bolanhas do sul abertas a quem conhece os trilhos.',
              'Fizemos o que os escudos permitiram. A outra metade da província continua à espera.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a Marinha e a vizinhança bastam',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { guine: { controlo: -2.5, guerrilha: 2 }, meters: { exercito: -0.5, internacional: -0.3 } },
          letter: {
            title: 'O sul ficou entregue aos rios',
            from: 'Capitão-de-mar-guerra Vasco Rodrigues',
            role: 'Governador-Geral da Guiné',
            portrait: 'vasco',
            paragraphs: [
              'Senhor Presidente, sem reforços, os postos do sul aguentaram como puderam. Um pelotão de Catió foi surpreendido numa bolanha; três mortos, nove feridos, e as armas ficaram no lodo.',
              'Os guerrilheiros atravessam os rios à noite como se fossem donos deles. Talvez o sejam.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_mendes_licencas',
    turn: 6,
    kind: 'verba',
    from: 'Capitão Álvaro Mendes',
    role: 'Oficial do Exército em Angola',
    portrait: 'mendes',
    title: 'Licenças e rotação para os oficiais do Norte',
    summary: '75 milhares de contos para licenças, substituições e descanso dos oficiais que estão no mato desde 1961.',
    letter: [
      'Senhor Presidente, escrevo-lhe do Norte de Angola, onde muitos de nós não vemos a família desde 1961. Há Capitães que já perderam dois Invernos e duas licenças; os que aguentam, fazem-no por teimosia.',
      'Peço 75 milhares de contos para pagar licenças, substituições e o descanso dos oficiais do quadro no Norte. Um homem cansado dá ordens piores do que um homem novo.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 75 milhares de contos',
        cost: 75,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.8, apoio: 0.4 }, meters: { exercito: 0.5 } },
          letter: {
            title: 'Os oficiais já vão de licença',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, a primeira leva de oficiais seguiu para Lisboa no princípio do mês. Os que ficaram parecem outros: sabem que a vez deles chega.',
              'O comandante do sector disse-me que as ordens passaram a ser cumpridas sem resmungos. Não sei se é dos homens novos ou dos homens descansados. Provavelmente é das duas coisas.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 40 milhares',
        cost: 40,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.3 }, meters: { exercito: 0.2 } },
          letter: {
            title: 'Metade das licenças',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, 40 milhares deram para metade das licenças. Os mais antigos foram os primeiros; os outros ficaram a contar os meses num papel de parede.',
              'Já é alguma coisa. Neste momento, nesta guerra, «alguma coisa» é o que se leva para casa.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a guerra não espera por licenças',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: -0.4 }, meters: { exercito: -0.6 } },
          letter: {
            title: 'Ninguém saiu do mato',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, ninguém saiu do mato. Dois alferes pediram passagem para a metrópole por conta própria e um capitão escreveu ao jornal do Exército; a carta não foi publicada.',
              'Continuamos a cumprir. Mas os homens olham-me e eu já não tenho a certeza de que lhes deva pedir para aguentar mais um Inverno.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 7 (1963 II)
  {
    id: 'req_silvino_aldeamentos',
    turn: 7,
    kind: 'verba',
    from: 'Coronel Silvino Silvério Marques',
    role: 'Governador-Geral de Angola',
    portrait: 'silvino',
    title: 'Aldeamentos e campos no Norte',
    summary: '165 milhares de contos para aldeamentos junto às guarnições, campos de cultivo e estradas de acesso no Norte.',
    letter: [
      'Senhor Presidente, no Norte reconquistámos povoações, mas as sanzalas continuam espalhadas pelo mato, longe das guarnições e perto da guerrilha. Peço 165 milhares de contos para aldeamentos junto às estradas, com campos de cultivo e poços.',
      'Quem vive à vista da guarnição não alimenta a UPA de noite. Quem vive longe, alimenta quem lá chegar primeiro.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 165 milhares de contos',
        cost: 165,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 2, controlo: 1.2 }, meters: { autoridade: 0.3 } },
          letter: {
            title: 'Os aldeamentos receberam gente',
            from: 'Coronel Silvino Silvério Marques',
            role: 'Governador-Geral de Angola',
            portrait: 'silvino',
            paragraphs: [
              'Senhor Presidente, quatro aldeamentos abriram no Norte, com poços, campos de milho e uma estrada de terra até à guarnição mais próxima. Instalaram-se cento e oitenta famílias que antes viviam dispersas nas sanzalas.',
              'As queixas são muitas: terras novas, impostos, vizinhos que não escolheram. Mas as colunas da UPA já não encontram quem lhes dê jantar às escondidas naquele sector.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 85 milhares',
        cost: 85,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.8, controlo: 0.5 } },
          letter: {
            title: 'Aldeamentos para metade das sanzalas',
            from: 'Coronel Silvino Silvério Marques',
            role: 'Governador-Geral de Angola',
            portrait: 'silvino',
            paragraphs: [
              'Senhor Presidente, 85 milhares deram para abrir dois aldeamentos e melhorar a estrada de um terceiro. Metade das sanzalas continua onde estava, à mercê de quem passa de noite.',
              'A obra é lenta e cara; sem dinheiro, é apenas lenta.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a guerra faz-se com fuzis, não com hortas',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -0.8 }, meters: { autoridade: -0.3 } },
          letter: {
            title: 'Os aldeamentos ficaram no papel',
            from: 'Coronel Silvino Silvério Marques',
            role: 'Governador-Geral de Angola',
            portrait: 'silvino',
            paragraphs: [
              'Senhor Presidente, os aldeamentos ficaram no papel. As famílias continuam nas sanzalas dispersas; à noite, os guerrilheiros continuam a ser servidos por quem não tem outro remédio.',
              'Cumpri a sua ordem. Registo apenas que a ordem custou tempo, e que o tempo no Norte se paga em vidas.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_mbala_professores',
    turn: 7,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Uma escola de professores em Malanje',
    summary: '60 milhares de contos para formar professores da terra em Malanje — escolas primárias para o interior.',
    letter: [
      'Senhor Presidente, as escolas de Malanje têm alunos e não têm professores: os que vêm da metrópole não querem ficar, e os que são da terra não têm onde aprender a ensinar. Peço 60 milhares de contos para abrir um curso de professores primários em Malanje.',
      'Cada professor que sair daqui ensina cinquenta crianças da sua língua e da sua terra. Não lhe peço caridade: peço-lhe gente que fique.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 60 milhares de contos',
        cost: 60,
        effects: { flags: { req_professores_sim: true } },
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 1.2 }, meters: { economia: 0.4, internacional: 0.2 } },
          letter: {
            title: 'O curso de professores abriu em Malanje',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, o curso abriu com trinta e dois alunos — vinte e uma mulheres, onze homens — numa sala emprestada ao seminário. Aprenderam já a ler, a contar e a escrever em português as histórias que sabiam de cor.',
              'Para o ano estarão em escolas do interior, a ensinar outras crianças. Nunca vi o Governo fazer uma coisa tão depressa que fizesse tanto sentido.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 30 milhares',
        cost: 30,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.4 } },
          letter: {
            title: 'Um curso com metade das cadeiras',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, 30 milhares deram para dezasseis alunos e uma sala com telhado de zinco. Os outros dezasseis que se apresentaram voltaram para casa à espera de melhor sorte.',
              'É pouco, e é nosso. Obrigado por não se ter esquecido de Malanje.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — não há verba para formar professores',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -0.4 } },
          letter: {
            title: 'A porta do curso ficou fechada',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, o curso não abriu. Os alunos que se tinham apresentado foram para as machambas ou para o Congo; dois deles, dizem-me, já estão com o MPLA.',
              'Continuo a dar aulas com os livros que tenho. E continuo a escrever-lhe, porque prometi que lhe diria o que se passa.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 8 (1963 III)
  {
    id: 'req_nogueira_183',
    turn: 8,
    kind: 'politica',
    from: 'Alberto Franco Nogueira',
    role: 'Ministro dos Negócios Estrangeiros',
    portrait: 'nogueira',
    title: 'A resposta à Resolução 183',
    summary: 'Decidir se Portugal responde à Resolução 183 com uma amnistia limitada ou com a recusa da competência da ONU.',
    letter: [
      'Senhor Presidente, o Conselho de Segurança aprovou a Resolução 183 a 11 de Dezembro: reafirma a autodeterminação, deplora o nosso incumprimento da Resolução 180 e pede uma amnistia como prova de boa-fé, com relatório até 1 de Junho.',
      'A delegação em Nova Iorque espera instruções. Podemos conceder uma amnistia limitada — gesto que a ONU lerá como abertura — ou recusar a competência do Conselho e manter a linha de sempre.',
    ],
    options: [
      {
        id: 'amnistia',
        label: 'Conceder uma amnistia limitada e responder até junho',
        cost: 0,
        effects: { flags: { amnistia1963: true }, meters: { internacional: 1.4, opiniao: 0.5, ordem: -0.5, autoridade: -0.3 } },
      },
      {
        id: 'recusar',
        label: 'Recusar a Resolução 183 e reafirmar a soberania',
        cost: 0,
        effects: { flags: { recusa183: true }, meters: { autoridade: 0.8, ordem: 0.4, internacional: -1 } },
      },
      {
        id: 'silencio',
        label: 'Não responder oficialmente: deixar o assunto cair',
        cost: 0,
        effects: { meters: { internacional: -0.3, autoridade: 0.3 } },
      },
    ],
  },
  {
    id: 'req_aida_nomes',
    turn: 8,
    kind: 'politica',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'Os nomes dos que não voltam',
    summary: 'Publicar nos jornais de Natal as listas dos soldados mortos em África, com os seus nomes e terras.',
    letter: [
      'Senhor Presidente, o meu Manuel está em Angola há dois anos e este ano talvez não venha. Em Coimbra, no Natal, as mães perguntam umas às outras pelos filhos dos vizinhos porque os jornais não dizem nada.',
      'Peço-lhe que mande publicar nos jornais de Natal os nomes dos soldados mortos, com a terra de cada um. Não é contra a guerra: é para que ninguém morra duas vezes, no anonimato e no silêncio.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Mandatar a publicação das listas de baixas no Natal',
        cost: 0,
        effects: { flags: { nomesNoNatal: true }, meters: { opiniao: 1.3, autoridade: -0.4, ordem: -0.3 } },
      },
      {
        id: 'nao',
        label: 'Manter o sigilo: a censura não publica baixas',
        cost: 0,
        effects: { meters: { autoridade: 0.4, ordem: 0.2, opiniao: -0.9 } },
      },
    ],
  },
  // ---------------------------------------------------------------- TURN 9 (1964 I)
  {
    id: 'req_mendes_enfermaria',
    turn: 9,
    kind: 'verba',
    from: 'Capitão Álvaro Mendes',
    role: 'Oficial do Exército em Angola',
    portrait: 'mendes',
    title: 'Uma enfermaria de campanha no Leste',
    summary: '85 milhares de contos para uma equipa cirúrgica e evacuações rápidas no Leste de Angola.',
    letter: [
      'Senhor Presidente, no Leste, um ferido leva dois dias a chegar a um médico — quando chega. Peço 85 milhares de contos para uma enfermaria de campanha com um cirurgião, material de sutura e um avião de evacuação.',
      'Não lhe peço para acabar com a guerra. Peço-lhe para não deixar morrer em cima de uma maca quem podia viver.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 85 milhares de contos',
        cost: 85,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.4 }, meters: { exercito: 0.5, opiniao: 0.4 } },
          letter: {
            title: 'A enfermaria do Leste abriu',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, a enfermaria abriu numa barraca de lona com um cirurgião de Luanda e duas dezenas de camas. No primeiro mês, operou trinta e dois homens e evacuou nove para a metrópole.',
              'Um deles, um alferes de vinte anos, pediu-me para lhe escrever: diz que quer voltar à companhia. Respondi-lhe que primeiro aprenda a andar.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 40 milhares',
        cost: 40,
        consequence: {
          delay: 1,
          effects: { meters: { exercito: 0.2 } },
          letter: {
            title: 'Uma enfermaria sem cirurgião',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, 40 milhares deram para camas, ligaduras e um enfermeiro. O cirurgião ficou em Luanda, à espera de transporte.',
              'Fazemos o que podemos com o que temos. Neste momento, isso quer dizer atar feridas e rezar para que a evacuação chegue a tempo.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — os feridos seguem para Luanda',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: -0.3 }, meters: { exercito: -0.5 } },
          letter: {
            title: 'Os feridos continuam a caminho de Luanda',
            from: 'Capitão Álvaro Mendes',
            role: 'Oficial do Exército em Angola',
            portrait: 'mendes',
            paragraphs: [
              'Senhor Presidente, sem enfermaria, os feridos continuam a fazer a estrada até Luanda. Um sargento morreu a vinte quilómetros do hospital; a maca foi trocada três vezes.',
              'Os homens não se queixam de mim. Queixam-se do Governo, e eu já não os corrijo.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_mbala_livros',
    turn: 9,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Livros e cadernos para o curso de professores',
    summary: '45 milhares de contos para livros, cadernos e material para o curso de professores de Malanje.',
    letter: [
      'Senhor Presidente, o curso de professores de Malanje continua de pé, mas os alunos partilham três manuais e escrevem em cadernos usados. Peço 45 milhares de contos para livros, cadernos e giz.',
      'Não lhe peço edifícios: peço o que se põe nas mãos de quem quer aprender a ensinar.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 45 milhares de contos',
        cost: 45,
        effects: { flags: { req_professores_1964: true } },
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.8 }, meters: { economia: 0.2 } },
          letter: {
            title: 'Os alunos do curso já têm livros',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, cada aluno do curso recebeu um manual e uma resma de papel. As aulas passaram a ter casa cheia e as mulheres que ensinam nas sanzalas vieram pedir livros para as suas escolas.',
              'Um dos alunos, o Sr. Domingos, escreveu na primeira página: «para ensinar os filhos dos outros». Fica bem mais bonito do que qualquer discurso.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 25 milhares',
        cost: 25,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.3 } },
          letter: {
            title: 'Um livro para cada dois alunos',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, 25 milhares deram para um livro para cada dois alunos e giz até ao fim do ano. Estudar ainda se faz em voz alta, aos pares.',
              'Não acento a falta de nada; apenas lhe digo que os meus alunos continuam a escrever em papel dobrado.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — não há verba para livros',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -0.4 } },
          letter: {
            title: 'Os cadernos continuam a ser partilhados',
            from: 'Dr. Joaquim Mbala',
            role: 'Professor primário em Malanje',
            portrait: 'mbala',
            paragraphs: [
              'Senhor Presidente, sem livros nem cadernos, os alunos continuam a partilhar o que têm. Dois dos melhores desistiram este trimestre.',
              'Continuo a dar aulas. E continuo a escrever-lhe, porque um professor também tem obrigação de contar o que se passa na sua sala.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 10 (1964 II)
  {
    id: 'req_schulz_quadricula',
    turn: 10,
    kind: 'verba',
    from: 'Brigadeiro Arnaldo Schulz',
    role: 'Governador-Geral e Comandante-Chefe da Guiné',
    portrait: 'schulz',
    title: 'Arroz, estradas e guarnições para a quadrícula',
    summary: '135 milhares de contos para guarnições, estradas, arroz e poços nas tabancas do sul da Guiné.',
    letter: [
      'Senhor Presidente, a quadrícula exige presença e a presença exige pão: sem estradas, arroz e poços, as guarnições ficam ilhadas e as populações vão-se embora. Peço 135 milhares de contos para abrir estradas, guarnecer tabancas e comprar sementes e arroz.',
      'Cada tabanca que fica do nosso lado é uma tabanca que o PAIGC não pode usar de noite.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 135 milhares de contos',
        cost: 135,
        consequence: {
          delay: 1,
          effects: { guine: { controlo: 2, apoio: 1.2, guerrilha: -0.5 }, meters: { exercito: 0.2 } },
          letter: {
            title: 'As tabancas do sul têm estradas e arroz',
            from: 'Brigadeiro Arnaldo Schulz',
            role: 'Governador-Geral e Comandante-Chefe da Guiné',
            portrait: 'schulz',
            paragraphs: [
              'Senhor Presidente, as estradas chegaram a quatro tabancas, os poços estão abertos e as guarnições têm arroz para cozinhar. Os chefes do sul começaram a mandar os filhos à escola do posto.',
              'O PAIGC continua a atravessar os rios à noite, mas já não encontra jantar nem silêncio. A quadrícula avança devagar — é assim que avança.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 70 milhares',
        cost: 70,
        consequence: {
          delay: 1,
          effects: { guine: { controlo: 0.8, apoio: 0.4 } },
          letter: {
            title: 'A quadrícula chegou a metade das tabancas',
            from: 'Brigadeiro Arnaldo Schulz',
            role: 'Governador-Geral e Comandante-Chefe da Guiné',
            portrait: 'schulz',
            paragraphs: [
              'Senhor Presidente, 70 milhares deram para abrir uma estrada e reforçar três guarnições. As tabancas do centro continuam à espera.',
              'Fiz o que os escudos permitiram. Nunca me ouvirá dizer que é suficiente.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a Guiné já consome demasiado',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { guine: { controlo: -1.5, apoio: -0.8 }, meters: { exercito: -0.4 } },
          letter: {
            title: 'As guarnições continuam ilhadas',
            from: 'Brigadeiro Arnaldo Schulz',
            role: 'Governador-Geral e Comandante-Chefe da Guiné',
            portrait: 'schulz',
            paragraphs: [
              'Senhor Presidente, sem estradas nem arroz, as guarnições do sul continuam ilhadas e as tabancas fazem contas. Duas já mandaram dizer que não querem guarnição ao lado.',
              'Cumpri a sua ordem. Registo só que a quadrícula sem dinheiro é um mapa com pontos marcados a lápis.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_silvino_leste',
    turn: 10,
    kind: 'verba',
    from: 'Coronel Silvino Silvério Marques',
    role: 'Governador-Geral de Angola',
    portrait: 'silvino',
    title: 'Estradas e escolas no Leste de Angola',
    summary: '150 milhares de contos para abrir estradas e escolas no Leste, antes que a guerrilha chegue primeiro.',
    letter: [
      'Senhor Presidente, no Leste de Angola há estradas de areia que acabam a meio e escolas que ainda não começaram. A FNLA e o MPLA já lá entraram; se não chegarmos com estradas e escolas, chegam eles com bandeiras. Peço 150 milhares de contos.',
      'Quem abre uma estrada antes da guerrilha não precisa de a conquistar depois.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 150 milhares de contos',
        cost: 150,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 1.2, apoio: 1.2 }, meters: { economia: 0.4 } },
          letter: {
            title: 'O Leste tem estradas e duas escolas novas',
            from: 'Coronel Silvino Silvério Marques',
            role: 'Governador-Geral de Angola',
            portrait: 'silvino',
            paragraphs: [
              'Senhor Presidente, a estrada de areia chegou a duas povoações do Leste e duas escolas abriram com professores da terra. Os comerciantes voltaram a mandar camiões.',
              'A FNLA continua a passar a fronteira, mas já há administrador, escola e estrada onde antes só havia mato. O Leste começa a existir para o Estado.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 75 milhares',
        cost: 75,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: 0.5, apoio: 0.5 }, meters: { economia: 0.2 } },
          letter: {
            title: 'Uma estrada e uma escola no Leste',
            from: 'Coronel Silvino Silvério Marques',
            role: 'Governador-Geral de Angola',
            portrait: 'silvino',
            paragraphs: [
              'Senhor Presidente, 75 milhares deram para prolongar a estrada e abrir uma escola. A outra povoação continua à espera de telhado.',
              'É meio caminho. No Leste, meio caminho é melhor do que nenhum — mas ainda se vê o mato dos dois lados.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — o Leste pode esperar',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { controlo: -0.8, apoio: -0.4 } },
          letter: {
            title: 'O Leste continua à espera',
            from: 'Coronel Silvino Silvério Marques',
            role: 'Governador-Geral de Angola',
            portrait: 'silvino',
            paragraphs: [
              'Senhor Presidente, o Leste continua sem estrada nem escola. Nas povoações onde ainda não há administrador, os panfletos da FNLA chegam antes das cartilhas.',
              'Cumpri a sua ordem. Registo que o Leste é grande e que a paciência das populações é menor do que ele.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 11 (1964 III)
  {
    id: 'req_almeida_norte',
    turn: 11,
    kind: 'verba',
    from: 'José Augusto da Costa Almeida',
    role: 'Governador-Geral de Moçambique',
    portrait: 'almeida',
    title: 'Guarnições e estradas no Norte de Moçambique',
    summary: '135 milhares de contos para guarnições, estradas e telhados em Cabo Delgado e no Niassa.',
    letter: [
      'Senhor Presidente, a FRELIMO abriu a terceira frente e o Norte está à mostra: postos com dez homens, estradas que acabam no mato, povoações sem telhado. Peço 135 milhares de contos para guarnecer Cabo Delgado e o Niassa e abrir estradas para o planalto.',
      'Se a estrada chegar antes da FRELIMO, o planalto fica nosso. Se chegar depois, fica deles.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 135 milhares de contos',
        cost: 135,
        consequence: {
          delay: 1,
          effects: { mocambique: { controlo: 2.5, guerrilha: -1, apoio: 0.8 }, meters: { exercito: 0.2 } },
          letter: {
            title: 'As guarnições e as estradas do Norte',
            from: 'José Augusto da Costa Almeida',
            role: 'Governador-Geral de Moçambique',
            portrait: 'almeida',
            paragraphs: [
              'Senhor Presidente, as guarnições de Cabo Delgado e do Niassa receberam homens e telhados, e a estrada chegou ao planalto dos Macondes. Os ataques da FRELIMO continuam, mas já encontram postos guarnecidos.',
              'Os chefes dos Macondes vieram apertar-me a mão em Mueda. Não é paz; é uma frente que aguenta o Inverno.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 70 milhares',
        cost: 70,
        consequence: {
          delay: 1,
          effects: { mocambique: { controlo: 1, guerrilha: -0.4 } },
          letter: {
            title: 'Metade das guarnições do Norte',
            from: 'José Augusto da Costa Almeida',
            role: 'Governador-Geral de Moçambique',
            portrait: 'almeida',
            paragraphs: [
              'Senhor Presidente, 70 milhares deram para reforçar metade das guarnições e prolongar a estrada até ao primeiro planalto. O Niassa ficou como estava.',
              'Fizemos o que deu. A FRELIMO também sabe contar os escudos que lá chegam.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — Moçambique tem-se governado sozinho',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { mocambique: { controlo: -2, guerrilha: 1.5 }, meters: { exercito: -0.4 } },
          letter: {
            title: 'O Norte está à mostra',
            from: 'José Augusto da Costa Almeida',
            role: 'Governador-Geral de Moçambique',
            portrait: 'almeida',
            paragraphs: [
              'Senhor Presidente, sem reforços nem estradas, os postos do Norte continuam à mostra. A FRELIMO atacou duas povoações em Cabo Delgado e instalou-se no planalto dos Macondes.',
              'A província aguenta. Mas cada mês que passa custa mais caro do que os 135 milhares que pedi.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_aida_feridos',
    turn: 11,
    kind: 'verba',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'O comboio dos feridos',
    summary: '60 milhares de contos para transportar feridos de África a casa dos pais, para o Natal.',
    letter: [
      'Senhor Presidente, soube que há feridos da Guiné e de Moçambique que passam o Natal no hospital de Bissau e de Lourenço Marques, longe das mães. Peço 60 milhares de contos para os trazer de barco e comboio a casa dos pais, os que puderem viajar.',
      'O meu Manuel está bem, tanto quanto se pode estar em Angola. Outras mães não têm essa sorte; ao menos que tenham os filhos à mesa.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 60 milhares de contos',
        cost: 60,
        consequence: {
          delay: 1,
          effects: { meters: { opiniao: 1.2, exercito: 0.4 } },
          letter: {
            title: 'Os feridos chegaram a casa para o Natal',
            from: 'D. Aida Ramalho',
            role: 'Mãe de um universitário convocado',
            portrait: 'aida',
            paragraphs: [
              'Senhor Presidente, não sei como lhe agradecer: cento e vinte feridos chegaram a casa antes do Natal, alguns de muletas, alguns de barco e de comboio, todos com a mãe à porta.',
              'Em Coimbra, as mães que os receberam dizem que o Governo, quando quer, lembra-se das pessoas. Fiquei de lhe escrever para lhe dizer que não foram só os jornais a notar.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 30 milhares',
        cost: 30,
        consequence: {
          delay: 1,
          effects: { meters: { opiniao: 0.5 } },
          letter: {
            title: 'Metade dos feridos chegaram a casa',
            from: 'D. Aida Ramalho',
            role: 'Mãe de um universitário convocado',
            portrait: 'aida',
            paragraphs: [
              'Senhor Presidente, 30 milhares deram para trazer sessenta feridos a casa e para os das ilhas que ficaram a ver a terra ao longe.',
              'Já é muito para quem veio. Pouco para quem ficou.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — os feridos ficam nos hospitais militares',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { meters: { opiniao: -0.8 } },
          letter: {
            title: 'Os hospitais militares ficaram cheios',
            from: 'D. Aida Ramalho',
            role: 'Mãe de um universitário convocado',
            portrait: 'aida',
            paragraphs: [
              'Senhor Presidente, os feridos ficaram nos hospitais de Bissau e de Lourenço Marques. Em Coimbra, as mães passaram o Natal com uma fotografia na mesa.',
              'Não lhe escrevo para o acusar. Escrevo porque me tinha oferecido para ajudar e prometi contar-lhe o que se passava.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 12 (1965 I)
  {
    id: 'req_lobo_delgado',
    turn: 12,
    kind: 'verba',
    from: 'Dr. Armando Lobo',
    role: 'Inspector da PIDE',
    portrait: 'lobo',
    title: 'Informadores sobre a oposição no estrangeiro',
    summary: '90 milhares de contos para uma rede de informadores em Paris, Madrid e no Rio de Janeiro, depois da morte de Delgado.',
    letter: [
      'Senhor Presidente, depois de Olivença, a oposição vai redobrar a propaganda no estrangeiro e todos os olhos estarão postos em nós. Peço 90 milhares de contos para pagar informadores em Paris, Madrid e no Rio de Janeiro e para escutar as reuniões dos exilados.',
      'Não lhe peço para prender ninguém: peço-lhe para saber primeiro o que eles vão dizer.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 90 milhares de contos',
        cost: 90,
        effects: { flags: { req_pide_1965: true } },
        consequence: {
          delay: 1,
          effects: { meters: { autoridade: 0.4, ordem: 0.4, internacional: -0.5, opiniao: -0.4 } },
          letter: {
            title: 'A rede de informadores está montada',
            from: 'Dr. Armando Lobo',
            role: 'Inspector da PIDE',
            portrait: 'lobo',
            paragraphs: [
              'Senhor Presidente, a rede está montada em três cidades. No primeiro mês, informou-nos de duas reuniões da oposição antes de acabarem e de um jornal que preparava um artigo sobre Olivença.',
              'Em Paris, já não há conversa entre exilados que não chegue a Lisboa antes de chegar a Londres. Quanto ao que se diz de nós na imprensa estrangeira, isso não se compra com escudos.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 45 milhares',
        cost: 45,
        consequence: {
          delay: 1,
          effects: { meters: { autoridade: 0.2, internacional: -0.3, opiniao: -0.2 } },
          letter: {
            title: 'Informadores para metade da Europa',
            from: 'Dr. Armando Lobo',
            role: 'Inspector da PIDE',
            portrait: 'lobo',
            paragraphs: [
              'Senhor Presidente, 45 milhares deram para informadores em Paris e Madrid; no Rio de Janeiro, só um correspondente de ocasião.',
              'Fazemos o que se pode. A oposição continua a falar; nós continuamos a ouvir uma parte.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — a PIDE não precisa de mais dinheiro',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { meters: { autoridade: -0.3, internacional: 0.2, opiniao: 0.2 } },
          letter: {
            title: 'A oposição fala sem ser ouvida',
            from: 'Dr. Armando Lobo',
            role: 'Inspector da PIDE',
            portrait: 'lobo',
            paragraphs: [
              'Senhor Presidente, sem verbas, a rede ficou como estava. Em Paris e no Rio, a oposição reuniu-se e publicou manifestos que chegaram a Lisboa pelos jornais estrangeiros.',
              'Tomámos nota. Se o senhor prefere que a PIDE não gaste, gastaremos menos — e saberemos menos.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_padre_escolas_1965',
    turn: 12,
    kind: 'verba',
    from: 'Padre Manuel Torres',
    role: 'Missionário no Norte de Angola',
    portrait: 'padre',
    title: 'Escolas e missões ameaçadas no Norte',
    summary: '85 milhares de contos para escolas, medicamentos e telhados em três missões do Uíge.',
    letter: [
      'Senhor Presidente, três missões do Norte receberam ameaças e duas escolas anexas foram fechadas. As famílias continuam a mandar os filhos, mas faltam telhados, quinino e livros. Peço 85 milhares de contos.',
      'Não lhe peço protecção armada: peço escolas abertas e medicamentos. Uma escola aberta é mais difícil de queimar do que uma bandeira.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 85 milhares de contos',
        cost: 85,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 1.1 }, meters: { internacional: 0.3 } },
          letter: {
            title: 'As escolas do Uíge reabriram',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, as três escolas reabriram com telhado novo e livros; as missões receberam quinino, soro e uma parteira. As famílias voltaram a mandar os filhos de manhã.',
              'Ainda há medo no Norte. Mas a escola é a única coisa que ninguém consegue explicar a uma criança de outra maneira.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 40 milhares',
        cost: 40,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: 0.5 } },
          letter: {
            title: 'Duas escolas reabriram',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, 40 milhares deram para reabrir duas escolas e comprar medicamentos para uma missão. A terceira continua de portas fechadas.',
              'Fico-lhe grato pelo que veio. Não lhe escondo o que faltou.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — as missões que se governem',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { angola: { apoio: -0.6 }, meters: { internacional: -0.2 } },
          letter: {
            title: 'Duas escolas continuam fechadas',
            from: 'Padre Manuel Torres',
            role: 'Missionário no Norte de Angola',
            portrait: 'padre',
            paragraphs: [
              'Senhor Presidente, sem verbas, as escolas continuam fechadas. As crianças passam o dia na sanzala; algumas já não voltam quando a escola reabrir.',
              'Escrevo-lhe porque prometi dizer-lhe o que se passa. O que se passa é isto.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 13 (1965 II)
  {
    id: 'req_almeida_planalto',
    turn: 13,
    kind: 'verba',
    from: 'José Augusto da Costa Almeida',
    role: 'Governador-Geral de Moçambique',
    portrait: 'almeida',
    title: 'Saúde e alimentos para o planalto dos Macondes',
    summary: '105 milhares de contos para mantimentos, postos de saúde e administradores no planalto dos Macondes.',
    letter: [
      'Senhor Presidente, depois da Águia, o planalto dos Macondes ficou sem gente: as povoações fugiram para o mato e para a Tanzânia. Peço 105 milhares de contos para mantimentos, postos de saúde e administradores que levem o Estado atrás da tropa.',
      'Sem povo, o planalto é só mato. E no mato manda quem lá está.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 105 milhares de contos',
        cost: 105,
        consequence: {
          delay: 1,
          effects: { mocambique: { controlo: 0.8, apoio: 1.2, guerrilha: -0.2 }, meters: { internacional: 0.2 } },
          letter: {
            title: 'O planalto volta a ter gente e pão',
            from: 'José Augusto da Costa Almeida',
            role: 'Governador-Geral de Moçambique',
            portrait: 'almeida',
            paragraphs: [
              'Senhor Presidente, os mantimentos e os postos de saúde fizeram voltar algumas famílias às povoações do planalto. Há agora administrador, professor e enfermeiro em três delas.',
              'A FRELIMO continua nas matas, mas começa a faltar-lhe quem lhe dê de comer. Os chefes macondes vieram a Mueda pedir mais escolas.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 55 milhares',
        cost: 55,
        consequence: {
          delay: 1,
          effects: { mocambique: { apoio: 0.5, controlo: 0.3 } },
          letter: {
            title: 'Mantimentos para metade do planalto',
            from: 'José Augusto da Costa Almeida',
            role: 'Governador-Geral de Moçambique',
            portrait: 'almeida',
            paragraphs: [
              'Senhor Presidente, 55 milhares deram para manter os postos de saúde e distribuir mantimentos a metade das povoações. A outra metade continua no mato.',
              'O planalto está mais perto do Estado do que há três meses; ainda está longe de ser uma província tranquila.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — não há dinheiro para o planalto',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { mocambique: { controlo: -0.8, apoio: -0.8 } },
          letter: {
            title: 'O planalto ficou vazio',
            from: 'José Augusto da Costa Almeida',
            role: 'Governador-Geral de Moçambique',
            portrait: 'almeida',
            paragraphs: [
              'Senhor Presidente, sem mantimentos nem postos de saúde, as famílias não voltaram. As povoações do planalto continuam vazias e a FRELIMO circula por elas.',
              'Cumpri a sua ordem. Registo que um planalto sem gente é uma vitória que não se pode guardar.',
            ],
          },
        },
      },
    ],
  },
  {
    id: 'req_amelia_escola',
    turn: 13,
    kind: 'verba',
    from: 'D. Amélia Mucavele',
    role: 'Professora primária em Cabo Delgado',
    portrait: 'amelia',
    title: 'Uma escola em Chai',
    summary: '55 milhares de contos para reabrir a escola de Chai com telhado, livros e uma segunda professora.',
    letter: [
      'Senhor Presidente, sou professora em Chai, onde a guerra começou. A escola perdeu o telhado e metade das crianças; as que ficaram sentam-se no chão à sombra da mangueira. Peço 55 milhares de contos para telhado, livros, carteiras e para pagar a uma segunda professora.',
      'Não lhe peço armas nem discursos. Peço-lhe uma sala com telhado para cinquenta crianças que ainda querem aprender a ler.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 55 milhares de contos',
        cost: 55,
        effects: { flags: { req_escolas_1965: true } },
        consequence: {
          delay: 1,
          effects: { mocambique: { apoio: 0.9 }, meters: { internacional: 0.2, economia: 0.2 } },
          letter: {
            title: 'A escola de Chai tem telhado novo',
            from: 'D. Amélia Mucavele',
            role: 'Professora primária em Cabo Delgado',
            portrait: 'amelia',
            paragraphs: [
              'Senhor Presidente, a escola tem telhado de zinco, carteiras e livros novos, e somos duas professoras. Voltaram cinquenta e três crianças, algumas vindas do mato com as mães.',
              'As mães dizem que, com escola aberta, já não têm de escolher entre mandar os filhos para a Tanzânia ou vê-los crescer sem saber ler. Obrigada, em nome de Chai.',
            ],
          },
        },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 25 milhares',
        cost: 25,
        consequence: {
          delay: 1,
          effects: { mocambique: { apoio: 0.4 } },
          letter: {
            title: 'A escola de Chai reabriu com metade das carteiras',
            from: 'D. Amélia Mucavele',
            role: 'Professora primária em Cabo Delgado',
            portrait: 'amelia',
            paragraphs: [
              'Senhor Presidente, 25 milhares deram para pôr telhado em metade da escola e comprar vinte carteiras. As outras crianças continuam sentadas no chão.',
              'Já não chove dentro da sala. É pouco, e é nosso. Obrigada por se ter lembrado de Chai.',
            ],
          },
        },
      },
      {
        id: 'nao',
        label: 'Recusar — não há verba para escolas em zona de guerra',
        cost: 0,
        consequence: {
          delay: 1,
          effects: { mocambique: { apoio: -0.4 } },
          letter: {
            title: 'A escola de Chai continua sem telhado',
            from: 'D. Amélia Mucavele',
            role: 'Professora primária em Cabo Delgado',
            portrait: 'amelia',
            paragraphs: [
              'Senhor Presidente, sem as verbas, a escola continua sem telhado e as crianças continuam à sombra da mangueira. Algumas já não voltaram depois das férias.',
              'Continuo a ensinar as que vêm. E continuo a escrever-lhe, porque prometi que lhe diria o que se passa em Chai.',
            ],
          },
        },
      },
    ],
  },

  // ---------------------------------------------------------------- TURN 14 (1965 III)
  {
    id: 'req_nogueira_udi',
    turn: 14,
    kind: 'politica',
    from: 'Alberto Franco Nogueira',
    role: 'Ministro dos Negócios Estrangeiros',
    title: 'A resposta à UDI da Rodésia',
    summary: 'Decidir se Portugal adere às sanções contra Salisbury ou mantém aberto o corredor de Moçambique.',
    portrait: 'nogueira',
    letter: [
      'Senhor Presidente, com a independência unilateral da Rodésia, Londres pede-nos que adiramos às sanções e à Beira patrol. O corredor da Beira e a fronteira de Moçambique ficam em jogo.',
      'A delegação em Nova Iorque espera instruções antes da Resolução 218. Ou acompanhamos Londres, ou recusamos e ficamos mais perto de Salisbury e de Pretória.',
    ],
    options: [
      {
        id: 'recusar',
        label: 'Recusar as sanções contra a Rodésia e manter aberto o corredor de Moçambique',
        cost: 0,
        effects: { flags: { recusaSancoesRodesia: true }, meters: { autoridade: 0.5, ordem: 0.3, economia: 0.2, internacional: -1 } },
      },
      {
        id: 'sancoes',
        label: 'Aderir às sanções e à Beira patrol, ao lado de Londres',
        cost: 0,
        effects: { flags: { sancoesRodesia: true }, meters: { internacional: 1.2, autoridade: -0.5, economia: -0.5, exercito: -0.2 } },
      },
      {
        id: 'mediar',
        label: 'Oferecer mediação discreta entre Londres e Salisbury, sem sanções nem ruptura',
        cost: 0,
        effects: { flags: { mediacaoRodesia: true }, meters: { internacional: 0.4, autoridade: -0.2 } },
      },
    ],
  },
  {
    id: 'req_mendes_natal_1965',
    turn: 14,
    kind: 'verba',
    from: 'Capitão Álvaro Mendes',
    role: 'Oficial do Exército em Angola',
    portrait: 'mendes',
    title: 'O Natal dos oficiais no Leste',
    summary: '70 milhares de contos para rotações e licenças de Natal dos oficiais no Leste de Angola.',
    letter: [
      'Senhor Presidente, no Leste, os oficiais que não foram de licença em 1965 pedem para passar o Natal em casa. Peço 70 milhares de contos para rotações, passagens e rações para os que ficam.',
      'Não é muito: é um Natal. Mas, para quem está no mato há dois anos, um Natal em casa vale por uma promoção.',
    ],
    options: [
      {
        id: 'sim',
        label: 'Conceder os 70 milhares de contos',
        cost: 70,
        effects: { meters: { exercito: 0.5, opiniao: 0.4 }, angola: { controlo: 0.2 } },
      },
      {
        id: 'parcial',
        label: 'Conceder em parte — 40 milhares',
        cost: 40,
        effects: { meters: { exercito: 0.2 } },
      },
      {
        id: 'nao',
        label: 'Recusar — a guerra não para no Natal',
        cost: 0,
        effects: { meters: { exercito: -0.4, opiniao: -0.3 } },
      },
    ],
  },
  // ---------------------------------------------------------------- TURN 15 (1966 I)
  {
    id: 'req_mendes_unita',
    turn: 15,
    kind: 'verba',
    from: 'Capitão Álvaro Mendes',
    role: 'Oficial do Exército em Angola',
    portrait: 'mendes',
    title: 'O Leste e a UNITA',
    summary: '90 milhares de contos para estradas, guias e guarnições no Leste de Angola, antes que a UNITA se enraíze.',
    letter: [
      'Senhor Presidente, no Leste corre o nome de Savimbi e da UNITA. Ainda é um grupo pequeno, mas conhece o mato e fala a língua das povoações. Peço 90 milhares de contos para estradas, guias e guarnições no Moxico.',
      'Quem chega primeiro com estrada e administração não precisa de conquistar a povoação depois.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 90 milhares de contos', cost: 90, consequence: { delay: 1, effects: { angola: { controlo: 0.8, apoio: 0.5 }, meters: { exercito: 0.3 } }, letter: { title: 'O Leste tem estradas e guias', from: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', paragraphs: ['Senhor Presidente, as estradas chegaram a três povoações do Moxico e os guias da terra alistaram-se. A UNITA já não entra sem ser vista.', 'Ainda há mato para todos. Mas o Estado chegou primeiro a algumas sanzalas.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 45 milhares', cost: 45, consequence: { delay: 1, effects: { angola: { controlo: 0.3, apoio: 0.2 } }, letter: { title: 'Metade das estradas do Leste', from: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', paragraphs: ['Senhor Presidente, 45 milhares deram para uma picada e dois guias. A outra metade do Leste continua à espera.', 'A UNITA também sabe contar os escudos que chegam.'] } } },
      { id: 'nao', label: 'Recusar — a UNITA é uma cisão entre inimigos', cost: 0, consequence: { delay: 1, effects: { angola: { controlo: -0.6, apoio: -0.4 } }, letter: { title: 'A UNITA instalou-se nas povoações', from: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', paragraphs: ['Senhor Presidente, sem estradas nem guias, a UNITA instalou-se em três povoações do Moxico e abriu escola própria.', 'Os homens perguntam-me por que razão não vamos lá. Respondo que ordens são ordens; eles encolhem os ombros.'] } } },
    ],
  },
  {
    id: 'req_mbala_bolsas',
    turn: 15,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Bolsas para os alunos do curso de professores',
    summary: '55 milhares de contos para bolsas de estudo e transportes dos alunos do curso de Malanje.',
    letter: [
      'Senhor Presidente, os alunos do curso de professores vêm de sanzalas a dez e vinte quilómetros e muitos deixam de vir por não terem com que comer nem onde dormir. Peço 55 milhares de contos para bolsas e transportes.',
      'Um bom professor numa sanzala vale mais do que um batalhão — e custa menos.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 55 milhares de contos', cost: 55, effects: { flags: { req_bolsas_1966: true } }, consequence: { delay: 1, effects: { angola: { apoio: 0.7 }, meters: { economia: 0.2 } }, letter: { title: 'Os alunos já não faltam às aulas', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, com as bolsas e o transporte, os trinta e dois alunos vieram todos. Há quem traga o almoço embrulhado em folha de bananeira.', 'Para o ano serão professores nas suas próprias terras.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 25 milhares', cost: 25, consequence: { delay: 1, effects: { angola: { apoio: 0.3 } }, letter: { title: 'Metade das bolsas', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, 25 milhares deram para bolsas a metade dos alunos. Os outros continuam a fazer a estrada a pé, quando podem.', 'É pouco, e é nosso. Obrigado.'] } } },
      { id: 'nao', label: 'Recusar — cada um que estude como puder', cost: 0, consequence: { delay: 1, effects: { angola: { apoio: -0.3 } }, letter: { title: 'Os alunos faltam às aulas', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, sem bolsas nem transporte, metade dos alunos faltou. Dois desistiram para trabalhar nas machambas.', 'Continuo a ensinar os que vêm. E continuo a escrever-lhe.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 16 (1966 II)
  {
    id: 'req_schulz_tropas',
    turn: 16,
    kind: 'verba',
    from: 'Brigadeiro Arnaldo Schulz',
    role: 'Governador-Geral e Comandante-Chefe da Guiné',
    portrait: 'schulz',
    title: 'Tropas locais e milícias de tabanca na Guiné',
    summary: '130 milhares de contos para armar e pagar milícias de tabanca e soldados locais na Guiné.',
    letter: [
      'Senhor Presidente, as guarnições são poucas para tantas tabancas. Peço 130 milhares de contos para armar e pagar milícias de tabanca e recrutar soldados locais que conheçam as bolanhas.',
      'Quem defende a sua própria terra não precisa de esperar por Lisboa.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 130 milhares de contos', cost: 130, consequence: { delay: 1, effects: { guine: { controlo: 1.6, apoio: 0.8, guerrilha: -0.4 }, meters: { exercito: 0.3 } }, letter: { title: 'As milícias de tabanca estão de pé', from: 'Brigadeiro Arnaldo Schulz', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'schulz', paragraphs: ['Senhor Presidente, as milícias de tabanca receberam espingardas e soldo. Conhecem os trilhos e avisam a guarnição antes de o PAIGC chegar.', 'Em duas tabancas, os guerrilheiros foram recebidos à pedrada. Isso não se compra em Lisboa; paga-se em confiança.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 60 milhares', cost: 60, consequence: { delay: 1, effects: { guine: { controlo: 0.7, apoio: 0.3 } }, letter: { title: 'Milícias em metade das tabancas', from: 'Brigadeiro Arnaldo Schulz', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'schulz', paragraphs: ['Senhor Presidente, 60 milhares armaram metade das tabancas previstas. As outras continuam entregues a si próprias.', 'Fizemos o que deu. A quadrícula continua a faltar-lhe gente.'] } } },
      { id: 'nao', label: 'Recusar — não se armam civis na Guiné', cost: 0, consequence: { delay: 1, effects: { guine: { controlo: -1, apoio: -0.6 }, meters: { exercito: -0.3 } }, letter: { title: 'As tabancas continuam sem defesa', from: 'Brigadeiro Arnaldo Schulz', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'schulz', paragraphs: ['Senhor Presidente, sem milícias nem soldados locais, as tabancas continuam sem defesa. Duas passaram a pagar ao PAIGC para não serem atacadas.', 'Cumpri a sua ordem. Registo o que custa.'] } } },
    ],
  },
  {
    id: 'req_aida_desertores',
    turn: 16,
    kind: 'politica',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'Os rapazes que não se apresentam',
    summary: 'Decidir se os faltosos à tropa e emigrantes clandestinos são amnistiados ou perseguidos.',
    letter: [
      'Senhor Presidente, na minha rua há três mães cujos filhos partiram para França para não irem à tropa. Uma tem o filho preso em Lisboa; as outras têm o filho vivo e longe. Peço-lhe que pense neles.',
      'Não lhe peço para acabar com a guerra: peço-lhe que não encha as cadeias de rapazes que só tinham medo.',
    ],
    options: [
      { id: 'amnistia', label: 'Amnistiar os faltosos que se apresentem e abrir a emigração legal', cost: 0, effects: { flags: { amnistiaDesertores: true }, meters: { opiniao: 0.8, autoridade: -0.4, exercito: -0.2 } } },
      { id: 'rigor', label: 'Manter a perseguição aos faltosos e refratários', cost: 0, effects: { flags: { rigorDesertores: true }, meters: { ordem: 0.4, autoridade: 0.3, opiniao: -0.5 } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 17 (1966 III)
  {
    id: 'req_nogueira_226',
    turn: 17,
    kind: 'politica',
    from: 'Alberto Franco Nogueira',
    role: 'Ministro dos Negócios Estrangeiros',
    portrait: 'nogueira',
    title: 'A resposta à Resolução 226',
    summary: 'Decidir como Portugal responde à Resolução 226 do Conselho de Segurança.',
    letter: [
      'Senhor Presidente, a Resolução 226 está aprovada e a delegação em Nova Iorque aguarda instruções. Podemos recusar a competência da ONU, fazer um gesto mínimo ou continuar a diplomacia bilateral.',
      'Os aliados aconselham contenção; a ala dura pede firmeza. A palavra é sua.',
    ],
    options: [
      { id: 'rejeitar', label: 'Recusar a Resolução 226 e a competência da ONU', cost: 0, effects: { flags: { recusa226: true }, meters: { autoridade: 0.4, ordem: 0.2, internacional: -0.5 } } },
      { id: 'gesto', label: 'Fazer um gesto mínimo e responder por escrito ao Secretário-Geral', cost: 0, effects: { flags: { gesto226: true }, meters: { internacional: 0.6, autoridade: -0.2 } } },
      { id: 'aliados', label: 'Continuar a diplomacia bilateral com Londres, Washington e Paris', cost: 0, effects: { meters: { internacional: 0.3, autoridade: 0.1 } } },
    ],
  },
  {
    id: 'req_rebocho_1966',
    turn: 17,
    kind: 'verba',
    from: 'Camilo Rebocho Vaz',
    role: 'Governador-Geral de Angola',
    portrait: 'rebocho',
    title: 'Os primeiros dias em Luanda',
    summary: '120 milhares de contos para estradas, escolas e administração nas zonas do Leste e do Moxico.',
    letter: [
      'Senhor Presidente, tomei posse em Luanda e percorri o Leste. Há povoações sem administrador, sem escola e sem estrada; a UNITA chega primeiro com promessas. Peço 120 milhares de contos para estradas, escolas e chefes administrativos.',
      'Angola não se governa de Luanda. Governa-se onde está o povo — e o povo do Leste está longe de tudo.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 120 milhares de contos', cost: 120, consequence: { delay: 1, effects: { angola: { controlo: 1.2, apoio: 0.8 }, meters: { economia: 0.2 } }, letter: { title: 'O Leste ganhou administradores e escolas', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, o Leste tem agora administradores, professores e duas estradas novas. A UNITA começa a queixar-se de que as povoações já não lhe abrem as portas.', 'Ainda há muito por fazer. Mas o Estado já lá está.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 60 milhares', cost: 60, consequence: { delay: 1, effects: { angola: { controlo: 0.5, apoio: 0.3 } }, letter: { title: 'Metade do plano para o Leste', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, 60 milhares deram para abrir uma estrada e nomear quatro administradores. As escolas ficaram para o ano.', 'Fizemos o que os escudos deram.'] } } },
      { id: 'nao', label: 'Recusar — Luanda basta para governar Angola', cost: 0, consequence: { delay: 1, effects: { angola: { controlo: -0.7, apoio: -0.4 } }, letter: { title: 'O Leste continua por governar', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, sem verbas, o Leste continua por governar. A UNITA abriu escola em duas povoações onde o Estado não chegou.', 'Cumpri a sua ordem. Registo apenas que o vazio também governa.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 18 (1967 I)
  {
    id: 'req_rebocho_leste',
    turn: 18,
    kind: 'verba',
    from: 'Camilo Rebocho Vaz',
    role: 'Governador-Geral de Angola',
    portrait: 'rebocho',
    title: 'Estradas e aldeamentos no Leste de Angola',
    summary: '145 milhares de contos para estradas, poços e aldeamentos no Leste e no Moxico.',
    letter: [
      'Senhor Presidente, o Leste é uma província do tamanho de França com três estradas de areia. Peço 145 milhares de contos para estradas, poços e aldeamentos que liguem as povoações às guarnições e ao mercado.',
      'A guerrilha vive da distância. Encurte-se a distância e a guerrilha fica sem casa.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 145 milhares de contos', cost: 145, consequence: { delay: 1, effects: { angola: { controlo: 1, apoio: 1 } }, letter: { title: 'O Leste está mais perto', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, as estradas e os poços mudaram o Leste. As povoações vendem milho às guarnições e mandam os filhos à escola.', 'A UNITA continua no mato, mas já não é a única a prometer futuro.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 70 milhares', cost: 70, consequence: { delay: 1, effects: { angola: { controlo: 0.4, apoio: 0.4 } }, letter: { title: 'Metade das estradas do Leste', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, 70 milhares deram para abrir uma estrada e três poços. Metade das povoações continua longe de tudo.', 'É um começo.'] } } },
      { id: 'nao', label: 'Recusar — não há verbas para o Leste', cost: 0, consequence: { delay: 1, effects: { angola: { controlo: -0.6, apoio: -0.5 } }, letter: { title: 'O Leste continua longe', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, sem verbas, o Leste continua longe de tudo. A UNITA agradece a distância.', 'Cumpri a sua ordem.'] } } },
    ],
  },
  {
    id: 'req_padre_1967',
    turn: 18,
    kind: 'verba',
    from: 'Padre Manuel Torres',
    role: 'Missionário no Norte de Angola',
    portrait: 'padre',
    title: 'Escolas e dispensários no Norte',
    summary: '75 milhares de contos para duas escolas e um dispensário em missões do Norte de Angola.',
    letter: [
      'Senhor Presidente, no Norte, as missões continuam a fazer o trabalho que o Estado não chega a fazer: escolas, dispensários, partos. Peço 75 milhares de contos para duas escolas e um dispensário.',
      'Ninguém aqui pergunta de que lado está quem chega doente.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 75 milhares de contos', cost: 75, consequence: { delay: 1, effects: { angola: { apoio: 0.9 }, meters: { internacional: 0.2 } }, letter: { title: 'O dispensário do Norte abriu', from: 'Padre Manuel Torres', role: 'Missionário no Norte de Angola', portrait: 'padre', paragraphs: ['Senhor Presidente, o dispensário abriu e as duas escolas têm telhado. No primeiro mês, o padre-médico atendeu cento e oitenta pessoas.', 'A guerra continua lá fora. Aqui dentro, há quinino e cadernos.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 40 milhares', cost: 40, consequence: { delay: 1, effects: { angola: { apoio: 0.4 } }, letter: { title: 'Uma escola e meio dispensário', from: 'Padre Manuel Torres', role: 'Missionário no Norte de Angola', portrait: 'padre', paragraphs: ['Senhor Presidente, 40 milhares deram para uma escola e medicamentos para metade do dispensário.', 'Fico grato pelo que veio.'] } } },
      { id: 'nao', label: 'Recusar — as missões que se governem', cost: 0, consequence: { delay: 1, effects: { angola: { apoio: -0.4 } }, letter: { title: 'As missões continuam sem verbas', from: 'Padre Manuel Torres', role: 'Missionário no Norte de Angola', portrait: 'padre', paragraphs: ['Senhor Presidente, sem verbas, as escolas do Norte continuam com telhado de palha e o dispensário sem medicamentos.', 'Continuo a escrever-lhe.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 19 (1967 II)
  {
    id: 'req_lobo_mocambique',
    turn: 19,
    kind: 'verba',
    from: 'Dr. Armando Lobo',
    role: 'Inspector da PIDE',
    portrait: 'lobo',
    title: 'Rede de informadores em Moçambique',
    summary: '85 milhares de contos para informadores e infiltrados da PIDE no Norte de Moçambique e na Tanzânia.',
    letter: [
      'Senhor Presidente, em Moçambique somos fortes nas cidades e cegos no mato. Peço 85 milhares de contos para informadores em Cabo Delgado, no Niassa e junto dos campos da FRELIMO na Tanzânia.',
      'Prender em Lisboa é fácil. O que interessa é saber quem entra pelo Rovuma antes de entrar.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 85 milhares de contos', cost: 85, consequence: { delay: 1, effects: { flags: { req_pide_1967: true }, mocambique: { controlo: 0.5 }, meters: { autoridade: 0.3, ordem: 0.3, internacional: -0.4, opiniao: -0.2 } }, letter: { title: 'A rede está montada no Norte', from: 'Dr. Armando Lobo', role: 'Inspector da PIDE', portrait: 'lobo', paragraphs: ['Senhor Presidente, a rede está montada em Cabo Delgado e no Niassa. Infiltrados nossos chegaram a campos da FRELIMO na Tanzânia.', 'Em Lisboa, a imprensa estrangeira fala de «redes de espionagem». Nós chamamos-lhe informação.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 40 milhares', cost: 40, consequence: { delay: 1, effects: { mocambique: { controlo: 0.2 }, meters: { autoridade: 0.1, internacional: -0.2 } }, letter: { title: 'Informadores em Cabo Delgado', from: 'Dr. Armando Lobo', role: 'Inspector da PIDE', portrait: 'lobo', paragraphs: ['Senhor Presidente, 40 milhares deram para informadores em Cabo Delgado. O Niassa e a Tanzânia continuam por cobrir.', 'Fazemos o que se pode.'] } } },
      { id: 'nao', label: 'Recusar — a PIDE já gasta demasiado', cost: 0, consequence: { delay: 1, effects: { meters: { internacional: 0.2 } }, letter: { title: 'A FRELIMO entra sem ser vista', from: 'Dr. Armando Lobo', role: 'Inspector da PIDE', portrait: 'lobo', paragraphs: ['Senhor Presidente, sem a rede, a FRELIMO entra pelo Rovuma e instala-se no planalto sem que a PIDE saiba.', 'Tomámos nota do que pudemos.'] } } },
    ],
  },
  {
    id: 'req_amelia_1967',
    turn: 19,
    kind: 'verba',
    from: 'D. Amélia Mucavele',
    role: 'Professora primária em Cabo Delgado',
    portrait: 'amelia',
    title: 'Uma segunda professora para Chai',
    summary: '45 milhares de contos para pagar a uma segunda professora e comprar material escolar em Chai.',
    letter: [
      'Senhor Presidente, a escola de Chai tem sessenta crianças e uma professora. Peço 45 milhares de contos para pagar a uma segunda professora e comprar cadernos e giz.',
      'A guerra levou-nos o telhado; a escola devolveu-nos as crianças. Ajude-me a não as perder outra vez.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 45 milhares de contos', cost: 45, consequence: { delay: 1, effects: { flags: { req_professora_chai: true }, mocambique: { apoio: 0.7 }, meters: { economia: 0.1 } }, letter: { title: 'A escola de Chai tem duas professoras', from: 'D. Amélia Mucavele', role: 'Professora primária em Cabo Delgado', portrait: 'amelia', paragraphs: ['Senhor Presidente, somos duas professoras e sessenta crianças com cadernos novos. As mães já não têm de escolher entre a escola e o mato.', 'Obrigada, em nome de Chai.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 25 milhares', cost: 25, consequence: { delay: 1, effects: { mocambique: { apoio: 0.3 } }, letter: { title: 'Cadernos para metade das crianças', from: 'D. Amélia Mucavele', role: 'Professora primária em Cabo Delgado', portrait: 'amelia', paragraphs: ['Senhor Presidente, 25 milhares deram para cadernos para metade das crianças. A segunda professora continua por pagar.', 'É pouco, e é nosso.'] } } },
      { id: 'nao', label: 'Recusar — não há verba para escolas em zona de guerra', cost: 0, consequence: { delay: 1, effects: { mocambique: { apoio: -0.3 } }, letter: { title: 'A escola de Chai continua sozinha', from: 'D. Amélia Mucavele', role: 'Professora primária em Cabo Delgado', portrait: 'amelia', paragraphs: ['Senhor Presidente, a escola continua com uma professora e sessenta crianças. Algumas já deixaram de vir.', 'Continuo a escrever-lhe.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 20 (1967 III)
  {
    id: 'req_almeida_tete',
    turn: 20,
    kind: 'verba',
    from: 'José Augusto da Costa Almeida',
    role: 'Governador-Geral de Moçambique',
    portrait: 'almeida',
    title: 'Tete, Cahora Bassa e a estrada para o Niassa',
    summary: '150 milhares de contos para o Sector F, estradas em Tete e protecção de Cahora Bassa.',
    letter: [
      'Senhor Presidente, com o Sector F, Tete precisa de estradas, guarnições e engenheiros antes que a FRELIMO desça do Niassa. Peço 150 milhares de contos para o Sector F e para a estrada de Tete.',
      'Tete é a porta do centro de Moçambique. Quem a fechar, fecha o País.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 150 milhares de contos', cost: 150, consequence: { delay: 1, effects: { mocambique: { controlo: 1.4, apoio: 0.5, guerrilha: -0.4 }, flags: { sectorF: true } }, letter: { title: 'O Sector F está operacional', from: 'José Augusto da Costa Almeida', role: 'Governador-Geral de Moçambique', portrait: 'almeida', paragraphs: ['Senhor Presidente, o Sector F tem estado-maior, engenheiros e guarnições nas estradas de Tete. A fronteira da Zâmbia está coberta.', 'A FRELIMO ainda não chegou ao Zambeze. Quando chegar, já lá estaremos.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 75 milhares', cost: 75, consequence: { delay: 1, effects: { mocambique: { controlo: 0.6, apoio: 0.2 } }, letter: { title: 'Meio Sector F', from: 'José Augusto da Costa Almeida', role: 'Governador-Geral de Moçambique', portrait: 'almeida', paragraphs: ['Senhor Presidente, 75 milhares deram para instalar o estado-maior do Sector F e abrir metade da estrada.', 'Tete está mais protegida; não inteiramente.'] } } },
      { id: 'nao', label: 'Recusar — Tete pode esperar', cost: 0, consequence: { delay: 1, effects: { mocambique: { controlo: -0.8 } }, letter: { title: 'Tete continua à espera', from: 'José Augusto da Costa Almeida', role: 'Governador-Geral de Moçambique', portrait: 'almeida', paragraphs: ['Senhor Presidente, sem verbas, o Sector F ficou no papel. Tete continua dependente de Nampula e a estrada por abrir.', 'Cumpri a sua ordem.'] } } },
    ],
  },
  {
    id: 'req_aida_cheias',
    turn: 20,
    kind: 'verba',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'As cheias de Novembro',
    summary: '90 milhares de contos para alojamento, roupas e medicamentos às vítimas das cheias de Lisboa.',
    letter: [
      'Senhor Presidente, vi as cheias de Lisboa pela janela e depois na rua, com as brigadas dos estudantes. Há famílias sem casa, sem roupa e sem os filhos. Peço 90 milhares de contos para alojamento, roupas e medicamentos.',
      'O meu Manuel está em Angola; outros filhos estão debaixo da lama. Ajude-os.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 90 milhares de contos', cost: 90, consequence: { delay: 1, effects: { meters: { opiniao: 1, autoridade: 0.2, economia: 0.1 } }, letter: { title: 'As famílias das cheias têm telhado', from: 'D. Aida Ramalho', role: 'Mãe de um universitário convocado', portrait: 'aida', paragraphs: ['Senhor Presidente, as verbas chegaram antes do Natal. Há alojamento, roupas e medicamentos para os desalojados.', 'Em Lisboa, as brigadas de estudantes e o Governo trabalharam lado a lado. Foi a primeira vez em anos que ouvi dizer bem dos dois na mesma frase.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 45 milhares', cost: 45, consequence: { delay: 1, effects: { meters: { opiniao: 0.4, autoridade: 0.1 } }, letter: { title: 'Metade das famílias recebeu ajuda', from: 'D. Aida Ramalho', role: 'Mãe de um universitário convocado', portrait: 'aida', paragraphs: ['Senhor Presidente, 45 milhares deram para alojar metade das famílias. As outras continuam em casa de parentes e em pavilhões.', 'Já é muito para quem recebeu; pouco para quem ficou à espera.'] } } },
      { id: 'nao', label: 'Recusar — as cheias não são prioridade do Governo', cost: 0, consequence: { delay: 1, effects: { meters: { opiniao: -0.7 } }, letter: { title: 'As vítimas das cheias ficaram sem ajuda', from: 'D. Aida Ramalho', role: 'Mãe de um universitário convocado', portrait: 'aida', paragraphs: ['Senhor Presidente, sem verbas, as famílias das cheias ficaram entregues a si próprias e às brigadas dos estudantes.', 'Escrevo-lhe para lhe dizer o que vi. Não é política: é Lisboa.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 21 (1968 I)
  {
    id: 'req_schulz_1968',
    turn: 21,
    kind: 'verba',
    from: 'Brigadeiro Arnaldo Schulz',
    role: 'Governador-Geral e Comandante-Chefe da Guiné',
    portrait: 'schulz',
    title: 'Os últimos meses de Schulz em Bissau',
    summary: '105 milhares de contos para escolas, estradas e guarnições na Guiné antes da rendição do comando.',
    letter: [
      'Senhor Presidente, o meu tempo em Bissau está a chegar ao fim. Antes de passar o comando, peço 105 milhares de contos para escolas, estradas e guarnições nas tabancas do sul.',
      'Deixo a Guiné em guerra, mas com escolas abertas. É pouco para o que se perdeu; é muito para quem lá fica.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 105 milhares de contos', cost: 105, consequence: { delay: 1, effects: { guine: { controlo: 1.4, apoio: 0.8 }, meters: { exercito: 0.2 } }, letter: { title: 'Schulz entrega a Guiné com escolas abertas', from: 'Brigadeiro Arnaldo Schulz', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'schulz', paragraphs: ['Senhor Presidente, as escolas e as estradas ficaram feitas. Entrego a Guiné ao meu sucessor com as tabancas mais perto do Estado do que quando cheguei.', 'Deixo-lhe uma guerra por acabar e um povo que ainda não escolheu lado nenhum. Boa sorte a ambos.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 55 milhares', cost: 55, consequence: { delay: 1, effects: { guine: { controlo: 0.6, apoio: 0.3 } }, letter: { title: 'Metade das obras de Schulz', from: 'Brigadeiro Arnaldo Schulz', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'schulz', paragraphs: ['Senhor Presidente, 55 milhares deram para duas escolas e uma estrada.', 'Entrego o que há.'] } } },
      { id: 'nao', label: 'Recusar — o sucessor decidirá', cost: 0, consequence: { delay: 1, effects: { guine: { controlo: -0.5, apoio: -0.3 } }, letter: { title: 'Schulz entrega a Guiné sem obras novas', from: 'Brigadeiro Arnaldo Schulz', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'schulz', paragraphs: ['Senhor Presidente, sem verbas, entrego a Guiné como a recebi: em guerra e à espera.', 'Cumpri.'] } } },
    ],
  },
  {
    id: 'req_mbala_1968',
    turn: 21,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Os primeiros professores do curso de Malanje',
    summary: '60 milhares de contos para colocar os primeiros diplomados do curso em escolas rurais.',
    letter: [
      'Senhor Presidente, os primeiros alunos do curso de professores vão formar-se este ano. Peço 60 milhares de contos para os colocar em escolas rurais de Malanje, com ordenado e material.',
      'Não lhe peço para celebrar o curso: peço-lhe para lhe dar trabalho.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 60 milhares de contos', cost: 60, effects: { flags: { req_professores_colocados: true } }, consequence: { delay: 1, effects: { angola: { apoio: 0.9 }, meters: { economia: 0.2 } }, letter: { title: 'Os novos professores partiram para as sanzalas', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, os dezoito diplomados seguiram para escolas rurais de Malanje e do interior. Cada um leva uma carta minha e um caderno de planos.', 'Pela primeira vez, há professores que são da terra e que lá querem ficar.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 30 milhares', cost: 30, consequence: { delay: 1, effects: { angola: { apoio: 0.4 } }, letter: { title: 'Metade dos professores colocados', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, 30 milhares deram para colocar metade dos diplomados.', 'Os outros esperam por escolas com telhado.'] } } },
      { id: 'nao', label: 'Recusar — não há lugares para os colocar', cost: 0, consequence: { delay: 1, effects: { angola: { apoio: -0.4 } }, letter: { title: 'Os novos professores ficaram em casa', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, sem lugares nem ordenados, os diplomados ficaram em casa ou foram para o Congo.', 'O curso fez o que podia.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 22 (1968 II)
  {
    id: 'req_spinola_guine',
    turn: 22,
    kind: 'verba',
    from: 'Brigadeiro António de Spínola',
    role: 'Governador-Geral e Comandante-Chefe da Guiné',
    portrait: 'spinola',
    title: 'Ganhar as populações da Guiné',
    summary: '135 milhares de contos para escolas, saúde, tropas locais e estradas na Guiné, com Spínola em Bissau.',
    letter: [
      'Senhor Presidente, cheguei a Bissau e vi a província com os meus olhos: há gente que ainda não escolheu lado nenhum. Peço 135 milhares de contos para escolas, postos de saúde, tropas locais e estradas.',
      'A Guiné decide-se nas tabancas, não em Lisboa. Dê-me os meios e eu dou-lhe a província.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 135 milhares de contos', cost: 135, effects: { flags: { spinolaApoiado: true } }, consequence: { delay: 1, effects: { guine: { controlo: 1.5, apoio: 1.4, guerrilha: -0.3 }, meters: { exercito: 0.3 } }, letter: { title: 'Spínola ganha tabancas', from: 'Brigadeiro António de Spínola', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'spinola', paragraphs: ['Senhor Presidente, as escolas e os postos de saúde abriram; as tropas locais cresceram e as estradas chegaram a novas tabancas.', 'O PAIGC continua forte, mas já não é a única bandeira no interior. Peço-lhe tempo — e coragem para o que vier depois.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 70 milhares', cost: 70, consequence: { delay: 1, effects: { guine: { controlo: 0.7, apoio: 0.5 } }, letter: { title: 'Spínola avança com metade dos meios', from: 'Brigadeiro António de Spínola', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'spinola', paragraphs: ['Senhor Presidente, 70 milhares deram para abrir escolas em metade das tabancas previstas.', 'Faço o que posso com o que me dá.'] } } },
      { id: 'nao', label: 'Recusar — a Guiné já tem meios suficientes', cost: 0, consequence: { delay: 1, effects: { guine: { controlo: -0.6, apoio: -0.5 } }, letter: { title: 'Spínola fica sem meios', from: 'Brigadeiro António de Spínola', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'spinola', paragraphs: ['Senhor Presidente, sem meios, o programa fica no papel. Continuo a fazer a guerra com o que há.', 'Registo a sua decisão.'] } } },
    ],
  },
  {
    id: 'req_rebocho_1968',
    turn: 22,
    kind: 'verba',
    from: 'Camilo Rebocho Vaz',
    role: 'Governador-Geral de Angola',
    portrait: 'rebocho',
    title: 'O Leste e a UNITA em 1968',
    summary: '130 milhares de contos para estradas, escolas e administração no Leste de Angola.',
    letter: [
      'Senhor Presidente, no Leste a UNITA já tem escola e promessa; nós temos estrada e administração em metade das povoações. Peço 130 milhares de contos para chegar à outra metade.',
      'O Leste decide-se na escola e na estrada, não no arame farpado.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 130 milhares de contos', cost: 130, consequence: { delay: 1, effects: { angola: { controlo: 1, apoio: 0.8 } }, letter: { title: 'O Leste tem administração em toda a parte', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, as estradas e as escolas chegaram ao Moxico. A UNITA queixa-se de que as povoações já não lhe obedecem.', 'Angola é nossa por enquanto — e o enquanto depende destas coisas.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 65 milhares', cost: 65, consequence: { delay: 1, effects: { angola: { controlo: 0.4, apoio: 0.3 } }, letter: { title: 'Metade do Leste coberta', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, 65 milhares deram para mais duas estradas e uma escola.', 'O resto espera.'] } } },
      { id: 'nao', label: 'Recusar — o Leste já tem o suficiente', cost: 0, consequence: { delay: 1, effects: { angola: { controlo: -0.5, apoio: -0.4 } }, letter: { title: 'O Leste continua pela metade', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, sem verbas, o Leste continua pela metade. A UNITA agradece.', 'Cumpri.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 23 (1968 III)
  {
    id: 'req_nogueira_1968',
    turn: 23,
    kind: 'politica',
    from: 'Alberto Franco Nogueira',
    role: 'Ministro dos Negócios Estrangeiros',
    portrait: 'nogueira',
    title: 'A resposta à ONU e aos movimentos',
    summary: 'Decidir a linha política para 1969: recusar a ONU, abrir uma porta política ou prometer consulta.',
    letter: [
      'Senhor Presidente, o ano fecha com três frentes e uma ONU cada vez mais hostil. Para 1969, o Ministério prepara três cenários: recusar a competência da ONU, abrir uma porta política a uma solução negociada, ou prometer uma consulta nacional sobre o Ultramar.',
      'A palavra é sua — e será a última palavra deste Governo antes do que vier.',
    ],
    options: [
      { id: 'recusar', label: 'Recusar a competência da ONU e manter a linha dura', cost: 0, effects: { flags: { linhaDura1968: true }, meters: { autoridade: 0.4, ordem: 0.3, internacional: -0.6 } } },
      { id: 'abertura', label: 'Abrir uma porta política a uma solução negociada', cost: 0, effects: { flags: { abertura1968: true }, meters: { internacional: 0.8, opiniao: 0.4, autoridade: -0.4 } } },
      { id: 'consulta', label: 'Prometer uma consulta nacional sobre o Ultramar', cost: 0, effects: { flags: { consulta1968: true }, meters: { internacional: 0.5, opiniao: 0.6, autoridade: -0.3, exercito: -0.2 } } },
    ],
  },
  {
    id: 'req_mbala_escola_1968',
    turn: 23,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Uma escola secundária em Malanje',
    summary: '70 milhares de contos para abrir o primeiro liceu de Malanje, com salas, livros e professores.',
    letter: [
      'Senhor Presidente, os alunos do curso de professores já ensinam nas sanzalas e pedem-me para continuarem os estudos. Em Malanje não há liceu. Peço 70 milhares de contos para abrir o primeiro.',
      'Um povo que aprende a ler não volta atrás. Ajude-nos a dar-lhe o segundo livro.',
    ],
    options: [
      { id: 'sim', label: 'Conceder os 70 milhares de contos', cost: 70, effects: { flags: { req_escolas_1968: true }, angola: { apoio: 0.8 }, meters: { economia: 0.2 } } },
      { id: 'parcial', label: 'Conceder em parte — 40 milhares', cost: 40, effects: { angola: { apoio: 0.4 } } },
      { id: 'nao', label: 'Recusar — não há verba para um liceu', cost: 0, effects: { angola: { apoio: -0.4 } } },
    ],
  },
  // ---------------------------------------------------------------- TURN 24 (1969)
  {
    id: 'req_mbala_1969',
    turn: 24,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Escolas para o novo tempo',
    summary: '55 milhares de contos para salas, livros e professores em Malanje, no primeiro ano do novo Governo.',
    letter: ['Senhor Presidente do Conselho, o novo Governo fala de movimento. Em Malanje, o movimento que falta é uma sala com telhado e livros para as crianças que acabaram o curso de professores.', 'Peço 55 milhares de contos. Não lhe peço discursos: peço carteiras.'],
    options: [
      { id: 'sim', label: 'Conceder os 55 milhares de contos', cost: 55, consequence: { delay: 1, effects: { angola: { apoio: 0.8 }, meters: { economia: 0.2 } }, letter: { title: 'As escolas de Malanje abriram', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, as salas abriram com carteiras e livros novos. Sessenta crianças aprenderam a ler este ano.', 'Obrigado por se ter lembrado de Malanje.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 25 milhares', cost: 25, consequence: { delay: 1, effects: { angola: { apoio: 0.3 } }, letter: { title: 'Metade das carteiras', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, 25 milhares deram para metade das carteiras. As outras crianças continuam no chão.', 'É pouco, e é nosso.'] } } },
      { id: 'nao', label: 'Recusar — não há verba para escolas', cost: 0, consequence: { delay: 1, effects: { angola: { apoio: -0.3 } }, letter: { title: 'As salas não abriram', from: 'Dr. Joaquim Mbala', role: 'Professor primário em Malanje', portrait: 'mbala', paragraphs: ['Senhor Presidente, as salas não abriram. Continuo a dar aulas com os livros usados.', 'Continuo a escrever-lhe.'] } } },
    ],
  },
  {
    id: 'req_mendes_1969',
    turn: 24,
    kind: 'verba',
    from: 'Capitão Álvaro Mendes',
    role: 'Oficial do Exército em Angola',
    portrait: 'mendes',
    title: 'Rotação e licenças em Angola',
    summary: '85 milhares de contos para licenças, rotações e descanso dos oficiais no Leste de Angola.',
    letter: ['Senhor Presidente do Conselho, os oficiais do Leste pedem licenças há dois anos. Peço 85 milhares de contos para rotações e descanso.', 'Um oficial descansado erra menos e obedece melhor.'],
    options: [
      { id: 'sim', label: 'Conceder os 85 milhares de contos', cost: 85, consequence: { delay: 1, effects: { angola: { controlo: 0.5 }, meters: { exercito: 0.5 } }, letter: { title: 'Os oficiais foram de licença', from: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', paragraphs: ['Senhor Presidente, a primeira leva seguiu para Lisboa. Os que ficaram parecem outros.', 'Obrigado por se lembrar dos homens.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 40 milhares', cost: 40, consequence: { delay: 1, effects: { meters: { exercito: 0.2 } }, letter: { title: 'Metade das licenças', from: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', paragraphs: ['Senhor Presidente, 40 milhares deram para metade das licenças.', 'Já é alguma coisa.'] } } },
      { id: 'nao', label: 'Recusar — a guerra não espera por licenças', cost: 0, consequence: { delay: 1, effects: { meters: { exercito: -0.5 } }, letter: { title: 'Ninguém saiu do mato', from: 'Capitão Álvaro Mendes', role: 'Oficial do Exército em Angola', portrait: 'mendes', paragraphs: ['Senhor Presidente, ninguém saiu do mato.', 'Continuamos a cumprir.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 25 (1970)
  {
    id: 'req_spinola_1970',
    turn: 25,
    kind: 'verba',
    from: 'Brigadeiro António de Spínola',
    role: 'Governador-Geral e Comandante-Chefe da Guiné',
    portrait: 'spinola',
    title: 'Escolas e tropas locais na Guiné',
    summary: '130 milhares de contos para escolas, saúde e tropas locais na Guiné, no ano de Mar Verde.',
    letter: ['Senhor Presidente do Conselho, depois de Mar Verde, a Guiné precisa de uma política, não só de golpes. Peço 130 milhares de contos para escolas, postos de saúde e tropas locais.', 'Cada tabanca com escola é uma tabanca que não abre a porta ao PAIGC.'],
    options: [
      { id: 'sim', label: 'Conceder os 130 milhares de contos', cost: 130, effects: { flags: { spinolaApoiado: true } }, consequence: { delay: 1, effects: { guine: { controlo: 1.2, apoio: 1.2 }, meters: { exercito: 0.2 } }, letter: { title: 'A Guiné tem escolas e tropas locais', from: 'Brigadeiro António de Spínola', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'spinola', paragraphs: ['Senhor Presidente, as escolas e os postos de saúde abriram em novas tabancas e as tropas locais cresceram.', 'O PAIGC continua forte, mas já não é a única bandeira no interior.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 65 milhares', cost: 65, consequence: { delay: 1, effects: { guine: { controlo: 0.5, apoio: 0.5 } }, letter: { title: 'Metade do programa da Guiné', from: 'Brigadeiro António de Spínola', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'spinola', paragraphs: ['Senhor Presidente, 65 milhares deram para metade das escolas e postos previstos.', 'Faço o que posso.'] } } },
      { id: 'nao', label: 'Recusar — a Guiné já consome demasiado', cost: 0, consequence: { delay: 1, effects: { guine: { controlo: -0.6, apoio: -0.4 } }, letter: { title: 'Spínola fica sem meios', from: 'Brigadeiro António de Spínola', role: 'Governador-Geral e Comandante-Chefe da Guiné', portrait: 'spinola', paragraphs: ['Senhor Presidente, sem meios, o programa fica no papel.', 'Registo a decisão.'] } } },
    ],
  },
  {
    id: 'req_rebocho_1970',
    turn: 25,
    kind: 'verba',
    from: 'Camilo Rebocho Vaz',
    role: 'Governador-Geral de Angola',
    portrait: 'rebocho',
    title: 'O Leste e a UNITA em 1970',
    summary: '120 milhares de contos para estradas, escolas e administração no Leste de Angola.',
    letter: ['Senhor Presidente do Conselho, no Leste a UNITA já abriu escolas e promete justiça; nós temos estradas em metade das povoações. Peço 120 milhares de contos para chegar à outra metade.', 'Quem tiver a escola e a estrada não precisa de ganhar a guerra no mato.'],
    options: [
      { id: 'sim', label: 'Conceder os 120 milhares de contos', cost: 120, consequence: { delay: 1, effects: { angola: { controlo: 1, apoio: 0.8 } }, letter: { title: 'O Leste está mais perto do Estado', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, as estradas e as escolas chegaram ao Moxico.', 'A UNITA queixa-se de que as povoações já não lhe obedecem.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 60 milhares', cost: 60, consequence: { delay: 1, effects: { angola: { controlo: 0.4, apoio: 0.3 } }, letter: { title: 'Metade do Leste coberta', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, 60 milhares deram para duas estradas e uma escola.', 'O resto espera.'] } } },
      { id: 'nao', label: 'Recusar — o Leste pode esperar', cost: 0, consequence: { delay: 1, effects: { angola: { controlo: -0.5, apoio: -0.4 } }, letter: { title: 'O Leste continua pela metade', from: 'Camilo Rebocho Vaz', role: 'Governador-Geral de Angola', portrait: 'rebocho', paragraphs: ['Senhor Presidente, sem verbas, o Leste continua pela metade.', 'Cumpri.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 26 (1971)
  {
    id: 'req_aida_1971',
    turn: 26,
    kind: 'politica',
    from: 'D. Aida Ramalho',
    role: 'Mãe de um universitário convocado',
    portrait: 'aida',
    title: 'Os jovens e a guerra',
    summary: 'Decidir se os objectores de consciência e os jovens em idade militar têm serviço cívico ou cadeia.',
    letter: ['Senhor Presidente do Conselho, o meu Manuel já voltou de Angola, mas as mães da minha rua têm filhos a caminho. Há rapazes que se recusam a pegar em armas por convicção. Peço-lhe que lhes dê serviço cívico, não cadeia.', 'Não lhe peço para acabar com a guerra: peço-lhe para não prender quem só não quer matar.'],
    options: [
      { id: 'servico_civico', label: 'Criar serviço cívico para os objectores de consciência', cost: 0, effects: { flags: { servicoCivico: true }, meters: { opiniao: 0.7, autoridade: -0.3, exercito: -0.2 } } },
      { id: 'rigor', label: 'Manter a prisão para quem se recusa a servir', cost: 0, effects: { flags: { rigorDesertores: true }, meters: { ordem: 0.4, autoridade: 0.2, opiniao: -0.4 } } },
    ],
  },
  {
    id: 'req_lobo_1971',
    turn: 26,
    kind: 'verba',
    from: 'Dr. Armando Lobo',
    role: 'Inspector da PIDE',
    portrait: 'lobo',
    title: 'Infiltrados nos sindicatos e nas universidades',
    summary: '60 milhares de contos para informadores da PIDE nos meios estudantis e sindicais.',
    letter: ['Senhor Presidente do Conselho, as universidades e os bancários voltaram a agitar-se. Peço 60 milhares de contos para informadores e escutas.', 'Mais vale saber hoje o que se prepara do que prender amanhã quem já saiu à rua.'],
    options: [
      { id: 'sim', label: 'Conceder os 60 milhares de contos', cost: 60, consequence: { delay: 1, effects: { flags: { req_pide_1971: true }, meters: { autoridade: 0.3, ordem: 0.3, internacional: -0.3, opiniao: -0.3 } }, letter: { title: 'A rede está na universidade e nos bancos', from: 'Dr. Armando Lobo', role: 'Inspector da PIDE', portrait: 'lobo', paragraphs: ['Senhor Presidente, a rede informou-nos de três reuniões antes de acabarem.', 'A imprensa estrangeira fala de policiamento das universidades.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 30 milhares', cost: 30, consequence: { delay: 1, effects: { meters: { autoridade: 0.1, internacional: -0.2 } }, letter: { title: 'Informadores em metade das faculdades', from: 'Dr. Armando Lobo', role: 'Inspector da PIDE', portrait: 'lobo', paragraphs: ['Senhor Presidente, 30 milhares deram para metade da rede.', 'Fazemos o que se pode.'] } } },
      { id: 'nao', label: 'Recusar — a PIDE já tem meios suficientes', cost: 0, consequence: { delay: 1, effects: { meters: { internacional: 0.2, opiniao: 0.2 } }, letter: { title: 'Os estudantes falam sem ser ouvidos', from: 'Dr. Armando Lobo', role: 'Inspector da PIDE', portrait: 'lobo', paragraphs: ['Senhor Presidente, sem verbas, a rede ficou como estava.', 'Tomámos nota.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 27 (1972)
  {
    id: 'req_senghor_1972',
    turn: 27,
    kind: 'politica',
    from: 'Dr. Nuno de Vasconcelos',
    role: 'Chefe de Gabinete',
    portrait: 'aide',
    title: 'A resposta a Senghor',
    summary: 'Decidir se Portugal aceita negociar com o PAIGC o plano de Senghor para a Guiné.',
    letter: ['Senhor Presidente do Conselho, o plano de Senghor está em cima da mesa: cessar-fogo, autonomia interna e independência numa comunidade luso-africana. Spínola aconselha a aceitar; os generais avisam contra a cedência.', 'Uma resposta hoje pode poupar anos de guerra — ou dividir o Governo e o Exército.'],
    options: [
      { id: 'negociar', label: 'Aceitar negociar com o PAIGC com base no plano de Senghor', cost: 0, effects: { flags: { negociacao1972: true }, meters: { internacional: 1, opiniao: 0.4, autoridade: -0.4, exercito: -0.3 } } },
      { id: 'recusar', label: 'Recusar: não se negoceia com movimentos armados', cost: 0, effects: { flags: { recusaSenghor: true }, meters: { autoridade: 0.4, exercito: 0.2, internacional: -0.6 } } },
      { id: 'congelar', label: 'Congelar a resposta e ganhar tempo', cost: 0, effects: { meters: { internacional: 0.2, autoridade: 0.1 } } },
    ],
  },
  {
    id: 'req_amelia_1972',
    turn: 27,
    kind: 'verba',
    from: 'D. Amélia Mucavele',
    role: 'Professora primária em Cabo Delgado',
    portrait: 'amelia',
    title: 'Escolas no planalto dos Macondes',
    summary: '55 milhares de contos para reabrir escolas e pagar professores no planalto dos Macondes.',
    letter: ['Senhor Presidente do Conselho, depois das grandes operações, as escolas do planalto ficaram sem telhado e sem professores. Peço 55 milhares de contos para as reabrir.', 'As crianças voltaram ao mato com as mães. A escola é a única coisa que as pode trazer de volta.'],
    options: [
      { id: 'sim', label: 'Conceder os 55 milhares de contos', cost: 55, consequence: { delay: 1, effects: { mocambique: { apoio: 0.8 }, meters: { economia: 0.1 } }, letter: { title: 'As escolas do planalto reabriram', from: 'D. Amélia Mucavele', role: 'Professora primária em Cabo Delgado', portrait: 'amelia', paragraphs: ['Senhor Presidente, três escolas reabriram com telhado e professores.', 'Algumas famílias voltaram do mato.'] } } },
      { id: 'parcial', label: 'Conceder em parte — 25 milhares', cost: 25, consequence: { delay: 1, effects: { mocambique: { apoio: 0.3 } }, letter: { title: 'Uma escola reabriu', from: 'D. Amélia Mucavele', role: 'Professora primária em Cabo Delgado', portrait: 'amelia', paragraphs: ['Senhor Presidente, 25 milhares deram para uma escola.', 'É pouco, e é nosso.'] } } },
      { id: 'nao', label: 'Recusar — não há verbas para o planalto', cost: 0, consequence: { delay: 1, effects: { mocambique: { apoio: -0.4 } }, letter: { title: 'As escolas continuam fechadas', from: 'D. Amélia Mucavele', role: 'Professora primária em Cabo Delgado', portrait: 'amelia', paragraphs: ['Senhor Presidente, as escolas continuam fechadas e as crianças no mato.', 'Continuo a escrever-lhe.'] } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 28 (1973)
  {
    id: 'req_mendes_1973',
    turn: 28,
    kind: 'politica',
    from: 'Capitão Álvaro Mendes',
    role: 'Oficial do Exército em Angola',
    portrait: 'mendes',
    title: 'Os capitães e o decreto 353/73',
    summary: 'Decidir se o Governo corrige a carreira dos capitães ou os reprime.',
    letter: ['Senhor Presidente do Conselho, o decreto 353/73 permite aos oficiais do Q.E.O. passarem para o quadro permanente e afecta a carreira dos capitães. Os meus camaradas estão furiosos — e não é de política: é de justiça.', 'Reveja o decreto. Se mandar prender os que se queixam, ninguém em Lisboa saberá em quem confiar quando a hora chegar.'],
    options: [
      { id: 'rever', label: 'Rever o decreto e negociar com os capitães', cost: 0, effects: { flags: { carreiraMilitar1973: true }, meters: { exercito: 0.6, autoridade: -0.3 } } },
      { id: 'reprimir', label: 'Reprimir o Movimento dos Capitães', cost: 0, effects: { flags: { reprimir1973: true }, meters: { autoridade: 0.4, exercito: -0.6, ordem: 0.2 } } },
    ],
  },
  {
    id: 'req_mbala_1973',
    turn: 28,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Livros e escolas para 1974',
    summary: '60 milhares de contos para livros, carteiras e professores em Malanje.',
    letter: ['Senhor Presidente do Conselho, para 1974 peço 60 milhares de contos para livros e professores. As escolas de Malanje têm listas de espera.', 'Se o novo tempo chegar, que encontre crianças que saibam ler.'],
    options: [
      { id: 'sim', label: 'Conceder os 60 milhares de contos', cost: 60, effects: { flags: { req_escolas_1968: true }, angola: { apoio: 0.6 }, meters: { economia: 0.1 } } },
      { id: 'parcial', label: 'Conceder em parte — 30 milhares', cost: 30, effects: { angola: { apoio: 0.3 } } },
      { id: 'nao', label: 'Recusar — não há verba para livros', cost: 0, effects: { angola: { apoio: -0.3 } } },
    ],
  },

  // ---------------------------------------------------------------- TURN 29 (1974)
  {
    id: 'req_mendes_1974',
    turn: 29,
    kind: 'verba',
    from: 'Capitão Álvaro Mendes',
    role: 'Oficial do Exército em Angola',
    portrait: 'mendes',
    title: 'O regresso dos soldados',
    summary: '70 milhares de contos para preparar rotações e o regresso dos soldados de África.',
    letter: ['Senhor Presidente do Conselho, se Abril chegou, os soldados querem voltar. Peço 70 milhares de contos para rotações, transportes e rações de viagem.', 'Deixe-nos voltar para casa. Já chega de esperar.'],
    options: [
      { id: 'sim', label: 'Conceder os 70 milhares de contos', cost: 70, effects: { meters: { exercito: 0.5, opiniao: 0.4 }, angola: { controlo: 0.2 } } },
      { id: 'parcial', label: 'Conceder em parte — 40 milhares', cost: 40, effects: { meters: { exercito: 0.2 } } },
      { id: 'nao', label: 'Recusar — a guerra ainda não acabou', cost: 0, effects: { meters: { exercito: -0.4, opiniao: -0.3 } } },
    ],
  },
  {
    id: 'req_mbala_1974',
    turn: 29,
    kind: 'verba',
    from: 'Dr. Joaquim Mbala',
    role: 'Professor primário em Malanje',
    portrait: 'mbala',
    title: 'Escolas para o novo tempo',
    summary: '60 milhares de contos para livros, carteiras e professores em Malanje para o novo ano.',
    letter: ['Senhor Presidente do Conselho, o novo tempo está à porta. Em Malanje, as escolas continuam sem carteiras e com listas de espera. Peço 60 milhares de contos.', 'O que se passar em Abril importa menos do que o que se ensinar depois.'],
    options: [
      { id: 'sim', label: 'Conceder os 60 milhares de contos', cost: 60, effects: { flags: { req_escolas_1968: true }, angola: { apoio: 0.6 }, meters: { opiniao: 0.2 } } },
      { id: 'parcial', label: 'Conceder em parte — 30 milhares', cost: 30, effects: { angola: { apoio: 0.3 } } },
      { id: 'nao', label: 'Recusar — o novo tempo decidirá', cost: 0, effects: { angola: { apoio: -0.3 } } },
    ],
  },
];

export const REQUESTS: RequestDef[] = [...ERA1961_REQUESTS, ...PREC_REQUESTS];


export function requestsForTurn(turn: number): RequestDef[] {
  return REQUESTS.filter((r) => r.turn === turn);
}

export function requestById(id: string): RequestDef | undefined {
  return REQUESTS.find((r) => r.id === id);
}
