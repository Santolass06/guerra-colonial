import type { OperationProfile } from '../../../sim/theatre';

export const GRIFO_PROFILE: OperationProfile = {
  opId: 'op_grifo',
  name: 'Operação Grifo',
  theatre: 'guine',
  secrecy: 'discreta',
  mapId: 'guine',
  fundingAllowed: ['orcamento', 'colonos', 'requisicao'],
  commanders: [
    {
      id: 'tinoco',
      name: 'Capitão pára-quedista Luís Tinoco de Faria',
      role: 'Comando da companhia AB2 · Esquadra de Defesa Mista',
      branch: 'forcaAerea',
      fit: 0.9,
      note: 'Comandante histórico da companhia AB2; montou a emboscada no corredor do Guileje, onde foi mortalmente ferido a 28 de Abril de 1966.',
    },
    {
      id: 'ferreira',
      name: 'Alferes Ferreira da Silva',
      role: 'Pelotão de emboscada · AB2',
      branch: 'forcaAerea',
      fit: 0.78,
      note: 'Chefe do pelotão de emboscada segundo a imprensa da época (fonte de confiança média/baixa); sem o comandante da companhia, falta leitura de conjunto.',
    },
    {
      id: 'comando_ab2',
      name: 'Comando da companhia AB2',
      role: 'Comando colectivo · pára-quedistas',
      branch: 'forcaAerea',
      fit: 0.66,
      note: 'Sem o comandante histórico, a emboscada perde profundidade e a evacuação dos feridos fica mais lenta.',
    },
  ],
  historicalPlan: { funding: 'orcamento', commander: 'tinoco', intel: 'normal' },
  baselineTurn: 15,
  reference: { controlo: 82, guerrilha: 18, apoio: 54, internacional: 40, fit: 1.09 },
  phases: [
    {
      id: 'grifo_emboscada',
      title: 'A emboscada no corredor do Guileje',
      turnOffset: 0,
      points: ['mejo', 'guileje', 'emboscada', 'tenhege'],
      routes: ['r_grifo_mejo_emboscada', 'r_grifo_emboscada_tenhege'],
      sceneId: 'grifo_emboscada',
      situationPt: 'Antes do amanhecer, um pelotão da AB2 sai de Mejo e monta uma emboscada no corredor do Guileje, junto ao Rio Tenhege; o grupo do PAIGC aproxima-se perto das 10:00.',
      situationEn: 'Before dawn a platoon of AB2 leaves Mejo and sets an ambush in the Guileje corridor near the Tenhege river; the PAIGC group approaches around 10:00.',
      progress: {
        falha: 'O grupo do PAIGC detetou a emboscada cedo e abriu fogo primeiro; o pelotão foi cercado e retirou-se com o capitão morto e vários feridos, sem abater mais do que um guerrilheiro.',
        parcial: 'A emboscada foi montada tarde e mal coberta; dois guerrilheiros foram abatidos, mas o PAIGC reagiu e obrigou o pelotão a retirar-se com o capitão gravemente ferido.',
        historico: 'O pelotão da AB2 emboscou o grupo do PAIGC no corredor do Guileje; três guerrilheiros foram abatidos, mas o PAIGC reagiu com metralhadoras pesadas e o capitão Luís Tinoco de Faria morreu perto do meio-dia. Sem crédito político.',
        sucesso: 'Com informação reforçada, a emboscada apanhou o grupo do PAIGC em profundidade: a coluna foi desfeita, houve armas apreendidas e o capitão Tinoco de Faria sobreviveu. Resultado discreto, sem manchetes.',
        excepcional: 'História alternativa: a AB2 desarticulou a coluna do PAIGC no Guileje sem perder o comandante, apreendeu armas e documentação e manteve o corredor patrulhado. Nenhum crédito público: a operação continua discreta.',
      },
    },
    {
      id: 'grifo_consequencias',
      title: 'O que ficou do Guileje',
      turnOffset: 1,
      points: ['bissau', 'mejo', 'guileje', 'tenhege'],
      routes: ['r_grifo_tenhege_mejo'],
      sceneId: 'grifo_consequencias',
      situationPt: 'O pelotão regressa a Mejo com o corpo do capitão e os feridos; em Bissau o comando faz o balanço sem comunicado público e sem crédito político.',
      situationEn: 'The platoon returns to Mejo with the captain’s body and the wounded; in Bissau the command takes stock with no public statement and no political credit.',
      progress: {
        falha: 'A retirada sob fogo deixou o corredor do Guileje exposto: o PAIGC reaparece nas picadas e a pressão sobre Mejo aumenta nas semanas seguintes.',
        parcial: 'O pelotão volta a Mejo com baixas; a emboscada não altera o equilíbrio no corredor e o PAIGC continua a infiltrar-se pelo Rio Tenhege.',
        historico: 'O capitão Tinoco de Faria morreu perto do meio-dia; três guerrilheiros abatidos, nenhum ganho de terreno e nenhum crédito político. Em Outubro nasce o BCP 12 e a guerra na Guiné continua com patrulhas e emboscadas.',
        sucesso: 'A coluna abatida na emboscada tarda a refazer-se; o comando da Guiné mantém a discrição e aproveita o golpe para reforçar a vigilância do corredor.',
        excepcional: 'O corredor do Guileje fica mais seguro e as infiltrações do PAIGC pelo Rio Tenhege rareiam; a operação nunca é reivindicada em público, mas o comando da Guiné sabe o que custou.',
      },
      effectsByGrade: {
        falha: { guine: { controlo: -0.3, guerrilha: 0.2 } },
        sucesso: { guine: { controlo: 0.2, guerrilha: -0.2 } },
        excepcional: { guine: { controlo: 0.3, guerrilha: -0.3 } },
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Grifo falhado: emboscada desfeita',
      outcome:
        'O grupo do PAIGC detetou a emboscada antes de entrar na zona de fogo e respondeu com metralhadoras pesadas. O pelotão retirou-se com o capitão morto e vários feridos, sem qualquer ganho de terreno. Sem comunicado e sem crédito, a operação é apenas mais uma conta dura no corredor do Guileje.',
      effects: {
        guine: { controlo: -0.4, guerrilha: 0.2 },
        meters: { exercito: -0.4 },
        flags: { grifoFeito: true, grifoFalhou: true },
      },
    },
    parcial: {
      grade: 'parcial',
      title: 'Grifo: emboscada inconclusiva',
      outcome:
        'A emboscada foi montada tarde e o PAIGC não entrou inteiro na zona de fogo. Dois guerrilheiros foram abatidos, mas o grupo reagiu e o pelotão retirou-se com o capitão gravemente ferido. O corredor do Guileje fica como estava e nada é publicado.',
      effects: {
        guine: { controlo: 0.2, guerrilha: -0.3 },
        flags: { grifoFeito: true },
      },
    },
    historico: {
      grade: 'historico',
      title: 'Grifo: 28 de abril de 1966',
      outcome:
        'A 28 de Abril de 1966, um pelotão da companhia AB2 emboscou no corredor do Guileje um grupo do PAIGC que se infiltrava da Guiné-Conacri. Os guerrilheiros detetaram a emboscada e reagiram com metralhadoras pesadas; três foram abatidos. O capitão Luís Tinoco de Faria, ferido ao mudar de posição, morreu perto do meio-dia, e o pelotão retirou-se sob fogo até Mejo. A operação não teve efeito estratégico nem crédito político, e o BCP 12 só seria criado em Outubro.',
      effects: {
        guine: { controlo: 0.6, guerrilha: -0.9 },
        flags: { grifoFeito: true },
      },
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Grifo: coluna desfeita no Guileje',
      outcome:
        'Com informação reforçada, a emboscada da AB2 apanhou o grupo do PAIGC em profundidade. A coluna foi desfeita, houve armas e documentação apreendidas e o capitão Tinoco de Faria sobreviveu. A operação é discreta, mas o comando da Guiné colhe o crédito interno de um golpe limpo no corredor do Guileje.',
      effects: {
        guine: { controlo: 1.0, guerrilha: -1.4 },
        meters: { exercito: 0.4, opiniao: 0.3 },
        flags: { grifoFeito: true },
      },
      press: '«PÁRA-QUEDISTAS DESMANTELAM COLUNA DO PAIGC NO SUL» — A Hora Nova',
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Grifo: o corredor limpo',
      outcome:
        'História alternativa: a AB2 desarticulou a coluna do PAIGC no corredor do Guileje, apreendeu armas e documentação e manteve o comandante vivo. As infiltrações pelo Rio Tenhege rareiam e o corredor fica mais seguro. Sem manchetes internacionais, mas com crédito junto do Exército e da imprensa de Lisboa.',
      effects: {
        guine: { controlo: 1.6, guerrilha: -2.0 },
        meters: { exercito: 0.6, opiniao: 0.5 },
        flags: { grifoFeito: true, grifoExcepcional: true },
      },
      press: '«CORREDOR DO GUILEJE: PAIGC PERDE COLUNA E ARMAS» — A Hora Nova',
    },
  },
  scenes: {
    grifo_emboscada: {
      id: 'grifo_emboscada',
      opId: 'op_grifo',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Guiné · Corredor do Guileje',
      dateLabel: '28 de abril de 1966',
      title: 'Grifo — a emboscada do Guileje',
      mapId: 'guine',
      callouts: [
        {
          pointId: 'emboscada',
          kind: 'data',
          textPt: '28 de Abril de 1966: a emboscada é detetada; sob fogo de metralhadoras, o capitão Tinoco de Faria morre perto do meio-dia.',
          textEn: '28 April 1966: the ambush is spotted; under heavy machine-gun fire, Captain Tinoco de Faria dies around midday.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.9',
        },
        {
          routeId: 'r_grifo_emboscada_tenhege',
          kind: 'terreno',
          textPt: 'Retirada sob fogo até Mejo, emboscada no Tenhege; a AB2 não era o BCP 12, criado em Outubro de 1966.',
          textEn: 'Fighting retreat to Mejo, ambushed again at the Tenhege; AB2 was not BCP 12, created in October 1966.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.9',
        },
      ],
      highlightPoints: ['mejo', 'guileje', 'emboscada', 'tenhege'],
      highlightRoutes: ['r_grifo_mejo_emboscada', 'r_grifo_emboscada_tenhege'],
      blocks: [
        {
          kind: 'narrator',
          text: '28 de Abril de 1966, madrugada. Pelas 00:30, um pelotão da companhia de pára-quedistas AB2, da Esquadra de Defesa Mista, sai da base de Mejo e instala uma emboscada no corredor do Guileje, junto ao Rio Tenhege, no sul da Guiné. A companhia é comandada pelo capitão pára-quedista Luís Tinoco de Faria. O objectivo é emboscar um grupo do PAIGC que se infiltra a partir da Guiné-Conacri. O BCP 12 ainda não existe: só será criado em Outubro de 1966.',
        },
        {
          kind: 'speech',
          speaker: 'Cabo Freitas',
          role: 'Pelotão da AB2 · personagem ficcional',
          text: 'Ninguém dispara antes de os ter a jeito. O capitão quer o grupo inteiro dentro da zona de fogo — e depois recuar em ordem, sem deixar ninguém para trás.',
        },
        {
          kind: 'narrator',
          text: 'Perto das 10:00, um grupo do PAIGC aproxima-se, deteta a emboscada e abre fogo de reconhecimento. Os pára-quedistas respondem e abatem três guerrilheiros. A reacção é rápida e bem dirigida: metralhadoras pesadas varrem o mato em tiro rasante. O capitão Tinoco de Faria é atingido quando muda de posição e fica gravemente ferido. O pelotão combate em retirada, a transportar os feridos, e é emboscado outra vez junto ao Rio Tenhege. O capitão morre perto do meio-dia.',
        },
        {
          kind: 'report',
          text: 'Parte de ocorrência (síntese): um oficial português morto; três guerrilheiros abatidos; retirada sob fogo para Mejo; missão sem efeito estratégico; sem comunicado público.',
        },
        {
          kind: 'narrator',
          text: 'Grifo não é apresentada em Lisboa nem celebrada nos quartéis: a emboscada não correu como planeado e custou a vida a um capitão. A companhia AB2 regressa a Mejo com os feridos e os mortos; do lado do PAIGC ficam três guerrilheiros abatidos. Os veteranos guardam a lição: disciplina de fogo, reconhecimento rápido e capacidade de contra-atacar.',
        },
      ],
    },
    grifo_consequencias: {
      id: 'grifo_consequencias',
      opId: 'op_grifo',
      phaseIndex: 1,
      kind: 'fase',
      eyebrow: 'Guiné · Mejo, Guileje e Bissau',
      dateLabel: 'abril — dezembro de 1966',
      title: 'Grifo — o que ficou do Guileje',
      mapId: 'guine',
      callouts: [
        {
          pointId: 'mejo',
          kind: 'baixas',
          textPt: 'Um oficial português morto e três guerrilheiros abatidos; nenhum terreno ganho e nenhum crédito político.',
          textEn: 'One Portuguese officer and three guerrillas killed; no ground gained and no political credit.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.9',
        },
        {
          pointId: 'bissau',
          kind: 'data',
          textPt: 'A 20 de Outubro de 1966 é criado o Batalhão de Caçadores Pára-quedistas n.º 12, que chega à Guiné em Dezembro.',
          textEn: 'On 20 October 1966 the 12th Paratroop Light Infantry Battalion is created and reaches Guinea in December.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §4.9',
        },
      ],
      highlightPoints: ['bissau', 'mejo', 'guileje', 'tenhege'],
      highlightRoutes: ['r_grifo_tenhege_mejo'],
      blocks: [
        {
          kind: 'narrator',
          text: 'Abril de 1966. O pelotão regressa a Mejo com o corpo do capitão Tinoco de Faria e os feridos da emboscada. Em Bissau, o comando da Guiné faz o balanço: três guerrilheiros abatidos, um oficial morto, nenhum ganho de terreno e nenhum crédito político. A operação fica nos arquivos, sem comunicado público.',
        },
        {
          kind: 'speech',
          speaker: 'Alferes Cordeiro',
          role: 'Companhia AB2 · personagem ficcional',
          text: 'O capitão morreu porque a emboscada não tinha profundidade: quando o PAIGC percebeu que estávamos ali, veio-nos buscar com metralhadoras pesadas. Da próxima vez, ou temos mais homens e helicópteros para evacuar, ou não montamos emboscada a três horas da base.',
        },
        {
          kind: 'narrator',
          text: 'A 20 de Outubro de 1966, já depois de Grifo, é criado o Batalhão de Caçadores Pára-quedistas n.º 12, que chega à Guiné em Dezembro. A guerra no sul continua com patrulhas, quadrícula e emboscadas; o PAIGC mantém a pressão sobre Guileje, Cacine e a fronteira.',
        },
        {
          kind: 'narrator',
          text: 'Grifo entra na memória da companhia como uma das operações mais duras do corredor: o PAIGC não fugiu ao primeiro tiro e obrigou os pára-quedistas a combater em retirada. Sem crédito político, sem manchete, sem terreno ganho — só a lição.',
        },
      ],
    },
  },
};
