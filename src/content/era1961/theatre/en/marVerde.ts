import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Operation Mar Verde — Conakry',
  coverStory: 'Official communiqué from Lisbon: the Portuguese Government denies any involvement in the events in Conakry; the action is attributed to Guinean oppositionists of the FNLG.',
  commanders: {
    calvao: {
      note: 'Historical commander of the operation; knows the FNLG exiles and the assault plan.',
    },
    comando_fuzileiros: {
      note: 'Without the historical commander, coordination with the Guinean exiles is lost.',
    },
  },
  coverOptions: {
    negacao: {
      label: 'Official denial: Portugal was not in Conakry',
      note: 'The historical cover: Lisbon’s denial and attribution of the action to the Guinean opposition.',
    },
    comercial: {
      label: 'Business cover: traders and cargo in Conakry',
      note: 'A story of business and cargo helps justify the ships, but falls apart at the first investigation.',
    },
  },
  phases: {
    marverde_assalto: {
      title: 'Approach and assault on Conakry',
      progress: {
        falha: 'The force was repelled on the beach and in Conakry; the prisoners were not freed and there were heavy losses.',
        parcial: 'Twenty-six prisoners were freed, but with heavy losses and PAIGC installations intact; Touré survived and Cabral was out of the country.',
        historico: '26 prisoners freed (incl. Lobato); Touré survived; Cabral was absent; MiGs inoperative; radio not silenced; withdrawal at 04:30 with 3 Portuguese dead and 9 wounded.',
        sucesso: '26 prisoners freed and PAIGC headquarters and boats destroyed; Touré survived and Cabral was absent; the operation was exposed and condemned.',
        excepcional: 'Alternate history: Touré is deposed and a Guinean junta requests negotiations; the PAIGC loses Conakry as a safe base.',
      },
      progressHidden: {
        falha: 'The force is repelled on the beach and in Conakry; the prisoners are not freed. The internal record logs the failure and the reserved cover prevents, for now, any public communication.',
        parcial: 'Twenty-six prisoners were freed, but with heavy losses and PAIGC installations intact; Touré survived, Cabral was out of the country and the cover held without public credit.',
        historico: '26 prisoners freed (incl. Lobato); Touré survived; Cabral was absent; MiGs inoperative; radio not silenced; withdrawal at 04:30 with 3 Portuguese dead and 9 wounded; the cover held without public credit.',
        sucesso: '26 prisoners freed and PAIGC headquarters and boats destroyed; Touré survived and Cabral was absent; the cover held and there is no public credit.',
        excepcional: 'Alternate history: Touré is deposed and a Guinean junta requests negotiations; the PAIGC loses Conakry as a safe base; the cover held and there is no public credit.',
      },
    },
    marverde_eco: {
      title: 'What became known in Conakry and New York',
      hiddenTitle: 'The reserved cover',
      progress: {
        falha: 'The failure exposed everything: the Security Council condemns Portugal and the OAU follows suit in Lagos.',
        parcial: 'News of the operation spreads; Lisbon denies it, but the UN special mission collects witness statements in Conakry.',
        historico: 'On 8 December, Security Council Resolution 290 condemns Portugal (11–0–4); the OAU condemns in Lagos on the 11th; Lisbon maintains its denial and claims no public credit; Guinea launches a wide purge.',
        sucesso: 'The operation is exposed: Resolution 290, the OAU and the international press condemn Portugal; Lisbon denies it and obtains no public credit.',
        excepcional: 'Alternate history: with Conakry in turmoil, the UN and the OAU are divided; the USSR and Cuba demand a response and the risk of regional war rises.',
      },
      progressHidden: {
        falha: 'The failure is logged in the reserved chain; there is no public communiqué and no external resolution on this path.',
        parcial: 'The cover held: Lisbon maintains its denial, there is no public credit and no resolution in New York; in Conakry, Guinea launches a purge and accuses Portugal without proof.',
        historico: 'The cover held: Lisbon maintains its denial, there is no public credit and no resolution in New York; in Conakry, Guinea launches a wide purge.',
        sucesso: 'The cover held: Lisbon maintains its denial, there is no resolution in New York and no public credit.',
        excepcional: 'Alternate history: the cover held and there is no public credit; with Conakry in turmoil, the USSR and Cuba demand a response and the risk of regional war rises.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Failure in Conakry',
      outcome: 'The force is repelled on the beach and in the streets of Conakry. The 26 prisoners are not freed; officers and marines fall into Guinean hands. The operation is immediately exposed and Lisbon is left without cover.',
      outcomeHidden: 'The force is repelled on the beach and in the streets of Conakry. The 26 prisoners are not freed; officers and marines fall into Guinean hands. The internal record logs the failure and the reserved cover prevents, for now, any public communication.',
    },
    parcial: {
      title: 'Half of the objective',
      outcome: 'The 26 prisoners are freed, but the force suffers heavy losses and PAIGC installations remain intact. Touré survives and Cabral is out of the country; the operation is exposed and condemned.',
      outcomeHidden: 'The 26 prisoners are freed, but the force suffers heavy losses and PAIGC installations remain intact. Touré survives and Cabral is out of the country; the cover held and there is no public credit.',
    },
    historico: {
      title: 'Conakry, 22 November 1970',
      outcome: 'Twenty-six Portuguese prisoners are freed, including sergeant-pilot António Lobato. Sékou Touré survives, Amílcar Cabral is absent, the MiGs do not take off, the radio is not silenced and there is no popular uprising. The force withdraws at 04:30 with 3 dead and 9 wounded.',
      outcomeHidden: 'Twenty-six Portuguese prisoners are freed, including sergeant-pilot António Lobato. Sékou Touré survives, Amílcar Cabral is absent, the MiGs do not take off, the radio is not silenced and there is no popular uprising. The force withdraws at 04:30 with 3 dead and 9 wounded; the cover held and there is no public credit.',
    },
    sucesso: {
      title: 'Conakry: coup failed, greater damage',
      outcome: 'The 26 prisoners are freed and PAIGC headquarters and boats are destroyed. Touré survives and Cabral is absent, but the PAIGC network in Conakry is shaken. The operation is exposed and condemned.',
      outcomeHidden: 'The 26 prisoners are freed and PAIGC headquarters and boats are destroyed. Touré survives and Cabral is absent, but the PAIGC network in Conakry is shaken; the cover held and there is no public credit.',
    },
    excepcional: {
      title: 'Conakry changes regime',
      outcome: 'Alternate history: with reinforced intelligence and foreign support, the assault overthrows Sékou Touré and a Guinean junta requests negotiations. The PAIGC loses Conakry as a safe base; the USSR and Cuba speak of regional war and the UN enters crisis.',
      outcomeHidden: 'Alternate history: with reinforced intelligence and foreign support, the assault overthrows Sékou Touré and a Guinean junta requests negotiations. The PAIGC loses Conakry as a safe base; the cover held and there is no public credit; the USSR and Cuba speak of regional war.',
    },
  },
  scenes: {
    marverde_assalto: {
      eyebrow: 'Guinea-Conakry · Night of 21–22 November 1970',
      dateLabel: 'Conakry, 01:30',
      title: 'Mar Verde — the night of Conakry',
      coverStory: 'Official communiqué: Portugal denies any involvement; the action is attributed to Guinean oppositionists.',
      blocks: {
        'Noite de 21 para 22 de novembro de 1970. Da Ilha de Soga, nas Bijagós, partem quatro lanchas e dois barcos de desembarque com cerca de quatrocentos homens: fuzileiros africanos do DFE 21, uma companhia de comandos africanos e cento e cinquenta a duzentos exilados guineenses da FNLG. As armas foram compradas no mercado negro; o objectivo é derrubar Sékou Touré, destruir a sede do PAIGC em Conacri e libertar 26 prisioneiros portugueses, entre eles o sargento-piloto António Lobato, preso desde 1963.': 'Night of 21 to 22 November 1970. From Soga Island, in the Bijagós, four landing craft and two landing boats set out with about four hundred men: African marines of DFE 21, a company of African commandos and one hundred and fifty to two hundred Guinean exiles of the FNLG. The weapons were bought on the black market; the objective is to overthrow Sékou Touré, destroy PAIGC headquarters in Conakry and free 26 Portuguese prisoners, among them sergeant-pilot António Lobato, held since 1963.',
        'Não vamos fazer uma guerra: vamos entrar, cortar a cabeça e sair antes de o dia nascer. A rádio tem de calar-se, o aeroporto tem de cair e os prisioneiros têm de sair daquela casa. Se Touré não estiver onde pensamos, saímos com os nossos e com os presos. Nada de heroísmos.': 'We are not going to fight a war: we go in, cut off the head and get out before daybreak. The radio station must be silenced, the airport must fall and the prisoners must get out of that house. If Touré is not where we think, we leave with our own men and with the prisoners. No heroics.',
        'A força prepara a aproximação à costa e os objectivos em Conacri. Balanço do assalto, da retirada e da cobertura será apresentado na verificação.': 'The force prepares its approach to the coast and the objectives in Conakry. The assessment of the assault, the withdrawal and the cover will be presented at the verification.',
        'À 01:30, os fuzileiros desembarcam, mas a resistência guineense surpreende-os na praia e nas ruas de Conacri. A central eléctrica é atingida, mas o assalto à sede do PAIGC e à casa onde estariam os prisioneiros falha; as lanchas ficam sob fogo e os MiG não levantam.': 'At 01:30, the marines land, but Guinean resistance takes them by surprise on the beach and in the streets of Conakry. The power station is hit, but the assault on PAIGC headquarters and on the house where the prisoners were held fails; the landing craft come under fire and the MiGs do not take off.',
        'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Os fuzileiros estão cercados no porto e não conseguimos chegar à casa dos prisioneiros.': 'We were supposed to have people in the streets waiting for us. There is no one. The marines are surrounded in the port and we cannot reach the prisoners’ house.',
        'Às 04:30, a força retira-se sem os prisioneiros. Oficiais e fuzileiros ficam em mãos guineenses; Sékou Touré sobrevive e o Governo, em Lisboa, nega qualquer envolvimento, mas a cobertura oficial desfaz-se de imediato.': 'At 04:30, the force withdraws without the prisoners. Officers and marines fall into Guinean hands; Sékou Touré survives and the Government in Lisbon denies any involvement, but the official cover collapses immediately.',
        'À 01:30, os fuzileiros desembarcam e entram na cidade. A central eléctrica é atingida; a sede do PAIGC e casas vizinhas são atacadas, mas as instalações do PAIGC ficam intactas. Os 26 prisioneiros são libertados com perdas pesadas; Sékou Touré sobrevive e Amílcar Cabral está fora do País.': 'At 01:30, the marines land and enter the city. The power station is hit; PAIGC headquarters and neighbouring houses are attacked, but PAIGC installations remain intact. The 26 prisoners are freed with heavy losses; Sékou Touré survives and Amílcar Cabral is out of the country.',
        'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Se ficarmos mais uma hora, os soldados de Touré cercam-nos aqui dentro e não sai nenhum.': 'We were supposed to have people in the streets waiting for us. There is no one. If we stay one more hour, Touré’s soldiers will surround us in here and none of us will get out.',
        'Às 04:30, a força retira-se com vinte e seis prisioneiros libertados e perdas pesadas. Em Lisboa, o Governo nega qualquer envolvimento e não reclama crédito público.': 'At 04:30, the force withdraws with twenty-six prisoners freed and heavy losses. In Lisbon, the Government denies any involvement and claims no public credit.',
        'À 01:30, os fuzileiros desembarcam e entram na cidade. A central eléctrica é atingida, a sede do PAIGC e casas vizinhas são atacadas, lanchas do PAIGC são destruídas no porto. Mas Sékou Touré não está onde os atacantes o procuram; Amílcar Cabral está fora do País; os MiG não levantam; a rádio não é calada; e o levantamento popular com que os exilados contavam não acontece.': 'At 01:30, the marines land and enter the city. The power station is hit, PAIGC headquarters and neighbouring houses are attacked, PAIGC landing craft are destroyed in the port. But Sékou Touré is not where the attackers are looking for him; Amílcar Cabral is out of the country; the MiGs do not take off; the radio is not silenced; and the popular uprising the exiles were counting on does not happen.',
        'Às 04:30, a força retira-se com vinte e seis prisioneiros libertados. Segundo os relatórios portugueses, três mortos e nove feridos; as estimativas de mortos guineenses variam entre cerca de cinquenta e várias centenas. Em Lisboa, o Governo nega qualquer envolvimento e não reclama crédito público.': 'At 04:30, the force withdraws with twenty-six prisoners freed. According to Portuguese reports, three dead and nine wounded; estimates of Guinean dead range from about fifty to several hundred. In Lisbon, the Government denies any involvement and claims no public credit.',
        'À 01:30, os fuzileiros desembarcam e entram na cidade. A central eléctrica é atingida, a sede do PAIGC e casas vizinhas são atacadas, lanchas do PAIGC são destruídas no porto. Sékou Touré sobrevive e Amílcar Cabral está fora do País; a rede do PAIGC em Conacri sai abalada, mas o levantamento popular com que os exilados contavam não acontece.': 'At 01:30, the marines land and enter the city. The power station is hit, PAIGC headquarters and neighbouring houses are attacked, PAIGC landing craft are destroyed in the port. Sékou Touré survives and Amílcar Cabral is out of the country; the PAIGC network in Conakry is shaken, but the popular uprising the exiles were counting on does not happen.',
        'À 01:30, os fuzileiros desembarcam e entram na cidade. Com informação reforçada e apoio estrangeiro, o assalto chega aos últimos redutos de Sékou Touré: o Presidente guineense é derrubado e uma junta militar pede negociações. A sede do PAIGC é destruída; Amílcar Cabral está fora do País; as lanchas do PAIGC são afundadas no porto; o levantamento popular com que os exilados contavam não acontece.': 'At 01:30, the marines land and enter the city. With reinforced intelligence and foreign support, the assault reaches Sékou Touré’s last strongholds: the Guinean President is overthrown and a military junta requests negotiations. PAIGC headquarters is destroyed; Amílcar Cabral is out of the country; PAIGC landing craft are sunk in the port; the popular uprising the exiles were counting on does not happen.',
        'Devíamos ter gente nas ruas à nossa espera. Não há ninguém. Se ficarmos mais uma hora, os quartéis dividem-se e cercam-nos aqui dentro.': 'We were supposed to have people in the streets waiting for us. There is no one. If we stay one more hour, the barracks split and close in on us here.',
        'Às 04:30, a força retira-se com vinte e seis prisioneiros libertados. Em Lisboa, o Governo nega qualquer envolvimento e não reclama crédito público; em Conacri, a junta pede negociações para ganhar tempo.': 'At 04:30, the force withdraws with twenty-six prisoners freed. In Lisbon, the Government denies any involvement and claims no public credit; in Conakry, the junta requests negotiations to gain time.',
      },
    },
    marverde_eco: {
      eyebrow: 'New York · Lisbon · Conakry',
      dateLabel: 'December 1970 — 1971',
      title: 'Mar Verde — what became known',
      hiddenTitle: 'Mar Verde — the reserved cover',
      coverStory: 'Official communiqué: Portugal denies any involvement; the action is attributed to Guinean oppositionists.',
      blocks: {
        'Em Conacri e em Lisboa, a fase reservada reúne os factos da noite e as versões oficiais. Balanço da cobertura e os canais de informação serão apresentados na verificação.': 'In Conakry and in Lisbon, the reserved phase gathers the facts of the night and the official versions. The assessment of the cover and the information channels will be presented at the verification.',
        'NOTAS RESERVADAS (texto ilustrativo) — registos de Conacri e contactos diplomáticos; não há comunicado público assumido neste cenário inicial.': 'RESERVED NOTES (illustrative text) — records from Conakry and diplomatic contacts; no public communiqué is assumed in this initial scenario.',
        'Os registos de Conacri e os contactos diplomáticos são organizados para a verificação; a cobertura será avaliada separadamente do resultado da operação.': 'The records from Conakry and the diplomatic contacts are organised for the verification; the cover will be assessed separately from the outcome of the operation.',
        'Em Conacri, a operação logo reconhecida como portuguesa expõe Lisboa: o regime de Sékou Touré acusa Portugal de agressão e exibe oficiais e fuzileiros capturados. A missão especial da ONU recolhe testemunhos; a 8 de dezembro, a Resolução 290 do Conselho de Segurança condena Portugal por 11 votos contra 0, com quatro abstenções — França, Espanha, Reino Unido e Estados Unidos. A 11 de dezembro, a OUA condena em Lagos.': 'In Conakry, the operation is soon recognised as Portuguese and exposes Lisbon: Sékou Touré’s regime accuses Portugal of aggression and displays captured officers and marines. The UN special mission collects witness statements; on 8 December, Security Council Resolution 290 condemns Portugal by 11 votes to 0, with four abstentions — France, Spain, the United Kingdom and the United States. On 11 December, the OAU condemns in Lagos.',
        'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português rejeita as acusações de um regime que prende e mata os seus próprios cidadãos.': 'Portugal did not organise, did not finance and did not take part in any military action in Conakry. The Portuguese Government rejects the accusations of a regime that imprisons and kills its own citizens.',
        'Em Lisboa, a cobertura oficial desfaz-se: não há crédito público para uma operação que fracassou e deixou homens em mãos guineenses; a condenação internacional é clara. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, the official cover collapses: there is no public credit for an operation that failed and left men in Guinean hands; the international condemnation is clear. What happened that night will only years later begin to be written with the name it had: Mar Verde.',
        'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. A missão especial da ONU recolhe testemunhos; a 8 de dezembro, a Resolução 290 do Conselho de Segurança condena Portugal por 11 votos contra 0, com quatro abstenções — França, Espanha, Reino Unido e Estados Unidos. A 11 de dezembro, a OUA condena em Lagos.': 'In Conakry, Sékou Touré’s regime accuses Portugal and launches a wide purge: 29 executions on 25 January 1971, 33 death sentences in absentia and 68 life sentences with hard labour. The UN special mission collects witness statements; on 8 December, Security Council Resolution 290 condemns Portugal by 11 votes to 0, with four abstentions — France, Spain, the United Kingdom and the United States. On 11 December, the OAU condemns in Lagos.',
        'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Lá fora, a condenação é clara; em Conacri, a base do PAIGC fica abalada mas não destruída. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, the official cover holds: there is no public credit for the operation, nor for the marines who were there. Abroad, the condemnation is clear; in Conakry, the PAIGC base is shaken but not destroyed. What happened that night will only years later begin to be written with the name it had: Mar Verde.',
        'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Lá fora, a condenação é clara; em Conacri, a sede e as lanchas do PAIGC foram destruídas e a rede do partido sai abalada, mas não desaparece. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, the official cover holds: there is no public credit for the operation, nor for the marines who were there. Abroad, the condemnation is clear; in Conakry, PAIGC headquarters and landing craft were destroyed and the party’s network is shaken, but does not disappear. What happened that night will only years later begin to be written with the name it had: Mar Verde.',
        'Em Conacri, a queda de Sékou Touré e a junta guineense que pede negociações mudam o tabuleiro: a URSS e Cuba exigem uma resposta e falam de guerra regional. Em Nova Iorque e em Lagos, a ONU e a OUA dividem-se e condenam a ingerência; em Lisboa, a operação é exposta e o Governo nega qualquer envolvimento sem conseguir apresentar a acção como um incidente interno guineense.': 'In Conakry, the fall of Sékou Touré and the Guinean junta requesting negotiations change the board: the USSR and Cuba demand a response and speak of regional war. In New York and in Lagos, the UN and the OAU are divided and condemn the interference; in Lisbon, the operation is exposed and the Government denies any involvement without managing to present the action as a Guinean internal incident.',
        'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português nega as acusações da junta e recusa comentar a situação interna guineense.': 'Portugal did not organise, did not finance and did not take part in any military action in Conakry. The Portuguese Government denies the junta’s accusations and refuses to comment on the Guinean internal situation.',
        'Em Lisboa, não há crédito público para a operação nem para os fuzileiros que lá estiveram; a queda de Sékou Touré e a crise aberta com a URSS e Cuba transformam Mar Verde num problema internacional. O PAIGC perde Conacri como base segura; o que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, there is no public credit for the operation or for the marines who were there; the fall of Sékou Touré and the open crisis with the USSR and Cuba turn Mar Verde into an international problem. The PAIGC loses Conakry as a safe base; what happened that night will only years later begin to be written with the name it had: Mar Verde.',
        'Em Conacri, as acusações contra Lisboa não encontram eco internacional: em Nova Iorque e em Lagos, a negação do Governo português aguenta-se sem resolução nem campanha contra Portugal.': 'In Conakry, the accusations against Lisbon find no international echo: in New York and in Lagos, the Portuguese Government’s denial holds without resolution or campaign against Portugal.',
        'Portugal não organizou, não financiou e não participou em qualquer acção militar em Conacri. O Governo português nega as acusações e exige provas.': 'Portugal did not organise, did not finance and did not take part in any military action in Conakry. The Portuguese Government denies the accusations and demands proof.',
        'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, the official cover holds: there is no public credit for the operation, nor for the marines who were there. What happened that night will only years later begin to be written with the name it had: Mar Verde.',
        'Em Conacri, o regime de Sékou Touré acusa Portugal e lança uma grande purga: 29 execuções a 25 de janeiro de 1971, 33 sentenças de morte à revelia e 68 sentenças de prisão perpétua com trabalhos forçados. As acusações guineenses não encontram eco internacional: em Nova Iorque e em Lagos, a negação de Lisboa aguenta-se sem resolução nem campanha contra Portugal.': 'In Conakry, Sékou Touré’s regime accuses Portugal and launches a wide purge: 29 executions on 25 January 1971, 33 death sentences in absentia and 68 life sentences with hard labour. The Guinean accusations find no international echo: in New York and in Lagos, Lisbon’s denial holds without resolution or campaign against Portugal.',
        'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Em Conacri, a base do PAIGC fica abalada mas não destruída; em Nova Iorque, a delegação portuguesa mantém a negação e não há qualquer campanha contra Lisboa. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, the official cover holds: there is no public credit for the operation, nor for the marines who were there. In Conakry, the PAIGC base is shaken but not destroyed; in New York, the Portuguese delegation maintains the denial and there is no campaign against Lisbon. What happened that night will only years later begin to be written with the name it had: Mar Verde.',
        'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. Em Conacri, a rede do PAIGC sai abalada; em Nova Iorque, a delegação portuguesa mantém a negação e não há qualquer campanha contra Lisboa. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, the official cover holds: there is no public credit for the operation, nor for the marines who were there. In Conakry, the PAIGC network is shaken; in New York, the Portuguese delegation maintains the denial and there is no campaign against Lisbon. What happened that night will only years later begin to be written with the name it had: Mar Verde.',
        'Em Conacri, a queda de Sékou Touré e a junta guineense que pede negociações mudam o tabuleiro: a URSS e Cuba exigem uma resposta e falam de guerra regional. As acusações da junta não encontram eco internacional: em Nova Iorque e em Lagos, a negação de Lisboa aguenta-se sem resolução nem campanha contra Portugal.': 'In Conakry, the fall of Sékou Touré and the Guinean junta requesting negotiations change the board: the USSR and Cuba demand a response and speak of regional war. The junta’s accusations find no international echo: in New York and in Lagos, Lisbon’s denial holds without resolution or campaign against Portugal.',
        'Em Lisboa, a cobertura oficial aguenta: não há crédito público para a operação, nem para os fuzileiros que lá estiveram. O PAIGC perde Conacri como base segura; em Nova Iorque, a delegação portuguesa mantém a negação e não há qualquer campanha contra Lisboa. O que se passou naquela noite só anos mais tarde começará a ser escrito com o nome que teve: Mar Verde.': 'In Lisbon, the official cover holds: there is no public credit for the operation, nor for the marines who were there. The PAIGC loses Conakry as a safe base; in New York, the Portuguese delegation maintains the denial and there is no campaign against Lisbon. What happened that night will only years later begin to be written with the name it had: Mar Verde.',
      },
    },
  },
};

export default EN_PROFILE;
