import type { OperationProfile } from '../../../sim/theatre';

/**
 * Campanha de acção psicológica nas sanzalas (Angola, 1961–62) — public umbrella card.
 * Anchors: History Desk operations dossier §4.2 (no single named campaign; civic-military teams,
 * propaganda, schools, health posts; doctrine codified in «O Exército na Guerra Subversiva», Feb 1963;
 * «cartão-abstracção» is a game abstraction for population registration/control, not a documented term).
 * Representative beats, not one dated operation; all speakers and civic-military team members are fictional.
 */
export const SANZALAS_PROFILE: OperationProfile = {
  opId: 'op_sanzalas',
  name: 'Campanha de acção psicológica nas sanzalas',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'comando_psicologica',
      name: 'Comando da Acção Psicológica',
      role: 'Equipas cívico-militares · Acção psicossocial',
      branch: 'exercito',
      fit: 0.86,
      note: 'Comando genérico; a doutrina de «conquista e adesão das populações» será codificada em Fevereiro de 1963, em «O Exército na Guerra Subversiva».',
    },
    {
      id: 'administracao_norte',
      name: 'Administração Civil do Norte',
      role: 'Escolas, postos de saúde e autoridades locais',
      branch: 'exercito',
      fit: 0.74,
      note: 'Os serviços civis dão rosto à presença portuguesa, mas dependem da protecção das guarnições e dos régulos.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'Cobertura aérea e ligação às sanzalas',
      branch: 'forcaAerea',
      fit: 0.62,
      note: 'A aviação garante ligações e cobertura, mas não substitui as equipas no terreno.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'comando_psicologica', intel: 'normal' },
  baselineTurn: 2,
  reference: { controlo: 87, guerrilha: 15, apoio: 57, internacional: 40, fit: 1.0 },
  phases: [
    {
      id: 'sanzalas_equipas',
      title: 'Equipas e fases iniciais',
      turnOffset: 0,
      points: ['luanda', 'caxito', 'sanzala_dembos', 'sanzala_uige', 'carmona'],
      routes: ['r_sanzalas_equipas'],
      sceneId: 'sanzalas_equipas',
      situationPt: 'Equipas cívico-militares percorrem as sanzalas dos Dembos, do Uíge e da fronteira com panfletos, rádio e «acção de presença», entre a desconfiança e o medo da UPA.',
      situationEn: 'Civic-military teams tour the sanzalas of the Dembos, Uíge and border with leaflets, radio and a “show of presence”, amid suspicion and fear of the UPA.',
      progress: {
        falha: 'As equipas não chegam às sanzalas: estradas cortadas, guias que não aparecem e panfletos queimados antes de alguém os ler. A propaganda cai no vazio entre as guarnições.',
        parcial: 'Algumas equipas instalam-se junto às guarnições, mas as sanzalas mais afastadas continuam fechadas e desconfiadas; o contacto fica por metade.',
        historico: 'Equipas cívico-militares percorrem as sanzalas dos Dembos, do Uíge e da fronteira com panfletos, rádio e «acção de presença»; o contacto começa, mas o medo da UPA e a desconfiança limitam tudo.',
        sucesso: 'As equipas são recebidas em várias sanzalas e os primeiros postos de contacto abrem sem incidentes; a população começa a distinguir a tropa da guerrilha.',
        excepcional: 'História alternativa: equipas cívico-militares entram nas sanzalas em segurança e são recebidas por régulos e famílias; a presença portuguesa ganha raiz antes de qualquer coerção.',
      },
    },
    {
      id: 'sanzalas_escolas',
      title: 'Escolas e cartão-abstracção',
      turnOffset: 1,
      points: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      routes: ['r_sanzalas_escolas'],
      sceneId: 'sanzalas_escolas',
      situationPt: 'Junto das guarnições abrem escolas e postos de saúde e a administração distribui o «cartão-abstracção»; a guerrilha continua a passar à noite nas sanzalas.',
      situationEn: 'Schools and health posts open beside the garrisons and the administration issues the “abstraction card”; guerrillas still pass through the sanzalas at night.',
      progress: {
        falha: 'As escolas fecham e o cartão-abstracção é recusado em quase todas as sanzalas; a hostilidade cresce e a guerrilha recruta entre os descontentes.',
        parcial: 'Abrem algumas escolas e postos de saúde, mas o cartão-abstracção é visto como vigilância e a adesão das sanzalas fica pela metade.',
        historico: 'Escolas, postos de saúde e o cartão-abstracção ligam parte das sanzalas à administração; o apoio sobe em algumas povoações e a guerrilha cresce mais devagar no trimestre seguinte, mas a coerção e o medo limitam o resultado.',
        sucesso: 'As escolas e os postos funcionam e o cartão-abstracção é aceite em várias sanzalas; o apoio cresce e a guerrilha perde recrutamento e informação no Norte.',
        excepcional: 'História alternativa: escolas, saúde e cartão-abstracção consolidam uma rede de sanzalas leais sem coerção; a guerrilha perde base popular e o Norte ganha uma administração com rosto humano.',
      },
      effects: { angola: { apoio: 0.8, guerrilha: -0.8 } },
      effectsByGrade: {
        falha: { angola: { apoio: -0.6, guerrilha: 0.3 } },
        parcial: { angola: { apoio: 0.3, guerrilha: -0.3 } },
        sucesso: { angola: { apoio: 1.2, guerrilha: -1.1 } },
        excepcional: { angola: { apoio: 1.8, guerrilha: -1.6 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Palavras sem eco',
      outcome:
        'As equipas não conseguem entrar nas sanzalas e os panfletos são queimados ou entregues à guerrilha. A desconfiança cresce, as escolas não abrem e o Norte olha para a tropa como mais uma ameaça.',
      effects: { angola: { apoio: -0.6, guerrilha: 0.4 }, meters: { opiniao: -0.4, exercito: -0.3 } },
      press: '«NORTE: TROPAS REGRESSAM SEM ABRIR ESCOLAS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Meia campanha nas sanzalas',
      outcome:
        'Algumas equipas abrem escolas e postos de saúde, mas o cartão-abstracção é visto como delação e metade das sanzalas continua fora do contacto. O apoio sobe pouco e a guerrilha mantém a rede de informadores.',
      effects: { angola: { controlo: 0.1, apoio: 0.3, guerrilha: -0.2 }, meters: { opiniao: -0.2 } },
      press: '«ESCOLAS ABREM NO NORTE; ADESÃO FICA PELA METADE» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Sanzalas: conquistar e adesão',
      outcome:
        'Equipas cívico-militares, escolas, postos de saúde e o cartão-abstracção aproximam parte das sanzalas da administração. O apoio sobe em algumas povoações e a guerrilha cresce mais devagar no trimestre seguinte — mas a coerção e o medo da noite continuam a pesar no Norte.',
      effects: { angola: { controlo: 0.2 }, flags: { sanzalasFeita: true } },
      press: '«ACÇÃO PSICOLÓGICA NO NORTE: ESCOLAS E POSTOS JUNTO DAS SANZALAS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Sanzalas ao lado da administração',
      outcome:
        'Escolas e postos de saúde funcionam, o cartão-abstracção é aceite em várias sanzalas e a população começa a informar a tropa. O apoio cresce e a guerrilha perde recrutamento no Norte; o Governo apresenta a campanha como prova de que a guerra se ganha com presença.',
      effects: {
        angola: { controlo: 0.4, apoio: 0.5, guerrilha: -0.4 },
        meters: { opiniao: 0.4, internacional: 0.3 },
        flags: { sanzalasFeita: true },
      },
      press: '«NORTE: SANZALAS ADEREM ÀS ESCOLAS E POSTOS DE SAÚDE» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Sanzalas: o Norte conquistado sem coerção',
      outcome:
        'História alternativa: escolas, postos de saúde e o cartão-abstracção consolidam uma rede de sanzalas leais sem deportações nem represálias. A guerrilha perde base popular no Norte e a administração ganha uma legitimidade que as armas nunca lhe deram.',
      effects: {
        angola: { controlo: 0.6, apoio: 0.8, guerrilha: -0.6 },
        meters: { opiniao: 0.8, internacional: 0.6, autoridade: 0.3 },
        flags: { sanzalasFeita: true, sanzalasExcepcional: true },
      },
      press: '«VITÓRIA NO NORTE: ESCOLAS ABREM EM TODAS AS SANZALAS» — A Hora Nova',
    },
  },
  scenes: {
    sanzalas_equipas: {
      id: 'sanzalas_equipas',
      opId: 'op_sanzalas',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Norte (Dembos, Uíge e fronteira)',
      dateLabel: '1961',
      title: 'Sanzalas — as equipas chegam ao Norte',
      mapId: 'angola_norte',
      callouts: [
        {
          pointId: 'sanzala_dembos',
          kind: 'terreno',
          textPt: 'Sanzalas dispersas pela mata; a campanha representa 1961–62, não uma operação única datada.',
          textEn: 'Sanzalas scattered through the bush; the campaign represents 1961–62, not one dated operation.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.2',
        },
        {
          routeId: 'r_sanzalas_equipas',
          kind: 'efectivo',
          textPt: 'Equipas cívico-militares, autoridades, professores e pessoal de saúde, com cobertura da Força Aérea.',
          textEn: 'Civic-military teams, authorities, teachers and health staff, with Air Force cover.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.2',
        },
      ],
      highlightPoints: ['luanda', 'caxito', 'sanzala_dembos', 'sanzala_uige', 'carmona'],
      highlightRoutes: ['r_sanzalas_equipas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1961. No Norte de Angola, depois dos combates do Verão, as sanzalas continuam espalhadas pela mata, longe das guarnições. O Exército começa uma campanha de acção psicológica: equipas cívico-militares, panfletos, emissões de rádio e «acção de presença» junto das povoações. É uma campanha representativa de 1961–62, não uma operação única com data marcada.',
        },
        {
          kind: 'document',
          text: 'PANFLETO LANÇADO SOBRE AS SANZALAS (texto ilustrativo) — «A tropa portuguesa traz escola, médico e protecção. Quem ajuda os bandos atrai a guerra para a sanzala.»',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Mateus',
          role: 'Equipa cívico-militar · personagem ficcional',
          text: 'Meu comandante, entramos numa sanzala e ninguém fala. Os homens foram para a mata, as mulheres dizem que não sabem de nada e o professor fechou a escola. Se não trouxermos médico e comida, o panfleto é só papel.',
        },
        {
          kind: 'narrator',
          text: 'A campanha reúne equipas cívico-militares, autoridades administrativas, professores e pessoal de saúde, com cobertura da Força Aérea. A doutrina só será codificada em Fevereiro de 1963, em «O Exército na Guerra Subversiva», com a «conquista e adesão das populações» no centro; no terreno, a presença portuguesa convive com o medo da UPA e com a memória das represálias.',
        },
        {
          kind: 'speech',
          speaker: 'D. Esperança',
          role: 'Professora de posto rural · personagem ficcional',
          text: 'Senhor alferes, as famílias mandam os filhos à escola se houver comida e se a noite for segura. Se a tropa prometer e não voltar, quem paga são elas.',
        },
      ],
    },
    sanzalas_escolas: {
      id: 'sanzalas_escolas',
      opId: 'op_sanzalas',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Dembos, Uíge e fronteira do Congo',
      dateLabel: '1961–1962',
      title: 'Sanzalas — escolas e cartão-abstracção',
      mapId: 'angola_norte',
      callouts: [
        {
          pointId: 'sanzala_uige',
          kind: 'fonte',
          textPt: 'A «conquista e adesão das populações» só é codificada em Fevereiro de 1963, em «O Exército na Guerra Subversiva».',
          textEn: '“Conquest and adherence of the population” is only codified in February 1963, in “O Exército na Guerra Subversiva”.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.2',
        },
        {
          routeId: 'r_sanzalas_escolas',
          kind: 'terreno',
          textPt: 'O «cartão-abstracção» liga cada família à sanzala e ao posto; a acção psicológica anda de mãos dadas com a vigilância.',
          textEn: 'The “abstraction card” ties each family to the sanzala and the post; psychological action goes with surveillance.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.2',
        },
      ],
      highlightPoints: ['sanzala_dembos', 'sanzala_uige', 'sanzala_congo', 'carmona'],
      highlightRoutes: ['r_sanzalas_escolas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1961–1962. Junto das guarnições abrem escolas e postos de saúde; a administração distribui o «cartão-abstracção», que liga cada família à sanzala e ao posto militar. A guerra continua: as sanzalas que aceitam a escola podem ser acusadas de colaborar; as que recusam ficam suspeitas de apoiar a guerrilha.',
        },
        {
          kind: 'speech',
          speaker: 'Enfermeiro Kiala',
          role: 'Posto de saúde · personagem ficcional',
          text: 'Hoje atendi vinte e três pessoas e vacinei nove crianças. À noite, dois homens vieram dizer-me que a sanzala não quer o cartão: dizem que é para vigiar. Se a tropa souber escutar, ainda ganhamos isto.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO DE SITUAÇÃO — SANZALAS DOS DEMBOS (texto ilustrativo). Escolas abertas: 3. Postos de saúde: 2. Cartões-abstracção emitidos: 147. Observações: duas famílias partiram para a mata depois da última patrulha; a guerrilha continua a passar à noite e a cobrar mantimentos.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Mateus',
          role: 'Equipa cívico-militar · personagem ficcional',
          text: 'O comandante quer números: escolas, cartões, doentes tratados. Mas o que decide se a sanzala fica connosco é a noite. Se a guerrilha aparecer e nós não estivermos lá, nenhum cartão vale nada.',
        },
        {
          kind: 'narrator',
          text: 'A campanha não é neutra: a acção psicológica anda de mãos dadas com o reordenamento e a vigilância. Em Nova Iorque e em Genebra, a repressão em Angola já é tema de resoluções e queixas; em Lisboa, o Governo fala de presença e de progresso. O apoio sobe em algumas sanzalas — e a desconfiança cresce nas outras.',
        },
      ],
    },
  },
};
