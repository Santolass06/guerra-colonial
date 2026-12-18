export interface CodexEntry {
  id: string;
  category: 'Pessoas' | 'Instituições e termos' | 'Cronologia e lugares';
  name: string;
  kicker: string;
  paragraphs: string[];
  fiction?: string;
  /** Terms auto-linked in scene/briefing text to this entry. Keep the list curated to avoid noise. */
  aliases?: string[];
  /** Credited outbound references (e.g. RTP archive pages); the game links out, never embeds media without a licence. */
  media?: { label: string; url: string; credit: string }[];
}

export const CODEX: CodexEntry[] = [
  {
    id: 'salazar',
    category: 'Pessoas',
    name: 'António de Oliveira Salazar',
    kicker: 'Presidente do Conselho · 1889–1970',
    paragraphs: [
      'Professor de Finanças na Universidade de Coimbra, ministro das Finanças em 1928 e Presidente do Conselho desde 1932. Governa com mão de ferro o Estado Novo, acumulando pastas e decidindo por despacho. A 13 de abril de 1961 assume também a Defesa Nacional, depois da Abrilada, e nela fica até dezembro de 1962.',
      'A vida privada é austera e solitária: solteiro, sem família constituída. A guerra colonial consome-lhe os últimos anos de poder: em setembro de 1968 é atingido por um acidente vascular cerebral e afastado da política.',
    ],
    fiction: 'Neste jogo, o jogador pode agir de forma diferente do Salazar histórico — incluindo na sua vida privada. Essas escolhas são história alternativa, não facto histórico.',
  },
  {
    id: 'tomas',
    category: 'Pessoas',
    name: 'Américo Tomás',
    kicker: 'Presidente da República · 1894–1987',
    paragraphs: [
      'Contra-almirante da Marinha, foi eleito Presidente da República em 1958, derrotando oficialmente Humberto Delgado, candidato da oposição, que denunciou fraude. A Presidência tem poderes de reserva, sobretudo em crises; em 1961–62 apoia sem reservas a política colonial do Governo.',
    ],
  },
  {
    id: 'botelho',
    category: 'Pessoas',
    name: 'Júlio Botelho Moniz',
    kicker: 'Ministro da Defesa Nacional · 1900–1970',
    paragraphs: [
      'General do Exército, Ministro da Defesa Nacional desde 1958. Em março de 1961 encontrou-se com o embaixador dos EUA, admitiu reformas e reuniu altos comandos para discutir a substituição do Governo. A tentativa de golpe de 13 de abril de 1961 — a "Abrilada" — falhou e levou à sua demissão.',
    ],
    fiction: 'Os diálogos do Conselho de Ministros são ficcionados a partir dos factos documentados.',
  },
  {
    id: 'moreira',
    category: 'Pessoas',
    name: 'Adriano Moreira',
    kicker: 'Ministro do Ultramar · 1922–2022',
    paragraphs: [
      'Professor do Instituto Superior de Estudos Ultramarinos (Lisboa), próximo do lusotropicalismo, era Subsecretário de Estado da Administração Ultramarina quando é chamado ao Ministério do Ultramar a 13 de abril de 1961. Defende uma "autonomia progressiva e irreversível" das províncias: revoga o Estatuto dos Indígenas (setembro de 1961), faz aprovar o Código do Trabalho Rural (abril de 1962, em vigor a 1 de outubro) e cria os Estudos Gerais Universitários em Angola e em Moçambique (agosto de 1962). É demitido a 4 de dezembro de 1962, após o fracasso do plenário do Conselho Ultramarino e a vitória das teses integracionistas; a sua linha de autonomia progressiva fica sem padrinho.',
    ],
  },
  {
    id: 'nogueira',
    category: 'Pessoas',
    name: 'Alberto Franco Nogueira',
    kicker: 'Ministro dos Negócios Estrangeiros · 1961–1969',
    paragraphs: [
      'Diplomata de carreira, director-geral dos Negócios Políticos desde 1959, sucede a Marcello Mathias nas Necessidades a 4 de maio de 1961. Defende na ONU a tese unitarista — Portugal uno e indivisível, as províncias ultramarinas não são territórios não autónomos — com uma habilidade que lhe vale respeito até entre adversários.',
    ],
    fiction: 'Diálogos ficcionados a partir das posições documentadas.',
  },
  {
    id: 'caetano',
    category: 'Pessoas',
    name: 'Marcelo Caetano',
    kicker: 'Reitor da Universidade de Lisboa · 1906–1980',
    paragraphs: [
      'Professor de Direito, antigo comissário nacional da Mocidade Portuguesa e um dos ideólogos do Estado Novo, é reitor da Universidade de Lisboa em 1962. Em março desse ano protesta contra a entrada da Polícia de Choque na Cidade Universitária e demite-se a 5 de abril, quando o Governo mantém a proibição do Dia do Estudante.',
      'Em fevereiro de 1962, um Memorial que lhe é atribuído propõe uma solução federalista para o Ultramar; Salazar manda recolhê-lo. As suas teses estiveram presentes no plenário do Conselho Ultramarino de outubro de 1962, onde a corrente unitarista venceu. Sucederá a Salazar em setembro de 1968.',
    ],
  },
  {
    id: 'galvao',
    category: 'Pessoas',
    name: 'Henrique Galvão',
    kicker: 'Opositor · 1895–1970',
    paragraphs: [
      'Antigo oficial do Exército e administrador colonial, rompe com o Estado Novo nos anos 40 e é preso. Exilado na Venezuela, lidera em janeiro de 1961 o assalto ao paquete Santa Maria à frente de um comando do Directório Revolucionário Ibérico de Libertação (DRIL). A operação — "Dulcineia" — termina no Recife, com asilo político no Brasil.',
    ],
  },
  {
    id: 'delgado',
    category: 'Pessoas',
    name: 'Humberto Delgado',
    kicker: 'General, candidato da oposição · 1906–1965',
    paragraphs: [
      'General da Força Aérea, candidato da oposição à Presidência em 1958, onde ficou célebre a frase "Obviamente, demito-o!". Derrotado oficialmente com cerca de um quarto dos votos, denunciou fraude. No exílio, em 1960, defendeu um programa que respeitasse "o princípio geral da autodeterminação" dos povos sob bandeira portuguesa. É assassinado pela PIDE em 13 de fevereiro de 1965.',
    ],
  },
  {
    id: 'vassalo',
    category: 'Pessoas',
    name: 'Manuel Vassalo e Silva',
    kicker: 'Governador-Geral do Estado da Índia',
    paragraphs: [
      'General, governador-geral e comandante-chefe em Goa em dezembro de 1961. Perante a invasão indiana, desobedece à ordem de resistir até ao fim e assina a rendição incondicional a 19 de dezembro, alegando evitar um massacre inútil. Cerca de três mil soldados portugueses são feitos prisioneiros. De regresso, é julgado e expulso do Exército.',
    ],
  },
  {
    id: 'roberto',
    category: 'Pessoas',
    name: 'Holden Roberto',
    kicker: 'Líder da UPA / FNLA · 1923–2007',
    paragraphs: [
      'Líder da União das Populações de Angola (UPA), organização nacionalista com bases no Congo-Léopoldville. A UPA desencadeia em 15 de março de 1961 os ataques no Norte de Angola. Em março de 1962 funde-se com outros grupos e cria a FNLA; em abril constitui o Governo Revolucionário de Angola no Exílio (GRAE).',
    ],
  },
  {
    id: 'cabral',
    category: 'Pessoas',
    name: 'Amílcar Cabral',
    kicker: 'Fundador do PAIGC · 1924–1973',
    paragraphs: [
      'Engenheiro agrónomo guineense-caboverdiano, funda em 1956 o Partido Africano para a Independência da Guiné e Cabo Verde (PAIGC), com o lema "Unidade e Luta" e um programa de igualdade sem distinção de etnia, sexo ou origem. A luta armada começa na Guiné em janeiro de 1963, com bases na Guiné-Conacri e zonas libertadas onde o PAIGC organiza escolas, tribunais e assembleias populares.',
    ],
  },
  {
    id: 'estado-novo',
    category: 'Instituições e termos',
    name: 'O Estado Novo',
    kicker: 'Ditadura corporativa · 1933–1974',
    paragraphs: [
      'Regime autoritário fundado pela Constituição de 1933, sob a chefia de Salazar. Poder executivo concentrado no Presidente do Conselho, partido único (União Nacional), Assembleia Nacional sem oposição legal, sindicatos corporativos, censura prévia e polícia política (PIDE).',
      'A oposição é tolerada em eleições encenadas e reprimida fora delas: prisões, deportações, vigilância. Em 1958 a eleição presidencial directa dá 23 a 25% oficiais a Humberto Delgado; em 1959 o Governo acaba com o sufrágio directo para o cargo.',
    ],
  },
  {
    id: 'ultramar',
    category: 'Instituições e termos',
    name: 'Províncias Ultramarinas',
    kicker: 'A tese unitarista',
    paragraphs: [
      'Depois da revisão constitucional de 1951, as colónias passam a chamar-se "províncias ultramarinas", integradas numa "nação plurirracial e multicontinental" e politicamente una com a metrópole. A tese serve para recusar a jurisdição da ONU sobre Angola, Guiné e Moçambique.',
      'A Assembleia-Geral das Nações Unidas rejeita-a: em dezembro de 1960, a Resolução 1514 (XV) proclama a Declaração sobre a Concessão da Independência; a 1541 (XV) fixa os princípios e as três vias de autogoverno — independência, associação livre ou integração num Estado independente; a 1542 (XV) declara que Portugal deve prestar informações sobre os territórios listados.',
    ],
  },
  {
    id: 'pide',
    category: 'Instituições e termos',
    name: 'PIDE',
    kicker: 'Polícia Internacional e de Defesa do Estado',
    aliases: ['PIDE'],
    paragraphs: [
      'Polícia política do regime, responsável pela vigilância, prisão e interrogatório de opositores, dentro e fora do país. Opera também nas províncias ultramarinas, com redes de informadores e delegações em Luanda, Bissau e Lourenço Marques; é reorganizada em abril de 1961 (Decreto-Lei n.º 43 582) para a guerra no Ultramar e, a partir de abril de 1962, tem à frente Fernando da Silva Pais. Não é o único serviço de informações do Estado.',
    ],
  },
  {
    id: 'santa-maria',
    category: 'Cronologia e lugares',
    name: 'O assalto ao Santa Maria',
    kicker: '22 de janeiro a 2 de fevereiro de 1961',
    aliases: ['Santa Maria', 'Santa Liberdade'],
    paragraphs: [
      'O paquete Santa Maria, da Companhia Colonial de Navegação, é tomado na madrugada de 22 de janeiro de 1961 por cerca de duas dezenas de homens do DRIL, liderados pelo capitão Henrique Galvão. Seguiam a bordo cerca de 600 passageiros e 350 tripulantes; um oficial morre ao resistir. O navio é rebaptizado "Santa Liberdade" e, depois de dias de busca internacional, entra no Recife a 2 de fevereiro. Os assaltantes recebem asilo no Brasil; o navio regressa a Lisboa a 16 de fevereiro.',
      'Era um paquete transatlântico da carreira de Lisboa para a Venezuela, Curaçau e Miami. O assalto do DRIL, conhecido como operação «Dulcineia», não era pirataria comum: pretendia denunciar o Estado Novo à opinião internacional. Para o Governo de Salazar, foi um acto de pirataria e de banditismo ao serviço de interesses estrangeiros; para a oposição, uma denúncia pública do regime. No jogo, o desaparecimento do navio abre a cena de abertura e o briefing de Março de 1961.',
    ],
  },
  {
    id: 'cassanje',
    category: 'Cronologia e lugares',
    name: 'Baixa do Cassange',
    kicker: 'janeiro–fevereiro de 1961',
    paragraphs: [
      'Região produtora de algodão no distrito de Malanje, sob a exploração da Cotonang. Os cultivadores, obrigados a produzir algodão a preços baixos, recusam-se a trabalhar e queimam sementes no início de 1961, num movimento atravessado por um culto de Maria. A revolta é reprimida com violência pelas autoridades e pela companhia.',
    ],
  },
  {
    id: 'marco',
    category: 'Cronologia e lugares',
    name: 'O 4 de fevereiro e o 15 de março de 1961',
    kicker: 'O início da guerra em Angola',
    paragraphs: [
      'A 4 de fevereiro de 1961, grupos armados atacam prisões e esquadras em Luanda; o MPLA reivindica o gesto como início da luta armada. A 15 de março, a UPA lança ataques simultâneos a fazendas e povoações no Norte de Angola: entre 300 e 800 colonos são mortos nas semanas seguintes (há estimativas superiores), e as represálias do Exército e das milícias fazem entre 4 mil e 50 mil mortos entre a população africana, segundo os autores. Cerca de 150 mil angolanos refugiam-se no Congo.',
    ],
  },
  {
    id: 'abrilada',
    category: 'Cronologia e lugares',
    name: 'A Abrilada',
    kicker: '13 de abril de 1961',
    paragraphs: [
      'Tentativa de golpe militar liderada pelo Ministro da Defesa, general Botelho Moniz, com apoio de oficiais superiores e contactos com o embaixador americano. O plano foi detectado sobretudo por oficiais leais, com destaque para a Aeronáutica de Kaúlza de Arriaga. Salazar reage de imediato: os ministros implicados são exonerados, a seu pedido, e, no mesmo dia, Salazar assume a Defesa, Mário Silva o Exército e Adriano Moreira o Ultramar. A 4 de maio, Franco Nogueira assume os Negócios Estrangeiros.',
    ],
  },
  {
    id: 'onu',
    category: 'Cronologia e lugares',
    name: 'A ONU e a autodeterminação',
    kicker: 'Resoluções 1514, 1541, 1542 (1960) e 163 (1961)',
    paragraphs: [
      'A Assembleia-Geral da ONU aprova em dezembro de 1960 a Declaração sobre a Concessão da Independência aos Países e Povos Coloniais (1514), os princípios para determinar territórios não autónomos (1541) e a lista dos territórios sob administração portuguesa (1542). A Resolução 1541 admite três formas de autogoverno: independência, associação livre com um Estado independente ou integração num Estado independente.',
      'Em 9 de junho de 1961, o Conselho de Segurança aprova a Resolução 163 sobre Angola. A 19 de dezembro de 1961, a Resolução 1699 (XVI) da Assembleia-Geral cria o Comité dos Sete para acompanhar a questão colonial portuguesa. Portugal rejeita a competência da ONU e invoca a tese das províncias ultramarinas.',
    ],
  },
  {
    id: 'goa',
    category: 'Cronologia e lugares',
    name: 'Goa, Damão e Diu',
    kicker: '17–19 de dezembro de 1961',
    paragraphs: [
      'Na noite de 17 para 18 de dezembro de 1961, cerca de 45 mil militares indianos entram em Goa, Damão e Diu. O aeroporto de Dabolim é bombardeado e as comunicações com Lisboa caem. Vassalo e Silva rende-se a 19 de dezembro, ao fim de 36 horas de operações, desobedecendo à ordem de resistir até ao fim. Cerca de três mil soldados são feitos prisioneiros. Portugal nunca reconhece a soberania indiana sobre Goa até 1974.',
    ],
  },
  {
    id: 'crise62',
    category: 'Cronologia e lugares',
    name: 'A crise académica de 1962',
    kicker: '24 de março – junho de 1962',
    paragraphs: [
      'A 24 de março de 1962, a Polícia de Choque ocupa a Cidade Universitária de Lisboa para impedir as comemorações do Dia do Estudante. Segue-se o "luto académico" — greve às aulas — em Lisboa e Coimbra, que dura até junho. O Governo autoriza as celebrações para 7 e 8 de abril, mas volta atrás a 5 de abril; nesse dia Marcelo Caetano, reitor da Universidade de Lisboa, demite-se. Em maio, uma greve de fome iniciada por 81 estudantes na cantina termina com centenas de detidos (até cerca de 1500, segundo as associações). A censura impede que o país saiba; a imprensa estrangeira noticia.',
    ],
  },
  {
    id: 'reformas62',
    category: 'Cronologia e lugares',
    name: 'As reformas de Moreira (1961–62)',
    kicker: 'Cidadania, trabalho, terra e ensino',
    paragraphs: [
      'Três instrumentos distintos, em três datas distintas. (1) O fim das culturas obrigatórias — o algodão — sai da legislação de 1961 (Decreto n.º 43 639, de 2 de maio, e a reorganização dos institutos do algodão em agosto). (2) A 6 de setembro de 1961, o Decreto-Lei n.º 43 893 revoga o Estatuto dos Indígenas e um pacote de diplomas regula terras (Decreto n.º 43 894), regedorias e tribunais. (3) A 27 de abril de 1962 é publicado o Código do Trabalho Rural (Decreto n.º 44 309), que regula contratos, salários e fiscalização do trabalho rural e entra em vigor a 1 de outubro de 1962 — não proíbe culturas obrigatórias.',
      'A 21 de agosto de 1962 são criados os Estudos Gerais Universitários em Angola e em Moçambique (Decreto-Lei n.º 44 530); as aulas só começam em 1963. A autonomia política das províncias é recusada pela revisão da Lei Orgânica do Ultramar em 1963; Moreira é demitido a 4 de dezembro de 1962. No Conselho Ultramarino de outubro de 1962 discutiram-se a unidade, o federalismo (um Memorial atribuído a Caetano, de fevereiro de 1962, recolhido por ordem de Salazar) e a autonomia progressiva — incluindo um estudo para dar a Cabo Verde um estatuto semelhante ao das ilhas adjacentes.',
    ],
  },
  {
    id: 'cotonang',
    category: 'Instituições e termos',
    name: 'Cotonang',
    kicker: 'Companhia Geral dos Algodões de Angola',
    aliases: ['Cotonang', 'Cotonangue'],
    paragraphs: [
      'Companhia luso-belga que explorava o algodão na Baixa do Cassange, em Malanje, através do regime de culturas obrigatórias: os cultivadores eram obrigados a semear algodão e a vender a produção a preços fixados pela companhia.',
      'Em janeiro de 1961, os cultivadores recusaram-se a semear e queimaram as sementes; a revolta foi reprimida com violência. O regime das culturas obrigatórias do algodão foi extinto em 1961 (Decreto n.º 43 639, de 2 de maio, e reorganização dos institutos do algodão em agosto).',
      'Ver também [[cassanje|Baixa do Cassange]] e [[reformas62|as reformas de Moreira]].',
    ],
  },
  {
    id: 'upa',
    category: 'Instituições e termos',
    name: 'UPA, FNLA e GRAE',
    kicker: 'Movimentos nacionalistas de Angola',
    aliases: ['UPA', 'FNLA', 'GRAE', 'União das Populações de Angola'],
    paragraphs: [
      'A União das Populações de Angola (UPA), de [[roberto|Holden Roberto]], foi fundada nos anos 50 entre os exilados no Congo e tinha bases no Congo-Léopoldville. A 15 de março de 1961 lançou ataques coordenados a fazendas e povoações do Norte de Angola.',
      'A 27 de março de 1962, a UPA fundiu-se com outros grupos e deu origem à Frente Nacional de Libertação de Angola (FNLA); a 5 de abril de 1962 foi anunciado o Governo Revolucionário de Angola no Exílio (GRAE), com Holden Roberto como primeiro-ministro.',
      'A FNLA rivalizava com o [[mpla|MPLA]] pelo reconhecimento internacional e pela liderança da luta armada.',
    ],
  },
  {
    id: 'mpla',
    category: 'Instituições e termos',
    name: 'MPLA',
    kicker: 'Movimento Popular de Libertação de Angola',
    aliases: ['MPLA'],
    paragraphs: [
      'Fundado em 1956, com Agostinho Neto entre as suas principais figuras, reivindica os ataques de 4 de fevereiro de 1961 em Luanda como o início da luta armada.',
      'Em 1962 estava dividido e a reconstruir-se; tentava instalar-se nos Dembos e em Cabinda e mantinha redes em Luanda. A sua principal base externa era o Congo-Léopoldville.',
    ],
  },
  {
    id: 'paigc',
    category: 'Instituições e termos',
    name: 'PAIGC',
    kicker: 'Partido Africano para a Independência da Guiné e Cabo Verde',
    aliases: ['PAIGC'],
    paragraphs: [
      'Fundado em 1956 por [[cabral|Amílcar Cabral]] e outros nacionalistas guineenses e cabo-verdianos, com o lema «Unidade e Luta» e o objectivo de libertar a Guiné e Cabo Verde.',
      'A luta armada na Guiné começa em janeiro de 1963, com bases na Guiné-Conacri, e organiza zonas libertadas com escolas, tribunais e assembleias populares.',
    ],
  },
  {
    id: 'oit',
    category: 'Instituições e termos',
    name: 'OIT — Organização Internacional do Trabalho',
    aliases: ['OIT', 'Organização Internacional do Trabalho'],
    kicker: 'Genebra · trabalho forçado nas colónias',
    paragraphs: [
      'Em 1961, por queixa do Gana, a OIT constituiu uma Comissão de Inquérito que visitou Angola e Moçambique e apresentou relatório em fevereiro de 1962, concluindo pela existência de trabalho forçado.',
      'O Código do Trabalho Rural de 1962 foi acompanhado com atenção pela OIT, mas não foi ele que motivou o inquérito.',
    ],
  },
  {
    id: 'colunas',
    category: 'Instituições e termos',
    name: 'Colunas e picadas',
    kicker: 'A guerra no mato',
    aliases: ['colunas', 'picadas', 'coluna', 'picada'],
    paragraphs: [
      '«Coluna» é o nome dado às forças que avançam pelo interior em conjunto — infantaria, carros, artilharia e, por vezes, cavalaria — ao longo de estradas e caminhos abertos no mato.',
      '«Picada» é o caminho aberto no mato, muitas vezes por bulldozers ou à catana, que liga povoações e postos. Sem picadas e sem guias locais, as colunas perdem-se e as emboscadas da guerrilha tornam-se mais fáceis.',
    ],
  },
  {
    id: 'sanzalas',
    category: 'Instituições e termos',
    name: 'Sanzalas e aldeamentos',
    kicker: 'Povoações rurais de Angola',
    aliases: ['sanzalas', 'sanzala', 'aldeamentos'],
    paragraphs: [
      '«Sanzala» é o nome dado às povoações rurais africanas em Angola — casas de adobe ou palha, organizadas em torno da família alargada e da autoridade tradicional do soba.',
      'Durante a guerra, o Exército procurou concentrar populações em «aldeamentos» vigiados, para as separar da guerrilha. A medida protegia algumas povoações e arrancava outras às suas terras e culturas.',
    ],
  },
  {
    id: 'fuzileiros',
    category: 'Instituições e termos',
    name: 'Fuzileiros e Comandos',
    kicker: 'Forças especiais da Armada e do Exército',
    aliases: ['Fuzileiros', 'Comandos'],
    paragraphs: [
      'Os Fuzileiros (infantaria da Armada) e os Comandos do Exército eram tropas especiais, treinadas para golpes de mão, desembarques e operações sensíveis e de curta duração.',
      'Não estavam vocacionados para a acção psicológica junto das populações — essa era mais próxima do trabalho do Exército e da Força Aérea (transporte, ligação e apoio às povoações).',
    ],
  },
  {
    id: 'aide',
    category: 'Pessoas',
    name: 'Dr. Nuno de Vasconcelos',
    kicker: 'Chefe de Gabinete · personagem ficcional',
    paragraphs: [
      'Jovem jurista de Coimbra, chefe de gabinete do Presidente do Conselho neste jogo. Organiza as audiências, leva os processos ao despacho e traz as notícias do dia.',
      'Não existe na documentação histórica: é uma personagem de ficção criada para dar rosto ao trabalho quotidiano do gabinete.',
    ],
    fiction: 'Personagem inteiramente ficcional. Qualquer semelhança com pessoas reais é coincidência.',
  },
  {
    id: 'secretary',
    category: 'Pessoas',
    name: 'D. Helena de Sousa',
    kicker: 'Secretária particular · personagem ficcional',
    paragraphs: [
      'Secretária particular do gabinete há mais de dez anos. Conhece os horários do Presidente do Conselho, os telefonemas que não passam e os processos que esperam.',
      'É uma personagem de ficção, sem fotografia: o retrato é uma ilustração sem crédito de fotógrafo, como manda a regra do jogo para o que não é histórico.',
    ],
    fiction: 'Personagem inteiramente ficcional.',
  },
  {
    id: 'tavares',
    category: 'Pessoas',
    name: 'Álvaro da Silva Tavares',
    kicker: 'Governador-Geral de Angola · 1960–1961',
    paragraphs: [
      'Governador-Geral de Angola desde janeiro de 1960, sucedido em junho de 1961 pelo general Venâncio Deslandes. Governou o início da guerra no Norte, com meios militares escassos e estradas por abrir.',
    ],
    fiction: 'As cartas e pedidos atribuídos a Silva Tavares neste jogo são ficção histórica construída sobre a situação documentada de Angola em 1961.',
  },
  {
    id: 'deslandes',
    category: 'Pessoas',
    name: 'Venâncio Augusto Deslandes',
    kicker: 'Governador-Geral e Comandante-Chefe de Angola · 1961–1962',
    paragraphs: [
      'General, governador-geral e comandante-chefe de Angola a partir de junho de 1961. Declarou concluídas as operações militares no Norte em outubro de 1961 e foi exonerado em setembro de 1962, depois de conflitos com o Ministro do Ultramar.',
    ],
    fiction: 'Os pedidos e as cartas que lhe são atribuídos são ficção histórica.',
  },
  {
    id: 'mendes',
    category: 'Pessoas',
    name: 'Capitão Álvaro Mendes',
    kicker: 'Oficial do Exército em Angola · personagem ficcional',
    paragraphs: [
      'Capitão de 31 anos, natural da Guarda, oficial de caçadores no Norte de Angola. Escreve ao Presidente do Conselho quando lhe parece que a guerra que os livros contam não é a que ele vive.',
      'É a voz dos homens que executam as decisões de Lisboa: pede helicópteros, guias, estradas, e lembra que os números têm nomes.',
    ],
    fiction: 'Personagem inteiramente ficcional. Qualquer semelhança com pessoas reais é coincidência.',
  },
  {
    id: 'mbala',
    category: 'Pessoas',
    name: 'Dr. Joaquim Mbala',
    kicker: 'Professor primário em Malanje · personagem ficcional',
    paragraphs: [
      'Professor primário em Malanje, 38 anos, formado pela escola do magistério primário. Pede escolas, livros e ordenados para professores; acredita que ensinar a ler é a única coisa que ainda não está do lado de lá.',
      'É a face angolana da promessa de educação e cidadania que o regime dizia querer cumprir.',
    ],
    fiction: 'Personagem inteiramente ficcional.',
  },
  {
    id: 'padre',
    category: 'Pessoas',
    name: 'Padre Manuel Torres',
    kicker: 'Missionário no Norte de Angola · personagem ficcional',
    paragraphs: [
      'Missionário católico no Norte, entre Uíge e a fronteira do Congo, responsável por três missões e pelas sanzalas em volta. Pede telhados, medicamentos e protecção para as populações.',
      'Não faz política: faz contas à fome, ao medo e ao quinino que falta.',
    ],
    fiction: 'Personagem inteiramente ficcional.',
  },
  {
    id: 'anacleto',
    category: 'Pessoas',
    name: 'Anacleto Bento',
    kicker: 'Agricultor português no Uíge · personagem ficcional',
    paragraphs: [
      'Lavrador português no Uíge, 48 anos, ex-sargento do Exército. Pede armas para as milícias de autodefesa dos colonos depois dos ataques de março de 1961.',
      'É a voz dos colonos do Norte: quem ficou, quem se armou, quem embarcou para Luanda.',
    ],
    fiction: 'Personagem inteiramente ficcional.',
  },
  {
    id: 'aida',
    category: 'Pessoas',
    name: 'D. Aida Ramalho',
    kicker: 'Mãe de um universitário convocado · personagem ficcional',
    paragraphs: [
      'Mãe de Manuel Ramalho, 19 anos, estudante de Direito em Coimbra convocado para o contingente de 1961. Escreve ao Presidente do Conselho a pedir que o filho possa acabar o ano.',
      'Não é política, como ela diz: é mãe. Representa as famílias que pagam a guerra em cartas.',
    ],
    fiction: 'Personagem inteiramente ficcional.',
  },
  {
    id: 'lobo',
    category: 'Pessoas',
    name: 'Dr. Armando Lobo',
    kicker: 'Inspector da PIDE · personagem ficcional',
    paragraphs: [
      'Inspector da polícia política, 44 anos, responsável pela rede de informadores em Luanda e no Norte. Pede verbas para escutas e informadores: «com ela, podemos prender antes».',
      'A sua eficácia mede-se em ordens cumpridas e em inocentes detidos.',
    ],
    fiction: 'Personagem inteiramente ficcional.',
  },
  {
    id: 'silvino',
    category: 'Pessoas',
    name: 'Silvino Silvério Marques',
    kicker: 'Governador-Geral de Angola · 1962–1966',
    paragraphs: [
      'Coronel (depois general) Silvino Silvério Marques foi nomeado Governador-Geral e Alto-Comissário de Angola a 4 de Outubro de 1962, tomou posse a 24 de Outubro e chegou a Angola a 5 de Novembro, no contexto da sucessão de Deslandes; permaneceu no cargo até Outubro de 1966.',
      'Governou a consolidação militar no Norte e o arranque dos aldeamentos e campos de cultivo. As suas cartas e pedidos neste jogo são ficção histórica construída sobre a situação documentada de 1963.',
    ],
    fiction: 'Diálogo e correspondência ficcionados a partir do cargo e do contexto documentado; não há registo documental destas cartas.',
  },
  {
    id: 'vasco',
    category: 'Pessoas',
    name: 'Vasco António Martins Rodrigues',
    kicker: 'Governador-Geral da Guiné · 1962–1964',
    paragraphs: [
      'Capitão-de-mar-guerra, Governador-Geral da Guiné de 1962 a Maio de 1964, quando foi substituído juntamente com o comandante-chefe Brigadeiro Fernando Louro de Sousa pelo Brigadeiro Arnaldo Schulz, que reuniu os dois cargos.',
      'Governou a província quando a luta armada do PAIGC ali começou, com o ataque ao quartel de Tite em 23 de Janeiro de 1963. Os seus pedidos e cartas neste jogo são ficção histórica.',
    ],
    fiction: 'Diálogo e correspondência ficcionados; a biografia e as datas de governo são documentadas.',
  },
  {
    id: 'emilia',
    category: 'Pessoas',
    name: 'D. Emília Pais',
    kicker: 'Governanta da residência de São Bento · personagem ficcional',
    paragraphs: [
      'Governanta da casa de São Bento, 61 anos, natural do Ribatejo. Mantém a casa pequena do Presidente do Conselho, cozinha, conhece-lhe os horários e é a primeira a notar quando ele não janta.',
      'É a voz da vida doméstica de Salazar: a sopa que esfria, a luz acesa até de madrugada, a mesa posta para mais do que um lugar.',
    ],
    fiction: 'Personagem inteiramente ficcional. A austeridade e a vida solitária de Salazar são documentadas; a governanta, não.',
  },
  {
    id: 'guedes',
    category: 'Pessoas',
    name: 'Dr. Antero Guedes',
    kicker: 'Médico e antigo colega de Coimbra · personagem ficcional',
    paragraphs: [
      'Médico do Fundão, 70 anos, antigo companheiro de Coimbra. Trata de Salazar desde os tempos de estudante e é dos poucos que lhe falam sem cerimónia — e que o tratam pelo nome.',
      'Insiste em consultas, passeios ao amanhecer e menos horas de gabinete. Salazar ouve-o com a paciência que dá aos amigos antigos e não lhe promete nada.',
    ],
    fiction: 'Personagem inteiramente ficcional. Qualquer semelhança com pessoas reais é coincidência.',
  },
  {
    id: 'rebelo',
    category: 'Pessoas',
    name: 'Sr. Joaquim Rebelo',
    kicker: 'Motorista do Presidente do Conselho · personagem ficcional',
    paragraphs: [
      'Motorista de São Bento há quase trinta anos, 58 anos, natural de Vila Franca de Xira. Discreto, pontual, conhece Lisboa rua por rua e nunca comenta o que ouve dentro do automóvel.',
      'Em agosto de 1962 pede para passar o volante a outro e voltar à sua terra — «é a idade», diz. Quem fica lhe com o volante fica também com o silêncio da casa.',
    ],
    fiction: 'Personagem inteiramente ficcional. Salazar tinha motoristas ao serviço do Estado; este, a sua história e o seu pedido são ficção.',
  },
  {
    id: 'guine',
    category: 'Cronologia e lugares',
    name: 'A Guiné',
    kicker: 'Província da Guiné · segunda frente, 1963',
    paragraphs: [
      'Província pequena e plana, atravessada por rios e bolanhas, com fronteira aberta para a Guiné-Conacri, onde o PAIGC tinha as suas bases. Em Janeiro de 1963, com o ataque ao quartel de Tite, abriu-se ali a segunda frente da guerra.',
      'Bissau, Bolama e Catió eram os principais centros portugueses. A província tinha pouco mais de cinco mil homens no início de 1963 e cerca de nove mil e seiscentos no fim do ano; os rios e as bolanhas tornaram-se a chave da defesa e da infiltração.',
    ],
  },
  {
    id: 'tite',
    category: 'Cronologia e lugares',
    name: 'Tite e o início da guerra na Guiné',
    kicker: '23 de Janeiro de 1963',
    paragraphs: [
      'O ataque do PAIGC ao quartel de Tite, a sul de Bissau, em 23 de Janeiro de 1963, marcou o início da luta armada na Guiné. O ataque não foi uma surpresa completa: a província era pequena, inundável e vulnerável à infiltração a partir da Guiné-Conacri.',
    ],
  },
  {
    id: 'oua',
    category: 'Instituições e termos',
    name: 'Organização da Unidade Africana',
    kicker: 'Adis Abeba · 25 de Maio de 1963',
    paragraphs: [
      'Fundada em Adis Abeba a 25 de Maio de 1963 por 32 Estados africanos independentes. O seu Comité de Libertação, sediado em Dar es Salaam, tornou-se o principal canal africano de reconhecimento, dinheiro e armas para os movimentos de libertação.',
    ],
  },
  {
    id: 'resolucao-183',
    category: 'Instituições e termos',
    name: 'Resoluções 180 e 183 do Conselho de Segurança',
    kicker: '31 de Julho e 11 de Dezembro de 1963',
    paragraphs: [
      'A Resolução 180 (31 de Julho de 1963, 8 votos a favor e 3 abstenções) afirma que a tese das províncias ultramarinas é contrária à Carta e pede aos Estados que se abstenham de prestar assistência, incluindo vendas de armas. A Resolução 183 (11 de Dezembro de 1963, 10–0–1, França abstenha-se) deplora o fracasso dos contactos, reafirma a autodeterminação, apela a uma amnistia e pede relatório até 1 de Junho de 1964.',
    ],
  },
  {
    id: 'schulz',
    category: 'Pessoas',
    name: 'Arnaldo Schulz',
    kicker: 'Governador-Geral e Comandante-Chefe da Guiné · 1964–1968',
    paragraphs: [
      'Brigadeiro (depois general), tomou posse em Bissau a 20 de Maio de 1964 como Governador-Geral e Comandante-Chefe da Guiné, substituindo o Governador Vasco Rodrigues e o comandante-chefe Brigadeiro Fernando Louro de Sousa e reunindo os dois cargos. Ficou até Maio de 1968, quando foi substituído por Spínola.',
      'O seu governo na Guiné ficou associado à quadrícula, à protecção das populações e aos aldeamentos. Os seus pedidos e cartas neste jogo são ficção histórica construída sobre a situação documentada.',
    ],
    fiction: 'Diálogo e correspondência ficcionados; a biografia e as datas de governo são documentadas.',
  },
  {
    id: 'almeida',
    category: 'Pessoas',
    name: 'José Augusto da Costa Almeida',
    kicker: 'Governador-Geral de Moçambique · 1964–1968',
    paragraphs: [
      'Governador-Geral de Moçambique a partir de 1964, sucedendo ao contra-almirante Sarmento Rodrigues, e até 1968. Governou a província quando a FRELIMO abriu a terceira frente em Cabo Delgado e no Niassa (Setembro de 1964).',
      'A correspondência e os pedidos que lhe são atribuídos neste jogo são ficção histórica; as datas de governo e o contexto são documentados.',
    ],
    fiction: 'Diálogo e correspondência ficcionados a partir do cargo e do contexto documentado.',
  },
  {
    id: 'amelia',
    category: 'Pessoas',
    name: 'D. Amélia Mucavele',
    kicker: 'Professora primária em Cabo Delgado · personagem ficcional',
    paragraphs: [
      'Professora primária em Chai, Cabo Delgado, 34 anos, onde a guerra em Moçambique começou em Setembro de 1964. Pede telhado, livros e uma segunda professora para as crianças que ficaram.',
      'É a voz das populações do Norte de Moçambique, entre a FRELIMO e o Exército português: gente que não escolheu a guerra e que ainda quer uma escola com telhado.',
    ],
    fiction: 'Personagem inteiramente ficcional. Qualquer semelhança com pessoas reais é coincidência.',
  },
  {
    id: 'mocambique',
    category: 'Cronologia e lugares',
    name: 'Moçambique',
    kicker: 'Província de Moçambique · terceira frente, 1964',
    paragraphs: [
      'Província portuguesa na África Oriental, com o Norte separado do resto pelo rio Messalo e do estrangeiro pela Tanzânia e pelo Niassa; a independência da Zâmbia (24 de Outubro de 1964) abriu Tete e o Niassa à infiltração.',
      'A 25 de Setembro de 1964, com ataques a Cóbue e a Chai, a FRELIMO abriu a terceira frente da guerra. O planalto dos Macondes, em Cabo Delgado, tornou-se o principal teatro.',
    ],
  },
  {
    id: 'frelimo',
    category: 'Instituições e termos',
    name: 'FRELIMO',
    kicker: 'Frente de Libertação de Moçambique · fundada em 1962',
    paragraphs: [
      'Frente de Libertação de Moçambique, fundada em 1962 e dirigida por Eduardo Mondlane. Com bases na Tanzânia, abriu a luta armada em Moçambique na noite de 24 para 25 de Setembro de 1964, com ataques a Cóbue (Niassa) e a Chai (Cabo Delgado); a data oficial é 25 de Setembro.',
      'Evitava as grandes batalhas e procurava manter junto de si a população do planalto dos Macondes, enquanto o Exército português tentava vencer por fogo e mobilidade.',
    ],
  },
  {
    id: 'tridente',
    category: 'Cronologia e lugares',
    name: 'Operação Tridente',
    kicker: 'Guiné · 14 de Janeiro — 24 de Março de 1964',
    paragraphs: [
      'Ofensiva convencional tripartida sobre as ilhas de Caiar, Como e Catungo, na Guiné, comandada pelo tenente-coronel Fernando Cavaleiro e organizada pelo Brigadeiro Louro de Sousa. Cerca de mil e cem homens, o Batalhão de Cavalaria 490 (BCav 490), fuzileiros, pára-quedistas, artilharia, aviação e Marinha.',
      'As ilhas foram reconquistadas ao fim de setenta e um dias, com nove mortos e quarenta e sete feridos portugueses e setenta e seis guerrilheiros mortos segundo os relatórios portugueses. Quando a maior parte da força se retirou, o PAIGC regressou; foi o aviso das limitações das operações convencionais na Guiné.',
    ],
  },
  {
    id: 'aguia',
    category: 'Cronologia e lugares',
    name: 'Operação Águia',
    kicker: 'Moçambique · 2 de Julho — 6 de Setembro de 1965',
    paragraphs: [
      'Operação do Agrupamento 23 (BCaç 558 e BCaç de Nampula, com artilharia e aviação) no planalto dos Macondes, entre o Rovuma e o Messalo, em Cabo Delgado, conduzida em fases de nomadização.',
      'A FRELIMO evitou a batalha, sofreu poucas baixas e manteve a população; no fim, os portugueses guarneciam os principais postos, mas a maior parte da população do planalto estava fora do seu controlo.',
    ],
  },
  {
    id: 'orgulhosamente',
    category: 'Instituições e termos',
    name: '«Orgulhosamente sós»',
    kicker: 'Discurso de 18 de Fevereiro de 1965',
    paragraphs: [
      'Na posse da direcção da União Nacional, Salazar afirmou: «os portugueses europeus e africanos combatemos sem espectáculo e sem alianças, orgulhosamente sós». Referiu o esforço de defesa de três milhões e meio de contos por ano, mais centenas de milhares das províncias, e os quatro anos de luta.',
      'A frase tornou-se o resumo da política externa portuguesa no auge do isolamento: sem aliados de peso, sem negociação com a ONU, com as três frentes de guerra abertas.',
    ],
  },
  {
    id: 'udi',
    category: 'Instituições e termos',
    name: 'UDI da Rodésia',
    kicker: '11 de Novembro de 1965',
    paragraphs: [
      'A declaração unilateral de independência da Rodésia por Ian Smith, a 11 de Novembro de 1965, rompeu com Londres. O Reino Unido impôs sanções e organizou a Beira patrol; Lisboa recusou aderir, mantendo aberto o corredor de Moçambique e aproximando-se de Salisbury e de Pretória.',
      'O episódio agravou o isolamento diplomático português: a aliança com Londres ficou reduzida a palavras e a Resolução 218 do Conselho de Segurança voltou a condenar Portugal.',
    ],
  },
  {
    id: 'resolucao-218',
    category: 'Instituições e termos',
    name: 'Resolução 218 do Conselho de Segurança',
    kicker: '23 de Novembro de 1965',
    paragraphs: [
      'Resolução do Conselho de Segurança da ONU sobre os territórios sob administração portuguesa, aprovada a 23 de Novembro de 1965 com sete votos a favor e quatro abstenções. Deplorou a atitude de Portugal e apelou aos Estados para que se abstivessem de prestar assistência à sua política ultramarina.',
    ],
  },
  {
    id: 'rebocho',
    category: 'Pessoas',
    name: 'Camilo Rebocho Vaz',
    kicker: 'Governador-Geral de Angola · 1966–1972',
    paragraphs: [
      'Coronel (depois general) Camilo Augusto de Miranda Rebocho Vaz foi Governador-Geral e Alto-Comissário de Angola de 27 de Outubro de 1966 a 1 de Novembro de 1972, sucedendo a Silvino Silvério Marques.',
      'Governou Angola no período da expansão da UNITA no Leste e da africanização do Exército. As suas cartas e pedidos neste jogo são ficção histórica.',
    ],
    fiction: 'Diálogo e correspondência ficcionados a partir do cargo e do contexto documentado.',
  },
  {
    id: 'spinola',
    category: 'Pessoas',
    name: 'António de Spínola',
    kicker: 'Governador-Geral e Comandante-Chefe da Guiné · 1968–1973',
    paragraphs: [
      'Brigadeiro (depois general), nomeado a 2 de Maio de 1968 Governador-Geral e Comandante-Chefe da Guiné; tomou posse em Lisboa a 20 de Maio e chegou a Bissau a 24 de Maio, substituindo Arnaldo Schulz. Ficou na Guiné até 6 de Agosto de 1973.',
      'Na Guiné procurou combinar acção militar com contacto com as populações e tropas locais, e mais tarde defendeu uma solução política e federalista para o Ultramar. Em 1974 seria Presidente da Junta de Salvação Nacional. Os seus pedidos e falas neste jogo são ficção histórica.',
    ],
    fiction: 'Diálogo e correspondência ficcionados a partir da biografia e do contexto documentados.',
  },
  {
    id: 'unita',
    category: 'Instituições e termos',
    name: 'UNITA',
    kicker: 'União Nacional para a Independência Total de Angola · 1966',
    paragraphs: [
      'Fundada em Março de 1966 em Tchocué do Muangai, no Moxico, por Jonas Savimbi e dissidentes da FNLA e do MPLA; a PIDE registou a sua criação a 11 de Abril de 1966.',
      'Com base no Leste de Angola e apoio entre as populações ovimbundu, tornou-se o terceiro movimento da luta armada angolana, ao lado da FNLA e do MPLA.',
    ],
  },
  {
    id: 'cheias1967',
    category: 'Cronologia e lugares',
    name: 'As cheias de Novembro de 1967',
    kicker: 'Lisboa · 25 e 26 de Novembro de 1967',
    paragraphs: [
      'Chuvas torrenciais na noite de 25 para 26 de Novembro de 1967 provocaram cheias catastróficas na região de Lisboa: 462 mortos oficiais, talvez até setecentos, e cerca de vinte mil casas destruídas.',
      'Estudantes de Lisboa organizaram brigadas de socorro e foram depois perseguidos pelo regime — um episódio marcante de radicalização da juventude universitária.',
    ],
  },
  {
    id: 'mar-verde',
    category: 'Cronologia e lugares',
    name: 'Operação Mar Verde',
    kicker: 'Conacri · 21–22 de Novembro de 1970',
    paragraphs: [
      'Raid anfíbio português contra Conacri, com fuzileiros e dissidentes guineenses, para derrubar Sékou Touré, neutralizar o PAIGC e libertar 26 prisioneiros portugueses.',
      'Os prisioneiros foram libertados, mas Touré sobreviveu e Cabral estava fora do País; a OUA e a ONU condenaram Portugal (Resolução 290, 8 de Dezembro de 1970).',
    ],
  },
  {
    id: 'no-gordio',
    category: 'Cronologia e lugares',
    name: 'Operação Nó Górdio',
    kicker: 'Moçambique · 1 de Julho — 6 de Agosto de 1970',
    paragraphs: [
      'A maior operação da guerra, comandada por Kaúlza de Arriaga no planalto dos Macondes: mais de oito mil homens, comandos, pára-quedistas, fuzileiros, artilharia e aviação.',
      'As três principais bases da FRELIMO foram encontradas abandonadas; a guerrilha recuou para Tete e o planalto ficou sem população. Vitória política e mediática, militarmente inconclusiva.',
    ],
  },
  {
    id: 'wiriyamu',
    category: 'Cronologia e lugares',
    name: 'Wiriyamu',
    kicker: 'Tete · 16 de Dezembro de 1972',
    paragraphs: [
      'Represália das forças portuguesas contra povoações do distrito de Tete (Wiriyamu, Chawola, Joawo e outras), com um número de mortos estimado entre cerca de 150 e 400 segundo os missionários.',
      'O caso foi ocultado até 10 de Julho de 1973, quando o jornal britânico The Times publicou as denúncias dos missionários; o escândalo internacional marcou o fim do regime.',
    ],
  },
  {
    id: 'lei-3-71',
    category: 'Instituições e termos',
    name: 'Lei n.º 3/71 e a autonomia progressiva',
    kicker: '16 de Agosto de 1971',
    paragraphs: [
      'Revisão constitucional de 1971 que introduziu o princípio da «autonomia progressiva das províncias ultramarinas», rejeitando todas as propostas da Ala Liberal (eleição directa do Presidente, liberdades públicas, reforma da imprensa).',
    ],
  },
  {
    id: '25-abril',
    category: 'Cronologia e lugares',
    name: 'O 25 de Abril de 1974',
    kicker: 'Lisboa · 25 de Abril de 1974',
    paragraphs: [
      'Golpe militar do Movimento das Forças Armadas que derrubou o Estado Novo e entregou o poder à Junta de Salvação Nacional. A Lei 7/74 (27 de Julho) abriu caminho à independência das províncias; Argel (26 de Agosto, com o PAIGC) e Lusaka (7 de Setembro, com a FRELIMO) negociaram a descolonização.',
    ],
    media: [
      { label: 'RTP Ensina — recursos educativos sobre o 25 de Abril', url: 'https://ensina.rtp.pt/', credit: 'RTP · ligação externa, com crédito' },
    ],
  },
  {
    id: 'declaracao-1963',
    category: 'Cronologia e lugares',
    name: 'A declaração de 12 de Agosto de 1963',
    kicker: 'Rádio e imprensa · «Portugal não está para venda»',
    paragraphs: [
      'Na declaração ao País de 12 de Agosto de 1963, Salazar afirmou que «Portugal não está para venda» e que Angola era «uma criação portuguesa». Do mesmo passo, admitiu que o povo português se poderia pronunciar «em acto solene e público» sobre a política ultramarina — a semente de uma consulta nacional.',
    ],
    media: [
      {
        label: 'RTP — Descolonização Portuguesa: «As razões de uma política ultramarina: dois discursos» (Salazar, 12 de Agosto de 1963)',
        url: 'https://media.rtp.pt/descolonizacaoportuguesa/pecas/as-razoes-de-uma-politica-ultramarina-dois-discursos/',
        credit: 'RTP · citação e ligação externa, com crédito · sem reprodução de vídeo ou áudio sem licença',
      },
    ],
  },
  {
    id: 'rtp-arquivos',
    category: 'Instituições e termos',
    name: 'RTP Arquivos e o uso de imagens com crédito',
    kicker: 'Arquivo audiovisual público · termos de utilização',
    paragraphs: [
      'A RTP Arquivos disponibiliza o arquivo histórico da rádio e da televisão pública, incluindo discursos, noticiários e imagens da Guerra Colonial. A consulta é pública, mas a reprodução de imagens e sons em novos conteúdos — vídeos, séries, jogos — exige autorização prévia e licenciamento junto da RTP (arquivo@rtp.pt).',
      'A tabela de preços prevê licenças comerciais de Internet/Webcasting (3 anos, vários países, a partir de 400 €/minuto de televisão, mais custos de arquivo) e licenças não comerciais limitadas a visionamento privado e em circuito fechado. Os termos da RTP admitem ainda o direito de citação — excertos curtos, com origem, autor e data claramente identificados — e proíbem a reprodução sem consentimento. Neste jogo usam-se apenas referências e ligações externas creditadas, sem incorporar ficheiros de vídeo ou áudio da RTP.',
    ],
    media: [
      { label: 'RTP Arquivos — portal do arquivo audiovisual', url: 'https://arquivos.rtp.pt/', credit: 'RTP · ligação externa, com crédito' },
      { label: 'RTP Arquivos — tabela de preços de licenciamento', url: 'https://arquivos.rtp.pt/tabela-de-precos/', credit: 'RTP · ligação externa' },
      { label: 'RTP Arquivos — termos e condições gerais', url: 'https://arquivos.rtp.pt/termos-condicoes-gerais/', credit: 'RTP · ligação externa' },
    ],
  },
  {
    id: 'monarquia',
    category: 'Instituições e termos',
    name: 'Monárquicos e a Causa do Rei',
    kicker: 'Restauracionismo · 1910–1974',
    paragraphs: [
      'A monarquia portuguesa foi derrubada pela revolução republicana de 5 de Outubro de 1910. Nos decénios seguintes, os monárquicos dividiram-se entre integralistas, que sonhavam com um Estado corporativo e católico, e monárquicos liberais, próximos da oposição democrática. O Estado Novo, sendo uma república, tolerou círculos monárquicos e usou parte do seu imaginário.',
      'Nos anos sessenta, a Causa do Rei continuava minoritária, mas tinha dinheiro, imprensa própria e amigos em alguns quartéis. Quando a autoridade do regime vacilava ou a sucessão de Salazar se abria, voltava a circular a ideia de uma restauração «por cima» dos partidos, como saída para o impasse. No jogo, a corrente dos monárquicos pode abrir um acontecimento alternativo: a Causa do Rei como árbitro da crise.',
    ],
    aliases: ['Causa do Rei', 'restauracionistas'],
  },
  {
    id: 'nacionalistas',
    category: 'Instituições e termos',
    name: 'Nacionalistas e integralismo',
    kicker: 'A direita radical · do Integralismo Lusitano à Liga da Nação',
    paragraphs: [
      'O Integralismo Lusitano, fundado em 1914, foi o principal movimento monárquico-corporativo português e influenciou sectores do Estado Novo, sobretudo na juventude e na concepção do Ultramar. Depois de 1934, os integralistas dividiram-se entre os que se acomodaram ao regime e os que continuaram a sonhar com uma direita revolucionária.',
      'Nos anos sessenta e setenta, franjas nacionalistas radicais — oficiais descontentes, antigos integralistas e jovens da União Nacional — reagiram a qualquer abertura política ou negociação no Ultramar com a linguagem da «entrega» e da «traição». Quando o regime parecia ceder, podiam organizar-se em ligas de rua e pressionar o Governo pela direita.',
    ],
    aliases: ['integralismo', 'Liga da Nação'],
  },
  {
    id: 'catolicos',
    category: 'Instituições e termos',
    name: 'Católicos: hierarquia e consciência',
    kicker: 'Igreja, missões e a guerra colonial',
    paragraphs: [
      'A Igreja Católica foi um dos pilares do Estado Novo: a Concordata de 1940, o ensino religioso e as missões no Ultramar ligaram hierarquia e regime. Mas a guerra colonial dividiu os católicos. Bispos e missionários denunciaram massacres e abusos; católicos progressistas, estudantes e operários exigiram liberdade e paz; parte do clero do Norte manteve-se ao lado do Governo.',
      'Quando a repressão atingia estudantes, padres ou jornais católicos, crescia uma corrente católica autónoma que já não se deixava ler apenas pela hierarquia. Procissões, abaixo-assinados e homilias podiam tornar-se a voz pública de quem pedia o fim da guerra — e obrigar o Governo a escolher entre dialogar ou proibir.',
    ],
    aliases: ['católicos progressistas'],
  },
  {
    id: 'africanistas',
    category: 'Instituições e termos',
    name: 'Colonos e africanistas',
    kicker: 'Os portugueses do Ultramar · interesses e medos',
    paragraphs: [
      'Chamava-se africanistas aos colonos brancos de Angola e Moçambique, aos comerciantes e industriais ligados ao Ultramar e aos funcionários que faziam carreira nas províncias. Para muitos, o Ultramar não era uma questão de doutrina: era a terra onde tinham nascido os filhos, onde tinham casas, fazendas e negócios.',
      'A partir dos anos sessenta, as associações de colonos e a imprensa provincial reagiram com desconfiança a reformas, autonomia e negociações. Quando Lisboa parecia disposta a ceder, os colonos falavam de traição e prometiam resistir; quando o Governo cedia à pressão, a sua autoridade e a palavra dada ficavam em causa.',
    ],
    aliases: ['africanistas'],
  },
  {
    id: 'oposicao-democratica',
    category: 'Instituições e termos',
    name: 'Republicanos, democratas e socialistas',
    kicker: 'A oposição ao Estado Novo · 1961–1974',
    paragraphs: [
      'A oposição ao Estado Novo era um mosaico: republicanos liberais e monárquicos democratas, católicos progressistas, estudantes, socialistas e o PCP clandestino, além dos movimentos de libertação nas províncias. A censura, a PIDE e as eleições sem liberdade mantinham-nos divididos, mas a guerra, a emigração e o cansaço aproximavam-nos.',
      'Em momentos de crise, a oposição tentava falar com uma só voz — programas comuns, frentes democráticas, listas únicas — e era então que o Governo tinha de escolher entre tolerar, dialogar ou reprimir. Cada uma dessas escolhas mudava o equilíbrio entre reforma e revolução.',
    ],
    aliases: ['Frente Democrática'],
  },
  {
    id: 'prec',
    category: 'Cronologia e lugares',
    name: 'PREC — Processo Revolucionário Em Curso',
    kicker: '1974–1976 · entre a revolução e a Constituição',
    paragraphs: [
      'O PREC designa o período revolucionário aberto pelo 25 de Abril de 1974 e fechado politicamente com o 25 de Novembro de 1975 e a Constituição de 1976. Em sentido amplo vai de Abril de 1974 à entrada em vigor da Constituição, a 25 de Abril de 1976; em sentido restrito, é a fase radical que começa depois do 11 de Março de 1975, atinge o auge no Verão Quente e termina com o 25 de Novembro de 1975.',
      'Marcam-no a crise de Spínola de 28 de Setembro de 1974, a sua demissão da Presidência a 30 de Setembro, a tentativa de golpe de 11 de Março de 1975, as nacionalizações da banca e da indústria, o Conselho da Revolução, a eleição da Assembleia Constituinte a 25 de Abril de 1975, a descolonização, a violência política do Verão Quente, o 25 de Novembro e a Constituição de 1976. O jogo trata este período como Livro VI, com as suas próprias correntes e acontecimentos alternativos.',
    ],
    aliases: ['Processo Revolucionário Em Curso'],
  },
  {
    id: 'onze-marco',
    category: 'Cronologia e lugares',
    name: 'O 11 de Março de 1975',
    kicker: 'O golpe falhado e a radicalização da revolução',
    paragraphs: [
      'Na madrugada de 11 de Março de 1975, militares ligados ao antigo Presidente Spínola tentaram um golpe de estado: pára-quedistas atacaram o Regimento de Artilharia Ligeira 1, em Lisboa. A tentativa falhou após horas de tensão e negociações; Spínola refugiou-se em Espanha e foi expulso das Forças Armadas a 25 de Março.',
      'Nos dias seguintes, a mobilização popular e do MFA acelerou a radicalização: a 14 de Março foram nacionalizadas a banca (Decreto-Lei 132-A/75) e criados o Conselho da Revolução e a Assembleia do MFA (Lei 5/75). A esquerda ganhou força; o Governo de Vasco Gonçalves aproximou-se do PCP e das comissões de trabalhadores.',
    ],
    aliases: ['11 de Março'],
  },
  {
    id: 'constituinte-1975',
    category: 'Cronologia e lugares',
    name: 'A Assembleia Constituinte de 1975',
    kicker: '25 de Abril de 1975 · 91,7% de afluência',
    paragraphs: [
      'A 25 de Abril de 1975, um ano depois da revolução, os portugueses elegeram livremente a Assembleia Constituinte: 91,7% de afluência, a maior da história portuguesa. O PS obteve 37,9% dos votos, o PPD 26,4%, o PCP 12,5%, o CDS 7,6%, o MDP 4,1% e a UDP 0,7%.',
      'O resultado desmentiu tanto quem dizia que o País era comunista como quem o dizia reaccionário: a maioria dos eleitores escolheu partidos da esquerda moderada e do centro-direita. A Assembleia Constituinte abriu em Junho de 1975 e aprovou a Constituição a 2 de Abril de 1976.',
    ],
    aliases: ['Assembleia Constituinte'],
  },
  {
    id: 'verao-quente',
    category: 'Cronologia e lugares',
    name: 'O Verão Quente e a violência política',
    kicker: '1975 · atentados, marchas e mortos',
    paragraphs: [
      'No Verão de 1975, sobretudo no Norte e no Centro, multiplicaram-se ataques e atentados contra sedes do PCP, de partidos de esquerda e de jornais, atribuídos a grupos anticomunistas clandestinos como o ELP, o MDLP e o Movimento Maria da Fonte — sem comando único comprovado, embora com complicitidades locais e apoio de sectores do clero e do estrangeiro. A violência foi assimétrica: um estudo ligado ao PCP contou 405 actos de terrorismo de extrema-direita entre Maio de 1975 e Março de 1976, mais de 70% no Norte; outras contagens falam de 453 actos registados pela polícia judiciária militar em 1976 e de 566 actos politicamente violentos entre Maio de 1975 e Abril de 1977, com mais de dez mortos.',
      'Entre os casos mortais documentados contam-se Aveiro (18 de Julho de 1975), Guimarães (23 de Julho), Famalicão (3 de Agosto) e Fafe (7 de Agosto). Houve também violência de extrema-esquerda, ocupações e represálias, e violência das forças do Estado. Os números variam consoante as fontes e devem ser lidos como estimativas; a atribuição de cada atentado continua, em muitos casos, contestada.',
    ],
    aliases: ['Verão Quente'],
  },
  {
    id: '25-novembro',
    category: 'Cronologia e lugares',
    name: 'O 25 de Novembro de 1975',
    kicker: 'A tentativa de golpe da esquerda militar',
    paragraphs: [
      'A 25 de Novembro de 1975, cerca de mil pára-quedistas de Tancos ocuparam a Região Aérea de Monsanto e outras bases aéreas, numa tentativa de golpe da esquerda militar com apoio de unidades radicais e do COPCON. O Presidente Costa Gomes declarou o estado de sítio na região de Lisboa e autorizou a resposta; oficiais do Grupo dos Nove, com Ramalho Eanes entre eles, recuperaram o controlo.',
      'A tentativa falhou. Otelo Saraiva de Carvalho e Fabião foram afastados, o COPCON dissolvido a 27 de Novembro e o VI Governo Provisório retomou funções. O 25 de Novembro fechou o PREC radical e abriu o caminho à Constituição de 1976 e às eleições livres de 25 de Abril de 1976.',
    ],
    aliases: ['25 de Novembro'],
  },
  {
    id: 'constituicao-1976',
    category: 'Cronologia e lugares',
    name: 'A Constituição de 1976',
    kicker: '2 e 25 de Abril de 1976',
    paragraphs: [
      'A Constituição da República Portuguesa foi aprovada pela Assembleia Constituinte a 2 de Abril de 1976 e entrou em vigor a 25 de Abril de 1976. Consagra a democracia pluralista, o sufrágio universal, os direitos fundamentais, a separação de poderes e um Presidente eleito por sufrágio directo — e inscreve também as conquistas de Abril: nacionalizações, reforma agrária e direitos dos trabalhadores.',
      'A 25 de Abril de 1976 realizaram-se as primeiras eleições legislativas livres em cinquenta anos; o PS foi o partido mais votado e Mário Soares formou Governo. A 27 de Junho, Ramalho Eanes foi eleito Presidente da República. A descolonização completara-se: Moçambique independente a 25 de Junho de 1975, Cabo Verde a 5 de Julho, São Tomé e Príncipe a 12 de Julho, Angola a 11 de Novembro; Timor-Leste proclamou a independência a 28 de Novembro de 1975 e foi invadido pela Indonésia a 7 de Dezembro.',
    ],
    aliases: ['Constituição de 1976'],
  },
  {
    id: 'g3',
    category: 'Instituições e termos',
    name: 'Espingarda G-3',
    kicker: 'Espingarda automática de ordenança · 1961–1974',
    aliases: ['G-3', 'G3'],
    paragraphs: [
      'Espingarda automática de origem alemã (Heckler & Koch G3), de calibre 7,62×51 mm NATO, derivada da CETME espanhola e adoptada pela Bundeswehr em 1959. Portugal recebeu os primeiros lotes em 1961, designados m/961, e a partir de 1962 passou a produzi-la sob licença na Fábrica Militar de Braço de Prata, em Lisboa, onde quase 300 mil exemplares foram fabricados até 1974.',
      'Foi a arma portátil básica das forças portuguesas nas três frentes de África — Exército, Fuzileiros e Força Aérea — e só em 1965 foi oficialmente classificada «arma regulamentar». Mais pesada e de calibre mais potente do que a AK-47, com carregador de 20 munições, era considerada robusta e simples de instruir conscritos; em 1974, soldados do MFA exibiram-na com cravos, ligando-a à Revolução dos Cravos.',
    ],
  },
  {
    id: 'ak47',
    category: 'Instituições e termos',
    name: 'AK-47',
    kicker: 'Fuzil de assalto soviético · anos 60–70',
    aliases: ['AK-47', 'AK47', 'Kalashnikov'],
    paragraphs: [
      'Fuzil de assalto soviético concebido por Mikhail Kalashnikov e adoptado pelo Exército Vermelho em 1949, no calibre 7,62×39 mm. A União Soviética, os países do Pacto de Varsóvia e a China produziram e forneceram grandes quantidades deste tipo — incluindo cópias como o Type 56 chinês — a Estados aliados e a movimentos de libertação durante a Guerra Fria.',
      'Na África lusófona, o PAIGC, o MPLA e a FRELIMO usaram-no sobretudo a partir de meados dos anos 60, ao lado de carabinas SKS, PPSh e outras armas. Mais leve do que a G-3 e com carregador de 30 munições, dava mais fogo automático em combate próximo, embora tivesse menor alcance e potência; as fontes portuguesas consideram-no a arma mais comum da guerrilha. Não foi, porém, a única arma dos movimentos: no início da luta usaram-se espingardas de repetição e armas de origem diversa, e mais tarde surgiram lança-granadas RPG e outras armas pesadas.',
    ],
  },
  {
    id: 'alouette-iii',
    category: 'Instituições e termos',
    name: 'Alouette III',
    kicker: 'Helicóptero ligeiro · Sud Aviation / Aérospatiale · 1963–1974',
    aliases: ['Alouette III', 'Alouette'],
    paragraphs: [
      'Helicóptero ligeiro de origem francesa, projectado pela Sud Aviation (depois Aérospatiale, SE 3160) e usado pela Força Aérea Portuguesa a partir de 1963, ano em que chegaram a Angola os primeiros aparelhos; até 1975 foram adquiridos 142 exemplares. Podia levar cinco militares equipados ou duas macas e foi equipado com um canhão lateral de 20 mm para apoio de fogo. O Alouette II, anterior e mais pequeno, servira desde 1961 na ligação e evacuação sanitária.',
      'Apesar da vulnerabilidade a armas ligeiras e antiaéreas, o Alouette III deu às forças portuguesas uma mobilidade inédita em Angola, na Guiné e em Moçambique: heliassaltos, transporte de tropas, evacuação sanitária, reconhecimento e apoio de fogo. No jogo aparece nos golpes de mão dos fuzileiros e em operações como Nó Górdio, muitas vezes na evacuação de feridos. Para os movimentos, tornou-se um alvo frequente quando receberam armas antiaéreas, como os Strela-2 soviéticos em 1973.',
    ],
  },
  {
    id: 'puma',
    category: 'Instituições e termos',
    name: 'Puma SA-330',
    kicker: 'Helicóptero médio de transporte · Sud Aviation / Aérospatiale',
    aliases: ['Puma', 'SA-330', 'SA 330'],
    paragraphs: [
      'Helicóptero médio de transporte francês, desenvolvido pela Sud Aviation (depois Aérospatiale) como SA 330 Puma, com dois motores e capacidade para cerca de 16 a 20 militares, seis macas ou cerca de três toneladas de carga. No virar da década de 60 para 70, a Força Aérea Portuguesa recebeu treze exemplares; o primeiro voo operacional em Angola ocorreu em Outubro de 1970.',
      'Os Puma operaram sobretudo em Angola (Esquadra 94, no Norte e no Leste) e em Moçambique (a partir de 1971), em transporte de forças especiais, intercepção de colunas da guerrilha junto às fronteiras, evacuação sanitária e apoio logístico; à Guiné não chegaram durante a guerra. Mais autónomos do que os Alouette e capazes de voar de noite, eram poucos e continuavam vulneráveis a armas antiaéreas. No jogo representam o salto de mobilidade aérea português nos últimos anos do conflito.',
    ],
  },
  {
    id: 't6-texan',
    category: 'Instituições e termos',
    name: 'T-6 Texan',
    kicker: 'North American T-6 · instrução e ataque ligeiro · 1961–1974',
    aliases: ['T-6', 'T-6G', 'Texan'],
    paragraphs: [
      'Avião monomotor de treino e ataque ligeiro da North American Aviation, conhecido como T-6 Texan (Harvard nos países da Commonwealth), concebido em meados dos anos 30 e usado por dezenas de forças aéreas. A Força Aérea Portuguesa utilizou T-6 e Harvard desde finais dos anos 40; em 1961, perante a falta de meios, começou a armá-los com metralhadoras e casulos de foguetes para apoio próximo, reconhecimento armado e escolta de colunas.',
      'Operou em Angola, na Guiné e em Moçambique a partir de pistas curtas e improvisadas, muitas vezes como posto de comando aéreo ou em apoio às operações fluviais da Marinha. Era flexível e económico, mas pouco blindado e vulnerável a fogo antiaéreo; a generalização de armas como o Strela-2 soviético, a partir de 1973, reduziu a sua margem de operação. No jogo surge no apoio aos fuzileiros e nas operações aéreas de Angola e de Nó Górdio.',
    ],
  },
  {
    id: 'f86f-sabre',
    category: 'Instituições e termos',
    name: 'F-86F Sabre',
    kicker: 'North American F-86F · caça da Força Aérea · 1961–1964',
    aliases: ['F-86F', 'F-86', 'Sabre'],
    paragraphs: [
      'Caça a jacto transónico da North American Aviation, usado na Guerra da Coreia e operado por vários países da NATO. Portugal recebeu F-86F Sabre ao abrigo dos acordos de defesa com os EUA no final dos anos 50; em Agosto de 1961, depois dos primeiros ataques no norte da Guiné, destacou oito aparelhos de Monte Real para Bissalanca, na operação «Atlas».',
      'Na Guiné, onde a guerra do PAIGC começou em 1963, os F-86F foram o principal avião de combate da Força Aérea até 1964, voando em defesa aérea, reconhecimento armado e apoio de fogo com metralhadoras, bombas, foguetes e napalm. A sua presença gerou atrito com Washington, que não queria ver material do programa de ajuda militar dos EUA usado em África; em 1964, sob pressão americana, os Sabre foram retirados e substituídos sobretudo por T-6 e, mais tarde, pelos Fiat G.91.',
    ],
  },
  {
    id: 'pv2-harpoon',
    category: 'Instituições e termos',
    name: 'PV-2 Harpoon',
    kicker: 'Lockheed PV-2 · patrulha e bombardeamento ligeiro',
    aliases: ['PV-2', 'Harpoon'],
    paragraphs: [
      'Bombardeiro e avião de patrulha marítima bimotor da Lockheed (Vega PV-2 Harpoon), derivado do Ventura e concebido durante a Segunda Guerra Mundial para vigilância marítima e luta anti-submarina. A Força Aérea Portuguesa recebeu Harpoon excedentes a partir de 1954 e, em 1960, destacou os primeiros para Luanda, onde foram integrados na Esquadra 91; as torres de tiro foram retiradas e os aviões adaptados a bombardeamento táctico e apoio próximo em clima tropical.',
      'Em Angola, os PV-2 foram dos primeiros meios de reacção em 1961: bombardearam e metralharam o Dembos com napalm a partir de 1 de Julho, apoiaram colunas e fizeram reconhecimento; um PV-2 perdeu-se perto de Sanza Pombo em Junho desse ano. Também voaram na Guiné, incluindo a Operação Tridente (1964), mas o bombardeamento de forças dispersas revelou-se pouco certeiro e os aparelhos eram lentos e vulneráveis; foram perdendo protagonismo sem deixar de ser usados até aos anos 70. No jogo aparecem na Operação Viriato, na fronteira norte e no apoio aos golpes de mão de 1961–62.',
    ],
  },
  {
    id: 'b26-invader',
    category: 'Instituições e termos',
    name: 'B-26 Invader',
    kicker: 'Douglas B-26 · bombardeamento ligeiro e reconhecimento',
    aliases: ['B-26', 'Invader'],
    paragraphs: [
      'Bombardeiro ligeiro e avião de ataque bimotor da Douglas, originalmente designado A-26 Invader e mais tarde rebaptizado B-26 — distinto do Martin B-26 Marauder da Segunda Guerra Mundial. Depois de Washington recusar a venda oficial de bombardeiros, a Força Aérea Portuguesa adquiriu sete exemplares a intermediários privados em 1965; chegaram a Tancos entre Junho e Agosto desse ano e foram revistos nas OGMA.',
      'Em 1970 foram testados na Guiné e, em 1971–72, seis seguiram para Angola, onde reavivaram a Esquadra 93 na Base Aérea n.º 9, em Luanda, substituindo os F-84G em missões de reconhecimento armado, interdição e bombardeamento ligeiro. Eram poucos, já tinham mais de vinte anos de serviço e nunca tiveram papel decisivo; em 1974–75 foram abandonados em Luanda. A compra clandestina, feita fora dos circuitos oficiais, mostra as dificuldades de Portugal em obter material militar. No jogo, os B-26 representam o esforço aéreo tardio em Angola.',
    ],
  },
  {
    id: 'noratlas',
    category: 'Instituições e termos',
    name: 'Nord Noratlas',
    kicker: 'Transporte táctico · Nord 2501 / 2502',
    aliases: ['Noratlas'],
    paragraphs: [
      'Avião de transporte táctico bimotor francês da Nord Aviation (N 2501 e N 2502), concebido no final dos anos 40 e usado por França na Indochina e na Argélia e por vários países europeus. O N 2502 tinha dois pequenos reactores auxiliares nas pontas das asas para reforçar a potência na descolagem; a fuselagem em «barriga», alcunhada «barriga de ginguba» em Angola, facilitava a carga e o lançamento de pára-quedistas.',
      'A Força Aérea Portuguesa operou Noratlas desde 1960, em Angola (Esquadra 92, Luanda), em Moçambique (Esquadra 102, Beira) e na Guiné, em transporte de tropas e carga, lançamento de pára-quedistas e ligação entre os teatros e a metrópole. Nos primeiros meses de 1961 foram decisivos na evacuação de cerca de 3500 pessoas do Norte de Angola para Luanda. Desarmados e já com desenho dos anos 40, eram lentos e vulneráveis, mas a capacidade de carga e o lançamento de pára-quedistas tornaram-nos um dos principais aviões de transporte táctico portugueses até ao fim do conflito. No jogo, representam a logística e a mobilidade aérea das forças em campanha.',
    ],
  },
  {
    id: 'do27',
    category: 'Instituições e termos',
    name: 'Dornier Do 27',
    kicker: 'Ligação, observação e apoio ligeiro · Dornier',
    aliases: ['DO-27', 'Do 27', 'Dornier'],
    paragraphs: [
      'Avião ligeiro monomotor de origem alemã (Dornier Do 27), de asa alta e concebido para pistas curtas e sumárias, com trem de aterragem fixo e lugar para cerca de meia dúzia de passageiros. A Força Aérea Portuguesa adquiriu cerca de 146 exemplares, incluindo lotes excedentes da Luftwaffe, e usou-os a partir de 1961 em Angola, na Guiné e em Moçambique.',
      'Foi o «cavalo de trabalho» ligeiro da Força Aérea: ligação, observação, reconhecimento aéreo, evacuação de feridos, transporte de correio e posto de comando volante, operando muitas vezes a partir de pistas abertas junto às tropas. Alguns Do 27 foram equipados com casulos de foguetes de 37 mm para apoio de fogo ligeiro, mas o avião era lento e vulnerável a armas ligeiras e antiaéreas. No jogo surge no apoio aéreo de Nó Górdio (1970), entre os meios da Operação Santuário.',
    ],
  },
  {
    id: 'mig',
    category: 'Instituições e termos',
    name: 'MiG-17 e MiG-21',
    kicker: 'Caças a jacto soviéticos · Guerra Fria e Guiné-Conacri',
    aliases: ['MiG-17', 'MiG-21', 'MiGs', 'MiG'],
    paragraphs: [
      'Os MiG, sigla do gabinete soviético Mikoyan-Gurevich, foram dos caças a jacto mais exportados durante a Guerra Fria. O MiG-17, da geração dos anos 50, e o MiG-21, mais moderno e supersónico, foram fornecidos pela União Soviética e os seus aliados a Estados e movimentos de libertação em África e na Ásia.',
      'Na Guiné-Conacri, vizinha da Guiné portuguesa, a Força Aérea Guineense recebeu dez MiG-17F e dois MiG-15 de treino no início dos anos 60; apesar de relatórios portugueses sobre MiG-21 e pilotos do PAIGC em formação, os MiG-21 só chegaram à Guiné em 1986. Em Novembro de 1970, a Operação Mar Verde visava destruir os MiG-17 no aeroporto de Conacri, mas estes não estavam lá — teriam sido deslocados para Labé ou estavam inoperacionais — e um MiG-17 ainda sobrevoou a cidade pela manhã. No jogo, a frase «os MiG não levantam» na Operação Mar Verde reflecte esse falhanço.',
    ],
  },
  {
    id: 'nota',
    category: 'Instituições e termos',
    name: 'Nota sobre fontes e ficção',
    kicker: 'Como este livro foi escrito',
    paragraphs: [
      'Este livro dramatiza factos documentados: datas, decretos, eleições, resoluções da ONU e posições públicas baseiam-se em fontes históricas (Diário do Governo, arquivos, imprensa da época, estudos académicos e cronologias). Os números do orçamento, dos efectivos e das baixas são um modelo de jogo simplificado, não uma reconstituição estatística exacta.',
      'Os diálogos, as cenas do Conselho de Ministros e as decisões alternativas são ficção histórica. Onde o jogador diverge da história real, o jogo mostra uma possibilidade plausível — não um facto.',
    ],
  },
];
