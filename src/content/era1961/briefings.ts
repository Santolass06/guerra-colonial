import type { GameState } from '../../sim/types';
import { PREC_BRIEFINGS, PREC_TURN_INFO } from '../era1974/briefings';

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

const LEGACY_TURN_INFO: { period: string; chapter: string; short: string }[] = [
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
  { period: 'janeiro — abril de 1966', chapter: 'O Ano Longo · I', short: 'Jan–Abr 1966' },
  { period: 'maio — agosto de 1966', chapter: 'O Ano Longo · II', short: 'Mai–Ago 1966' },
  { period: 'setembro — dezembro de 1966', chapter: 'O Ano Longo · III', short: 'Set–Dez 1966' },
  { period: 'janeiro — abril de 1967', chapter: 'O Ano das Águas · I', short: 'Jan–Abr 1967' },
  { period: 'maio — agosto de 1967', chapter: 'O Ano das Águas · II', short: 'Mai–Ago 1967' },
  { period: 'setembro — dezembro de 1967', chapter: 'O Ano das Águas · III', short: 'Set–Dez 1967' },
  { period: 'janeiro — abril de 1968', chapter: 'A Cadeira Vazia · I', short: 'Jan–Abr 1968' },
  { period: 'maio — agosto de 1968', chapter: 'A Cadeira Vazia · II', short: 'Mai–Ago 1968' },
  { period: 'setembro — dezembro de 1968', chapter: 'A Cadeira Vazia · III', short: 'Set–Dez 1968' },
  { period: '1969', chapter: 'A Primavera', short: '1969' },
  { period: '1970', chapter: 'O Ano das Grandes Operações', short: '1970' },
  { period: '1971', chapter: 'A Autonomia Progressiva', short: '1971' },
  { period: '1972', chapter: 'O Plano de Senghor', short: '1972' },
  { period: '1973', chapter: 'O Cerco', short: '1973' },
  { period: '1974', chapter: 'O 25 de Abril', short: '1974' },
];

export const TURN_INFO: { period: string; chapter: string; short: string }[] = [...LEGACY_TURN_INFO, ...PREC_TURN_INFO];


/** Calendar year of a turn, read from TURN_INFO (quarters 1961–68, annual years 1969–74, PREC periods 1974–76). */
export function yearOfTurn(turn: number): number {
  const period = TURN_INFO[turn]?.period;
  const m = period?.match(/(\d{4})/);
  return m ? Number(m[1]) : 1961 + Math.floor(turn / 3);
}

