import { yearOfTurn, type Briefing } from './briefings';
import type { EndingDef, EndingId, SuccessorDef, SuccessorId } from './endings';
import type { OperationDef } from '../../sim/types';
import type { SceneDef } from '../../sim/types';
import type { Lang } from '../../i18n';
import type { InboxItem } from '../../sim/types';
import type { RequestDef } from './requests';

/** English narrative layer (phase 2). Entries without a translation fall back to Portuguese. */

export const EN_BRIEFINGS: Record<number, Partial<Briefing>> = {
  0: {
    edition: 'Lisbon · Wednesday, 25 January 1961 · 10 centavos',
    lead: 'THE SANTA MARIA IS STILL MISSING',
    sub: 'Liner never reached Miami. Government calls it piracy; Navy and allies search the Atlantic.',
    items: [
      { title: 'Angola', text: 'In Baixa do Cassange, cotton growers refuse to work and burn seeds. Local officials ask for instructions.' },
      { title: 'Emigration', text: 'Thousands of Portuguese keep leaving for France and Brazil in search of work.' },
      { title: 'World', text: 'In New York, pressure over the colonial question grows. Liberia prepares a request to put Angola on the UN agenda.' },
    ],
    memoFrom: 'Office of the Minister for Overseas Territories',
    memoRole: 'Confidential',
    memoSubject: 'Province of Angola — situation in the North',
    memoParagraphs: [
      'The situation in the North has worsened in recent weeks. There are reports of organised attacks on farms and villages launched from bases in the Congo. Military resources in the province are insufficient to cover the border.',
      'The local administration asks for instructions. The Council of Ministers will meet in the coming days to set the political line and commit resources.',
    ],
    agenda: ['The Baixa do Cassange revolt', 'The situation in northern Angola', 'Rumours of a military conspiracy'],
  },
  1: {
    edition: 'Lisbon · May 1961 · 10 centavos',
    items: [
      { title: 'United Nations', text: 'Security Council votes in the coming days on a resolution on Angola. Portuguese delegation studies its response.' },
      { title: 'Angola', text: 'Settlers ask for weapons and protection. Farms abandoned in the North; roads cut.' },
      { title: 'Lisbon', text: 'Passengers crowd the Alcântara quays: the first contingents embark.' },
    ],
    memoFrom: 'Army General Staff',
    memoRole: 'Confidential',
    memoSubject: 'Use of the first contingents in Angola',
    memoParagraphs: [
      'The first contingents reach Luanda in the coming weeks. The military command asks for a line of action: reoccupying villages, defending urban centres or acting with local guides.',
      'It is recalled that the Air Force has few transport aircraft and that communications with the interior depend on tracks and boats.',
    ],
    agenda: ['The first troops in Angola', 'Security Council Resolution 163'],
  },
  2: {
    edition: 'Lisbon · September 1961 · 10 centavos',
    lead: 'GOVERNMENT PREPARES FOR 1962',
    sub: 'A year marked by war in Angola and international pressure. Budget to be debated in the Council.',
    items: [
      { title: 'India', text: 'Tension between Lisbon and New Delhi. Nehru accuses Portugal of refusing any talks over Goa.' },
      { title: 'Economy', text: 'Public works and emigration sustain economic life. Prices rise in Lisbon markets.' },
      { title: 'World', text: 'The UN General Assembly again debates the Portuguese colonial question.' },
    ],
    memoFrom: 'Ministry of Foreign Affairs',
    memoRole: 'Confidential',
    memoSubject: 'State of India and the diplomatic front',
    memoParagraphs: [
      'Goa is militarily indefensible: few troops, no capable air or naval support. The Indian Union is moving troops towards the border.',
      'The Portuguese delegation at the UN faces a new cycle of resolutions. The Council of Ministers must decide its stance for the end of the year.',
    ],
    agenda: ['Goa', 'The year’s balance and the message to the country'],
  },
  3: {
    edition: 'Lisbon · February 1962 · 10 centavos',
    lead: 'UNIVERSITIES: STUDENT DAY BANNED',
    sub: 'Government keeps the ban. Rector of Lisbon protests and threatens to resign. Campus talks of academic mourning.',
    items: [
      { title: 'Overseas', text: 'Draft Rural Labour Code provokes protests from settler associations in Angola and Mozambique.' },
      { title: 'Angola', text: 'Military operations continue in the North. Government does not disclose casualty figures.' },
      { title: 'Lisbon', text: 'Students in Lisbon and Coimbra prepare commemorations for 24 March.' },
    ],
    memoFrom: 'Ministry of the Interior',
    memoRole: 'Confidential',
    memoSubject: 'Student unrest and overseas reforms',
    memoParagraphs: [
      'The Inter-Associations Meeting has called Student Day commemorations for 24 March despite the ban. Riot Police are on standby.',
      'Overseas, settler associations contest the draft Rural Labour Code prepared by Minister Adriano Moreira.',
    ],
    agenda: ['The University City', 'The Rural Labour Code and the settlers'],
  },
  4: {
    edition: 'Lisbon · June 1962 · 10 centavos',
    lead: 'NEW PUSH FOR EDUCATION OVERSEAS',
    sub: 'Decree creating the General University Studies in Angola and Mozambique ready for publication.',
    items: [
      { title: 'Angola', text: 'GRAE, the nationalist government-in-exile announced in April, seeks international recognition. Authorities tighten control of the Congo border.' },
      { title: 'Army', text: 'Commander in Angola asks for more resources: “more men, or more wings, or better eyes”.' },
      { title: 'Lisbon', text: 'Student associations keep protesting. Censorship limits news on university unrest.' },
    ],
    memoFrom: 'Ministry for Overseas Territories',
    memoRole: 'Confidential',
    memoSubject: 'Education overseas and the military deployment in Angola',
    memoParagraphs: [
      'The decree-law creating the General University Studies in Angola and Mozambique is ready for publication. The Overseas Minister proposes adding a literacy and primary-school plan.',
      'The Army General Staff presents alternative proposals for Angola: more Angolan soldiers, more metropolitan troops or more air power and mobility.',
    ],
    agenda: ['General University Studies and literacy', 'The guerrillas learn: what force to build?'],
  },
  5: {
    edition: 'Lisbon · October 1962 · 10 centavos',
    lead: 'OVERSEAS COUNCIL MEETS ON THE ORGANIC LAW',
    sub: 'Unitarist, federalist and autonomist currents divide the chamber. Decision rests with the President of the Council.',
    items: [
      { title: 'United Nations', text: 'General Assembly prepares new resolutions on territories under Portuguese administration. Fourth Committee debates the colonial question.' },
      { title: 'Overseas', text: 'Minister Adriano Moreira isolated. Settler associations demand his replacement.' },
      { title: 'World', text: 'Cuban crisis keeps the world on edge. Portugal reaffirms loyalty to NATO.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'Overseas Council and the political position of the Overseas Minister',
    memoParagraphs: [
      'The plenary of the Overseas Council debates revision of the Organic Law. On the table: maintaining unity, progressive autonomy (with a study for Cape Verde similar to the adjacent islands statute) and a federal solution.',
      'Minister Adriano Moreira is politically isolated. The Government’s hardline wing, the settlers and part of the Council demand his departure.',
    ],
    agenda: ['The Overseas Council: unity, autonomy or federation', 'The future of Minister Adriano Moreira'],
  },
  6: {
    edition: 'Lisbon · January 1963 · 10 centavos',
    lead: 'GUINEA: GOVERNMENT REINFORCES BISSAU DEFENCES',
    sub: 'Intelligence warns the PAIGC is preparing attacks from Conakry. Lisbon speaks of “intimidation manoeuvres”.',
    items: [
      { title: 'Guinea', text: 'Neighbouring Guinea-Conakry hosts PAIGC bases. The Governor-General asks for naval means and garrisons in the south.' },
      { title: 'Angola', text: 'New Governor-General Colonel Silvino Silvério Marques presents a plan for villages and farmland in the North.' },
      { title: 'World', text: 'In New York, the General Assembly prepares a new offensive on Portuguese territories. The OAU meets in May in Addis Ababa.' },
    ],
    memoFrom: 'Ministry for Overseas Territories',
    memoRole: 'Confidential',
    memoSubject: 'Guinea — vulnerability of the southern border',
    memoParagraphs: [
      'Guinea is small, flat and crossed by rivers and rice paddies. PAIGC bases in Conakry are only a few days’ march from the border.',
      'Governor-General Vasco Rodrigues asks for batteries, garrisons and river patrol craft. The General Staff warns the province has barely two thousand men.',
    ],
    agenda: ['Tite: war reaches Guinea', 'The house of São Bento'],
  },
  7: {
    edition: 'Lisbon · May 1963 · 10 centavos',
    lead: 'AFRICA UNITED IN ADDIS ABABA',
    sub: 'Thirty-two states found the Organisation of African Unity. Liberation Committee promises arms to the movements.',
    items: [
      { title: 'United Nations', text: 'Security Council debates the situation in Portuguese territories. Portugal refuses UN competence.' },
      { title: 'Overseas', text: 'Law No. 2,119 revises the Organic Law: administrative and financial decentralisation, but no political autonomy.' },
      { title: 'Lisbon', text: 'The President of the Council prepares a statement to the country on overseas policy. The allies wait.' },
    ],
    memoFrom: 'Ministry of Foreign Affairs',
    memoRole: 'Confidential',
    memoSubject: 'OAU, Resolution 180 and the August political reply',
    memoParagraphs: [
      'The OAU, founded on 25 May in Addis Ababa, has created a Liberation Committee in Dar es Salaam that will fund and arm the movements.',
      'On 31 July the Security Council adopted Resolution 180, holding the overseas provinces thesis contrary to the Charter. The Portuguese delegation studies its reply; the President of the Council will address the country in August.',
    ],
    agenda: ['The voice of Africa', 'Not for sale', 'The house of São Bento'],
  },
  8: {
    edition: 'Lisbon · September 1963 · 10 centavos',
    lead: 'SECURITY COUNCIL ADOPTS RESOLUTION 183',
    sub: '11 December: text calls for amnesty and reaffirms self-determination; France abstains.',
    items: [
      { title: 'United Nations', text: 'Resolution 183 deplores failure to comply with Resolution 180 and requests a report by 1 June 1964.' },
      { title: 'Overseas', text: 'Decrees of 22 November approve the provincial statutes: more decentralisation, no political autonomy.' },
      { title: 'Lisbon', text: 'Christmas approaches. In homes with soldiers in Africa, letters matter more than newspapers.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'Resolution 183 — amnesty and diplomatic reply',
    memoParagraphs: [
      'On 11 December the Security Council adopted Resolution 183, asking Portugal for an amnesty as evidence of good faith and reaffirming the right to self-determination.',
      'Franco Nogueira proposes refusing UN competence. Part of the Government admits a limited gesture to buy time in New York.',
    ],
    agenda: ['11 December: Resolution 183', 'Christmas 1963'],
  },
  9: {
    edition: 'Lisbon · January 1964 · 10 centavos',
    lead: 'OFFENSIVE PREPARED IN GUINEA',
    sub: 'Operation Tridente will take more than a thousand men to the Como islands. PAIGC holds congress at Cassacá.',
    items: [
      { title: 'Guinea', text: 'BCav 490 (Cavalry Battalion 490), marines, paratroopers and aircraft mass to retake the islands of Caiar, Como and Catungo.' },
      { title: 'Angola', text: 'Governor Silvino Silvério Marques insists on roads, schools and villages in the East and North.' },
      { title: 'World', text: 'In New York the colonial question stays on the agenda. The OAU funds the movements from Dar es Salaam.' },
    ],
    memoFrom: 'Army General Staff',
    memoRole: 'Confidential',
    memoSubject: 'Operation Tridente and the PAIGC congress at Cassacá',
    memoParagraphs: [
      'Operation Tridente, commanded by Lieutenant-Colonel Fernando Cavaleiro, was prepared to retake the Como islands in seventy-one days with about eleven hundred men and Navy and Air Force support.',
      'Intelligence reports the preparation of the PAIGC’s first congress at Cassacá, southern Guinea. The Governor of Guinea asks for resources for the southern population while the operation runs.',
    ],
    agenda: ['Tridente: the Como islands', 'The house of São Bento'],
  },
  10: {
    edition: 'Lisbon · May 1964 · 10 centavos',
    lead: 'BISSAU: NEW GOVERNOR AND COMMANDER-IN-CHIEF',
    sub: 'Brigadier Arnaldo Schulz unites civil and military powers in Guinea. PAIGC elected Cabral at Cassacá.',
    items: [
      { title: 'Guinea', text: 'Schulz took office on 20 May, replacing Governor Vasco Rodrigues and commander-in-chief Louro de Sousa.' },
      { title: 'Angola', text: 'Silvino Silvério Marques asks for roads and schools in the East; Northern settlers complain of labour shortages.' },
      { title: 'Africa', text: 'Zambia prepares independence for October. FRELIMO settles in Tanzania and looks to northern Mozambique.' },
    ],
    memoFrom: 'Ministry for Overseas Territories',
    memoRole: 'Confidential',
    memoSubject: 'Unified command in Bissau and the threat in Mozambique',
    memoParagraphs: [
      'Brigadier Arnaldo Schulz has united government and military command in Guinea. The grid system and villages are expected to replace large conventional operations.',
      'At Cassacá, the PAIGC elected Amílcar Cabral secretary-general and adopted a party-military structure. For Mozambique, reports speak of FRELIMO training camps in Tanzania and imminent infiltration in Cabo Delgado and Niassa.',
    ],
    agenda: ['Unified command in Bissau', 'The house of São Bento'],
  },
  11: {
    edition: 'Lisbon · September 1964 · 10 centavos',
    lead: 'MOZAMBIQUE ON ALERT: FRELIMO THREATENS ATTACKS',
    sub: 'Eduardo Mondlane’s movement prepares attacks in Cabo Delgado and Niassa. Zambia becomes independent in October.',
    items: [
      { title: 'Mozambique', text: 'Governor-General Costa Almeida asks for garrisons and roads in the North. The province has barely twenty thousand men.' },
      { title: 'Zambia', text: 'Zambian independence on 24 October opens the Tete and Niassa border to infiltration.' },
      { title: 'Guinea', text: 'Under Schulz, the war in Guinea becomes a grid: fewer large operations, more presence among the population.' },
    ],
    memoFrom: 'Ministry for Overseas Territories',
    memoRole: 'Confidential',
    memoSubject: 'Mozambique: a third front about to open',
    memoParagraphs: [
      'FRELIMO, founded in 1962 and led by Eduardo Mondlane, is preparing attacks in Cabo Delgado and Niassa for late September from bases in Tanzania.',
      'Zambian independence in October removes the political barrier to infiltration in Tete and Niassa. The Governor-General of Mozambique asks for resources to garrison the North.',
    ],
    agenda: ['Chai: 25 September', 'The house of São Bento'],
  },
  12: {
    edition: 'Lisbon · January 1965 · 10 centavos',
    lead: 'EXILED OPPOSITION STIRS ABROAD',
    sub: 'Humberto Delgado gives interviews and prepares a new movement against the Government.',
    items: [
      { title: 'Lisbon', text: 'PIDE tracks Delgado in exile. The Government prepares a statement on the Mozambique campaign.' },
      { title: 'Guinea', text: 'Brigadier Schulz strengthens the grid and the villages. The PAIGC keeps bases in Conakry.' },
      { title: 'Mozambique', text: 'FRELIMO widens the guerrilla war in Cabo Delgado and Niassa. The Maconde plateau remains unconquered.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'Delgado, the 1965 campaign and the Overseas territories',
    memoParagraphs: [
      'In recent months Humberto Delgado has given numerous interviews and made contacts abroad, announcing a new movement against the Government. PIDE has been instructed to watch him closely.',
      'Overseas, the war enters its fifth year. The Government is preparing a statement on the defence effort and considering a reshuffle of Overseas and Economy.',
    ],
    agenda: ['13 February', 'Proudly alone', 'The house of São Bento'],
  },
  13: {
    edition: 'Lisbon · June 1965 · 10 centavos',
    lead: 'OPERATION ÁGUIA ON THE MACONDE PLATEAU',
    sub: 'Agrupamento 23 attacks the plateau between the Rovuma and the Messalo. Américo Tomás prepares re-election in July.',
    items: [
      { title: 'Mozambique', text: 'BCaç 558 and BCaç de Nampula, artillery and aircraft sweep Cabo Delgado. FRELIMO avoids battle and keeps the population.' },
      { title: 'Lisbon', text: 'In March, Silva Cunha took Overseas and Correia de Oliveira Economy; in June, Ulisses Cortês took Finance.' },
      { title: 'World', text: 'Ian Smith’s Rhodesia prepares unilateral independence. London threatens sanctions and Lisbon hesitates.' },
    ],
    memoFrom: 'Army General Staff',
    memoRole: 'Confidential',
    memoSubject: 'Operation Águia and the re-election of the President of the Republic',
    memoParagraphs: [
      'Operation Águia, assigned to Agrupamento 23, continues in nomadisation phases between the Rovuma and the Messalo. The Maconde plateau is the target; the population is the real stake.',
      'The Electoral College meets in July to re-elect President Américo Tomás for the 1965–1972 term. The National Union prepares the November legislative elections.',
    ],
    agenda: ['Águia: the Maconde plateau', 'The house of São Bento'],
  },
  14: {
    edition: 'Lisbon · October 1965 · 10 centavos',
    lead: 'RHODESIA PREPARES UNILATERAL INDEPENDENCE',
    sub: 'Ian Smith defies London. Lisbon torn between sanctions and Salisbury’s neighbourhood.',
    items: [
      { title: 'Rhodesia', text: 'Ian Smith’s white minority prepares a unilateral declaration of independence. London speaks of sanctions; Lisbon refuses to comment.' },
      { title: 'United Nations', text: 'The Security Council prepares a new resolution on the Portuguese territories. The OAU demands firm condemnation.' },
      { title: 'Mozambique', text: 'On the Maconde plateau, Operation Águia ends without a decisive battle. FRELIMO keeps its cadres and the population.' },
    ],
    memoFrom: 'Ministry of Foreign Affairs',
    memoRole: 'Confidential',
    memoSubject: 'Rhodesian UDI and Security Council Resolution 218',
    memoParagraphs: [
      'Rhodesia is preparing a unilateral declaration of independence for November. The United Kingdom threatens sanctions and a naval blockade; Lisbon fears that Salisbury’s fall would open Mozambique to the east.',
      'In New York, a new Security Council resolution on the Portuguese territories is being prepared. The Portuguese delegation awaits instructions.',
    ],
    agenda: ['11 November: Rhodesian UDI', 'The house of São Bento'],
  },
  15: {
    edition: 'Lisbon · January 1966 · 10 centavos',
    lead: 'WAR ENTERS ITS SIXTH YEAR',
    sub: 'Three open fronts, desertions and emigration. In eastern Angola a new movement is spoken of.',
    items: [
      { title: 'Angola', text: 'In Moxico the name of Jonas Savimbi circulates alongside a new movement, UNITA, separate from the FNLA and the MPLA.' },
      { title: 'Guinea', text: 'Brigadier Schulz keeps up the grid. Paratroopers prepare raids in the south.' },
      { title: 'Lisbon', text: 'The economy grows, but thousands of Portuguese keep emigrating to France and Brazil.' },
    ],
    memoFrom: 'Ministry for Overseas Territories',
    memoRole: 'Confidential',
    memoSubject: 'UNITA in eastern Angola',
    memoParagraphs: [
      'In March, at Tchocué do Muangai in Moxico, Jonas Savimbi and dissidents from the FNLA and the MPLA found UNITA. PIDE confirms the movement’s creation in April.',
      'Eastern Angola, until now crossed by small guerrilla groups, gains a third movement with ambitions of its own. The Governor-General asks for resources for roads and garrisons.',
    ],
    agenda: ['Tchocué do Muangai: UNITA', 'The house of São Bento'],
  },
  16: {
    edition: 'Lisbon · May 1966 · 10 centavos',
    lead: 'ARMY OPENS DOORS TO LOCAL SOLDIERS',
    sub: 'Local recruitment grows in Angola; Government studies a tax to fund the Overseas territories.',
    items: [
      { title: 'Angola', text: 'New companies of Angolan soldiers form in Luanda and the North. Officers disagree on their usefulness.' },
      { title: 'Guinea', text: 'Paratroopers prepare ambushes in the Guileje corridor in the south.' },
      { title: 'Lisbon', text: 'The Finance Ministry studies the Transactions Tax to fund the military effort overseas.' },
    ],
    memoFrom: 'Ministry of Defence',
    memoRole: 'Confidential',
    memoSubject: 'Africanisation of the Army and the Transactions Tax',
    memoParagraphs: [
      'Recruitment of local soldiers in Angola is beginning to grow: from about a quarter of effectives upwards as local companies take shape.',
      'To fund the military effort, Finance proposes the Transactions Tax (IT), created in 1966, which will cover a growing share of extraordinary expenditure overseas.',
    ],
    agenda: ['Soldiers of the land', 'The house of São Bento'],
  },
  17: {
    edition: 'Lisbon · October 1966 · 10 centavos',
    lead: 'SECURITY COUNCIL VOTES RESOLUTION 226',
    sub: 'Text again condemns Portugal’s overseas policy. New York awaits a reply.',
    items: [
      { title: 'United Nations', text: 'Resolution 226 of 14 October reaffirms the condemnation of territories under Portuguese administration.' },
      { title: 'Angola', text: 'Colonel Camilo Rebocho Vaz prepares to succeed Silvino Silvério Marques as Governor of Angola.' },
      { title: 'Mozambique', text: 'FRELIMO widens the guerrilla war in Niassa and Cabo Delgado; the Maconde plateau remains unconquered.' },
    ],
    memoFrom: 'Ministry of Foreign Affairs',
    memoRole: 'Confidential',
    memoSubject: 'Resolution 226 and the Portuguese position',
    memoParagraphs: [
      'The Security Council adopted Resolution 226 on 14 October, reaffirming condemnation of Portuguese overseas policy. Franco Nogueira proposes refusing UN competence.',
      'Some allies advise a minimal gesture to avoid further sanctions. The Portuguese delegation awaits instructions.',
    ],
    agenda: ['Resolution 226', 'The house of São Bento'],
  },
  18: {
    edition: 'Lisbon · February 1967 · 10 centavos',
    lead: 'THE COUNTRY GROWS AND EMIGRATES',
    sub: 'Economy grows 6.9% a year; nearly a million Portuguese leave during the decade.',
    items: [
      { title: 'Economy', text: 'Industry and construction grow, but low wages and conscription push young people into emigration.' },
      { title: 'Lisbon', text: 'Colonel Rebocho Vaz takes over the government of Angola with plans for roads and villages in the East.' },
      { title: 'Guinea', text: 'Schulz’s grid continues; the PAIGC keeps bases in Conakry and infiltrates through the rice paddies.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'Emigration, conscription and the economy',
    memoParagraphs: [
      'The economy is growing fast, but clandestine emigration to France and Brazil is reaching unprecedented numbers; many leave to avoid being called up.',
      'The Government debates whether to close emigration, legalise the exodus or invest in the interior to keep people. Every option carries an electoral and military cost.',
    ],
    agenda: ['Those who leave', 'The house of São Bento'],
  },
  19: {
    edition: 'Lisbon · June 1967 · 10 centavos',
    lead: 'CHURCH DIVIDED OVER THE WAR',
    sub: 'Missionaries denounce violence; PIDE watches; hierarchy defends the Overseas territories.',
    items: [
      { title: 'Church', text: 'Bishops and missionaries overseas criticise the war and repression. The hierarchy in Lisbon speaks of Christian duty.' },
      { title: 'Mozambique', text: 'FRELIMO strengthens its presence in Cabo Delgado and Niassa; Tete is still a quiet province.' },
      { title: 'Guinea', text: 'The PAIGC occupies areas in the south and the Army replies with paratroop ambushes.' },
    ],
    memoFrom: 'Ministry of the Interior',
    memoRole: 'Confidential',
    memoSubject: 'Church and Overseas territories: division in the missions',
    memoParagraphs: [
      'The death of the Bishop of Beira, D. Sebastião Soares de Resende, a critic of the colonial order, has left the Portuguese Church more divided. Missionaries overseas denounce violence and PIDE watches the most critical.',
      'The Government debates opening a dialogue with the hierarchy and watching foreign missionaries, or funding missions and schools to recover influence.',
    ],
    agenda: ['The divided Church', 'The house of São Bento'],
  },
  20: {
    edition: 'Lisbon · October 1967 · 10 centavos',
    lead: 'SECTOR F: TETE BECOMES A MILITARY COMMAND',
    sub: 'Joint order creates a new sector in Mozambique. November will bring floods in Lisbon.',
    items: [
      { title: 'Mozambique', text: 'Sector F, in Tete, anticipates FRELIMO pressure on the Zambezi and Cahora Bassa.' },
      { title: 'Angola', text: 'Rebocho Vaz opens roads and villages in the East; UNITA consolidates itself in Moxico.' },
      { title: 'Lisbon', text: 'November rains threaten the city. Finance submits the 1968 Budget.' },
    ],
    memoFrom: 'Ministry of Defence',
    memoRole: 'Confidential',
    memoSubject: 'Sector F (Tete) and the November floods',
    memoParagraphs: [
      'A joint order from the Overseas and Defence ministers redefined counter-subversion and created Sector F, in Tete, to anticipate the front FRELIMO is preparing in Niassa and on the Zambezi.',
      'In November, catastrophic floods in the Lisbon region leave hundreds dead and thousands homeless. Students organise relief brigades — and PIDE watches them.',
    ],
    agenda: ['Sector F: Tete', 'The November floods', 'The house of São Bento'],
  },
  21: {
    edition: 'Lisbon · April 1968 · 10 centavos',
    lead: 'SCHULZ LEAVES BISSAU; SPÍNOLA NAMED',
    sub: 'Brigadier Spínola replaces Schulz as Governor-General and Commander-in-Chief of Guinea in May.',
    items: [
      { title: 'Guinea', text: 'Spínola is appointed on 2 May; takes office in Lisbon on the 20th and reaches Bissau on the 24th.' },
      { title: 'Mozambique', text: 'FRELIMO prepares its Second Congress at Matchedje, in Niassa.' },
      { title: 'Lisbon', text: 'Salazar, aged 79, keeps to his routine: São Bento, Estoril, audiences and dispatches.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'New government in Guinea and the year 1968',
    memoParagraphs: [
      'On 2 May, Brigadier António de Spínola is appointed Governor-General and Commander-in-Chief of Guinea, replacing Arnaldo Schulz. He takes office in Lisbon on 20 May — the day marking eighty years since the abolition of slavery — and reaches Bissau on the 24th.',
      'Spínola promises a different Guinea: more contact with the population, more local troops and a political line of his own. In Lisbon some ministers distrust him; President Américo Tomás watches.',
    ],
    agenda: ['Spínola in Bissau', 'The house of São Bento'],
  },
  22: {
    edition: 'Lisbon · July 1968 · 10 centavos',
    lead: 'SUMMER IN ESTORIL: SALAZAR RESTS',
    sub: 'President of the Council holidays at Forte de Santo António. Government denies rumours about his health.',
    items: [
      { title: 'Estoril', text: 'Salazar, 79, spends his days between the veranda and his dispatches. Foreign press speaks of fatigue.' },
      { title: 'Mozambique', text: 'FRELIMO holds its Second Congress at Matchedje; internal tensions and a more military line around Samora Machel.' },
      { title: 'Guinea', text: 'Spínola tours the interior, opens schools and talks to village chiefs. The PAIGC labels him enemy number one.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'Health of the President of the Council and the succession',
    memoParagraphs: [
      'Doctors advise rest. Salazar refuses to enter hospital and keeps working in Estoril; in São Bento the office works as always.',
      'Américo Tomás, the only man with constitutional power to dismiss and appoint the President of the Council, follows events closely. Nobody in Lisbon speaks of the succession out loud.',
    ],
    agenda: ['The fall at Estoril', 'The house of São Bento'],
  },
  23: {
    edition: 'Lisbon · September 1968 · 10 centavos',
    lead: 'HOSPITAL DA CRUZ VERMELHA: SALAZAR OPERATED ON',
    sub: 'Government calls for calm. President of the Republic holds quiet consultations.',
    items: [
      { title: 'Lisbon', text: 'Salazar was operated on for a brain haematoma on 7 September and suffered a stroke on the 16th. Foreign press speaks of imminent death.' },
      { title: 'Belém Palace', text: 'Américo Tomás hears the Council of State, the military chiefs and notables. Caetano, Franco Nogueira and Deslandes are the names most mentioned.' },
      { title: 'Country', text: 'Three war fronts and a growing economy: the country waits to learn who governs.' },
    ],
    memoFrom: 'Presidency of the Republic',
    memoRole: 'Confidential',
    memoSubject: 'Incapacity of the President of the Council and choice of successor',
    memoParagraphs: [
      'At 13:45 on 16 September, Salazar suffered a stroke. President Américo Tomás is the only man who can dismiss him and appoint a successor; the Council of State and the military chiefs will be heard.',
      'On 26 September Tomás will dismiss Salazar on grounds of health and appoint the successor — the choice will depend on the balance of forces the Government has built since 1961. On the 27th the new President of the Council takes office.',
    ],
    agenda: ['The Empty Chair', 'The house of São Bento'],
  },
  24: {
    edition: 'Lisbon · 1969 · 10 centavos',
    lead: 'OCTOBER ELECTIONS: LIBERAL WING STANDS',
    sub: 'New President of the Council promises “continuity that is movement”. War continues on three fronts.',
    items: [
      { title: 'Lisbon', text: 'The National Union opens its lists to “independent” candidates: Sá Carneiro, Miller Guerra, Balsemão and others prepare a Liberal Wing.' },
      { title: 'Guinea', text: 'Spínola consolidates his line of contact with the populations; the PAIGC keeps bases in Conakry.' },
      { title: 'World', text: 'The new US President, Nixon, speaks of “Vietnamisation”. In Lisbon, the ultras distrust the Spring.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'The Marcelist Spring and the October elections',
    memoParagraphs: [
      'The new Government promises “continuity that is movement”: elections in October, constitutional revision in preparation and a liberal wing inside the National Union lists.',
      'The hardline wing, PIDE and President Tomás watch every step. The war on three fronts continues and consumes almost a third of state spending.',
    ],
    agenda: ['The Spring'],
  },
  25: {
    edition: 'Lisbon · 1970 · 10 centavos',
    lead: 'GREAT OPERATIONS IN MOZAMBIQUE AND GUINEA',
    sub: 'Nó Górdio on the Maconde plateau; Mar Verde against Conakry. Salazar dies in São Bento.',
    items: [
      { title: 'Mozambique', text: 'More than eight thousand men encircle FRELIMO bases on the Maconde plateau under the command of Kaúlza de Arriaga.' },
      { title: 'Guinea', text: 'Spínola prepares a raid on Conakry to overthrow Sékou Touré and free prisoners.' },
      { title: 'Lisbon', text: 'Salazar dies on 27 July in São Bento, never having learned he had been replaced. The funeral is national.' },
    ],
    memoFrom: 'Ministry of Defence',
    memoRole: 'Confidential',
    memoSubject: 'Nó Górdio, Mar Verde and Salazar’s legacy',
    memoParagraphs: [
      'Nó Górdio is the largest operation of the war: commandos, paratroopers, marines, artillery and aircraft around the three FRELIMO bases. Intelligence warns the bases may be empty.',
      'In Conakry, Mar Verde is high risk: Touré has survived previous attempts; the OAU and the UN will condemn any intervention. Salazar’s death on 27 July opens the regime to the future.',
    ],
    agenda: ['The Year of Great Operations'],
  },
  26: {
    edition: 'Lisbon · 1971 · 10 centavos',
    lead: 'CONSTITUTIONAL REVISION: “PROGRESSIVE AUTONOMY”',
    sub: 'Law 3/71 writes autonomy into the Constitution and rejects every liberal proposal. The Liberal Wing splits.',
    items: [
      { title: 'Assembly', text: 'The Liberal Wing demands freedoms and direct election of the President; the majority rejects everything except “progressive autonomy”.' },
      { title: 'Lisbon', text: 'In July twelve liberal deputies walk out of the Assembly. In the summer police break up a trade-union demonstration.' },
      { title: 'World', text: 'The Security Council adopts Resolution 294 on Guinea. Portugal remains proudly alone.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'Law 3/71, the Liberal Wing and progressive autonomy',
    memoParagraphs: [
      'The 1971 constitutional revision introduces “progressive autonomy of the overseas provinces” and rejects every Liberal Wing proposal. The liberal deputies denounce the revision as a sham.',
      'The Government can take autonomy seriously — statutes, elected councils, negotiation — or leave it as a dead letter to placate the UN and the allies.',
    ],
    agenda: ['Progressive Autonomy'],
  },
  27: {
    edition: 'Lisbon · 1972 · 10 centavos',
    lead: 'SENGHOR PRESENTS PEACE PLAN FOR GUINEA',
    sub: 'Meeting at Cap Skiring with Spínola. Lisbon studies its reply; UN recognises the PAIGC.',
    items: [
      { title: 'Guinea', text: 'Senghor proposes a ceasefire, internal autonomy and independence within a Luso-African community. Spínola shows interest.' },
      { title: 'United Nations', text: 'The General Assembly recognises the PAIGC as legitimate representative of Guinea and Cape Verde; the Security Council adopts Resolution 322.' },
      { title: 'Lisbon', text: 'The Capela do Rato peace vigil is broken up by police on the night of 31 December.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'Senghor’s plan and the Portuguese reply',
    memoParagraphs: [
      'On 18 May 1972 at Cap Skiring, Senghor presents Spínola with a three-stage plan: ceasefire and negotiations; internal autonomy; independence within a Luso-African community.',
      'Accepting negotiations divides the Government and the generals, but may open the door to a negotiated peace. Refusing keeps the old line — and a war without end in sight.',
    ],
    agenda: ['Senghor’s Plan'],
  },
  28: {
    edition: 'Lisbon · 1973 · 10 centavos',
    lead: 'WIRIYAMU REACHES THE BRITISH PRESS',
    sub: 'The Times publishes missionaries’ account; Guinea-Bissau declares independence; captains stir.',
    items: [
      { title: 'Mozambique', text: 'On 10 July The Times publishes the Wiriyamu allegations. The Government speaks of a campaign against Portugal.' },
      { title: 'Guinea', text: 'On 24 September the PAIGC unilaterally declares Guinea-Bissau independent; the UN recognises it.' },
      { title: 'Lisbon', text: 'Decree 353/73 on the captains’ careers triggers clandestine meetings at Alcáçovas. Oil prices soar in October.' },
    ],
    memoFrom: 'Ministry of the Interior',
    memoRole: 'Confidential',
    memoSubject: 'Wiriyamu, the captains’ careers and the oil shock',
    memoParagraphs: [
      'In July the British press published missionaries’ allegations about Wiriyamu in Tete. Portugal denies them and accuses a foreign campaign; the international scandal does not stop.',
      'Decree 353/73 on officers’ careers opens the door to regular-cadre officers and enrages the captains. The Captains’ Movement organises; the oil shock worsens the economy.',
    ],
    agenda: ['The Siege'],
  },
  29: {
    edition: 'Lisbon · 1974 · 10 centavos',
    lead: 'THE COUNTRY CHANGES IN APRIL',
    sub: 'Armed Forces Movement brings down the Government; junta opens the way to decolonisation.',
    items: [
      { title: 'Lisbon', text: 'Spínola’s book “Portugal and the Future” and the crisis with the generals set the stage. On 25 April the captains take to the streets.' },
      { title: 'Overseas', text: 'Law 7/74 opens the way to independence for the provinces. Algiers and Lusaka negotiate with the PAIGC and FRELIMO.' },
      { title: 'World', text: 'Portugal seeks its place in a democratic Europe; retornados arrive from the provinces.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'The final crisis and 25 April',
    memoParagraphs: [
      'The Armed Forces Movement is preparing a coup to bring down the Government. Loyal generals are few and hesitant; the streets of Lisbon wait.',
      'The Government’s last decision may be to hand over power and negotiate decolonisation, sign a negotiated agreement, call free elections — or resist with loyal forces. What you decide will go down in History.',
    ],
    agenda: ['The 25th of April'],
  },
  30: {
    masthead: 'A Hora Nova',
    edition: 'Lisbon · May 1974 · 1$50',
    lead: 'THE COUNTRY CHANGES IN APRIL',
    sub: 'National Salvation Junta promises democratisation; Spínola becomes President in May. Provisional Government debates the Overseas territories.',
    items: [
      { title: 'Lisbon', text: 'On 25 April the Armed Forces Movement brought down the Government. The National Salvation Junta freed political prisoners and lifted censorship; 1 May filled the streets.' },
      { title: 'Overseas', text: 'Law 7/74 of 27 July recognises the provinces’ right to self-determination and independence. Contacts with the PAIGC and FRELIMO begin in Algiers and Lusaka.' },
      { title: 'Government', text: 'The First Provisional Government, led by Palma Carlos, is divided over the pace of reforms and the place of the PCP. Spínola insists on a strong presidency.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'The provisional Government, the PCP and decolonisation',
    memoParagraphs: [
      'The revolution opens two wounds at once: parties and trade unions demand freedom and the PCP claims a place in the Government; in Lisbon, Spínola and the moderate military speak of “saving the Nation from chaos”. On 28 September, the President appeals to the “silent majority” and attempts a show of force — the barricades of the left and MFA officers stop him.',
      'The Overseas territories will not wait: Law 7/74 has already promised independence. Negotiating quickly with the PAIGC and FRELIMO opens the door to a peaceful decolonisation; delaying or retreating feeds the war and the settlers.',
    ],
    agenda: ['The provisional Government and the PCP', 'Law 7/74 and decolonisation', 'The crisis of 28 September'],
  },
  31: {
    masthead: 'A Hora Nova',
    edition: 'Lisbon · March 1975 · 2$00',
    lead: 'SPÍNOLA’S COUP FAILS ON 11 MARCH',
    sub: 'Soldiers linked to Spínola try to seize power; Spínola flees to Spain. Government responds with the nationalisation of the banks and a Council of the Revolution.',
    items: [
      { title: 'Lisbon', text: 'On 11 March, paratroopers attacked RAL 1 and attempted a coup d’état. The attempt failed; Spínola took refuge in Spain. On the 14th, the Government nationalised the banks and created the Council of the Revolution.' },
      { title: 'Economy', text: 'Banks and large companies pass to the State; workers’ commissions multiply; agrarian reform advances in the Alentejo. Employers speak of chaos; the left speaks of victory.' },
      { title: 'Constituent Assembly', text: 'The MFA–Parties Pact promises free elections to the Constituent Assembly on 25 April. The PCP, the PS, the PPD and the CDS prepare; the radical right denounces usurpation.' },
    ],
    memoFrom: 'Council of the Revolution',
    memoRole: 'Confidential',
    memoSubject: '11 March, the nationalisations and the April elections',
    memoParagraphs: [
      'The attempted coup of 11 March accelerated the revolution: the banks were nationalised on the 14th, the Council of the Revolution concentrated powers and the MFA saw its radical wing grow. The left demands going all the way; moderates warn that a revolution without elections loses its authority.',
      'The election to the Constituent Assembly sets the course: respecting the vote can give the revolution legitimacy; postponing it or sharing power without elections opens the way to a people’s republic — or to armed reaction.',
    ],
    agenda: ['11 March and the nationalisations', 'COPCON and order in the streets', 'The elections of 25 April'],
  },
  32: {
    masthead: 'A Hora Nova',
    edition: 'Lisbon · July 1975 · 2$50',
    lead: 'CONSTITUENT ASSEMBLY: PS WINS WITH 37.9%',
    sub: 'Turnout of 91.7% in the first free elections in 50 years. PS ahead of PPD, PCP and CDS. Decolonisation accelerates; retornados arrive in their hundreds of thousands.',
    items: [
      { title: 'Elections', text: 'On 25 April 1975, 91.7% of voters went to the polls: PS 37.9%, PPD 26.4%, PCP 12.5%, CDS 7.6%. Mário Soares’s PS claims the right to govern according to the result.' },
      { title: 'Decolonisation', text: 'Mozambique becomes independent on 25 June, Cape Verde on 5 July and São Tomé and Príncipe on 12 July. Angola prepares for November; Timor is torn between parties.' },
      { title: 'North', text: 'In July, the PS and the PPD leave the Government after new anti-communist demonstrations in Lisbon (Fonte Luminosa) and Braga. Violence against left-wing offices begins to spread in the North and Centre.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'The mandate of the ballot box, the retornados and tension in the North',
    memoParagraphs: [
      'The people voted mainly for the moderate left and the centre-right. Respecting the result gives the Constituent Assembly authority to write the Constitution; sharing power with the MFA and the radical left may save the revolution, but drives away voters and widens the fracture.',
      'The independence of the provinces throws hundreds of thousands of retornados into Portugal. Welcoming them with a national plan costs money and creates friction; leaving them to their fate poisons the North and the whole country.',
    ],
    agenda: ['The result at the ballot box', 'Decolonisation and the retornados', 'The Government and violence in the North'],
  },
  33: {
    masthead: 'A Hora Nova',
    edition: 'Lisbon · September 1975 · 3$00',
    lead: 'HOT SUMMER: ATTACKS AND MARCHES DIVIDE THE COUNTRY',
    sub: 'Left-wing party and newspaper offices attacked in the North and Centre; responsibility attributed to clandestine anti-communist groups. Braga, Fonte Luminosa, the Document of the Nine and the fall of Vasco Gonçalves.',
    items: [
      { title: 'Violence', text: 'Between July and August, attacks on PCP and left-wing offices multiply in the North and Centre; there are deaths in Aveiro, Guimarães, Famalicão and Fafe. Responsibility is attributed to clandestine anti-communist groups, with no proven single command.' },
      { title: 'Army', text: 'The Document of the Nine (8 August), from moderate officers, proposes a pluralist way out. Vasco Gonçalves falls at the end of August; in September the Sixth Provisional Government, under Pinheiro de Azevedo, takes office.' },
      { title: '25 November', text: 'On 25 November, about a thousand paratroopers from Tancos occupy the Monsanto Air Region and air bases. Costa Gomes declares a state of siege in the Lisbon region; officers of the Group of Nine regain control.' },
    ],
    memoFrom: 'Council of the Revolution',
    memoRole: 'Confidential',
    memoSubject: 'The Hot Summer, the Church of the North and 25 November',
    memoParagraphs: [
      'The country lives between fear and anger: Catholic families in the North fear an anti-clerical revolution; left-wing militants fear a right-wing reaction; the Army is divided between COPCON, the Gonçalvistas and the Nine. Attacks such as those in Famalicão and Fafe are attributed to clandestine anti-communist networks — with no single command, but with support from parts of the Church and from abroad.',
      'On 25 November, a military attempt by the radical left is defeated by the moderate faction. How the Government responds — legality, state of siege or mobilisation of the streets — decides whether Portugal will have the 1976 Constitution or a civil war.',
    ],
    agenda: ['The Hot Summer', 'The Church of the North', '25 November'],
  },
  34: {
    masthead: 'A Hora Nova',
    edition: 'Lisbon · April 1976 · 3$50',
    lead: 'CONSTITUTION APPROVED; ELECTIONS ON 25 APRIL',
    sub: 'Constituent Assembly approves on 2 April the text that enters into force on 25 April 1976. First free legislative elections mark the end of the PREC.',
    items: [
      { title: 'Constitution', text: 'On 2 April 1976, the Constituent Assembly approves the Constitution: pluralist democracy, universal suffrage, fundamental rights — and nationalisations, agrarian reform and workers’ rights as the conquests of April.' },
      { title: 'Elections', text: 'On 25 April 1976, the country votes in the first free legislative elections in 50 years; the PS wins and Mário Soares prepares to lead the Government. On 27 June, Ramalho Eanes is elected President.' },
      { title: 'World', text: 'Angola becomes independent on 11 November 1975; East Timor proclaims independence on 28 November and is invaded by Indonesia on 7 December. The retornados keep arriving.' },
    ],
    memoFrom: 'Presidency of the Republic',
    memoRole: 'Confidential',
    memoSubject: 'The Constitution, the elections and the consolidation of the Republic',
    memoParagraphs: [
      'The Constitution was written as a fragile compromise between the parties, the MFA and social movements. Applying it with free elections and transfer of power consolidates democracy; changing it to halt the conquests of April restores the conservative order; subordinating it to revolutionary power or military tutelage opens a people’s republic or a new authoritarianism.',
      'On 25 April 1976, the country can close the cycle opened in 1961 with genuine elections. How it governs until then decides the regime that emerges from the PREC.',
    ],
    agenda: ['The 1976 Constitution', 'The elections of 25 April', 'The consolidation of the Republic'],
  },
};

export interface EnScene {
  title: string;
  eyebrow?: string;
  dateLabel: string;
  blocks: string[];
  choices: Record<string, { label: string; outcome: string; aideLine?: string }>;
  interlude?: { days: string; line: string };
}

export const EN_SCENES: Record<string, EnScene> = {
  p_santa_maria: {
    title: 'The missing liner',
    eyebrow: 'Palace of São Bento · Office of the President of the Council',
    dateLabel: '24 January 1961',
    blocks: [
      'The telephone rings before seven in the morning. On the other end, the restrained voice of a naval officer: the liner Santa Maria, the largest ship of the Colonial Company, never reached Miami. It left Lisbon on 9 January, called at La Guaira and Curaçao, and after that — silence.',
      'Over the following hours the picture fills in. In the early hours of 22 January, a commando of some twenty Portuguese and Spaniards seized the ship. At their head is Captain Henrique Galvão, a former officer of the regime exiled in Venezuela, speaking for a “Revolutionary Iberian Directorate of Liberation”. On board were some six hundred passengers and three hundred and fifty crew. The third officer tried to resist and was shot dead.',
      'The ship has vanished into the Atlantic. Half the world’s press lives on the story: a course for Africa, a landing in Angola, a revolt against the Government. The Americans have sent aircraft to search. The telephone rings again: General Botelho Moniz, Minister of Defence, asking for instructions — and President Américo Tomás, asking what to tell the newspapers.',
      'Mr President of the Council, this is not a robbery: it is a political affront mounted from abroad. If we answer with fire, we give Galvão the justification he wants. If we answer with silence, the world decides for us.',
    ],
    choices: {
      dura: {
        label: 'Piracy is piracy. Demand the ship back and treat Galvão as a common criminal.',
        outcome:
          'The official note never uses the word political: it speaks of piracy, of bandits in the pay of foreign interests. The government press repeats it. Abroad, however, Galvão’s name fills newspapers and bulletins, and the Santa Maria — renamed Santa Liberdade — enters Recife on 2 February. The passengers disembark; the hijackers receive asylum in Brazil; the ship returns to the Tagus on the 16th, dressed overall as if nothing had happened. The world has seen the regime humiliated.',
      },
      silencio: {
        label: 'Silence. The Navy and the Foreign Ministry handle it away from the newspapers.',
        outcome:
          'For days the Government says nothing. The Navy searches for the ship; diplomats in Rio and Washington work discreetly. The Santa Maria reaches Recife on 2 February and the crisis dissolves within days. The country learned little and late. Foreign capitals noted that the regime had a fragile flank.',
      },
      mobiliza: {
        label: 'Turn the affront into a cause: denounce the foreign hand and mobilise the country.',
        outcome:
          'Radio and newspapers speak of an international conspiracy against Portugal. Demonstrations of support follow in Lisbon and Oporto. The Santa Maria reaches Recife on 2 February and the hijackers receive asylum in Brazil. The street, summoned by the National Union, answers; the chancelleries do not. And nobody in Lisbon yet knows that, while the ship crossed the Atlantic, another fire was being prepared in Angola.',
      },
    },
    interlude: {
      days: 'Two weeks later',
      line: 'Mr President, the Santa Maria has reached Recife. Half the world is talking about it; the chancelleries await our note.',
    },
  },
};

export const EN_OPERATIONS: Record<string, { name: string; blurb: string; note: string }> = {
  op_norte: {
    name: 'Operation Viriato — recapture of the North',
    blurb: 'Mixed columns, paratroopers and air support to retake villages and reopen farms in northern Angola.',
    note: 'Available in 1961, with at least 12k men in Angola and Mobility ≥ 30%.',
  },
  op_sanzalas: {
    name: 'Psychological action campaign in the sanzalas',
    blurb: 'Information teams, schools and services among rural populations, covered by the Air Force, to separate the guerrillas from the people.',
    note: 'Available in 1961–62, with Psychological Action ≥ 35%. Support +2 and slower guerrilla growth next quarter.',
  },
  op_comandos: {
    name: 'Marine raid on UPA bases',
    blurb: 'A sensitive short operation: landing, assault on camps and capture of materiel, carried out by Marines and Commandos.',
    note: 'Available in 1961–62, with at least 18k men and Marines ≥ 30%.',
  },
  op_fronteira: {
    name: 'Border interdiction operation',
    blurb: 'Patrols and posts along the Congo border to cut UPA infiltration routes and resupply of external bases.',
    note: 'Available in 1962, with at least 20k men; can be launched only once. Reduces guerrilla recovery next quarter.',
  },
  op_aldeamentos: {
    name: 'Villages and farmland in the North',
    blurb: 'Rural resettlement programme in Angola: villages beside garrisons, farmland and access roads to separate the population from the guerrillas.',
    note: 'Available in 1962–63, with Occupation ≥ 40% and at least 18k men in Angola.',
  },
  op_guine_patrulhas: {
    name: 'Naval and river patrols in Guinea',
    blurb: 'Gunboats and marine detachments patrol the rivers and rice fields of southern Guinea, cutting PAIGC infiltration routes from Conakry.',
    note: 'Available in 1963. Pushes the guerrillas back in Guinea and secures control of the rivers and paddies.',
  },
  op_tridente: {
    name: 'Operation Tridente — recapture of the Como islands',
    blurb: 'A 71-day conventional offensive with Cavalry Battalion 490 (BCav 490), marines, paratroopers, artillery and air power to retake the islands of Caiar, Como and Catungo, PAIGC bases in southern Guinea.',
    note: 'Available in 1964. Retakes the Como islands and pushes the guerrillas back — but the PAIGC returns once the force withdraws.',
  },
  op_aguia: {
    name: 'Operation Águia — Maconde, Cabo Delgado',
    blurb: 'Agrupamento 23 (BCaç 558 and BCaç de Nampula), artillery and air power sweep the Maconde plateau between the Rovuma and the Messalo in nomadisation phases.',
    note: 'Available in 1965. Strikes FRELIMO bases on the plateau; the guerrillas avoid battle and the plateau population drifts away.',
  },
  op_grifo: {
    name: 'Operation Grifo — ambush in the Guileje corridor',
    blurb: 'Paratroopers of the AB2 company ambush a PAIGC column in the Guileje corridor, southern Guinea.',
    note: 'Available in 1966. A hard ambush in the Guileje corridor: the column is hit, but a Portuguese captain is killed and there is no political credit.',
  },
  op_africanizacao: {
    name: 'Local recruitment and African troops',
    blurb: 'Expanded recruitment of Angolan soldiers into the Army, with instruction in Portuguese and promotion of local corporals and sergeants.',
    note: 'Available in 1966–68, with at least 18k men in Angola. Increases war effort in Angola and builds a more African Army.',
  },
  op_tete: {
    name: 'Sector F — Tete and Cahora Bassa',
    blurb: 'A new military command in Tete, with garrisons, engineers and roads to protect the Zambian border and the future Cahora Bassa dam.',
    note: 'Available in 1967–68. Secures Tete’s border and the Zambezi corridor before FRELIMO arrives.',
  },
  op_mar_verde: {
    name: 'Operation Mar Verde — Conakry',
    blurb: 'Amphibious raid by marines and Guinean dissidents on Conakry to overthrow Sékou Touré, neutralise the PAIGC and free 26 Portuguese prisoners.',
    note: 'Available in 1970. High risk: frees the prisoners, but Touré survives, Cabral is absent, and the UN and OAU condemn Portugal.',
  },
  op_no_gordio: {
    name: 'Operation Nó Górdio — Maconde plateau',
    blurb: 'The largest offensive of the war: more than 8,000 men, commandos, paratroopers, marines, artillery and aircraft encircle FRELIMO bases on the Maconde plateau.',
    note: 'Available in 1970. A political and media victory; the bases are found abandoned and FRELIMO shifts to Tete.',
  },
  op_marosca: {
    name: 'Operation Marosca — reprisal in Tete',
    blurb: 'A reprisal against villages suspected of supporting FRELIMO in Tete district, kept secret and without any communiqué.',
    note: 'Available in 1972. Secret reprisal: immediate local effect, but the international scandal eventually surfaces.',
  },
};

export const EN_ENDINGS: Record<EndingId, { kicker: string; title: string; paragraphs: string[]; seeds: string[] }> = {
  abril: {
    kicker: 'End · 1974',
    title: 'The 25th of April',
    paragraphs: [
      '25 April 1974. The Armed Forces Movement brings down the Estado Novo in Lisbon. The country that takes to the streets is no longer the country of 1961: three fronts at war, more than a million emigrants, a youth that no longer believes, and an Army tired of obeying.',
      'Power passes to the National Salvation Junta. Law 7/74 opens the way to independence for the provinces; Algiers (26 August) and Lusaka (7 September) negotiate with the PAIGC and FRELIMO. The war ends without victory — and a revolution begins that nobody in São Bento foresaw.',
    ],
    seeds: [
      'Decolonisation and democracy: the 1975 Constituent Assembly and the Portugal born after 1974.',
      'The empire of 1961 ends in 1975, with independence for Angola, Mozambique, Guinea, Cape Verde, São Tomé and Timor.',
      'The wounds of thirteen years of war — the dead, the emigrants, the retornados — mark the decades that follow.',
    ],
  },
  acordo: {
    kicker: 'End · 1974',
    title: 'The Negotiated Peace',
    paragraphs: [
      '1974. The Government that inherited the Estado Novo in 1968 reaches the end of the empire at a negotiating table, not in Algiers or Lusaka. The contacts of 1972 and the political opening bear fruit: a ceasefire and self-determination agreement is signed, with progressive autonomy and negotiations towards independence.',
      'It is nobody’s victory. The movements demand more than they were given; the settlers and the generals feel betrayed; the UN and the OAU watch closely. But in 1974 there is a chance that the war ends with a signature rather than with bloodshed.',
    ],
    seeds: [
      'A negotiated transition: autonomy, a referendum or independence in stages, with guarantees for the populations.',
      'Peace arrives by agreement; democracy in Lisbon still has to be won.',
      'The country that emerges from 1974 is smaller — and perhaps freer.',
    ],
  },
  democracia: {
    kicker: 'End · 1974',
    title: 'Democracy Won',
    paragraphs: [
      '1974. After eight years of reform, the country reaches 1974 with free elections and a Constituent Assembly. The Estado Novo ends without revolution in the streets: it ends at the ballot box, through what the reforms of 1961–74 made possible.',
      'The war is still settled at the negotiating table, with self-determination for the provinces. It is neither the shortest nor the safest road; it is the one that gives Portuguese democracy a legitimacy no coup could confer.',
    ],
    seeds: [
      'Democracy from within: free elections, freedom of the press, parties and trade unions.',
      'Decolonisation is negotiated with those who bear arms and with those who cast votes.',
      '25 April will be remembered as a transition — or as the revolution that was not needed.',
    ],
  },
  punho: {
    kicker: 'End · 1974',
    title: 'The Closed Fist',
    paragraphs: [
      '1974. The Estado Novo holds. The three fronts hold, PIDE/DGS arrests the captains before they can plot, and the country stays shut in on itself. The Government calls it victory; the country calls it exhaustion.',
      'The war enters its fourteenth year with no military solution in sight. The empire survives through isolation, censorship and emigration. The fist closes hard — and it is when it closes that the arm begins to tire.',
    ],
    seeds: [
      'There is no 25 April in 1974: the regime goes on, ever more alone and more hardened.',
      'When change comes, it will be rupture — or it will not come at all.',
      'Millions of Portuguese keep emigrating; the provinces keep bleeding.',
    ],
  },
  junta: {
    kicker: 'End · 1974',
    title: 'The Military Junta',
    paragraphs: [
      '1974. The final crisis does not lead to a democratic revolution but to a military junta. The generals seize the Palace and rule in the name of order, the Fatherland and the Overseas territories; parties are banned, censorship remains, and the captains are arrested or dispersed across the three fronts.',
      'The empire turns military: negotiating is treason, resisting is duty. The war goes on with no end date, and the country is handed over to the barracks and a war economy that emigration and expensive oil will drain dry.',
    ],
    seeds: [
      'A military dictatorship in Portugal: no parties, no free press, no elections.',
      'War becomes destiny: independence for the provinces is postponed to a future without a date.',
      'When the junta falls, it will fall as violently as it arrived.',
    ],
  },
  democracia1976: {
    kicker: 'End · Book VI · 1976',
    title: 'The Republic of Carnations',
    paragraphs: [
      '1976. On 2 April the Constituent Assembly approves the Constitution of the Portuguese Republic; on 25 April, two years after 25 April 1974, it enters into force and the country votes in the first free legislative elections in fifty years. The PS wins; in June, Ramalho Eanes is elected President. The cycle opened in 1961 closes in a pluralist democracy, with the conquests of April — nationalisations, agrarian reform, workers’ rights — written into law.',
      'It was not a clean transition: there was violence in the Hot Summer, houses and offices destroyed, deaths, a 25 November on the edge of civil war, hundreds of thousands of retornados arriving from the independent provinces. Portuguese democracy is born with these wounds — and with the stubbornness of those who, in 1975, chose legality over the victory of a faction.',
    ],
    seeds: [
      'The 1976 Constitution enshrines a compromise between pluralist democracy and the conquests of April; its revision will shape the following decades.',
      'Decolonisation is completed: Angola independent on 11 November 1975, East Timor proclaimed on 28 November and invaded by Indonesia on 7 December.',
      'The retornados, the wounds of war and the years of economic adjustment will test the young democracy.',
    ],
  },
  'republica-popular': {
    kicker: 'End · Book VI · 1976',
    title: 'The People’s Republic',
    paragraphs: [
      '1976. The revolution does not stop in April: workers’ commissions, COPCON and the revolutionary left take the lead. Elections are subordinated to popular power or postponed; banking, industry and land pass to the State and to the commissions; the Constitution is born as a programme of transition to socialism, not as a compromise between parties.',
      'The country enters an experience of rupture that no Western power recognises gladly. There is bread, literacy and pride in the occupied factories; there are also prisons, assemblies dominated by activists and an exodus of managers and owners. The People’s Republic of Portugal is young, isolated and surrounded from within — and does not yet know whether it will survive itself.',
    ],
    seeds: [
      'A people’s republic of socialist inspiration: single party or left front, planned economy, alliance with the Soviet bloc and Cuba.',
      'Western embargo and the flight of capital and skilled workers test the economy; NATO and post-Franco Spain watch with hostility.',
      'Freedom of the press and opposition is formal or non-existent: the revolution devours its own moderates.',
    ],
  },
  'ordem-conservadora': {
    kicker: 'End · Book VI · 1976',
    title: 'The Restored Order',
    paragraphs: [
      '1976. The mobilisation of the Catholic North, the retornados and conservative networks has won the street and the barracks. After a period of strong governments and repeatedly postponed or limited elections, order is restored in the name of the Nation and social peace: nationalisations are revised, agrarian reform halted, left-wing parties watched and the press disciplined.',
      'Democracy does not arrive in 1976 — or arrives only in part, with a weak Parliament and a Government ruling by decree. The country finds order and some prosperity again, at the cost of a freedom promised for later. Those who lived through the Hot Summer know that the border between order and authoritarianism is a very thin line.',
    ],
    seeds: [
      'A low-intensity democracy or a new nationalism-tinged, Catholic authoritarianism, with elections postponed.',
      'The economy stabilises with foreign help; the retornados are integrated by force of labour and propaganda.',
      'The left goes underground; the memory of April divides the country for generations.',
    ],
  },
  'guerra-civil': {
    kicker: 'End · Book VI · 1976',
    title: 'The Divided Country',
    paragraphs: [
      '1976. The Hot Summer does not end with autumn: attacks on one side and occupations and militias on the other feed each other, the State loses its monopoly of force and the country splits into zones of influence. 25 November does not close the crisis — it opens it: military units and armed groups fight around Lisbon and in the northern district capitals.',
      'It is not yet a declared civil war, but nobody believes a decree alone can prevent one. Foreign embassies evacuate families; the United Nations calls for mediation; the retornados and peasants flee the confrontation zones. The Portugal that emerges from April is a country cut in two — and neither side alone can reunite it.',
    ],
    seeds: [
      'Prolonged armed political violence, with faction-controlled zones and possible foreign intervention.',
      'The economy falls apart; exodus and hunger return to the order of the day.',
      'The democracy of 1976 is postponed indefinitely — or never arrives in the form in which it was dreamed.',
    ],
  },
  'presidencialismo-spinolista': {
    kicker: 'End · Book VI · 1976',
    title: 'The Soldier-President',
    paragraphs: [
      '1976. Instead of a strong Parliament, the country chooses an authority above the parties: a soldier-President with exceptional powers, or a monarchical restoration that returns to the Crown the role of national arbiter. The Constitution is granted or approved under tutelage; parties exist but govern under watch; nationalisations are corrected and order guaranteed by a militarised executive.',
      'It is the “solution from above” that monarchists and conservatives dreamed of in moments of deadlock: it avoids civil war and the revolutionary leap, but pays the price with a façade democracy. Portugal finds a leader again — and loses, for many years, the chance to govern itself without a tutor.',
    ],
    seeds: [
      'A strong military-style presidency or a monarchical restoration: elections exist, but power sits above them.',
      'Decolonisation is completed by agreement; the retornados are integrated under a discourse of national unity.',
      'The democratic opposition waits for its hour; the memory of 25 April becomes the banner of those fighting for genuine elections.',
    ],
  },
};

export const EN_SUCCESSORS: Record<SuccessorId, { kicker: string; title: string; paragraphs: string[]; seeds: string[] }> = {
  caetano: {
    kicker: 'The successor · continuity',
    title: 'President of the Council · 27 September 1968',
    paragraphs: [
      'On 26 September 1968, Américo Tomás dismisses Salazar on grounds of health and appoints Marcelo Caetano, law professor, former rector and member of the Council of State. On the 27th, Caetano takes office promising “continuity that is movement” and a Government of “ordinary men”.',
      'Caetano inherits the whole Estado Novo — three fronts at war, PIDE, censorship and the pledge to defend the overseas provinces. He promises “evolution within continuity” and a Spring that the ultras and President Tomás will strive to limit. Salazar stays in São Bento, fed a fake newspaper telling him he still governs, until his death on 27 July 1970.',
    ],
    seeds: [
      'The Marcelist Spring: the 1969 elections, the Liberal Wing, the 1971 constitutional revision with “progressive autonomy” — and the gradual closing of the opening.',
      'The war goes on across three fronts: Spínola in Guinea, Nó Górdio in Mozambique (1970), Mar Verde (1970), the attrition until 1974.',
      'When Salazar dies in 1970, Caetano is left without the myth — and with the generals at the door.',
    ],
  },
  moreira: {
    kicker: 'The successor · reform with continuity',
    title: 'President of the Council · 27 September 1968',
    paragraphs: [
      'After consulting the Council of State and the military chiefs, Américo Tomás chooses Adriano Moreira — the Overseas Minister who survived the battles of 1961–62 and whom the country identifies with social reform and the promise of progressive autonomy. On 27 September 1968, Moreira takes office with a mandate to reform without breaking.',
      'The new President of the Council inherits the Estado Novo and the three fronts, but also the credit of the reforms he made and the memory of not yielding to the settlers and the generals. PIDE and Tomás watch him; Salazar stays in São Bento, fed a fake newspaper telling him he still governs, until his death on 27 July 1970.',
    ],
    seeds: [
      'Progressive autonomy for real: statutes, elected councils and possible negotiation with Guinea and Cape Verde (the seed of Senghor).',
      'The hardliners and the settlers resist: every reformist step faces the Army, PIDE and the interests of Angola and Mozambique.',
      'By 1974 the question will no longer be whether independence comes, but whether Portugal negotiates it or loses it in the streets.',
    ],
  },
  nogueira: {
    kicker: 'The successor · the closed fist',
    title: 'President of the Council · 27 September 1968',
    paragraphs: [
      'The generals and the hardline wing impose on Américo Tomás the name of Alberto Franco Nogueira, Foreign Minister since 1961, the voice of “proudly alone” and an implacable opponent of any understanding with the UN or the movements. On 27 September 1968, Nogueira takes office with a programme of total resistance.',
      'The new President of the Council governs with the Army, PIDE and the National Union, without a single political opening. The war continues on three fronts and the country deepens its isolation, leaning on South Africa and Rhodesia. Salazar stays in São Bento, fed a fake newspaper telling him he still governs, until his death on 27 July 1970.',
    ],
    seeds: [
      'War without end or negotiation: more isolation, more emigration, more international pressure.',
      'The military temptation: the generals feel entitled to run the country like a barracks.',
      'When the war becomes untenable, change will not come from above — it will come from a revolution.',
    ],
  },
  deslandes: {
    kicker: 'The successor · military tutelage',
    title: 'President of the Council of a national salvation junta · 27 September 1968',
    paragraphs: [
      'Lacking confidence in a Government that has lost the streets and the barracks, the military chiefs block Caetano’s path. Américo Tomás, with no viable alternative, calls on General Venâncio Deslandes — Chief of the General Staff — to lead a “national salvation junta” with PIDE and the ultras. On 27 September 1968, Deslandes takes office.',
      'The new Government promises order, austerity and military victory. It rules by military decree, with the country on three fronts and an officer corps divided between obeying and plotting. Salazar stays in São Bento, fed a fake newspaper telling him he still governs, until his death on 27 July 1970.',
    ],
    seeds: [
      'A military junta rules Portugal: more censorship, more war, more tutelage from the barracks.',
      'The captains and lieutenants serving on the three fronts become the only organised counter-power.',
      'In 1974 the regime’s fall will be military, swift and confused — or there will be no 1974 as we know it.',
    ],
  },
};

export function briefingInLang(
  b: Briefing,
  turn: number,
  lang: Lang,
  flags: Record<string, number | string | boolean> = {},
): { briefing: Briefing; translated: boolean } {
  const en = lang === 'en' ? EN_BRIEFINGS[turn] : undefined;
  if (!en) return { briefing: b, translated: lang === 'pt' };
  const merged: Briefing = { ...b, ...en };
  if (turn === 1) {
    merged.lead = flags.rapidamenteEmForca ? 'PORTUGUESE CONTINGENTS ALREADY IN LUANDA' : 'REINFORCEMENTS ON THEIR WAY TO ANGOLA';
    merged.sub = flags.aberturaAbril1961
      ? 'Opening government: Botelho Moniz stays at Defence; Moreira at Overseas, Franco Nogueira at the Necessidades.'
      : 'Government reshuffled: Salazar takes Defence; Moreira at Overseas, Franco Nogueira at the Necessidades.';
  }
  return { briefing: merged, translated: true };
}

export function sceneInLang(scene: SceneDef, lang: Lang): { scene: SceneDef; translated: boolean; interlude?: { days: string; line: string } } {
  const en = lang === 'en' ? EN_SCENES[scene.id] : undefined;
  if (!en) return { scene, translated: lang === 'pt' };
  if (en.blocks.length !== scene.blocks.length) return { scene, translated: false };
  const blocks = scene.blocks.map((b, i) => ({ ...b, text: en.blocks[i], speaker: b.kind === 'speech' ? b.speaker : b.speaker }));
  const choices = scene.choices.map((c) => {
    const ec = en.choices[c.id];
    return ec ? { ...c, label: ec.label, outcome: ec.outcome, aideLine: ec.aideLine ?? c.aideLine } : c;
  });
  return {
    scene: { ...scene, title: en.title, eyebrow: en.eyebrow ?? scene.eyebrow, dateLabel: en.dateLabel, blocks, choices },
    translated: true,
    interlude: en.interlude,
  };
}

export function opInLang(op: OperationDef, lang: Lang): { op: OperationDef; name: string; blurb: string; note: string; translated: boolean } {
  const en = lang === 'en' ? EN_OPERATIONS[op.id] : undefined;
  if (!en) return { op, name: op.name, blurb: op.blurb, note: op.note, translated: lang === 'pt' };
  return { op, name: en.name, blurb: en.blurb, note: en.note, translated: true };
}

export function requirementTextInLang(op: OperationDef, lang: Lang, base: (op: OperationDef) => string): string {
  if (lang !== 'en') return base(op);
  const parts: string[] = [];
  if (op.theatre === 'guine') parts.push('Guinea');
  if (op.theatre === 'mocambique') parts.push('Mozambique');
  if (op.fromTurn >= 0) {
    const from = yearOfTurn(op.fromTurn);
    const to = yearOfTurn(op.toTurn);
    parts.push(from === to ? `${from}` : `${from}–${to}`);
  }
  if (op.minTroops > 0) parts.push(`≥ ${op.minTroops}k men`);
  const axisLabels: Record<string, string> = { mobilidade: 'Mobility', ocupacao: 'Occupation', psicossocial: 'Psychological action' };
  const branchLabels: Record<string, string> = { exercito: 'Army', forcaAerea: 'Air Force', fuzileiros: 'Marines' };
  for (const [k, v] of Object.entries(op.requires?.axis ?? {})) parts.push(`${axisLabels[k] ?? k} ≥ ${v}%`);
  for (const [k, v] of Object.entries(op.requires?.branch ?? {})) parts.push(`${branchLabels[k] ?? k} ≥ ${v}%`);
  return parts.join(' · ');
}

export function endingInLang(def: EndingDef, id: EndingId, lang: Lang): { ending: EndingDef; translated: boolean } {
  if (lang === 'en' && EN_ENDINGS[id]) {
    const en = EN_ENDINGS[id];
    return { ending: { ...def, kicker: en.kicker, title: en.title, paragraphs: en.paragraphs, seeds: en.seeds }, translated: true };
  }
  return { ending: def, translated: lang === 'pt' };
}

export function successorInLang(def: SuccessorDef, id: SuccessorId, lang: Lang): { successor: SuccessorDef; translated: boolean } {
  if (lang === 'en' && EN_SUCCESSORS[id]) {
    const en = EN_SUCCESSORS[id];
    return { successor: { ...def, kicker: en.kicker, title: en.title, paragraphs: en.paragraphs, seeds: en.seeds }, translated: true };
  }
  return { successor: def, translated: lang === 'pt' };
}


export const EN_ROLES: Record<string, string> = {
  'Governador-Geral de Angola': 'Governor-General of Angola',
  'Governador-Geral e Comandante-Chefe de Angola': 'Governor-General and Commander-in-Chief of Angola',
  'Comandante das forças em Angola': 'Commander of forces in Angola',
  'Missionário no Norte de Angola': 'Missionary in northern Angola',
  'Professor primário em Malanje': 'Primary-school teacher in Malanje',
  'Agricultor português no Uíge': 'Portuguese farmer in Uíge',
  'Inspector da PIDE': 'PIDE inspector',
  'Mãe de um universitário convocado': 'Mother of a conscripted student',
  'Oficial do Exército em Angola': 'Army officer in Angola',
  'Governador-Geral da Guiné': 'Governor-General of Guinea',
  'Ministro dos Negócios Estrangeiros': 'Minister of Foreign Affairs',
  'Governador-Geral e Comandante-Chefe da Guiné': 'Governor-General and Commander-in-Chief of Guinea',
  'Governador-Geral de Moçambique': 'Governor-General of Mozambique',
  'Professora primária em Cabo Delgado': 'Primary-school teacher in Cabo Delgado',
  'Presidente da República': 'President of the Republic',
  'Comandante do COPCON': 'COPCON Commander',
  'Primeiro-Ministro': 'Prime Minister',
  'Secretário-Geral do PS': 'Secretary-General of the PS',
  'Associação de retornados das províncias': 'Association of retornados from the provinces',
  'Pároco no Norte · porta-voz do clero': 'Parish priest in the North · spokesman for the clergy',
  'Chefe do Estado-Maior do Exército': 'Chief of the Army General Staff',
  'Chefe de Gabinete': 'Chief of Staff',
};

export function roleInLang(role: string, lang: Lang): string {
  return lang === 'en' ? EN_ROLES[role] ?? role : role;
}

export interface EnRequest {
  title: string;
  summary: string;
  letter: string[];
  options: Record<string, { label: string; letterTitle?: string; letterParagraphs?: string[] }>;
}

export const EN_REQUESTS: Record<string, EnRequest> = {
  req_estrada: {
    title: 'The track between Uíge and Sanza Pombo',
    summary: '150 thousand contos to open the Uíge–Sanza Pombo track and garrison twelve villages.',
    letter: [
      'Mr President, the North is cut off for lack of roads. The UPA reaches Sanza Pombo in one night; my column takes two weeks. I ask for 150 thousand contos to open sixty kilometres of track between Uíge and Sanza Pombo, with bridges and twelve garrisoned villages.',
      'I do not promise it will end the war. I promise that when the column arrives, it will find no ashes left.',
    ],
    options: {
      sim: {
        label: 'Grant the 150 thousand contos',
        letterTitle: 'The Sanza Pombo track is open',
        letterParagraphs: [
          'Mr President, the track is open. Captain Mendes’s column went from Uíge to Sanza Pombo in three days, with water, ammunition and a full company.',
          'The villages along the way received protection. Captain Mendes asks me to tell you that, for the first time, his men arrived before the UPA.',
        ],
      },
      parcial: {
        label: 'Grant in part — 75 thousand',
        letterTitle: 'The track goes halfway',
        letterParagraphs: [
          'Mr President, the first thirty kilometres are open. Beyond the river the track ends in the bush and the columns still lose a week going around.',
          'We did what the escudos allowed. Half the road is done — and the other half still belongs to the enemy.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for roads',
        letterTitle: 'The column reached Sanza Pombo too late',
        letterParagraphs: [
          'Mr President, without a road the column took ten days to reach Sanza Pombo. By the time it arrived, three villages had been burned and the village head was dead.',
          'I will not ask you again for the same thing. But let it be recorded: it was not troops that were missing — it was the road.',
        ],
      },
    },
  },
  req_helicopteros: {
    title: 'Helicopters and transport aircraft',
    summary: '120 thousand contos for helicopters and transport planes in the North.',
    letter: [
      'Mr President, my soldiers walk and the wounded come back on their comrades’ backs. I ask for 120 thousand contos for helicopters and transport aircraft: one hour of flight is worth a week of column.',
      'With aircraft I reach attacked villages the same day. Without them, I arrive in time to bury the dead.',
    ],
    options: {
      sim: {
        label: 'Grant the 120 thousand contos',
        letterTitle: 'The first helicopters have arrived',
        letterParagraphs: [
          'Mr President, the first helicopters have begun flying in the North. The wounded reach Luanda in two hours, not four days; two attacked villages received help before nightfall.',
          'The pilots ask for more airstrips. Army officers look at the sky with respect — and a touch of envy.',
        ],
      },
      parcial: {
        label: 'Grant in part — 60 thousand',
        letterTitle: 'Two planes and no helicopter',
        letterParagraphs: [
          'Mr President, with 60 thousand I bought two transport aircraft and rented an airstrip. They carry supplies and orders; they cannot lift wounded out of the bush.',
          'We kept half of what I asked for. We also kept half of the illusions.',
        ],
      },
      nao: {
        label: 'Refuse — war is fought on foot',
        letterTitle: 'The wounded still come on their backs',
        letterParagraphs: [
          'Mr President, I write from the North, where you do not know me. My platoon carried six wounded from an operation; two died on the way, on their comrades’ backs, because there was no aircraft.',
          'Nobody here questions your reasons. I only ask that when you sign a dispatch about Angola, you remember that the numbers on your desk have names.',
        ],
      },
    },
  },
  req_missoes: {
    title: 'Roofs and medicines for three missions',
    summary: '70 thousand contos for roofs, medicines and protection for the missions of the North.',
    letter: [
      'Mr President, I have three missions in the North, between Uíge and the Congo. Roof tiles, quinine and powdered milk are lacking; and men are lacking to ensure the neighbouring villages are not burned by anyone — by either side.',
      'I ask for 70 thousand contos. It is not charity: it is the only presence of the State those people have seen in years.',
    ],
    options: {
      sim: {
        label: 'Grant the 70 thousand contos',
        letterTitle: 'The missions held out',
        letterParagraphs: [
          'Mr President, the roofs are new and the quinine arrived in time. When the UPA men passed the Quibaxe mission, they found the villages full and nobody fled.',
          'I do not promise they will pray for you. I promise that this week nobody at those three missions went hungry or was afraid alone.',
        ],
      },
      parcial: {
        label: 'Grant in part — 35 thousand',
        letterTitle: 'Enough for the roofs',
        letterParagraphs: [
          'Mr President, 35 thousand roofed two missions and bought half the quinine I asked for. The third mission still has a thatched roof and the children still have fever.',
          'I am grateful for what came. God and you will know what to do with what was missing.',
        ],
      },
      nao: {
        label: 'Refuse — the missions must fend for themselves',
        letterTitle: 'The Quibaxe mission was burned',
        letterParagraphs: [
          'Mr President, I write from the bush, with what is left of the Quibaxe mission. Last night armed men came in; they burned the roof, the beds and the school. Three catechists died.',
          'I will not ask you for anything. I only ask that, if anyone ever asks you, you tell the families that you knew.',
        ],
      },
    },
  },
  req_escola: {
    title: 'A school in Malanje',
    summary: '45 thousand contos to open a primary school in Malanje and pay four teachers.',
    letter: [
      'Mr President, I am a teacher in Malanje and I have forty-five children at the door of a classroom that does not exist. I ask for 45 thousand contos: a roof, benches, books and the salaries of four teachers.',
      'Some tell you that teaching is dangerous. I say the opposite: it is the only thing that is not yet on the other side.',
    ],
    options: {
      sim: {
        label: 'Grant the 45 thousand contos',
        letterTitle: 'The school in Malanje has opened',
        letterParagraphs: [
          'Mr President, I write to you from the new classroom in Malanje, with forty-five pupils seated on new wooden benches. You do not know me and I am not a man to thank governments — but I promised to write if the school opened.',
          'They learn to read their name, to count, and the map of Portugal. Next door, in the village, some say they no longer need the leaflets that come from the Congo. I hope they are right.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'A classroom with twenty pupils',
        letterParagraphs: [
          'Mr President, with 25 thousand I opened one classroom with twenty pupils and one teacher. The other twenty-five stayed at the door.',
          'Better than nothing. But do not ask me to tell you it is a school.',
        ],
      },
      nao: {
        label: 'Refuse — it is not a priority',
        letterTitle: 'The school that did not open',
        letterParagraphs: [
          'Mr President, the school is still closed. My pupils in Malanje spend their days at the door, and at night people read aloud the leaflets that come from the Congo.',
          'I do not write to accuse you. I write to tell you what is lost when nothing is spent: forty-five children who did not learn to read this year.',
        ],
      },
    },
  },
  req_milicias: {
    title: 'Weapons for the militias of the North',
    summary: '70 thousand contos for weapons and ammunition for the self-defence militias of Uíge.',
    letter: [
      'Mr President, I am a farmer in Uíge, a former Army sergeant. When the UPA fell on the farms, the men of the North defended themselves with shotguns and machetes. I ask for 70 thousand contos for weapons and ammunition for the self-defence militias.',
      'I do not ask you to send soldiers — I have seen they do not arrive in time. I ask you to let us defend what is ours.',
    ],
    options: {
      sim: {
        label: 'Grant the 70 thousand contos',
        letterTitle: 'The Uíge militias fought well',
        letterParagraphs: [
          'Mr President, the weapons arrived and the men of Uíge no longer run. Last week we drove off a UPA group near our farm.',
          'Some spoke of reprisals against neighbouring villages. I know nothing of that; I know the settlers sleep in their homes again — and that abroad, at the UN, they are calling us savages again.',
        ],
      },
      parcial: {
        label: 'Grant in part — 35 thousand',
        letterTitle: 'Few weapons, many promises',
        letterParagraphs: [
          'Mr President, 35 thousand bought old weapons and half the ammunition I asked for. The settlers are grateful, but they do not forget they were the first to be attacked.',
          'We keep what you sent. I hope I do not have to write to you again to say it was not enough.',
        ],
      },
      nao: {
        label: 'Refuse — only the Army bears arms',
        letterTitle: 'The settlers are boarding ships',
        letterParagraphs: [
          'Mr President, you did not answer me. Eleven families from Uíge have already boarded for Luanda; others are selling their land for whatever they can get.',
          'You know better than I what that means. I only tell you what I see: those who should defend the North are leaving the North.',
        ],
      },
    },
  },
  req_pide: {
    title: 'Network of informers in Luanda and the North',
    summary: '50 thousand contos for a network of informers and listening posts in Luanda and the North.',
    letter: [
      'Mr President, the political police knows less today than the enemy. I ask for 50 thousand contos to set up a network of informers in Luanda and the North, with listening posts at stations and docks.',
      'Without information, we can only arrest after the damage is done. With it, we can arrest before.',
    ],
    options: {
      sim: {
        label: 'Grant the 50 thousand contos',
        letterTitle: 'The informer network is in place',
        letterParagraphs: [
          'Mr President, the network is in place. Last week we broke up a clandestine meeting in Luanda and detained forty-seven people; some had no case to answer, but all now know PIDE listens.',
          'Catholic circles and students complain. That is not my concern: my concern is order.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'Informers only in Luanda',
        letterParagraphs: [
          'Mr President, with 25 thousand I set up informers in Luanda; in the North we are still blind. Rumours reached us of a meeting in the Dembos, but nobody saw it.',
          'Order grows slowly, like everything bought at half price.',
        ],
      },
      nao: {
        label: 'Refuse — PIDE needs no more',
        letterTitle: 'We learned too late',
        letterParagraphs: [
          'Mr President, without the network we learned late of a meeting in the Dembos. By the time our men arrived, nobody was there. Three days later a column was ambushed.',
          'I record the fact for the archive. You will decide whether the archive interests you.',
        ],
      },
    },
  },
  req_estudantes: {
    title: 'My son and his exams',
    summary: 'Postpone by one year the call-up of university students drafted in 1961.',
    letter: [
      'Mr President, my son Manuel is nineteen and in his second year of Law at Coimbra. His call-up notice has arrived for the contingent leaving for Angola. I ask you to let him finish the year; I promise he will report for the next contingent.',
      'I am not politics. I am a mother. I know you have many young men to send. I ask only for one.',
    ],
    options: {
      sim: {
        label: 'Postpone the call-up of university students by one year',
        letterTitle: 'My Manuel reported',
        letterParagraphs: [
          'Mr President, my Manuel sat his exams and passed. He reported at the barracks yesterday, as I promised, and will leave with the next contingent.',
          'I know officers grumbled at your decision. I have not slept better since I heard — but I sleep with a gratitude I cannot put into writing.',
        ],
      },
      nao: {
        label: 'Refuse — everyone leaves equally',
        letterTitle: 'My son embarked yesterday',
        letterParagraphs: [
          'Mr President, my Manuel embarked for Angola yesterday. He left his books on the table and asked me to keep them.',
          'I wish you no harm. I only wish that when the young men of Coimbra ask to speak, you remember they were somebody’s sons.',
        ],
      },
    },
  },
  req_guias: {
    title: 'Guides and Angolan soldiers',
    summary: '60 thousand contos to recruit guides and Angolan soldiers for the columns in the North.',
    letter: [
      'Mr President, soldiers from the metropole do not know these tracks or these languages. I ask for 60 thousand contos to recruit guides and Angolan soldiers: men who know where the villages are and where the rivers can be crossed.',
      'With them, the columns move fast and make fewer mistakes. Without them, we walk blind — and pay with lives.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The guides opened the tracks',
        letterParagraphs: [
          'Mr President, the guides and Angolan soldiers went with the columns. In two weeks, three tracks were crossed without a single casualty and two villages received help in time.',
          'Captain Mendes wrote to me in his own hand: “now we arrive before the UPA”. The settlers of Uíge, for their part, still look sideways at our new soldiers.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'Guides for half the columns',
        letterParagraphs: [
          'Mr President, with 30 thousand I enlisted guides for half the columns. Those move fast; the others still walk blind, and one lost a whole day at a crossing of tracks.',
          'We did what the escudos allowed. The other half of the North is still waiting for eyes.',
        ],
      },
      nao: {
        label: 'Refuse — troops from the metropole are enough',
        letterTitle: 'The columns are still blind',
        letterParagraphs: [
          'Mr President, without guides my column got lost for two days in the bush and walked into an ambush beside a village the maps did not show. Two dead, five wounded.',
          'My men ask me why we should discover alone a country the people of the land already know. I did not know what to answer.',
        ],
      },
    },
  },
  req_refugiados: {
    title: 'Supplies for the refugees of the North',
    summary: '80 thousand contos for food, blankets and medicines for families who fled the villages.',
    letter: [
      'Mr President, thousands of people have fled the villages of the North and are camped around Luanda and Uíge, without roofs or food. The rains begin in a few weeks. I ask for 80 thousand contos for food, blankets and medicines.',
      'I do not ask you to save the war. I ask you to save this rainy season.',
    ],
    options: {
      sim: {
        label: 'Grant the 80 thousand contos',
        letterTitle: 'The camps have roofs',
        letterParagraphs: [
          'Mr President, the blankets and maize arrived before the rains. In the camps of Uíge and Luanda there are now canvas roofs, latrines and one pot of soup per family.',
          'Children still die of fever, but no longer of cold and hunger. This week nobody called me to bury anyone.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Half the blankets',
        letterParagraphs: [
          'Mr President, 40 thousand roofed two camps and bought half the blankets. In the queues at the gate were left the women with small children and the old without family.',
          'I am grateful for what came. I will not hide what was missing.',
        ],
      },
      nao: {
        label: 'Refuse — let each look after their own',
        letterTitle: 'The rains took three children',
        letterParagraphs: [
          'Mr President, the rains came and the camps had no roofs. Last week I buried three children from a single family, dead of cold and fever.',
          'I do not write to accuse you. I write because I promised to tell you what is happening, and what is happening is this.',
        ],
      },
    },
  },
  req_deslandes_saude: {
    title: 'Medical posts and schools in the North',
    summary: '100 thousand contos for four medical posts and rural schools in the recaptured areas of the North.',
    letter: [
      'Mr President, we have recaptured villages, but the State has not yet entered them: there is no doctor, no school, nobody to register a birth. I ask for 100 thousand contos for four medical posts and rural schools in the North.',
      'A village with a doctor and a school is a village that will not call the UPA again.',
    ],
    options: {
      sim: {
        label: 'Grant the 100 thousand contos',
        letterTitle: 'The Uíge medical post has opened',
        letterParagraphs: [
          'Mr President, the Uíge medical post has opened with a nurse, a midwife and two hundred consultations in its first month. Two rural schools began classes under new roofs.',
          'The sobas of the neighbouring villages came to bring me chickens and maize. It is not votes: it is the first time they have seen the State do anything for them.',
        ],
      },
      parcial: {
        label: 'Grant in part — 50 thousand',
        letterTitle: 'One medical post, no school',
        letterParagraphs: [
          'Mr President, with 50 thousand I opened a medical post in Uíge and left the schools for a better occasion. Consultations fill up; the children still have no classes.',
          'It was half of what I asked for. It is also half of what the North needs.',
        ],
      },
      nao: {
        label: 'Refuse — weapons first',
        letterTitle: 'The North still has no doctor',
        letterParagraphs: [
          'Mr President, the medical post did not open. The sick of Uíge are still taken by cart to Malanje, when there is a cart and when there is a road.',
          'The village headmen have stopped coming to ask me for things. I fear they have already worked out whom they should ask.',
        ],
      },
    },
  },
  req_mbala_2: {
    title: 'Books and lanterns for the schools',
    summary: '35 thousand contos for books, lanterns and school supplies in Malanje.',
    letter: [
      'Mr President, I write again from Malanje. The existing schools need books, chalk and lanterns to study at night; and some want to open a second classroom.',
      'I ask for 35 thousand contos. Not for me: for the children who still have to share one book between five.',
    ],
    options: {
      sim: {
        label: 'Grant the 35 thousand contos',
        letterTitle: 'Books and lanterns in Malanje',
        letterParagraphs: [
          'Mr President, the books and lanterns have arrived. At night, Malanje now has thirty lit lanterns over thirty exercise books — and a second classroom with twenty-five more pupils.',
          'The parents pay me in maize and chickens what the State does not pay. If you ask whether it is worth it, look at the lights.',
        ],
      },
      parcial: {
        label: 'Grant in part — 20 thousand',
        letterTitle: 'One book for every three pupils',
        letterParagraphs: [
          'Mr President, 20 thousand bought twelve books and six lanterns. One book for every three pupils; at night they study in turns.',
          'It is little, and it is ours. Thank you for not forgetting Malanje.',
        ],
      },
      nao: {
        label: 'Refuse — no funds',
        letterTitle: 'The lanterns did not arrive',
        letterParagraphs: [
          'Mr President, the lanterns did not arrive. At night the school in Malanje closes at five and the children study from memory by the light of the kitchen lamp.',
          'I keep teaching. I keep writing to you too.',
        ],
      },
    },
  },
  req_colonos_estradas: {
    title: 'Roads to carry the North’s produce',
    summary: '90 thousand contos to repair bridges and roads in the settler areas of Uíge.',
    letter: [
      'Mr President, the farms still standing have coffee and cotton to carry out, but the bridges have been blown and lorries cannot pass. I ask for 90 thousand contos to repair bridges and roads in Uíge.',
      'Whoever has land and a road has a reason to stay. Whoever does not, sells up and leaves.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'Uíge’s bridges are repaired',
        letterParagraphs: [
          'Mr President, the bridges are repaired and the lorries pass again. Uíge coffee went down to the port and eleven families who were about to board for Brazil stayed on their land.',
          'The settlers now say the Government, when it wants to, governs. May God give you health to keep wanting to.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'One bridge, two weeks of waiting',
        letterParagraphs: [
          'Mr President, 45 thousand repaired one bridge and half a road. Coffee reaches the port two weeks late and half of it is left behind.',
          'Better than nothing, say the settlers. But families are still packing their bags.',
        ],
      },
      nao: {
        label: 'Refuse — the settlers must wait',
        letterTitle: 'The farms of Uíge are closing',
        letterParagraphs: [
          'Mr President, without roads the coffee rots in the warehouses and the settlers leave. Twenty-two families boarded for Luanda this month; as many more write to Brazil.',
          'I no longer ask you for anything. I only tell you that the North you want to defend is being abandoned by those who defended it.',
        ],
      },
    },
  },
  req_aida_2: {
    title: 'A letter from my son',
    summary: 'Speak publicly to the country about the mothers and soldiers of Angola.',
    letter: [
      'Mr President, my Manuel writes from Angola that the young men read the newspapers and find not a word about them. The mothers of Coimbra ask me whether you hear them.',
      'I ask something that costs no money: that you speak to the country about the soldiers in Africa — and not only about those who return.',
    ],
    options: {
      sim: {
        label: 'Speak to the country about the families and the soldiers',
        letterTitle: 'The mothers heard your speech',
        letterParagraphs: [
          'Mr President, I heard your speech on the radio, sitting with other mothers of Coimbra. When you said the soldiers in Africa were not numbers, one of them cried and another said: “at last”.',
          'My Manuel read it aloud in the barracks, he says. The officers did not like it. The mothers did.',
        ],
      },
      nao: {
        label: 'Make no promises about the war',
        letterTitle: 'The mothers of Coimbra read the newspapers',
        letterParagraphs: [
          'Mr President, your speech spoke of the Nation, the Overseas territories and history. It did not speak of our sons.',
          'The mothers of Coimbra read the newspapers and kept them. My Manuel keeps writing to me; I keep reading his letters aloud to the others.',
        ],
      },
    },
  },
  req_deslandes_2: {
    title: 'Lorries and roads for the East',
    summary: '110 thousand contos for roads and lorries linking the North to eastern Angola.',
    letter: [
      'Mr President, the guerrillas are moving East and we are still stuck with the roads of the North. I ask for 110 thousand contos to open tracks and buy lorries for the East.',
      'Whoever arrives first keeps the ground. Whoever arrives second finds the enemy’s flag.',
    ],
    options: {
      sim: {
        label: 'Grant the 110 thousand contos',
        letterTitle: 'The lorries reached the East',
        letterParagraphs: [
          'Mr President, the lorries and new tracks brought the East within reach of the columns. Two guerrilla bases were found before they could be occupied.',
          'The commander in the East asked me to tell you that, for the first time, the initiative is ours.',
        ],
      },
      parcial: {
        label: 'Grant in part — 55 thousand',
        letterTitle: 'Halfway to the East',
        letterParagraphs: [
          'Mr President, 55 thousand bought four lorries and opened half the road to the East. The other half remains closed, and the guerrillas got there first.',
          'We hold the initiative on half the ground.',
        ],
      },
      nao: {
        label: 'Refuse — let the East wait',
        letterTitle: 'The East was left waiting',
        letterParagraphs: [
          'Mr President, without lorries or roads the East was left to itself. The guerrillas settled in two villages before our men arrived.',
          'I obeyed your order. I merely record that the order cost territory.',
        ],
      },
    },
  },
  req_padre_2: {
    title: 'An infirmary for the North',
    summary: '60 thousand contos for an infirmary and a nursing school in Uíge.',
    letter: [
      'Mr President, the missions of the North fill with sick people who have nowhere to be treated. I ask for 60 thousand contos for an infirmary in Uíge and to teach local girls to care for their own.',
      'I do not ask for doctors: I ask for people of the land who will stay when we leave.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The Uíge infirmary has opened',
        letterParagraphs: [
          'Mr President, the Uíge infirmary has opened with twelve beds and nine girls learning to care for the sick. Two already know how to stitch a wound and give injections.',
          'In the first month they treated one hundred and sixty people. Of those, one hundred and fifty had never seen a nurse.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for infirmaries',
        letterTitle: 'The infirmary did not open',
        letterParagraphs: [
          'Mr President, the infirmary did not open. We still treat the sick on the sacristy floor, with the few medicines sent by the ladies of Braga.',
          'One of the girls I wanted to send to study went to the Congo. I will not tell you where she went; I only tell you she had a gift for healing.',
        ],
      },
    },
  },
  req_final_deslandes: {
    title: 'Supplies for winter in the East',
    summary: '90 thousand contos for ammunition, food and evacuations before the rainy season.',
    letter: [
      'Mr President, before the rains I must supply the posts in the East and evacuate the wounded. I ask for 90 thousand contos for ammunition, food and transport.',
      'If winter catches us without this, the posts will hold — the men, I am not so sure.',
    ],
    options: {
      sim: { label: 'Grant the 90 thousand contos' },
      parcial: { label: 'Grant in part — 45 thousand' },
      nao: { label: 'Refuse — the Treasury is empty' },
    },
  },
  req_cartas_natal: {
    title: 'Soldiers’ letters at Christmas',
    summary: 'Allow families to send parcels and letters to soldiers in Angola without prior censorship.',
    letter: [
      'Mr President, at Christmas the mothers of Coimbra want to send letters and parcels to their sons in Angola. They tell me censorship opens everything and many never arrive.',
      'I ask you to let the mothers’ letters through. It is not politics: it is Christmas.',
    ],
    options: {
      sim: { label: 'Allow parcels and letters without prior censorship' },
      nao: { label: 'Keep censorship at Christmas too' },
    },
  },
  req_guine_defesa: {
    title: 'Batteries and garrisons for southern Guinea',
    summary: '80 thousand contos for batteries, garrisons and gunboats in southern Guinea, after the attack on Tite.',
    letter: [
      'Mr President, the PAIGC attacked the Tite barracks on 23 January and Guinea now has a war inside its own house. Their bases are in Conakry, only days’ march away; our garrisons in the south are straw posts.',
      'I ask for 80 thousand contos for batteries, garrisons at Bissau, Bolama and Catió and two gunboats to patrol the rivers and rice paddies. Without this, the province is a narrow, defenceless target.',
    ],
    options: {
      sim: {
        label: 'Grant the 80 thousand contos',
        letterTitle: 'The southern garrisons are standing',
        letterParagraphs: [
          'Mr President, the garrisons of Bissau, Bolama and Catió received men, sandbags and batteries. The two gunboats already patrol the river; last week they stopped a night crossing near Catió.',
          'The village chiefs of the south have begun sending me messages instead of waiting for nightfall. The province is still small and exposed — but it is no longer alone.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Half the garrisons',
        letterParagraphs: [
          'Mr President, 40 thousand reinforced Bissau and Bolama and bought one gunboat. Catió still has the same platoon as always, and the southern paddies are open to anyone who knows the paths.',
          'We did what the escudos allowed. The other half of the province is still waiting.',
        ],
      },
      nao: {
        label: 'Refuse — the Navy and the neighbourhood are enough',
        letterTitle: 'The south was left to the rivers',
        letterParagraphs: [
          'Mr President, without reinforcements the southern posts held as best they could. A platoon at Catió was surprised in a rice paddy; three dead, nine wounded, and the weapons stayed in the mud.',
          'The guerrillas cross the rivers at night as if they owned them. Perhaps they do.',
        ],
      },
    },
  },
  req_mendes_licencas: {
    title: 'Leave and rotation for the officers of the North',
    summary: '50 thousand contos for leave, replacements and rest for officers who have been in the bush since 1961.',
    letter: [
      'Mr President, I write from northern Angola, where many of us have not seen our families since 1961. Some captains have already lost two winters and two leaves; those who hold on do so out of stubbornness.',
      'I ask for 50 thousand contos to pay for leave, replacements and rest for regular officers in the North. A tired man gives worse orders than a fresh one.',
    ],
    options: {
      sim: {
        label: 'Grant the 50 thousand contos',
        letterTitle: 'The officers are going on leave',
        letterParagraphs: [
          'Mr President, the first group of officers left for Lisbon at the start of the month. Those who stayed look like different men: they know their turn is coming.',
          'The sector commander told me orders are now obeyed without grumbling. I do not know whether it is the new men or the rested men. Probably both.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'Half the leaves',
        letterParagraphs: [
          'Mr President, 25 thousand paid for half the leaves. The longest-serving went first; the others stayed counting months on a wallpaper.',
          'It is something. At this moment, in this war, “something” is what you take home.',
        ],
      },
      nao: {
        label: 'Refuse — the war does not wait for leave',
        letterTitle: 'Nobody left the bush',
        letterParagraphs: [
          'Mr President, nobody left the bush. Two second lieutenants asked for their own passage home and a captain wrote to the Army newspaper; the letter was not published.',
          'We keep obeying. But the men look at me and I am no longer sure I should ask them to hold out for another winter.',
        ],
      },
    },
  },
  req_silvino_aldeamentos: {
    title: 'Villages and fields in the North',
    summary: '110 thousand contos for villages beside the garrisons, farmland and access roads in the North.',
    letter: [
      'Mr President, in the North we have recaptured villages, but the settlements remain scattered across the bush, far from the garrisons and close to the guerrillas. I ask for 110 thousand contos for villages beside the roads, with farmland and wells.',
      'Whoever lives within sight of the garrison does not feed the UPA at night. Whoever lives far away feeds whoever gets there first.',
    ],
    options: {
      sim: {
        label: 'Grant the 110 thousand contos',
        letterTitle: 'The villages took people in',
        letterParagraphs: [
          'Mr President, four villages opened in the North, with wells, maize fields and a dirt road to the nearest garrison. One hundred and eighty families settled there, families who had lived scattered before.',
          'There are many complaints: new land, taxes, neighbours they did not choose. But UPA columns no longer find anyone to feed them in secret in that sector.',
        ],
      },
      parcial: {
        label: 'Grant in part — 55 thousand',
        letterTitle: 'Villages for half the settlements',
        letterParagraphs: [
          'Mr President, 55 thousand opened two villages and improved the road to a third. Half the settlements remain where they were, at the mercy of whoever passes at night.',
          'The work is slow and expensive; without money, it is merely slow.',
        ],
      },
      nao: {
        label: 'Refuse — war is fought with rifles, not gardens',
        letterTitle: 'The villages stayed on paper',
        letterParagraphs: [
          'Mr President, the villages stayed on paper. Families remain in scattered settlements; at night the guerrillas are still fed by those with no other choice.',
          'I obeyed your order. I merely record that the order cost time, and time in the North is paid in lives.',
        ],
      },
    },
  },
  req_mbala_professores: {
    title: 'A teachers’ college in Malanje',
    summary: '40 thousand contos to train local teachers in Malanje — primary schools for the interior.',
    letter: [
      'Mr President, the schools of Malanje have pupils and no teachers: those who come from the metropole do not want to stay, and those from the land have nowhere to learn to teach. I ask for 40 thousand contos to open a primary-teacher course in Malanje.',
      'Every teacher who leaves here will teach fifty children in their own language and their own land. I do not ask for charity: I ask for people who will stay.',
    ],
    options: {
      sim: {
        label: 'Grant the 40 thousand contos',
        letterTitle: 'The teachers’ course opened in Malanje',
        letterParagraphs: [
          'Mr President, the course opened with thirty-two students — twenty-one women, eleven men — in a room lent by the seminary. They have already learned to read, count and write in Portuguese the stories they knew by heart.',
          'Next year they will be in schools in the interior, teaching other children. I have never seen the Government do anything so quickly that made so much sense.',
        ],
      },
      parcial: {
        label: 'Grant in part — 20 thousand',
        letterTitle: 'A course with half the seats',
        letterParagraphs: [
          'Mr President, 20 thousand paid for sixteen students and a room with a zinc roof. The other sixteen who applied went home to wait for better luck.',
          'It is little, and it is ours. Thank you for not forgetting Malanje.',
        ],
      },
      nao: {
        label: 'Refuse — no funds to train teachers',
        letterTitle: 'The course door stayed shut',
        letterParagraphs: [
          'Mr President, the course did not open. The students who had applied went to the fields or to the Congo; two of them, I am told, are already with the MPLA.',
          'I keep teaching with the books I have. And I keep writing to you, because I promised to tell you what is happening.',
        ],
      },
    },
  },
  req_nogueira_183: {
    title: 'The reply to Resolution 183',
    summary: 'Decide whether Portugal answers Resolution 183 with a limited amnesty or by refusing UN competence.',
    letter: [
      'Mr President, the Security Council adopted Resolution 183 on 11 December: it reaffirms self-determination, deplores our failure to comply with Resolution 180 and asks for an amnesty as evidence of good faith, with a report by 1 June.',
      'The delegation in New York awaits instructions. We can grant a limited amnesty — a gesture the UN will read as an opening — or refuse the Council’s competence and keep to the old line.',
    ],
    options: {
      amnistia: { label: 'Grant a limited amnesty and reply by June' },
      recusar: { label: 'Refuse Resolution 183 and reaffirm sovereignty' },
      silencio: { label: 'Do not reply officially: let the matter drop' },
    },
  },
  req_aida_nomes: {
    title: 'The names of those who do not return',
    summary: 'Publish in the Christmas newspapers the lists of soldiers killed in Africa, with their names and hometowns.',
    letter: [
      'Mr President, my Manuel has been in Angola for two years and this year may not come home. At Christmas in Coimbra, mothers ask each other about the neighbours’ sons because the newspapers say nothing.',
      'I ask you to order the names of the fallen soldiers published in the Christmas newspapers, with each man’s hometown. It is not against the war: it is so that nobody dies twice, in anonymity and silence.',
    ],
    options: {
      sim: { label: 'Order the casualty lists published at Christmas' },
      nao: { label: 'Keep secrecy: censorship does not publish casualties' },
    },
  },
  req_mendes_enfermaria: {
    title: 'A field infirmary in the East',
    summary: '55 thousand contos for a surgical team and rapid evacuations in eastern Angola.',
    letter: [
      'Mr President, in the East a wounded man takes two days to reach a doctor — when he reaches one at all. I ask for 55 thousand contos for a field infirmary with a surgeon, sutures and an evacuation aircraft.',
      'I do not ask you to end the war. I ask you not to let men who could live die on a stretcher.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The Eastern infirmary has opened',
        letterParagraphs: [
          'Mr President, the infirmary opened in a canvas tent with a surgeon from Luanda and twenty beds. In its first month it operated on thirty-two men and evacuated nine to the metropole.',
          'One of them, a twenty-year-old second lieutenant, asked me to write to you: he wants to return to his company. I told him to learn to walk first.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'An infirmary without a surgeon',
        letterParagraphs: [
          'Mr President, 25 thousand bought beds, bandages and a male nurse. The surgeon stayed in Luanda waiting for transport.',
          'We do what we can with what we have. Right now that means dressing wounds and praying the evacuation arrives in time.',
        ],
      },
      nao: {
        label: 'Refuse — the wounded go to Luanda',
        letterTitle: 'The wounded still travel to Luanda',
        letterParagraphs: [
          'Mr President, without an infirmary the wounded still take the road to Luanda. A sergeant died twenty kilometres from the hospital; his stretcher was changed hands three times.',
          'The men do not complain about me. They complain about the Government, and I no longer correct them.',
        ],
      },
    },
  },
  req_mbala_livros: {
    title: 'Books and exercise books for the teachers’ course',
    summary: '30 thousand contos for books, exercise books and supplies for the teachers’ course in Malanje.',
    letter: [
      'Mr President, the teachers’ course in Malanje is still running, but the students share three textbooks and write in used exercise books. I ask for 30 thousand contos for books, exercise books and chalk.',
      'I do not ask for buildings: I ask for what goes into the hands of those who want to learn to teach.',
    ],
    options: {
      sim: {
        label: 'Grant the 30 thousand contos',
        letterTitle: 'The students now have books',
        letterParagraphs: [
          'Mr President, every student on the course received a textbook and a ream of paper. Classes are now full, and the women who teach in the villages came to ask for books for their schools.',
          'One of the students, Mr Domingos, wrote on the first page: “to teach other people’s children”. That is far finer than any speech.',
        ],
      },
      parcial: {
        label: 'Grant in part — 15 thousand',
        letterTitle: 'One book for every two students',
        letterParagraphs: [
          'Mr President, 15 thousand bought one book for every two students and chalk until the end of the year. They still study aloud, in pairs.',
          'I do not dwell on what is missing; I only tell you that my students still write on folded paper.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for books',
        letterTitle: 'The exercise books are still shared',
        letterParagraphs: [
          'Mr President, without books or exercise books the students keep sharing what they have. Two of the best dropped out this term.',
          'I keep teaching. And I keep writing to you, because a teacher is also bound to report what happens in his classroom.',
        ],
      },
    },
  },
  req_schulz_quadricula: {
    title: 'Rice, roads and garrisons for the grid',
    summary: '90 thousand contos for garrisons, roads, rice and wells in the villages of southern Guinea.',
    letter: [
      'Mr President, the grid demands presence and presence demands bread: without roads, rice and wells, the garrisons are left stranded and the populations leave. I ask for 90 thousand contos to open roads, garrison villages and buy seeds and rice.',
      'Every village that stays on our side is a village the PAIGC cannot use at night.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'The southern villages have roads and rice',
        letterParagraphs: [
          'Mr President, roads reached four villages, the wells are open and the garrisons have rice to cook. The chiefs of the south have begun sending their children to the post school.',
          'The PAIGC still crosses the rivers at night, but it finds no dinner and no silence. The grid advances slowly — that is how it advances.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'The grid reached half the villages',
        letterParagraphs: [
          'Mr President, 45 thousand opened one road and reinforced three garrisons. The central villages are still waiting.',
          'I did what the escudos allowed. You will never hear me say it is enough.',
        ],
      },
      nao: {
        label: 'Refuse — Guinea already costs too much',
        letterTitle: 'The garrisons remain stranded',
        letterParagraphs: [
          'Mr President, without roads or rice the southern garrisons remain stranded and the villages count their options. Two have already sent word that they do not want a garrison beside them.',
          'I obeyed your order. I only record that a grid without money is a map with points marked in pencil.',
        ],
      },
    },
  },
  req_silvino_leste: {
    title: 'Roads and schools in eastern Angola',
    summary: '100 thousand contos to open roads and schools in the East before the guerrillas get there first.',
    letter: [
      'Mr President, in eastern Angola there are sand roads that end halfway and schools that have not yet begun. The FNLA and the MPLA are already there; if we do not arrive with roads and schools, they will arrive with flags. I ask for 100 thousand contos.',
      'Whoever opens a road before the guerrillas does not have to conquer it afterwards.',
    ],
    options: {
      sim: {
        label: 'Grant the 100 thousand contos',
        letterTitle: 'The East has roads and two new schools',
        letterParagraphs: [
          'Mr President, the sand road reached two villages in the East and two schools opened with local teachers. Traders have begun sending lorries again.',
          'The FNLA still crosses the border, but there is now an administrator, a school and a road where before there was only bush. The East is beginning to exist for the State.',
        ],
      },
      parcial: {
        label: 'Grant in part — 50 thousand',
        letterTitle: 'One road and one school in the East',
        letterParagraphs: [
          'Mr President, 50 thousand extended the road and opened one school. The other village is still waiting for a roof.',
          'It is half a road. In the East half a road is better than none — but you can still see the bush on both sides.',
        ],
      },
      nao: {
        label: 'Refuse — the East can wait',
        letterTitle: 'The East is still waiting',
        letterParagraphs: [
          'Mr President, the East still has no road or school. In villages where there is no administrator yet, FNLA leaflets arrive before the schoolbooks.',
          'I obeyed your order. I record that the East is large and that the patience of its people is smaller than it is.',
        ],
      },
    },
  },
  req_almeida_norte: {
    title: 'Garrisons and roads in northern Mozambique',
    summary: '90 thousand contos for garrisons, roads and roofs in Cabo Delgado and Niassa.',
    letter: [
      'Mr President, FRELIMO has opened the third front and the North is exposed: posts with ten men, roads that end in the bush, villages without roofs. I ask for 90 thousand contos to garrison Cabo Delgado and Niassa and open roads to the plateau.',
      'If the road arrives before FRELIMO, the plateau stays ours. If it arrives afterwards, it stays theirs.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'The garrisons and roads of the North',
        letterParagraphs: [
          'Mr President, the garrisons of Cabo Delgado and Niassa received men and roofs, and the road reached the Maconde plateau. FRELIMO attacks continue, but they now meet garrisoned posts.',
          'The Maconde chiefs came to shake my hand in Mueda. It is not peace; it is a front that can hold through the winter.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'Half the garrisons of the North',
        letterParagraphs: [
          'Mr President, 45 thousand reinforced half the garrisons and extended the road to the first plateau. Niassa stayed as it was.',
          'We did what we could. FRELIMO can count the escudos that arrive too.',
        ],
      },
      nao: {
        label: 'Refuse — Mozambique has governed itself',
        letterTitle: 'The North is exposed',
        letterParagraphs: [
          'Mr President, without reinforcements or roads the posts of the North remain exposed. FRELIMO attacked two villages in Cabo Delgado and settled on the Maconde plateau.',
          'The province holds. But every month that passes costs more than the 90 thousand I asked for.',
        ],
      },
    },
  },
  req_aida_feridos: {
    title: 'The wounded men’s train',
    summary: '40 thousand contos to bring wounded soldiers from Africa home to their parents for Christmas.',
    letter: [
      'Mr President, I have heard that there are wounded men from Guinea and Mozambique spending Christmas in the hospitals of Bissau and Lourenço Marques, far from their mothers. I ask for 40 thousand contos to bring those who can travel home by ship and train.',
      'My Manuel is well, as well as one can be in Angola. Other mothers are not so lucky; at least let them have their sons at the table.',
    ],
    options: {
      sim: {
        label: 'Grant the 40 thousand contos',
        letterTitle: 'The wounded reached home for Christmas',
        letterParagraphs: [
          'Mr President, I do not know how to thank you: one hundred and twenty wounded men reached home before Christmas, some on crutches, some by ship and train, each with his mother at the door.',
          'In Coimbra the mothers who received them say the Government, when it wants to, remembers people. I promised to write and tell you it was not only the newspapers that noticed.',
        ],
      },
      parcial: {
        label: 'Grant in part — 20 thousand',
        letterTitle: 'Half the wounded reached home',
        letterParagraphs: [
          'Mr President, 20 thousand brought sixty wounded men home, while those from the islands stayed watching the mainland from afar.',
          'It is a great deal for those who came. Little for those who stayed.',
        ],
      },
      nao: {
        label: 'Refuse — the wounded stay in military hospitals',
        letterTitle: 'The military hospitals stayed full',
        letterParagraphs: [
          'Mr President, the wounded stayed in the hospitals of Bissau and Lourenço Marques. In Coimbra the mothers spent Christmas with a photograph on the table.',
          'I do not write to accuse you. I write because I offered to help and promised to tell you what was happening.',
        ],
      },
    },
  },
  req_lobo_delgado: {
    title: 'Informers on the opposition abroad',
    summary: '60 thousand contos for a network of informers in Paris, Madrid and Rio de Janeiro after Delgado’s death.',
    letter: [
      'Mr President, after Olivença the opposition will redouble its propaganda abroad and every eye will be on us. I ask for 60 thousand contos to pay informers in Paris, Madrid and Rio de Janeiro and to listen in on exiles’ meetings.',
      'I do not ask you to arrest anyone: I ask you to know first what they are going to say.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The informer network is in place',
        letterParagraphs: [
          'Mr President, the network is in place in three cities. In the first month it told us of two opposition meetings before they ended and of a newspaper preparing an article on Olivença.',
          'In Paris, no conversation between exiles reaches London without first reaching Lisbon. As for what foreign newspapers say about us, that cannot be bought with escudos.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'Informers for half of Europe',
        letterParagraphs: [
          'Mr President, 30 thousand paid for informers in Paris and Madrid; in Rio de Janeiro, only an occasional correspondent.',
          'We do what we can. The opposition keeps talking; we keep hearing part of it.',
        ],
      },
      nao: {
        label: 'Refuse — PIDE needs no more money',
        letterTitle: 'The opposition talks unheard',
        letterParagraphs: [
          'Mr President, without funds the network stayed as it was. In Paris and Rio the opposition met and published manifestos that reached Lisbon through foreign newspapers.',
          'We took note. If you prefer PIDE to spend less, we will spend less — and know less.',
        ],
      },
    },
  },
  req_padre_escolas_1965: {
    title: 'Schools and missions threatened in the North',
    summary: '55 thousand contos for schools, medicines and roofs at three missions in Uíge.',
    letter: [
      'Mr President, three missions in the North have received threats and two attached schools have been closed. Families still send their children, but roofs, quinine and books are lacking. I ask for 55 thousand contos.',
      'I do not ask for armed protection: I ask for open schools and medicines. An open school is harder to burn than a flag.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The schools of Uíge have reopened',
        letterParagraphs: [
          'Mr President, the three schools have reopened with new roofs and books; the missions received quinine, serum and a midwife. Families are sending their children again in the morning.',
          'There is still fear in the North. But a school is the one thing nobody can explain to a child any other way.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'Two schools have reopened',
        letterParagraphs: [
          'Mr President, 25 thousand reopened two schools and bought medicines for one mission. The third remains shut.',
          'I am grateful for what came. I will not hide what was missing.',
        ],
      },
      nao: {
        label: 'Refuse — the missions must fend for themselves',
        letterTitle: 'Two schools remain closed',
        letterParagraphs: [
          'Mr President, without funds the schools remain closed. The children spend the day in the village; some will not come back when the school reopens.',
          'I write because I promised to tell you what is happening. What is happening is this.',
        ],
      },
    },
  },
  req_almeida_planalto: {
    title: 'Health and food for the Maconde plateau',
    summary: '70 thousand contos for food, health posts and administrators on the Maconde plateau.',
    letter: [
      'Mr President, after Águia the Maconde plateau has been left without people: the villages fled into the bush and to Tanzania. I ask for 70 thousand contos for food, health posts and administrators to bring the State in behind the troops.',
      'Without people, the plateau is only bush. And in the bush, whoever is there rules.',
    ],
    options: {
      sim: {
        label: 'Grant the 70 thousand contos',
        letterTitle: 'The plateau has people and bread again',
        letterParagraphs: [
          'Mr President, the food and health posts brought some families back to the villages of the plateau. Three now have an administrator, a teacher and a nurse.',
          'FRELIMO remains in the forests, but it is beginning to lack people to feed it. The Maconde chiefs came to Mueda asking for more schools.',
        ],
      },
      parcial: {
        label: 'Grant in part — 35 thousand',
        letterTitle: 'Food for half the plateau',
        letterParagraphs: [
          'Mr President, 35 thousand kept the health posts running and distributed food to half the villages. The other half remains in the bush.',
          'The plateau is closer to the State than three months ago; it is still far from being a quiet province.',
        ],
      },
      nao: {
        label: 'Refuse — there is no money for the plateau',
        letterTitle: 'The plateau was left empty',
        letterParagraphs: [
          'Mr President, without food or health posts the families did not return. The villages of the plateau remain empty and FRELIMO moves freely through them.',
          'I obeyed your order. I record that a plateau without people is a victory that cannot be kept.',
        ],
      },
    },
  },
  req_amelia_escola: {
    title: 'A school in Chai',
    summary: '35 thousand contos to reopen the school in Chai with a roof, books and a second teacher.',
    letter: [
      'Mr President, I am a teacher in Chai, where the war began. The school lost its roof and half its children; those who stayed sit on the ground in the shade of a mango tree. I ask for 35 thousand contos for a roof, books, desks and to pay a second teacher.',
      'I do not ask for weapons or speeches. I ask for one room with a roof for fifty children who still want to learn to read.',
    ],
    options: {
      sim: {
        label: 'Grant the 35 thousand contos',
        letterTitle: 'The school in Chai has a new roof',
        letterParagraphs: [
          'Mr President, the school has a zinc roof, desks and new books, and there are two of us teaching. Fifty-three children came back, some from the bush with their mothers.',
          'The mothers say that with the school open they no longer have to choose between sending their children to Tanzania and watching them grow up unable to read. Thank you, in the name of Chai.',
        ],
      },
      parcial: {
        label: 'Grant in part — 18 thousand',
        letterTitle: 'The school in Chai reopened with half the desks',
        letterParagraphs: [
          'Mr President, 18 thousand roofed half the school and bought twenty desks. The other children still sit on the ground.',
          'It no longer rains inside the classroom. It is little, and it is ours. Thank you for remembering Chai.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for schools in a war zone',
        letterTitle: 'The school in Chai still has no roof',
        letterParagraphs: [
          'Mr President, without the funds the school still has no roof and the children still sit in the shade of the mango tree. Some did not come back after the holidays.',
          'I keep teaching those who come. And I keep writing to you, because I promised to tell you what is happening in Chai.',
        ],
      },
    },
  },
  req_nogueira_udi: {
    title: 'The reply to Rhodesia’s UDI',
    summary: 'Decide whether Portugal joins sanctions against Salisbury or keeps the Mozambique corridor open.',
    letter: [
      'Mr President, with Rhodesia’s unilateral independence, London asks us to join sanctions and the Beira patrol. The Beira corridor and Mozambique’s border are at stake.',
      'The delegation in New York awaits instructions before Resolution 218. Either we follow London, or we refuse and move closer to Salisbury and Pretoria.',
    ],
    options: {
      recusar: { label: 'Refuse sanctions against Rhodesia and keep the Mozambique corridor open' },
      sancoes: { label: 'Join sanctions and the Beira patrol, alongside London' },
      mediar: { label: 'Offer discreet mediation between London and Salisbury, without sanctions or rupture' },
    },
  },
  req_mendes_natal_1965: {
    title: 'Christmas for the officers in the East',
    summary: '45 thousand contos for Christmas rotations and leave for officers in eastern Angola.',
    letter: [
      'Mr President, in the East officers who have had no leave in 1965 ask to spend Christmas at home. I ask for 45 thousand contos for rotations, fares and rations for those who stay.',
      'It is not much: it is one Christmas. But for a man who has been in the bush for two years, a Christmas at home is worth a promotion.',
    ],
    options: {
      sim: { label: 'Grant the 45 thousand contos' },
      parcial: { label: 'Grant in part — 25 thousand' },
      nao: { label: 'Refuse — the war does not stop for Christmas' },
    },
  },
  req_mendes_unita: {
    title: 'The East and UNITA',
    summary: '60 thousand contos for roads, guides and garrisons in eastern Angola before UNITA takes root.',
    letter: [
      'Mr President, in the East the name of Savimbi and UNITA is circulating. It is still a small group, but it knows the bush and speaks the language of the villages. I ask for 60 thousand contos for roads, guides and garrisons in Moxico.',
      'Whoever arrives first with a road and an administration does not have to conquer the village afterwards.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The East has roads and guides',
        letterParagraphs: [
          'Mr President, the roads reached three villages in Moxico and local guides enlisted. UNITA no longer moves without being seen.',
          'There is still bush enough for everyone. But the State got to some villages first.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'Half the roads of the East',
        letterParagraphs: [
          'Mr President, 30 thousand paid for one track and two guides. The other half of the East is still waiting.',
          'UNITA can count arriving escudos too.',
        ],
      },
      nao: {
        label: 'Refuse — UNITA is a split among enemies',
        letterTitle: 'UNITA has settled in the villages',
        letterParagraphs: [
          'Mr President, without roads or guides UNITA has settled in three villages in Moxico and opened a school of its own.',
          'My men ask me why we do not go there. I answer that orders are orders; they shrug.',
        ],
      },
    },
  },
  req_mbala_bolsas: {
    title: 'Scholarships for the teachers’ course students',
    summary: '35 thousand contos for scholarships and transport for the students of the Malanje course.',
    letter: [
      'Mr President, the students of the teachers’ course come from villages ten and twenty kilometres away, and many stop coming because they have nothing to eat and nowhere to sleep. I ask for 35 thousand contos for scholarships and transport.',
      'A good teacher in a village is worth more than a battalion — and costs less.',
    ],
    options: {
      sim: {
        label: 'Grant the 35 thousand contos',
        letterTitle: 'The students no longer miss classes',
        letterParagraphs: [
          'Mr President, with the scholarships and transport all thirty-two students came. Some bring their lunch wrapped in a banana leaf.',
          'Next year they will be teachers in their own lands.',
        ],
      },
      parcial: {
        label: 'Grant in part — 18 thousand',
        letterTitle: 'Half the scholarships',
        letterParagraphs: [
          'Mr President, 18 thousand paid scholarships for half the students. The others still walk the road on foot, when they can.',
          'It is little, and it is ours. Thank you.',
        ],
      },
      nao: {
        label: 'Refuse — let each study as best they can',
        letterTitle: 'The students miss classes',
        letterParagraphs: [
          'Mr President, without scholarships or transport half the students stayed away. Two gave up to work the fields.',
          'I keep teaching those who come. And I keep writing to you.',
        ],
      },
    },
  },
  req_schulz_tropas: {
    title: 'Local troops and village militias in Guinea',
    summary: '85 thousand contos to arm and pay village militias and local soldiers in Guinea.',
    letter: [
      'Mr President, the garrisons are too few for so many villages. I ask for 85 thousand contos to arm and pay village militias and recruit local soldiers who know the rice paddies.',
      'Whoever defends his own land need not wait for Lisbon.',
    ],
    options: {
      sim: {
        label: 'Grant the 85 thousand contos',
        letterTitle: 'The village militias are on their feet',
        letterParagraphs: [
          'Mr President, the village militias have received rifles and pay. They know the paths and warn the garrison before the PAIGC arrives.',
          'In two villages the guerrillas were met with stones. That cannot be bought in Lisbon; it is paid for in trust.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Militias in half the villages',
        letterParagraphs: [
          'Mr President, 40 thousand armed half the planned villages. The others remain left to themselves.',
          'We did what we could. The grid still lacks men.',
        ],
      },
      nao: {
        label: 'Refuse — no arming civilians in Guinea',
        letterTitle: 'The villages remain defenceless',
        letterParagraphs: [
          'Mr President, without militias or local soldiers the villages remain defenceless. Two have begun paying the PAIGC not to be attacked.',
          'I obeyed your order. I record what it costs.',
        ],
      },
    },
  },
  req_aida_desertores: {
    title: 'The young men who fail to report',
    summary: 'Decide whether draft evaders and clandestine emigrants are amnestied or pursued.',
    letter: [
      'Mr President, on my street there are three mothers whose sons left for France rather than go into the Army. One has her son in prison in Lisbon; the others have their sons alive and far away. I ask you to think of them.',
      'I do not ask you to end the war: I ask you not to fill the prisons with boys who were only afraid.',
    ],
    options: {
      amnistia: { label: 'Amnesty draft evaders who report and open legal emigration' },
      rigor: { label: 'Keep pursuing evaders and refuseniks' },
    },
  },
  req_nogueira_226: {
    title: 'The reply to Resolution 226',
    summary: 'Decide how Portugal answers Security Council Resolution 226.',
    letter: [
      'Mr President, Resolution 226 has been adopted and the delegation in New York awaits instructions. We can refuse UN competence, make a minimal gesture or continue bilateral diplomacy.',
      'The allies advise restraint; the hardline wing demands firmness. The word is yours.',
    ],
    options: {
      rejeitar: { label: 'Refuse Resolution 226 and UN competence' },
      gesto: { label: 'Make a minimal gesture and reply in writing to the Secretary-General' },
      aliados: { label: 'Continue bilateral diplomacy with London, Washington and Paris' },
    },
  },
  req_rebocho_1966: {
    title: 'The first days in Luanda',
    summary: '80 thousand contos for roads, schools and administration in the East and Moxico.',
    letter: [
      'Mr President, I have taken office in Luanda and toured the East. There are villages without an administrator, without a school and without a road; UNITA arrives first with promises. I ask for 80 thousand contos for roads, schools and administrative chiefs.',
      'Angola is not governed from Luanda. It is governed where the people are — and the people of the East are far from everything.',
    ],
    options: {
      sim: {
        label: 'Grant the 80 thousand contos',
        letterTitle: 'The East gained administrators and schools',
        letterParagraphs: [
          'Mr President, the East now has administrators, teachers and two new roads. UNITA is beginning to complain that the villages no longer open their doors to it.',
          'Much remains to be done. But the State is there now.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Half the plan for the East',
        letterParagraphs: [
          'Mr President, 40 thousand opened one road and appointed four administrators. The schools were left for next year.',
          'We did what the escudos allowed.',
        ],
      },
      nao: {
        label: 'Refuse — Luanda is enough to govern Angola',
        letterTitle: 'The East remains ungoverned',
        letterParagraphs: [
          'Mr President, without funds the East remains ungoverned. UNITA opened a school in two villages where the State never arrived.',
          'I obeyed your order. I merely record that emptiness governs too.',
        ],
      },
    },
  },
  req_rebocho_leste: {
    title: 'Roads and villages in eastern Angola',
    summary: '95 thousand contos for roads, wells and villages in the East and Moxico.',
    letter: [
      'Mr President, the East is a province the size of France with three sand roads. I ask for 95 thousand contos for roads, wells and villages linking the settlements to the garrisons and the market.',
      'The guerrillas live on distance. Shorten the distance and the guerrillas have nowhere to stay.',
    ],
    options: {
      sim: {
        label: 'Grant the 95 thousand contos',
        letterTitle: 'The East is closer',
        letterParagraphs: [
          'Mr President, the roads and wells have changed the East. Villages sell maize to the garrisons and send their children to school.',
          'UNITA is still in the bush, but it is no longer the only one promising a future.',
        ],
      },
      parcial: {
        label: 'Grant in part — 48 thousand',
        letterTitle: 'Half the roads of the East',
        letterParagraphs: [
          'Mr President, 48 thousand opened one road and three wells. Half the villages remain far from everything.',
          'It is a beginning.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for the East',
        letterTitle: 'The East remains far away',
        letterParagraphs: [
          'Mr President, without funds the East remains far from everything. UNITA is grateful for the distance.',
          'I obeyed your order.',
        ],
      },
    },
  },
  req_padre_1967: {
    title: 'Schools and dispensaries in the North',
    summary: '50 thousand contos for two schools and a dispensary in missions of northern Angola.',
    letter: [
      'Mr President, in the North the missions still do the work the State does not manage to do: schools, dispensaries, births. I ask for 50 thousand contos for two schools and a dispensary.',
      'Nobody here asks which side a sick man is on.',
    ],
    options: {
      sim: {
        label: 'Grant the 50 thousand contos',
        letterTitle: 'The Northern dispensary has opened',
        letterParagraphs: [
          'Mr President, the dispensary has opened and the two schools have roofs. In the first month the priest-doctor treated one hundred and eighty people.',
          'The war goes on outside. In here there is quinine and there are exercise books.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'One school and half a dispensary',
        letterParagraphs: [
          'Mr President, 25 thousand paid for one school and medicines for half the dispensary.',
          'I am grateful for what came.',
        ],
      },
      nao: {
        label: 'Refuse — the missions must fend for themselves',
        letterTitle: 'The missions still have no funds',
        letterParagraphs: [
          'Mr President, without funds the schools of the North still have thatched roofs and the dispensary has no medicines.',
          'I keep writing to you.',
        ],
      },
    },
  },
  req_lobo_mocambique: {
    title: 'Informer network in Mozambique',
    summary: '55 thousand contos for PIDE informers and infiltrators in northern Mozambique and Tanzania.',
    letter: [
      'Mr President, in Mozambique we are strong in the towns and blind in the bush. I ask for 55 thousand contos for informers in Cabo Delgado, Niassa and beside FRELIMO camps in Tanzania.',
      'Arresting in Lisbon is easy. What matters is knowing who enters through the Rovuma before they enter.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The network is in place in the North',
        letterParagraphs: [
          'Mr President, the network is in place in Cabo Delgado and Niassa. Our infiltrators reached FRELIMO camps in Tanzania.',
          'In Lisbon the foreign press speaks of “spy rings”. We call it intelligence.',
        ],
      },
      parcial: {
        label: 'Grant in part — 28 thousand',
        letterTitle: 'Informers in Cabo Delgado',
        letterParagraphs: [
          'Mr President, 28 thousand paid for informers in Cabo Delgado. Niassa and Tanzania remain uncovered.',
          'We do what we can.',
        ],
      },
      nao: {
        label: 'Refuse — PIDE already spends too much',
        letterTitle: 'FRELIMO enters unseen',
        letterParagraphs: [
          'Mr President, without the network FRELIMO enters through the Rovuma and settles on the plateau without PIDE knowing.',
          'We took note of what we could.',
        ],
      },
    },
  },
  req_amelia_1967: {
    title: 'A second teacher for Chai',
    summary: '30 thousand contos to pay a second teacher and buy school supplies in Chai.',
    letter: [
      'Mr President, the school in Chai has sixty children and one teacher. I ask for 30 thousand contos to pay a second teacher and buy exercise books and chalk.',
      'The war took our roof; the school gave us back our children. Help me not to lose them again.',
    ],
    options: {
      sim: {
        label: 'Grant the 30 thousand contos',
        letterTitle: 'The school in Chai has two teachers',
        letterParagraphs: [
          'Mr President, there are two of us teachers and sixty children with new exercise books. The mothers no longer have to choose between school and the bush.',
          'Thank you, in the name of Chai.',
        ],
      },
      parcial: {
        label: 'Grant in part — 15 thousand',
        letterTitle: 'Exercise books for half the children',
        letterParagraphs: [
          'Mr President, 15 thousand bought exercise books for half the children. The second teacher is still unpaid.',
          'It is little, and it is ours.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for schools in a war zone',
        letterTitle: 'The school in Chai remains alone',
        letterParagraphs: [
          'Mr President, the school still has one teacher and sixty children. Some have stopped coming.',
          'I keep writing to you.',
        ],
      },
    },
  },
  req_almeida_tete: {
    title: 'Tete, Cahora Bassa and the road to Niassa',
    summary: '100 thousand contos for Sector F, roads in Tete and protection for Cahora Bassa.',
    letter: [
      'Mr President, with Sector F, Tete needs roads, garrisons and engineers before FRELIMO comes down from Niassa. I ask for 100 thousand contos for Sector F and the road to Tete.',
      'Tete is the gateway to central Mozambique. Whoever closes it closes the country.',
    ],
    options: {
      sim: {
        label: 'Grant the 100 thousand contos',
        letterTitle: 'Sector F is operational',
        letterParagraphs: [
          'Mr President, Sector F has a staff, engineers and garrisons along the roads of Tete. The Zambian border is covered.',
          'FRELIMO has not yet reached the Zambezi. When it does, we will already be there.',
        ],
      },
      parcial: {
        label: 'Grant in part — 50 thousand',
        letterTitle: 'Half a Sector F',
        letterParagraphs: [
          'Mr President, 50 thousand installed the Sector F staff and opened half the road.',
          'Tete is better protected; not entirely.',
        ],
      },
      nao: {
        label: 'Refuse — Tete can wait',
        letterTitle: 'Tete is still waiting',
        letterParagraphs: [
          'Mr President, without funds Sector F stayed on paper. Tete still depends on Nampula and the road remains unopened.',
          'I obeyed your order.',
        ],
      },
    },
  },
  req_aida_cheias: {
    title: 'The November floods',
    summary: '60 thousand contos for shelter, clothing and medicines for the victims of the Lisbon floods.',
    letter: [
      'Mr President, I saw the Lisbon floods from my window and then in the street, with the students’ brigades. There are families without homes, without clothes and without their children. I ask for 60 thousand contos for shelter, clothing and medicines.',
      'My Manuel is in Angola; other sons are under the mud. Help them.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The flood families have roofs',
        letterParagraphs: [
          'Mr President, the funds arrived before Christmas. There is shelter, clothing and medicine for the homeless.',
          'In Lisbon the students’ brigades and the Government worked side by side. It was the first time in years I heard both praised in the same sentence.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'Half the families received help',
        letterParagraphs: [
          'Mr President, 30 thousand housed half the families. The rest are still with relatives and in public halls.',
          'It is a great deal for those who received; little for those still waiting.',
        ],
      },
      nao: {
        label: 'Refuse — the floods are not a Government priority',
        letterTitle: 'The flood victims were left without help',
        letterParagraphs: [
          'Mr President, without funds the flood families were left to themselves and to the students’ brigades.',
          'I write to tell you what I saw. It is not politics: it is Lisbon.',
        ],
      },
    },
  },
  req_schulz_1968: {
    title: 'Schulz’s last months in Bissau',
    summary: '70 thousand contos for schools, roads and garrisons in Guinea before the handover of command.',
    letter: [
      'Mr President, my time in Bissau is nearing its end. Before handing over command, I ask for 70 thousand contos for schools, roads and garrisons in the villages of the south.',
      'I leave Guinea at war, but with schools open. It is little for what has been lost; it is much for those who stay.',
    ],
    options: {
      sim: {
        label: 'Grant the 70 thousand contos',
        letterTitle: 'Schulz hands over Guinea with schools open',
        letterParagraphs: [
          'Mr President, the schools and roads are done. I hand Guinea to my successor with the villages closer to the State than when I arrived.',
          'I leave you an unfinished war and a people who have not yet chosen a side. Good luck to you both.',
        ],
      },
      parcial: {
        label: 'Grant in part — 35 thousand',
        letterTitle: 'Half of Schulz’s works',
        letterParagraphs: [
          'Mr President, 35 thousand paid for two schools and one road.',
          'I hand over what there is.',
        ],
      },
      nao: {
        label: 'Refuse — the successor will decide',
        letterTitle: 'Schulz hands over Guinea with no new works',
        letterParagraphs: [
          'Mr President, without funds I hand over Guinea as I received it: at war and waiting.',
          'I obeyed.',
        ],
      },
    },
  },
  req_mbala_1968: {
    title: 'The first teachers from the Malanje course',
    summary: '40 thousand contos to place the first graduates of the course in rural schools.',
    letter: [
      'Mr President, the first students of the teachers’ course will graduate this year. I ask for 40 thousand contos to place them in rural schools in Malanje, with pay and materials.',
      'I do not ask you to celebrate the course: I ask you to give it work.',
    ],
    options: {
      sim: {
        label: 'Grant the 40 thousand contos',
        letterTitle: 'The new teachers left for the villages',
        letterParagraphs: [
          'Mr President, the eighteen graduates went to rural schools in Malanje and the interior. Each takes a letter from me and a notebook of plans.',
          'For the first time there are teachers who come from the land and want to stay there.',
        ],
      },
      parcial: {
        label: 'Grant in part — 20 thousand',
        letterTitle: 'Half the teachers placed',
        letterParagraphs: [
          'Mr President, 20 thousand placed half the graduates.',
          'The others wait for schools with roofs.',
        ],
      },
      nao: {
        label: 'Refuse — there are no posts for them',
        letterTitle: 'The new teachers stayed at home',
        letterParagraphs: [
          'Mr President, without posts or salaries the graduates stayed at home or went to the Congo.',
          'The course did what it could.',
        ],
      },
    },
  },
  req_spinola_guine: {
    title: 'Winning the people of Guinea',
    summary: '90 thousand contos for schools, health, local troops and roads in Guinea with Spínola in Bissau.',
    letter: [
      'Mr President, I have reached Bissau and seen the province with my own eyes: there are people who have not yet chosen a side. I ask for 90 thousand contos for schools, health posts, local troops and roads.',
      'Guinea is decided in the villages, not in Lisbon. Give me the means and I will give you the province.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'Spínola wins villages',
        letterParagraphs: [
          'Mr President, schools and health posts have opened; local troops have grown and roads have reached new villages.',
          'The PAIGC remains strong, but it is no longer the only flag in the interior. I ask you for time — and courage for what comes next.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'Spínola advances with half the means',
        letterParagraphs: [
          'Mr President, 45 thousand opened schools in half the planned villages.',
          'I do what I can with what you give me.',
        ],
      },
      nao: {
        label: 'Refuse — Guinea already has enough means',
        letterTitle: 'Spínola is left without means',
        letterParagraphs: [
          'Mr President, without means the programme stays on paper. I keep fighting the war with what there is.',
          'I record your decision.',
        ],
      },
    },
  },
  req_rebocho_1968: {
    title: 'The East and UNITA in 1968',
    summary: '85 thousand contos for roads, schools and administration in eastern Angola.',
    letter: [
      'Mr President, in the East UNITA already has schools and promises; we have roads and administration in half the villages. I ask for 85 thousand contos to reach the other half.',
      'The East is decided by the school and the road, not by barbed wire.',
    ],
    options: {
      sim: {
        label: 'Grant the 85 thousand contos',
        letterTitle: 'The East has administration everywhere',
        letterParagraphs: [
          'Mr President, the roads and schools reached Moxico. UNITA complains that the villages no longer obey it.',
          'Angola is ours for the time being — and the time being depends on these things.',
        ],
      },
      parcial: {
        label: 'Grant in part — 42 thousand',
        letterTitle: 'Half the East covered',
        letterParagraphs: [
          'Mr President, 42 thousand paid for two more roads and one school.',
          'The rest waits.',
        ],
      },
      nao: {
        label: 'Refuse — the East already has enough',
        letterTitle: 'The East remains half done',
        letterParagraphs: [
          'Mr President, without funds the East remains half done. UNITA is grateful.',
          'I obeyed.',
        ],
      },
    },
  },
  req_nogueira_1968: {
    title: 'The reply to the UN and the movements',
    summary: 'Decide the political line for 1969: refuse the UN, open a political door or promise a consultation.',
    letter: [
      'Mr President, the year closes with three fronts and an ever more hostile UN. For 1969 the Ministry prepares three scenarios: refuse UN competence, open a political door to a negotiated solution, or promise a national consultation on the Overseas territories.',
      'The word is yours — and it will be this Government’s last word before whatever comes.',
    ],
    options: {
      recusar: { label: 'Refuse UN competence and keep the hard line' },
      abertura: { label: 'Open a political door to a negotiated solution' },
      consulta: { label: 'Promise a national consultation on the Overseas territories' },
    },
  },
  req_mbala_escola_1968: {
    title: 'A secondary school in Malanje',
    summary: '45 thousand contos to open Malanje’s first secondary school, with classrooms, books and teachers.',
    letter: [
      'Mr President, students from the teachers’ course already teach in the villages and ask me to continue their studies. There is no secondary school in Malanje. I ask for 45 thousand contos to open the first.',
      'A people that learns to read does not turn back. Help us give it the second book.',
    ],
    options: {
      sim: { label: 'Grant the 45 thousand contos' },
      parcial: { label: 'Grant in part — 25 thousand' },
      nao: { label: 'Refuse — no funds for a secondary school' },
    },
  },
  req_mbala_1969: {
    title: 'Schools for the new time',
    summary: '35 thousand contos for classrooms, books and teachers in Malanje, in the new Government’s first year.',
    letter: [
      'Mr President, the new Government speaks of movement. In Malanje, the movement that is missing is a classroom with a roof and books for the children who have finished the teachers’ course.',
      'I ask for 35 thousand contos. I do not ask you for speeches: I ask for desks.',
    ],
    options: {
      sim: {
        label: 'Grant the 35 thousand contos',
        letterTitle: 'The Malanje schools opened',
        letterParagraphs: [
          'Mr President, the classrooms opened with new desks and books. Sixty children learned to read this year.',
          'Thank you for remembering Malanje.',
        ],
      },
      parcial: {
        label: 'Grant in part — 18 thousand',
        letterTitle: 'Half the desks',
        letterParagraphs: [
          'Mr President, 18 thousand paid for half the desks. The other children remain on the floor.',
          'It is little, and it is ours.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for schools',
        letterTitle: 'The classrooms did not open',
        letterParagraphs: [
          'Mr President, the classrooms did not open. I keep teaching with used books.',
          'I keep writing to you.',
        ],
      },
    },
  },
  req_mendes_1969: {
    title: 'Rotation and leave in Angola',
    summary: '55 thousand contos for leave, rotation and rest for officers in eastern Angola.',
    letter: [
      'Mr President, officers in the East have been asking for leave for two years. I ask for 55 thousand contos for rotations and rest.',
      'A rested officer makes fewer mistakes and obeys better.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The officers went on leave',
        letterParagraphs: [
          'Mr President, the first group left for Lisbon. Those who stayed look like different men.',
          'Thank you for remembering the men.',
        ],
      },
      parcial: {
        label: 'Grant in part — 28 thousand',
        letterTitle: 'Half the leave',
        letterParagraphs: [
          'Mr President, 28 thousand paid for half the leave.',
          'It is something already.',
        ],
      },
      nao: {
        label: 'Refuse — the war does not wait for leave',
        letterTitle: 'No one left the bush',
        letterParagraphs: [
          'Mr President, no one left the bush.',
          'We continue to do our duty.',
        ],
      },
    },
  },
  req_spinola_1970: {
    title: 'Schools and local troops in Guinea',
    summary: '85 thousand contos for schools, health and local troops in Guinea, in the year of Mar Verde.',
    letter: [
      'Mr President, after Mar Verde, Guinea needs a policy, not only coups. I ask for 85 thousand contos for schools, health posts and local troops.',
      'Every tabanca with a school is a tabanca that does not open its door to the PAIGC.',
    ],
    options: {
      sim: {
        label: 'Grant the 85 thousand contos',
        letterTitle: 'Guinea has schools and local troops',
        letterParagraphs: [
          'Mr President, schools and health posts have opened in new tabancas and the local troops have grown.',
          'The PAIGC remains strong, but it is no longer the only flag in the interior.',
        ],
      },
      parcial: {
        label: 'Grant in part — 42 thousand',
        letterTitle: 'Half of Guinea’s programme',
        letterParagraphs: [
          'Mr President, 42 thousand paid for half the planned schools and posts.',
          'I do what I can.',
        ],
      },
      nao: {
        label: 'Refuse — Guinea already consumes too much',
        letterTitle: 'Spínola is left without means',
        letterParagraphs: [
          'Mr President, without means, the programme stays on paper.',
          'I record the decision.',
        ],
      },
    },
  },
  req_rebocho_1970: {
    title: 'The East and UNITA in 1970',
    summary: '80 thousand contos for roads, schools and administration in eastern Angola.',
    letter: [
      'Mr President, in the East UNITA has already opened schools and promises justice; we have roads in half the villages. I ask for 80 thousand contos to reach the other half.',
      'Whoever has the school and the road does not need to win the war in the bush.',
    ],
    options: {
      sim: {
        label: 'Grant the 80 thousand contos',
        letterTitle: 'The East is closer to the State',
        letterParagraphs: [
          'Mr President, the roads and schools have reached Moxico.',
          'UNITA complains that the villages no longer obey it.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Half the East covered',
        letterParagraphs: [
          'Mr President, 40 thousand paid for two roads and one school.',
          'The rest waits.',
        ],
      },
      nao: {
        label: 'Refuse — the East can wait',
        letterTitle: 'The East remains half done',
        letterParagraphs: [
          'Mr President, without funds, the East remains half done.',
          'I obeyed.',
        ],
      },
    },
  },
  req_aida_1971: {
    title: 'The young and the war',
    summary: 'Decide whether conscientious objectors and young men of military age get civic service or prison.',
    letter: [
      'Mr President, my Manuel has already returned from Angola, but the mothers on my street have sons on their way. There are young men who refuse to take up arms out of conviction. I ask you to give them civic service, not prison.',
      'I do not ask you to end the war: I ask you not to imprison those who merely do not want to kill.',
    ],
    options: {
      servico_civico: { label: 'Create civic service for conscientious objectors' },
      rigor: { label: 'Keep prison for those who refuse to serve' },
    },
  },
  req_lobo_1971: {
    title: 'Infiltrators in the unions and universities',
    summary: '40 thousand contos for PIDE informants in student and trade-union circles.',
    letter: [
      'Mr President, the universities and bank workers have stirred again. I ask for 40 thousand contos for informants and wiretaps.',
      'It is better to know today what is being prepared than to arrest tomorrow those who have already taken to the streets.',
    ],
    options: {
      sim: {
        label: 'Grant the 40 thousand contos',
        letterTitle: 'The network is in the universities and banks',
        letterParagraphs: [
          'Mr President, the network informed us of three meetings before they ended.',
          'The foreign press speaks of policing the universities.',
        ],
      },
      parcial: {
        label: 'Grant in part — 20 thousand',
        letterTitle: 'Informants in half the faculties',
        letterParagraphs: [
          'Mr President, 20 thousand paid for half the network.',
          'We do what can be done.',
        ],
      },
      nao: {
        label: 'Refuse — the PIDE already has enough means',
        letterTitle: 'The students speak without being heard',
        letterParagraphs: [
          'Mr President, without funds, the network stayed as it was.',
          'We took note.',
        ],
      },
    },
  },
  req_senghor_1972: {
    title: 'The reply to Senghor',
    summary: 'Decide whether Portugal accepts negotiating with the PAIGC on Senghor’s plan for Guinea.',
    letter: [
      'Mr President, Senghor’s plan is on the table: a ceasefire, internal autonomy and independence within a Luso-African community. Spínola advises accepting; the generals warn against yielding.',
      'An answer today can spare years of war — or divide the Government and the Army.',
    ],
    options: {
      negociar: { label: 'Accept negotiating with the PAIGC on the basis of Senghor’s plan' },
      recusar: { label: 'Refuse: one does not negotiate with armed movements' },
      congelar: { label: 'Freeze the reply and gain time' },
    },
  },
  req_amelia_1972: {
    title: 'Schools on the Makonde plateau',
    summary: '35 thousand contos to reopen schools and pay teachers on the Makonde plateau.',
    letter: [
      'Mr President, after the great operations, the schools on the plateau were left without roofs and without teachers. I ask for 35 thousand contos to reopen them.',
      'The children returned to the bush with their mothers. The school is the only thing that can bring them back.',
    ],
    options: {
      sim: {
        label: 'Grant the 35 thousand contos',
        letterTitle: 'The plateau schools reopened',
        letterParagraphs: [
          'Mr President, three schools have reopened with roofs and teachers.',
          'Some families have returned from the bush.',
        ],
      },
      parcial: {
        label: 'Grant in part — 18 thousand',
        letterTitle: 'One school reopened',
        letterParagraphs: [
          'Mr President, 18 thousand paid for one school.',
          'It is little, and it is ours.',
        ],
      },
      nao: {
        label: 'Refuse — no funds for the plateau',
        letterTitle: 'The schools remain closed',
        letterParagraphs: [
          'Mr President, the schools remain closed and the children in the bush.',
          'I keep writing to you.',
        ],
      },
    },
  },
  req_mendes_1973: {
    title: 'The captains and Decree 353/73',
    summary: 'Decide whether the Government corrects the captains’ career or represses them.',
    letter: [
      'Mr President, Decree 353/73 put permanent-service officers ahead of the captains. My comrades are furious — and it is not about politics: it is about justice.',
      'Revise the decree. If you order the arrest of those who complain, no one in Lisbon will know whom to trust when the hour comes.',
    ],
    options: {
      rever: { label: 'Revise the decree and negotiate with the captains' },
      reprimir: { label: 'Repress the Captains’ Movement' },
    },
  },
  req_mbala_1973: {
    title: 'Books and schools for 1974',
    summary: '40 thousand contos for books, desks and teachers in Malanje.',
    letter: [
      'Mr President, for 1974 I ask for 40 thousand contos for books and teachers. Malanje’s schools have waiting lists.',
      'If the new time comes, let it find children who know how to read.',
    ],
    options: {
      sim: { label: 'Grant the 40 thousand contos' },
      parcial: { label: 'Grant in part — 20 thousand' },
      nao: { label: 'Refuse — no funds for books' },
    },
  },
  req_mendes_1974: {
    title: 'The soldiers’ return',
    summary: '45 thousand contos to prepare rotations and the return of soldiers from Africa.',
    letter: [
      'Mr President, if April has come, the soldiers want to return. I ask for 45 thousand contos for rotations, transport and travel rations.',
      'Let us go home. We have waited long enough.',
    ],
    options: {
      sim: { label: 'Grant the 45 thousand contos' },
      parcial: { label: 'Grant in part — 25 thousand' },
      nao: { label: 'Refuse — the war is not over yet' },
    },
  },
  req_mbala_1974: {
    title: 'Schools for the new time',
    summary: '40 thousand contos for books, desks and teachers in Malanje for the new year.',
    letter: [
      'Mr President, the new time is at the door. In Malanje, the schools still have no desks and have waiting lists. I ask for 40 thousand contos.',
      'What happens in April matters less than what is taught afterwards.',
    ],
    options: {
      sim: { label: 'Grant the 40 thousand contos' },
      parcial: { label: 'Grant in part — 20 thousand' },
      nao: { label: 'Refuse — the new time will decide' },
    },
  },
  req_prec_pcp: {
    title: 'The PCP in the provisional Government?',
    summary: 'Decide whether the first provisional Government includes Communist ministers.',
    letter: [
      'Mr President, the revolution has to govern. The Communist Party demands a place in the Government; part of the MFA and the streets support it, but moderate officers and the Church see in this the open door to subversion.',
      'Including the PCP gives the revolution a working-class base and prevents the Communists from remaining a permanent opposition. Excluding it reassures the centre and the right, but throws into the street those with the country’s largest organisation.',
    ],
    options: {
      incluir: {
        label: 'Include the PCP in the provisional Government',
        letterTitle: 'The Government included the PCP',
        letterParagraphs: [
          'Mr President, the Government took office with Communist ministers. The left took to the streets to applaud; moderate barracks and the Catholic press speak of alarm.',
          'The revolution is stronger on the left and more distrustful on the right. That is the price of governing with those who are organised in the factories.',
        ],
      },
      excluir: { label: 'Form a Government without the PCP' },
      tolerar: { label: 'Accept the PCP outside the Government, with guarantees' },
    },
  },
  req_prec_descolonizacao: {
    title: 'Algiers and Lusaka: negotiate now?',
    summary: 'Recognise the right to independence and negotiate immediately with the PAIGC and FRELIMO.',
    letter: [
      'Mr President, Law 7/74 recognises the provinces’ right to self-determination and independence. The PAIGC and FRELIMO want to negotiate; waiting only gives the settlers and the generals time to organise resistance.',
      'Negotiating quickly gives Portugal a peaceful decolonisation and a leading moral role in the new Africa. Postponing in the name of a referendum or guarantees for the Portuguese prolongs the war and poisons the relationship with the new States.',
    ],
    options: {
      negociar: {
        label: 'Negotiate immediately with the PAIGC and FRELIMO',
        letterTitle: 'Algiers and Lusaka: the signature',
        letterParagraphs: [
          'Mr President, the agreements with the PAIGC and FRELIMO have been signed. The colonial war ended at a negotiating table, not by a military victory.',
          'Independence has set dates. From now on, what is decided in Lisbon is no longer the Overseas territories: it is the country that emerges from April.',
        ],
      },
      referendo: { label: 'Consult the populations before negotiating' },
      reter: { label: 'Retain the provinces until there are guarantees for the Portuguese' },
    },
  },
  req_prec_seguranca: {
    title: 'COPCON and order in the streets',
    summary: 'Define the role of Otelo’s popular military force in the security of the revolution.',
    letter: [
      'Mr President, COPCON is the force that the people recognise in the streets. Without it, armed right-wing groups and provocateurs take over the cities; with it, the revolution’s order is the workers’ order.',
      'The Council of the Revolution and moderate officers ask that COPCON be placed under a single command. Decide: give it resources and initiative, submit it to the Council or dissolve the irregular forces.',
    ],
    options: {
      apoiar: { label: 'Give COPCON resources and initiative' },
      limitar: { label: 'Submit COPCON to the Council of the Revolution' },
      dissolver: { label: 'Dissolve COPCON’s irregular forces' },
    },
  },
  req_prec_economia: {
    title: 'Nationalise banking and industry?',
    summary: 'Deepen the nationalisations and the agrarian reform or halt the economic transformation.',
    letter: [
      'Mr President, after 11 March banking is in the hands of the State and the workers’ commissions ask for more: industry, insurers, the lands of the Alentejo. The left says the revolution stops if the economy stops; employers and the Church speak of expropriation and chaos.',
      'Nationalising and advancing with agrarian reform gives the revolution a material base and creates powerful enemies. Moderating with compensation calms the centre; halting gives the economy time but hands the streets to the radical left.',
    ],
    options: {
      aprofundar: {
        label: 'Nationalise banking and deepen agrarian reform',
        letterTitle: 'Agrarian reform moved forward',
        letterParagraphs: [
          'Mr President, the lands of the Alentejo passed to the cooperatives and the workers’ commissions. There is wheat, there are conflicts and there are landowners fleeing to Spain.',
          'The economy is no longer the same: production has fallen on the large estates, but nobody in the Government speaks of turning back.',
        ],
      },
      moderar: { label: 'Nationalise banking with compensation and halt agrarian reform' },
      travar: { label: 'Suspend the nationalisations and agrarian reform' },
    },
  },
  req_prec_resultados: {
    title: 'The result at the ballot box',
    summary: 'The PS won the Constituent Assembly with 37.9%; decide how to govern with the mandate of the ballot box.',
    letter: [
      'Mr President, 91.7% of the Portuguese voted on 25 April. The PS was the most voted party and claims the right to govern according to the result; the PPD and the CDS also have seats. The PCP and the MFA say that the ballot box cannot erase the conquests of the revolution.',
      'If the Government respects the vote, the Constituent Assembly gains authority and democracy is born with roots. If it shares power with the MFA and the Communists against the result, or governs with a popular front, the revolution radicalises — and the centre and the right feel robbed.',
    ],
    options: {
      governar_ps: {
        label: 'Govern according to the electoral result, with the PS at the head',
        letterTitle: 'The PS governs with the mandate of the ballot box',
        letterParagraphs: [
          'Mr President, the Government adopted the PS programme and opened negotiations with the PPD and the CDS. The radical left speaks of betrayal of the revolution; the centre breathes.',
          'The Constituent Assembly will write the Constitution with its eyes on the electorate. It is the slowest road — and the only one that gives legitimacy to what comes after.',
        ],
      },
      partilhar: { label: 'Share power with the MFA and the PCP' },
      frente_popular: { label: 'Popular-front Government with the PCP and the radical left' },
    },
  },
  req_prec_retornados: {
    title: 'Hundreds of thousands on their way home',
    summary: 'Housing, work and documents for those arriving from the independent provinces.',
    letter: [
      'Mr President, planes and ships arrive every day from Luanda, Lourenço Marques and Bissau. People born in Africa who do not know Lisbon, who lost home, job and country in a week. Estimates speak of hundreds of thousands — and they will keep arriving until decolonisation ends.',
      'A national reception plan gives them shelter and work, but costs millions and stirs the country. Screening camps save money and keep order, at the cost of yet another wound. Leaving everything to families and charitable societies is the cheapest — and the cruellest.',
    ],
    options: {
      acolher: {
        label: 'National reception and integration plan',
        letterTitle: 'The retornados have shelter and work',
        letterParagraphs: [
          'Mr President, reception centres operate in Lisbon, Oporto and Setúbal; there are documents, temporary housing and work in public works. Many still wait, but they are no longer alone.',
          'In schools there are children who arrived from Angola and speak of a land that no longer exists. Portugal is beginning to realise that they too are the country.',
        ],
      },
      campos: { label: 'Screening centres and temporary camps' },
      negar: { label: 'Leave families and charitable societies to deal with it' },
    },
  },
  req_prec_verao: {
    title: 'Violence in the North',
    summary: 'Attacks on left-wing party and newspaper offices attributed to anti-communist groups; decide the Government’s response.',
    letter: [
      'Mr President, in the North and Centre left-wing party and newspaper offices are attacked and set on fire every day. In Aveiro, Guimarães, Famalicão and Fafe there were deaths. Responsibility is attributed to clandestine anti-communist groups — with no single command, but with local complicity and support from parts of the Church and from abroad.',
      'The Government can defend democratic legality and protect all parties, impose a state of emergency and occupy the region militarily, or mobilise workers and the left against the “reaction”. Each path has a cost — and the Hot Summer will not wait.',
    ],
    options: {
      legalidade: {
        label: 'Defend democratic legality and protect all parties',
        letterTitle: 'Legality held through the Summer',
        letterParagraphs: [
          'Mr President, the Guard and the Army escorted PCP and PS offices, and the attacks decreased without the country falling into a war of all against all. The foreign press speaks of restraint.',
          'The clandestine groups have not disappeared; they have only returned to the shadows. On 25 November, legality will be tested again.',
        ],
      },
      emergencia: { label: 'State of emergency and military occupation of the conflict zones' },
      mobilizar: { label: 'Mobilise workers and the left against the reaction' },
    },
  },
  req_prec_norte: {
    title: 'The Church of the North and the revolution',
    summary: 'The clergy and Catholic populations of the North ask for protection against the anti-clerical campaign.',
    letter: [
      'Mr President, in the North, parishes are accused of conspiring and priests are insulted in the streets; in return, groups of Catholic youths and retornados attack left-wing offices. My diocese asks the Government to protect the churches and put an end to the anti-clerical campaign — before violence takes over everything.',
      'But be warned, Mr President: those who ask me to speak to you are not all men of peace. Some want to use the pulpit to bring down the revolution. Choose whether you protect the Church, negotiate with the bishops and local authorities, or send the police against the anti-communist organisations of the North.',
    ],
    options: {
      proteger_igreja: { label: 'Guarantee protection for the parishes and condemn the anti-clerical campaign' },
      pacto_norte: {
        label: 'Receive bishops and local councillors from the North and negotiate social peace',
        letterTitle: 'Social peace in the North',
        letterParagraphs: [
          'Mr President, the bishops and the mayors of the North signed a truce: the parishes condemn the attacks and the Government suspends collective accusations against Catholics.',
          'It is neither friendship nor conversion: it is the peace that is possible. In the streets of Oporto and Braga there are fewer bombs again — and more words.',
        ],
      },
      reprimir_norte: { label: 'Send the police against the anti-communist organisations of the North' },
    },
  },
  req_prec_constituicao: {
    title: 'The 1976 Constitution',
    summary: 'Set the constitutional compromise: the conquests of April, property and elections.',
    letter: [
      'Mr President, the Constituent Assembly will vote on the text in April. There are three paths: a Constitution of compromise between pluralist democracy and the conquests of April; a Constitution of transition to socialism, which subordinates property to popular power; or a conservative revision, which halts the nationalisations and agrarian reform.',
      'The text that emerges from here will govern Portugal for decades — or be merely a sheet of paper between two regimes.',
    ],
    options: {
      compromisso: { label: 'Constitution of compromise: the conquests of April and pluralist democracy' },
      revolucionaria: { label: 'Constitution of transition to socialism' },
      revisao: { label: 'Conservative revision: halt nationalisations and agrarian reform' },
    },
  },
  req_prec_presidencia: {
    title: 'The elections of 25 April 1976',
    summary: 'Consolidate the regime with free elections or keep military tutelage and a strong Presidency.',
    letter: [
      'Mr President, on 25 April 1976 we can close the cycle opened in 1961 with the first free legislative elections in fifty years. The country is tired of revolutions and bombs; it wants to vote and wants to see the Government respect the vote.',
      'Some propose keeping the Council of the Revolution as military tutelage, and others want a strong President with exceptional powers. The choice decides whether Portuguese democracy is born whole or under tutelage.',
    ],
    options: {
      eleicoes: { label: 'Free elections and a constitutional Government' },
      tutela: { label: 'Keep the Council of the Revolution in tutelage' },
      presidente: { label: 'Strengthen the Presidency and military power' },
    },
  },
};

export function requestInLang(req: RequestDef, lang: Lang): { request: RequestDef; translated: boolean } {
  const en = lang === 'en' ? EN_REQUESTS[req.id] : undefined;
  if (!en) return { request: { ...req, role: roleInLang(req.role, lang) }, translated: lang === 'pt' };
  const options = req.options.map((o) => {
    const eo = en.options[o.id];
    if (!eo) return o;
    const consequence = o.consequence && eo.letterTitle
      ? {
          ...o.consequence,
          letter: {
            ...o.consequence.letter,
            role: roleInLang(o.consequence.letter.role, lang),
            title: eo.letterTitle,
            paragraphs: eo.letterParagraphs ?? o.consequence.letter.paragraphs,
          },
        }
      : o.consequence
        ? { ...o.consequence, letter: { ...o.consequence.letter, role: roleInLang(o.consequence.letter.role, lang) } }
        : undefined;
    return { ...o, label: eo.label, consequence };
  });
  return {
    request: { ...req, title: en.title, summary: en.summary, letter: en.letter, role: roleInLang(req.role, lang), options },
    translated: true,
  };
}

export function inboxInLang(item: InboxItem, chosenAnswer: string | undefined, lang: Lang): { item: InboxItem; translated: boolean } {
  if (lang !== 'en') return { item, translated: true };
  const en = EN_REQUESTS[item.requestId];
  const eo = en && chosenAnswer ? en.options[chosenAnswer] : undefined;
  if (eo?.letterTitle && eo.letterParagraphs) {
    return {
      item: { ...item, title: eo.letterTitle, role: roleInLang(item.role, lang), paragraphs: eo.letterParagraphs },
      translated: true,
    };
  }
  return { item: { ...item, role: roleInLang(item.role, lang) }, translated: false };
}
