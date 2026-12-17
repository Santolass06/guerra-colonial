import type { OperationProfile } from '../../../sim/theatre';

/**
 * Operação de interdição da fronteira (Angola, 1962) — public umbrella card.
 * Anchors: History Desk operations dossier §4.4 (border garrisons and patrols after 1961 reoccupation;
 * «Barragem da fronteira Norte» studied but never implemented; UTCI created 1963; «Operação Fronteira»
 * is a different 1970 Mozambique operation; border sweeps burned crops/villages and displaced civilians).
 * No named commander documented; collective commands. All speakers are fictional.
 */
export const FRONTEIRA_PROFILE: OperationProfile = {
  opId: 'op_fronteira',
  name: 'Operação de interdição da fronteira',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'comando_fronteira',
      name: 'Comando da Fronteira Norte',
      role: 'Guarnições e patrulhas da fronteira com o Congo',
      branch: 'exercito',
      fit: 0.84,
      note: 'Comando genérico; a fronteira norte é longa, coberta de mata e impossível de fechar com um cordão contínuo.',
    },
    {
      id: 'batalhoes_fronteira',
      name: 'Batalhões da Fronteira',
      role: 'BCaç 92 e companhias de caçadores',
      branch: 'exercito',
      fit: 0.76,
      note: 'As guarnições dos postos reocupados em 1961 seguram as povoações, mas faltam homens para patrulhar toda a linha.',
    },
    {
      id: 'forca_aerea',
      name: 'Comando da Força Aérea',
      role: 'Reconhecimento e apoio às guarnições',
      branch: 'forcaAerea',
      fit: 0.62,
      note: 'A aviação reconhece picadas e apoia postos isolados, mas não substitui a presença no terreno.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'comando_fronteira', intel: 'normal' },
  baselineTurn: 3,
  reference: { controlo: 88, guerrilha: 17, apoio: 58, internacional: 39, fit: 1.05 },
  phases: [
    {
      id: 'fronteira_postos',
      title: 'Postos e patrulhas',
      turnOffset: 0,
      points: ['noqui', 'maquela', 'cuimba', 'mbonzokongo', 'sacandica', 'tomboco'],
      routes: ['r_fronteira_posts', 'r_fronteira_patrulhas'],
      sceneId: 'fronteira_postos',
      situationPt: 'Depois da reocupação de 1961, os postos de Noqui, Maquela, Cuimba e São Salvador voltam a ter bandeira; as guarnições patrulham picadas e vaus, sem homens para um cordão contínuo.',
      situationEn: 'After the 1961 reoccupation, the posts of Noqui, Maquela, Cuimba and São Salvador fly the flag again; the garrisons patrol tracks and fords, without enough men for a continuous cordon.',
      progress: {
        falha: 'Os postos ficam isolados e as patrulhas não saem das guarnições; a infiltração passa entre eles sem ser notada.',
        parcial: 'Alguns postos são reforçados e uma ou outra coluna é interceptada, mas a fronteira continua aberta em quase toda a linha.',
        historico: 'Postos reforçados e algumas colunas interceptadas ao longo da fronteira do Congo; a «barragem» contínua nunca é montada — o terreno, a mata e a falta de homens tornam-na impossível. A infiltração continua, mas mais lenta e mais cara para a UPA/FNLA.',
        sucesso: 'Os postos coordenam-se com patrulhas e guias locais; várias colunas são interceptadas e o atravessamento da fronteira torna-se mais arriscado para a UPA/FNLA.',
        excepcional: 'História alternativa: postos, patrulhas, informação e apoio às populações fecham os principais corredores da fronteira; a UPA/FNLA perde abastecimento e a infiltração quase pára no trimestre.',
      },
    },
    {
      id: 'fronteira_interdicao',
      title: 'Interdição e contra-infiltração',
      turnOffset: 1,
      points: ['carmona', 'negage', 'maquela', 'cuimba', 'mbonzokongo', 'noqui'],
      routes: ['r_fronteira_interdicao'],
      sceneId: 'fronteira_interdicao',
      situationPt: 'A interdição faz-se a pé, com emboscadas nas picadas e controlo de vaus; as colunas que passam deixam armas e panfletos às sanzalas do interior.',
      situationEn: 'Interdiction is carried out on foot, with ambushes on tracks and control of fords; columns that get through leave weapons and leaflets in the inland sanzalas.',
      progress: {
        falha: 'A interdição não se traduz em resultados: as colunas da UPA/FNLA contornam os postos e reabastecem as bases no interior.',
        parcial: 'A pressão sobre os corredores reduz algumas infiltrações, mas o contrabando de armas e os refugiados continuam a cruzar a fronteira.',
        historico: 'A fronteira continua porosa: algumas colunas e carregamentos são interceptados, mas a UPA/FNLA reabre rotas e a infiltração prossegue. A operação reduz o apoio externo durante um trimestre; a barragem contínua nunca existiu e as buscas a sanzalas e colheitas deixam refugiados pelo caminho.',
        sucesso: 'Os corredores principais ficam sob vigilância e a UPA/FNLA infiltra-se menos e mais devagar; as buscas e a destruição de colheitas continuam a alimentar o êxodo para o Congo.',
        excepcional: 'História alternativa: a rede de postos, patrulhas e informação corta o reabastecimento da UPA/FNLA durante meses; o custo humano é contido e a fronteira deixa de ser uma auto-estrada para as armas.',
      },
      effects: { angola: { controlo: 0.3, guerrilha: -0.6 } },
      effectsByGrade: {
        falha: { angola: { guerrilha: 0.2, apoio: -0.3 } },
        parcial: { angola: { guerrilha: -0.2 } },
        sucesso: { angola: { controlo: 0.5, guerrilha: -0.9 } },
        excepcional: { angola: { controlo: 0.7, guerrilha: -1.2 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Fronteira aberta',
      outcome:
        'Os postos ficam isolados e as patrulhas não conseguem sair das guarnições; as colunas da UPA/FNLA atravessam a fronteira sem dificuldade. A operação é apresentada como um passo atrás e deixa claro que a fronteira do Congo não se fecha com um cordão de arame.',
      effects: {
        angola: { controlo: -0.2, guerrilha: 0.3, apoio: -0.3 },
        meters: { opiniao: -0.4, exercito: -0.3 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA DO CONGO: POSTOS ISOLADOS E PATRULHAS PARADAS» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial',
      title: 'Fronteira vigiada a meio',
      outcome:
        'Alguns postos são reforçados e uma ou outra coluna é interceptada, mas a fronteira continua aberta em quase toda a linha. A UPA/FNLA muda de rota e a operação reduz pouco o apoio externo; nas sanzalas, as buscas e a destruição de colheitas deixam mais desconfiança do que segurança.',
      effects: {
        angola: { controlo: 0.2, guerrilha: -0.2, apoio: -0.3 },
        meters: { opiniao: -0.2 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA: ALGUMAS COLUNAS INTERCEPTADAS» — A Hora Nova',
    },
    historico: {
      grade: 'historico',
      title: 'Fronteira: postos e patrulhas',
      outcome:
        'Os postos da fronteira norte são reforçados e algumas colunas são interceptadas, mas a «barragem da fronteira Norte» — estudada pelo comando — nunca é montada: o terreno, a mata e a falta de homens tornam-na impossível. A infiltração continua e a operação reduz o apoio externo da UPA/FNLA apenas durante um trimestre; as buscas e a destruição de colheitas deixam refugiados e ressentimento.',
      effects: {
        angola: { controlo: 0.3, guerrilha: -0.3, apoio: -0.3 },
        meters: { opiniao: -0.2 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA NORTE: POSTOS REFORÇADOS CONTRA A INFILTRAÇÃO» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Fronteira: corredores sob vigilância',
      outcome:
        'Os postos coordenam-se com patrulhas e guias locais e várias colunas são interceptadas; atravessar a fronteira torna-se mais arriscado para a UPA/FNLA. O apoio externo cai durante o trimestre e o Governo apresenta a operação como prova de que o Norte está a ser fechado — sem admitir que a barragem contínua nunca existiu.',
      effects: {
        angola: { controlo: 0.5, guerrilha: -0.6, apoio: -0.2 },
        meters: { opiniao: 0.3, exercito: 0.3 },
        flags: { opFronteiraFeita: true },
      },
      press: '«FRONTEIRA NORTE SOB CONTROLO: COLUNAS DA UPA INTERCEPTADAS» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Fronteira: o Congo já não passa',
      outcome:
        'História alternativa: postos, patrulhas, informação e apoio às populações fecham os principais corredores da fronteira norte; a UPA/FNLA perde abastecimento e infiltra-se muito menos. O custo humano é contido e o Norte ganha algum tempo — mas a fronteira continua a ser uma linha longa e difícil de defender.',
      effects: {
        angola: { controlo: 0.8, guerrilha: -1.0, apoio: -0.1 },
        meters: { opiniao: 0.6, exercito: 0.5, internacional: 0.3 },
        flags: { opFronteiraFeita: true, fronteiraExcepcional: true },
      },
      press: '«VITÓRIA NA FRONTEIRA: INFILTRAÇÃO QUASE PARADA» — A Hora Nova',
    },
  },
  scenes: {
    fronteira_postos: {
      id: 'fronteira_postos',
      opId: 'op_fronteira',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Angola · Fronteira norte (Noqui, Maquela, Cuimba, São Salvador)',
      dateLabel: '1962',
      title: 'Fronteira — os postos',
      mapId: 'angola_norte',
      callouts: [
        {
          pointId: 'noqui',
          kind: 'terreno',
          textPt: 'Fronteira com o Congo: rios, picadas e mata; a «barragem da fronteira Norte» é estudada mas nunca montada.',
          textEn: 'Congo border: rivers, tracks and bush; the “Northern border dam” is studied but never set up.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.4',
        },
        {
          routeId: 'r_fronteira_posts',
          kind: 'efectivo',
          textPt: 'Guarnições da fronteira, como o BCaç 92, vivem de reabastecimentos irregulares e de guias locais.',
          textEn: 'Border garrisons such as BCaç 92 depend on irregular supplies and local guides.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.4',
        },
      ],
      highlightPoints: ['noqui', 'maquela', 'cuimba', 'mbonzokongo', 'sacandica', 'tomboco'],
      highlightRoutes: ['r_fronteira_posts', 'r_fronteira_patrulhas'],
      blocks: [
        {
          kind: 'narrator',
          text: '1962. A fronteira norte de Angola com o Congo é uma linha longa, cortada por rios, picadas e mata fechada. Depois da reocupação de 1961, os postos de Noqui, Maquela do Zombo, Cuimba e São Salvador do Congo voltam a ter bandeira portuguesa. O comando estuda uma «barragem da fronteira Norte» — um cordão contínuo de postos e patrulhas — mas o terreno, a vegetação e o custo tornam o projecto impossível. A operação no terreno é uma abstracção representativa da interdição de 1962; não é a «Operação Fronteira» de 1970, em Moçambique.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Freitas',
          role: 'Guarnição da fronteira · personagem ficcional',
          text: 'Meu comandante, daqui até ao próximo posto são horas de picada e dois rios. Com os homens que tenho, patrulho a estrada e mais nada: quem quiser atravessar a mata passa por ali sem nos ver.',
        },
        {
          kind: 'narrator',
          text: 'As guarnições da fronteira — batalhões e companhias de caçadores, como o BCaç 92 — vivem de reabastecimentos irregulares e de guias locais. A Força Aérea reconhece picadas e apoia postos isolados; em Junho de 1961, um PV-2 perdeu-se perto de Sanza Pombo. As colunas da UPA e, depois de Março de 1962, da FNLA atravessam a fronteira de noite, com armas e mantimentos, em direcção às sanzalas do interior.',
        },
        {
          kind: 'document',
          text: 'ORDEM DE SERVIÇO (texto ilustrativo) — «Reforçar os postos da fronteira; patrulhar picadas e vaus; impedir a passagem de gente e material para as sanzalas. Não há efectivos para um cordão contínuo: onde não houver homens, marcar presença com patrulhas e reconhecimento aéreo.»',
        },
        {
          kind: 'speech',
          speaker: 'Guia Bento',
          role: 'Guia local · personagem ficcional',
          text: 'Os homens que passam não vêm pelos postos. Vêm pelo mato, à noite, e dormem nas sanzalas antes de seguir para sul. Se queimarem as colheitas dessas sanzalas, Deus que ajude os que lá ficam — vão acabar por dar razão aos que fogem.',
        },
      ],
    },
    fronteira_interdicao: {
      id: 'fronteira_interdicao',
      opId: 'op_fronteira',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Angola · Corredores da fronteira e estradas do café',
      dateLabel: '1962',
      title: 'Fronteira — a interdição',
      mapId: 'angola_norte',
      callouts: [
        {
          pointId: 'carmona',
          kind: 'data',
          textPt: 'Em 1963 nasce a UTCI, de pára-quedistas e rastreadores; a barragem contínua da fronteira ficou no papel.',
          textEn: 'In 1963 the UTCI is created, paratroopers and trackers; the continuous border barrier stayed on paper.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.4',
        },
        {
          routeId: 'r_fronteira_interdicao',
          kind: 'terreno',
          textPt: 'As patrulhas queimam colheitas e cabanas para negar comida à guerrilha; milhares fogem para o Congo ou para o mato.',
          textEn: 'Patrols burn crops and huts to deny food to the guerrillas; thousands flee to the Congo or the bush.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.4',
        },
      ],
      highlightPoints: ['carmona', 'negage', 'maquela', 'cuimba', 'mbonzokongo', 'noqui'],
      highlightRoutes: ['r_fronteira_interdicao'],
      blocks: [
        {
          kind: 'narrator',
          text: '1962. A interdição faz-se como se pode: patrulhas a pé, emboscadas nas picadas, controlo de vaus e guias locais. Não há arame nem linha contínua — a «barragem da fronteira Norte» ficou no papel. As colunas que atravessam são por vezes interceptadas; as que passam deixam armas, panfletos e recrutas às sanzalas do interior.',
        },
        {
          kind: 'speech',
          speaker: 'Cabo Mendes',
          role: 'Companhia de caçadores · personagem ficcional',
          text: 'Apanhámos três homens com caixas de munições e papel da UPA. Os outros dois que vinham atrás fugiram para o mato. Se não os seguirmos, amanhã já estão numa sanzala a dizer que a tropa não chega a todo o lado.',
        },
        {
          kind: 'report',
          text: 'RELATÓRIO DO COMANDO DA FRONTEIRA NORTE (texto ilustrativo). Postos guarnecidos: Noqui, Maquela, Cuimba, São Salvador, Sacandica, Tomboco. Colunas interceptadas no trimestre: 4. Barragem contínua: não montada — terreno e falta de efectivos. Observações: buscas a sanzalas e destruição de colheitas provocaram fuga de famílias para o Congo; a infiltração prossegue por picadas secundárias.',
        },
        {
          kind: 'narrator',
          text: 'A operação tem um custo escondido: as patrulhas queimam colheitas e cabanas para negar comida à guerrilha, e milhares de pessoas fogem para o Congo ou para o mato. Em Dezembro de 1962, a Assembleia-Geral da ONU aprova resoluções que condenam Portugal. Só em 1963 o Exército criará a UTCI, unidade de pára-quedistas e rastreadores para caçar colunas em infiltração.',
        },
        {
          kind: 'speech',
          speaker: 'D. Teresa',
          role: 'Camponesa do Zombo · personagem ficcional',
          text: 'Primeiro vieram os homens da UPA buscar milho. Depois veio a tropa queimar o que ficou. Agora dizem que a fronteira está fechada. Fechada para quem? Para nós, que não temos para onde ir.',
        },
      ],
    },
  },
};
