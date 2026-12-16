import type { GameState } from '../../sim/types';

export interface Briefing {
  masthead: string;
  edition: string;
  lead: string;
  sub: string;
  items: { title: string; text: string }[];
  memoFrom: string;
  memoRole: string;
  memoSubject: string;
  memoParagraphs: string[];
  agenda: string[];
}

export const TURN_INFO: { period: string; chapter: string; short: string }[] = [
  { period: 'janeiro — abril de 1961', chapter: 'O Ano Horrível · I', short: 'Jan–Abr 1961' },
  { period: 'maio — agosto de 1961', chapter: 'O Ano Horrível · II', short: 'Mai–Ago 1961' },
  { period: 'setembro — dezembro de 1961', chapter: 'O Ano Horrível · III', short: 'Set–Dez 1961' },
  { period: 'janeiro — abril de 1962', chapter: 'O Ano da Prova · I', short: 'Jan–Abr 1962' },
  { period: 'maio — agosto de 1962', chapter: 'O Ano da Prova · II', short: 'Mai–Ago 1962' },
  { period: 'setembro — dezembro de 1962', chapter: 'O Ano da Prova · III', short: 'Set–Dez 1962' },
  { period: 'janeiro — abril de 1963', chapter: 'O Ano da Guiné · I', short: 'Jan–Abr 1963' },
  { period: 'maio — agosto de 1963', chapter: 'O Ano da Guiné · II', short: 'Mai–Ago 1963' },
  { period: 'setembro — dezembro de 1963', chapter: 'O Ano da Guiné · III', short: 'Set–Dez 1963' },
  { period: 'janeiro — abril de 1964', chapter: 'O Ano dos Três Teatros · I', short: 'Jan–Abr 1964' },
  { period: 'maio — agosto de 1964', chapter: 'O Ano dos Três Teatros · II', short: 'Mai–Ago 1964' },
  { period: 'setembro — dezembro de 1964', chapter: 'O Ano dos Três Teatros · III', short: 'Set–Dez 1964' },
  { period: 'janeiro — abril de 1965', chapter: 'Orgulhosamente Sós · I', short: 'Jan–Abr 1965' },
  { period: 'maio — agosto de 1965', chapter: 'Orgulhosamente Sós · II', short: 'Mai–Ago 1965' },
  { period: 'setembro — dezembro de 1965', chapter: 'Orgulhosamente Sós · III', short: 'Set–Dez 1965' },
];

