import type { OperationProfile } from '../../../sim/theatre';

/**
 * Golpe de mão dos Fuzileiros contra bases da UPA (Angola, 1961–62) — discreet umbrella card.
 * Anchors: History Desk operations dossier §4.3 (DFE 1 created 13 Oct 1961, arrived Luanda 10 Nov 1961;
 * «Comandos» designation only from 1963 with CI 25 Quibala; Três Mosqueteiros 18 Oct 1962 was paratroopers,
 * not fuzileiros; small raids routine, no single matching fuzileiro raid documented).
 * Representative DFE raid; all speakers and soldiers are fictional.
 */
export const COMANDOS_PROFILE: OperationProfile = {
  opId: 'op_comandos',
  name: 'Golpe de mão dos Fuzileiros contra bases da UPA',
  theatre: 'angola',
  secrecy: 'discreta',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'reservados', 'requisicao'],
  commanders: [
    {
      id: 'dfe1',
      name: 'Destacamento de Fuzileiros Especiais n.º 1',
      role: 'Fuzileiros · DFE 1, chegado a Luanda em 10 de Novembro de 1961',
      branch: 'fuzileiros',
      fit: 0.86,
      note: 'Criado em Outubro de 1961 e chegado a Luanda a 10 de Novembro; especializado em assaltos anfíbios e fluviais.',
    },
    {
      id: 'comando_especial',
      name: 'Comando das Forças Especiais',
      role: 'Pára-quedistas e forças especiais · comando colectivo',
      branch: 'exercito',
      fit: 0.72,
      note: 'Em 1961–62 ainda não havia unidades com a designação «Comandos»; essa designação só aparece em 1963, com o CI 25, na Quibala.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'PV-2, T-6 e Alouette II',
      branch: 'forcaAerea',
      fit: 0.64,
      note: 'A aviação dá apoio de fogo e transporte heliportado, mas não segura o objectivo no chão.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'dfe1', intel: 'normal' },
  baselineTurn: 3,
  reference: { controlo: 88, guerrilha: 17, apoio: 58, internacional: 39, fit: 1.05 },
  phases: [
    {
      id: 'comandos_assalto',
      title: 'Desembarque e assalto ao acampamento',
      turnOffset: 0,
      points: ['luanda', 'ambriz', 'acampamento'],
      routes: ['r_comandos_mar', 'r_comandos_assalto'],
      sceneId: 'comandos_assalto',
      situationPt: 'Lanchas e botes do DFE 1 aproximam-se de noite da costa perto de Ambriz; os fuzileiros sobem a mata em silêncio até ao acampamento da UPA no interior.',
      situationEn: 'DFE 1 launches and boats approach the coast near Ambriz at night; the marines move silently through the bush towards the UPA camp inland.',
      progress: {
        falha: 'O desembarque é detectado e o acampamento está vazio; os fuzileiros retiram-se sob fogo sem material nem prisioneiros.',
        parcial: 'O acampamento é atingido, mas a UPA reage a tempo e parte dos homens escapa pela mata com armas e documentos.',
        historico: 'Fuzileiros do DFE 1 desembarcam de noite perto de Ambriz e assaltam um acampamento da UPA no interior; capturam armas e documentação, mas a maior parte dos guerrilheiros dispersa-se na mata e há civis apanhados no fogo.',
        sucesso: 'O assalto é rápido e limpo: o acampamento é tomado, capturam-se armas e documentos e não se registam baixas civis.',
        excepcional: 'História alternativa: o golpe de mão desmonta a rede da UPA no sector, captura chefes e documentação sem baixas civis e a retirada faz-se sem uma única baixa portuguesa.',
      },
    },
    {
      id: 'comandos_batida',
      title: 'Batida e emboscadas nas vias de fuga',
      turnOffset: 1,
      points: ['acampamento', 'zala', 'onzo'],
      routes: ['r_comandos_batida', 'r_comandos_emboscada'],
      sceneId: 'comandos_batida',
      situationPt: 'Nos dias seguintes, fuzileiros e guarnições vizinhas batem picadas e vias de fuga; a UPA dispersa-se na mata e volta a instalar-se mais longe, sem comunicado público.',
      situationEn: 'In the following days marines and neighbouring garrisons sweep tracks and escape routes; the UPA scatters into the bush and re-establishes further away, with no public statement.',
      progress: {
        falha: 'Sem guias nem reforços, a batida perde-se na mata; a UPA reocupa o acampamento dias depois e a operação não deixa rasto.',
        parcial: 'A batida encontra pegadas e algum material abandonado, mas os guerrilheiros já atravessaram a fronteira ou refugiaram-se nas sanzalas.',
        historico: 'Nos dias seguintes, patrulhas e emboscadas nas vias de fuga apanham alguns grupos isolados e recuperam material; a UPA dispersa-se e volta a instalar-se noutro acampamento. A operação é discreta e não há comunicado público.',
        sucesso: 'As emboscadas nas vias de fuga fecham a retirada: a UPA perde homens e material e demora semanas a reorganizar-se no sector.',
        excepcional: 'História alternativa: a batida e as emboscadas apanham os grupos em fuga e desarticulam a rede local da UPA; a operação termina em silêncio, sem baixas civis e sem eco na imprensa.',
      },
      effects: { angola: { controlo: 0.3, guerrilha: -0.8 } },
      effectsByGrade: {
        falha: { angola: { guerrilha: 0.2 } },
        parcial: { angola: { guerrilha: -0.3 } },
        sucesso: { angola: { controlo: 0.4, guerrilha: -1.2 } },
        excepcional: { angola: { controlo: 0.5, guerrilha: -1.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Golpe de mão falhado',
      outcome:
        'O desembarque é detectado e o acampamento está vazio; os fuzileiros retiram-se sob fogo sem material nem prisioneiros. A operação fica em silêncio, mas o custo em homens e munições pesa no comando.',
      effects: { angola: { guerrilha: 0.4, apoio: -0.3 }, meters: { exercito: -0.5, opiniao: -0.2 } },
    },
    parcial: {
      grade: 'parcial',
      title: 'Acampamento tomado, UPA dispersa',
      outcome:
        'Os fuzileiros tomam o acampamento e capturam algum material, mas a UPA reage a tempo e dispersa-se pela mata. A operação discreta não traz crédito público e o comando pergunta se valeu o risco.',
      effects: { angola: { controlo: 0.2, guerrilha: -0.5, apoio: -0.2 }, meters: { exercito: 0.1 } },
    },
    historico: {
      grade: 'historico',
      title: 'Fuzileiros: golpe de mão no Norte',
      outcome:
        'Fuzileiros do DFE 1 desembarcam de noite perto de Ambriz e assaltam um acampamento da UPA no interior. Capturam armas e documentação, dispersam os guerrilheiros e retiram-se antes do amanhecer; há baixas civis na área e nenhum comunicado público. A operação é discreta: não há crédito político nem eco na imprensa.',
      effects: {
        angola: { controlo: 0.6, guerrilha: -1.6, apoio: -0.2 },
        meters: { exercito: 0.3 },
        flags: { comandosFeito: true },
      },
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Fuzileiros: assalto limpo',
      outcome:
        'O assalto é rápido e limpo: o acampamento é tomado com armas, documentos e prisioneiros, sem baixas civis e com retirada segura. A operação continua discreta, mas nos círculos militares e entre os colonos do Norte corre a notícia de que os fuzileiros sabem onde bater.',
      effects: {
        angola: { controlo: 0.9, guerrilha: -2.2, apoio: -0.1 },
        meters: { exercito: 0.6, opiniao: 0.2 },
        flags: { comandosFeito: true },
      },
      press: '«FUZILEIROS DESMANTELAM BASE DA UPA NO NORTE» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Fuzileiros: a rede da UPA desarticulada',
      outcome:
        'História alternativa: o golpe de mão captura os chefes e a documentação da rede da UPA no sector, sem baixas civis e sem uma única baixa portuguesa. A operação termina em silêncio; durante semanas, a UPA não consegue reorganizar-se no Norte.',
      effects: {
        angola: { controlo: 1.2, guerrilha: -2.8, apoio: 0.2 },
        meters: { exercito: 0.8, opiniao: 0.6, autoridade: 0.2 },
        flags: { comandosFeito: true, comandosExcepcional: true },
      },
      press: '«GOLPE DE MÃO NO NORTE: REDE DA UPA DESARTICULADA» — A Hora Nova',
    },
  },
  scenes: {
    comandos_assalto: {
      id: 'comandos_assalto',
      opId: 'op_comandos',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Norte, perto de Ambriz (esquema representativo)',
      dateLabel: '1961–1962',
      title: 'Fuzileiros — o golpe de mão',
      mapId: 'angola_norte',
      callouts: [
        {
          pointId: 'acampamento',
          kind: 'terreno',
          textPt: 'Acampamento da UPA no interior, junto de sanzalas: os relatórios portugueses falam de baixas civis inevitáveis.',
          textEn: 'UPA camp inland, close to sanzalas: Portuguese reports mention civilian casualties that could not be avoided.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.3',
        },
        {
          routeId: 'r_comandos_mar',
          kind: 'data',
          textPt: 'O DFE 1 é criado a 13 de Outubro de 1961 e chega a Luanda a 10 de Novembro; em 1961–62 não há ainda «Comandos».',
          textEn: 'DFE 1 is created on 13 October 1961 and reaches Luanda on 10 November; in 1961–62 there are no “Comandos” yet.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.3',
        },
      ],
      highlightPoints: ['luanda', 'ambriz', 'acampamento'],
      highlightRoutes: ['r_comandos_mar', 'r_comandos_assalto'],
      blocks: [
        {
          kind: 'narrator',
          text: 'Novembro de 1961. O Destacamento de Fuzileiros Especiais n.º 1 chegou a Luanda a 10 de Novembro, depois de criado em Outubro. Nos meses seguintes, lanchas e botes levam pequenos destacamentos ao longo da costa, de noite, para assaltar acampamentos da UPA no interior. Esta acção é representativa dos golpes de mão de fuzileiros em 1961–62; não corresponde a uma única operação documentada. Em 1961–62 ainda não existiam unidades com o nome «Comandos»: essa designação só aparece em 1963, com o CI 25, na Quibala.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Nunes',
          role: 'Destacamento de Fuzileiros · personagem ficcional',
          text: 'Desembarcamos em silêncio e voltamos antes do sol. O acampamento fica a duas horas de mata; quem fizer fogo antes da hora avisa a UPA e o resto é emboscada.',
        },
        {
          kind: 'narrator',
          text: 'O golpe de mão é a arma dos pequenos números: surpresa, velocidade e uma retirada limpa. Os fuzileiros levam armas ligeiras, granadas e rádio; a Força Aérea fica de sobreaviso, com PV-2 e T-6 prontos a intervir, e os helicópteros Alouette podem retirar feridos se o terreno deixar.',
        },
        {
          kind: 'speech',
          speaker: 'Guia Samba',
          role: 'Guia local · personagem ficcional',
          text: 'O acampamento está na clareira, mas há sanzalas a duzentos passos. Se atirarem para as cabanas, acertam em gente que não tem culpa da guerra.',
        },
        {
          kind: 'narrator',
          text: 'Ao amanhecer, os fuzileiros entram no acampamento. Capturam armas e documentação; a UPA dispersa-se na mata. As bases da UPA ficam muitas vezes junto de povoações, e os relatórios portugueses falam de baixas civis que a operação não conseguiu evitar.',
        },
      ],
    },
    comandos_batida: {
      id: 'comandos_batida',
      opId: 'op_comandos',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Dembos e estradas do Norte',
      dateLabel: '1962',
      title: 'Fuzileiros — a batida',
      mapId: 'angola_norte',
      callouts: [
        {
          routeId: 'r_comandos_batida',
          kind: 'data',
          textPt: 'O Centro de Instrução de Zemba (1962) é embrião das forças especiais; «Comandos» só surge em 1963, com o CI 25, na Quibala.',
          textEn: 'Zemba Instruction Centre (1962), forerunner of special forces; “Comandos” only appears in 1963, with CI 25 at Quibala.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.3',
        },
        {
          pointId: 'onzo',
          kind: 'terreno',
          textPt: 'Emboscadas nas vias de fuga apanham grupos isolados e recuperam armas; o golpe de mão não decide a guerra.',
          textEn: 'Ambushes on escape routes catch isolated groups and recover weapons; the raid does not decide the war.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.3',
        },
      ],
      highlightPoints: ['acampamento', 'zala', 'onzo'],
      highlightRoutes: ['r_comandos_batida', 'r_comandos_emboscada'],
      blocks: [
        {
          kind: 'narrator',
          text: 'Nos dias seguintes à acção, os fuzileiros e as guarnições vizinhas batem as picadas e as vias de fuga. Não há comunicado público: em Lisboa, estas operações fazem-se em silêncio, longe dos jornais e dos discursos.',
        },
        {
          kind: 'speech',
          speaker: 'Cabo Tavares',
          role: 'Destacamento de Fuzileiros · personagem ficcional',
          text: 'Encontrámos rastos a sair da clareira em direcção ao rio. Se não os seguirmos hoje, amanhã já estão noutra sanzala e nós voltamos a atacar um acampamento vazio.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO RESERVADO — GOLPE DE MÃO (texto ilustrativo). Acampamento atingido; armas e documentação capturadas; prisioneiros: 2. Baixas civis confirmadas na área: 3. Comunicado público: nenhum. Observações: a UPA dispersou-se; recomenda-se batida nas vias de fuga e vigilância das sanzalas vizinhas.',
        },
        {
          kind: 'narrator',
          text: 'As emboscadas nas vias de fuga apanham grupos isolados e recuperam armas e mantimentos; a maior parte dos guerrilheiros dispersa-se e volta a instalar-se mais longe. Em 1962, o Exército cria o Centro de Instrução de Zemba, embrião das futuras forças especiais. O golpe de mão não decide a guerra: ganha tempo, material e alguns mapas — e paga-se em baixas civis que ninguém conta nos comunicados.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Nunes',
          role: 'Destacamento de Fuzileiros · personagem ficcional',
          text: 'Trouxemos documentos, armas e dois prisioneiros. Não trouxemos o acampamento: quando voltarmos, já lá não está ninguém. Esta guerra é assim — quem chega tarde encontra cinza.',
        },
      ],
    },
  },
};
