import type { OperationProfile } from '../../../sim/theatre';

/**
 * Operação Mar Verde (Conacri, noite de 21–22 de novembro de 1970) — secret-operations pilot.
 * Historical baseline: 26 Portuguese prisoners freed (incl. Sgt-pilot António Lobato, held since 1963),
 * Sékou Touré survived, Amílcar Cabral was absent, MiGs not operational, radio not silenced, no rising;
 * ~3 Portuguese dead / 9 wounded; Lisbon denied involvement; UNSC Res. 289/290 and OAU condemned Portugal;
 * Guinea's regime used the raid to launch a purge. All soldiers/exiles' voices are fictional.
 */
export const MAR_VERDE_PROFILE: OperationProfile = {
  opId: 'op_mar_verde',
  name: 'Operação Mar Verde',
  theatre: 'guine',
  secrecy: 'secreta',
  mapId: 'conakry',
  fundingAllowed: ['reservados', 'estrangeiro'],
  commanders: [
    {
      id: 'calvao',
      name: 'Alpoim Calvão',
      role: 'Comando operacional · Fuzileiros',
      branch: 'fuzileiros',
      fit: 0.9,
      note: 'Comandante histórico da operação; conhece os exilados da FNLG e o plano de assalto.',
    },
    {
      id: 'comando_fuzileiros',
      name: 'Comando dos Fuzileiros',
      role: 'Comando colectivo · DFE 21',
      branch: 'fuzileiros',
      fit: 0.63,
      note: 'Sem o comandante histórico, a coordenação com os exilados guineenses perde-se.',
    },
  ],
  historicalPlan: { funding: 'reservados', commander: 'calvao', intel: 'normal', cover: 'negacao' },
  baselineTurn: 25,
  reference: { controlo: 82, guerrilha: 20, apoio: 55, internacional: 36, fit: 1.09 },
  coverStory:
    'Comunicado oficial de Lisboa: o Governo português nega qualquer envolvimento nos acontecimentos de Conacri; a acção é atribuída a oposicionistas guineenses da FNLG.',
  exposure: {
    baseRisk: 70,
    coverOptions: [
      {
        id: 'negacao',
        label: 'Negação oficial: Portugal não esteve em Conacri',
        note: 'A cobertura histórica: desmentido de Lisboa e atribuição da acção à oposição guineense.',
        riskDelta: -5,
        scoreDelta: 0,
      },
      {
        id: 'comercial',
        label: 'Cobertura empresarial: negociantes e carga em Conacri',
        note: 'Uma história de negócios e carga ajuda a justificar os navios, mas desfaz-se à primeira investigação.',
        riskDelta: 12,
        scoreDelta: -2,
      },
    ],
    effects: { meters: { internacional: -1.2 }, flags: { marVerdeExposto: true } },
  },
  phases: [
    {
      id: 'marverde_assalto',
      title: 'Aproximação e assalto a Conacri',
      turnOffset: 0,
      points: ['soga', 'desembarque', 'porto', 'paigc', 'radio', 'aeroporto'],
      routes: ['r_soga_desembarque', 'r_desembarque_porto', 'r_desembarque_paigc', 'r_paigc_radio', 'r_radio_aeroporto'],
      sceneId: 'marverde_assalto',
      situationPt: 'Da Ilha de Soga, lanchas e barcos de desembarque preparam a aproximação a Conacri; às 01:30, os objectivos são a sede do PAIGC, o porto, a rádio e o aeroporto.',
      situationEn: 'From Soga Island, landing craft and boats prepare to approach Conakry; at 01:30 the objectives are PAIGC headquarters, the port, the radio station and the airport.',
      progress: {
        falha: 'A força foi repelida na praia e em Conacri; os prisioneiros não foram libertados e houve perdas graves.',
        parcial: 'Vinte e seis prisioneiros foram libertados, mas com perdas pesadas e instalações do PAIGC intactas; Touré sobreviveu e Cabral estava fora do País.',
        historico: '26 prisioneiros libertados (incl. Lobato); Touré sobreviveu; Cabral estava ausente; MiGs inoperantes; rádio não calada; retirada às 04:30 com 3 mortos e 9 feridos portugueses.',
        sucesso: '26 prisioneiros libertados e a sede do PAIGC e lanchas destruídas; Touré sobreviveu e Cabral estava ausente; a operação foi exposta e condenada.',
        excepcional: 'História alternativa: Touré é deposto e uma junta guineense pede negociações; o PAIGC perde Conacri como base segura.',
      },
      progressHidden: {
        falha: 'A força é repelida na praia e em Conacri; os prisioneiros não são libertados. O resultado interno regista a falha e a cobertura reservada evita, por agora, a comunicação pública.',
        parcial: 'Vinte e seis prisioneiros foram libertados, mas com perdas pesadas e instalações do PAIGC intactas; Touré sobreviveu, Cabral estava fora do País e a cobertura aguentou-se sem crédito público.',
        historico: '26 prisioneiros libertados (incl. Lobato); Touré sobreviveu; Cabral estava ausente; MiGs inoperantes; rádio não calada; retirada às 04:30 com 3 mortos e 9 feridos portugueses; a cobertura aguentou-se sem crédito público.',
        sucesso: '26 prisioneiros libertados e a sede do PAIGC e lanchas destruídas; Touré sobreviveu e Cabral estava ausente; a cobertura aguentou-se e não há crédito público.',
        excepcional: 'História alternativa: Touré é deposto e uma junta guineense pede negociações; o PAIGC perde Conacri como base segura; a cobertura aguentou-se e não há crédito público.',
      },
    },
    {
      id: 'marverde_eco',
      title: 'O que se soube em Conacri e em Nova Iorque',
      hiddenTitle: 'A cobertura reservada',
      turnOffset: 1,
      points: ['paigc', 'radio', 'desembarque'],
      routes: ['r_desembarque_paigc'],
      sceneId: 'marverde_eco',
      situationPt: 'Em Conacri e em Lisboa, a fase reservada reúne os factos da noite e as versões oficiais; os canais de informação serão apresentados na verificação da cobertura.',
      situationEn: 'In Conakry and Lisbon, the reserved phase gathers the facts of the night and the official versions; information channels will be presented during verification of the cover.',
      progress: {
        falha: 'A falha expôs tudo: o Conselho de Segurança condena Portugal e a OUA segue em Lagos.',
        parcial: 'A notícia da operação espalha-se; Lisboa nega, mas a missão especial da ONU recolhe testemunhos em Conacri.',
        historico: 'A 8 de Dezembro, a Resolução 290 do Conselho de Segurança condena Portugal (11–0–4); a OUA condena em Lagos a 11; Lisboa mantém a negação e não reclama crédito público; a Guiné lança uma grande purga.',
        sucesso: 'A operação é exposta: Resolução 290, OUA e imprensa internacional condenam Portugal; Lisboa nega e não obtém qualquer crédito público.',
        excepcional: 'História alternativa: com Conacri em convulsão, a ONU e a OUA dividem-se; a URSS e Cuba exigem uma resposta e o risco de guerra regional sobe.',
      },
      progressHidden: {
        falha: 'A falha fica registada na cadeia reservada; não há comunicado público nem resolução externa neste caminho.',
        parcial: 'A cobertura aguentou-se: Lisboa mantém a negação, não há crédito público nem resolução em Nova Iorque; em Conacri, a Guiné lança uma purga e acusa Portugal sem provas.',
        historico: 'A cobertura aguentou-se: Lisboa mantém a negação, não há crédito público nem resolução em Nova Iorque; em Conacri, a Guiné lança uma grande purga.',
        sucesso: 'A cobertura aguentou-se: Lisboa mantém a negação, não há resolução em Nova Iorque nem crédito público.',
        excepcional: 'História alternativa: a cobertura aguentou-se e não há crédito público; com Conacri em convulsão, a URSS e Cuba exigem uma resposta e o risco de guerra regional sobe.',
      },
    },
  ],
  outcomes: {
    falha: {
      grade: 'falha',
      title: 'Falhanço em Conacri',
      outcome:
        'A força é repelida na praia e nas ruas de Conacri. Os 26 prisioneiros não são libertados; oficiais e fuzileiros ficam em mãos guineenses. A operação é imediatamente exposta e Lisboa fica sem cobertura.',
      outcomeHidden:
        'A força é repelida na praia e nas ruas de Conacri. Os 26 prisioneiros não são libertados; oficiais e fuzileiros ficam em mãos guineenses. O resultado interno regista a falha e a cobertura reservada evita, por agora, a comunicação pública.',
      effects: {
        guine: { controlo: -0.5, guerrilha: 0.2 },
        meters: { internacional: -1.3, exercito: -1.0 },
        flags: { marVerdeFeito: true, marVerdeFalhou: true },
      },
    },
    parcial: {
      grade: 'parcial',
      title: 'Metade do objectivo',
      outcome:
        'Os 26 prisioneiros são libertados, mas a força sofre perdas pesadas e as instalações do PAIGC ficam intactas. Touré sobrevive e Cabral está fora do País; a operação é exposta e condenada.',
      outcomeHidden:
        'Os 26 prisioneiros são libertados, mas a força sofre perdas pesadas e as instalações do PAIGC ficam intactas. Touré sobrevive e Cabral está fora do País; a cobertura aguentou-se e não há crédito público.',
      effects: {
        guine: { controlo: 0.4, guerrilha: -0.1 },
        flags: { marVerdeFeito: true },
      },
    },
    historico: {
      grade: 'historico',
      title: 'Conacri, 22 de novembro de 1970',
      outcome:
        'Vinte e seis prisioneiros portugueses são libertados, incluindo o sargento-piloto António Lobato. Sékou Touré sobrevive, Amílcar Cabral está ausente, os MiG não levantam, a rádio não é calada e não há levantamento popular. A força retira-se às 04:30 com 3 mortos e 9 feridos.',
      outcomeHidden:
        'Vinte e seis prisioneiros portugueses são libertados, incluindo o sargento-piloto António Lobato. Sékou Touré sobrevive, Amílcar Cabral está ausente, os MiG não levantam, a rádio não é calada e não há levantamento popular. A força retira-se às 04:30 com 3 mortos e 9 feridos; a cobertura aguentou-se e não há crédito público.',
      effects: {
        guine: { controlo: 0.8, guerrilha: -0.3 },
        flags: { marVerdeFeito: true },
      },
    },
    sucesso: {
      grade: 'sucesso',
      title: 'Conacri: golpe falhado, dano maior',
      outcome:
        'Os 26 prisioneiros são libertados e a sede do PAIGC e lanchas são destruídas. Touré sobrevive e Cabral está ausente, mas a rede do PAIGC em Conacri sai abalada. A operação é exposta e condenada.',
      outcomeHidden:
        'Os 26 prisioneiros são libertados e a sede do PAIGC e lanchas são destruídas. Touré sobrevive e Cabral está ausente, mas a rede do PAIGC em Conacri sai abalada; a cobertura aguentou-se e não há crédito público.',
      effects: {
        guine: { controlo: 1.6, guerrilha: -0.9 },
        flags: { marVerdeFeito: true, marVerdeSucesso: true },
      },
    },
    excepcional: {
      grade: 'excepcional',
      title: 'Conacri muda de regime',
      outcome:
        'História alternativa: com a informação reforçada e o apoio estrangeiro, o assalto derruba Sékou Touré e uma junta guineense pede negociações. O PAIGC perde Conacri como base segura; a URSS e Cuba falam de guerra regional e a ONU entra em crise.',
      outcomeHidden:
        'História alternativa: com a informação reforçada e o apoio estrangeiro, o assalto derruba Sékou Touré e uma junta guineense pede negociações. O PAIGC perde Conacri como base segura; a cobertura aguentou-se e não há crédito público; a URSS e Cuba falam de guerra regional.',
      effects: {
        guine: { controlo: 3.0, guerrilha: -2.4 },
        meters: { internacional: -1.3, exercito: 0.5 },
        flags: { marVerdeFeito: true, marVerdeExcepcional: true },
      },
    },
  },
  scenes: {
    marverde_assalto: {
      id: 'marverde_assalto',
      opId: 'op_mar_verde',
      phaseIndex: 0,
      kind: 'lancamento',
      eyebrow: 'Guiné-Conacri · Noite de 21–22 de novembro de 1970',
      dateLabel: 'Conacri, 01:30',
      title: 'Mar Verde — a noite de Conacri',
      mapId: 'conakry',
      calloutsByGrade: { historico: [
        {
          pointId: 'soga',
          kind: 'efectivo',
          textPt: 'Cerca de 400 homens partem da Ilha de Soga para libertar 26 prisioneiros em Conacri: DFE 21, comandos e exilados da FNLG.',
          textEn: 'About 400 men sail from Soga Island to free 26 prisoners in Conakry: DFE 21, commandos and FNLG exiles.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.2',
        },
        {
          pointId: 'paigc',
          kind: 'data',
          textPt: 'Noite de 21–22 de Novembro de 1970: a sede do PAIGC e casas vizinhas são atacadas e lanchas são destruídas no porto.',
          textEn: 'Night of 21–22 November 1970: PAIGC headquarters and neighbouring houses are attacked and boats destroyed in the port.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.4',
        },
      ] },
      callouts: [
        { pointId: 'soga', kind: 'efectivo', textPt: 'Cerca de 400 homens partem da Ilha de Soga para libertar 26 prisioneiros em Conacri: DFE 21, comandos e exilados da FNLG.', textEn: 'About 400 men sail from Soga Island to free 26 prisoners in Conakry: DFE 21, commandos and FNLG exiles.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.2' },
        { pointId: 'paigc', kind: 'data', textPt: 'Objectivos da noite: sede do PAIGC, porto, rádio e aeroporto; balanço fica reservado ao fecho da fase.', textEn: 'Objectives for the night: PAIGC headquarters, port, radio and airport; the outcome is reserved for the close of the phase.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.4' }
      ],
      highlightPoints: ['soga', 'desembarque', 'porto', 'paigc', 'radio', 'aeroporto'],
      highlightRoutes: ['r_soga_desembarque', 'r_desembarque_porto', 'r_desembarque_paigc', 'r_paigc_radio', 'r_radio_aeroporto'],
      coverStory:
        'Comunicado oficial: Portugal nega qualquer envolvimento; a acção é atribuída a oposicionistas guineenses.',
      // Grade-neutral setup default; grade-specific blocks below carry the outcome.
      blocks: [
        {
          kind: 'narrator',
          text: 'Noite de 21 para 22 de novembro de 1970. Da Ilha de Soga, nas Bijagós, partem quatro lanchas e dois barcos de desembarque com cerca de quatrocentos homens: fuzileiros africanos do DFE 21, uma companhia de comandos africanos e cento e cinquenta a duzentos exilados guineenses da FNLG. As armas foram compradas no mercado negro; o objectivo é derrubar Sékou Touré, destruir a sede do PAIGC em Conacri e libertar 26 prisioneiros portugueses, entre eles o sargento-piloto António Lobato, preso desde 1963.',
        },
        {
          kind: 'speech',
          speaker: 'Alpoim Calvão',
          role: 'Comando operacional · Fuzileiros · diálogo ficcional',
          portrait: 'calvao',
          text: 'Não vamos fazer uma guerra: vamos entrar, cortar a cabeça e sair antes de o dia nascer. A rádio tem de calar-se, o aeroporto tem de cair e os prisioneiros têm de sair daquela casa. Se Touré não estiver onde pensamos, saímos com os nossos e com os presos. Nada de heroísmos.',
        },
        { kind: 'narrator', text: 'A força prepara a aproximação à costa e os objectivos em Conacri. Balanço do assalto, da retirada e da cobertura será apresentado na verificação.' }
      ],
      blocksByGrade: {
        falha: [
          {
            kind: 'narrator',
            text: 'Noite de 21 para 22 de novembro de 1970. Da Ilha de Soga, nas Bijagós, partem quatro lanchas e dois barcos de desembarque com cerca de quatrocentos homens: fuzileiros africanos do DFE 21, uma companhia de comandos africanos e cento e cinquenta a duzentos exilados guineenses da FNLG. As armas foram compradas no mercado negro; o objectivo é derrubar Sékou Touré, destruir a sede do PAIGC em Conacri e libertar 26 prisioneiros portugueses, entre eles o sargento-piloto António Lobato, preso desde 1963.',
          },
          {
            kind: 'speech',
            speaker: 'Alpoim Calvão',
            role: 'Comando operacional · Fuzileiros · diálogo ficcional',
            portrait: 'calvao',
            text: 'Não vamos fazer uma guerra: vamos entrar, cortar a cabeça e sair antes de o dia nascer. A rádio tem de calar-se, o aeroporto tem de cair e os prisioneiros têm de sair daquela casa. Se Touré não estiver onde pensamos, saímos com os nossos e com os presos. Nada de heroísmos.',
          },
          {
            kind: 'narrator',
            text: 'À 01:30, os fuzileiros desembarcam, mas a resistência guineense surpreende-os na praia e nas ruas de Conacri. A central eléctrica é atingida, mas o assalto à sede do PAIGC e à casa onde estariam os prisioneiros falha; as lanchas ficam sob fogo e os MiG não levantam.',
          },
          {
            kind: 'speech',
            speaker: 'Comando da FNLG',
            role: 'Exilados guineenses · personagem ficcional',
            text: 'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Os fuzileiros estão cercados no porto e não conseguimos chegar à casa dos prisioneiros.',
          },
          {
            kind: 'narrator',
            text: 'Às 04:30, a força retira-se sem os prisioneiros. Oficiais e fuzileiros ficam em mãos guineenses; Sékou Touré sobrevive e o Governo, em Lisboa, nega qualquer envolvimento, mas a cobertura oficial desfaz-se de imediato.',
          },
        ],
        parcial: [
          {
            kind: 'narrator',
            text: 'Noite de 21 para 22 de novembro de 1970. Da Ilha de Soga, nas Bijagós, partem quatro lanchas e dois barcos de desembarque com cerca de quatrocentos homens: fuzileiros africanos do DFE 21, uma companhia de comandos africanos e cento e cinquenta a duzentos exilados guineenses da FNLG. As armas foram compradas no mercado negro; o objectivo é derrubar Sékou Touré, destruir a sede do PAIGC em Conacri e libertar 26 prisioneiros portugueses, entre eles o sargento-piloto António Lobato, preso desde 1963.',
          },
          {
            kind: 'speech',
            speaker: 'Alpoim Calvão',
            role: 'Comando operacional · Fuzileiros · diálogo ficcional',
            portrait: 'calvao',
            text: 'Não vamos fazer uma guerra: vamos entrar, cortar a cabeça e sair antes de o dia nascer. A rádio tem de calar-se, o aeroporto tem de cair e os prisioneiros têm de sair daquela casa. Se Touré não estiver onde pensamos, saímos com os nossos e com os presos. Nada de heroísmos.',
          },
          {
            kind: 'narrator',
            text: 'À 01:30, os fuzileiros desembarcam e entram na cidade. A central eléctrica é atingida; a sede do PAIGC e casas vizinhas são atacadas, mas as instalações do PAIGC ficam intactas. Os 26 prisioneiros são libertados com perdas pesadas; Sékou Touré sobrevive e Amílcar Cabral está fora do País.',
          },
          {
            kind: 'speech',
            speaker: 'Comando da FNLG',
            role: 'Exilados guineenses · personagem ficcional',
            text: 'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Se ficarmos mais uma hora, os soldados de Touré cercam-nos aqui dentro e não sai nenhum.',
          },
          {
            kind: 'narrator',
            text: 'Às 04:30, a força retira-se com vinte e seis prisioneiros libertados e perdas pesadas. Em Lisboa, o Governo nega qualquer envolvimento e não reclama crédito público.',
          },
        ],
        historico: [
          {
            kind: 'narrator',
            text: 'Noite de 21 para 22 de novembro de 1970. Da Ilha de Soga, nas Bijagós, partem quatro lanchas e dois barcos de desembarque com cerca de quatrocentos homens: fuzileiros africanos do DFE 21, uma companhia de comandos africanos e cento e cinquenta a duzentos exilados guineenses da FNLG. As armas foram compradas no mercado negro; o objectivo é derrubar Sékou Touré, destruir a sede do PAIGC em Conacri e libertar 26 prisioneiros portugueses, entre eles o sargento-piloto António Lobato, preso desde 1963.',
          },
          {
            kind: 'speech',
            speaker: 'Alpoim Calvão',
            role: 'Comando operacional · Fuzileiros · diálogo ficcional',
            portrait: 'calvao',
            text: 'Não vamos fazer uma guerra: vamos entrar, cortar a cabeça e sair antes de o dia nascer. A rádio tem de calar-se, o aeroporto tem de cair e os prisioneiros têm de sair daquela casa. Se Touré não estiver onde pensamos, saímos com os nossos e com os presos. Nada de heroísmos.',
          },
          {
            kind: 'narrator',
            text: 'À 01:30, os fuzileiros desembarcam e entram na cidade. A central eléctrica é atingida, a sede do PAIGC e casas vizinhas são atacadas, lanchas do PAIGC são destruídas no porto. Mas Sékou Touré não está onde os atacantes o procuram; Amílcar Cabral está fora do País; os MiG não levantam; a rádio não é calada; e o levantamento popular com que os exilados contavam não acontece.',
          },
          {
            kind: 'speech',
            speaker: 'Comando da FNLG',
            role: 'Exilados guineenses · personagem ficcional',
            text: 'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Se ficarmos mais uma hora, os soldados de Touré cercam-nos aqui dentro e não sai nenhum.',
          },
          {
            kind: 'narrator',
            text: 'Às 04:30, a força retira-se com vinte e seis prisioneiros libertados. Segundo os relatórios portugueses, três mortos e nove feridos; as estimativas de mortos guineenses variam entre cerca de cinquenta e várias centenas. Em Lisboa, o Governo nega qualquer envolvimento e não reclama crédito público.',
          },
        ],
        sucesso: [
          {
            kind: 'narrator',
            text: 'Noite de 21 para 22 de novembro de 1970. Da Ilha de Soga, nas Bijagós, partem quatro lanchas e dois barcos de desembarque com cerca de quatrocentos homens: fuzileiros africanos do DFE 21, uma companhia de comandos africanos e cento e cinquenta a duzentos exilados guineenses da FNLG. As armas foram compradas no mercado negro; o objectivo é derrubar Sékou Touré, destruir a sede do PAIGC em Conacri e libertar 26 prisioneiros portugueses, entre eles o sargento-piloto António Lobato, preso desde 1963.',
          },
          {
            kind: 'speech',
            speaker: 'Alpoim Calvão',
            role: 'Comando operacional · Fuzileiros · diálogo ficcional',
            portrait: 'calvao',
            text: 'Não vamos fazer uma guerra: vamos entrar, cortar a cabeça e sair antes de o dia nascer. A rádio tem de calar-se, o aeroporto tem de cair e os prisioneiros têm de sair daquela casa. Se Touré não estiver onde pensamos, saímos com os nossos e com os presos. Nada de heroísmos.',
          },
          {
            kind: 'narrator',
            text: 'À 01:30, os fuzileiros desembarcam e entram na cidade. A central eléctrica é atingida, a sede do PAIGC e casas vizinhas são atacadas, lanchas do PAIGC são destruídas no porto. Sékou Touré sobrevive e Amílcar Cabral está fora do País; a rede do PAIGC em Conacri sai abalada, mas o levantamento popular com que os exilados contavam não acontece.',
          },
          {
            kind: 'speech',
            speaker: 'Comando da FNLG',
            role: 'Exilados guineenses · personagem ficcional',
            text: 'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Se ficarmos mais uma hora, os soldados de Touré cercam-nos aqui dentro e não sai nenhum.',
          },
          {
            kind: 'narrator',
            text: 'Às 04:30, a força retira-se com vinte e seis prisioneiros libertados. Segundo os relatórios portugueses, três mortos e nove feridos; as estimativas de mortos guineenses variam entre cerca de cinquenta e várias centenas. Em Lisboa, o Governo nega qualquer envolvimento e não reclama crédito público.',
          },
        ],
        excepcional: [
          {
            kind: 'narrator',
            text: 'Noite de 21 para 22 de novembro de 1970. Da Ilha de Soga, nas Bijagós, partem quatro lanchas e dois barcos de desembarque com cerca de quatrocentos homens: fuzileiros africanos do DFE 21, uma companhia de comandos africanos e cento e cinquenta a duzentos exilados guineenses da FNLG. As armas foram compradas no mercado negro; o objectivo é derrubar Sékou Touré, destruir a sede do PAIGC em Conacri e libertar 26 prisioneiros portugueses, entre eles o sargento-piloto António Lobato, preso desde 1963.',
          },
          {
            kind: 'speech',
            speaker: 'Alpoim Calvão',
            role: 'Comando operacional · Fuzileiros · diálogo ficcional',
            portrait: 'calvao',
            text: 'Não vamos fazer uma guerra: vamos entrar, cortar a cabeça e sair antes de o dia nascer. A rádio tem de calar-se, o aeroporto tem de cair e os prisioneiros têm de sair daquela casa. Se Touré não estiver onde pensamos, saímos com os nossos e com os presos. Nada de heroísmos.',
          },
          {
            kind: 'narrator',
            text: 'À 01:30, os fuzileiros desembarcam e entram na cidade. Com informação reforçada e apoio estrangeiro, o assalto chega aos últimos redutos de Sékou Touré: o Presidente guineense é derrubado e uma junta militar pede negociações. A sede do PAIGC é destruída; Amílcar Cabral está fora do País; as lanchas do PAIGC são afundadas no porto; o levantamento popular com que os exilados contavam não acontece.',
          },
          {
            kind: 'speech',
            speaker: 'Comando da FNLG',
            role: 'Exilados guineenses · personagem ficcional',
            text: 'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Se ficarmos mais uma hora, os quartéis dividem-se e cercam-nos aqui dentro.',
          },
          {
            kind: 'narrator',
            text: 'Às 04:30, a força retira-se com vinte e seis prisioneiros libertados. Em Lisboa, o Governo nega qualquer envolvimento e não reclama crédito público; em Conacri, a junta pede negociações para ganhar tempo.',
          },
        ],
      },
    },
    marverde_eco: {
      id: 'marverde_eco',
      opId: 'op_mar_verde',
      phaseIndex: 1,
      kind: 'exposicao',
      eyebrow: 'Nova Iorque · Lisboa · Conacri',
      dateLabel: 'Dezembro de 1970 — 1971',
      title: 'Mar Verde — o que se soube',
      hiddenTitle: 'Mar Verde — a cobertura reservada',
      mapId: 'conakry',
      calloutsByGrade: { historico: [
        {
          pointId: 'radio',
          kind: 'fonte',
          textPt: 'Resolução 290 do Conselho de Segurança (8 de Dezembro de 1970, 11–0–4) e condenação da OUA em Lagos a 11 de Dezembro.',
          textEn: 'UN Security Council Resolution 290 (8 December 1970, 11–0–4) and OAU condemnation in Lagos on 11 December.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.8',
        },
        {
          pointId: 'desembarque',
          kind: 'fonte',
          textPt: 'Lisboa nega qualquer envolvimento e não reclama crédito público; em Conacri, o regime lança uma grande purga.',
          textEn: 'Lisbon denies any involvement and claims no public credit; in Conakry the regime launches a wide purge.',
          sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.7',
        },
      ] },
      callouts: [
        { pointId: 'radio', kind: 'fonte', textPt: 'Conacri e Lisboa: factos da operação e versões oficiais reservados à verificação da cobertura.', textEn: 'Conakry and Lisbon: operation facts and official versions reserved for verification of the cover.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.8' },
        { pointId: 'desembarque', kind: 'fonte', textPt: 'Canais de informação de Nova Iorque e Lagos associados à fase de Conacri.', textEn: 'Information channels in New York and Lagos associated with the Conakry phase.', sourceRef: 'research/history/2026-12-16-operations-dossier.md §5.7' }
      ],
      highlightPoints: ['paigc', 'radio', 'desembarque'],
      highlightRoutes: ['r_desembarque_paigc'],
      coverStory:
        'Comunicado oficial: Portugal nega qualquer envolvimento; a acção é atribuída a oposicionistas guineenses.',
      // Grade-neutral setup defaults; grade-specific exposed/hidden blocks below carry the actual outcome.
      blocks: [
        { kind: 'narrator', text: 'Em Conacri e em Lisboa, a fase reservada reúne os factos da noite e as versões oficiais. Balanço da cobertura e os canais de informação serão apresentados na verificação.' },
        { kind: 'document', text: 'NOTAS RESERVADAS (texto ilustrativo) — registos de Conacri e contactos diplomáticos; não há comunicado público assumido neste cenário inicial.' },
        { kind: 'narrator', text: 'Os registos de Conacri e os contactos diplomáticos são organizados para a verificação; a cobertura será avaliada separadamente do resultado da operação.' }
      ],
      hiddenBlocks: [
        {
          kind: 'narrator',
          text: 'Em Conacri, as acusações contra Lisboa não encontram eco internacional: em Nova Iorque e em Lagos, a negação do Governo português aguenta-se sem resolução nem campanha contra Portugal.',
        },
        {
          kind: 'speech',
          speaker: 'Delegado português',
          role: 'Representação portuguesa · personagem ficcional',
          text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português nega as acusações e exige provas.',
        },
        {
          kind: 'narrator',
          text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
        },
      ],
      blocksByGrade: {
        falha: [
          {
            kind: 'narrator',
            text: 'Em Conacri, a operação logo reconhecida como portuguesa expõe Lisboa: o regime de Sékou Touré acusa Portugal de agressão e exibe oficiais e fuzileiros capturados. A missão especial da ONU recolhe testemunhos; a 8 de dezembro, a Resolução 290 do Conselho de Segurança condena Portugal por 11 votos contra 0, com quatro abstenções — França, Espanha, Reino Unido e Estados Unidos. A 11 de dezembro, a OUA condena em Lagos.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial desfaz-se: não há crédito público para uma operação que fracassou e deixou homens em mãos guineenses; a condenação internacional é clara. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
        parcial: [
          {
            kind: 'narrator',
            text: 'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. A missão especial da ONU recolhe testemunhos; a 8 de dezembro, a Resolução 290 do Conselho de Segurança condena Portugal por 11 votos contra 0, com quatro abstenções — França, Espanha, Reino Unido e Estados Unidos. A 11 de dezembro, a OUA condena em Lagos.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Lá fora, a condenação é clara; em Conacri, a base do PAIGC fica abalada mas não destruída. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
        historico: [
          {
            kind: 'narrator',
            text: 'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. A missão especial da ONU recolhe testemunhos; a 8 de dezembro, a Resolução 290 do Conselho de Segurança condena Portugal por 11 votos contra 0, com quatro abstenções — França, Espanha, Reino Unido e Estados Unidos. A 11 de dezembro, a OUA condena em Lagos.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Lá fora, a condenação é clara; em Conacri, a base do PAIGC fica abalada mas não destruída. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
        sucesso: [
          {
            kind: 'narrator',
            text: 'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. A missão especial da ONU recolhe testemunhos; a 8 de dezembro, a Resolução 290 do Conselho de Segurança condena Portugal por 11 votos contra 0, com quatro abstenções — França, Espanha, Reino Unido e Estados Unidos. A 11 de dezembro, a OUA condena em Lagos.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Lá fora, a condenação é clara; em Conacri, a sede e as lanchas do PAIGC foram destruídas e a rede do partido sai abalada, mas não desaparece. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
        excepcional: [
          {
            kind: 'narrator',
            text: 'Em Conacri, a queda de Sékou Touré e a junta guineense que pede negociações mudam o tabuleiro: a URSS e Cuba exigem uma resposta e falam de guerra regional. Em Nova Iorque e em Lagos, a ONU e a OUA dividem-se e condenam a ingerência; em Lisboa, a operação é exposta e o Governo nega qualquer envolvimento sem conseguir apresentar a acção como um incidente interno guineense.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português nega as acusações da junta e recusa comentar a situação interna guineense.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, não há crédito público para a operação nem para os fuzileiros que lá estiveram; a queda de Sékou Touré e a crise aberta com a URSS e Cuba transformam Mar Verde num problema internacional. O PAIGC perde Conacri como base segura; o que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
      },
      hiddenBlocksByGrade: {
        parcial: [
          {
            kind: 'narrator',
            text: 'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. As acusações guineenses não encontram eco internacional: em Nova Iorque e em Lagos, a negação de Lisboa aguenta-se sem resolução nem campanha contra Portugal.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Em Conacri, a base do PAIGC fica abalada mas não destruída; em Nova Iorque, a delegação portuguesa mantém a negação e não há qualquer campanha contra Lisboa. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
        historico: [
          {
            kind: 'narrator',
            text: 'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. As acusações guineenses não encontram eco internacional: em Nova Iorque e em Lagos, a negação de Lisboa aguenta-se sem resolução nem campanha contra Portugal.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Em Conacri, a base do PAIGC fica abalada mas não destruída; em Nova Iorque, a delegação portuguesa mantém a negação e não há qualquer campanha contra Lisboa. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
        sucesso: [
          {
            kind: 'narrator',
            text: 'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. As acusações guineenses não encontram eco internacional: em Nova Iorque e em Lagos, a negação de Lisboa aguenta-se sem resolução nem campanha contra Portugal.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Em Conacri, a rede do PAIGC sai abalada; em Nova Iorque, a delegação portuguesa mantém a negação e não há qualquer campanha contra Lisboa. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
        excepcional: [
          {
            kind: 'narrator',
            text: 'Em Conacri, a queda de Sékou Touré e a junta guineense que pede negociações mudam o tabuleiro: a URSS e Cuba exigem uma resposta e falam de guerra regional. As acusações da junta não encontram eco internacional: em Nova Iorque e em Lagos, a negação de Lisboa aguenta-se sem resolução nem campanha contra Portugal.',
          },
          {
            kind: 'speech',
            speaker: 'Delegado português',
            role: 'Representação portuguesa · personagem ficcional',
            text: 'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português nega as acusações da junta e recusa comentar a situação interna guineense.',
          },
          {
            kind: 'narrator',
            text: 'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. O PAIGC perde Conacri como base segura; em Nova Iorque, a delegação portuguesa mantém a negação e não há qualquer campanha contra Lisboa. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.',
          },
        ],
      },
    },
  },
};
