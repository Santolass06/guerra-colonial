import type { SceneDef } from '../../sim/types';

export const SCENES: SceneDef[] = [
  {
    id: 'p_santa_maria',
    turn: -1,
    eyebrow: 'Palácio de São Bento · Gabinete do Presidente do Conselho',
    dateLabel: '24 de Janeiro de 1961',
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
        text: 'O navio desapareceu no Atlântico. A imprensa de meio mundo vive do caso. Fala-se de um rumo para África, de um desembarque em Angola, de uma revolta contra o Governo. Os americanos puseram aviões à procura. O telefone volta a tocar: é o Ministro da Defesa, general Botelho Moniz, a pedir instruções — e o Presidente da República, almirante Américo Tomás, a perguntar o que se responde aos jornais.',
      },
      {
        kind: 'speech',
        speaker: 'General Botelho Moniz',
        role: 'Ministro da Defesa Nacional',
        text: 'Senhor Presidente do Conselho, isto não é um assalto: é uma afronta política montada de fora. Se respondermos com fogo, damos-lhe a razão que ele procura. Se respondermos com silêncio, o mundo decide por nós.',
      },
    ],
    choices: [
      {
        id: 'dura',
        label: 'Pirataria é pirataria. Que se exija o navio e que Galvão seja tratado como criminoso comum.',
        effects: { meters: { autoridade: 2, internacional: -2, opiniao: 1 }, flags: { santaMariaDura: true } },
        outcome:
          'A nota oficial não pronuncia a palavra política: fala de pirataria, de bandidos ao serviço de interesses estrangeiros. A imprensa da situação repete-a. Lá fora, porém, o nome de Galvão enche páginas e ecrãs, e o Santa Maria — rebaptizado Santa Liberdade — entra no Recife a 2 de fevereiro. Os passageiros desembarcam; os assaltantes recebem asilo no Brasil; o navio regressa ao Tejo a 16, embandeirado, como se nada fosse. O mundo viu o regime humilhado.',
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
          'A rádio e os jornais falam de uma conspiração internacional contra Portugal. As manifestações de apoio ao Governo sucedem-se em Lisboa e no Porto. O Santa Maria chega ao Recife a 2 de fevereiro e os assaltantes recebem asilo no Brasil. A rua está contigo; as chancelarias, não. E ninguém em Lisboa sabe ainda que, enquanto o navio cruzava o Atlântico, um outro fogo se preparava em Angola.',
      },
    ],
  },

  {
    id: 't0_cassanje',
    turn: 0,
    eyebrow: 'Ministério do Ultramar · Relatório reservado',
    dateLabel: 'Janeiro de 1961',
    title: 'A revolta da Baixa do Cassange',
    blocks: [
      {
        kind: 'document',
        text: 'RELATÓRIO RESERVADO — Província de Angola, distrito de Malanje. Na Baixa do Cassange, os cultivadores recusam-se a semear. Queimaram as sementes de algodão e atacaram guardas da Cotonang. Por trás da recusa corre um culto, dizem que de Maria, que manda não trabalhar para os brancos. A companhia exige mão forte. A administração local pede instruções.',
      },
      {
        kind: 'narrator',
        text: 'É o algodão que sustenta a região: culturas obrigatórias, preços baixos, cadernos de trabalho. Não é a primeira vez que a Baixa range. É a primeira vez que range assim, com sementes no chão e guardas desarmados.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Subsecretário de Estado da Administração Ultramarina',
        text: 'Senhor Presidente, há duas maneiras de acabar com uma revolta. Uma é calá-la. A outra é ouvi-la antes que ela cresça. A Cotonang não manda em Angola — manda em alguns cadernos de encargos.',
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
          'A revolta é esmagada em poucos dias. Há mortos que os boletins não contam. A Cotonang respira; os cadernos voltam a encher-se. Na Baixa do Cassange fica um silêncio novo, e a certeza, entre quem sobreviveu, de que o Estado só sabe responder de uma maneira.',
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
          'A inspecção parte para Malanje e a Cotonang protesta junto do Ministério. Os cultivadores voltam às suas terras e semeiam o que querem. É pouco, e é tarde, mas em Lisboa fica registada a ideia incómoda de que a ordem não se compra só com força. Os colonos do Norte tomam nota: o Governo hesita.',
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
          'A companhia e o administrador entendem-se como sempre: à bastonada. A revolta apaga-se sem chegar aos jornais de Lisboa. Em Luanda e na Baixa, ninguém a esquece. E a poucas semanas de distância, no Norte, começa a correr a notícia de que há quem prepare outra coisa.',
      },
    ],
  },

  {
    id: 't0_marco',
    turn: 0,
    eyebrow: 'Conselho de Ministros · Palácio da Presidência',
    dateLabel: '20 de Março de 1961',
    title: 'O Norte de Angola',
    blocks: [
      {
        kind: 'narrator',
        text: 'A 15 de março, ao som de tambores, grupos armados com ligações à UPA e às redes do Congo caíram sobre fazendas, povoações e postos no Norte de Angola. A União das Populações de Angola, de Holden Roberto, reclama a acção. As primeiras notícias são um catálogo de horror: famílias de colonos mortas, trabalhadores africanos mortos, casas queimadas, gente em fuga para o mato e para o Congo.',
      },
      {
        kind: 'narrator',
        text: 'Em Angola há poucos soldados e menos estradas. A Força Aérea fala de voar sem meios. Em Luanda, os colonos armam-se como podem e exigem protecção. Nas Nações Unidas, a Libéria já pediu para se discutir Angola. O embaixador americano, Elbrick, tem pressionado por "reformas imediatas".',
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
        label: '"Para Angola, rapidamente e em força."',
        effects: {
          meters: { autoridade: 2, internacional: -1, opiniao: 1 },
          angola: { guerrilha: 22, controlo: -12, apoio: -4 },
          flags: { rapidamenteEmForca: true },
        },
        outcome:
          'A ordem sai a 13 de abril: a explicação é Angola, e andar rapidamente e em força é o objectivo que vai pôr à prova a capacidade de decisão da Nação. Nos dias seguintes, navios e aviões começam a despejar em Luanda os primeiros contingentes. O país percebe que há uma guerra; os que partem, também.',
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
          'Anunciam-se reforços contidos e uma comissão de estudo do Ultramar. A ala dura do regime ferve em surdina; Botelho Moniz aplaude em público e conspira em privado. Em Angola, os primeiros contingentes chegam tarde e poucos, e o Norte continua a arder.',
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
    eyebrow: 'Gabinete do Presidente do Conselho · Noite de 13 de Abril',
    dateLabel: '13 de Abril de 1961',
    title: 'A Abrilada',
    blocks: [
      {
        kind: 'narrator',
        text: 'O telefone volta a tocar. Do outro lado está um oficial da Aeronáutica que se manteve leal: o general Botelho Moniz encontrou-se com o embaixador americano, generais e oficiais da Força Aérea reuniram-se longe dos olhos do Governo e falou-se em "reformas imediatas" e em "substituir o Governo". Esta madrugada, o Ministro da Defesa e um grupo de oficiais tentaram consumar a substituição. Não contavam com a tua velocidade.',
      },
      {
        kind: 'narrator',
        text: 'O Presidente da República está no Palácio, à espera de uma decisão. A Guarda Nacional e a PIDE ocupam os pontos sensíveis de Lisboa. Botelho Moniz, Almeida Fernandes — o Ministro do Exército — e Vasco Lopes Alves pediram demissão. Do lado de lá, ninguém disparou um tiro.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Professor do Instituto Superior de Estudos Ultramarinos',
        text: 'Senhor Presidente, o senhor sabe que eu não sou homem de quartel. Mas se é para fazer reformas no Ultramar, agora é o momento: quem se lhe opunha está de saída. Se o senhor me chamar, eu vou.',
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
          'Botelho Moniz fica na Defesa e sai reforçado; o País e a América respiram. Adriano Moreira entra no Ultramar e Franco Nogueira nas Necessidades. Mas a ala dura do regime — e os generais que se julgavam traídos por um chefe que perdoa — não te perdoam a clemência. O golpe falhou; a divisão fica dentro de casa.',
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
          'Não há clemência: os implicados são demitidos, alguns passam à reserva, outros são vigiados. Salazar assume a Defesa, Mário Silva o Exército, Adriano Moreira o Ultramar. A oficialidade fecha-se em copas. Obedece — e conta. Cada oficial que vê um companheiro de armas humilhado sem culpa formada é mais um homem que, um dia, pode ouvir quem fale em mudar isto.',
      },
    ],
  },

  {
    id: 't1_chegada',
    turn: 1,
    eyebrow: 'Comando Militar de Angola · Relatório ao Presidente do Conselho',
    dateLabel: 'Maio de 1961',
    title: 'As primeiras tropas',
    blocks: [
      {
        kind: 'document',
        text: 'RELATÓRIO — Chegaram a Luanda os primeiros contingentes. O Norte está às escuras: estradas cortadas, fazendas abandonadas, povoações sem autoridade. A UPA move-se nas matas e volta a atravessar a fronteira quando lhe convém. Os colonos pedem armas e protecção. Faltam guias, faltam mapas, falta aviação de transporte.',
      },
      {
        kind: 'narrator',
        text: 'O comandante pede uma linha clara: o que fazer com os homens que chegam. O tempo das colunas é o tempo das chuvas e das picadas; cada dia de indecisão custa fazendas, vidas e autoridade.',
      },
      {
        kind: 'speech',
        speaker: 'Coronel Costa Gomes',
        role: 'Antigo Subsecretário de Estado do Exército',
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
          'Compram-se guias, recrutam-se carregadores e soldados angolanos que conhecem cada picada e cada língua. As colunas andam mais depressa e erram menos. Nas fazendas e nas sanzalas, porém, mais de um colono torce o nariz: "agora é que eles têm armas". E há quem diga que se está a armar o inimigo para o servir.',
      },
    ],
  },

  {
    id: 't1_onu',
    turn: 1,
    eyebrow: 'Ministério dos Negócios Estrangeiros · Palácio das Necessidades',
    dateLabel: '9 de Junho de 1961',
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
        text: 'Senhor Presidente, a tese jurídica é clara: Angola é província ultramarina, Portugal é uno e indivisível, e a ONU não tem jurisdição sobre o que se passa dentro de Portugal. Podemos defendê-la com unhas e dentes, e perdê-la todos os anos. Ou podemos ganhar tempo, e alguns amigos, com uma concessão de forma. A escolha é sua.',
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
          'Portugal responde que não tem nada a esconder e abre a porta a uma visita. Em Nova Iorque a surpresa é grande; em Lisboa, os jornais da situação falam de cedência. A ala dura acusa-te de dar a mão a quem quer desmembrar o Império. Mas pela primeira vez, em meses, alguém em Londres e em Washington diz que Portugal talvez não seja impossível de ouvir.',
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
          'Telegramas para Londres, Washington e Paris; argumentos da NATO, do Atlântico, do anticomunismo. Os aliados ouvem, agradecem e prometem "compreensão". Nas votações, abstêm-se. A ONU continua a condenar Portugal por maioria esmagadora, mas a máquina diplomática aprendeu a arte de perder mais devagar.',
      },
    ],
  },

  {
    id: 't2_goa',
    turn: 2,
    eyebrow: 'Estado da Índia · Comunicado urgente',
    dateLabel: '18 de Dezembro de 1961',
    title: 'Goa',
    blocks: [
      {
        kind: 'narrator',
        text: 'Na noite de 17 para 18 de dezembro, o Exército indiano atravessou a fronteira de Goa, Damão e Diu. Entre trinta e quarenta e cinco mil homens, aviões e navios contra alguns milhares de soldados dispersos. O aeroporto de Dabolim foi bombardeado na primeira hora; as comunicações com Lisboa caíram.',
      },
      {
        kind: 'narrator',
        text: 'O governador-geral, general Vassalo e Silva, recebeu ordem tua quatro dias antes: resistir até ao fim, não esperar tréguas nem prisioneiros portugueses. Do outro lado do telefone, a voz do governador não promete nada. Em Lisboa, os jornais preparam edições que falam de resistência heróica.',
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
          'Goa resiste trinta e seis horas. Ao princípio da tarde de 19 de dezembro, Vassalo e Silva decide render-se para evitar um massacre inútil e assina a rendição incondicional às 20h30. Entre três mil e quatro mil e quinhentos soldados são feitos prisioneiros. Em Lisboa, o Governo fala de traição; o governador será julgado e expulso do Exército. O país chora em silêncio uma derrota que ninguém quer explicar.',
      },
      {
        id: 'poupar',
        label: 'Autorizar o governador a poupar vidas, se a resistência for inútil.',
        effects: {
          meters: { autoridade: -2, opiniao: 1, internacional: 1, exercito: 1 },
          flags: { goaRendicao: true },
        },
        outcome:
          'Vassalo e Silva rende-se a 19 de dezembro, com Goa já perdida, e poupa os seus homens a um sacrifício sem sentido. A ala dura fala de humilhação; as famílias dos soldados respiram. O Estado da Índia está perdido — e o regime mostra, por uma vez, que sabe contar vidas.',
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
          'Portugal pede a convocação urgente do Conselho de Segurança. O órgão reúne-se, ouve, e o veto soviético trava tudo. Goa cai em trinta e seis horas. Nos corredores da ONU fica a ideia de que Portugal acredita mesmo que os aliados morrerão por Goa. Os aliados, esses, mandam condolências.',
      },
    ],
  },

  {
    id: 't2_balanco',
    turn: 2,
    eyebrow: 'Conselho de Ministros · Fim de ano',
    dateLabel: '28 de Dezembro de 1961',
    title: 'O balanço do ano',
    blocks: [
      {
        kind: 'narrator',
        text: 'O ano acaba em surdina. Em Nova Iorque foi criado o Comité dos Sete para tratar dos territórios sob administração portuguesa. Em Angola, a guerra não tem fim à vista. Em Lisboa, as famílias contam os filhos que partiram e os que não voltaram. Há quem diga que 1961 foi o ano horrível.',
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
          'O discurso de fim de ano não promete vitórias fáceis. Fala de sacrifício, de anos difíceis, de reformas necessárias. Os jornais da situação engolem a seco; a oposição não sabe bem o que dizer. Nas cidades, muitos respiram: finalmente alguém disse a verdade. Nos quartéis, alguns oficiais perguntam se um Governo que admite dificuldades não estará a admitir fraqueza.',
      },
      {
        id: 'firmeza',
        label: 'Firmeza e optimismo: a Nação está unida e nada abalará a sua determinação.',
        effects: {
          meters: { opiniao: 1, autoridade: 2, internacional: -1 },
          flags: { otimismo1961: true },
        },
        outcome:
          'O discurso é um hino: Portugal cumpre o seu dever, os soldados são heróis, o Ultramar é uno e indivisível. A rua aplaude nas primeiras páginas. Quem tem um filho em Angola à espera de carta não se engana: a guerra continua, e o Governo não disse quanto tempo.',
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
    dateLabel: '24 de Março de 1962',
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
        text: 'Senhor Presidente, eu servi este regime desde sempre e não é agora que lhe vou faltar. Mas a Universidade não é um quartel, e os estudantes não são inimigos. Se a polícia voltar a entrar, eu não posso continuar a ser reitor de coisa nenhuma.',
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
        outcome:
          'A proibição mantém-se e a Polícia de Choque ocupa a Cidade Universitária. O Governo chega a autorizar as celebrações para 7 e 8 de abril, mas volta atrás a 5 de abril; nesse dia Marcelo Caetano demite-se de reitor. O luto académico dura até junho; em maio, uma greve de fome iniciada por oitenta e um estudantes na cantina termina com centenas de detidos quando a polícia cerca o edifício. Os jornais portugueses não dão uma linha; a imprensa estrangeira noticia. Pela primeira vez, uma geração inteira descobre na própria pele o que é o Estado Novo.',
      },
      {
        id: 'recuar',
        label: 'Recuar: autorizar as celebrações e receber Caetano no gabinete.',
        effects: {
          meters: { autoridade: -1, opiniao: 3, ordem: -1 },
          flags: { aberturaUniversitaria: true, caetanoAliado: true },
        },
        outcome:
          'A autorização sai a tempo das celebrações. Caetano fica na reitoria e sai dela com mais prestígio do que entrou. Os estudantes cantam e discursam sem polícia à porta. Nas fileiras da ala dura do regime fala-se de fraqueza e de um reitor que se julga primeiro-ministro. Tu sabes que acabaste de comprar tempo — e talvez um aliado para o dia em que a cadeira apertar.',
      },
      {
        id: 'negociar',
        label: 'Proibir a rua, mas negociar com Caetano uma saída honrosa.',
        effects: {
          reservas: -20,
          meters: { ordem: 1, opiniao: 0, autoridade: 0 },
          flags: { caetanoNegociado: true },
        },
        outcome:
          'A Cidade Universitária é evacuada sem cargas, e uma comissão mista estuda o regimento das associações. Caetano não se demite, mas também não ganha. Os estudantes voltam às aulas com a sensação de que ganharam meias vitórias. Em Lisboa e em Coimbra, o movimento continua vivo, à espera de outra ocasião.',
      },
    ],
  },

  {
    id: 't3_reformas',
    turn: 3,
    eyebrow: 'Ministério do Ultramar · Anteprojecto de decreto',
    dateLabel: '27 de Abril de 1962',
    title: 'O Código e os colonos',
    blocks: [
      {
        kind: 'narrator',
        text: 'Adriano Moreira tem pronto um Código do Trabalho Rural para as províncias de África: contrato escrito, salário mínimo, horários e fiscalização do trabalho. A proibição das culturas obrigatórias — o algodão da Cotonang — já tinha sido decidida em 1961; o Código é o complemento que falta. É o que resta da promessa de autonomia progressiva e irreversível dos territórios.',
      },
      {
        kind: 'narrator',
        text: 'A reacção não se fez esperar. As associações de colonos de Angola e Moçambique falam de "traição aos interesses de Portugal". A Cotonang e as companhias de café e sisal movem influências em Lisboa. Na imprensa da situação, Moreira é tratado por "o ministro dos indígenas". A ala dura do Governo espera uma palavra tua.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, quem trabalha nas culturas obrigatórias não é um inimigo: é um homem a quem se prometeu trabalho e que só recebeu um caderno. Se lhe dermos contrato e salário, damos-lhe uma razão para ficar do lado de Portugal. Se o deixarmos como está, a UPA e o PAIGC não precisam de recrutar ninguém.',
      },
    ],
    choices: [
      {
        id: 'apoiar',
        label: 'Apoiar Moreira: publicar o Código do Trabalho Rural e garantir o fim das culturas obrigatórias.',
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
          'O Código fica na gaveta. As culturas obrigatórias continuam. Moreira sai do gabinete sem dizer palavra. A Cotonang e os colonos brindam em silêncio. Em Nova Iorque, o representante da Libéria lê em voz alta os números da mortalidade infantil em Angola; ninguém em Lisboa lhe responde.',
      },
    ],
  },

  {
    id: 't4_estudos',
    turn: 4,
    eyebrow: 'Ministério do Ultramar · Decreto-Lei',
    dateLabel: '21 de Agosto de 1962',
    title: 'Estudos Gerais',
    blocks: [
      {
        kind: 'narrator',
        text: 'O Decreto-Lei n.º 44 530 cria os Estudos Gerais Universitários em Angola e em Moçambique, integrados na Universidade Portuguesa. As aulas só começarão em 1963, mas é a primeira vez que o Governo institui ensino superior nas províncias. Ao lado do decreto, Moreira pousa outro papel: um plano de escolas primárias, magistério e alfabetização — feito de números que assustam o Ministério das Finanças.',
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
          'Os Estudos Gerais nascem em Luanda e em Lourenço Marques, e com eles um plano de escolas primárias e de formação de professores. As missões católicas e as administrações locais recebem ordem para abrir salas onde houver alunos. Os resultados não se verão em meses, mas em anos — se o país aguentar até lá. No orçamento, a linha da educação no Ultramar triplica.',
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
          'Os Estudos Gerais abrem com poucos cursos e poucos alunos. É um sinal para o mundo e para as elites das províncias. A escola primária continua a ser, para a esmagadora maioria, um privilégio de poucos. Em 1962, quase ninguém em Angola ou Moçambique sabe ler uma carta do Governo que o governa.',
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
    id: 't4_guerra',
    turn: 4,
    eyebrow: 'Estado-Maior do Exército · Relatório de situação',
    dateLabel: 'Julho de 1962',
    title: 'A guerrilha aprende',
    blocks: [
      {
        kind: 'document',
        text: 'SITUAÇÃO EM ANGOLA — A 27 de março de 1962 nasce a FNLA, da fusão da UPA com outros grupos; a 5 de abril é anunciado o GRAE, governo no exílio. Mantém bases no Congo e reaparece onde não há tropa. O MPLA tenta instalar-se nos Dembos e em Cabinda e mantém redes em Luanda. As colunas portuguesas reocupam povoações de dia; à noite, o sertão é de quem o conhece. O dispositivo precisa de mais homens, ou de mais asas, ou de melhores olhos.',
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
          'Chegam helicópteros e aviões de transporte; abrem-se pistas no interior. As colunas deixam de andar semanas a pé. O Governo compra tempo e braços sem chamar mais gente. Os pilotos e os pára-quedistas tornam-se a ponta de lança da guerra — e os seus oficiais, os mais cansados de todos.',
      },
    ],
  },

  {
    id: 't5_conselho',
    turn: 5,
    eyebrow: 'Conselho Ultramarino · Plenário de Outubro',
    dateLabel: 'Outubro de 1962',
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
        text: 'Senhor Presidente, a unidade não se defende com a palavra "indivisível" escrita na Constituição. Defende-se com instituições onde as gentes do Ultramar possam decidir dos seus interesses. Açores e Madeira têm governos próprios. Porque não havemos de estudar o mesmo para Cabo Verde, para a Guiné, para Angola, para Moçambique?',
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
          'O Conselho aprova o princípio da autonomia progressiva e manda estudar um estatuto para Cabo Verde semelhante ao das ilhas adjacentes. É um documento tímido, cheio de condições, mas diz o que nunca se disse: que o Ultramar pode ter governos próprios. A ala dura fala de traição. Em Nova Iorque, pela primeira vez, um luso-africano não é recebido como inimigo.',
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
    dateLabel: '4 de Dezembro de 1962',
    title: 'O ministro incómodo',
    blocks: [
      {
        kind: 'narrator',
        text: 'Adriano Moreira está por um fio. Os colonos e as companhias pedem a sua cabeça; metade do Governo não o suporta; Salazar ouviu dele, no regresso do plenário, que era impossível continuar a linha descentralizadora. O Presidente da República e os ministros mais antigos esperam uma decisão tua.',
      },
      {
        kind: 'speech',
        speaker: 'Adriano Moreira',
        role: 'Ministro do Ultramar',
        text: 'Senhor Presidente, eu não me agarro ao lugar. Se me mandar sair, saio e agradeço. Só lhe peço que pense no que fica: umas reformas a meio, umas escolas abertas, uns quantos colonos convencidos de que o Governo lhes pertence. Se eu sair e tudo parar, ninguém acredita outra vez em reformas feitas por este regime.',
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
          'A 4 de dezembro, numa remodelação mais vasta — que também faz sair Salazar da Defesa e troca as pastas do Exército, da Educação, da Economia e da Saúde —, Adriano Moreira deixa o Ministério do Ultramar. A ala dura respira; os colonos brindam em Luanda e em Lourenço Marques. As reformas ficam sem padrinho e sem pressa. O caminho volta a ser o de sempre: a guerra primeiro, tudo o resto depois.',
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
          'Moreira fica. A ala dura do regime, os colonos e boa parte dos ministros passam para a oposição interna. O Presidente da República faz chegar o seu desagrado. Ganhaste um ministro leal e uma política — e pagaste por ela com capital político que vais precisar noutras frentes.',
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
];
