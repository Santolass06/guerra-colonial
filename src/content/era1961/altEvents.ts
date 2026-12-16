import type { AltSceneDef } from '../../sim/sentiments';
import { ALT_SCENE_TURN } from '../../sim/sentiments';
import { reformScore } from './endings';

/**
 * Alternative events of the 1961–74 era. They are not on rails: each fires once, before the
 * turn's regular scenes, only when the historical sentiments, institutions and decisions
 * have moved the country into that possibility. All named speakers are fictional.
 */
export const ALT_SCENES: AltSceneDef[] = [
  {
    id: 'alt_causa_do_rei',
    turn: ALT_SCENE_TURN,
    fromTurn: 8,
    toTurn: 27,
    trigger: (s) => (s.sentiments.monarquicos ?? 0) >= 52 && s.meters.autoridade < 50,
    eyebrow: 'Acontecimento alternativo · Lisboa',
    dateLabel: 'Um salão na Lapa, ao cair da noite',
    title: 'A causa do Rei',
    blocks: [
      {
        kind: 'narrator',
        text: 'A crise de autoridade deu nova vida a uma causa antiga. Num palacete da Lapa, monárquicos de várias gerações — velhos integralistas, proprietários, um juiz conselheiro, um professor de Direito — reúnem-se longe dos jornais. Não são muitos, mas têm dinheiro, amizades na imprensa e ouvidos em alguns quartéis. Dizem que a República já não sabe governar-se a si própria e que só a Coroa pode devolver ao País um árbitro legítimo.',
      },
      {
        kind: 'narrator',
        text: 'Falam do pretendente da Casa de Bragança, do restabelecimento da monarquia por via pacífica e de uma palavra que o País não ouve desde 1910: restauração. Um antigo deputado da União Nacional e um oficial reformado trocam olhares; sabem que uma parte do Governo os tolera e outra os despreza.',
      },
      {
        kind: 'speech',
        speaker: 'Comendador Anselmo de Vilhena',
        role: 'Porta-voz da Causa do Rei',
        text: 'Senhor Presidente do Conselho, não vimos pedir cargos: vimos oferecer uma saída. A República que nos governa já não acredita em si própria. Um Rei devolve a legitimidade ao País sem um tiro. Dê-nos a palavra e a Causa do Rei põe-se ao serviço da ordem.',
      },
      {
        kind: 'narrator',
        text: 'O gabinete divide-se. Tolerar a Causa do Rei é dar-lhe praça e imprensa; prometer uma consulta nacional é abrir uma caixa que ninguém sabe fechar; mandar a PIDE encerrar o palacete é humilhar uma velha direita que ainda se julga útil.',
      },
    ],
    daysLater: 'Uma semana depois',
    choices: [
      {
        id: 'tolerar',
        label: 'Tolerar a Causa do Rei e deixá-la reunir em público.',
        effects: {
          meters: { opiniao: 1, autoridade: -0.5, ordem: -1 },
          sentiments: { monarquicos: 10, nacionalistas: -4, republicanos: 3 },
          flags: { altMonarquiaTolerada: true },
        },
        outcome:
          'A Causa do Rei realiza um congresso em Lisboa e no Porto, com ampla cobertura da imprensa. O País descobre que a Coroa voltou a ter voz. Os republicanos e os democratas mobilizam-se contra o que chamam «aventura restauracionista»; nas messes, uns sorriem, outros indignam-se. A questão monárquica fica posta em cima da mesa — e não é o Governo que a vai poder tirar de lá.',
      },
      {
        id: 'consultar',
        label: 'Prometer uma consulta nacional sobre a restauração da monarquia.',
        effects: {
          meters: { autoridade: 1, opiniao: -2, internacional: -0.5 },
          sentiments: { monarquicos: 8, republicanos: 6, nacionalistas: -3, catolicos: 2 },
          flags: { altMonarquiaConsulta: true },
        },
        outcome:
          'O Governo anuncia que estudará «a livre pronúncia da Nação sobre a forma do Estado». Os monárquicos celebram; a oposição republicana e socialista denuncia uma manobra para adiar as verdadeiras eleições; as chancelarias estrangeiras pedem explicações. A consulta nunca chega a ser marcada, mas enquanto a promessa existir, todos os combates políticos passam a ser como quem disputa o pleito de uma questão de regime.',
      },
      {
        id: 'reprimir',
        label: 'Mandar a PIDE encerrar a Causa do Rei e prender os organizadores.',
        effects: {
          meters: { autoridade: 1, opiniao: -1, ordem: 0.5 },
          sentiments: { monarquicos: -10, nacionalistas: 2, republicanos: 2 },
          flags: { altMonarquiaReprimida: true },
        },
        outcome:
          'A PIDE entra no palacete antes da meia-noite: detenções, papéis apreendidos, uma nota oficial que fala de «associação sediciosa». A Causa do Rei volta à clandestinidade e às salas de visitas; alguns oficiais que a tinham acarinhado sentem o golpe como uma afronta. O Governo mostrou que não treme diante de um Rei ausente — e ficou mais sozinho entre os que se dizem seus amigos.',
      },
    ],
  },
  {
    id: 'alt_greve_do_tejo',
    turn: ALT_SCENE_TURN,
    fromTurn: 9,
    toTurn: 28,
    trigger: (s) => (s.sentiments.socialistas ?? 0) >= 54 && (s.meters.opiniao < 48 || s.meters.economia < 48),
    eyebrow: 'Acontecimento alternativo · Lisboa',
    dateLabel: 'Antes do amanhecer, nos estaleiros e nos transportes',
    title: 'A greve que parou o Tejo',
    blocks: [
      {
        kind: 'narrator',
        text: 'Ao amanhecer, os cais de Lisboa estão mudos. De Alcântara a Xabregas, gruístas, estivadores e carris param; no Barreiro, a cintura industrial junta-se. Nenhum partido reclama a greve: falam as comissões clandestinas, os sindicatos proibidos, os estudantes que distribuem panfletos à porta das fábricas. Pedem aumentos, direito de greve e liberdade sindical.',
      },
      {
        kind: 'document',
        text: '«Trabalhadores de Lisboa: não pedimos esmola, pedimos o que criamos com as nossas mãos. O Tejo é nosso. Ninguém volta ao trabalho enquanto o Governo não responder.» — panfleto das comissões de greve',
      },
      {
        kind: 'narrator',
        text: 'Ao meio-dia, a cidade vive em suspenso. A PIDE garante que tudo é obra do PCP; o Ministro da Economia olha para a balança comercial e para os armazéns parados; o Exército espera ordens. A greve não tem uma cara só — e é isso que a torna difícil de prender.',
      },
      {
        kind: 'narrator',
        text: 'No gabinete, os telefones não param. Os governadores civis pedem instruções, as emissoras estrangeiras procuram notícias, e cada hora que passa sem resposta é lida nas fábricas como um sinal de fraqueza. O Governo tem de escolher: pode mandar o Exército, pode receber os trabalhadores, ou pode esperar que o cansaço faça o trabalho que a política não faz.',
      },
    ],
    daysLater: 'Duas semanas depois',
    choices: [
      {
        id: 'reprimir',
        label: 'Ocupar os estaleiros com o Exército e prender os piquetes.',
        effects: {
          meters: { ordem: 2, autoridade: 1, opiniao: -3, economia: -1 },
          sentiments: { socialistas: 8, republicanos: 2, catolicos: 2 },
          flags: { altGreveReprimida: true },
        },
        outcome:
          'Os soldados ocupam os cais, os piquetes são dispersos e duzentos homens ficam detidos. Em poucos dias os estaleiros voltam ao trabalho sob vigilância. A greve acabou; as redes clandestinas aprenderam o que já suspeitavam — que o Governo responde com tropas — e os panfletos passam a circular de mão em mão nas fábricas. A cidade não esquece o silêncio dos cais.',
      },
      {
        id: 'negociar',
        label: 'Receber os piquetes e negociar aumentos e direito de greve.',
        effects: {
          meters: { economia: -2, autoridade: -1, opiniao: 3, internacional: 0.5 },
          sentiments: { socialistas: -6, republicanos: 4, catolicos: 2, africanistas: -2 },
          flags: { altGreveNegociada: true },
        },
        outcome:
          'O Governo recebe uma comissão de trabalhadores sem bandeiras de partido e assina um acordo: aumentos, direito de reunião e o fim das represálias. É a primeira vez que uma greve ilegal termina num papel assinado. A imprensa fala de «tempos novos»; os patrões e os oficiais mais duros falam de capitulação. O País percebeu que a rua também sabe ganhar.',
      },
      {
        id: 'esperar',
        label: 'Deixar a greve correr e negociar com o tempo.',
        effects: {
          meters: { economia: -3, opiniao: -1, ordem: -1 },
          sentiments: { socialistas: 4, republicanos: 1 },
          flags: { altGrevePassada: true },
        },
        outcome:
          'A greve dura onze dias. Os trabalhadores arrancam ganhos parciais, mas o cansaço e a falta de dinheiro acabam por quebrá-la. A economia paga a factura; o Governo evita o sangue e fica com a imagem de quem não sabe decidir. Nas fábricas, ninguém esquece que houve onze dias em que Lisboa parou.',
      },
    ],
  },
  {
    id: 'alt_igreja_na_rua',
    turn: ALT_SCENE_TURN,
    fromTurn: 12,
    toTurn: 28,
    trigger: (s) =>
      (s.sentiments.catolicos ?? 0) >= 58 &&
      (s.flags.vigiarIgreja === true ||
        s.flags.repressaoEstudantil === true ||
        s.flags.censuraCheias === true ||
        s.flags.rigorDesertores === true),
    eyebrow: 'Acontecimento alternativo · Porto',
    dateLabel: 'Procissão da Paz, depois da missa na Sé',
    title: 'A Igreja na rua',
    blocks: [
      {
        kind: 'narrator',
        text: 'Depois da missa na Sé do Porto, milhares de pessoas saem para a rua. Não levam bandeiras de partidos nem retratos de políticos: mães de soldados, jovens de paróquias, operários e alguns padres de camisa preta caminham em silêncio com lenços brancos. Um documento é lido do púlpito e distribuído: pede «a paz possível, o fim da censura e o respeito pela consciência dos cristãos».',
      },
      {
        kind: 'narrator',
        text: 'Em Lisboa, outros párocos assinam-no. A PIDE toma nota; a hierarquia divide-se entre quem quer preservar a aliança com o Estado e quem já não suporta ver a Igreja calada. Em Roma, a nunciatura observa. O regime descobre que o seu aliado mais antigo acaba de aprender a andar na rua sem pedir licença.',
      },
      {
        kind: 'narrator',
        text: 'À porta do gabinete, o Ministro do Interior pergunta se aquilo é uma procissão ou uma manifestação. Ninguém sabe responder. O que se sabe é que a polícia não pode prender milhares de pessoas com lenços brancos sem que o mundo inteiro veja — e que o Governo já não pode contar com a Igreja como contava.',
      },
      {
        kind: 'speech',
        speaker: 'Padre Albino Moreira da Costa',
        role: 'Pároco no Porto',
        text: 'Não viemos fazer política. Viemos dizer que Cristo não manda matar em nome da Pátria. Se isso é subversão, então o Evangelho é subversivo.',
      },
    ],
    daysLater: 'Uma semana depois',
    choices: [
      {
        id: 'dialogar',
        label: 'Receber uma comissão de católicos e prometer rever a censura à imprensa católica.',
        effects: {
          meters: { opiniao: 2, autoridade: -0.5, internacional: 0.5 },
          sentiments: { catolicos: 6, nacionalistas: -3, republicanos: 3 },
          flags: { altIgrejaDialogo: true },
        },
        outcome:
          'O Governo recebe padres e leigos e promete acabar com a censura prévia aos jornais católicos. A hierarquia modera os ânimos; o documento da procissão passa a ser citado em todos os púlpitos como uma voz reconhecida. Os nacionalistas acusam o Governo de fraqueza; os jovens católicos descobrem que também eles são uma força cívica.',
      },
      {
        id: 'proibir',
        label: 'Proibir a procissão e escoltar as igrejas com a polícia.',
        effects: {
          meters: { autoridade: 1, ordem: 1, opiniao: -2 },
          sentiments: { catolicos: 8, republicanos: 2, socialistas: 2 },
          flags: { altIgrejaProibida: true },
        },
        outcome:
          'A polícia cerca a Sé e impede a saída da procissão. Os padres leem o documento dentro da igreja; fotografias de agentes à porta das igrejas correm mundo. A hierarquia protesta por escrito, os católicos sentem a afronta e o conflito entre a Igreja e o Estado endurece. O Governo pode ter ganho a rua por um dia; perdeu púlpitos para muitos anos.',
      },
      {
        id: 'tolerar',
        label: 'Deixar a procissão passar em silêncio.',
        effects: {
          meters: { ordem: -0.5, opiniao: 1 },
          sentiments: { catolicos: 4, nacionalistas: -1 },
          flags: { altIgrejaTolerada: true },
        },
        outcome:
          'A procissão percorre as ruas do Porto sem que nenhum ministro comente. Os bispos agradecem a prudência do Governo; a PIDE arquiva nomes. A imagem de milhares de católicos na rua contra a guerra fica nos jornais estrangeiros — e na memória de quem lá esteve.',
      },
    ],
  },
  {
    id: 'alt_colonos_levantados',
    turn: ALT_SCENE_TURN,
    fromTurn: 9,
    toTurn: 28,
    trigger: (s) =>
      (s.sentiments.africanistas ?? 0) >= 58 &&
      (s.flags.autonomiaAceite === true ||
        s.flags.negociacao1972 === true ||
        s.flags.finalAcordo === true ||
        s.flags.consulta1968 === true ||
        s.flags.abertura1968 === true),
    eyebrow: 'Acontecimento alternativo · Luanda',
    dateLabel: 'Assembleia de colonos, no salão da Associação Comercial',
    title: 'Os colonos levantados',
    blocks: [
      {
        kind: 'narrator',
        text: 'Em Luanda e Nova Lisboa, as associações de colonos e os jornais da província convocam assembleias de emergência. Fala-se de traição: dizem que Lisboa se prepara para entregar as províncias aos «terroristas»; que foram os colonos que ergueram aquela terra com as mãos; que não aceitam autonomia nem negociações. Forma-se uma Junta de Colonos — comerciantes, fazendeiros, antigos funcionários — que anuncia uma marcha e desobediência civil até Lisboa «dar garantias».',
      },
      {
        kind: 'narrator',
        text: 'Na sala, alguns funcionários de farda e oficiais da guarnição olham em silêncio. O Governador telegrafa para Lisboa: há colonos a pedir «um governo da província» e outros a falar de uma marcha sobre a capital. O Exército observa, à espera de saber de que lado está a ordem.',
      },
      {
        kind: 'narrator',
        text: 'Em Lisboa, o telegrama passa de mão em mão. Sabe-se que a província não se governa contra os colonos, mas também que a palavra do Governo não pode ser desmentida em público. E no entanto, se os colonos ganharem, quem fica a governar Angola e Moçambique?',
      },
      {
        kind: 'speech',
        speaker: 'Manuel Bento de Sequeira',
        role: 'Presidente da Associação de Colonos de Nova Lisboa',
        text: 'Enquanto houver um colono de pé, Angola não se entrega. Não é Lisboa que decide se ficamos ou se partimos: é o sangue que aqui pusemos.',
      },
    ],
    daysLater: 'Dias depois',
    choices: [
      {
        id: 'firme',
        label: 'Reafirmar a autoridade do Governo e prender os cabecilhas.',
        effects: {
          meters: { autoridade: 1, opiniao: -1, ordem: 1, exercito: -0.5 },
          sentiments: { africanistas: -8, nacionalistas: 2, republicanos: 1 },
          flags: { altColonosFirme: true },
        },
        outcome:
          'A PIDE e o Exército detêm os dirigentes da Junta e cancelam a marcha. Os colonos voltam aos negócios a resmungar; a imprensa de Luanda é obrigada a publicar a nota oficial. Os oficiais que assistiram à assembleia não gostaram do que viram — nem do que fizeram. Mas a autoridade de Lisboa ficou inteira, por enquanto.',
      },
      {
        id: 'negociar',
        label: 'Negociar com os colonos: prometer-lhes representação e protecção dos seus bens.',
        effects: {
          reservas: -20,
          meters: { opiniao: 1, autoridade: -1, internacional: -0.5 },
          sentiments: { africanistas: -4, republicanos: -2, nacionalistas: 2, socialistas: 2 },
          flags: { altColonosNegociar: true },
        },
        outcome:
          'Um mediador enviado de Lisboa promete lugares nos conselhos provinciais e garantias para as propriedades. Os colonos cancelam a marcha, mas entregam uma «Carta de Luanda» com condições. Parece que o País se governa agora com licença dos que se dizem ameaçados; as reformas ficam em suspenso e, nos tribunais e nas lojas, todos tomam nota de quem manda na província.',
      },
      {
        id: 'ceder',
        label: 'Suspender a autonomia e declarar que o Ultramar continua português.',
        effects: {
          meters: { internacional: -1.5, opiniao: -1, autoridade: 0.5 },
          sentiments: { africanistas: 10, nacionalistas: 5, republicanos: -5, socialistas: 3 },
          flags: { altColonosCeder: true, autonomiaSuspensa: true },
        },
        outcome:
          'Lisboa recua. A autonomia fica suspensa «até melhores estudos» e o Governo reafirma que o Ultramar é Portugal. Os colonos aplaudem de pé; a imprensa estrangeira fala de um Governo que se dobra à pressão de colonos armados de jornais. A palavra dada em Lisboa fica em farrapos — e do outro lado da fronteira, os movimentos celebram a prova de que Lisboa só cede quando tem medo.',
      },
    ],
  },
  {
    id: 'alt_frente_democratica',
    turn: ALT_SCENE_TURN,
    fromTurn: 10,
    toTurn: 28,
    trigger: (s) =>
      (s.sentiments.republicanos ?? 0) >= 54 &&
      (s.sentiments.socialistas ?? 0) >= 42 &&
      s.meters.opiniao < 52 &&
      s.flags.linhaDura1968 !== true,
    eyebrow: 'Acontecimento alternativo · Lisboa',
    dateLabel: 'Salão da Associação Comercial, uma tarde de domingo',
    title: 'A Frente Democrática',
    blocks: [
      {
        kind: 'narrator',
        text: 'Num salão de Lisboa, representantes da oposição republicana, católicos progressistas, socialistas, monárquicos independentes e estudantes aprovam um documento comum: «Programa para a Democracia». Pedem eleições livres, liberdade de expressão e de associação, amnistia para os presos políticos, autonomia para as províncias e uma paz negociada. Chamam-lhe Frente Democrática.',
      },
      {
        kind: 'narrator',
        text: 'A PIDE toma nota à porta; a imprensa está dividida entre o silêncio e a insinuação; nas chancelarias estrangeiras, alguém escreve um relatório. Pela primeira vez em muitos anos, a oposição fala quase com uma só voz — e o Governo sabe que uma voz comum é mais difícil de dividir do que dez vozes separadas.',
      },
      {
        kind: 'narrator',
        text: 'Nos corredores do gabinete, uns falam de abrir negociações com a Frente para dividi-la; outros, de a deter antes que cresça. O Presidente da República pede informações; o Exército, calma. Uma coisa é certa: se a Frente Democrática sair daquela sala com um programa comum, a política portuguesa nunca mais será a mesma.',
      },
      {
        kind: 'speech',
        speaker: 'Dra. Leonor Vilar',
        role: 'Advogada, porta-voz da Frente Democrática',
        text: 'Não pedimos a queda do País: pedimos que o País possa escolher. Se este Governo acredita na nação que diz defender, deixe-a falar livremente.',
      },
    ],
    daysLater: 'Uma semana depois',
    choices: [
      {
        id: 'legalizar',
        label: 'Tolerar a Frente Democrática e abrir negociações com a oposição.',
        effects: {
          meters: { autoridade: -1.5, opiniao: 2, internacional: 1.5 },
          sentiments: { republicanos: 8, socialistas: 4, nacionalistas: -6, catolicos: 2 },
          flags: { altFrenteLegalizada: true },
        },
        outcome:
          'O salão enche-se; a Frente realiza comícios e o Governo abre «conversações» com uma comissão de notáveis. Algumas restrições à imprensa caem, os presos mais velhos são libertados. Os duros do Exército e da União Nacional falam de capitulação. Lá fora, Portugal começa a ser olhado de outra maneira — e dentro do País, a Frente torna-se a prova viva de que a sociedade civil também faz história.',
      },
      {
        id: 'dialogar',
        label: 'Receber uma delegação da Frente e prometer estudar o programa.',
        effects: {
          meters: { opiniao: 1, autoridade: -0.5 },
          sentiments: { republicanos: 3, socialistas: 1, nacionalistas: -2 },
          flags: { altFrenteDialogo: true },
        },
        outcome:
          'O Governo recebe a delegação, ouve o programa e promete «estudar com atenção». Não há detenções nem mudanças de fundo, mas a oposição sai do encontro com o que mais lhe faltava: respeitabilidade. O tempo ganho pelo Governo também é tempo ganho pela Frente, que instala comités e começa a parecer um governo alternativo à espera da sua hora.',
      },
      {
        id: 'reprimir',
        label: 'Deter os dirigentes e encerrar a Frente Democrática.',
        effects: {
          meters: { autoridade: 1, ordem: 1, opiniao: -2, internacional: -1 },
          sentiments: { republicanos: -6, socialistas: 7, catolicos: 2 },
          flags: { altFrenteReprimida: true },
        },
        outcome:
          'A PIDE detém os dirigentes e fecha o salão. A Frente passa à clandestinidade e o seu programa começa a circular em folhas copiadas à máquina; estudantes e operários respondem com greves parciais e protestos. A imprensa estrangeira fala de repressão. Os moderados perdem espaço e os mais radicais ganham — e o Governo fica com uma oposição que já não pode ouvir, mas também já não pode ignorar.',
      },
    ],
  },
  {
    id: 'alt_liga_da_nacao',
    turn: ALT_SCENE_TURN,
    fromTurn: 11,
    toTurn: 27,
    trigger: (s) =>
      (s.sentiments.nacionalistas ?? 0) >= 62 &&
      reformScore(s) >= 5 &&
      (s.flags.autonomiaAceite === true ||
        s.flags.abertura1968 === true ||
        s.flags.autonomiaReal1971 === true ||
        s.flags.consulta1968 === true ||
        s.flags.dialogoIgreja === true),
    eyebrow: 'Acontecimento alternativo · Coimbra',
    dateLabel: 'Marcha da Liga da Nação, do largo da Universidade ao centro',
    title: 'A Liga da Nação',
    blocks: [
      {
        kind: 'narrator',
        text: 'Um movimento novo aparece em Coimbra e alastra a Lisboa: a Liga da Nação, dirigida por antigos integralistas, nacionalistas jovens e oficiais descontentes, promete «defender o Ultramar e a alma de Portugal» contra os «entreguistas» que, dizem, governam em Lisboa. As camisas verdes e as marchas lembram tempos antigos. Pedem a demissão dos reformadores, o fim de qualquer negociação e um «Estado Novo renovado».',
      },
      {
        kind: 'narrator',
        text: 'Alguns membros da União Nacional financiam-lhes os cartazes; oficiais de farda assistem de longe às paradas. Ainda não são ilegais. A sua presença na rua pressiona o Governo e enche de silêncio o direito moderado, que não sabe se os combate ou se os utiliza.',
      },
      {
        kind: 'narrator',
        text: 'A Liga cresce ao ritmo das reformas que o Governo anuncia — e cada reforma que recua é uma vitória que ela anuncia como sua. Deixá-la marchar é reconhecer que a rua também pertence aos inimigos da abertura; proibi-la é arriscar-se a ter contra si uma parte da própria base. O Governo terá de escolher o que fazer com esta direita que já não pede licença.',
      },
      {
        kind: 'speech',
        speaker: 'Dr. Henrique de Almeida Pimentel',
        role: 'Líder da Liga da Nação',
        text: 'Deram-nos um País de joelhos e chamam-lhe progresso. Nós dizemos: nem um palmo de terra, nem uma migalha de soberania. Portugal inteiro, ou nada.',
      },
    ],
    daysLater: 'Duas semanas depois',
    choices: [
      {
        id: 'proibir',
        label: 'Dissolver a Liga da Nação e prender os organizadores.',
        effects: {
          meters: { autoridade: 1, ordem: 1, opiniao: -1 },
          sentiments: { nacionalistas: -8, monarquicos: -2, republicanos: 2 },
          flags: { altLigaProibida: true },
        },
        outcome:
          'A polícia fecha a sede e detém os principais dirigentes. Há protestos em Coimbra e alguns oficiais queixam-se em surdina. O Governo reafirma a sua autoridade — e manda um sinal claro às franjas nacionalistas de que a rua não é delas. As redes da Liga, porém, não desaparecem: apenas mudam de casa e de nome.',
      },
      {
        id: 'tolerar',
        label: 'Tolerar a Liga da Nação e deixá-la marchar.',
        effects: {
          meters: { autoridade: -1, ordem: -1, opiniao: -1 },
          sentiments: { nacionalistas: 7, monarquicos: 3, republicanos: -2, socialistas: 2 },
          flags: { altLigaTolerada: true },
        },
        outcome:
          'A Liga desce a Baixa de Lisboa em passo de parada, entre gritos de «Portugal inteiro». O Governo assiste sem intervir. Nas universidades e nos bairros operários há confrontos entre jovens da Liga e estudantes de esquerda; a imprensa estrangeira fala de um regime que já não controla os seus próprios extremistas. Cada dia que passa, o Governo parece mais pequeno do que a rua.',
      },
      {
        id: 'canalizar',
        label: 'Canalizar a Liga para a União Nacional e prometer firmeza no Ultramar.',
        effects: {
          meters: { autoridade: 0.5, opiniao: -0.5 },
          sentiments: { nacionalistas: 4, monarquicos: 2, africanistas: 3, republicanos: -2 },
          flags: { altLigaCanalizada: true },
        },
        outcome:
          'O Governo integra os dirigentes da Liga na juventude da União Nacional e recebe-os no Ministério. Em troca, reafirma a soberania sobre o Ultramar e promete «mão firme» contra a subversão. A ala reformista sente os travões; os colonos, um alívio; os nacionalistas, que o Estado lhes reconheceu o mérito. A Liga deixa de marchar contra o Governo: passa a marchar ao lado dele.',
      },
    ],
  },
];