export function getBriefing(state: GameState, turn: number): Briefing {
  const f = state.flags;
  const base: Briefing[] = [
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · quarta-feira, 25 de janeiro de 1961 · 10 centavos',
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
      edition: 'Portugal · maio de 1961 · 10 centavos',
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
      edition: 'Portugal · setembro de 1961 · 10 centavos',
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
      edition: 'Portugal · fevereiro de 1962 · 10 centavos',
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
      edition: 'Portugal · junho de 1962 · 10 centavos',
      lead: 'NOVO IMPULSO NO ENSINO NO ULTRAMAR',
      sub: 'Decreto que cria os Estudos Gerais em Angola e em Moçambique pronto para publicação.',
      items: [
        {
          title: 'Angola',
          text: 'GRAE, o governo nacionalista no exílio anunciado em abril, procura obter reconhecimento internacional. Autoridades reforçam o controlo da fronteira com o Congo.',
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
      edition: 'Portugal · outubro de 1962 · 10 centavos',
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
      edition: 'Portugal · janeiro de 1963 · 10 centavos',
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
        'O Governador-Geral Vasco Rodrigues pede baterias, guarnições e meios de patrulha fluvial. O Estado-Maior avisa que a província tem hoje pouco mais de cinco mil homens.',
      ],
      agenda: ['Tite: a guerra chega à Guiné', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · maio de 1963 · 10 centavos',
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
      edition: 'Portugal · setembro de 1963 · 10 centavos',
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
      edition: 'Portugal · janeiro de 1964 · 10 centavos',
      lead: 'PREPARA-SE OFENSIVA NA GUINÉ',
      sub: 'Operação Tridente levará mais de mil homens às ilhas de Como. PAIGC reúne congresso em Cassacá.',
      items: [
        {
          title: 'Guiné',
          text: 'BCav 490, fuzileiros, pára-quedistas e aviação concentram-se para reconquistar as ilhas de Caiar, Como e Catungo.',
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
      edition: 'Portugal · maio de 1964 · 10 centavos',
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
      edition: 'Portugal · setembro de 1964 · 10 centavos',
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
      edition: 'Portugal · janeiro de 1965 · 10 centavos',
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
      edition: 'Portugal · junho de 1965 · 10 centavos',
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
      edition: 'Portugal · outubro de 1965 · 10 centavos',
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
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · janeiro de 1966 · 10 centavos',
      lead: 'GUERRA ENTRA NO SEXTO ANO',
      sub: 'Três frentes abertas, deserções e emigração. No Leste de Angola fala-se de um novo movimento.',
      items: [
        { title: 'Angola', text: 'No Moxico corre o nome de Jonas Savimbi e de um movimento novo, a UNITA, separado da FNLA e do MPLA.' },
        { title: 'Guiné', text: 'O Brigadeiro Schulz mantém a quadrícula. Pára-quedistas preparam golpes de mão no sul.' },
        { title: 'Lisboa', text: 'A economia cresce, mas milhares de portugueses continuam a emigrar para França e para o Brasil.' },
      ],
      memoFrom: 'Ministério do Ultramar',
      memoRole: 'Reservado',
      memoSubject: 'UNITA no Leste de Angola',
      memoParagraphs: [
        'Em Março, em Tchocué do Muangai, no Moxico, Jonas Savimbi e dissidentes da FNLA e do MPLA fundam a UNITA. A PIDE confirma a criação do movimento em Abril.',
        'O Leste de Angola, até agora atravessado por guerrilhas pequenas, passa a ter um terceiro movimento com ambições próprias. O Governador-Geral pede meios para estradas e guarnições.',
      ],
      agenda: ['Tchocué do Muangai: a UNITA', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · maio de 1966 · 10 centavos',
      lead: 'EXÉRCITO ABRE PORTAS A SOLDADOS DA TERRA',
      sub: 'Recrutamento local cresce em Angola; Governo estuda imposto para financiar o Ultramar.',
      items: [
        { title: 'Angola', text: 'Novas companhias de soldados angolanos formam-se em Luanda e no Norte. Oficiais dividem-se sobre a sua utilidade.' },
        { title: 'Guiné', text: 'Pára-quedistas preparam emboscadas no corredor de Guileje, no sul.' },
        { title: 'Lisboa', text: 'As Finanças estudam o Imposto sobre as Transações para financiar o esforço militar no Ultramar.' },
      ],
      memoFrom: 'Ministério da Defesa',
      memoRole: 'Confidencial',
      memoSubject: 'Africanização do Exército e Imposto sobre as Transações',
      memoParagraphs: [
        'O recrutamento de soldados da terra em Angola começa a crescer: de cerca de um quarto dos efectivos para mais, à medida que as companhias locais se formam.',
        'Para financiar o esforço militar, as Finanças propõem o Imposto sobre as Transações (IT), criado em 1966, que há-de cobrir uma parte crescente das despesas extraordinárias no Ultramar.',
      ],
      agenda: ['Tropas da terra', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · outubro de 1966 · 10 centavos',
      lead: 'CONSELHO DE SEGURANÇA VOTA RESOLUÇÃO 226',
      sub: 'Texto volta a condenar a política ultramarina de Portugal. Nova Iorque espera resposta.',
      items: [
        { title: 'Nações Unidas', text: 'A Resolução 226, de 14 de Outubro, reafirma a condenação dos territórios sob administração portuguesa.' },
        { title: 'Angola', text: 'O coronel Camilo Rebocho Vaz prepara-se para suceder a Silvino Silvério Marques no governo de Angola.' },
        { title: 'Moçambique', text: 'A FRELIMO alarga a guerrilha no Niassa e em Cabo Delgado; o planalto dos Macondes continua por dominar.' },
      ],
      memoFrom: 'Ministério dos Negócios Estrangeiros',
      memoRole: 'Reservado',
      memoSubject: 'Resolução 226 e a posição portuguesa',
      memoParagraphs: [
        'O Conselho de Segurança aprovou a Resolução 226 em 14 de Outubro, reafirmando a condenação da política ultramarina portuguesa. Franco Nogueira propõe recusar a competência da ONU.',
        'Alguns aliados aconselham um gesto mínimo para evitar novas sanções. A delegação portuguesa espera instruções.',
      ],
      agenda: ['A Resolução 226', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · fevereiro de 1967 · 10 centavos',
      lead: 'O PAÍS CRESCE E EMIGRA',
      sub: 'Economia cresce 6,9% ao ano; perto de um milhão de portugueses parte na década.',
      items: [
        { title: 'Economia', text: 'Indústria e construção crescem, mas os salários baixos e a conscrição empurram jovens para a emigração.' },
        { title: 'Lisboa', text: 'O coronel Rebocho Vaz assume o governo de Angola com planos de estradas e aldeamentos no Leste.' },
        { title: 'Guiné', text: 'A quadrícula de Schulz continua; o PAIGC mantém bases em Conacri e infiltra-se pelas bolanhas.' },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Reservado',
      memoSubject: 'Emigração, conscrição e economia',
      memoParagraphs: [
        'A economia cresce a um ritmo acelerado, mas a emigração clandestina para França e para o Brasil atinge números nunca vistos; muitos partem para não serem chamados à tropa.',
        'O Governo discute se deve fechar a emigração, legalizar o êxodo ou investir no interior para fixar gente. Cada opção tem custo eleitoral e militar.',
      ],
      agenda: ['Os que partem', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · junho de 1967 · 10 centavos',
      lead: 'IGREJA DIVIDIDA SOBRE A GUERRA',
      sub: 'Missionários denunciam violências; PIDE vigia; hierarquia defende o Ultramar.',
      items: [
        { title: 'Igreja', text: 'Bispos e missionários no Ultramar criticam a guerra e a repressão. A hierarquia em Lisboa fala de dever cristão.' },
        { title: 'Moçambique', text: 'A FRELIMO reforça a presença em Cabo Delgado e no Niassa; Tete ainda é uma província tranquila.' },
        { title: 'Guiné', text: 'O PAIGC ocupa zonas do sul e o Exército responde com emboscadas de pára-quedistas.' },
      ],
      memoFrom: 'Ministério do Interior',
      memoRole: 'Confidencial',
      memoSubject: 'Igreja e Ultramar: a divisão nas missões',
      memoParagraphs: [
        'A morte do bispo da Beira, D. Sebastião Soares de Resende, crítico da ordem colonial, deixou a Igreja portuguesa mais dividida. Missionários no Ultramar denunciam violências e a PIDE vigia os mais críticos.',
        'O Governo discute entre dialogar com a hierarquia e vigiar os missionários estrangeiros, ou financiar missões e escolas para recuperar influência.',
      ],
      agenda: ['A Igreja dividida', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · outubro de 1967 · 10 centavos',
      lead: 'SECTOR F: TETE PREPARA NOVO COMANDO MILITAR',
      sub: 'Despacho conjunto propõe novo sector em Moçambique. Novembro trará cheias em Lisboa.',
      items: [
        { title: 'Moçambique', text: 'Um despacho conjunto propõe a criação do Sector F, em Tete, para antecipar a pressão da FRELIMO sobre o Zambeze e Cahora Bassa.' },
        { title: 'Angola', text: 'Rebocho Vaz abre estradas e aldeamentos no Leste; a UNITA consolida-se no Moxico.' },
        { title: 'Lisboa', text: 'Chuvas de Novembro ameaçam a cidade. As Finanças dão entrada ao Orçamento de 1968.' },
      ],
      memoFrom: 'Ministério da Defesa',
      memoRole: 'Reservado',
      memoSubject: 'Sector F (Tete) e as cheias de Novembro',
      memoParagraphs: [
        'Um despacho conjunto dos ministros do Ultramar e da Defesa redefine os conceitos de contra-subversão e propõe a criação do Sector F, em Tete, para antecipar a frente que a FRELIMO prepara no Niassa e no Zambeze.',
        'Em Novembro, cheias catastróficas na região de Lisboa deixam centenas de mortos e milhares de desalojados. Estudantes organizam brigadas de socorro — e a PIDE observa-os.',
      ],
      agenda: ['Sector F: Tete', 'As cheias de Novembro', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · abril de 1968 · 10 centavos',
      lead: 'SCHULZ SAI DE BISSAU; SPÍNOLA NOMEADO',
      sub: 'Brigadeiro Spínola substitui Schulz como Governador-Geral e Comandante-Chefe da Guiné em Maio.',
      items: [
        { title: 'Guiné', text: 'Spínola é nomeado a 2 de Maio; toma posse em Lisboa a 20 e chega a Bissau a 24.' },
        { title: 'Moçambique', text: 'A FRELIMO prepara o seu II Congresso em Matchedje, no Niassa.' },
        { title: 'Lisboa', text: 'Salazar, com 79 anos, mantém a rotina de sempre: São Bento, Estoril, audiências e despachos.' },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Confidencial',
      memoSubject: 'Nova governação da Guiné e o ano de 1968',
      memoParagraphs: [
        'A 2 de Maio, o Brigadeiro António de Spínola é nomeado Governador-Geral e Comandante-Chefe da Guiné, substituindo Arnaldo Schulz. Toma posse em Lisboa a 20 de Maio — dia em que se comemoram os oitenta anos da abolição da escravatura — e chega a Bissau a 24.',
        'Spínola promete uma Guiné diferente: mais contacto com as populações, mais tropas locais e uma linha política própria. Em Lisboa, alguns ministros desconfiam; o Presidente Américo Tomás observa.',
      ],
      agenda: ['Spínola em Bissau', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · julho de 1968 · 10 centavos',
      lead: 'VERÃO EM ESTORIL: SALAZAR DESCANSA',
      sub: 'Presidente do Conselho passa férias no Forte de Santo António. Governo nega boatos sobre a sua saúde.',
      items: [
        { title: 'Estoril', text: 'Salazar, 79 anos, passa os dias entre a varanda e os despachos. A imprensa estrangeira fala de cansaço.' },
        { title: 'Moçambique', text: 'A FRELIMO realiza o II Congresso em Matchedje; tensões internas e uma linha mais militar em torno de Samora Machel.' },
        { title: 'Guiné', text: 'Spínola percorre o interior, abre escolas e fala com chefes de tabanca. O PAIGC classifica-o de inimigo número um.' },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Reservado',
      memoSubject: 'Saúde do Presidente do Conselho e sucessão',
      memoParagraphs: [
        'Os médicos aconselham repouso. Salazar recusa internar-se e continua a despachar no Estoril; em São Bento, o gabinete trabalha como sempre.',
        'Américo Tomás, o único com poder constitucional para nomear e exonerar o Presidente do Conselho, acompanha a situação de perto. Ninguém em Lisboa fala em sucessão em voz alta.',
      ],
      agenda: ['A queda no Estoril', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · setembro de 1968 · 10 centavos',
      lead: 'HOSPITAL DA CRUZ VERMELHA: SALAZAR OPERADO',
      sub: 'Governo pede serenidade. Presidente da República conduz consultas discretas.',
      items: [
        { title: 'Lisboa', text: 'Salazar foi operado a um hematoma cerebral a 7 de Setembro e sofreu um AVC a 16. A imprensa estrangeira fala em morte iminente.' },
        { title: 'Palácio de Belém', text: 'Américo Tomás ouve o Conselho de Estado, os chefes militares e os notáveis. Caetano, Franco Nogueira e Deslandes são os nomes mais citados.' },
        { title: 'País', text: 'Três frentes de guerra e a economia a crescer: o País espera saber quem governa.' },
      ],
      memoFrom: 'Presidência da República',
      memoRole: 'Confidencial',
      memoSubject: 'Incapacidade do Presidente do Conselho e escolha do sucessor',
      memoParagraphs: [
        'A 16 de Setembro, às 13h45, Salazar sofreu um acidente vascular cerebral. O Presidente da República, Américo Tomás, é o único que pode exonerá-lo e nomear o sucessor; o Conselho de Estado e os chefes militares serão ouvidos.',
        'A 26 de Setembro, Tomás exonerará Salazar por razões de saúde e nomeará o sucessor — a escolha dependerá do equilíbrio de forças que o Governo construiu desde 1961. A 27, o novo Presidente do Conselho toma posse.',
      ],
      agenda: ['A Cadeira Vazia', 'A casa de São Bento'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · 1969 · 10 centavos',
      lead: 'ELEIÇÕES EM OUTUBRO: ALA LIBERAL APRESENTA-SE',
      sub: 'Novo Presidente do Conselho promete «continuidade que é movimento». Guerra continua nas três frentes.',
      items: [
        { title: 'Lisboa', text: 'A União Nacional abre as listas a candidatos «independentes»: Sá Carneiro, Miller Guerra, Balsemão e outros preparam uma Ala Liberal.' },
        { title: 'Guiné', text: 'Spínola consolida a sua linha de contacto com as populações; o PAIGC mantém bases em Conacri.' },
        { title: 'Mundo', text: 'O novo Presidente dos EUA, Nixon, fala de «vietnamização». Em Lisboa, os ultras desconfiam da Primavera.' },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Confidencial',
      memoSubject: 'A Primavera Marcelista e as eleições de Outubro',
      memoParagraphs: [
        'O novo Governo promete «continuidade que é movimento»: eleições em Outubro, revisão constitucional em preparação e uma ala liberal dentro das listas da União Nacional.',
        'A ala dura, a PIDE e o Presidente Tomás observam cada passo. A guerra nas três frentes continua e consome quase um terço das despesas do Estado.',
      ],
      agenda: ['A Primavera de Caetano'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · 1970 · 10 centavos',
      lead: 'GRANDES OPERAÇÕES EM MOÇAMBIQUE E NA GUINÉ',
      sub: 'Nó Górdio no planalto dos Macondes; Mar Verde contra Conacri. Morre Salazar em São Bento.',
      items: [
        { title: 'Moçambique', text: 'Mais de oito mil homens cercam as bases da FRELIMO no planalto dos Macondes, sob comando de Kaúlza de Arriaga.' },
        { title: 'Guiné', text: 'Spínola prepara um golpe de mão contra Conacri para derrubar Sékou Touré e libertar prisioneiros.' },
        { title: 'Lisboa', text: 'Salazar morre a 27 de Julho, em São Bento, sem nunca ter sabido que fora substituído. O funeral é nacional.' },
      ],
      memoFrom: 'Ministério da Defesa',
      memoRole: 'Reservado',
      memoSubject: 'Nó Górdio, Mar Verde e o legado de Salazar',
      memoParagraphs: [
        'Nó Górdio é a maior operação da guerra: comandos, pára-quedistas, fuzileiros, artilharia e aviação em redor das três bases da FRELIMO. Os serviços avisam que as bases podem estar vazias.',
        'Em Conacri, Mar Verde é alto risco: Touré sobreviveu a tentativas anteriores; a OUA e a ONU condenarão qualquer intervenção. A morte de Salazar a 27 de Julho abre o regime ao futuro.',
      ],
      agenda: ['O Ano das Grandes Operações'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · 1971 · 10 centavos',
      lead: 'REVISÃO CONSTITUCIONAL: «AUTONOMIA PROGRESSIVA»',
      sub: 'Lei 3/71 escreve a autonomia na Constituição e rejeita todas as propostas liberais. Ala Liberal divide-se.',
      items: [
        { title: 'Assembleia', text: 'A Ala Liberal exige liberdades e eleição directa do Presidente; a maioria rejeita tudo menos a «autonomia progressiva».' },
        { title: 'Lisboa', text: 'Em Julho, doze deputados liberais abandonam a Assembleia. No Verão, a polícia quebra uma manifestação sindical.' },
        { title: 'Mundo', text: 'O Conselho de Segurança aprova a Resolução 294 sobre a Guiné. Portugal continua orgulhosamente só.' },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Confidencial',
      memoSubject: 'Lei 3/71, Ala Liberal e a autonomia progressiva',
      memoParagraphs: [
        'A revisão constitucional de 1971 introduz a «autonomia progressiva das províncias ultramarinas» e rejeita todas as propostas da Ala Liberal. Os deputados liberais denunciam a revisão como uma farsa.',
        'O Governo pode levar a autonomia a sério — estatutos, conselhos eleitos, negociação — ou deixá-la como letra morta para acalmar a ONU e os aliados.',
      ],
      agenda: ['A Autonomia Progressiva'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · 1972 · 10 centavos',
      lead: 'SENGHOR APRESENTA PLANO DE PAZ PARA A GUINÉ',
      sub: 'Encontro em Cap Skiring com Spínola. Lisboa estuda resposta; ONU reconhece o PAIGC.',
      items: [
        { title: 'Guiné', text: 'Senghor propõe cessar-fogo, autonomia interna e independência numa comunidade luso-africana. Spínola mostra-se interessado.' },
        { title: 'Nações Unidas', text: 'A Assembleia-Geral reconhece o PAIGC como representante legítimo da Guiné e Cabo Verde; Conselho de Segurança aprova a 322.' },
        { title: 'Lisboa', text: 'A vigília da Capela do Rato, contra a guerra, é desmantelada pela polícia na noite de 31 de Dezembro.' },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Reservado',
      memoSubject: 'O plano de Senghor e a resposta portuguesa',
      memoParagraphs: [
        'A 18 de Maio de 1972, em Cap Skiring, Senghor apresenta a Spínola um plano em três fases: cessar-fogo e negociações; autonomia interna; independência numa comunidade luso-africana.',
        'Aceitar as negociações divide o Governo e os generais, mas pode abrir a porta a uma paz negociada. Recusar mantém a linha de sempre — e a guerra sem fim à vista.',
      ],
      agenda: ['O Plano de Senghor'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · 1973 · 10 centavos',
      lead: 'WIRIYAMU CHEGA À IMPRENSA BRITÂNICA',
      sub: 'The Times publica relato de missionários; Guiné-Bissau declara independência; capitães agitam-se.',
      items: [
        { title: 'Moçambique', text: 'A 10 de Julho, o The Times publica as denúncias de Wiriyamu. O Governo fala em campanha contra Portugal.' },
        { title: 'Guiné', text: 'A 24 de Setembro, o PAIGC declara unilateralmente a independência da Guiné-Bissau; o reconhecimento internacional será posterior e gradual.' },
        { title: 'Lisboa', text: 'O decreto 353/73 permite aos oficiais do Q.E.O. passarem para o quadro permanente e provoca reuniões clandestinas em Alcáçovas. O petróleo dispara em Outubro.' },
      ],
      memoFrom: 'Ministério do Interior',
      memoRole: 'Confidencial',
      memoSubject: 'Wiriyamu, a carreira dos capitães e o choque do petróleo',
      memoParagraphs: [
        'A imprensa britânica publicou em Julho as denúncias de missionários sobre Wiriyamu, em Tete. Portugal nega e acusa uma campanha estrangeira; o escândalo internacional não pára.',
        'O decreto 353/73 permite aos oficiais do Q.E.O. passarem para o quadro permanente e enfurece os capitães. O Movimento dos Capitães organiza-se; o choque do petróleo agrava a economia.',
      ],
      agenda: ['O Cerco'],
    },
    {
      masthead: 'Diário da Nação',
      edition: 'Portugal · 1974 · 10 centavos',
      lead: 'O PAÍS MUDA EM ABRIL',
      sub: 'Movimento das Forças Armadas derruba o Governo; junta abre caminho à descolonização.',
      items: [
        { title: 'Lisboa', text: 'O livro «Portugal e o Futuro», de Spínola, e a crise com os generais preparam o terreno. A 25 de Abril, os capitães saem à rua.' },
        { title: 'Ultramar', text: 'A Lei 7/74 abre caminho à independência das províncias. Argel e Lusaka negociam com o PAIGC e a FRELIMO.' },
        { title: 'Mundo', text: 'Portugal procura o seu lugar numa Europa democrática; chegam os retornados das províncias.' },
      ],
      memoFrom: 'Presidência do Conselho',
      memoRole: 'Reservado',
      memoSubject: 'A crise final e o 25 de Abril',
      memoParagraphs: [
        'O Movimento das Forças Armadas prepara um golpe para derrubar o Governo. Os generais leais são poucos e hesitantes; as ruas de Lisboa esperam.',
        'A última decisão do Governo pode ser entregar o poder e negociar a descolonização, assinar um acordo negociado, convocar eleições livres — ou resistir com as forças leais. O que decidir ficará na História.',
      ],
      agenda: ['O 25 de Abril'],
    },
  ];
  return [...base, ...PREC_BRIEFINGS][turn] ?? base[0];
}
