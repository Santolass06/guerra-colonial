import type { OperationProfile } from '../../../sim/theatre';

/**
 * Operação Águia (Moçambique, Cabo Delgado, 2 Jul–6 Sep 1965) — public sweep of the Maconde plateau.
 * Anchors: History Desk operations dossier (Agrupamento 23: BCaç 558 + BCaç de Nampula + 8.8 cm battery;
 * sweeps Águia Branca, Amarela, d'Ouro, Vermelha; posts held, most of the plateau population beyond control;
 * ~10 dead and 45–46 wounded Portuguese; no single named commander documented — collective command used).
 */
export const AGUIA_PROFILE: OperationProfile = {
  opId: 'op_aguia',
  name: 'Operação Águia',
  theatre: 'mocambique',
  secrecy: 'publica',
  mapId: 'cabo_delgado',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'agrupamento23',
      name: 'Comando do Agrupamento 23',
      role: 'BCaç 558 e BCaç de Nampula',
      branch: 'exercito',
      fit: 0.86,
      note: 'O agrupamento histórico: infantaria, artilharia de 8,8 cm e apoio aéreo.',
    },
    {
      id: 'regiao',
      name: 'Comando da Região Militar',
      role: 'Comando superior · Moçambique',
      branch: 'exercito',
      fit: 0.72,
      note: 'Mais distante do planalto e das colunas de varredura.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'Apoio aéreo e transporte',
      branch: 'forcaAerea',
      fit: 0.64,
      note: 'Sem infantaria suficiente, o planalto fica por varrer.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'agrupamento23', intel: 'normal' },
  baselineTurn: 13,
  reference: { controlo: 82, guerrilha: 16, apoio: 55, internacional: 44, fit: 1.09 },
  phases: [
    {
      id: 'aguia_varredura',
      title: 'Águia Branca, Amarela, d’Ouro e Vermelha',
      turnOffset: 0,
      points: ['mueda', 'nangololo', 'miteda', 'gungunhana'],
      routes: ['r_mueda_gungunhana', 'r_mueda_moz', 'r_mueda_nampula'],
      sceneId: 'aguia_varredura',
      situationPt: 'O Agrupamento 23 sai de Mueda e varre o planalto dos Macondes em quatro fases — Águia Branca, Amarela, d’Ouro e Vermelha — entre o Rovuma e o Messalo.',
      situationEn: 'Agrupamento 23 pushes out of Mueda and sweeps the Maconde plateau in four phases — Águia Branca, Amarela, d’Ouro and Vermelha — between the Rovuma and the Messalo.',
      progress: {
        falha: 'As colunas foram emboscadas e retiraram-se do planalto; a FRELIMO mantém as bases e a população.',
        parcial: 'As colunas atingiram alguns objectivos, mas as emboscadas e as minas travaram a varredura.',
        historico: 'O Agrupamento 23 varreu o planalto em quatro fases (Águia Branca, Amarela, d’Ouro e Vermelha); os postos mantiveram-se, mas a maior parte da população do planalto ficou fora do controlo português.',
        sucesso: 'As bases da FRELIMO foram desmanteladas com menos baixas; os postos de Mueda, Nangololo e Miteda seguraram o planalto.',
        excepcional: 'A FRELIMO foi expulsa do planalto com perdas pesadas e a população regressou às povoações; o Norte de Moçambique ganhou uma trégua rara.',
      },
    },
    {
      id: 'aguia_planalto',
      title: 'O planalto depois da Águia',
      turnOffset: 1,
      points: ['mueda', 'nangololo', 'miteda'],
      routes: ['r_mueda_gungunhana'],
      sceneId: 'aguia_planalto',
      situationPt: 'As colunas regressam às bases e ficam os postos; nas picadas os sapadores levantam minas e as escoltas passam a sair de dia, em coluna fechada.',
      situationEn: 'The columns return to base and the posts remain; sappers lift mines from the tracks and escorts begin moving by day in closed column.',
      progress: {
        falha: 'O planalto ficou aberto à FRELIMO; os postos isolados vivem de reabastecimento aéreo.',
        parcial: 'Os postos aguentam, mas as colunas de reabastecimento são emboscadas nas picadas.',
        historico: 'Os postos mantêm-se; a FRELIMO evita a batalha, conserva forças e refugia-se na Tanzânia, enquanto a população do planalto continua afastada.',
        sucesso: 'Os postos consolidam-se e as picadas voltam a ser patrulhadas; a FRELIMO recua para a fronteira.',
        excepcional: 'O planalto fica ligado por estradas seguras e a administração regressa; a FRELIMO perde a retaguarda no Norte.',
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Águia ferida',
      outcome:
        'As colunas foram emboscadas e retiraram-se com perdas. A FRELIMO mantém as bases do planalto e o Governo evita falar de derrota.',
      effects: { mocambique: { controlo: 0.8, guerrilha: 0.2, apoio: -0.8 }, meters: { opiniao: -0.5 } },
      press: '«OPERAÇÃO NO NORTE TERMINA SEM OBJECTIVOS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Águia a meio voo',
      outcome:
        'As colunas atingiram alguns objectivos, mas as minas e as emboscadas travaram a varredura. Os postos aguentam-se; a FRELIMO conserva forças.',
      effects: { mocambique: { controlo: 1.6, guerrilha: -0.3, apoio: -1.0 } },
      press: '«PLANALTO DOS MACONDES: VARREDURA INCOMPLETA» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Águia: o planalto varrido',
      outcome:
        'O Agrupamento 23 varreu o planalto entre 2 de Julho e 6 de Setembro de 1965. Os postos mantiveram-se, com cerca de dez mortos e quarenta e cinco feridos portugueses; a FRELIMO evitou a batalha e a maior parte da população do planalto ficou fora do controlo português.',
      effects: { mocambique: { controlo: 2.6, guerrilha: -0.7, apoio: -1.0 }, flags: { aguiaFeita: true } },
      press: '«OPERAÇÃO ÁGUIA: PLANALTO DOS MACONDES VARRIDO» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Águia: postos consolidados',
      outcome:
        'As bases da FRELIMO foram desmanteladas com menos baixas e os postos de Mueda, Nangololo e Miteda seguraram o planalto. A população continua desconfiada, mas as picadas voltam a ser patrulhadas.',
      effects: {
        mocambique: { controlo: 3.4, guerrilha: -1.2, apoio: -0.8 },
        flags: { aguiaFeita: true },
        meters: { opiniao: 0.5, internacional: 0.5 },
      },
      press: '«ÁGUIA: NORTE DE MOÇAMBIQUE SOB CONTROLO» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Águia: o planalto reconquistado',
      outcome:
        'A FRELIMO foi expulsa do planalto com perdas pesadas e a população regressou às povoações. O Norte de Moçambique ganha uma trégua rara — e o Governo uma vitória que pode mostrar ao Mundo.',
      effects: {
        mocambique: { controlo: 4.2, guerrilha: -1.8, apoio: -0.5 },
        flags: { aguiaFeita: true, aguiaExcepcional: true },
        meters: { opiniao: 1.0, internacional: 1.0 },
      },
      press: '«VITÓRIA NO PLANALTO: POPULAÇÃO REGRESSA A MUEDA» — A Hora Nova',
    },
  },
  scenes: {
    aguia_varredura: {
      id: 'aguia_varredura',
      opId: 'op_aguia',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Moçambique · Cabo Delgado',
      dateLabel: '2 de julho — 6 de setembro de 1965',
      title: 'Águia — a varredura do planalto',
      mapId: 'cabo_delgado',
      callouts: [
        {
          pointId: 'mueda',
          kind: 'efectivo',
          textPt: 'Agrupamento 23: BCaç 558, BCaç de Nampula, bateria de 8,8 cm e aviação, entre 2 de Julho e 6 de Setembro de 1965.',
          textEn: 'Agrupamento 23: BCaç 558, BCaç de Nampula, an 8.8 cm battery and aircraft, between 2 July and 6 September 1965.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.8',
        },
        {
          pointId: 'gungunhana',
          kind: 'terreno',
          textPt: 'A FRELIMO dispersa-se e deixa minas nas picadas; a maior parte da população do planalto fica fora do controlo.',
          textEn: 'FRELIMO disperses and leaves mines on the tracks; most of the plateau population stays outside government control.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.8',
        },
      ],
      highlightPoints: ['mueda', 'nangololo', 'miteda', 'gungunhana'],
      highlightRoutes: ['r_mueda_gungunhana', 'r_mueda_moz', 'r_mueda_nampula'],
      blocks: [
        {
          kind: 'narrator',
          text: '2 de Julho de 1965. O Agrupamento 23 — o BCaç 558, o BCaç de Nampula, uma bateria de 8,8 cm e aviação — sai de Mueda para varrer o planalto dos Macondes entre o Rovuma e o Messalo. A operação chama-se Águia e divide-se em quatro fases: Águia Branca, Amarela, d’Ouro e Vermelha.',
        },
        {
          kind: 'narrator',
          text: 'A FRELIMO, instalada no planalto desde 1964, não espera pelas colunas em campo aberto. Desfaz os acampamentos, dispersa os guerrilheiros e deixa minas e emboscadas nas picadas. As colunas portuguesas tomam posições e mantêm postos em Mueda, Nangololo, Diaca, Mocímboa do Rovuma e Nangade.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Matos',
          role: 'Companhia do BCaç 558 · personagem ficcional',
          text: 'Meu comandante, a picada está minada até ao cruzamento. Os homens que aqui estavam já lá não estão: levaram as cabanas, o gado e as mulheres para o mato. Se avançarmos, tomamos o vazio; se ficarmos, eles voltam à noite.',
        },
        {
          kind: 'narrator',
          text: 'Até 6 de Setembro, as colunas cumprem as quatro fases. Os postos mantêm-se e a FRELIMO evita a batalha decisiva, conservando forças e a passagem para a Tanzânia. Do lado português, cerca de dez mortos e quarenta e cinco feridos. A maior parte da população do planalto fica fora do controlo da administração.',
        },
      ],
    },
    aguia_planalto: {
      id: 'aguia_planalto',
      opId: 'op_aguia',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Moçambique · Planalto dos Macondes',
      dateLabel: 'Setembro de 1965',
      title: 'Águia — o planalto depois',
      mapId: 'cabo_delgado',
      callouts: [
        {
          pointId: 'nangololo',
          kind: 'fonte',
          textPt: 'Os postos de Mueda, Nangololo, Diaca, Mocímboa do Rovuma e Nangade mantêm-se; a FRELIMO refugia-se na Tanzânia.',
          textEn: 'The posts of Mueda, Nangololo, Diaca, Mocímboa do Rovuma and Nangade hold; FRELIMO takes refuge in Tanzania.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.8',
        },
        {
          routeId: 'r_mueda_gungunhana',
          kind: 'terreno',
          textPt: 'O planalto continua fronteira aberta para a Tanzânia: a vitória é feita de postos e picadas minadas, e custa todos os dias.',
          textEn: 'The plateau remains an open frontier towards Tanzania: victory is made of posts and mined tracks, and costs every day.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.8',
        },
      ],
      highlightPoints: ['mueda', 'nangololo', 'miteda'],
      highlightRoutes: ['r_mueda_gungunhana'],
      blocks: [
        {
          kind: 'narrator',
          text: 'Setembro de 1965. As colunas regressam às bases; ficam os postos e as guarnições locais. Nas picadas, os sapadores continuam a levantar minas e as escoltas passam a sair de dia, em coluna fechada.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Matos',
          role: 'Companhia do BCaç 558 · personagem ficcional',
          text: 'Tomámos o planalto no mapa. No terreno, quem manda nas picadas é quem põe as minas. Se quisermos a população de volta, temos de lhe dar escola, médico e mercado — e não só uma bandeira no posto.',
        },
        {
          kind: 'narrator',
          text: 'A FRELIMO evita a batalha e conserva forças; o planalto continua a ser uma fronteira aberta para a Tanzânia. O Governo apresenta Águia como vitória; os oficiais no terreno sabem que a vitória é feita de postos e de picadas, e que custa todos os dias.',
        },
      ],
    },
  },
};
