import type { OperationProfile } from '../../../sim/theatre';

export const GUINE_PATRULHAS_PROFILE: OperationProfile = {
  opId: 'op_guine_patrulhas',
  name: 'Patrulhas navais e fluviais na Guiné',
  theatre: 'guine',
  secrecy: 'publica',
  mapId: 'guine',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    { id: 'esquadrilha', name: 'Comando da Defesa Marítima da Guiné', role: 'Esquadrilha de Lanchas da Guiné · LFG/LFP/LDM', branch: 'fuzileiros', fit: 0.86, note: 'Comando genérico da Marinha na Guiné; não há comandante naval nomeado nas fontes. As lanchas e os fuzileiros embarcados são o meio principal de patrulhar rios e bolanhas.' },
    { id: 'dfe2', name: 'Destacamento de Fuzileiros Especiais n.º 2', role: 'Fuzileiros · chegados à Guiné em Junho de 1962', branch: 'fuzileiros', fit: 0.78, note: 'Chegou por via aérea em Junho de 1962; primeiros fuzileiros feridos em fins de Dezembro de 1962. Sem a flotilha, os desembarques e as buscas nas bolanhas ficam limitados.' },
    { id: 'comando_terrestre', name: 'Comando das Forças Terrestres da Guiné', role: 'Guarnições e quadrícula · Exército', branch: 'exercito', fit: 0.68, note: 'As guarnições seguram Bissau, Catió e Cacine; sem lanchas e fuzileiros, os rios e as bolanhas ficam por patrulhar.' },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'esquadrilha', intel: 'normal' },
  baselineTurn: 7,
  reference: { controlo: 83, guerrilha: 15, apoio: 54, internacional: 28, fit: 1.09 },
  phases: [
    {
      id: 'guine_rios', title: 'Rios do Sul', turnOffset: 0,
      points: ['bissau', 'tite', 'bambadinca', 'bolama', 'buba', 'catio', 'cacine'],
      routes: ['r_patrulhas_bissau_tite', 'r_patrulhas_tite_bambadinca', 'r_patrulhas_bolama_buba', 'r_patrulhas_catio_cacine'],
      sceneId: 'guine_rios',
      progress: {
        falha: 'As lanchas ficam nas docas por falta de combustível e de escolta; o PAIGC atravessa os rios do Sul e ataca Tite sem encontrar patrulhas.',
        parcial: 'Algumas lanchas patrulham o Geba e a costa de Catió, mas as bolanhas do Cacine e do Corubal ficam por cobrir e o PAIGC passa de noite.',
        historico: 'Depois do ataque a Tite (23 de Janeiro), lanchas da Esquadrilha da Guiné e fuzileiros do DFE 2 patrulham o Geba, o Corubal e a costa de Catió–Cacine; escoltam comboios e desembarcam em bolanhas, mas não fecham os rios.',
        sucesso: 'As lanchas e os fuzileiros cobrem os principais canais do Sul, escoltam comboios sem perdas e obrigam o PAIGC a atravessar mais longe e de noite.',
        excepcional: 'História alternativa: a flotilha e o DFE 2 dominam os rios do Sul e as bolanhas; o PAIGC perde barcos, arroz e ligações com Conacri, e as guarnições de Catió e Cacine respiram.',
      },
    },
    {
      id: 'guine_bolanhas', title: 'Bolanhas e Cacheu/Geba', turnOffset: 1,
      points: ['bissau', 'cacheu', 'farim', 'bolama', 'buba', 'catio', 'cacine'],
      routes: ['r_patrulhas_bissau_cacheu', 'r_patrulhas_cacheu_farim', 'r_patrulhas_bissau_bolama', 'r_patrulhas_buba_catio'],
      sceneId: 'guine_bolanhas',
      progress: {
        falha: 'As patrulhas das bolanhas dispersam-se e os fuzileiros são emboscados nos canais; o PAIGC volta a usar livremente o Cacheu e o Geba.',
        parcial: 'As lanchas patrulham o Cacheu e o Geba durante o dia, mas à noite as canoas do PAIGC continuam a passar e as bolanhas ficam por vigiar.',
        historico: 'Entre Maio e Dezembro, as lanchas LFG/LFP/LDM e os fuzileiros patrulham o Cacheu, o Geba e as bolanhas; em Novembro, as acções Trevo, Seta e Lima reerguem a bandeira em Darsalame. O controlo das bolanhas melhora, mas as marés e a fronteira aberta limitam tudo.',
        sucesso: 'As patrulhas cobrem o Cacheu, o Geba e as bolanhas de arroz durante a colheita; as acções Trevo, Seta e Lima limpam Darsalame e os comboios passam sem escolta reforçada.',
        excepcional: 'História alternativa: as bolanhas e os rios do Norte e do Centro ficam sob controlo firme; as canoas do PAIGC rareiam e a população das bolanhas volta a colher e a vender arroz nos mercados de Bissau.',
      },
      effectsByGrade: {
        falha: { guine: { controlo: -0.3, guerrilha: 0.2 } },
        parcial: { guine: { controlo: 0.1 } },
        sucesso: { guine: { controlo: 0.4, guerrilha: -0.4 } },
        excepcional: { guine: { controlo: 0.6, guerrilha: -0.6, apoio: 0.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha', title: 'Patrulhas falhadas: rios abertos',
      outcome: 'As lanchas ficam amarradas por falta de combustível, de escolta e de coordenação; o PAIGC atravessa os rios do Sul e ataca Tite sem encontrar patrulhas. As guarnições de Catió e Cacine ficam isoladas e o Exército perde homens e material em desembarques mal preparados.',
      effects: { guine: { controlo: -0.6, guerrilha: 0.4, apoio: -0.2 }, meters: { opiniao: -0.4, exercito: -0.3 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: LANCHAS REGRESSAM ÀS DOCAS SEM PATRULHAR OS RIOS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial', title: 'Patrulhas a meio curso',
      outcome: 'Algumas lanchas patrulham o Geba e a costa de Catió, mas as bolanhas do Cacine e do Corubal ficam por cobrir. O PAIGC passa de noite, queima arrozais e mantém a pressão sobre os postos do Sul; o controlo dos rios melhora pouco e o apoio das populações ressente-se das buscas e das canoas destruídas.',
      effects: { guine: { controlo: 0.9, guerrilha: -0.5, apoio: 0.1 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: PATRULHAS FLUVIAIS COBREM SÓ PARTE DOS RIOS» — A Hora Nova',
    },
    historico: {
      grade: 'historico', title: 'Patrulhas navais e fluviais na Guiné',
      outcome: 'Em 1963, depois do ataque do PAIGC a Tite (23 de Janeiro), as lanchas da Esquadrilha da Guiné (LFG, LFP e LDM) e os fuzileiros do DFE 2 — chegados em Junho de 1962 — patrulham o Cacheu, o Geba, o Corubal e as bolanhas do Sul, escoltam comboios e desembarcam em Catió, Cacine e Bissau. Em Novembro, as acções Trevo, Seta e Lima reerguem a bandeira em Darsalame. As patrulhas protegem a navegação e os postos e fazem recuar o crescimento da guerrilha, mas as marés, a fronteira aberta e as buscas a canoas e arrozais deixam o PAIGC expandir-se no Centro e no Sul; a população das bolanhas paga a coerção das buscas.',
      effects: { guine: { controlo: 2.2, guerrilha: -1.4, apoio: 0.6 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: MARINHA E FUZILEIROS PATRULHAM OS RIOS E AS BOLANHAS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso', title: 'Rios e bolanhas sob vigilância',
      outcome: 'As lanchas e os fuzileiros cobrem os principais canais do Sul e do Centro, escoltam comboios sem perdas e obrigam o PAIGC a atravessar mais longe e de noite. As acções Trevo, Seta e Lima limpam Darsalame e as guarnições de Catió e Cacine respiram; o Governo apresenta as patrulhas como prova de que a Guiné pode ser segurada, mas a fronteira continua aberta.',
      effects: { guine: { controlo: 3.2, guerrilha: -2.0, apoio: 0.9 }, meters: { opiniao: 0.4, internacional: 0.3 }, flags: { guinePatrulhasFeita: true } },
      press: '«GUINÉ: PAIGC PERDE BARCOS E ARROZ NAS BOLANHAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional', title: 'Guiné: os rios fechados ao PAIGC',
      outcome: 'História alternativa: a flotilha e o DFE 2 dominam os rios e as bolanhas, protegem as colheitas de arroz e cortam as ligações do PAIGC com Conacri. O PAIGC perde barcos, mantimentos e homens; as guarnições do Sul consolidam-se e a população das bolanhas volta a colher e a vender arroz nos mercados de Bissau — sem as buscas e as canoas queimadas que marcaram 1963.',
      effects: { guine: { controlo: 4.0, guerrilha: -2.6, apoio: 1.2 }, meters: { opiniao: 0.7, internacional: 0.5, exercito: 0.3 }, flags: { guinePatrulhasFeita: true, guinePatrulhasExcepcional: true } },
      press: '«RIOS DA GUINÉ SOB CONTROLO: PAIGC SEM PASSAGEM PARA CONACRI» — A Hora Nova',
    },
  },
  scenes: {
    guine_rios: {
      id: 'guine_rios', opId: 'op_guine_patrulhas', phaseIndex: 0, kind: 'lancamento',
      eyebrow: 'Guiné · Rios do Sul', dateLabel: '1963', title: 'Patrulhas — os rios do Sul', mapId: 'guine',
      highlightPoints: ['bissau', 'tite', 'bambadinca', 'bolama', 'buba', 'catio', 'cacine'],
      highlightRoutes: ['r_patrulhas_bissau_tite', 'r_patrulhas_tite_bambadinca', 'r_patrulhas_bolama_buba', 'r_patrulhas_catio_cacine'],
      blocks: [
        { kind: 'narrator', text: '1963. A Guiné é um labirinto de rios, canais e bolanhas de arroz: Cacheu, Mansoa, Geba, Corubal, Buba, Tombali, Cacine. A estrada é má e o barco é o meio de transporte e de patrulha. A 23 de Janeiro, o PAIGC ataca Tite, no rio Geba. As lanchas da Esquadrilha da Guiné e os fuzileiros do DFE 2 — chegados por via aérea em Junho de 1962 — passam a patrulhar os rios do Sul e a escoltar comboios entre Bissau, Bolama, Buba, Catió e Cacine. Esta campanha é representativa das patrulhas fluviais de 1963; não é uma operação única com nome próprio.' },
        { kind: 'speech', speaker: 'Alferes Marques', role: 'Comando de lancha · personagem ficcional', text: 'A maré enche às duas e vaza às oito. Se não sairmos antes de vazar, ficamos encalhados na bolanha e as canoas do PAIGC passam à nossa frente. Hoje patrulhamos o Geba até Bambadinca; amanhã, se houver gasóleo, descemos ao Cacine.' },
        { kind: 'narrator', text: 'As lanchas LFG, LFP e LDM são pequenas e poucas para cerca de oito mil quilómetros quadrados de bolanhas e mangais. Os fuzileiros do DFE 2 (75 a 80 homens, sem logística própria) desembarcam em bolanhas e ilhas, queimam canoas e arrozais para negar comida ao PAIGC e recolhem informação. No fim de Dezembro de 1962 houve os primeiros fuzileiros feridos; em 1963, o Exército na Guiné sobe de cerca de 5 070 para 9 650 homens.' },
        { kind: 'document', text: 'ORDEM DE PATRULHA (texto ilustrativo) — «Patrulhar o rio Geba e a costa de Catió–Cacine; escoltar comboios; revistar canoas e embarcações suspeitas; desembarcar nas bolanhas onde houver indícios de arroz ou mantimentos do PAIGC. Não cruzar a fronteira sul.»' },
        { kind: 'speech', speaker: 'Cabo Djaló', role: 'Fuzileiros do DFE 2 · personagem ficcional', text: 'Senhor alferes, nesta bolanha só ficaram mulheres e crianças a lavrar o arroz. Se lhes queimarmos o arrozal, passam fome e vão dar razão ao PAIGC; se não queimarmos, o arroz alimenta quem passa de noite.' },
      ],
    },
    guine_bolanhas: {
      id: 'guine_bolanhas', opId: 'op_guine_patrulhas', phaseIndex: 1, kind: 'fase',
      eyebrow: 'Guiné · Cacheu, Geba e bolanhas', dateLabel: '1963–1964', title: 'Patrulhas — as bolanhas e o Cacheu', mapId: 'guine',
      highlightPoints: ['bissau', 'cacheu', 'farim', 'bolama', 'buba', 'catio', 'cacine'],
      highlightRoutes: ['r_patrulhas_bissau_cacheu', 'r_patrulhas_cacheu_farim', 'r_patrulhas_bissau_bolama', 'r_patrulhas_buba_catio'],
      blocks: [
        { kind: 'narrator', text: 'Maio de 1963. As patrulhas passam do Sul para o Cacheu, o Mansoa e o Geba: lanchas sobem o Cacheu até Farim, escoltam comboios para Bambadinca e vigiam as bolanhas na época da colheita. As canoas do PAIGC continuam a atravessar de noite, pelos canais que as lanchas não podem seguir. Em Setembro e Novembro, os fuzileiros dos DFE 2 e 8 lançam as acções Trevo, Seta e Lima em torno de Darsalame, nas ilhas de Como, e a bandeira portuguesa volta a ser erguida.' },
        { kind: 'speech', speaker: 'Cabo Djaló', role: 'Fuzileiros do DFE 2 · personagem ficcional', text: 'Em Darsalame encontrámos as bases vazias e o arroz por colher. O PAIGC recuou para a mata e para a outra margem; quando as lanchas voltarem a Bissau, já lá está outra vez.' },
        { kind: 'report', text: 'RELATÓRIO DE PATRULHAS DA GUINÉ (texto ilustrativo) — Lanchas: 4. Patrulhas fluviais: 22. Comboios escoltados: 9. Canoas apreendidas: 14. Arrozais destruídos: 6. Baixas portuguesas: 1 ferido. Observações: as marés limitam a navegação; a fronteira sul continua aberta e as canoas do PAIGC passam de noite.' },
        { kind: 'narrator', text: 'Lisboa apresenta as patrulhas como defesa da soberania e das populações; o PAIGC denuncia a destruição de arrozais e canoas. Em Maio de 1963 nasce a OUA em Addis Abeba; em Julho e Dezembro, o Conselho de Segurança da ONU aprova as resoluções 180 e 183 sobre os territórios portugueses. O controlo dos rios e das bolanhas melhora, mas a fronteira aberta e as marés deixam sempre passagem.' },
        { kind: 'speech', speaker: 'D. Nhima', role: 'Lavradora de bolanha · personagem ficcional', text: 'Os senhores vêm de barco e dizem que o rio está seguro. Mas quem passa à noite nas canoas leva-nos o arroz e queima as cubatas se dissermos que os vimos. Seguro para quem?' },
      ],
    },
  },
};
