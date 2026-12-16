export interface CodexEntry {
  id: string;
  category: 'Pessoas' | 'Instituições e termos' | 'Cronologia e lugares';
  name: string;
  kicker: string;
  paragraphs: string[];
  fiction?: string;
}

export const CODEX: CodexEntry[] = [
  {
    id: 'salazar',
    category: 'Pessoas',
    name: 'António de Oliveira Salazar',
    kicker: 'Presidente do Conselho · 1889–1970',
    paragraphs: [
      'Professor de Finanças na Universidade de Coimbra, ministro das Finanças em 1928 e Presidente do Conselho desde 1932. Governa com mão de ferro o Estado Novo, acumulando pastas e decidindo por despacho. A 13 de abril de 1961 assume também a Defesa Nacional, depois da Abrilada.',
      'A vida privada é austera: solteiro, sem família constituída, mora numa casa modesta perto de São Bento. A guerra colonial consome-lhe os últimos anos de poder: em setembro de 1968 é atingido por um acidente vascular cerebral e afastado da política.',
    ],
    fiction: 'Neste jogo podes agir de forma diferente da do Salazar histórico — incluindo na tua vida privada. Essas escolhas são história alternativa e não facto histórico.',
  },
  {
    id: 'tomas',
    category: 'Pessoas',
    name: 'Américo Thomaz',
    kicker: 'Presidente da República · 1894–1987',
    paragraphs: [
      'Almirante da Marinha, foi eleito Presidente da República em 1958, na eleição que consagrou Humberto Delgado como candidato da oposição. O cargo é sobretudo simbólico e institucional; em 1961–62 apoia sem reservas a política colonial do Governo.',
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
      'Professor de Direito Ultramarino em Coimbra, próximo do lusotropicalismo, é chamado ao Ministério do Ultramar a 13 de abril de 1961. Defende uma "autonomia progressiva e irreversível" das províncias: revoga o Estatuto dos Indígenas (setembro de 1961), prepara o Código do Trabalho Rural (abril de 1962), proíbe culturas obrigatórias e cria os Estudos Gerais Universitários em Angola e Moçambique (agosto de 1962). É demitido em dezembro de 1962, depois de derrotado nas teses da autonomia e do federalismo no Conselho Ultramarino.',
    ],
  },
  {
    id: 'nogueira',
    category: 'Pessoas',
    name: 'Alberto Franco Nogueira',
    kicker: 'Ministro dos Negócios Estrangeiros · 1961–1969',
    paragraphs: [
      'Diplomata de carreira, diretor-geral dos Negócios Políticos desde 1959, sucede a Marcello Mathias nas Necessidades a 4 de maio de 1961. Defende na ONU a tese unitarista — Portugal uno e indivisível, as províncias ultramarinas não são territórios não autónomos — com uma habilidade que lhe vale respeito até entre adversários.',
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
      'Em outubro de 1962 circula no Conselho Ultramarino um Comentário que lhe é atribuído, propondo uma solução federalista para o Ultramar. Sucederá a Salazar em setembro de 1968.',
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
      'General, governador-geral e comandante-chefe em Goa em dezembro de 1961. Perante a invasão indiana, desobedece à ordem de resistir até ao fim e assina a rendição incondicional a 19 de dezembro, evitando um massacre inútil. Cerca de três mil soldados portugueses são feitos prisioneiros. De regresso, é julgado e expulso do Exército.',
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
      'A oposição é tolerada em eleições encenadas e reprimida fora delas: prisões, deportações, vigilância. Em 1958 a eleição presidencial direta dá 23 a 25% oficiais a Humberto Delgado; em 1959 o Governo acaba com o sufrágio direto para o cargo.',
    ],
  },
  {
    id: 'ultramar',
    category: 'Instituições e termos',
    name: 'Províncias Ultramarinas',
    kicker: 'A tese unitarista',
    paragraphs: [
      'Depois da revisão constitucional de 1951, as colónias passam a chamar-se "províncias ultramarinas", integradas numa "nação plurirracial e multicontinental" e politicamente una com a metrópole. A tese serve para recusar a jurisdição da ONU sobre Angola, Guiné e Moçambique.',
      'A Assembleia-Geral das Nações Unidas rejeita-a: em dezembro de 1960, as resoluções 1541, 1542 e 1514 classificam os territórios portugueses como não autónomos e definem a autodeterminação como independência, associação livre ou integração num Estado independente.',
    ],
  },
  {
    id: 'pide',
    category: 'Instituições e termos',
    name: 'PIDE',
    kicker: 'Polícia Internacional e de Defesa do Estado',
    paragraphs: [
      'Polícia política do regime, responsável pela censura, vigilância, prisão e interrogatório de opositores, dentro e fora do país. Opera também nas províncias ultramarinas, com redes de informadores e delegações em Luanda, Bissau e Lourenço Marques.',
    ],
  },
  {
    id: 'santa-maria',
    category: 'Cronologia e lugares',
    name: 'O assalto ao Santa Maria',
    kicker: '22 de janeiro a 2 de fevereiro de 1961',
    paragraphs: [
      'O paquete Santa Maria, da Companhia Colonial de Navegação, é tomado na madrugada de 22 de janeiro de 1961 por cerca de duas dezenas de homens do DRIL, liderados pelo capitão Henrique Galvão. Seguiam a bordo cerca de 600 passageiros e 300 tripulantes; um oficial morre ao resistir. O navio é rebaptizado "Santa Liberdade" e, depois de dias de busca internacional, entra no Recife a 2 de fevereiro. Os assaltantes recebem asilo no Brasil; o navio regressa a Lisboa a 16 de fevereiro.',
    ],
  },
  {
    id: 'cassanje',
    category: 'Cronologia e lugares',
    name: 'Baixa do Cassange',
    kicker: 'Janeiro–fevereiro de 1961',
    paragraphs: [
      'Região produtora de algodão no distrito de Malanje, sob a exploração da Cotonang. Os cultivadores, obrigados a produzir algodão a preços baixos, recusam-se a trabalhar e queimam sementes no início de 1961, num movimento atravessado por um culto de Maria. A revolta é reprimida com violência pelas autoridades e pela companhia.',
    ],
  },
  {
    id: 'marco',
    category: 'Cronologia e lugares',
    name: 'O 4 de Fevereiro e o 15 de Março de 1961',
    kicker: 'O início da guerra em Angola',
    paragraphs: [
      'A 4 de fevereiro de 1961, grupos armados atacam prisões e esquadras em Luanda; o MPLA reivindica o gesto como início da luta armada. A 15 de março, a UPA lança ataques simultâneos a fazendas e povoações no Norte de Angola: cerca de 300 colonos são mortos nas semanas seguintes, e as represálias do Exército e das milícias fazem dezenas de milhares de vítimas entre a população africana. Cerca de 150 mil angolanos refugiam-se no Congo.',
    ],
  },
  {
    id: 'abrilada',
    category: 'Cronologia e lugares',
    name: 'A Abrilada',
    kicker: '13 de abril de 1961',
    paragraphs: [
      'Tentativa de golpe militar liderada pelo Ministro da Defesa, general Botelho Moniz, com apoio de oficiais superiores e contactos com o embaixador americano. Salazar reage de imediato: os ministros implicados demitem-se e, no mesmo dia, Salazar assume a Defesa, Mário Silva o Exército e Adriano Moreira o Ultramar. A 4 de maio, Franco Nogueira assume os Negócios Estrangeiros.',
    ],
  },
  {
    id: 'onu',
    category: 'Cronologia e lugares',
    name: 'A ONU e a autodeterminação',
    kicker: 'Resoluções 1514, 1541, 1542 (1960) e 163 (1961)',
    paragraphs: [
      'A Assembleia-Geral da ONU aprova em dezembro de 1960 a Declaração sobre a Concessão da Independência aos Países e Povos Coloniais (1514), os princípios para determinar territórios não autónomos (1541) e a lista dos territórios sob administração portuguesa (1542). A Resolução 1541 admite três formas de autogoverno: independência, associação livre com um Estado independente ou integração num Estado independente.',
      'Em 9 de junho de 1961, o Conselho de Segurança aprova a Resolução 163 sobre Angola. Em dezembro é criado o Comité dos Sete para acompanhar a questão colonial portuguesa. Portugal rejeita a competência da ONU e invoca a tese das províncias ultramarinas.',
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
      'A 24 de março de 1962, a Polícia de Choque ocupa a Cidade Universitária de Lisboa para impedir as comemorações do Dia do Estudante. Segue-se o "luto académico" — greve às aulas — em Lisboa e Coimbra, que dura até junho, com plenários, manifestações e uma greve de fome em maio. Marcelo Caetano, reitor da Universidade de Lisboa, demite-se a 5 de abril. A censura impede que o país e o mundo saibam o que se passa.',
    ],
  },
  {
    id: 'reformas62',
    category: 'Cronologia e lugares',
    name: 'As reformas de Moreira (1961–62)',
    kicker: 'Cidadania, trabalho, terra e ensino',
    paragraphs: [
      'A 6 de setembro de 1961, o Governo revoga o Estatuto dos Indígenas (Decreto-Lei 43 893) e publica um pacote de diplomas sobre terras, regedorias e tribunais. A 27 de abril de 1962 sai o Código do Trabalho Rural e proíbem-se as culturas obrigatórias. A 21 de agosto de 1962 são criados os Estudos Gerais Universitários em Angola e em Moçambique (Decreto-Lei 44 530).',
      'A autonomia política das províncias é recusada pela revisão da Lei Orgânica do Ultramar em 1963; Moreira é demitido a 4 de dezembro de 1962. No Conselho Ultramarino de outubro de 1962 discutiram-se a unidade, o federalismo (um Comentário atribuído a Caetano) e a autonomia progressiva — incluindo um estudo para dar a Cabo Verde um estatuto semelhante ao das ilhas adjacentes.',
    ],
  },
  {
    id: 'nota',
    category: 'Instituições e termos',
    name: 'Nota sobre fontes e ficção',
    kicker: 'Como este livro foi escrito',
    paragraphs: [
      'Este livro dramatiza factos documentados: datas, decretos, eleições, resoluções da ONU e posições públicas baseiam-se em fontes históricas (Diário do Governo, arquivos, imprensa da época, estudos académicos e cronologias). Os números do orçamento, dos efetivos e das baixas são um modelo de jogo simplificado, não uma reconstituição estatística exata.',
      'Os diálogos, as cenas do Conselho de Ministros e as decisões alternativas são ficção histórica. Onde o jogador diverge da história real, o jogo mostra uma possibilidade plausível — não um facto.',
    ],
  },
];
