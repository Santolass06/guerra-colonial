import type { OperationProfile } from '../../../sim/theatre';

export const AFRICANIZACAO_PROFILE: OperationProfile = {
  opId: 'op_africanizacao',
  name: 'Recrutamento local e tropas africanas',
  theatre: 'angola',
  secrecy: 'publica',
  mapId: 'angola_norte',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    { id: 'recrutamento', name: 'Comando de Recrutamento · Região Militar', role: 'Recrutamento local · Angola', branch: 'exercito', fit: 0.86, note: 'Comando genérico, sem comandante nomeado nas fontes: coordena o recrutamento de angolanos para caçadores, milícias e companhias locais.' },
    { id: 'instrucao', name: 'Comando da Instrução · Angola', role: 'Instrução básica em português · cabos e sargentos da terra', branch: 'exercito', fit: 0.78, note: 'A instrução forma cabos e sargentos locais, mas o corpo de oficiais continua português e as promoções continuam desiguais.' },
    { id: 'auxiliares', name: 'Comando das Unidades Auxiliares', role: 'GE, TE, Fiéis, Leais e Flechas', branch: 'exercito', fit: 0.68, note: 'As unidades auxiliares dão rastreadores e tropa leve; as Flechas, criadas pela PIDE em 1966, ficam marcadas pela violência e pela desconfiança das populações.' },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'recrutamento', intel: 'normal' },
  baselineTurn: 16,
  reference: { controlo: 48, guerrilha: 90, apoio: 36, internacional: 9, fit: 1.06 },
  phases: [
    {
      id: 'africanizacao_recrutamento', title: 'Recrutamento e instrução', turnOffset: 0,
      points: ['luanda', 'carmona', 'negage', 'malanje'],
      routes: ['r_africanizacao_recrutamento', 'r_africanizacao_instrucao', 'r_africanizacao_norte'],
      sceneId: 'africanizacao_recrutamento',
      progress: {
        falha: 'Os recrutadores voltam com as mãos vazias: as sanzalas escondem os homens válidos, as deserções multiplicam-se e as companhias locais ficam por formar.',
        parcial: 'Alguns distritos entregam recrutas, mas a instrução em português arrasta-se, faltam fardas e soldos e metade dos homens desaparece nas primeiras semanas.',
        historico: 'Em 1966–67, o recrutamento local acelera-se: angolanos ingressam em companhias de caçadores, milícias e batalhões locais e recebem instrução básica em português; as Flechas da PIDE e o Imposto sobre as Transações (Julho de 1966) sustentam o esforço. O Exército fica mais africano, mas o soldo e a promoção continuam desiguais.',
        sucesso: 'As campanhas de recrutamento e instrução correm a bom ritmo: mais angolanos alistam-se como voluntários, as companhias locais ficam operacionais e os primeiros cabos da terra assumem pelotões.',
        excepcional: 'História alternativa: o recrutamento local faz-se com soldo justo, instrução sólida e promoção aberta; as companhias angolanas tornam-se a espinha dorsal do Exército em Angola sem o preço da coerção.',
      },
    },
    {
      id: 'africanizacao_unidades', title: 'Unidades especiais e custos', turnOffset: 1,
      points: ['carmona', 'negage', 'malanje', 'nova_lisboa', 'sa_bandeira'],
      routes: ['r_africanizacao_sul', 'r_africanizacao_sul2', 'r_africanizacao_auxiliares'],
      sceneId: 'africanizacao_unidades',
      progress: {
        falha: 'As unidades auxiliares e as Flechas actuam sem controlo e voltam-se contra as povoações; o medo e a deserção crescem e o recrutamento local perde credibilidade.',
        parcial: 'As unidades locais e auxiliares dão guias e informação, mas a desigualdade de soldo, os abusos das Flechas e a desconfiança das sanzalas limitam o apoio ganho.',
        historico: 'Em 1967, cerca de 13 000 dos quase 50 000 homens em Angola são africanos; as companhias locais, os GE/TE/Fiéis/Leais e as Flechas fazem quadrícula, informação e batidas. O Exército fica mais africano e alivia a metrópole, mas o soldo desigual, a coerção no recrutamento e a violência das Flechas pesam no apoio às populações. O Imposto sobre as Transações cobre 39% em 1967 e 42% em 1968 das despesas extraordinárias (10% em 1966).',
        sucesso: 'As companhias locais e os grupos auxiliares assumem a quadrícula e a informação em vários distritos; as baixas metropolitanas descem e as Flechas são contidas pelos comandos portugueses.',
        excepcional: 'História alternativa: um Exército verdadeiramente integrado — soldo igual, promoção por mérito e disciplina sobre as auxiliares — dá a Portugal mais homens, melhores guias e menos baixas, ainda que a legitimidade colonial continue contestada em Nova Iorque e em Adis Abeba.',
      },
      effectsByGrade: {
        falha: { angola: { apoio: -0.4, guerrilha: 0.2 } },
        parcial: { angola: { apoio: -0.2 } },
        sucesso: { angola: { controlo: 0.4, guerrilha: -0.4 }, meters: { exercito: 0.3 } },
        excepcional: { angola: { controlo: 0.6, guerrilha: -0.6, apoio: 0.3 }, meters: { exercito: 0.4 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha', title: 'Africanização falhada: recrutas sem instrução',
      outcome: 'A campanha de recrutamento local falha: as sanzalas escondem os homens, as deserções multiplicam-se e as companhias locais não chegam a formar-se. As Flechas e os recrutadores deixam desconfiança e medo; o Exército em Angola continua dependente da metrópole e o esforço de guerra não aumenta.',
      effects: { angola: { controlo: -0.4, guerrilha: 0.3, apoio: -0.7 }, meters: { exercito: -0.6, opiniao: -0.4 }, flags: { africanizacao: true, africanizacaoFalhou: true } },
      press: '«ANGOLA: RECRUTAMENTO LOCAL FRACASSA E COMPANHIAS FICAM POR FORMAR» — A Hora Nova',
    },
    parcial: {
      grade: 'parcial', title: 'Africanização a meio',
      outcome: 'Alguns angolanos alistam-se e as primeiras companhias locais entram em quadrícula, mas a instrução arrasta-se, o soldo e a promoção continuam desiguais e as Flechas espalham medo nas sanzalas. O Exército fica um pouco mais africano; o apoio das populações paga a factura.',
      effects: { angola: { controlo: 0.2, guerrilha: -0.1, apoio: -0.4 }, flags: { africanizacao: true } },
      press: '«ANGOLA: COMPANHIAS LOCAIS EM INSTRUÇÃO» — A Hora Nova',
    },
    historico: {
      grade: 'historico', title: 'Africanização: um Exército mais africano',
      outcome: 'Entre 1966 e 1968, o recrutamento local acelera-se: em 1967 cerca de 13 000 dos quase 50 000 homens em Angola são africanos. Companhias locais, GE, TE, Fiéis, Leais e as Flechas — criadas pela PIDE em 1966 — fazem quadrícula, informação e batidas; o Imposto sobre as Transações (Decreto-Lei n.º 47 066, de 1 de Julho de 1966) financia a guerra. Muitos angolanos alistam-se pelo soldo, pelo estatuto ou para proteger a família; outros são pressionados por autoridades e chefes. O soldo desigual, as barreiras de promoção e a violência das Flechas pesam no apoio das populações. O Exército fica mais africano e a metrópole respira — mas a guerra continua.',
      effects: { flags: { africanizacao: true } },
      press: '«ANGOLA: EXÉRCITO RECRUTA MAIS ANGOLANOS PARA AS COMPANHIAS LOCAIS» — A Hora Nova',
    },
    sucesso: {
      grade: 'sucesso', title: 'Africanização: companhias locais consolidadas',
      outcome: 'O recrutamento e a instrução correm bem: mais angolanos alistam-se como voluntários, as companhias locais ficam operacionais e os primeiros cabos da terra assumem pelotões. As baixas metropolitanas descem e a informação sobre a guerrilha melhora; a desigualdade de soldo e a desconfiança face às Flechas continuam por resolver.',
      effects: { angola: { controlo: 0.6, guerrilha: -0.4, apoio: 0.2 }, meters: { exercito: 0.4, opiniao: 0.3 }, flags: { africanizacao: true } },
      press: '«ANGOLA: COMPANHIAS LOCAIS ASSUMEM A QUADRÍCULA» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional', title: 'Africanização: Exército integrado',
      outcome: 'História alternativa: o recrutamento local faz-se com soldo justo, instrução sólida e promoção por mérito; as companhias angolanas tornam-se a espinha dorsal do Exército em Angola e as Flechas ficam sob disciplina rigorosa. Portugal ganha mais homens, melhores guias e menos baixas metropolitanas — mas a ONU e a OUA continuam a rejeitar a legitimidade colonial.',
      effects: { angola: { controlo: 0.9, guerrilha: -0.7, apoio: 0.5 }, meters: { exercito: 0.7, opiniao: 0.6, internacional: 0.3 }, flags: { africanizacao: true, africanizacaoExcepcional: true } },
      press: '«ANGOLA: SOLDADOS DA TERRA PROMOVIDOS A CABOS E SARGENTOS» — A Hora Nova',
    },
  },
  scenes: {
    africanizacao_recrutamento: {
      id: 'africanizacao_recrutamento', opId: 'op_africanizacao', phaseIndex: 0, kind: 'lancamento',
      eyebrow: 'Angola · Luanda, Carmona, Negage e Malanje', dateLabel: '1966', title: 'Africanização — recrutar e instruir', mapId: 'angola_norte',
      highlightPoints: ['luanda', 'carmona', 'negage', 'malanje'],
      highlightRoutes: ['r_africanizacao_recrutamento', 'r_africanizacao_instrucao', 'r_africanizacao_norte'],
      blocks: [
        { kind: 'narrator', text: '1966. O Exército português precisa de mais homens em Angola e a metrópole já não chega. O recrutamento de angolanos, iniciado em 1961, acelera-se a partir de 1966: companhias de caçadores locais, milícias e batalhões incorporam soldados da terra, instruídos em português e colocados às ordens de oficiais portugueses. É um processo representativo de 1966–68, não uma operação única com data marcada.' },
        { kind: 'speech', speaker: 'Capitão Seabra', role: 'Companhia de instrução · personagem ficcional', text: 'Quero duzentos homens em três semanas e todos a entender ordens em português. Se o recrutador prometer soldo e não houver comida nem farda, na semana seguinte estão a desertar para a mata.' },
        { kind: 'narrator', text: 'A 1 de Julho de 1966, o Decreto-Lei n.º 47 066 cria o Imposto sobre as Transações (IT) para financiar a guerra; nesse ano cobre cerca de 10% das despesas extraordinárias do Ultramar, subindo até 87% em 1973 segundo os quadros do estudo de referência (com uma discrepância textual assinalada). No mesmo ano nascem as Flechas, guias e rastreadores da PIDE que passam a actuar como força auxiliar no Norte e no Leste.' },
        { kind: 'speech', speaker: 'Recruta Kiala', role: 'Recruta angolano · personagem ficcional', text: 'Alistei-me pelo soldo e para tirar o meu irmão da cadeia do posto. Dizem que vamos ser cabos e sargentos da terra; mas os cursos de cabos são para poucos e o ordenado é metade do de um soldado europeu.' },
        { kind: 'document', text: 'CIRCULAR DE RECRUTAMENTO (texto ilustrativo) — «Os administradores e chefes de posto devem apresentar no acto da incorporação o número de homens válidos de cada sanzala. Os voluntários recebem prémio de alistamento; os restantes são distribuídos pelas companhias locais.»' },
        { kind: 'report', text: 'RELATÓRIO DE RECRUTAMENTO — CARMONA (texto ilustrativo): recrutas incorporados no trimestre: 420; voluntários: 260; instrução básica em português; 3 deserções na primeira semana; pedidos de isenção dos régulos: 11.' },
      ],
    },
    africanizacao_unidades: {
      id: 'africanizacao_unidades', opId: 'op_africanizacao', phaseIndex: 1, kind: 'fase',
      eyebrow: 'Angola · Carmona, Malanje, Nova Lisboa e Sá da Bandeira', dateLabel: '1966–1968', title: 'Africanização — unidades especiais e custos', mapId: 'angola_norte',
      highlightPoints: ['carmona', 'negage', 'malanje', 'nova_lisboa', 'sa_bandeira'],
      highlightRoutes: ['r_africanizacao_sul', 'r_africanizacao_sul2', 'r_africanizacao_auxiliares'],
      blocks: [
        { kind: 'narrator', text: '1966–1968. O Exército em Angola torna-se mais africano: em 1967, cerca de 13 000 dos quase 50 000 homens em Angola eram africanos; no fim da guerra seriam 27 900 efectivos locais, 42% do Exército em Angola, além de cerca de 10 000 auxiliares — GE, TE, Fiéis, Flechas e Leais. Muitos alistam-se pelo soldo, pelo estatuto ou para proteger a família; outros são pressionados por autoridades e chefes.' },
        { kind: 'speech', speaker: 'Cabo Muanza', role: 'Companhia local · personagem ficcional', text: 'O comandante diz que somos todos portugueses. No rancho somos companheiros, na promoção não: eu fico em cabo dez anos e um branco chega de Lisboa e passa à frente. Ainda assim, quem conhece a mata somos nós.' },
        { kind: 'speech', speaker: 'D. Esperança', role: 'Camponesa do Uíge · personagem ficcional', text: 'Vieram buscar o meu filho mais velho para as Flechas. Ele agora anda com a PIDE pelos acampamentos e já não dorme em casa. Dizem que defende a povoação; nós temos medo dos que vêm de noite e dos que andam de dia.' },
        { kind: 'report', text: 'RELATÓRIO DE INSTRUÇÃO E UNIDADES AUXILIARES (texto ilustrativo) — Companhias locais com instrução concluída: 6. Grupos de Flechas em operações: 4. Desertores recapturados: 17. Observações: queixas de soldo desigual e de castigos; nas povoações, desconfiança em relação aos auxiliares das Flechas.' },
        { kind: 'document', text: 'ORDEM DE OPERAÇÕES DA REGIÃO MILITAR (texto ilustrativo) — «As unidades locais e os grupos auxiliares assumem a quadrícula, a informação e as batidas na área das suas sanzalas. Os oficiais continuam a ser metropolitanos; a promoção de cabos e sargentos da terra fica sujeita a parecer do comando.»' },
        { kind: 'narrator', text: 'Em 1968, Lisboa fala de um Exército «pluricontinental» e de uma guerra mais barata em vidas metropolitanas; a ONU e a OUA rejeitam essa leitura. O recrutamento local dá mais homens, melhores guias e mais informação — mas a desigualdade de soldo e de promoção, a coerção no recrutamento e a violência das Flechas pesam no apoio das populações e deixam feridas que duram depois de 1974.' },
      ],
    },
  },
};
