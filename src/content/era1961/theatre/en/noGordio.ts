import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Operation Nó Górdio — Maconde plateau',
  commanders: {
    kaulza: { note: 'Historical commander; bets on the decisive battle, the cordon of trails and propaganda.' },
    comando_norte: { note: 'Without the commander-in-chief, coordination between commandos, paratroopers and marines is lost.' },
    forca_aerea: { note: 'Air support is decisive, but it does not close a cordon of more than eight thousand men.' },
  },
  phases: {
    nogordio_cerco: {
      title: 'Cordon of the Maconde plateau',
      progress: {
        falha: 'The cordon came apart in the ambushes and minefields; the columns withdrew without taking the objectives and Portuguese losses were heavy.',
        parcial: 'Some objectives were taken, but the cordon broke and FRELIMO escaped with part of its forces.',
        historico: 'More than 8,000 men closed off the plateau; objectives A Gungunhana, B Moçambique and C Nampula were taken on 6, 6 and 15 July — found abandoned. 22 Portuguese military personnel and 4 civilians dead; FRELIMO dispersed to Tete and the south. «Êxito momentâneo», the Government admitted.',
        sucesso: 'The cordon closed on occupied bases and FRELIMO suffered serious losses before dispersing; Kaúlza’s propaganda now has real substance.',
        excepcional: 'Alternate history: the cordon caught FRELIMO’s leadership on the plateau and dismantled its network in the North; Tete does not yet know that the war will change place.',
      },
    },
    nogordio_tete: {
      title: 'FRELIMO shifts to Tete',
      progress: {
        falha: 'With the plateau open, FRELIMO remains in the North and reinforces the Tete front without pressure.',
        parcial: 'The plateau posts hold, but FRELIMO reappears on the trails and transfers cadres to Tete.',
        historico: 'The bases were empty; FRELIMO avoids battle, disperses and shifts its effort to Tete and the south. The Nó Górdio victory lasts the length of a season.',
        sucesso: 'FRELIMO leaves the plateau earlier and in worse shape; Tete receives Portuguese reinforcements before the front opens.',
        excepcional: 'The North remains pacified for longer; FRELIMO concentrates on Tete, where the Portuguese engineers reinforce Cahora Bassa.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Nó Górdio undone',
      outcome: 'The cordon broke in the minefields and ambushes; the columns withdrew with heavy losses and the objectives were left untaken. The largest operation of the war failed in public.',
      press: '“OPERATION ON THE PLATEAU ENDS IN WITHDRAWAL” — A Hora Nova',
    },
    parcial: {
      title: 'Nó Górdio incomplete',
      outcome: 'Some objectives were taken, but the cordon broke and FRELIMO escaped with part of its forces. Official propaganda speaks of success; the commanders on the ground know it was little.',
      press: '“PLATEAU: OBJECTIVES PARTIALLY TAKEN” — A Hora Nova',
    },
    historico: {
      title: 'Nó Górdio: the momentary success',
      outcome: 'More than eight thousand men closed off the plateau; objectives A Gungunhana, B Moçambique and C Nampula were taken on 6, 6 and 15 July — found abandoned. Twenty-two Portuguese military personnel and four civilians died; FRELIMO dispersed to Tete and the south.',
      press: '“NÓ GÓRDIO: MACONDE PLATEAU CORDONED” — A Hora Nova',
    },
    sucesso: {
      title: 'Nó Górdio: cordon closed',
      outcome: 'The cordon closed on occupied bases and FRELIMO suffered serious losses before dispersing. The objectives fell quickly and the operation gives the Government a victory that is no longer only propaganda.',
      press: '“NÓ GÓRDIO: FRELIMO BASES DESTROYED” — A Hora Nova',
    },
    excepcional: {
      title: 'Nó Górdio: the leadership cordoned',
      outcome: 'Alternate history: the cordon caught FRELIMO’s leadership on the plateau and dismantled its network in the North. The war did not end, but Tete will take longer to open.',
      press: '“VICTORY IN THE NORTH: FRELIMO WITHOUT LEADERSHIP” — A Hora Nova',
    },
  },
  scenes: {
    nogordio_cerco: {
      eyebrow: 'Mozambique · Maconde plateau',
      dateLabel: '1 July — 6 August 1970',
      title: 'Nó Górdio — the cordon',
      blocks: {
        '1 de Julho de 1970. Mais de oito mil homens — cinco companhias de comandos, quatro de pára-quedistas, dois destacamentos de fuzileiros, caçadores, artilharia, cavalaria, engenheiros e aviação — fecham um cordão de cerca de cento e quarenta quilómetros no planalto dos Macondes. A operação chama-se Nó Górdio. O objectivo é destruir as bases A Gungunhana, B Moçambique e C Nampula e quebrar o mito da FRELIMO.': '1 July 1970. More than eight thousand men — five commando companies, four paratrooper companies, two marine detachments, light infantry, artillery, cavalry, engineers and aircraft — close a cordon of some hundred and forty kilometres across the Maconde plateau. The operation is called Nó Górdio. The objective is to destroy bases A Gungunhana, B Moçambique and C Nampula and to break the FRELIMO myth.',
        'Senhor Presidente, desta vez não vamos atrás de emboscadas: vamos fechar o planalto e apertar o nó até ao fim. Se a FRELIMO aceitar a batalha, destrói-se; se fugir, perde as bases e o povo. O Mundo vai ver que Portugal ainda sabe ganhar no mato.': 'Mr President, this time we will not chase ambushes: we will close the plateau and tighten the knot to the end. If FRELIMO accepts battle, it is destroyed; if it flees, it loses the bases and the people. The world will see that Portugal still knows how to win in the bush.',
        'ORDEM DO CERCO (texto ilustrativo) — objectivos A Gungunhana, B Moçambique e C Nampula; as colunas préparam o avanço e o balanço fica reservado ao fecho da operação.': 'CORDON ORDER (illustrative text) — objectives A Gungunhana, B Moçambique and C Nampula; the columns prepare the advance and the balance remains reserved for the close of the operation.',
        'As colunas avançam com a Operação Santuário no ar: G-91, T-6, DO-27, DC-3 e Alouette III. A 6 de Julho, os comandos tomam Gungunhana e os pára-quedistas tomam Moçambique — ambas vazias. A 15, os fuzileiros chegam a Nampula, também abandonada. A FRELIMO recusa a batalha, dispersa-se e deixa minas nas picadas.': 'The columns advance with Operation Santuário in the air: G-91, T-6, DO-27, DC-3 and Alouette III. On 6 July, the commandos take Gungunhana and the paratroopers take Moçambique — both empty. On the 15th, the marines reach Nampula, also abandoned. FRELIMO refuses battle, disperses and leaves mines on the trails.',
        'Meu general, a base está tomada e não há ninguém. Nem um prisioneiro, nem um rádio, nem uma panela. Encontrámos pegadas a sair para sul e para Tete. Ou os seguimos até lá, ou isto é uma vitória de fotografias.': 'My general, the base is taken and there is nobody here. Not a prisoner, not a radio, not a pot. We found tracks heading south and towards Tete. Either we follow them there, or this is a victory of photographs.',
        'Até 6 de Agosto, o cordão consolida-se. Vinte e dois militares e quatro civis portugueses morreram, além dos mortos em minas. As baixas da FRELIMO são contestadas (67 a 104 mortos segundo fontes portuguesas). O Ministro do Ultramar fala de «êxito momentâneo»; Kaúlza fala de vitória.': 'By 6 August, the cordon consolidates. Twenty-two Portuguese military personnel and four civilians died, besides those killed by mines. FRELIMO casualties are contested (67 to 104 dead according to Portuguese sources). The Overseas Minister speaks of «êxito momentâneo»; Kaúlza speaks of victory.',
      },
    },
    nogordio_tete: {
      eyebrow: 'Mozambique · Plateau and Tete',
      dateLabel: '1970–1971',
      title: 'Nó Górdio — FRELIMO shifts to Tete',
      blocks: {
        'A fase de Tete acompanha as picadas, as rotas de regresso e o corredor do Zambeze. O comando segue o planalto e as aproximações para o sul; o balanço da operação ainda está por decidir.': 'The Tete phase follows the trails, the return routes and the Zambezi corridor. The command watches the plateau and the approaches to the south; the balance of the operation is still to be decided.',
        'Vamos verificar as picadas e as rotas antes de mover a força. O mapa diz uma coisa; o terreno pode dizer outra.': 'Let us check the trails and the routes before moving the force. The map says one thing; the terrain may say another.',
        'NOTAS DE PLANEAMENTO (texto ilustrativo) — planalto dos Macondes, Tete e corredor do Zambeze; as fontes e os factos da fase serão apresentados na verificação.': 'PLANNING NOTES (illustrative text) — Maconde plateau, Tete and Zambezi corridor; the sources and facts of the phase will be presented at verification.',
        'Nos meses seguintes, as bases do planalto continuam vazias. A FRELIMO evita a batalha decisiva, conserva quadros e transfere o esforço para Tete e para o sul, onde a frente se abre lentamente e ameaça o corredor do Zambeze e Cahora Bassa.': 'In the following months, the plateau bases remain empty. FRELIMO avoids decisive battle, preserves its cadres and transfers its effort to Tete and the south, where the front opens slowly and threatens the Zambezi corridor and Cahora Bassa.',
        'O planalto está nosso no mapa e vazio nas picadas. Os guerrilheiros que não apanhamos aqui vão aparecer em Tete dentro de um ano. Ganhámos tempo — e gastámo-lo todo a segurar estradas.': 'The plateau is ours on the map and empty on the trails. The guerrillas we did not catch here will appear in Tete within a year. We gained time — and spent it all holding roads.',
        'O Governo apresenta Nó Górdio como prova de que a guerra pode ser ganha; os críticos, dentro e fora do Exército, respondem que se cercou um vazio e se empurrou a FRELIMO para uma província mais perigosa. A operação entra na lenda — e a guerra continua.': 'The Government presents Nó Górdio as proof that the war can be won; the critics, inside and outside the Army, reply that an empty space was cordoned and FRELIMO was pushed into a more dangerous province. The operation passes into legend — and the war continues.',
      },
    },
  },
};

export default EN_PROFILE;
