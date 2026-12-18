import type { Briefing } from '../era1961/briefings';

export const PREC_TURN_INFO: { period: string; chapter: string; short: string }[] = [
  { period: 'abril — setembro de 1974', chapter: 'Livro VI · A Junta e a maioria silenciosa', short: 'Abr–Set 1974' },
  { period: 'outubro de 1974 — março de 1975', chapter: 'Livro VI · O 11 de Março', short: 'Out 74–Mar 75' },
  { period: 'abril — julho de 1975', chapter: 'Livro VI · O 25 de Abril de 1975', short: 'Abr–Jul 1975' },
  { period: 'julho — novembro de 1975', chapter: 'Livro VI · O Verão Quente', short: 'Jul–Nov 1975' },
  { period: 'dezembro de 1975 — julho de 1976', chapter: 'Livro VI · A Constituição', short: 'Dez 75–Jul 1976' },
];

/**
 * Livro VI briefings (turns 30–34): the PREC period. Anchored on the History Desk dossier
 * research/history/2026-12-16-dossier-prec-1974-1976.md; every contested attribution is worded
 * as attributed, and all newspapers are fictional period papers.
 */
export const PREC_BRIEFINGS: Briefing[] = [
  {
    masthead: 'A Hora Nova',
    edition: 'Portugal · abril — setembro de 1974 · 1$50',
    lead: 'O PAÍS MUDA EM ABRIL',
    sub: 'Junta de Salvação Nacional promete democratização; Spínola chega à Presidência em Maio. Governo provisório discute o Ultramar.',
    items: [
      {
        title: 'Lisboa',
        text: 'A 25 de Abril, o Movimento das Forças Armadas derrubou o Governo. A Junta de Salvação Nacional libertou presos políticos e suspendeu a censura; o 1.º de Maio encheu as ruas.',
      },
      {
        title: 'Ultramar',
        text: 'A 27 de Julho, a Lei 7/74 reconhece o direito das províncias à autodeterminação e independência. Em Argel e Lusaka começam contactos com o PAIGC e a FRELIMO.',
      },
      {
        title: 'Governo',
        text: 'O I Governo Provisório, chefiado por Palma Carlos, divide-se sobre o ritmo das reformas e o lugar do PCP. Spínola insiste numa presidência forte.',
      },
    ],
    memoFrom: 'Presidência do Conselho',
    memoRole: 'Reservado',
    memoSubject: 'O Governo provisório, o PCP e a descolonização',
    memoParagraphs: [
      'A revolução aberta em Abril deixa duas feridas ao mesmo tempo: os partidos e os sindicatos exigem liberdade e o PCP reivindica um lugar no Governo; em Lisboa, Spínola e os militares moderados falam em «salvar a Nação do caos». A 28 de Setembro, o Presidente apela à «maioria silenciosa» e tenta um golpe de força — as barricadas da esquerda e os oficiais do MFA detêm-no.',
      'O Ultramar não espera: a Lei 7/74 já prometeu independência. Negociar depressa com o PAIGC e a FRELIMO abre a porta a uma descolonização pacífica; adiar ou recuar alimenta a guerra e os colonos.',
    ],
    agenda: ['O Governo provisório e o PCP', 'A Lei 7/74 e a descolonização', 'A crise de 28 de Setembro'],
  },
  {
    masthead: 'A Hora Nova',
    edition: 'Portugal · março de 1975 · 2$00',
    lead: 'GOLPE DE SPÍNOLA FRACASSA A 11 DE MARÇO',
    sub: 'Militares ligados a Spínola tentam tomar o poder; Spínola foge para Espanha. Governo responde com nacionalizações da banca e Conselho da Revolução.',
    items: [
      {
        title: 'Lisboa',
        text: 'A 11 de Março, pára-quedistas atacaram o RAL 1 e tentaram um golpe de estado. A tentativa falhou; Spínola refugiou-se em Espanha. A 14, o Governo nacionalizou a banca e criou o Conselho da Revolução.',
      },
      {
        title: 'Economia',
        text: 'A banca e grandes empresas passam para o Estado; as comissões de trabalhadores multiplicam-se; a reforma agrária avança no Alentejo. Os patrões falam em caos; a esquerda fala em vitória.',
      },
      {
        title: 'Segurança',
        text: 'O COPCON e as comissões de trabalhadores pedem mais iniciativa para a revolução; os moderados temem que a segurança fique entregue a uma facção militar. O MFA permanece dividido.',
      },
    ],
    memoFrom: 'Conselho da Revolução',
    memoRole: 'Confidencial',
    memoSubject: 'O 11 de Março, as nacionalizações e o Conselho da Revolução',
    memoParagraphs: [
      'A tentativa de golpe de 11 de Março acelerou a revolução: a banca foi nacionalizada a 14, o Conselho da Revolução concentrou poderes e o MFA viu crescer a sua ala radical. A esquerda exige que se vá até ao fim; os moderados avisam que a radicalização perde a autoridade.',
      'O Conselho da Revolução e o MFA decidem o ritmo da transformação económica e da ordem nas ruas. A esquerda quer aprofundar as conquistas; os moderados pedem limites e uma via pluralista para o futuro.',
    ],
    agenda: ['O 11 de Março e as nacionalizações', 'O COPCON e a ordem nas ruas', 'O Conselho da Revolução e o MFA'],
  },
  {
    masthead: 'A Hora Nova',
    edition: 'Portugal · julho de 1975 · 2$50',
    lead: 'CONSTITUINTE: PS VENCE COM 37,9%',
    sub: 'Afluência de 91,7% nas primeiras eleições livres em 50 anos. PS à frente do PPD, PCP e CDS. Descolonização acelera-se; retornados chegam às centenas de milhares.',
    items: [
      {
        title: 'Constituinte',
        text: 'O Pacto MFA-Partidos, assinado a 11 de Abril, garante as eleições para a Assembleia Constituinte a 25 de Abril. Nesse dia, 91,7% dos eleitores votaram: PS 37,9%, PPD 26,4%, PCP 12,5%, CDS 7,6%. O PS de Mário Soares reivindica o mandato, mas o executivo continua provisional.',
      },
      {
        title: 'Descolonização',
        text: 'Moçambique é independente a 25 de Junho, Cabo Verde a 5 de Julho e São Tomé e Príncipe a 12 de Julho. Angola prepara-se para Novembro; Timor debate-se entre partidos.',
      },
      {
        title: 'Norte',
        text: 'A 10 de Julho, o PS e os ministros do PPD deixam o IV Governo Provisório. A violência contra sedes de esquerda começa a alastrar no Norte e no Centro.',
      },
    ],
    memoFrom: 'Presidência do Conselho',
    memoRole: 'Reservado',
    memoSubject: 'O mandato das urnas, os retornados e a tensão no Norte',
    memoParagraphs: [
      'O povo votou maioritariamente à esquerda moderada e ao centro-direita. Respeitar o resultado reconhece o mandato do PS e dá à Constituinte autoridade para escrever a Constituição; o executivo continua provisional até à formação de um Governo constitucional após as eleições de 1976. Partilhar o poder com o MFA e a esquerda radical pode salvar a revolução, mas afasta eleitores e alarga a fractura.',
      'A independência das províncias lança centenas de milhares de retornados em Portugal. Acolhê-los com um plano nacional custa dinheiro e cria fricção; deixá-los entregues à sorte envenena o Norte e o país inteiro.',
    ],
    agenda: ['O resultado das urnas', 'A descolonização e os retornados', 'O Governo e a violência no Norte'],
  },
  {
    masthead: 'A Hora Nova',
    edition: 'Portugal · setembro de 1975 · 3$00',
    lead: 'VERÃO QUENTE: ATENTADOS E MARCHAS DIVIDEM O PAÍS',
    sub: 'Sedes de partidos e jornais de esquerda atacadas no Norte e Centro; autoria atribuída a grupos anticomunistas clandestinos. Braga, Fonte Luminosa, Documento dos Nove e queda de Vasco Gonçalves.',
    items: [
      {
        title: 'Violência',
        text: 'Entre Julho e Agosto, ataques a sedes do PCP e da esquerda multiplicam-se no Norte e Centro; há mortos em Aveiro, Guimarães, Famalicão e Fafe. A autoria é atribuída a grupos anticomunistas clandestinos, sem comando único comprovado.',
      },
      {
        title: 'Exército',
        text: 'O Documento dos Nove (8 de Agosto), dos militares moderados, propõe uma saída pluralista. Vasco Gonçalves cai no fim de Agosto; em Setembro toma posse o VI Governo Provisório, de Pinheiro de Azevedo.',
      },
      {
        title: '25 de Novembro',
        text: 'A 25 de Novembro, cerca de mil pára-quedistas de Tancos ocupam a Região Aérea de Monsanto e bases aéreas. Costa Gomes declara estado de sítio na região de Lisboa; oficiais do Grupo dos Nove recuperam o controlo.',
      },
    ],
    memoFrom: 'Conselho da Revolução',
    memoRole: 'Confidencial',
    memoSubject: 'O Verão Quente, a Igreja do Norte e o 25 de Novembro',
    memoParagraphs: [
      'O País vive entre o medo e a raiva: famílias católicas do Norte temem uma revolução anticlerical; militantes de esquerda temem uma reacção das direitas; o Exército divide-se entre COPCON, gonçalvistas e os Nove. Atentados como os de Famalicão e Fafe são atribuídos a redes anticomunistas clandestinas — sem comando único, mas com apoio de sectores da Igreja e do estrangeiro.',
      'A 25 de Novembro, uma tentativa militar da esquerda radical é derrotada pela facção moderada. A forma como o Governo responder — legalidade, estado de sítio ou mobilização das ruas — decide se Portugal terá a Constituição de 1976 ou uma guerra civil.',
    ],
    agenda: ['O Verão Quente', 'A Igreja do Norte', 'O 25 de Novembro'],
  },
  {
    masthead: 'A Hora Nova',
    edition: 'Portugal · julho de 1976 · 3$50',
    lead: 'CONSTITUIÇÃO APROVADA; GOVERNO CONSTITUCIONAL EM JULHO',
    sub: 'Assembleia Constituinte aprova a 2 de Abril o texto que entra em vigor a 25 de Abril de 1976. As legislativas de 25 de Abril abrem caminho ao I Governo Constitucional de Mário Soares, em Julho de 1976.',
    items: [
      {
        title: 'Constituição',
        text: 'A 2 de Abril de 1976, a Constituinte aprova a Constituição: democracia pluralista, sufrágio universal, direitos fundamentais — e nacionalizações, reforma agrária e direitos dos trabalhadores como conquistas de Abril.',
      },
      {
        title: 'Eleições',
        text: 'A 25 de Abril de 1976, o País vota nas primeiras legislativas livres em 50 anos; o PS vence sem maioria absoluta e o executivo continua provisional até 23 de Julho. A 27 de Junho, Ramalho Eanes é eleito Presidente. A 23 de Julho de 1976, Mário Soares forma o I Governo Constitucional.',
      },
      {
        title: 'Mundo',
        text: 'Angola é independente a 11 de Novembro de 1975; Timor-Leste proclama a independência a 28 de Novembro e é invadido pela Indonésia a 7 de Dezembro. Os retornados continuam a chegar.',
      },
    ],
    memoFrom: 'Presidência da República',
    memoRole: 'Reservado',
    memoSubject: 'A Constituição, as eleições e a consolidação da República',
    memoParagraphs: [
      'A Constituição foi escrita num compromisso frágil entre os partidos, o MFA e os movimentos sociais. Aplicá-la com eleições livres e transferência de poder consolida a democracia; alterá-la para travar as conquistas de Abril restaura a ordem conservadora; subordiná-la ao poder revolucionário ou à tutela militar abre uma república popular ou um novo autoritarismo.',
      'A 25 de Abril de 1976, o País fecha o ciclo aberto em 1961 com eleições verdadeiras; a 23 de Julho de 1976, Mário Soares forma o I Governo Constitucional. A forma como o novo executivo aplica a Constituição decide o regime que sai do PREC.',
    ],
    agenda: ['A Constituição de 1976', 'As eleições de 25 de Abril', 'O I Governo Constitucional'],
  },
];
