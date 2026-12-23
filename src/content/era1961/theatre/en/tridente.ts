import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Operation Tridente — recapture of the Como islands',
  commanders: {
    cavaleiro: { note: 'Historical commander of BCav 490; knows the tides and the terrain of the islands.' },
    louro: { note: 'Author of the directive; further from the combat and the cavalry companies.' },
    dfe: { note: 'The marines go in front, but they lack the Army’s overall picture.' },
  },
  phases: {
    tridente_lancamento: {
      title: 'Landing at Caiar and Como',
      progress: {
        falha: 'The landing craft strayed from the beaches; the operation was aborted with losses and the PAIGC keeps the islands.',
        parcial: 'Caiar was taken, but Como resisted; the force spent weeks halfway.',
        historico: 'Caiar, Como and Catungo were taken in 71 days of combat; 9 Portuguese dead and 47 wounded; the PAIGC fell back to the south.',
        sucesso: 'The islands were taken with fewer casualties; Caiar, Como and Catungo remained under Portuguese control.',
        excepcional: 'The islands were taken almost without resistance and the PAIGC bases dismantled; southern Guinea reopened to navigation.',
      },
    },
    tridente_retirada: {
      title: 'Cachil and the withdrawal',
      progress: {
        falha: 'Without a solid base, the withdrawal was confused; the PAIGC returned even faster.',
        parcial: 'Cachil held for only a short time; the PAIGC returned to the islands months later.',
        historico: 'The garrison remained at Cachil; when the bulk of the force left, the PAIGC returned to the islands and threatened Catió and Bedanda.',
        sucesso: 'The Cachil garrison held the islands; the PAIGC returned only to peripheral areas.',
        excepcional: 'Cachil and a network of posts kept the south under control; the PAIGC did not reoccupy the islands.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Failure at Como',
      outcome: 'The operation was aborted with heavy losses. The islands remain in PAIGC hands and the Army asks why so many resources were spent.',
      press: '“OPERATION AT COMO ENDED WITHOUT OBJECTIVES” — A Hora Nova',
    },
    parcial: {
      title: 'Half a victory in the islands',
      outcome: 'Caiar was taken, but Como resisted and the force spent weeks in combat. The PAIGC keeps a presence in the archipelago and the victory is presented with caution.',
      press: '“CAIAR TAKEN; COMO STILL RESISTS” — A Hora Nova',
    },
    historico: {
      title: 'Tridente: the islands taken',
      outcome: 'The islands of Caiar, Como and Catungo were reconquered in 71 days. The PAIGC fell back to the south; the Cachil garrison remains to hold the archipelago.',
      press: '“TRIDENTE: COMO ISLANDS RECONQUERED” — A Hora Nova',
    },
    sucesso: {
      title: 'Tridente: clean victory',
      outcome: 'The islands were taken with fewer casualties and the PAIGC bases dismantled. The Navy reopens navigation in the south and the Government presents the operation as proof that Guinea can be held.',
      press: '“VICTORY IN THE ISLANDS: PAIGC WITHDRAWS FROM THE ARCHIPELAGO” — A Hora Nova',
    },
    excepcional: {
      title: 'Tridente: the south reopened',
      outcome: 'Caiar, Como and Catungo fell almost without resistance; the PAIGC bases were dismantled and navigation in southern Guinea reopened. The Government gains the best possible result — and a debt of gratitude to the marines and cavalrymen.',
      press: '“OPERATION TRIDENTE: SOUTHERN GUINEA REOPENED” — A Hora Nova',
    },
  },
  scenes: {
    tridente_lancamento: {
      eyebrow: 'Guinea · Como islands',
      dateLabel: '14–24 January 1964',
      title: 'Tridente — the landing',
      blocks: {
        '14 de janeiro de 1964. Por volta das 08:30, os desembarques começam nas ilhas de Caiar, Como e Catungo; as lanchas vêm de Catió e cortam as águas do sul da Guiné. Vão cerca de mil e cem homens: o Batalhão de Cavalaria 490, fuzileiros dos destacamentos DFE, pára-quedistas, artilharia e aviação. A operação chama-se Tridente.': '14 January 1964. At around 08:30, the landings begin on the islands of Caiar, Como and Catungo; the craft come from Catió through the waters of southern Guinea. There are about 1,100 men: Cavalry Battalion 490, marines from the DFE detachments, paratroopers, artillery and aircraft. The operation is called Tridente.',
        'A maré vaza às cinco e meia. Os fuzileiros vão à frente, a cavalaria desembarca atrás e ninguém pára na praia: quem pára na praia é morto pela metralhadora do outro lado. Objectivo: Caiar, Como, Catungo. Em três dias quero as três ilhas cercadas.': 'The tide ebbs at half past five. The marines go in front, the cavalry lands behind and nobody stops on the beach: whoever stops on the beach is killed by the machine gun on the other side. Objective: Caiar, Como, Catungo. In three days I want the three islands surrounded.',
        'Os fuzileiros entram primeiro. Se as lanchas chegarem à areia sem sermos vistos, tomamos as bases antes do café. Se o PAIGC nos esperar, o Exército que traga artilharia — e Deus que ajude os que ficarem na praia.': 'The marines go in first. If the craft reach the sand without being seen, we take the bases before coffee. If the PAIGC is waiting for us, let the Army bring artillery — and may God help those who stay on the beach.',
        'Durante setenta e um dias, a aviação faz oitocentas e cinquenta e uma missões de apoio; a fragata Nuno Tristão e as lanchas bombardeiam as margens; Caiar cai primeiro, Como resiste semanas, Catungo é varrida no fim. O PAIGC recua para o sul, deixando setenta e seis mortos e nove prisioneiros segundo os relatórios portugueses. Do lado português, nove mortos e quarenta e sete feridos.': 'For seventy-one days, the air arm flies eight hundred and fifty-one support missions; the frigate Nuno Tristão and the craft bombard the banks; Caiar falls first, Como resists for weeks, Catungo is swept last. The PAIGC falls back to the south, leaving seventy-six dead and nine prisoners according to the Portuguese reports. On the Portuguese side, nine dead and forty-seven wounded.',
        'No fim, uma companhia fica guarnecida em Cachil. O Governo fala de reconquista; os oficiais mais velhos olham para o mapa e perguntam quanto tempo é que a guarnição aguenta sem o grosso da força.': 'At the end, one company remains garrisoned at Cachil. The Government speaks of reconquest; the older officers look at the map and ask how long the garrison can hold without the bulk of the force.',
      },
    },
    tridente_retirada: {
      eyebrow: 'Guinea · Cachil and the south',
      dateLabel: 'March–April 1964',
      title: 'Tridente — Cachil and the withdrawal',
      blocks: {
        'Março de 1964. A fase de Cachil prepara a reembarque do grosso do Batalhão de Cavalaria 490 e dos fuzileiros. Uma companhia prepara a guarnição de Cachil, com morteiros e pouca água doce, enquanto o comando observa o canal.': 'March 1964. The Cachil phase prepares the re-embarkation of the bulk of Cavalry Battalion 490 and the marines. One company prepares the Cachil garrison, with mortars and little fresh water, while the command watches the channel.',
        'Vamos verificar as picadas e as rotas antes de mover a força. O mapa diz uma coisa; o terreno pode dizer outra.': 'Let us check the trails and the routes before moving the force. The map says one thing; the terrain may say another.',
        'ORDEM DE RETIRADA (texto ilustrativo) — guarnição de Cachil, vias de regresso e observação das praias; o balanço desta fase fica reservado ao fecho da operação.': 'WITHDRAWAL ORDER (illustrative text) — Cachil garrison, return routes and beach observation; the balance of this phase remains reserved for the close of the operation.',
        'Março de 1964. As lanchas levam de volta o grosso do Batalhão de Cavalaria 490 e os fuzileiros. Em Cachil fica uma companhia, com morteiros e pouca água doce. Do outro lado do canal, os guerrilheiros do PAIGC observam as praias vazias.': 'March 1964. The craft carry back the bulk of Cavalry Battalion 490 and the marines. One company remains at Cachil, with mortars and little fresh water. On the other side of the channel, PAIGC guerrillas watch the empty beaches.',
        'Meu comandante, com isto não seguramos três ilhas. Seguramos Cachil e o porto. Se o PAIGC voltar em força, temos munições para uma semana — e reforços que vêm de Bissau em três horas, se o mar deixar.': 'My commander, with this we cannot hold three islands. We hold Cachil and the port. If the PAIGC returns in force, we have ammunition for one week — and reinforcements coming from Bissau in three hours, if the sea allows.',
        'O PAIGC não tarda: regressa às ilhas por infiltração, instala-se em Cantanhez e Quitafine e volta a ameaçar Catió e Bedanda. A vitória de Tridente durou o tempo de uma estação; a guerra no sul da Guiné continua.': 'The PAIGC does not delay: it returns to the islands by infiltration, settles in Cantanhez and Quitafine and once again threatens Catió and Bedanda. The Tridente victory lasted the length of a season; the war in southern Guinea continues.',
      },
    },
  },
};

export default EN_PROFILE;
