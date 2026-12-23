import type { OperationProfile } from '../../../sim/theatre';

/**
 * Operação Nó Górdio (Moçambique, Cabo Delgado, 1 Jul–6 Aug 1970) — largest conventional-style
 * encirclement of the war. Anchors: History Desk operations dossier (>8,000 men; objectives
 * A Gungunhana / B Moçambique / C Nampula found abandoned; 22 military + 4 civilians dead;
 * FRELIMO disperses towards Tete/south; "êxito momentâneo"; contested enemy casualty claims avoided).
 */
export const NO_GORDIO_PROFILE: OperationProfile = {
  opId: 'op_no_gordio',
  name: 'Operação Nó Górdio',
  theatre: 'mocambique',
  secrecy: 'publica',
  mapId: 'cabo_delgado',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'kaulza',
      name: 'General Kaúlza de Arriaga',
      role: 'Comandante-Chefe · Moçambique',
      branch: 'exercito',
      fit: 0.9,
      note: 'Comandante histórico; aposta na batalha decisiva, no cordão de picadas e na propaganda.',
    },
    {
      id: 'comando_norte',
      name: 'Comando do Sector Norte',
      role: 'Comandos e pára-quedistas',
      branch: 'exercito',
      fit: 0.7,
      note: 'Sem o comandante-chefe, a coordenação entre comandos, pára-quedistas e fuzileiros perde-se.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'Operação Santuário · apoio aéreo',
      branch: 'forcaAerea',
      fit: 0.62,
      note: 'O apoio aéreo é decisivo, mas não fecha um cerco de mais de oito mil homens.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'kaulza', intel: 'normal' },
  baselineTurn: 25,
  reference: { controlo: 82, guerrilha: 16, apoio: 54, internacional: 40, fit: 1.09 },
  phases: [
    {
      id: 'nogordio_cerco',
      title: 'Cerco do planalto dos Macondes',
      turnOffset: 0,
      points: ['mueda', 'nangololo', 'miteda', 'gungunhana', 'base_moz', 'nampula'],
      routes: ['r_mueda_gungunhana', 'r_mueda_moz', 'r_mueda_nampula'],
      sceneId: 'nogordio_cerco',
      situationPt: 'Mais de oito mil homens fecham um cordão de cerca de cento e quarenta quilómetros no planalto dos Macondes e avançam sobre as bases A Gungunhana, B Moçambique e C Nampula.',
      situationEn: 'More than eight thousand men close a cordon of some hundred and forty kilometres across the Maconde plateau and advance on bases A Gungunhana, B Moçambique and C Nampula.',
      progress: {
        falha: 'O cerco desfez-se nas emboscadas e nas minas; as colunas retiraram-se sem tomar os objectivos e as perdas portuguesas foram pesadas.',
        parcial: 'Alguns objectivos foram tomados, mas o cordão rompeu-se e a FRELIMO escapou com parte das forças.',
        historico: 'Mais de 8 000 homens fecharam o planalto; os objectivos A Gungunhana, B Moçambique e C Nampula foram tomados em 6, 6 e 15 de Julho — encontrados abandonados. 22 militares e 4 civis portugueses mortos; a FRELIMO dispersou para Tete e para o sul. «Êxito momentâneo», admitiu o Governo.',
        sucesso: 'O cerco fechou-se sobre bases ocupadas e a FRELIMO sofreu perdas sérias antes de dispersar; a propaganda de Kaúlza tem agora matéria real.',
        excepcional: 'História alternativa: o cerco apanhou a direcção da FRELIMO no planalto e desarticulou a sua rede no Norte; Tete ainda não sabe que a guerra vai mudar de sítio.',
      },
    },
    {
      id: 'nogordio_tete',
      title: 'A FRELIMO desloca-se para Tete',
      turnOffset: 1,
      points: ['mueda', 'tete'],
      routes: ['r_planalto_tete'],
      sceneId: 'nogordio_tete',
      situationPt: 'A fase de Tete acompanha as picadas, as rotas de regresso e o corredor do Zambeze; o balanço do cerco ainda está por decidir.',
      situationEn: 'The Tete phase follows the trails, withdrawal routes and the Zambezi corridor; the balance of the cordon is still to be decided.',
      progress: {
        falha: 'Com o planalto aberto, a FRELIMO mantém-se no Norte e reforça a frente de Tete sem pressão.',
        parcial: 'Os postos do planalto aguentam, mas a FRELIMO reaparece nas picadas e transfere quadros para Tete.',
        historico: 'As bases estavam vazias; a FRELIMO evita a batalha, dispersa-se e desloca o esforço para Tete e para o sul. A vitória de Nó Górdio dura o tempo de uma estação.',
        sucesso: 'A FRELIMO sai do planalto mais cedo e em pior estado; Tete recebe reforços portugueses antes de a frente abrir.',
        excepcional: 'O Norte fica pacificado por mais tempo; a FRELIMO concentra-se em Tete, onde os engenheiros portugueses reforçam Cahora Bassa.',
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Nó Górdio desfeito',
      outcome:
        'O cerco rompeu-se nas minas e emboscadas; as colunas retiraram-se com perdas pesadas e os objectivos ficaram por tomar. A maior operação da guerra falhou em público.',
      effects: { mocambique: { controlo: 0.6, guerrilha: 0.4, apoio: -0.8 }, meters: { opiniao: -1.0, exercito: -0.5 } },
      press: '«OPERAÇÃO NO PLANALTO TERMINA EM RETIRADA» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Nó Górdio incompleto',
      outcome:
        'Alguns objectivos foram tomados, mas o cordão rompeu-se e a FRELIMO escapou com parte das forças. A propaganda oficial fala de êxito; os comandantes no terreno sabem que foi pouco.',
      effects: { mocambique: { controlo: 1.4, guerrilha: -0.2, apoio: -1.0 }, meters: { opiniao: -0.3 } },
      press: '«PLANALTO: OBJECTIVOS PARCIALMENTE TOMADOS» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Nó Górdio: o êxito momentâneo',
      outcome:
        'Mais de oito mil homens fecharam o planalto; os objectivos A Gungunhana, B Moçambique e C Nampula foram tomados em 6, 6 e 15 de Julho — encontrados abandonados. Vinte e dois militares e quatro civis portugueses morreram; a FRELIMO dispersou para Tete e para o sul.',
      effects: { mocambique: { controlo: 2.4, guerrilha: -0.8, apoio: -1.2 }, flags: { noGordioFeito: true } },
      press: '«NÓ GÓRDIO: PLANALTO DOS MACONDES CERCADO» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Nó Górdio: cerco fechado',
      outcome:
        'O cerco fechou-se sobre bases ocupadas e a FRELIMO sofreu perdas sérias antes de dispersar. Os objectivos caíram depressa e a operação dá ao Governo uma vitória que já não é apenas de propaganda.',
      effects: {
        mocambique: { controlo: 3.2, guerrilha: -1.4, apoio: -1.0 },
        flags: { noGordioFeito: true },
        meters: { opiniao: 0.5 },
      },
      press: '«NÓ GÓRDIO: BASES DA FRELIMO DESTRUÍDAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Nó Górdio: a direcção cercada',
      outcome:
        'História alternativa: o cerco apanhou a direcção da FRELIMO no planalto e desarticulou a sua rede no Norte. A guerra não acabou, mas Tete vai demorar mais a abrir.',
      effects: {
        mocambique: { controlo: 4.0, guerrilha: -2.0, apoio: -0.6 },
        flags: { noGordioFeito: true, noGordioExcepcional: true },
        meters: { opiniao: 1.0, internacional: 0.5 },
      },
      press: '«VITÓRIA NO NORTE: FRELIMO SEM DIRECÇÃO» — A Hora Nova',
    },
  },
  scenes: {
    nogordio_cerco: {
      id: 'nogordio_cerco',
      opId: 'op_no_gordio',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Moçambique · Planalto dos Macondes',
      dateLabel: '1 de julho — 6 de agosto de 1970',
      title: 'Nó Górdio — o cerco',
      mapId: 'cabo_delgado',
      calloutsByGrade: { historico: [
        {
          pointId: 'gungunhana',
          kind: 'data',
          textPt: '6 de Julho de 1970: Gungunhana e Moçambique são tomadas abandonadas; a 15, os fuzileiros chegam a Nampula vazia.',
          textEn: '6 July 1970: Gungunhana and Moçambique are taken abandoned; on the 15th, marines reach an empty Nampula.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13',
        },
        {
          pointId: 'mueda',
          kind: 'efectivo',
          textPt: 'Mais de 8 000 homens, com comandos, pára-quedistas, fuzileiros, caçadores, artilharia, cavalaria, engenheiros e aviação.',
          textEn: 'More than 8,000 men: commandos, paratroopers, marines, light infantry, artillery, cavalry, engineers and aircraft.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13',
        },
      ] },
      callouts: [
        { pointId: 'gungunhana', kind: 'data', textPt: 'Objectivos do cerco: A Gungunhana, B Moçambique e C Nampula, no planalto dos Macondes.', textEn: 'Cordon objectives: A Gungunhana, B Moçambique and C Nampula, on the Maconde plateau.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13' },
        { pointId: 'mueda', kind: 'efectivo', textPt: 'Mais de 8 000 homens, com comandos, pára-quedistas, fuzileiros, caçadores, artilharia, cavalaria, engenheiros e aviação.', textEn: 'More than 8,000 men: commandos, paratroopers, marines, light infantry, artillery, cavalry, engineers and aircraft.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13' }
      ],
      highlightPoints: ['mueda', 'nangololo', 'miteda', 'gungunhana', 'base_moz', 'nampula'],
      highlightRoutes: ['r_mueda_gungunhana', 'r_mueda_moz', 'r_mueda_nampula'],
      blocksByGrade: { historico: [
        {
          kind: 'narrator',
          text: '1 de Julho de 1970. Mais de oito mil homens — cinco companhias de comandos, quatro de pára-quedistas, dois destacamentos de fuzileiros, caçadores, artilharia, cavalaria, engenheiros e aviação — fecham um cordão de cerca de cento e quarenta quilómetros no planalto dos Macondes. A operação chama-se Nó Górdio. O objectivo é destruir as bases A Gungunhana, B Moçambique e C Nampula e quebrar o mito da FRELIMO.',
        },
        {
          kind: 'speech',
          speaker: 'General Kaúlza de Arriaga',
          role: 'Comandante-Chefe · Moçambique · diálogo ficcional',
          portrait: 'kaulza',
          text: 'Senhor Presidente, desta vez não vamos atrás de emboscadas: vamos fechar o planalto e apertar o nó até ao fim. Se a FRELIMO aceitar a batalha, destrói-se; se fugir, perde as bases e o povo. O Mundo vai ver que Portugal ainda sabe ganhar no mato.',
        },
        {
          kind: 'narrator',
          text: 'As colunas avançam com a Operação Santuário no ar: G-91, T-6, DO-27, DC-3 e Alouette III. A 6 de Julho, os comandos tomam Gungunhana e os pára-quedistas tomam Moçambique — ambas vazias. A 15, os fuzileiros chegam a Nampula, também abandonada. A FRELIMO recusa a batalha, dispersa-se e deixa minas nas picadas.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Lopes',
          role: 'Comandos · personagem ficcional',
          text: 'Meu general, a base está tomada e não há ninguém. Nem um prisioneiro, nem um rádio, nem uma panela. Encontrámos pegadas a sair para sul e para Tete. Ou os seguimos até lá, ou isto é uma vitória de fotografias.',
        },
        {
          kind: 'narrator',
          text: 'Até 6 de Agosto, o cordão consolida-se. Vinte e dois militares e quatro civis portugueses morreram, além dos mortos em minas. As baixas da FRELIMO são contestadas (67 a 104 mortos segundo fontes portuguesas). O Ministro do Ultramar fala de «êxito momentâneo»; Kaúlza fala de vitória.',
        },
      ] },
      blocks: [
        {
          kind: 'narrator',
          text: '1 de Julho de 1970. Mais de oito mil homens — cinco companhias de comandos, quatro de pára-quedistas, dois destacamentos de fuzileiros, caçadores, artilharia, cavalaria, engenheiros e aviação — fecham um cordão de cerca de cento e quarenta quilómetros no planalto dos Macondes. A operação chama-se Nó Górdio. O objectivo é destruir as bases A Gungunhana, B Moçambique e C Nampula e quebrar o mito da FRELIMO.',
        },
        {
          kind: 'speech',
          speaker: 'General Kaúlza de Arriaga',
          role: 'Comandante-Chefe · Moçambique · diálogo ficcional',
          portrait: 'kaulza',
          text: 'Senhor Presidente, desta vez não vamos atrás de emboscadas: vamos fechar o planalto e apertar o nó até ao fim. Se a FRELIMO aceitar a batalha, destrói-se; se fugir, perde as bases e o povo. O Mundo vai ver que Portugal ainda sabe ganhar no mato.',
        },
        { kind: 'document', text: 'ORDEM DO CERCO (texto ilustrativo) — objectivos A Gungunhana, B Moçambique e C Nampula; as colunas préparam o avanço e o balanço fica reservado ao fecho da operação.' }
      ],
    },
    nogordio_tete: {
      id: 'nogordio_tete',
      opId: 'op_no_gordio',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Moçambique · Planalto e Tete',
      dateLabel: '1970–1971',
      title: 'Nó Górdio — a FRELIMO desloca-se para Tete',
      mapId: 'cabo_delgado',
      calloutsByGrade: { historico: [
        {
          routeId: 'r_planalto_tete',
          kind: 'data',
          textPt: '1970–71: a FRELIMO recusa a batalha, dispersa-se e desloca o esforço para Tete e para o sul; o êxito dura uma estação.',
          textEn: '1970–71: FRELIMO refuses battle, disperses and shifts its effort to Tete and the south; the success lasts a season.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13',
        },
        {
          pointId: 'tete',
          kind: 'fonte',
          textPt: 'Ministro do Ultramar: «êxito momentâneo»; críticos: cercou-se um vazio e empurrou-se a FRELIMO para Tete.',
          textEn: 'Overseas Minister: «êxito momentâneo»; critics: an empty space was encircled and FRELIMO pushed into Tete.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13',
        },
      ] },
      callouts: [
        { routeId: 'r_planalto_tete', kind: 'data', textPt: 'Rota de deslocamento entre o planalto e Tete, com observação das picadas e do corredor do Zambeze.', textEn: 'Movement route between the plateau and Tete, watching the trails and the Zambezi corridor.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13' },
        { pointId: 'tete', kind: 'fonte', textPt: 'Tete e o corredor do Zambeze: área de operações da fase seguinte.', textEn: 'Tete and the Zambezi corridor: operational area for the following phase.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.13' }
      ],
      highlightPoints: ['mueda', 'tete'],
      highlightRoutes: ['r_planalto_tete'],
      blocksByGrade: { historico: [
        {
          kind: 'narrator',
          text: 'Nos meses seguintes, as bases do planalto continuam vazias. A FRELIMO evita a batalha decisiva, conserva quadros e transfere o esforço para Tete e para o sul, onde a frente se abre lentamente e ameaça o corredor do Zambeze e Cahora Bassa.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Lopes',
          role: 'Comandos · personagem ficcional',
          text: 'O planalto está nosso no mapa e vazio nas picadas. Os guerrilheiros que não apanhamos aqui vão aparecer em Tete dentro de um ano. Ganhámos tempo — e gastámo-lo todo a segurar estradas.',
        },
        {
          kind: 'narrator',
          text: 'O Governo apresenta Nó Górdio como prova de que a guerra pode ser ganha; os críticos, dentro e fora do Exército, respondem que se cercou um vazio e se empurrou a FRELIMO para uma província mais perigosa. A operação entra na lenda — e a guerra continua.',
        },
      ] },
      blocks: [
        { kind: 'narrator', text: 'A fase de Tete acompanha as picadas, as rotas de regresso e o corredor do Zambeze. O comando segue o planalto e as aproximações para o sul; o balanço da operação ainda está por decidir.' },
        { kind: 'speech', text: 'Vamos verificar as picadas e as rotas antes de mover a força. O mapa diz uma coisa; o terreno pode dizer outra.', speaker: 'Alferes Lopes', role: 'Comandos · personagem ficcional' },
        { kind: 'document', text: 'NOTAS DE PLANEAMENTO (texto ilustrativo) — planalto dos Macondes, Tete e corredor do Zambeze; as fontes e os factos da fase serão apresentados na verificação.' }
      ],
    },
  },
};
