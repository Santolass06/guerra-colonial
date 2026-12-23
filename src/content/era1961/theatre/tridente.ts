import type { OperationProfile } from '../../../sim/theatre';

/**
 * Operação Tridente (Guiné, 14 Jan–24 Mar 1964) — public multi-phase pilot.
 * Anchors: History Desk operations dossier (BCav 490, Ten-Cor. Fernando Cavaleiro,
 * 71 days, 9 dead/47 wounded Portuguese, PAIGC returns after withdrawal, garrison at Cachil).
 * All soldiers and radio voices are fictional.
 */
export const TRIDENTE_PROFILE: OperationProfile = {
  opId: 'op_tridente',
  name: 'Operação Tridente',
  theatre: 'guine',
  secrecy: 'publica',
  mapId: 'guine_como',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'cavaleiro',
      name: 'Tenente-Coronel Fernando Cavaleiro',
      role: 'Comando da operação · Cavalaria 490',
      branch: 'exercito',
      fit: 0.92,
      note: 'Comandante histórico do BCav 490; conhece as marés e o terreno das ilhas.',
    },
    {
      id: 'louro',
      name: 'Brigadeiro Louro de Sousa',
      role: 'Comando superior · Guiné',
      branch: 'exercito',
      fit: 0.75,
      note: 'Autor da directiva; mais longe do combate e das companhias de cavalaria.',
    },
    {
      id: 'dfe',
      name: 'Comando dos Fuzileiros',
      role: 'Destacamentos de fuzileiros · DFE',
      branch: 'fuzileiros',
      fit: 0.68,
      note: 'Os fuzileiros vão à frente, mas falta-lhes a leitura de conjunto do Exército.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'cavaleiro', intel: 'normal' },
  baselineTurn: 9,
  reference: { controlo: 84, guerrilha: 18, apoio: 54, internacional: 44, fit: 1.09 },
  phases: [
    {
      id: 'tridente_lancamento',
      title: 'Desembarque em Caiar e Como',
      turnOffset: 0,
      points: ['catio', 'caiar', 'como', 'catungo'],
      routes: ['r_catio_caiar', 'r_catio_como', 'r_como_catungo'],
      sceneId: 'tridente_lancamento',
      situationPt: 'As lanchas e os fuzileiros saem de Catió para tomar as ilhas de Caiar, Como e Catungo; a aviação e a fragata Nuno Tristão apoiam o desembarque.',
      situationEn: 'Landing craft and marines set out from Catió to take the islands of Caiar, Como and Catungo, with air support and the frigate Nuno Tristão offshore.',
      progress: {
        falha: 'As lanchas desviaram-se das praias; a operação foi abortada com perdas e o PAIGC mantém as ilhas.',
        parcial: 'Caiar foi tomada, mas Como resistiu; a força ficou semanas a meio caminho.',
        historico: 'Caiar, Como e Catungo foram tomadas em 71 dias de combate; 9 mortos e 47 feridos portugueses; o PAIGC recuou para o sul.',
        sucesso: 'As ilhas foram tomadas com menos baixas; Caiar, Como e Catungo ficaram sob controlo português.',
        excepcional: 'As ilhas foram tomadas quase sem resistência e as bases do PAIGC desmanteladas; o sul da Guiné reabriu à navegação.',
      },
    },
    {
      id: 'tridente_retirada',
      title: 'Cachil e a retirada',
      turnOffset: 1,
      points: ['cachil', 'como'],
      routes: ['r_como_cachil'],
      sceneId: 'tridente_retirada',
      situationPt: 'O grosso do BCav 490 prepara a reembarque; uma companhia prepara a guarnição de Cachil, com morteiros e pouca água doce, enquanto o PAIGC observa o canal.',
      situationEn: 'The bulk of BCav 490 prepares to re-embark; one company prepares the Cachil garrison with mortars and little fresh water while the PAIGC watches the channel.',
      progress: {
        falha: 'Sem base sólida, a retirada foi confusa; o PAIGC voltou ainda mais depressa.',
        parcial: 'Cachil aguentou pouco tempo; o PAIGC regressou às ilhas meses depois.',
        historico: 'A guarnição ficou em Cachil; quando o grosso saiu, o PAIGC voltou às ilhas e ameaçou Catió e Bedanda.',
        sucesso: 'A guarnição de Cachil segurou as ilhas; o PAIGC voltou apenas a zonas periféricas.',
        excepcional: 'Cachil e uma rede de postos mantiveram o sul sob controlo; o PAIGC não reocupou as ilhas.',
      },
      effects: { guine: { controlo: -2.4, guerrilha: 1.5 }, flags: { tridenteRetirado: true } },
      effectsByGrade: {
        sucesso: { guine: { controlo: -1.8, guerrilha: 1.0 }, flags: { tridenteRetirado: true } },
        excepcional: { guine: { controlo: -1.2, guerrilha: 0.6 }, flags: { tridenteRetirado: true } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Falhanço em Como',
      outcome:
        'A operação foi abortada com pesadas perdas. As ilhas continuam em mãos do PAIGC e o Exército pergunta por que se gastaram tantos meios.',
      effects: { guine: { controlo: 1.0, guerrilha: -0.4 }, meters: { opiniao: -1.0, exercito: -0.5 } },
      press: '«OPERAÇÃO EM COMO TERMINOU SEM OBJECTIVOS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Meia vitória nas ilhas',
      outcome:
        'Caiar foi tomada, mas Como resistiu e a força ficou semanas em combate. O PAIGC mantém presença no arquipélago e a vitória é apresentada com prudência.',
      effects: { guine: { controlo: 2.2, guerrilha: -1.2 }, meters: { opiniao: -0.5 } },
      press: '«CAIAR TOMADA; COMO AINDA RESISTE» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Tridente: as ilhas tomadas',
      outcome:
        'As ilhas de Caiar, Como e Catungo foram reconquistadas em 71 dias. O PAIGC recuou para o sul; a guarnição de Cachil fica a segurar o arquipélago.',
      effects: { guine: { controlo: 4, guerrilha: -2.2 }, flags: { tridenteFeito: true } },
      press: '«TRIDENTE: ILHAS DE COMO RECONQUISTADAS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Tridente: vitória limpa',
      outcome:
        'As ilhas foram tomadas com menos baixas e as bases do PAIGC desmanteladas. A Marinha reabre a navegação no sul e o Governo apresenta a operação como prova de que a Guiné pode ser segurada.',
      effects: {
        guine: { controlo: 5.2, guerrilha: -3.0 },
        meters: { internacional: 0.5, opiniao: 0.5 },
        flags: { tridenteFeito: true },
      },
      press: '«VITÓRIA NAS ILHAS: PAIGC RETIRA-SE DO ARQUIPÉLAGO» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Tridente: o sul reaberto',
      outcome:
        'Caiar, Como e Catungo caíram quase sem resistência; as bases do PAIGC foram desmanteladas e a navegação no sul da Guiné reabriu. O Governo ganha o melhor resultado possível — e uma dívida de gratidão com os fuzileiros e cavaleiros.',
      effects: {
        guine: { controlo: 6.5, guerrilha: -3.8 },
        meters: { internacional: 1.0, opiniao: 1.0 },
        flags: { tridenteFeito: true, tridenteExcepcional: true },
      },
      press: '«OPERAÇÃO TRIDENTE: SUL DA GUINÉ REABERTO» — A Hora Nova',
    },
  },
  scenes: {
    tridente_lancamento: {
      id: 'tridente_lancamento',
      opId: 'op_tridente',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Guiné · Ilhas de Como',
      dateLabel: '14–24 de janeiro de 1964',
      title: 'Tridente — o desembarque',
      mapId: 'guine_como',
      calloutsByGrade: { historico: [
        {
          pointId: 'como',
          kind: 'terreno',
          textPt: 'Ilhas de estuário entre mangais e bolanhas: Caiar cai primeiro, Como resiste semanas e Catungo é varrida no fim.',
          textEn: 'Estuary islands of mangroves and rice flats: Caiar falls first, Como holds for weeks and Catungo is swept last.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7',
        },
        {
          routeId: 'r_catio_como',
          kind: 'efectivo',
          textPt: 'Cerca de 1 100 homens: BCav 490, fuzileiros DFE, pára-quedistas, artilharia e aviação; 851 missões aéreas em 71 dias.',
          textEn: 'About 1,100 men: BCav 490, DFE marines, paratroopers, artillery and aircraft; 851 air missions over 71 days.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7',
        },
      ] },
      callouts: [
        { pointId: 'como', kind: 'terreno', textPt: 'Ilhas de estuário entre mangais e bolanhas: Caiar, Como e Catungo são os objectivos da fase de desembarque.', textEn: 'Estuary islands of mangroves and rice flats: Caiar, Como and Catungo are the objectives of the landing phase.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7' },
        { routeId: 'r_catio_como', kind: 'efectivo', textPt: 'Força planeada: cerca de 1 100 homens, com BCav 490, fuzileiros DFE, pára-quedistas, artilharia e apoio aéreo e naval.', textEn: 'Planned force: about 1,100 men, with BCav 490, DFE marines, paratroopers, artillery and air and naval support.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7' }
      ],
      highlightPoints: ['catio', 'caiar', 'como', 'catungo'],
      highlightRoutes: ['r_catio_caiar', 'r_catio_como', 'r_como_catungo'],
      blocksByGrade: { historico: [
        {
          kind: 'narrator',
          text: '14 de janeiro de 1964. Por volta das 08:30, os desembarques começam nas ilhas de Caiar, Como e Catungo; as lanchas vêm de Catió e cortam as águas do sul da Guiné. Vão cerca de mil e cem homens: o Batalhão de Cavalaria 490, fuzileiros dos destacamentos DFE, pára-quedistas, artilharia e aviação. A operação chama-se Tridente.',
        },
        {
          kind: 'speech',
          speaker: 'Tenente-Coronel Fernando Cavaleiro',
          role: 'Comando da operação · Cavalaria 490 · diálogo ficcional',
          portrait: 'cavaleiro',
          text: 'A maré vaza às cinco e meia. Os fuzileiros vão à frente, a cavalaria desembarca atrás e ninguém pára na praia: quem pára na praia é morto pela metralhadora do outro lado. Objectivo: Caiar, Como, Catungo. Em três dias quero as três ilhas cercadas.',
        },
        {
          kind: 'speech',
          speaker: 'Tenente Alpoim Calvão',
          role: 'Comando dos fuzileiros · DFE 8 · diálogo ficcional',
          portrait: 'calvao',
          text: 'Os fuzileiros entram primeiro. Se as lanchas chegarem à areia sem sermos vistos, tomamos as bases antes do café. Se o PAIGC nos esperar, o Exército que traga artilharia — e Deus que ajude os que ficarem na praia.',
        },
        {
          kind: 'narrator',
          text: 'Durante setenta e um dias, a aviação faz oitocentas e cinquenta e uma missões de apoio; a fragata Nuno Tristão e as lanchas bombardeiam as margens; Caiar cai primeiro, Como resiste semanas, Catungo é varrida no fim. O PAIGC recua para o sul, deixando setenta e seis mortos e nove prisioneiros segundo os relatórios portugueses. Do lado português, nove mortos e quarenta e sete feridos.',
        },
        {
          kind: 'narrator',
          text: 'No fim, uma companhia fica guarnecida em Cachil. O Governo fala de reconquista; os oficiais mais velhos olham para o mapa e perguntam quanto tempo é que a guarnição aguenta sem o grosso da força.',
        },
      ] },
      blocks: [
        {
          kind: 'narrator',
          text: '14 de janeiro de 1964. Por volta das 08:30, os desembarques começam nas ilhas de Caiar, Como e Catungo; as lanchas vêm de Catió e cortam as águas do sul da Guiné. Vão cerca de mil e cem homens: o Batalhão de Cavalaria 490, fuzileiros dos destacamentos DFE, pára-quedistas, artilharia e aviação. A operação chama-se Tridente.',
        },
        {
          kind: 'speech',
          speaker: 'Tenente-Coronel Fernando Cavaleiro',
          role: 'Comando da operação · Cavalaria 490 · diálogo ficcional',
          portrait: 'cavaleiro',
          text: 'A maré vaza às cinco e meia. Os fuzileiros vão à frente, a cavalaria desembarca atrás e ninguém pára na praia: quem pára na praia é morto pela metralhadora do outro lado. Objectivo: Caiar, Como, Catungo. Em três dias quero as três ilhas cercadas.',
        },
        {
          kind: 'speech',
          speaker: 'Tenente Alpoim Calvão',
          role: 'Comando dos fuzileiros · DFE 8 · diálogo ficcional',
          portrait: 'calvao',
          text: 'Os fuzileiros entram primeiro. Se as lanchas chegarem à areia sem sermos vistos, tomamos as bases antes do café. Se o PAIGC nos esperar, o Exército que traga artilharia — e Deus que ajude os que ficarem na praia.',
        }
      ],
    },
    tridente_retirada: {
      id: 'tridente_retirada',
      opId: 'op_tridente',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Guiné · Cachil e o sul',
      dateLabel: 'Março–Abril de 1964',
      title: 'Tridente — Cachil e a retirada',
      mapId: 'guine_como',
      calloutsByGrade: { historico: [
        {
          pointId: 'cachil',
          kind: 'baixas',
          textPt: 'Balanço de 71 dias: 9 mortos e 47 feridos portugueses; fica uma companhia em Cachil, com morteiros e pouca água doce.',
          textEn: 'After 71 days: 9 dead and 47 wounded Portuguese; one company stays at Cachil with mortars and little fresh water.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7',
        },
        {
          pointId: 'como',
          kind: 'data',
          textPt: 'Março–Abril de 1964: retirada do grosso; o PAIGC regressa por infiltração às ilhas e ameaça Catió e Bedanda.',
          textEn: 'March–April 1964: the bulk withdraws; the PAIGC infiltrates back into the islands and threatens Catió and Bedanda.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7',
        },
      ] },
      callouts: [
        { pointId: 'cachil', kind: 'efectivo', textPt: 'Guarnição de Cachil: uma companhia, morteiros e pouca água doce; a fase prepara a reembarque do grosso.', textEn: 'Cachil garrison: one company, mortars and little fresh water; the phase prepares the main force’s re-embarkation.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7' },
        { pointId: 'como', kind: 'data', textPt: 'Canal de Cachil: o PAIGC observa as praias e as vias de regresso planificadas para esta fase.', textEn: 'Cachil channel: the PAIGC watches the beaches and the withdrawal routes planned for this phase.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.7' }
      ],
      highlightPoints: ['cachil', 'como', 'catio'],
      highlightRoutes: ['r_como_cachil'],
      blocksByGrade: { historico: [
        {
          kind: 'narrator',
          text: 'Março de 1964. As lanchas levam de volta o grosso do Batalhão de Cavalaria 490 e os fuzileiros. Em Cachil fica uma companhia, com morteiros e pouca água doce. Do outro lado do canal, os guerrilheiros do PAIGC observam as praias vazias.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Sousa',
          role: 'Guarnição de Cachil · personagem ficcional',
          text: 'Meu comandante, com isto não seguramos três ilhas. Seguramos Cachil e o porto. Se o PAIGC voltar em força, temos munições para uma semana — e reforços que vêm de Bissau em três horas, se o mar deixar.',
        },
        {
          kind: 'narrator',
          text: 'O PAIGC não tarda: regressa às ilhas por infiltração, instala-se em Cantanhez e Quitafine e volta a ameaçar Catió e Bedanda. A vitória de Tridente durou o tempo de uma estação; a guerra no sul da Guiné continua.',
        },
      ] },
      blocks: [
        { kind: 'narrator', text: 'Março de 1964. A fase de Cachil prepara a reembarque do grosso do Batalhão de Cavalaria 490 e dos fuzileiros. Uma companhia prepara a guarnição de Cachil, com morteiros e pouca água doce, enquanto o comando observa o canal.' },
        { kind: 'speech', text: 'Vamos verificar as picadas e as rotas antes de mover a força. O mapa diz uma coisa; o terreno pode dizer outra.', speaker: 'Alferes Sousa', role: 'Guarnição de Cachil · personagem ficcional' },
        { kind: 'document', text: 'ORDEM DE RETIRADA (texto ilustrativo) — guarnição de Cachil, vias de regresso e observação das praias; o balanço desta fase fica reservado ao fecho da operação.' }
      ],
    },
  },
};
