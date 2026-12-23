import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Operation Marosca — reprisal in Tete',
  coverStory: 'No public communiqué: a mopping-up action in Tete is said to have killed 20 FRELIMO guerrillas; the Government does not comment and there is no record of civilian casualties.',
  commanders: {
    videira: { note: 'Commander of the ZOT in December 1972; he had warned about misconduct by the troops. He was removed in August 1973 for «negligência investigadora». The cover-up and the information leak weigh on the command.' },
    comando_zot: { note: 'Faceless collective command: less political protection and greater risk of information leakage.' },
  },
  coverOptions: {
    sem_comunicado: {
      label: 'No public communiqué: 20 guerrillas dead',
      note: 'The historical version: an internal report speaks of 20 guerrillas killed, with no weapons and no prisoners; nothing is published.',
    },
    rotina: {
      label: 'Routine action: patrol and bombing of the machambas',
      note: 'A routine story does not explain helicopters, three villages and missionaries on the spot; the risk of leakage rises.',
    },
    negacao: {
      label: 'Total denial: Lisbon and Tete refuse to comment',
      note: 'Silence buys time and lowers the immediate risk, but turns the cover-up into the news when the case breaks.',
    },
  },
  phases: {
    marosca_represalia: {
      title: 'The dawn of 16 December',
      progress: {
        falha: 'The action failed before reaching the villages: Raimundo was not there and there was no massacre, but the operation was immediately exposed and the cover-up did not hold.',
        parcial: 'The action reached only one of the villages and did not find Raimundo; the number of victims is lower (63 dead according to the future inquiry), but the cover-up begins to crack before its time.',
        historico: 'On 16 December 1972, the 6th Commando Company attacked Wiriyamu, Chawola and Joawo; there were no guerrillas or weapons. The first report speaks of 20 guerrillas dead; estimates of civilian victims vary between 63 and about 400. The official cover remains in place in Lisbon.',
        sucesso: 'Alternate history: the intelligence was good and the operation was surgical — Raimundo was captured in a FRELIMO camp, with no civilian casualties in the neighbouring villages. The operation is exposed externally, but without massacre; the official cover cannot erase the fact.',
        excepcional: 'Alternate history: Raimundo is captured alive, with FRELIMO maps and documentation in Tete, without a single civilian dead. FRELIMO’s network in the district is dismantled; the operation is exposed and the regime obtains no public credit.',
      },
      progressHidden: {
        falha: 'The operation is aborted before reaching the villages; Raimundo is not found. The internal result records the failure and keeps the reserved cover.',
        parcial: 'The operation reaches only one village and does not find Raimundo; the internal result is smaller. The reserved cover remains for now, without public credit.',
        historico: 'On 16 December 1972, the 6th Commando Company attacks Wiriyamu, Chawola and Joawo; the facts and the victims are recorded in the reserved chain. The official cover remains for now, without public credit.',
        sucesso: 'Alternate history: the intelligence was good and the operation was surgical — Raimundo was captured without civilian casualties. The reserved cover remains and there is no public credit.',
        excepcional: 'Alternate history: Raimundo is captured alive and FRELIMO’s network in the district is dismantled, without civilian victims. The reserved cover remains and there is no public credit.',
      },
    },
    marosca_exposicao: {
      title: 'The exposure and the inquiry',
      hiddenTitle: 'The reserved cover',
      progress: {
        falha: 'The exposure is immediate: the failed action enters the reports and the foreign press; there is no public credit and no possible cover.',
        parcial: 'The internal inquiry opens earlier and speaks of 63 dead; on 10 July 1973, The Times publishes the missionaries’ allegations. The official cover falls abroad and International recedes 1.2.',
        historico: 'On 10 July 1973, The Times publishes «Portuguese massacre reported by priests» (about 400 dead), days before Caetano’s visit to London. The Wiriyamu scandal dominates the international press; the UN creates a commission of inquiry in December; no one responsible is tried. International −1.2.',
        sucesso: 'The clean capture of Raimundo becomes known externally: there is no massacre, but the operation is exposed and the official denial cannot erase the fact. There is no political credit.',
        excepcional: 'The capture of Raimundo and the dismantling of the network become known externally, without civilian victims; the operation is exposed and the regime obtains no international price.',
      },
      progressHidden: {
        falha: 'The failure is recorded in the reserved chain and the cover remains for now.',
        parcial: 'The partial result remains in the reserved chain; the cover remains for now, without public credit.',
        historico: 'The historical facts remain in the reserved chain; the official cover remains for now, without public credit.',
        sucesso: 'The clean capture of Raimundo remains reserved, without civilian casualties; the cover remains and there is no public credit.',
        excepcional: 'The dismantling of the network remains reserved, without civilian victims; the cover remains and there is no public credit.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Marosca failed',
      outcome: 'Alternate history: the action is detected before reaching the villages or reduces to an incident without a target. Raimundo is not found and there is no massacre, but the operation is immediately exposed; the Tete command and the Army pay for the scandal and the official cover does not hold.',
      outcomeHidden: 'Alternate history: the operation is aborted before reaching the villages; Raimundo is not found. The internal result records the failure and the reserved cover remains for now.',
    },
    parcial: {
      title: 'Partial Marosca: one village, 63 dead',
      outcome: 'Alternate history: the action reaches only one of the villages and does not find Raimundo. The number of victims is lower — 63 dead, according to the Portuguese inquiry — but the cover-up cracks earlier and the case reaches the foreign press in July 1973. The local gain is minimal and the international price remains.',
      outcomeHidden: 'Alternate history: the operation reaches only one village and does not find Raimundo. The internal record keeps the reserved cover for now, without public credit.',
    },
    historico: {
      title: 'Marosca: Wiriyamu and the cover-up',
      outcome: 'On 16 December 1972, the 6th Commando Company attacks Wiriyamu, Chawola and Joawo in search of Raimundo. It finds no guerrillas or weapons: the inhabitants of the three villages are killed and the first report speaks of 20 guerrillas killed. Victim estimates vary between 63 (Portuguese inquiry) and about 400 (missionaries); Dhada identifies 385 named victims. The cover-up lasts until 10 July 1973, when The Times publishes the missionaries’ allegations, days before Caetano’s visit to London. In December, the UN creates a commission of inquiry; no one is tried. The operation is secret: there is no public credit and the international scandal arrives in 1973 (International −1.2).',
      outcomeHidden: 'On 16 December 1972, the 6th Commando Company attacks Wiriyamu, Chawola and Joawo in search of Raimundo. It finds no guerrillas or weapons: the inhabitants of the three villages are killed and the internal reports record the victims. The official cover remains for now; there is no public credit.',
    },
    sucesso: {
      title: 'Marosca: Raimundo captured without massacre',
      outcome: 'Alternate history: the PIDE/DGS intelligence was right and the operation was surgical. Raimundo is captured in a FRELIMO camp, without civilian casualties in Wiriyamu, Chawola or Joawo. The operation is exposed externally, without massacre; the official cover cannot erase the fact. FRELIMO loses a commander in the district, but the war in Tete continues.',
      outcomeHidden: 'Alternate history: the PIDE/DGS intelligence was right and the operation was surgical. Raimundo is captured in a FRELIMO camp, without civilian casualties in Wiriyamu, Chawola or Joawo. The reserved cover remains and there is no public credit. FRELIMO loses a commander in the district, but the war in Tete continues.',
    },
    excepcional: {
      title: 'Marosca: the Tete network dismantled',
      outcome: 'Alternate history: Raimundo is captured alive, with FRELIMO maps, contacts and documentation in Tete, and no civilian is killed. FRELIMO’s network in the district is dismantled; the operation is exposed externally and the regime obtains no public credit. An alternative victory that History did not know.',
      outcomeHidden: 'Alternate history: Raimundo is captured alive, with FRELIMO maps, contacts and documentation in Tete, and no civilian is killed. FRELIMO’s network in the district is dismantled; the reserved cover remains and there is no public credit. An alternative victory that History did not know.',
    },
  },
  scenes: {
    marosca_represalia: {
      eyebrow: 'Mozambique · Tete',
      dateLabel: '16 December 1972',
      title: 'Marosca — the dawn in Tete',
      coverStory: 'No public communiqué: a mopping-up action in Tete is said to have killed 20 FRELIMO guerrillas; the Government does not comment.',
      blocks: {
        '16 de Dezembro de 1972, madrugada. A Zona Operacional de Tete prepara o helicóptero para Wiriyamu, Chawola e Joawo, depois de informações da PIDE/DGS sobre Raimundo. A missão é confiada à 6.ª Companhia de Comandos, cem a cento e vinte homens sob um alferes interino; os objectivos ficam registados para a verificação.': '16 December 1972, dawn. The Tete Operational Zone prepares the helicopter for Wiriyamu, Chawola and Joawo, after PIDE/DGS information about Raimundo. The mission is entrusted to the 6th Commando Company, 100 to 120 men under an acting second lieutenant; the objectives are recorded for verification.',
        'RELATÓRIO DE PLANEAMENTO (16 de Dezembro de 1972) — objectivo de capturar ou eliminar Raimundo; balanço da acção fica reservado ao fecho da operação.': 'PLANNING REPORT (16 December 1972) — objective of capturing or eliminating Raimundo; the balance of the action remains reserved for the close of the operation.',
        'ORDEM OPERACIONAL (texto ilustrativo) — helicóptero de Tete para Wiriyamu, Chawola e Joawo; força da 6.ª Companhia de Comandos e cadeia de comando reservada.': 'OPERATIONAL ORDER (illustrative text) — helicopter from Tete to Wiriyamu, Chawola and Joawo; strength of the 6th Commando Company and reserved command chain.',
        '16 de Dezembro de 1972, madrugada. A Zona Operacional de Tete lança uma acção de helicóptero contra três povoações a sul da cidade — Wiriyamu, Chawola e Joawo — depois de informações da PIDE/DGS de que o comandante da FRELIMO Raimundo passaria ali a noite. A missão é confiada à 6.ª Companhia de Comandos, cem a cento e vinte homens sob um alferes miliciano interino. O objectivo escrito é capturar ou eliminar Raimundo e cerca de trezentos guerrilheiros.': '16 December 1972, dawn. The Tete Operational Zone launches a helicopter action against three villages south of the city — Wiriyamu, Chawola and Joawo — after PIDE/DGS information that FRELIMO commander Raimundo would spend the night there. The mission is entrusted to the 6th Commando Company, 100 to 120 men under an acting militia second lieutenant. The written objective is to capture or eliminate Raimundo and about 300 guerrillas.',
        'Relatório inicial da operação (16 de Dezembro de 1972) — síntese: «20 guerrilheiros mortos»; sem armas apreendidas, sem prisioneiros e sem referência a baixas civis.': 'Initial operation report (16 December 1972) — summary: «20 guerrilheiros mortos»; no weapons captured, no prisoners and no reference to civilian casualties.',
        'Não há guerrilheiros nem armas nas povoações. Os habitantes de Wiriyamu, Chawola e Joawo — homens, mulheres e crianças desarmados — são mortos. O número exacto nunca será estabelecido: o inquérito português falará de 63 mortos; a Cruz Vermelha de cerca de 150; missionários e jornalistas estrangeiros de cerca de 400; o historiador Mustafah Dhada identifica 385 vítimas nomeadas, de 216 famílias.': 'There are no guerrillas or weapons in the villages. The inhabitants of Wiriyamu, Chawola and Joawo — disarmed men, women and children — are killed. The exact number will never be established: the Portuguese inquiry will speak of 63 dead; the Red Cross of about 150; foreign missionaries and journalists of about 400; the historian Mustafah Dhada identifies 385 named victims, from 216 families.',
        'Memorando da delegação da PIDE/DGS em Tete (2 de Janeiro de 1973, síntese): «cerca de 100 civis mortos»; assunto reservado, sem comunicação ao exterior.': 'Memorandum of the PIDE/DGS delegation in Tete (2 January 1973, summary): «cerca de 100 civis mortos»; reserved matter, without communication abroad.',
        'Os missionários de Burgos recolhem em Tete o testemunho dos sobreviventes — um deles tratado no seu hospital — e fazem-no chegar ao bispo de Tete. Nos meses seguintes, os inquéritos sucedem-se: uma investigação guiada pela PIDE/DGS não encontra corpos; o inquérito do comandante-chefe Kaúlza de Arriaga, concluído em Maio de 1973, fala de 63 mortos e de um «incidente infeliz e corrente na guerra», sem culpados. Em Lisboa nada é publicado: a versão oficial continua a ser a de uma acção de limpeza contra guerrilheiros.': 'The Burgos missionaries gather in Tete the testimony of the survivors — one of them treated in their hospital — and pass it on to the bishop of Tete. In the following months, the inquiries follow one another: an investigation guided by the PIDE/DGS finds no bodies; the inquiry of commander-in-chief Kaúlza de Arriaga, concluded in May 1973, speaks of 63 dead and of an «incidente infeliz e corrente na guerra», without culprits. In Lisbon nothing is published: the official version continues to be that of a mopping-up action against guerrillas.',
      },
    },
    marosca_exposicao: {
      eyebrow: 'London · Tete · New York',
      dateLabel: '10 July 1973 — 22 November 1974',
      title: 'Marosca — what became known in London',
      hiddenTitle: 'Marosca — the reserved cover',
      coverStory: 'No public communiqué: a mopping-up action in Tete is said to have killed 20 FRELIMO guerrillas; the Government does not comment.',
      blocks: {
        'A fase de Tete mantém os factos de Wiriyamu, Chawola e Joawo na cadeia reservada de comando. A versão oficial e o estado da cobertura serão apresentados na verificação da operação.': 'The Tete phase keeps the facts of Wiriyamu, Chawola and Joawo in the reserved command chain. The official version and the state of the cover will be presented at the verification of the operation.',
        'NOTAS DE COBERTURA (texto ilustrativo) — registos internos de Tete e contactos com Lisboa; não há comunicado público assumido neste cenário inicial.': 'COVER NOTES (illustrative text) — internal records of Tete and contacts with Lisbon; no public communiqué is assumed in this initial scenario.',
        'Os registos internos de Tete e os contactos com Lisboa são organizados para a verificação; nenhum comunicado público é dado como confirmado.': 'The internal records of Tete and the contacts with Lisbon are organised for the verification; no public communiqué is given as confirmed.',
        'The Times (Londres), 10 de Julho de 1973, primeira página: «Portuguese massacre reported by priests». Adrian Hastings, com base nos relatos dos missionários de Burgos, noticia cerca de 400 mortos em Wiriyamu, Chawola e Joawo. As estimativas variam entre 63 (inquérito português) e cerca de 400; Dhada identifica 385 vítimas nomeadas, de 216 famílias. No mesmo dia, a Câmara dos Comuns debate o caso de urgência.': 'The Times (London), 10 July 1973, front page: «Portuguese massacre reported by priests». Adrian Hastings, on the basis of the Burgos missionaries’ accounts, reports about 400 dead in Wiriyamu, Chawola and Joawo. Estimates vary between 63 (Portuguese inquiry) and about 400; Dhada identifies 385 named victims, from 216 families. On the same day, the House of Commons debates the case urgently.',
        'Faltam dias para a visita oficial de Marcelo Caetano a Londres, de 16 a 19 de Julho. A imprensa britânica, americana e europeia dá o caso em primeira página; em Londres há manifestações em frente à embaixada portuguesa. Lisboa nega e fala de campanha de descrédito; as autoridades chegam a encenar uma visita a um local alternativo, «Williamo», para jornalistas.': 'Days remain before Marcelo Caetano’s official visit to London, from 16 to 19 July. The British, American and European press gives the case front-page coverage; in London there are demonstrations in front of the Portuguese embassy. Lisbon denies and speaks of a discredit campaign; the authorities even stage a visit to an alternative location, «Williamo», for journalists.',
        'Telegrama da embaixada de Portugal em Londres (texto ilustrativo; síntese): «A imprensa britânica dá grande destaque às acusações de massacre em Tete. A visita do Presidente do Conselho fica marcada por protestos e por perguntas sobre Wiriyamu.»': 'Telegram from the Portuguese embassy in London (illustrative text; synthesis): “The British press gives prominent coverage to the allegations of a massacre in Tete. The President of the Council’s visit is marked by protests and questions about Wiriyamu.”',
        'Em Agosto de 1973, o Ministério da Defesa admite «actos reprováveis» de alguns soldados; um novo inquérito é ordenado e fica inconclusivo. O coronel Armindo Videira, comandante da ZOT, é afastado por «negligência investigadora», e Kaúlza de Arriaga é exonerado. A 12 de Dezembro, a Assembleia-Geral da ONU aprova a Resolução 3114 (XXVIII) e cria uma comissão de inquérito de cinco países; o relatório, de 22 de Novembro de 1974, conclui que houve atrocidades em Chawola, Joawo e Wiriyamu, por forças de cujo comportamento o Governo colonial era responsável. Portugal não coopera e ninguém é julgado.': 'In August 1973, the Ministry of Defence admits «actos reprováveis» by some soldiers; a new inquiry is ordered and remains inconclusive. Colonel Armindo Videira, commander of the ZOT, is removed for «negligência investigadora», and Kaúlza de Arriaga is dismissed. On 12 December, the UN General Assembly approves Resolution 3114 (XXVIII) and creates a five-country commission of inquiry; the report, of 22 November 1974, concludes that there were atrocities in Chawola, Joawo and Wiriyamu, by forces whose behaviour the colonial Government was responsible for. Portugal does not cooperate and no one is tried.',
        'A cobertura oficial aguentou em Lisboa, mas caiu lá fora. Wiriyamu torna-se, em poucos meses, o nome que o Estado português nunca conseguirá apagar; nenhum responsável chega a ser julgado.': 'The official cover held in Lisbon, but fell abroad. Wiriyamu becomes, within a few months, the name the Portuguese State will never manage to erase; no one responsible is ever tried.',
      },
    },
  },
};

export default EN_PROFILE;
