import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Operation Viriato — recapture of the North',
  commanders: {
    deslandes: { note: 'Historical commander of the operation; governor-general since June 1961 and author of the 7 October proclamation.' },
    macanita: { note: 'Historical commander of the decisive axis; entered Nambuangongo on 9 August 1961.' },
    abrantes: { note: 'Commander of the cavalry column that reached Nambuangongo on 10 August, after fourteen days of marching.' },
    oliveira: { note: 'Historical commander of the western axis; the column stopped at Quissacala and never reached Nambuangongo.' },
  },
  phases: {
    viriato_colunas: {
      title: 'The columns bound for Nambuangongo',
      progress: {
        falha: 'The three columns were held up between Quicabo and Quissacala; Nambuangongo remains out of reach and Portuguese casualties rise on the Dembos roads.',
        parcial: 'BCaç 96 reached Nambuangongo, but the lateral axes fell short along the way and the Dembos remains uncleared; the coffee road did not reopen.',
        historico: 'BCaç 114 stopped at Quissacala; BCaç 96 entered Nambuangongo on 9 August, finding it deserted; Cav 149 arrived on the 10th and the paratroopers jumped into Quipedro on the 11th. 21 Portuguese dead and 61 wounded; napalm and mass displacement in the Dembos.',
        sucesso: 'The three columns converged on schedule: Quissacala fell, Nambuangongo was occupied before the UPA withdrew and the Northern roads reopened with fewer casualties and fewer displaced people.',
        excepcional: 'Nambuangongo was occupied with little resistance and without bombing sanzalas; the UPA withdrew to the Congo and the populations began to return before the rains.',
      },
    },
    viriato_proclamacao: {
      title: 'The proclamation and the reckoning',
      progress: {
        falha: 'Without Nambuangongo secured, the operations dragged on beyond October; the proclamation never came and the UPA keeps bases in the Dembos.',
        parcial: 'Pedra Verde and Sacandica were cleared, but Caiongo resisted; the 7 October proclamation rang as an incomplete victory and the UPA rebuilt itself in the Congo.',
        historico: 'Pedra Verde (September), Sacandica (15 September) and Caiongo (3 October) closed the cycle; on 7 October Deslandes proclaimed the reconquest of the North. The UPA took refuge in the Congo and 150,000 to 300,000 people were left displaced; the victory was above all psychological and temporary.',
        sucesso: 'Pedra Verde, Sacandica and Caiongo fell quickly; the 7 October proclamation found safe roads and part of the populations returning. The UPA lost bases, but kept its cadres in the Congo.',
        excepcional: 'The North remained reoccupied with administration, schools and harvests working before the end of the year; the 7 October proclamation had real content and not just propaganda.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Viriato failed: columns held up in the Dembos',
      outcome: 'The columns remained stuck between Quicabo and Quissacala and Nambuangongo was never reached. The UPA keeps the Dembos and the coffee road remains cut; the Army lost men and matériel without reconquering anything, and the populations continue to flee.',
      press: '“VIRIATO: COLUMNS HELD UP IN THE DEMBOS” — A Hora Nova',
    },
    parcial: {
      title: 'Nambuangongo taken, the North still to be secured',
      outcome: 'BCaç 96 entered Nambuangongo on 9 August, but found the village deserted and the lateral axes fell short along the way. The UPA was not destroyed and takes refuge in the Congo; the coffee road did not reopen and the North remains far from pacified.',
      press: '“NAMBUANGONGO TAKEN; DEMBOS STILL IN ARMS” — A Hora Nova',
    },
    historico: {
      title: 'Viriato: Nambuangongo and the proclamation',
      outcome: 'Between 10 July and 9 August, the columns of BCaç 96, BCaç 114 and Cav 149 converged on Nambuangongo. BCaç 114 stopped at Quissacala; BCaç 96 entered the village on 9 August and found it deserted, with the flag raised on the church. On 7 October, Deslandes proclaimed the reconquest of the North. Twenty-one Portuguese dead and sixty-one wounded; napalm and air power over the Dembos, between 150,000 and 300,000 displaced and a number of civilian dead never established. The UPA rebuilt itself in the Congo: the victory was above all psychological and temporary.',
      press: '“VIRIATO: NAMBUANGONGO RECOVERED AND NORTH PROCLAIMED” — A Hora Nova',
    },
    sucesso: {
      title: 'Viriato: the North reoccupied',
      outcome: 'The three columns converged within the planned timeframe: Quissacala fell, Nambuangongo was occupied before the UPA withdrew and the coffee road reopened before the rains. With better intelligence and command, Portuguese casualties fall and the displaced populations are fewer; the UPA loses bases in the Dembos, but keeps cadres in the Congo.',
      press: '“VIRIATO: NORTH RECOVERED BEFORE THE RAINS” — A Hora Nova',
    },
    excepcional: {
      title: 'Viriato: the North reopened',
      outcome: 'Alternate history: the reoccupation of the North was rapid and spared the sanzalas. Nambuangongo and the Dembos remained under control with administration, schools and harvests working before the end of the year; part of the displaced populations returned and the UPA lost support in the interior. The coffee road flowed back to Luanda — a rare political victory that History did not know.',
      press: '“ANGOLA’S NORTH REOPENED: HARVESTS AND SCHOOLS WORKING” — A Hora Nova',
    },
  },
  scenes: {
    viriato_colunas: {
      eyebrow: 'Angola · Dembos and Nambuangongo',
      dateLabel: '10 July — 9 August 1961',
      title: 'Viriato — the columns bound for Nambuangongo',
      blocks: {
        '10 de Julho de 1961. Três colunas partem para o Norte de Angola com um objectivo comum: reocupar Nambuangongo, a povoação que a UPA proclama como capital, e reabrir a estrada do café. O BCaç 114 sobe de Caxito pelo eixo Anapasso–Quicabo–Quissacala; o BCaç 96 avança de Úcua por Quibaxe, Quitexe, Mucondo e Muxaluando; o Esquadrão de Cavalaria 149 sai de Ambriz por Zala e Onzo. São cerca de mil e cem a mil e trezentos homens, com artilharia, engenheiros e aviação — F-84G e PV-2 que desde 1 de Julho bombardeiam e metralham o Dembos, com napalm.': '10 July 1961. Three columns set out for northern Angola with a common objective: to reoccupy Nambuangongo, the village the UPA proclaims as its capital, and to reopen the coffee road. BCaç 114 advances from Caxito along the Anapasso–Quicabo–Quissacala axis; BCaç 96 moves from Úcua through Quibaxe, Quitexe, Mucondo and Muxaluando; Cavalry Squadron 149 leaves Ambriz via Zala and Onzo. There are about 1,100 to 1,300 men, with artillery, engineers and aircraft — F-84G and PV-2 which since 1 July have been bombing and strafing the Dembos with napalm.',
        'As colunas vão convergir sobre Nambuangongo e reabrir a estrada do café. Às populações, prometemos protecção e trabalho; aos que continuarem com armas no Dembos, respondemos com a força que temos.': 'The columns will converge on Nambuangongo and reopen the coffee road. To the populations, we promise protection and work; to those who keep arms in the Dembos, we respond with the force we have.',
        'O eixo do BCaç 114 trava em Quicabo: a 15 de Julho, seis mortos e treze feridos portugueses; a coluna de Oliveira Rodrigues não passa de Quissacala e nunca chega a Nambuangongo. No eixo do BCaç 96, os sapadores reconstroem a ponte de Dange sob fogo; em Quitexe e Mucondo as emboscadas sucedem-se. Os pára-quedistas e a aviação abrem caminho, mas as sanzalas vazias mostram que a população já fugiu para o mato.': 'The BCaç 114 axis is checked at Quicabo: on 15 July, six Portuguese dead and thirteen wounded; Oliveira Rodrigues’s column gets no further than Quissacala and never reaches Nambuangongo. On the BCaç 96 axis, the sappers rebuild the Dange bridge under fire; ambushes follow one another in Quitexe and Mucondo. The paratroopers and the air arm open the way, but the empty sanzalas show that the population has already fled into the bush.',
        'Meu comandante, a picada está limpa e as cubatas estão vazias. Encontrámos panelas no chão e mandioca por arrancar; a gente que aqui vivia levou o que pôde e meteu-se no mato. Se isto é vitória, é uma vitória sem gente.': 'My commander, the trail is clear and the huts are empty. We found pots on the ground and cassava still in the ground; the people who lived here took what they could and went into the bush. If this is victory, it is a victory without people.',
        'A 9 de Agosto, o BCaç 96 entra em Nambuangongo e encontra a povoação deserta; a bandeira é hasteada na igreja. A Cav 149 chega no dia seguinte e, a 11, os pára-quedistas saltam em Quipedro para cortar as rotas de fuga. A UPA retira-se para o Congo sem dar batalha decisiva. Do lado português contam-se 21 mortos e 61 feridos; das populações, entre 150 e 300 mil pessoas fugiram de casa, e as baixas civis nunca foram contadas.': 'On 9 August, BCaç 96 enters Nambuangongo and finds the village deserted; the flag is raised on the church. Cav 149 arrives the following day and, on the 11th, the paratroopers jump into Quipedro to cut the escape routes. The UPA withdraws to the Congo without giving decisive battle. On the Portuguese side, 21 dead and 61 wounded are counted; of the populations, between 150,000 and 300,000 people fled their homes, and civilian casualties were never counted.',
      },
    },
    viriato_proclamacao: {
      eyebrow: 'Angola · Nambuangongo, Pedra Verde and Luanda',
      dateLabel: '11 August — 7 October 1961',
      title: 'Viriato — the proclamation and the reckoning',
      blocks: {
        'Agosto e Setembro de 1961. Em Nambuangongo ficam guarnições e engenheiros; a estrada do café começa a ser desimpedida. Em meados de Setembro, a Operação Esmeralda limpa o maciço de Pedra Verde; a 15, um pelotão de pára-quedistas ocupa Sacandica e fecha a ligação à fronteira do Congo; a 3 de Outubro cai Caiongo, a última povoação na mão da UPA.': 'August and September 1961. Garrisons and engineers remain in Nambuangongo; the coffee road begins to be cleared. In mid-September, Operation Esmeralda clears the Pedra Verde massif; on the 15th, a paratrooper platoon occupies Sacandica and closes the link to the Congo border; on 3 October Caiongo falls, the last village in UPA hands.',
        'Proclamação do Governador-Geral, 7 de Outubro de 1961: «As operações das Forças Armadas terminaram e deram lugar à actividade de policiamento militar.»': 'Proclamation of the Governor-General, 7 October 1961: «As operações das Forças Armadas terminaram e deram lugar à actividade de policiamento militar.»',
        'Meu comandante, Nambuangongo está nossa e o café vai voltar a descer para Luanda. Mas metade das sanzalas está queimada ou vazia, e quem voltar não encontra semente nem telhado. Sem mandioca e sem escola, a estrada do café é só um caminho para os homens passarem.': 'My commander, Nambuangongo is ours and the coffee will come back down to Luanda. But half the sanzalas are burnt or empty, and those who return find neither seed nor roof. Without cassava and without a school, the coffee road is only a path for men to pass through.',
        'Em Lisboa, o Governo apresenta Viriato como a reconquista do Norte e a imprensa fala de vitória psicológica. O custo ficou nas estradas do Dembos: 21 mortos e 61 feridos portugueses, aldeias queimadas pelo napalm e entre 150 e 300 mil deslocados. A UPA refez-se nas bases do Congo e, em Março de 1962, integra-se na FNLA, com treino argelino.': 'In Lisbon, the Government presents Viriato as the reconquest of the North and the press speaks of a psychological victory. The cost remained on the Dembos roads: 21 Portuguese dead and 61 wounded, villages burnt by napalm and between 150,000 and 300,000 displaced. The UPA rebuilt itself in the Congo bases and, in March 1962, merges into the FNLA, with Algerian training.',
        'A guerra em Angola não acabou: mudou de ritmo. Nambuangongo foi uma vitória sobretudo psicológica, e temporária — o mesmo padrão de objectivos encontrados vazios que voltará a repetir-se anos mais tarde.': 'The war in Angola did not end: it changed pace. Nambuangongo was a victory above all psychological, and temporary — the same pattern of objectives found empty that will repeat itself years later.',
      },
    },
  },
};

export default EN_PROFILE;
