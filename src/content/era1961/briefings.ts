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
  ];
  return base[turn] ?? base[0];
}