export function getBriefing(state: GameState, turn: number): Briefing {
  const f = state.flags;
  const base: Briefing[] = [
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · quarta-feira, 25 de janeiro de 1961 · 10 centavos',
      lead: 'O SANTA MARIA CONTINUA DESAPARECIDO',
      sub: 'Paquete não chegou a Miami. Governo fala em pirataria; Marinha e aliados procuram o navio no Atlântico.',
      items: [
        {
          title: 'Angola',
          text: 'Na Baixa do Cassange, cultivadores de algodão recusam-se a trabalhar e queimam sementes. A administração local pede instruções.',
        },
        {
          title: 'Emigração',
          text: 'Milhares de portugueses continuam a partir para França e para o Brasil à procura de trabalho.',
        },
        {
          title: 'Mundo',
          text: 'Em Nova Iorque, cresce a pressão sobre a questão colonial. A Libéria prepara um pedido para inscrever Angola na ordem do dia da ONU.',
        },
      ],
      memoFrom: 'Gabinete do Ministro do Ultramar',
      memoRole: 'Confidencial',
      memoSubject: 'Província de Angola — situação no Norte',
      memoParagraphs: [
        'A situação no Norte agravou-se nas últimas semanas. Há relatos de ataques organizados a fazendas e povoações, com origem em bases no Congo. Os meios militares na província são insuficientes para cobrir a fronteira.',
        'A administração local pede instruções. O Conselho de Ministros reunirá nos próximos dias para fixar a linha política e os meios a empenhar.',
      ],
      agenda: ['A revolta da Baixa do Cassange', 'A situação no Norte de Angola', 'Rumores de conspiração militar'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · maio de 1961 · 10 centavos',
      lead: f.rapidamenteEmForca ? 'CONTINGENTES PORTUGUESES JÁ EM LUANDA' : 'REFORÇOS A CAMINHO DE ANGOLA',
      sub: f.aberturaAbril1961
        ? 'Governo de abertura: Botelho Moniz mantém-se na Defesa; Moreira no Ultramar, Franco Nogueira nas Necessidades.'
        : 'Governo reorganizado: Salazar assume a Defesa. Moreira no Ultramar, Franco Nogueira nas Necessidades.',
      items: [
        {
          title: 'Nações Unidas',
          text: 'Conselho de Segurança vota nos próximos dias resolução sobre Angola. Delegação portuguesa estuda a resposta.',
        },
        {
          title: 'Angola',
          text: 'Colonos pedem armas e protecção. Fazendas abandonadas no Norte; estradas cortadas.',
        },
        {
          title: 'Lisboa',
          text: 'Movimento de passageiros nos cais de Alcântara: partem os primeiros contingentes.',
        },
      ],
      memoFrom: 'Estado-Maior do Exército',
      memoRole: 'Reservado',
      memoSubject: 'Emprego dos primeiros contingentes em Angola',
      memoParagraphs: [
        'Os primeiros contingentes chegam a Luanda nas próximas semanas. O comando militar pede uma linha de acção: reocupação das povoações, defesa dos centros urbanos ou acção com guias locais.',
        'Recorda-se que a Força Aérea dispõe de poucos meios de transporte e que as comunicações com o interior dependem de picadas e de barcos.',
      ],
      agenda: ['As primeiras tropas em Angola', 'A Resolução 163 do Conselho de Segurança'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · setembro de 1961 · 10 centavos',
      lead: 'GOVERNO PREPARA O ANO DE 1962',
      sub: 'Ano marcado pela guerra em Angola e pela pressão internacional. Orçamento será discutido no Conselho.',
      items: [
        {
          title: 'Índia',
          text: 'Tensões entre Lisboa e Nova Deli. Nehru acusa Portugal de recusar qualquer conversa sobre Goa.',
        },
        {
          title: 'Economia',
          text: 'Obras públicas e emigração sustentam a vida económica. Preços sobem nos mercados de Lisboa.',
        },
        {
          title: 'Mundo',
          text: 'Assembleia-Geral da ONU volta a discutir a questão colonial portuguesa.',
        },
      ],
      memoFrom: 'Ministério dos Negócios Estrangeiros',
      memoRole: 'Reservado',
      memoSubject: 'Estado da Índia e frente diplomática',
      memoParagraphs: [
        'A situação em Goa é indefensável do ponto de vista militar: poucos militares, sem apoio aéreo nem naval capaz. A União Indiana prepara movimentações de tropas na fronteira.',
        'A delegação portuguesa na ONU enfrenta novo ciclo de resoluções. O Conselho de Ministros deve decidir a postura para o fim do ano.',
      ],
      agenda: ['Goa', 'O balanço do ano e a mensagem ao país'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · fevereiro de 1962 · 10 centavos',
      lead: 'UNIVERSIDADES: PROIBIÇÃO DO DIA DO ESTUDANTE',
      sub: 'Governo mantém proibição. Reitor de Lisboa protesta contra a proibição e ameaça demitir-se. Meios universitários falam em luto académico.',
      items: [
        {
          title: 'Ultramar',
          text: 'Anteprojecto do Código do Trabalho Rural provoca protestos de associações de colonos em Angola e Moçambique.',
        },
        {
          title: 'Angola',
          text: 'Operações militares prosseguem no Norte. Governo não divulga números de baixas.',
        },
        {
          title: 'Lisboa',
          text: 'Estudantes de Lisboa e Coimbra preparam comemorações para 24 de março.',
        },
      ],
      memoFrom: 'Ministério do Interior',
      memoRole: 'Confidencial',
      memoSubject: 'Agitação estudantil e reformas no Ultramar',
      memoParagraphs: [
        'A Reunião Inter-Associações convocou comemorações do Dia do Estudante para 24 de março, apesar da proibição. A Polícia de Choque está de prevenção.',
        'No Ultramar, as associações de colonos contestam o anteprojecto do Código do Trabalho Rural preparado pelo Ministro Adriano Moreira.',
      ],
      agenda: ['A Cidade Universitária', 'O Código do Trabalho Rural e os colonos'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · junho de 1962 · 10 centavos',
      lead: 'NOVO IMPULSO NO ENSINO NO ULTRAMAR',
      sub: 'Decreto que cria os Estudos Gerais em Angola e em Moçambique pronto para publicação.',
      items: [
        {
          title: 'Angola',
          text: 'GRAE, o governo nacionalista no exílio anunciado em abril, procura reconhecimento internacional. Autoridades reforçam o controlo da fronteira com o Congo.',
        },
        {
          title: 'Exército',
          text: 'Comandante em Angola pede mais meios: «ou mais homens, ou mais asas, ou melhores olhos».',
        },
        {
          title: 'Lisboa',
          text: 'Associações de estudantes mantêm protestos. Censura limita notícias sobre a agitação universitária.',
        },
      ],
      memoFrom: 'Ministério do Ultramar',
      memoRole: 'Reservado',
      memoSubject: 'Ensino no Ultramar e dispositivo militar em Angola',
      memoParagraphs: [
        'O decreto-lei que cria os Estudos Gerais Universitários em Angola e Moçambique está pronto para publicação. O Ministro do Ultramar propõe que se lhe junte um plano de alfabetização e escolas primárias.',
        'O Estado-Maior do Exército apresenta propostas alternativas para o dispositivo em Angola: mais soldados angolanos, mais contingente da metrópole ou mais aviação e mobilidade.',
      ],
      agenda: ['Estudos Gerais e alfabetização', 'A guerrilha aprende: que força construir?'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · outubro de 1962 · 10 centavos',
      lead: 'CONSELHO ULTRAMARINO REÚNE PARA REVER LEI ORGÂNICA',
      sub: 'Correntes unitarista, federalista e autonomista dividem o plenário. Decisão cabe ao Presidente do Conselho.',
      items: [
        {
          title: 'Nações Unidas',
          text: 'Assembleia-Geral prepara novas resoluções sobre os territórios sob administração portuguesa. A Quarta Comissão debate a questão colonial.',
        },
        {
          title: 'Ultramar',
          text: 'Ministro Adriano Moreira isolado. Associações de colonos pedem a sua substituição.',
        },
        {
          title: 'Mundo',
          text: 'Crise em Cuba mantém o mundo em suspenso. Portugal reafirma fidelidade à NATO.',
        },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Confidencial',
      memoSubject: 'Conselho Ultramarino e situação política do Ministro do Ultramar',
      memoParagraphs: [
        'O plenário do Conselho Ultramarino discute a revisão da Lei Orgânica. Sobre a mesa: a manutenção da unidade, a autonomia progressiva (com um estudo para Cabo Verde semelhante ao estatuto das ilhas adjacentes) e uma solução federal.',
        'O Ministro Adriano Moreira está politicamente isolado. A ala dura do Governo, os colonos e parte do Conselho pedem a sua saída.',
      ],
      agenda: ['O Conselho Ultramarino: unidade, autonomia ou federação', 'O futuro do Ministro Adriano Moreira'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · janeiro de 1963 · 10 centavos',
      lead: 'GUINÉ: GOVERNO REFORÇA DEFESAS DE BISSAU',
      sub: 'Serviços de informação avisam que o PAIGC prepara ataques a partir de Conacri. Lisboa fala em "manobras de intimidação".',
      items: [
        {
          title: 'Guiné',
          text: 'A vizinha Guiné-Conacri acolhe bases do PAIGC. O Governador-Geral pede meios navais e guarnições para o sul da província.',
        },
        {
          title: 'Angola',
          text: 'O novo Governador-Geral, coronel Silvino Silvério Marques, apresenta plano de aldeamentos e campos de cultivo no Norte.',
        },
        {
          title: 'Mundo',
          text: 'Em Nova Iorque, a Assembleia-Geral prepara nova ofensiva sobre os territórios portugueses. A OUA reúne-se em maio, em Adis Abeba.',
        },
      ],
      memoFrom: 'Ministério do Ultramar',
      memoRole: 'Reservado',
      memoSubject: 'Guiné — vulnerabilidade da fronteira sul',
      memoParagraphs: [
        'A Guiné é pequena, plana e atravessada por rios e bolanhas. As bases do PAIGC em Conacri ficam a poucos dias de marcha da fronteira.',
        'O Governador-Geral Vasco Rodrigues pede baterias, guarnições e meios de patrulha fluvial. O Estado-Maior avisa que a província tem hoje pouco mais de dois mil homens.',
      ],
      agenda: ['Tite: a guerra chega à Guiné', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · maio de 1963 · 10 centavos',
      lead: 'ÁFRICA UNIDA EM ADIS ABEBA',
      sub: 'Trinta e dois Estados fundam a Organização da Unidade Africana. Comité de Libertação promete armas aos movimentos.',
      items: [
        {
          title: 'Nações Unidas',
          text: 'Conselho de Segurança discute a situação nos territórios portugueses. Portugal recusa a competência da ONU.',
        },
        {
          title: 'Ultramar',
          text: 'Lei n.º 2 119 revê a Lei Orgânica: descentralização administrativa e financeira, mas nenhuma autonomia política.',
        },
        {
          title: 'Lisboa',
          text: 'O Presidente do Conselho prepara uma declaração ao País sobre a política ultramarina. Os aliados aguardam.',
        },
      ],
      memoFrom: 'Ministério dos Negócios Estrangeiros',
      memoRole: 'Confidencial',
      memoSubject: 'OUA, Resolução 180 e a resposta política de Agosto',
      memoParagraphs: [
        'A OUA, fundada em 25 de Maio em Adis Abeba, criou um Comité de Libertação em Dar es Salaam que financiará e armará os movimentos.',
        'Em 31 de Julho, o Conselho de Segurança aprovou a Resolução 180, que considera contrária à Carta a tese das províncias ultramarinas. A delegação portuguesa estuda a resposta; o Presidente do Conselho fará uma declaração ao País em Agosto.',
      ],
      agenda: ['A voz da África', 'Não está para venda', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · setembro de 1963 · 10 centavos',
      lead: 'CONSELHO DE SEGURANÇA APROVA RESOLUÇÃO 183',
      sub: 'Onze de Dezembro: texto pede amnistia e reafirma a autodeterminação; França abstém-se.',
      items: [
        {
          title: 'Nações Unidas',
          text: 'Resolução 183 deplora a falta de cumprimento da Resolução 180 e pede relatório até 1 de Junho de 1964.',
        },
        {
          title: 'Ultramar',
          text: 'Decretos de 22 de Novembro aprovam os estatutos das províncias: mais descentralização, nenhuma autonomia política.',
        },
        {
          title: 'Lisboa',
          text: 'Aproxima-se o Natal. Nas casas onde há soldados em África, as cartas contam mais do que os jornais.',
        },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Reservado',
      memoSubject: 'Resolução 183 — amnistia e resposta diplomática',
      memoParagraphs: [
        'O Conselho de Segurança aprovou em 11 de Dezembro a Resolução 183, que pede a Portugal uma amnistia como prova de boa-fé e reafirma o direito à autodeterminação.',
        'Franco Nogueira propõe recusar a competência da ONU. Parte do Governo admite um gesto limitado para ganhar tempo em Nova Iorque.',
      ],
      agenda: ['Onze de Dezembro: a Resolução 183', 'O Natal de 1963'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · janeiro de 1964 · 10 centavos',
      lead: 'PREPARA-SE OFENSIVA NA GUINÉ',
      sub: 'Operação Tridente levará mais de mil homens às ilhas de Como. PAIGC reúne congresso em Cassacá.',
      items: [
        {
          title: 'Guiné',
          text: 'BCaç 490, fuzileiros, pára-quedistas e aviação concentram-se para reconquistar as ilhas de Caiar, Como e Catungo.',
        },
        {
          title: 'Angola',
          text: 'Governador Silvino Silvério Marques insiste em estradas, escolas e aldeamentos no Leste e no Norte.',
        },
        {
          title: 'Mundo',
          text: 'Em Nova Iorque, a questão colonial continua na ordem do dia. A OUA financia os movimentos a partir de Dar es Salaam.',
        },
      ],
      memoFrom: 'Estado-Maior do Exército',
      memoRole: 'Reservado',
      memoSubject: 'Operação Tridente e o congresso do PAIGC em Cassacá',
      memoParagraphs: [
        'A Operação Tridente, comandada pelo tenente-coronel Fernando Cavaleiro, foi preparada para reconquistar as ilhas de Como em setenta e um dias, com cerca de mil e cem homens e apoio da Marinha e da Força Aérea.',
        'Os serviços de informação registam a preparação do primeiro congresso do PAIGC em Cassacá, no sul da Guiné. O Governador da Guiné pede meios para a população do sul, enquanto a operação decorre.',
      ],
      agenda: ['Tridente: as ilhas de Como', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · maio de 1964 · 10 centavos',
      lead: 'BISSAU: NOVO GOVERNADOR E COMANDANTE-CHEFE',
      sub: 'Brigadeiro Arnaldo Schulz reúne poderes civis e militares na Guiné. PAIGC elegeu Cabral em Cassacá.',
      items: [
        {
          title: 'Guiné',
          text: 'Schulz tomou posse a 20 de Maio, substituindo o Governador Vasco Rodrigues e o comandante-chefe Louro de Sousa.',
        },
        {
          title: 'Angola',
          text: 'Silvino Silvério Marques pede estradas e escolas para o Leste; colonos do Norte queixam-se da falta de braços.',
        },
        {
          title: 'África',
          text: 'A Zâmbia prepara a independência para Outubro. A FRELIMO instala-se na Tanzânia e olha para o Norte de Moçambique.',
        },
      ],
      memoFrom: 'Ministério do Ultramar',
      memoRole: 'Confidencial',
      memoSubject: 'Comando unido em Bissau e a ameaça em Moçambique',
      memoParagraphs: [
        'O Brigadeiro Arnaldo Schulz reuniu numa só mão o governo e o comando militar da Guiné. Espera-se que a quadrícula e os aldeamentos substituam as grandes operações convencionais.',
        'Em Cassacá, o PAIGC elegeu Amílcar Cabral secretário-geral e adoptou uma estrutura militar de partido. Para Moçambique, os relatórios falam de campos de instrução da FRELIMO na Tanzânia e de infiltrações iminentes em Cabo Delgado e no Niassa.',
      ],
      agenda: ['Comando unido em Bissau', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · setembro de 1964 · 10 centavos',
      lead: 'MOÇAMBIQUE EM ALERTA: FRELIMO AMEAÇA ATACAR',
      sub: 'Movimento de Eduardo Mondlane prepara ataques em Cabo Delgado e no Niassa. Zâmbia fica independente em Outubro.',
      items: [
        {
          title: 'Moçambique',
          text: 'O Governador-Geral Costa Almeida pede guarnições e estradas no Norte. A província tem pouco mais de vinte mil homens.',
        },
        {
          title: 'Zâmbia',
          text: 'A independência da Zâmbia, a 24 de Outubro, abre a fronteira de Tete e do Niassa à infiltração.',
        },
        {
          title: 'Guiné',
          text: 'Com Schulz, a Guerra na Guiné entra em regime de quadrícula: menos grandes operações, mais presença junto das populações.',
        },
      ],
      memoFrom: 'Ministério do Ultramar',
      memoRole: 'Reservado',
      memoSubject: 'Moçambique: iminência de abertura de uma terceira frente',
      memoParagraphs: [
        'A FRELIMO, fundada em 1962 e dirigida por Eduardo Mondlane, prepara ataques em Cabo Delgado e no Niassa para o fim de Setembro, a partir de bases na Tanzânia.',
        'A independência da Zâmbia em Outubro retira a barreira política à infiltração no Tete e no Niassa. O Governador-Geral de Moçambique pede meios para guarnecer o Norte.',
      ],
      agenda: ['Chai: 25 de Setembro', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · janeiro de 1965 · 10 centavos',
      lead: 'OPOSIÇÃO EM EXÍLIO AGITA O ESTRANGEIRO',
      sub: 'Humberto Delgado concede entrevistas e prepara novo movimento contra o Governo.',
      items: [
        {
          title: 'Lisboa',
          text: 'A PIDE segue os passos de Delgado no exílio. O Governo prepara uma declaração sobre a campanha de Moçambique.',
        },
        {
          title: 'Guiné',
          text: 'O Brigadeiro Schulz reforça a quadrícula e os aldeamentos. O PAIGC mantém bases em Conacri.',
        },
        {
          title: 'Moçambique',
          text: 'A FRELIMO alarga a guerrilha em Cabo Delgado e no Niassa. O planalto dos Macondes continua por dominar.',
        },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Reservado',
      memoSubject: 'Delgado, a campanha de 1965 e o Ultramar',
      memoParagraphs: [
        'Nos últimos meses, Humberto Delgado multiplicou entrevistas e contactos no estrangeiro, anunciando um novo movimento contra o Governo. A PIDE recebeu instruções para o vigiar de perto.',
        'No Ultramar, a guerra entra no quinto ano. O Governo prepara uma declaração sobre o esforço de defesa e estuda uma remodelação do Ultramar e da Economia.',
      ],
      agenda: ['Treze de Fevereiro', 'Orgulhosamente sós', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · junho de 1965 · 10 centavos',
      lead: 'OPERAÇÃO ÁGUIA NO PLANALTO DOS MACONDES',
      sub: 'Agrupamento 23 ataca o planalto entre o Rovuma e o Messalo. Américo Tomás prepara reeleição em Julho.',
      items: [
        {
          title: 'Moçambique',
          text: 'BCaç 558 e BCaç de Nampula, artilharia e aviação varrem Cabo Delgado. A FRELIMO evita a batalha e mantém a população.',
        },
        {
          title: 'Lisboa',
          text: 'Em Março, Silva Cunha assumiu o Ultramar e Correia de Oliveira a Economia; em Junho, Ulisses Cortês as Finanças.',
        },
        {
          title: 'Mundo',
          text: 'A Rodésia de Ian Smith prepara a independência unilateral. Londres ameaça sanções e Lisboa hesita.',
        },
      ],
      memoFrom: 'Estado-Maior do Exército',
      memoRole: 'Confidencial',
      memoSubject: 'Operação Águia e a reeleição do Presidente da República',
      memoParagraphs: [
        'A Operação Águia, entregue ao Agrupamento 23, prossegue em fases de nomadização entre o Rovuma e o Messalo. O planalto dos Macondes é o objectivo; a população é a verdadeira aposta.',
        'O Colégio Eleitoral reúne-se em Julho para reeleger o Presidente Américo Tomás para o mandato de 1965–1972. A União Nacional prepara as eleições legislativas de Novembro.',
      ],
      agenda: ['Águia: o planalto dos Macondes', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Lisboa · outubro de 1965 · 10 centavos',
      lead: 'RODÉSIA PREPARA INDEPENDÊNCIA UNILATERAL',
      sub: 'Ian Smith desafia Londres. Lisboa dividida entre as sanções e a vizinhança de Salisbury.',
      items: [
        {
          title: 'Rodésia',
          text: 'A minoria branca de Ian Smith prepara a declaração unilateral de independência. Londres fala em sanções; Lisboa recusa comentar.',
        },
        {
          title: 'Nações Unidas',
          text: 'O Conselho de Segurança prepara nova resolução sobre os territórios portugueses. A OUA pede condenação firme.',
        },
        {
          title: 'Moçambique',
          text: 'No planalto dos Macondes, a Operação Águia termina sem batalha decisiva. A FRELIMO mantém quadros e população.',
        },
      ],
      memoFrom: 'Ministério dos Negócios Estrangeiros',
      memoRole: 'Reservado',
      memoSubject: 'UDI da Rodésia e Resolução 218 do Conselho de Segurança',
      memoParagraphs: [
        'A Rodésia prepara a declaração unilateral de independência para Novembro. O Reino Unido ameaça sanções e bloqueio naval; Lisboa teme que a queda de Salisbury abra Moçambique a leste.',
        'Em Nova Iorque, prepara-se nova resolução do Conselho de Segurança sobre os territórios portugueses. A delegação portuguesa espera instruções.',
      ],
      agenda: ['Onze de Novembro: a UDI da Rodésia', 'A casa de São Bento'],
    },
  ];
  return base[turn] ?? base[0];
}
