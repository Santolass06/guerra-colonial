import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Marine raid on UPA bases',
  commanders: {
    dfe1: { note: 'Created in October 1961 and arrived in Luanda on 10 November; specialised in amphibious and river assaults.' },
    comando_especial: { note: 'In 1961–62 there were still no units with the designation “Comandos”; that designation only appears in 1963, with CI 25, at Quibala.' },
    forca_aerea: { note: 'Aviation gives fire support and heliborne transport, but does not hold the objective on the ground.' },
  },
  phases: {
    comandos_assalto: {
      title: 'Landing and assault on the camp',
      progress: {
        falha: 'The landing is detected and the camp is empty; the marines withdraw under fire with no materiel and no prisoners.',
        parcial: 'The camp is hit, but the UPA reacts in time and part of the men escape through the bush with weapons and documents.',
        historico: 'DFE 1 marines land at night near Ambriz and assault a UPA camp inland; they capture weapons and documentation, but most of the guerrillas disperse into the bush and there are civilians caught in the fire.',
        sucesso: 'The assault is quick and clean: the camp is taken, weapons and documents are captured and no civilian casualties are recorded.',
        excepcional: 'Alternate history: the raid dismantles the UPA network in the sector, captures chiefs and documentation without civilian casualties and the withdrawal is made without a single Portuguese casualty.',
      },
    },
    comandos_batida: {
      title: 'Sweep and ambushes on the escape routes',
      progress: {
        falha: 'Without guides or reinforcements, the sweep loses itself in the bush; the UPA reoccupies the camp days later and the operation leaves no trace.',
        parcial: 'The sweep finds tracks and some abandoned materiel, but the guerrillas have already crossed the border or taken refuge in the sanzalas.',
        historico: 'In the following days, patrols and ambushes on the escape routes catch some isolated groups and recover materiel; the UPA disperses and settles again in another camp. The operation is discreet and there is no public statement.',
        sucesso: 'The ambushes on the escape routes close the withdrawal: the UPA loses men and materiel and takes weeks to reorganise in the sector.',
        excepcional: 'Alternate history: the sweep and the ambushes catch the fleeing groups and disrupt the local UPA network; the operation ends in silence, without civilian casualties and without echo in the press.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Raid failed',
      outcome: 'The landing is detected and the camp is empty; the marines withdraw under fire with no materiel and no prisoners. The operation remains silent, but the cost in men and ammunition weighs on the command.',
    },
    parcial: {
      title: 'Camp taken, UPA dispersed',
      outcome: 'The marines take the camp and capture some materiel, but the UPA reacts in time and disperses through the bush. The discreet operation brings no public credit and the command asks whether the risk was worth it.',
    },
    historico: {
      title: 'Marines: raid in the North',
      outcome: 'DFE 1 marines land at night near Ambriz and assault a UPA camp inland. They capture weapons and documentation, disperse the guerrillas and withdraw before dawn; there are civilian casualties in the area and no public statement. The operation is discreet: there is no political credit and no echo in the press.',
    },
    sucesso: {
      title: 'Marines: clean assault',
      outcome: 'The assault is quick and clean: the camp is taken with weapons, documents and prisoners, without civilian casualties and with a safe withdrawal. The operation remains discreet, but in military circles and among the settlers of the North the news runs that the marines know where to strike.',
      press: '“MARINES DISMANTLE UPA BASE IN THE NORTH” — A Hora Nova',
    },
    excepcional: {
      title: 'Marines: the UPA network disrupted',
      outcome: 'Alternate history: the raid captures the chiefs and the documentation of the UPA network in the sector, without civilian casualties and without a single Portuguese casualty. The operation ends in silence; for weeks, the UPA cannot reorganise in the North.',
      press: '“RAID IN THE NORTH: UPA NETWORK DISRUPTED” — A Hora Nova',
    },
  },
  scenes: {
    comandos_assalto: {
      eyebrow: 'Angola · North, near Ambriz (representative scheme)',
      dateLabel: '1961–1962',
      title: 'Marines — the raid',
      blocks: {
        'Novembro de 1961. O Destacamento de Fuzileiros Especiais n.º 1 chegou a Luanda a 10 de Novembro, depois de criado em Outubro. Nos meses seguintes, lanchas e botes levam pequenos destacamentos ao longo da costa, de noite, para assaltar acampamentos da UPA no interior. Esta acção é representativa dos golpes de mão de fuzileiros em 1961–62; não corresponde a uma única operação documentada. Em 1961–62 ainda não existiam unidades com o nome «Comandos»: essa designação só aparece em 1963, com o CI 25, na Quibala.': 'November 1961. The Special Marine Detachment No. 1 (DFE 1) reached Luanda on 10 November, after being created in October. In the following months, launches and boats take small detachments along the coast, at night, to assault UPA camps inland. This action is representative of the marine raids of 1961–62; it does not correspond to a single documented operation. In 1961–62 there were still no units with the name “Comandos”: that designation only appears in 1963, with CI 25, at Quibala.',
        'Desembarcamos em silêncio e voltamos antes do sol. O acampamento fica a duas horas de mata; quem fizer fogo antes da hora avisa a UPA e o resto é emboscada.': 'We land in silence and return before sunrise. The camp is two hours through the bush; whoever fires early warns the UPA and the rest is an ambush.',
        'O golpe de mão é a arma dos pequenos números: surpresa, velocidade e uma retirada limpa. Os fuzileiros levam armas ligeiras, granadas e rádio; a Força Aérea fica de sobreaviso, com PV-2 e T-6 prontos a intervir, e os helicópteros Alouette podem retirar feridos se o terreno deixar.': 'The raid is the weapon of small numbers: surprise, speed and a clean withdrawal. The marines carry light weapons, grenades and radio; the Air Force stays on standby, with PV-2 and T-6 ready to intervene, and the Alouette helicopters can evacuate the wounded if the terrain allows.',
        'O acampamento está na clareira, mas há sanzalas a duzentos passos. Se atirarem para as cabanas, acertam em gente que não tem culpa da guerra.': 'The camp is in the clearing, but there are sanzalas two hundred paces away. If you fire at the huts, you hit people who are not to blame for the war.',
        'Ao amanhecer, os fuzileiros entram no acampamento. Capturam armas e documentação; a UPA dispersa-se na mata. As bases da UPA ficam muitas vezes junto de povoações, e os relatórios portugueses falam de baixas civis que a operação não conseguiu evitar.': 'At dawn, the marines enter the camp. They capture weapons and documentation; the UPA disperses into the bush. UPA bases are often close to villages, and Portuguese reports speak of civilian casualties that the operation could not avoid.',
      },
    },
    comandos_batida: {
      eyebrow: 'Angola · Dembos and the roads of the North',
      dateLabel: '1962',
      title: 'Marines — the sweep',
      blocks: {
        'Nos dias seguintes à acção, os fuzileiros e as guarnições vizinhas batem as picadas e as vias de fuga. Não há comunicado público: em Lisboa, estas operações fazem-se em silêncio, longe dos jornais e dos discursos.': 'In the days following the action, the marines and the neighbouring garrisons sweep the tracks and the escape routes. There is no public statement: in Lisbon, these operations are done in silence, far from the newspapers and the speeches.',
        'Encontrámos rastos a sair da clareira em direcção ao rio. Se não os seguirmos hoje, amanhã já estão noutra sanzala e nós voltamos a atacar um acampamento vazio.': 'We found tracks leaving the clearing towards the river. If we do not follow them today, tomorrow they will be in another sanzala and we will attack an empty camp again.',
        'RELATÓRIO RESERVADO — GOLPE DE MÃO (texto ilustrativo). Acampamento atingido; armas e documentação capturadas; prisioneiros: 2. Baixas civis confirmadas na área: 3. Comunicado público: nenhum. Observações: a UPA dispersou-se; recomenda-se batida nas vias de fuga e vigilância das sanzalas vizinhas.': 'CONFIDENTIAL REPORT — RAID (illustrative text). Camp hit; weapons and documentation captured; prisoners: 2. Civilian casualties confirmed in the area: 3. Public statement: none. Notes: the UPA has dispersed; a sweep of the escape routes and surveillance of the neighbouring sanzalas is recommended.',
        'As emboscadas nas vias de fuga apanham grupos isolados e recuperam armas e mantimentos; a maior parte dos guerrilheiros dispersa-se e volta a instalar-se mais longe. Em 1962, o Exército cria o Centro de Instrução de Zemba, embrião das futuras forças especiais. O golpe de mão não decide a guerra: ganha tempo, material e alguns mapas — e paga-se em baixas civis que ninguém conta nos comunicados.': 'The ambushes on the escape routes catch isolated groups and recover weapons and supplies; most of the guerrillas disperse and settle again further away. In 1962 the Army creates the Zemba Instruction Centre, the forerunner of the future special forces. The raid does not decide the war: it gains time, materiel and some maps — and is paid for in civilian casualties that no one counts in the communiqués.',
        'Trouxemos documentos, armas e dois prisioneiros. Não trouxemos o acampamento: quando voltarmos, já lá não está ninguém. Esta guerra é assim — quem chega tarde encontra cinza.': 'We brought documents, weapons and two prisoners. We did not bring the camp: when we return, there will be no one there. This war is like that — whoever arrives late finds ashes.',
      },
    },
  },
};

export default EN_PROFILE;
