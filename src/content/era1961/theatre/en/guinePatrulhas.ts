import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Naval and river patrols in Guinea',
  commanders: {
    esquadrilha: { note: 'Generic Navy command in Guinea; there is no naval commander named in the sources. The launches and the embarked marines are the principal means of patrolling the rivers and rice flats.' },
    dfe2: { note: 'It arrived by air in June 1962; the first marines wounded at the end of December 1962. Without the flotilla, the landings and the searches in the rice flats are limited.' },
    comando_terrestre: { note: 'The garrisons hold Bissau, Catió and Cacine; without launches and marines, the rivers and rice flats are left unpatrolled.' },
  },
  phases: {
    guine_rios: {
      title: 'Southern rivers',
      progress: {
        falha: 'The launches stay in dock for lack of fuel and escort; the PAIGC crosses the southern rivers and attacks Tite without meeting patrols.',
        parcial: 'Some launches patrol the Geba and the Catió coast, but the Cacine and Corubal rice flats are left uncovered and the PAIGC passes by night.',
        historico: 'After the attack on Tite (23 January), launches of the Guinea Squadron and DFE 2 marines patrol the Geba, the Corubal and the Catió–Cacine coast; they escort convoys and land in rice flats, but do not close the rivers.',
        sucesso: 'The launches and the marines cover the main channels of the South, escort convoys without losses and force the PAIGC to cross further out and by night.',
        excepcional: 'Alternate history: the flotilla and DFE 2 dominate the southern rivers and the rice flats; the PAIGC loses boats, rice and links with Conakry, and the Catió and Cacine garrisons breathe.',
      },
    },
    guine_bolanhas: {
      title: 'Rice flats and Cacheu/Geba',
      progress: {
        falha: 'The rice-flat patrols disperse and the marines are ambushed in the channels; the PAIGC freely uses the Cacheu and the Geba again.',
        parcial: 'The launches patrol the Cacheu and the Geba by day, but at night the PAIGC canoes go on passing and the rice flats are left unwatched.',
        historico: 'Between May and December, the LFG/LFP/LDM launches and the marines patrol the Cacheu, the Geba and the rice flats; in November, the Trevo, Seta and Lima actions raise the flag again at Darsalame. Control of the rice flats improves, but the tides and the open border limit everything.',
        sucesso: 'The patrols cover the Cacheu, the Geba and the rice flats during the harvest; the Trevo, Seta and Lima actions clear Darsalame and the convoys pass without reinforced escort.',
        excepcional: 'Alternate history: the rice flats and the rivers of the North and Centre come under firm control; the PAIGC canoes grow rare and the rice-flat population returns to harvesting and selling rice in the Bissau markets.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Patrols failed: rivers open',
      outcome: 'The launches stay moored for lack of fuel, escort and coordination; the PAIGC crosses the southern rivers and attacks Tite without meeting patrols. The Catió and Cacine garrisons are left isolated and the Army loses men and materiel in badly prepared landings.',
      press: '“GUINEA: LAUNCHES RETURN TO DOCK WITHOUT PATROLLING THE RIVERS” — A Hora Nova',
    },
    parcial: {
      title: 'Patrols half-way',
      outcome: 'Some launches patrol the Geba and the Catió coast, but the Cacine and Corubal rice flats are left uncovered. The PAIGC passes by night, burns rice paddies and keeps the pressure on the southern posts; control of the rivers improves little and the support of the populations suffers from the searches and the destroyed canoes.',
      press: '“GUINEA: RIVER PATROLS COVER ONLY PART OF THE RIVERS” — A Hora Nova',
    },
    historico: {
      title: 'Naval and river patrols in Guinea',
      outcome: 'In 1963, after the PAIGC attack on Tite (23 January), the launches of the Guinea Squadron (LFG, LFP and LDM) and the DFE 2 marines — arrived in June 1962 — patrol the Cacheu, the Geba, the Corubal and the southern rice flats, escort convoys and land at Catió, Cacine and Bissau. In November, the Trevo, Seta and Lima actions raise the flag again at Darsalame. The patrols protect navigation and the posts and push back the growth of the guerrilla, but the tides, the open border and the searches of canoes and rice paddies leave the PAIGC free to expand in the Centre and the South; the rice-flat population pays for the coercion of the searches.',
      press: '“GUINEA: NAVY AND MARINES PATROL THE RIVERS AND THE RICE FLATS” — A Hora Nova',
    },
    sucesso: {
      title: 'Rivers and rice flats under watch',
      outcome: 'The launches and the marines cover the main channels of the South and the Centre, escort convoys without losses and force the PAIGC to cross further out and by night. The Trevo, Seta and Lima actions clear Darsalame and the Catió and Cacine garrisons breathe; the Government presents the patrols as proof that Guinea can be held, but the border remains open.',
      press: '“GUINEA: PAIGC LOSES BOATS AND RICE IN THE RICE FLATS” — A Hora Nova',
    },
    excepcional: {
      title: 'Guinea: the rivers closed to the PAIGC',
      outcome: 'Alternate history: the flotilla and DFE 2 dominate the rivers and the rice flats, protect the rice harvests and cut the PAIGC’s links with Conakry. The PAIGC loses boats, supplies and men; the southern garrisons consolidate and the rice-flat population returns to harvesting and selling rice in the Bissau markets — without the searches and the burned canoes that marked 1963.',
      press: '“GUINEA’S RIVERS UNDER CONTROL: PAIGC WITH NO PASSAGE TO CONAKRY” — A Hora Nova',
    },
  },
  scenes: {
    guine_rios: {
      eyebrow: 'Guinea · Southern rivers',
      dateLabel: '1963',
      title: 'Patrols — the southern rivers',
      blocks: {
        '1963. A Guiné é um labirinto de rios, canais e bolanhas de arroz: Cacheu, Mansoa, Geba, Corubal, Buba, Tombali, Cacine. A estrada é má e o barco é o meio de transporte e de patrulha. A 23 de Janeiro, o PAIGC ataca Tite, no rio Geba. As lanchas da Esquadrilha da Guiné e os fuzileiros do DFE 2 — chegados por via aérea em Junho de 1962 — passam a patrulhar os rios do Sul e a escoltar comboios entre Bissau, Bolama, Buba, Catió e Cacine. Esta campanha é representativa das patrulhas fluviais de 1963; não é uma operação única com nome próprio.': '1963. Guinea is a labyrinth of rivers, channels and rice flats: Cacheu, Mansoa, Geba, Corubal, Buba, Tombali, Cacine. The road is bad and the boat is the means of transport and of patrol. On 23 January, the PAIGC attacks Tite, on the Geba river. The launches of the Guinea Squadron and the DFE 2 marines — arrived by air in June 1962 — begin to patrol the southern rivers and to escort convoys between Bissau, Bolama, Buba, Catió and Cacine. This campaign is representative of the river patrols of 1963; it is not a single operation with its own name.',
        'A maré enche às duas e vaza às oito. Se não sairmos antes de vazar, ficamos encalhados na bolanha e as canoas do PAIGC passam à nossa frente. Hoje patrulhamos o Geba até Bambadinca; amanhã, se houver gasóleo, descemos ao Cacine.': 'The tide fills at two and ebbs at eight. If we do not leave before the ebb, we run aground in the rice flat and the PAIGC canoes pass in front of us. Today we patrol the Geba as far as Bambadinca; tomorrow, if there is diesel, we go down to Cacine.',
        'As lanchas LFG, LFP e LDM são pequenas e poucas para cerca de oito mil quilómetros quadrados de bolanhas e mangais. Os fuzileiros do DFE 2 (75 a 80 homens, sem logística própria) desembarcam em bolanhas e ilhas, queimam canoas e arrozais para negar comida ao PAIGC e recolhem informação. No fim de Dezembro de 1962 houve os primeiros fuzileiros feridos; em 1963, o Exército na Guiné sobe de cerca de 5 070 para 9 650 homens.': 'The LFG, LFP and LDM launches are small and few for some eight thousand square kilometres of rice flats and mangroves. The DFE 2 marines (75 to 80 men, without their own logistics) land in rice flats and islands, burn canoes and rice paddies to deny food to the PAIGC and gather information. At the end of December 1962 the first marines were wounded; in 1963, the Army in Guinea rises from about 5,070 to 9,650 men.',
        'ORDEM DE PATRULHA (texto ilustrativo) — «Patrulhar o rio Geba e a costa de Catió–Cacine; escoltar comboios; revistar canoas e embarcações suspeitas; desembarcar nas bolanhas onde houver indícios de arroz ou mantimentos do PAIGC. Não cruzar a fronteira sul.»': 'PATROL ORDER (illustrative text) — “Patrol the Geba river and the Catió–Cacine coast; escort convoys; search suspicious canoes and vessels; land in the rice flats where there are signs of PAIGC rice or supplies. Do not cross the southern border.”',
        'Senhor alferes, nesta bolanha só ficaram mulheres e crianças a lavrar o arroz. Se lhes queimarmos o arrozal, passam fome e vão dar razão ao PAIGC; se não queimarmos, o arroz alimenta quem passa de noite.': 'Sir, in this rice flat only women and children are left tending the rice. If we burn their paddy, they go hungry and will side with the PAIGC; if we do not burn it, the rice feeds those who pass by night.',
      },
    },
    guine_bolanhas: {
      eyebrow: 'Guinea · Cacheu, Geba and rice flats',
      dateLabel: '1963–1964',
      title: 'Patrols — the rice flats and the Cacheu',
      blocks: {
        'Maio de 1963. As patrulhas passam do Sul para o Cacheu, o Mansoa e o Geba: lanchas sobem o Cacheu até Farim, escoltam comboios para Bambadinca e vigiam as bolanhas na época da colheita. As canoas do PAIGC continuam a atravessar de noite, pelos canais que as lanchas não podem seguir. Em Setembro e Novembro, os fuzileiros dos DFE 2 e 8 lançam as acções Trevo, Seta e Lima em torno de Darsalame, nas ilhas de Como, e a bandeira portuguesa volta a ser erguida.': 'May 1963. The patrols move from the South to the Cacheu, the Mansoa and the Geba: launches go up the Cacheu as far as Farim, escort convoys to Bambadinca and watch the rice flats in the harvest season. The PAIGC canoes go on crossing by night, through the channels that the launches cannot follow. In September and November, the marines of DFE 2 and 8 launch the Trevo, Seta and Lima actions around Darsalame, in the Como islands, and the Portuguese flag is raised again.',
        'Em Darsalame encontrámos as bases vazias e o arroz por colher. O PAIGC recuou para a mata e para a outra margem; quando as lanchas voltarem a Bissau, já lá está outra vez.': 'At Darsalame we found the bases empty and the rice unharvested. The PAIGC fell back to the bush and to the other bank; when the launches return to Bissau, it will be there again.',
        'RELATÓRIO DE PATRULHAS DA GUINÉ (texto ilustrativo) — Lanchas: 4. Patrulhas fluviais: 22. Comboios escoltados: 9. Canoas apreendidas: 14. Arrozais destruídos: 6. Baixas portuguesas: 1 ferido. Observações: as marés limitam a navegação; a fronteira sul continua aberta e as canoas do PAIGC passam de noite.': 'GUINEA PATROLS REPORT (illustrative text) — Launches: 4. River patrols: 22. Convoys escorted: 9. Canoes seized: 14. Rice paddies destroyed: 6. Portuguese casualties: 1 wounded. Observations: the tides limit navigation; the southern border remains open and the PAIGC canoes pass by night.',
        'Lisboa apresenta as patrulhas como defesa da soberania e das populações; o PAIGC denuncia a destruição de arrozais e canoas. Em Maio de 1963 nasce a OUA em Addis Abeba; em Julho e Dezembro, o Conselho de Segurança da ONU aprova as resoluções 180 e 183 sobre os territórios portugueses. O controlo dos rios e das bolanhas melhora, mas a fronteira aberta e as marés deixam sempre passagem.': 'Lisbon presents the patrols as the defence of sovereignty and of the populations; the PAIGC denounces the destruction of rice paddies and canoes. In May 1963 the OAU is born in Addis Ababa; in July and December, the UN Security Council approves resolutions 180 and 183 on the Portuguese territories. Control of the rivers and rice flats improves, but the open border and the tides always leave a passage.',
        'Os senhores vêm de barco e dizem que o rio está seguro. Mas quem passa à noite nas canoas leva-nos o arroz e queima as cubatas se dissermos que os vimos. Seguro para quem?': 'You gentlemen come by boat and say the river is safe. But those who pass at night in the canoes take our rice from us and burn our huts if we say we saw them. Safe for whom?',
      },
    },
  },
};

export default EN_PROFILE;
