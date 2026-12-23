import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Operation Grifo — ambush in the Guileje corridor',
  commanders: {
    tinoco: { note: 'Historical commander of the AB2 company; set the ambush in the Guileje corridor, where he was mortally wounded on 28 April 1966.' },
    ferreira: { note: 'Chief of the ambush platoon according to the press of the time (a medium/low-confidence source); without the company commander, the overall reading is missing.' },
    comando_ab2: { note: 'Without the historical commander, the ambush loses depth and the evacuation of the wounded becomes slower.' },
  },
  phases: {
    grifo_emboscada: {
      title: 'The ambush in the Guileje corridor',
      progress: {
        falha: 'The PAIGC group detected the ambush early and opened fire first; the platoon was surrounded and withdrew with the captain dead and several wounded, without killing more than one guerrilla.',
        parcial: 'The ambush was set late and badly covered; two guerrillas were killed, but the PAIGC reacted and forced the platoon to withdraw with the captain gravely wounded.',
        historico: 'The AB2 platoon ambushed the PAIGC group in the Guileje corridor; three guerrillas were killed, but the PAIGC reacted with heavy machine-guns and captain Luís Tinoco de Faria died around midday. No political credit.',
        sucesso: 'With reinforced information, the ambush caught the PAIGC group in depth: the column was broken up, weapons were captured and captain Tinoco de Faria survived. A discreet result, without headlines.',
        excepcional: 'Alternate history: AB2 disrupted the PAIGC column in the Guileje without losing the commander, captured weapons and documentation and kept the corridor patrolled. No public credit: the operation remains discreet.',
      },
    },
    grifo_consequencias: {
      title: 'What remained of the Guileje',
      progress: {
        falha: 'The withdrawal under fire left the Guileje corridor exposed: the PAIGC reappears on the tracks and the pressure on Mejo increases in the following weeks.',
        parcial: 'The platoon returns to Mejo with casualties; the ambush does not change the balance in the corridor and the PAIGC continues to infiltrate via the Tenhege river.',
        historico: 'Captain Tinoco de Faria died around midday; three guerrillas killed, no ground gained and no political credit. In October BCP 12 is created and the war in Guinea continues with patrols and ambushes.',
        sucesso: 'The column hit in the ambush is slow to re-form; the Guinea command maintains discretion and uses the strike to reinforce surveillance of the corridor.',
        excepcional: 'The Guileje corridor becomes safer and PAIGC infiltrations via the Tenhege river grow rare; the operation is never claimed in public, but the Guinea command knows what it cost.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Grifo failed: ambush undone',
      outcome: 'The PAIGC group detected the ambush before entering the zone of fire and responded with heavy machine-guns. The platoon withdrew with the captain dead and several wounded, without any gain of ground. Without a statement and without credit, the operation is just one more hard bill in the Guileje corridor.',
    },
    parcial: {
      title: 'Grifo: inconclusive ambush',
      outcome: 'The ambush was set late and the PAIGC did not enter the zone of fire in full. Two guerrillas were killed, but the group reacted and the platoon withdrew with the captain gravely wounded. The Guileje corridor remains as it was and nothing is published.',
    },
    historico: {
      title: 'Grifo: 28 April 1966',
      outcome: 'On 28 April 1966, a platoon of the AB2 company ambushed in the Guileje corridor a PAIGC group infiltrating from Guinea-Conakry. The guerrillas detected the ambush and reacted with heavy machine-guns; three were killed. Captain Luís Tinoco de Faria, wounded while changing position, died around midday, and the platoon withdrew under fire to Mejo. The operation had no strategic effect and no political credit, and BCP 12 would only be created in October.',
    },
    sucesso: {
      title: 'Grifo: column broken up in the Guileje',
      outcome: 'With reinforced information, the AB2 ambush caught the PAIGC group in depth. The column was broken up, weapons and documentation were captured and captain Tinoco de Faria survived. The operation is discreet, but the Guinea command gathers the internal credit of a clean strike in the Guileje corridor.',
      press: '“PARATROOPERS DISMANTLE PAIGC COLUMN IN THE SOUTH” — A Hora Nova',
    },
    excepcional: {
      title: 'Grifo: the corridor cleaned',
      outcome: 'Alternate history: AB2 disrupted the PAIGC column in the Guileje corridor, captured weapons and documentation and kept the commander alive. Infiltrations via the Tenhege river grow rare and the corridor becomes safer. Without international headlines, but with credit among the Army and the Lisbon press.',
      press: '“GUILEJE CORRIDOR: PAIGC LOSES COLUMN AND WEAPONS” — A Hora Nova',
    },
  },
  scenes: {
    grifo_emboscada: {
      eyebrow: 'Guinea · Guileje corridor',
      dateLabel: '28 April 1966',
      title: 'Grifo — the Guileje ambush',
      blocks: {
        '28 de Abril de 1966, madrugada. Pelas 00:30, um pelotão da companhia de pára-quedistas AB2, da Esquadra de Defesa Mista, sai da base de Mejo e instala uma emboscada no corredor do Guileje, junto ao Rio Tenhege, no sul da Guiné. A companhia é comandada pelo capitão pára-quedista Luís Tinoco de Faria. O objectivo é emboscar um grupo do PAIGC que se infiltra a partir da Guiné-Conacri. O BCP 12 ainda não existe: só será criado em Outubro de 1966.': '28 April 1966, before dawn. At 00:30, a platoon of the AB2 paratroop company, of the Mixed Defence Squadron, leaves the Mejo base and sets an ambush in the Guileje corridor, by the Tenhege river, in southern Guinea. The company is commanded by paratroop captain Luís Tinoco de Faria. The objective is to ambush a PAIGC group infiltrating from Guinea-Conakry. BCP 12 does not exist yet: it will only be created in October 1966.',
        'Ninguém dispara antes de os ter a jeito. O capitão quer o grupo inteiro dentro da zona de fogo — e depois recuar em ordem, sem deixar ninguém para trás.': 'No one fires before we have them where we want them. The captain wants the whole group inside the zone of fire — and then to pull back in order, leaving no one behind.',
        'Perto das 10:00, um grupo do PAIGC aproxima-se, deteta a emboscada e abre fogo de reconhecimento. Os pára-quedistas respondem e abatem três guerrilheiros. A reacção é rápida e bem dirigida: metralhadoras pesadas varrem o mato em tiro rasante. O capitão Tinoco de Faria é atingido quando muda de posição e fica gravemente ferido. O pelotão combate em retirada, a transportar os feridos, e é emboscado outra vez junto ao Rio Tenhege. O capitão morre perto do meio-dia.': 'Around 10:00, a PAIGC group approaches, detects the ambush and opens fire with a reconnaissance burst. The paratroopers respond and kill three guerrillas. The reaction is quick and well directed: heavy machine-guns sweep the bush with grazing fire. Captain Tinoco de Faria is hit when he changes position and is gravely wounded. The platoon fights while withdrawing, carrying the wounded, and is ambushed again by the Tenhege river. The captain dies around midday.',
        'Parte de ocorrência (síntese): um oficial português morto; três guerrilheiros abatidos; retirada sob fogo para Mejo; missão sem efeito estratégico; sem comunicado público.': 'Occurrence report (synthesis): one Portuguese officer dead; three guerrillas killed; withdrawal under fire to Mejo; mission without strategic effect; no public statement.',
        'Grifo não é apresentada em Lisboa nem celebrada nos quartéis: a emboscada não correu como planeado e custou a vida a um capitão. A companhia AB2 regressa a Mejo com os feridos e os mortos; do lado do PAIGC ficam três guerrilheiros abatidos. Os veteranos guardam a lição: disciplina de fogo, reconhecimento rápido e capacidade de contra-atacar.': 'Grifo is not presented in Lisbon or celebrated in the barracks: the ambush did not go as planned and cost the life of a captain. The AB2 company returns to Mejo with the wounded and the dead; on the PAIGC side, three guerrillas lie dead. The veterans keep the lesson: fire discipline, quick reconnaissance and the ability to counter-attack.',
      },
    },
    grifo_consequencias: {
      eyebrow: 'Guinea · Mejo, Guileje and Bissau',
      dateLabel: 'April — December 1966',
      title: 'Grifo — what remained of the Guileje',
      blocks: {
        'Abril de 1966. O pelotão regressa a Mejo com o corpo do capitão Tinoco de Faria e os feridos da emboscada. Em Bissau, o comando da Guiné faz o balanço: três guerrilheiros abatidos, um oficial morto, nenhum ganho de terreno e nenhum crédito político. A operação fica nos arquivos, sem comunicado público.': 'April 1966. The platoon returns to Mejo with the body of captain Tinoco de Faria and the wounded of the ambush. In Bissau, the Guinea command takes stock: three guerrillas killed, one officer dead, no ground gained and no political credit. The operation stays in the archives, without a public statement.',
        'O capitão morreu porque a emboscada não tinha profundidade: quando o PAIGC percebeu que estávamos ali, veio-nos buscar com metralhadoras pesadas. Da próxima vez, ou temos mais homens e helicópteros para evacuar, ou não montamos emboscada a três horas da base.': 'The captain died because the ambush had no depth: when the PAIGC realised we were there, it came to fetch us with heavy machine-guns. Next time, either we have more men and helicopters to evacuate, or we do not set an ambush three hours from the base.',
        'A 20 de Outubro de 1966, já depois de Grifo, é criado o Batalhão de Caçadores Pára-quedistas n.º 12, que chega à Guiné em Dezembro. A guerra no sul continua com patrulhas, quadrícula e emboscadas; o PAIGC mantém a pressão sobre Guileje, Cacine e a fronteira.': 'On 20 October 1966, already after Grifo, the 12th Paratroop Light Infantry Battalion is created, reaching Guinea in December. The war in the south continues with patrols, the grid and ambushes; the PAIGC keeps the pressure on Guileje, Cacine and the border.',
        'Grifo entra na memória da companhia como uma das operações mais duras do corredor: o PAIGC não fugiu ao primeiro tiro e obrigou os pára-quedistas a combater em retirada. Sem crédito político, sem manchete, sem terreno ganho — só a lição.': 'Grifo enters the memory of the company as one of the hardest operations of the corridor: the PAIGC did not flee at the first shot and forced the paratroopers to fight while withdrawing. Without political credit, without a headline, without ground gained — only the lesson.',
      },
    },
  },
};

export default EN_PROFILE;
