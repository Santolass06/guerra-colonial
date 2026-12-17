import type { OperationProfile } from '../../../sim/theatre';

/**
 * Aldeamentos e campos de cultivo no Norte (Angola, 1962–63) — public umbrella card.
 * Anchors: History Desk operations dossier §4.5 (Plano Centauro Grande 1962; Plano Marfim Negro Jun 1963;
 * 130 aldeamentos in northern Angola 1961–64, planned up to 2,000 people each; coerced concentration,
 * wire/fences, single guarded entrance, militias, fields, wells, schools/health posts; flight, abandonment,
 * hunger, information passing to guerrillas; UNGA 2707 later condemns evictions).
 * Representative cluster, not one named operation (except «Robusta» — place/date unlocated, not used);
 * all speakers and families are fictional.
 */
export const ALDEAMENTOS_PROFILE: OperationProfile = {
  opId: 'op_aldeamentos',
  name: 'Aldeamentos e campos de cultivo no Norte',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'regiao_militar',
      name: 'Comando da Região Militar',
      role: 'Quadrícula e protecção dos aldeamentos',
      branch: 'exercito',
      fit: 0.84,
      note: 'A quadrícula e as companhias de caçadores protegem os aldeamentos, mas não substituem a administração civil.',
    },
    {
      id: 'administracao_civil',
      name: 'Administração Civil e Obras Públicas',
      role: 'Sítios, estradas, poços e campos de cultivo',
      branch: 'exercito',
      fit: 0.75,
      note: 'A administração escolhe os sítios e abre estradas; sem meios, os aldeamentos ficam em terra seca e longe das colheitas.',
    },
    {
      id: 'milicias_locais',
      name: 'Milícias e régulos',
      role: 'Vigilância e auto-defesa dos aldeamentos',
      branch: 'exercito',
      fit: 0.66,
      note: 'Os régulos e as milícias locais vigiam a entrada única; a lealdade depende da protecção e da comida.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'regiao_militar', intel: 'normal' },
  baselineTurn: 6,
  reference: { controlo: 88, guerrilha: 22, apoio: 59, internacional: 38, fit: 1.05 },
  phases: [
    {
      id: 'aldeamentos_construcao',
      title: 'Aldeamentos',
      turnOffset: 0,
      points: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      routes: ['r_aldeamentos_concentracao'],
      sceneId: 'aldeamentos_construcao',
      situationPt: 'Famílias das sanzalas são concentradas junto das guarnições e das estradas, em aldeamentos com arame, um portão vigiado e milícias locais.',
      situationEn: 'Families from the sanzalas are concentrated near garrisons and roads in aldeamentos with wire fences, a single guarded gate and local militias.',
      progress: {
        falha: 'Os aldeamentos não chegam a abrir: as famílias fogem para a mata, os sítios não têm água e as obras param.',
        parcial: 'Alguns aldeamentos abrem junto às guarnições, mas metade das famílias recusa-se a mudar ou deserta nas primeiras semanas.',
        historico: 'Famílias são concentradas em aldeamentos junto das guarnições e das estradas, com campos de cultivo e uma entrada vigiada; algumas aceitam por medo ou por comida, outras fogem para a mata. O controlo sobe, mas o apoio das populações cai com a coerção.',
        sucesso: 'Os aldeamentos abrem com poços, campos e escola, e várias famílias instalam-se sem resistência aberta; a protecção das guarnições reduz as incursões da UPA/FNLA.',
        excepcional: 'História alternativa: aldeamentos com água, campos e escolas recebem famílias por vontade própria; a protecção das guarnições separa a população da guerrilha sem o custo da coerção.',
      },
    },
    {
      id: 'aldeamentos_colheitas',
      title: 'Colheitas',
      turnOffset: 1,
      points: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo'],
      routes: ['r_aldeamentos_colheitas'],
      sceneId: 'aldeamentos_colheitas',
      situationPt: 'O milho cresce nos campos novos, mas as famílias vivem entre a protecção da guarnição e a vigilância do portão; a UPA/FNLA ataca os aldeamentos mais isolados.',
      situationEn: 'Maize grows in the new fields, but families live between garrison protection and the gate’s watch; the UPA/FNLA attacks the most isolated aldeamentos.',
      progress: {
        falha: 'As primeiras colheitas perdem-se para a seca, a fome e os ataques da UPA/FNLA; os aldeamentos esvaziam-se e a guerrilha recruta entre os descontentes.',
        parcial: 'As colheitas chegam para alimentar alguns aldeamentos, mas a fome e o abandono minam a confiança; a UPA/FNLA ataca os mais isolados.',
        historico: 'As primeiras colheitas crescem nos campos novos, mas a fome, o abandono e os ataques aos aldeamentos isolados continuam; parte dos aldeados passa informação à guerrilha. O controlo sobe no mapa e o apoio popular continua a cair — o programa estende-se para Leste nos anos seguintes.',
        sucesso: 'As colheitas e os campos seguram a população nos aldeamentos; as milícias locais ajudam a proteger as povoações e a UPA/FNLA perde base de apoio no sector.',
        excepcional: 'História alternativa: colheitas abundantes, poços e escolas consolidam aldeamentos leais e protegidos; a guerra no Norte perde uma das suas fontes e a população encontra segurança sem perder a terra.',
      },
      effects: { angola: { controlo: 0.4, apoio: -0.4, guerrilha: -0.2 } },
      effectsByGrade: {
        falha: { angola: { controlo: -0.2, apoio: -0.8, guerrilha: 0.3 } },
        parcial: { angola: { controlo: 0.2, apoio: -0.5, guerrilha: -0.1 } },
        sucesso: { angola: { controlo: 0.5, apoio: 0.3, guerrilha: -0.5 } },
        excepcional: { angola: { controlo: 0.6, apoio: 0.8, guerrilha: -0.8 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Aldeamentos vazios',
      outcome:
        'Os aldeamentos não chegam a abrir e as famílias fogem para a mata; as obras param e a UPA/FNLA recruta entre os descontentes. O programa é apresentado como um recuo e deixa claro que concentrar populações à força não conquista ninguém.',
      effects: {
        angola: { controlo: -0.2, apoio: -0.8, guerrilha: 0.3 },
        meters: { opiniao: -0.5, exercito: -0.3 },
        flags: { aldeamentos: true },
      },
      press: '«ALDEAMENTOS NO NORTE: OBRAS PARAM E FAMÍLIAS FOGEM» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Aldeamentos a meio',
      outcome:
        'Alguns aldeamentos abrem junto às guarnições, mas metade das famílias recusa-se a mudar ou deserta nas primeiras semanas. O controlo sobe um pouco e o apoio das populações cai; o programa continua, mais por teimosia do que por resultado.',
      effects: {
        angola: { controlo: 0.3, apoio: -0.7, guerrilha: -0.1 },
        meters: { opiniao: -0.3 },
        flags: { aldeamentos: true },
      },
      press: '«NORTE: ALDEAMENTOS ABREM COM DIFICULDADES» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Aldeamentos e campos de cultivo',
      outcome:
        'Famílias são concentradas em aldeamentos junto das guarnições, com campos de cultivo, poços e uma entrada vigiada. O controlo português sobe no mapa, mas o preço é a coerção: fome, abandono e ataques da UPA/FNLA aos aldeamentos isolados; parte dos aldeados passa informação à guerrilha e o apoio popular cai.',
      effects: {
        angola: { controlo: 0.6, apoio: -0.7, guerrilha: -0.3 },
        meters: { opiniao: -0.2 },
        flags: { aldeamentos: true },
      },
      press: '«ALDEAMENTOS NO NORTE: POPULAÇÃO CONCENTRADA JUNTO ÀS GUARNIÇÕES» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Aldeamentos: colheitas e protecção',
      outcome:
        'Os aldeamentos abrem com poços, campos e escola, e as primeiras colheitas seguram a população. As milícias e as guarnições protegem os aldeamentos mais expostos e a UPA/FNLA perde base de apoio no sector; o custo em deslocados e terras perdidas continua a pesar.',
      effects: {
        angola: { controlo: 0.9, apoio: -0.2, guerrilha: -0.5 },
        meters: { opiniao: 0.3, exercito: 0.3 },
        flags: { aldeamentos: true },
      },
      press: '«ALDEAMENTOS DO NORTE: PRIMEIRAS COLHEITAS E ESCOLAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Aldeamentos: o Norte reordenado com consentimento',
      outcome:
        'História alternativa: aldeamentos com água, campos, escolas e protecção recebem famílias por vontade própria; a população separa-se da guerrilha sem o custo da coerção. O controlo sobe e o apoio popular também — a excepção que a história do programa raramente permitiu.',
      effects: {
        angola: { controlo: 1.3, apoio: 0.5, guerrilha: -0.8 },
        meters: { opiniao: 0.8, internacional: 0.5, exercito: 0.4 },
        flags: { aldeamentos: true, aldeamentosExcepcional: true },
      },
      press: '«ALDEAMENTOS DO NORTE: POPULAÇÃO ADERE AOS NOVOS POVOADOS» — A Hora Nova',
    },
  },
  scenes: {
    aldeamentos_construcao: {
      id: 'aldeamentos_construcao',
      opId: 'op_aldeamentos',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Dembos, Uíge e fronteira do Congo',
      dateLabel: '1962',
      title: 'Aldeamentos — concentrar para proteger',
      mapId: 'angola_norte',
      callouts: [
        {
          pointId: 'sanzala_dembos',
          kind: 'efectivo',
          textPt: 'Entre 1961 e 1964 são criados cerca de 130 aldeamentos no Norte, pensados para até dois mil habitantes cada.',
          textEn: 'Between 1961 and 1964 some 130 aldeamentos are built in the North, planned for up to two thousand people each.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.5',
        },
        {
          pointId: 'carmona',
          kind: 'fonte',
          textPt: 'Os planos Centauro Grande (1962) e Marfim Negro (1963) enquadram o reordenamento; a remoção forçada não tem base legal.',
          textEn: 'The Centauro Grande (1962) and Marfim Negro (1963) plans frame reordering; forced removal has no legal basis.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.5',
        },
      ],
      highlightPoints: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      highlightRoutes: ['r_aldeamentos_concentracao'],
      blocks: [
        {
          kind: 'narrator',
          text: '1962. O Governo e o Exército lançam no Norte um programa de aldeamentos e campos de cultivo: famílias dispersas nas sanzalas passam a ser concentradas junto das guarnições e das estradas, em povoados com casas, poços e uma entrada vigiada. É uma campanha representativa do reordenamento rural de 1962–63 — o Plano Centauro Grande é de 1962 e o Plano Marfim Negro de Junho de 1963 —, não uma única operação com data marcada.',
        },
        {
          kind: 'speech',
          speaker: 'Capitão Vaz',
          role: 'Companhia de quadrícula · personagem ficcional',
          text: 'Meu comandante, o sítio tem água e madeira, mas está longe das lavras. Se trouxermos as famílias à força, ficam connosco de dia e fogem à noite. Se lhes dermos poço e campo, talvez fiquem.',
        },
        {
          kind: 'narrator',
          text: 'Entre 1961 e 1964 serão criados cerca de cento e trinta aldeamentos no Norte de Angola, pensados para até dois mil habitantes cada, com campos de cultivo, assistência de saúde e auto-defesa. As famílias são muitas vezes avisadas ou obrigadas a mudar-se; os aldeamentos têm arame, um único portão vigiado e milícias locais. Depois de 1961, todos os habitantes são legalmente cidadãos portugueses e não há estado de emergência: a remoção forçada não tem base legal.',
        },
        {
          kind: 'speech',
          speaker: 'Régulo Kudi',
          role: 'Autoridade tradicional · personagem ficcional',
          text: 'Senhor capitão, a minha gente vai para onde o senhor mandar. Mas a terra é dos antepassados e o milho não cresce no sítio novo. Se derem escola e médico, os novos ficam; se derem só arame, os velhos voltam para a sanzala.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO DE INSTALAÇÃO (texto ilustrativo) — Aldeamento n.º 12: 64 famílias instaladas, 210 pessoas. Poço aberto; escola por abrir; campo de milho por limpar. Entrada única com portão e guarda de milícia. Observações: 9 famílias regressaram à sanzala de origem na primeira semana.',
        },
      ],
    },
    aldeamentos_colheitas: {
      id: 'aldeamentos_colheitas',
      opId: 'op_aldeamentos',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Aldeamentos do Norte',
      dateLabel: '1963',
      title: 'Aldeamentos — as colheitas',
      mapId: 'angola_norte',
      callouts: [
        {
          pointId: 'sanzala_uige',
          kind: 'terreno',
          textPt: 'As primeiras colheitas não resolvem a fome e o abandono; famílias fogem para a mata ou para o Congo.',
          textEn: 'The first harvests do not solve hunger and abandonment; families flee into the bush or to the Congo.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.5',
        },
        {
          routeId: 'r_aldeamentos_colheitas',
          kind: 'fonte',
          textPt: 'Parte dos aldeados passa informação à guerrilha; o programa estende-se para Leste nos anos seguintes.',
          textEn: 'Some of the aldeados pass information to the guerrillas; the programme extends eastwards in later years.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.5',
        },
      ],
      highlightPoints: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo'],
      highlightRoutes: ['r_aldeamentos_colheitas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1963. Nos campos novos, o milho começa a crescer. As famílias que ficaram nos aldeamentos vivem entre a protecção da guarnição e a vigilância do portão: quem sai para a sanzala precisa de autorização, quem recebe visita é vigiado. A UPA/FNLA ataca os aldeamentos mais isolados e tenta impedir as colheitas.',
        },
        {
          kind: 'speech',
          speaker: 'D. Marta',
          role: 'Aldeada · personagem ficcional',
          text: 'Temos poço e escola para os meninos, isso é verdade. Mas a comida não chega até à próxima colheita e os homens da guerrilha dizem que quem ficar aqui é traidor. Se a tropa não guardar as lavras, não sei quem fica.',
        },
        {
          kind: 'document',
          text: 'CIRCULAR DA ADMINISTRAÇÃO (texto ilustrativo) — «Nos aldeamentos, a saída para as sanzalas fica sujeita a autorização do chefe de posto. As colheitas serão recolhidas em celeiro comum e distribuídas pelas famílias inscritas. Qualquer contacto com elementos suspeitos será comunicado à guarnição.»',
        },
        {
          kind: 'narrator',
          text: 'As primeiras colheitas não resolvem o problema: há fome, abandono e famílias que fogem para a mata ou para o Congo. Em Lisboa, o programa é apresentado como prova de que o Exército protege e desenvolve; em Nova Iorque e em Genebra, as remoções forçadas e o trabalho agrícola vigorarão nas críticas à política portuguesa. O controlo sobe no mapa; o apoio das populações continua a cair.',
        },
        {
          kind: 'speech',
          speaker: 'Capitão Vaz',
          role: 'Companhia de quadrícula · personagem ficcional',
          text: 'O comandante pede-me números de gente instalada e de hectares lavrados. Eu vejo famílias que comem uma vez por dia e homens que nos escondem quem passa à noite. Ganhámos o terreno e perdemos a gente.',
        },
      ],
    },
  },
};
