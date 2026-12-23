import { yearOfTurn, type Briefing } from './briefings';
import type { EndingDef, EndingId, SuccessorDef, SuccessorId } from './endings';
import { hasText, type OperationDef } from '../../sim/types';
import type { SceneDef } from '../../sim/types';
import type { Lang } from '../../i18n';
import type { InboxItem } from '../../sim/types';
import type { RequestDef } from './requests';
import {
  PREC_ENDINGS,
  PREC_OVERSEAS_ALTERNATIVE_SEEDS,
  PREC_POSTPONED_ELECTION_PARAGRAPH,
  PREC_POSTPONED_ELECTION_SECOND,
  PREC_POSTPONED_PRESIDENCY_SEED,
} from '../era1974/endings';

/** English narrative layer (phase 2). Entries without a translation fall back to Portuguese. */

export const EN_BRIEFINGS: Record<number, Partial<Briefing>> = {
  0: {
    edition: 'Portugal · Wednesday, 25 January 1961 · 10 centavos',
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
    edition: 'Portugal · May 1961 · 10 centavos',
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
    edition: 'Portugal · September 1961 · 10 centavos',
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
    edition: 'Portugal · February 1962 · 10 centavos',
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
    edition: 'Portugal · June 1962 · 10 centavos',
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
    edition: 'Portugal · October 1962 · 10 centavos',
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
    edition: 'Portugal · January 1963 · 10 centavos',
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
      'Governor-General Vasco Rodrigues asks for batteries, garrisons and river patrol craft. The General Staff warns the province has just over five thousand men.',
    ],
    agenda: ['Tite: war reaches Guinea', 'The house of São Bento'],
  },
  7: {
    edition: 'Portugal · May 1963 · 10 centavos',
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
    edition: 'Portugal · September 1963 · 10 centavos',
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
    edition: 'Portugal · January 1964 · 10 centavos',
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
    edition: 'Portugal · May 1964 · 10 centavos',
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
    edition: 'Portugal · September 1964 · 10 centavos',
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
    edition: 'Portugal · January 1965 · 10 centavos',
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
    edition: 'Portugal · June 1965 · 10 centavos',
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
    edition: 'Portugal · October 1965 · 10 centavos',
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
    edition: 'Portugal · January 1966 · 10 centavos',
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
    edition: 'Portugal · May 1966 · 10 centavos',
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
    edition: 'Portugal · October 1966 · 10 centavos',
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
    edition: 'Portugal · February 1967 · 10 centavos',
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
    edition: 'Portugal · June 1967 · 10 centavos',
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
    edition: 'Portugal · October 1967 · 10 centavos',
    lead: 'SECTOR F: TETE PREPARES A NEW MILITARY COMMAND',
    sub: 'Joint order proposes a new sector in Mozambique. November will bring floods in Lisbon.',
    items: [
      { title: 'Mozambique', text: 'A joint order proposes creating Sector F, in Tete, to anticipate FRELIMO pressure on the Zambezi and Cahora Bassa.' },
      { title: 'Angola', text: 'Rebocho Vaz opens roads and villages in the East; UNITA consolidates itself in Moxico.' },
      { title: 'Lisbon', text: 'November rains threaten the city. Finance submits the 1968 Budget.' },
    ],
    memoFrom: 'Ministry of Defence',
    memoRole: 'Confidential',
    memoSubject: 'Sector F (Tete) and the November floods',
    memoParagraphs: [
      'A joint order from the Overseas and Defence ministers redefines counter-subversion and proposes creating Sector F, in Tete, to anticipate the front FRELIMO is preparing in Niassa and on the Zambezi.',
      'In November, catastrophic floods in the Lisbon region leave hundreds dead and thousands homeless. Students organise relief brigades — and PIDE watches them.',
    ],
    agenda: ['Sector F: Tete', 'The November floods', 'The house of São Bento'],
  },
  21: {
    edition: 'Portugal · April 1968 · 10 centavos',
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
    edition: 'Portugal · July 1968 · 10 centavos',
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
    edition: 'Portugal · September 1968 · 10 centavos',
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
    edition: 'Portugal · 1969 · 10 centavos',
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
    edition: 'Portugal · 1970 · 10 centavos',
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
    edition: 'Portugal · 1971 · 10 centavos',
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
    edition: 'Portugal · 1972 · 10 centavos',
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
    edition: 'Portugal · 1973 · 10 centavos',
    lead: 'WIRIYAMU REACHES THE BRITISH PRESS',
    sub: 'The Times publishes missionaries’ account; Guinea-Bissau declares independence; captains stir.',
    items: [
      { title: 'Mozambique', text: 'On 10 July The Times publishes the Wiriyamu allegations. The Government speaks of a campaign against Portugal.' },
      { title: 'Guinea', text: 'On 24 September the PAIGC unilaterally declares Guinea-Bissau independent; international recognition comes later and is gradual.' },
      { title: 'Lisbon', text: 'Decree 353/73 allows Q.E.O. officers to enter the permanent cadre and triggers clandestine meetings at Alcáçovas. Oil prices soar in October.' },
    ],
    memoFrom: 'Ministry of the Interior',
    memoRole: 'Confidential',
    memoSubject: 'Wiriyamu, the captains’ careers and the oil shock',
    memoParagraphs: [
      'In July the British press published missionaries’ allegations about Wiriyamu in Tete. Portugal denies them and accuses a foreign campaign; the international scandal does not stop.',
      'Decree 353/73 allows Q.E.O. officers to enter the permanent cadre and enrages the captains. The Captains’ Movement organises; the oil shock worsens the economy.',
    ],
    agenda: ['The Siege'],
  },
  29: {
    edition: 'Portugal · 1974 · 10 centavos',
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
    edition: 'Portugal · April — September 1974 · 1$50',
    lead: 'THE COUNTRY CHANGES IN APRIL',
    sub: 'National Salvation Junta promises democratisation; Spínola becomes President in May. Provisional Government debates the Overseas territories.',
    items: [
      { title: 'Lisbon', text: 'On 25 April the Armed Forces Movement brought down the Government. The National Salvation Junta freed political prisoners and lifted censorship; 1 May filled the streets.' },
      { title: 'Overseas', text: 'On 27 July Law 7/74 recognises the provinces’ right to self-determination and independence. Contacts with the PAIGC and FRELIMO begin in Algiers and Lusaka.' },
      { title: 'Government', text: 'The First Provisional Government, led by Palma Carlos, is divided over the pace of reforms and the place of the PCP. Spínola insists on a strong presidency.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'The provisional Government, the PCP and decolonisation',
    memoParagraphs: [
      'The revolution opened in April leaves two wounds at once: parties and trade unions demand freedom and the PCP claims a place in the Government; in Lisbon, Spínola and the moderate military speak of “saving the Nation from chaos”. On 28 September, the President appeals to the “silent majority” and attempts a show of force — the barricades of the left and MFA officers stop him.',
      'The Overseas territories will not wait: Law 7/74 has already promised independence. Negotiating quickly with the PAIGC and FRELIMO opens the door to a peaceful decolonisation; delaying or retreating feeds the war and the settlers.',
    ],
    agenda: ['The provisional Government and the PCP', 'Law 7/74 and decolonisation', 'The crisis of 28 September'],
  },
  31: {
    masthead: 'A Hora Nova',
    edition: 'Portugal · March 1975 · 2$00',
    lead: 'SPÍNOLA’S COUP FAILS ON 11 MARCH',
    sub: 'Soldiers linked to Spínola try to seize power; Spínola flees to Spain. Government responds with the nationalisation of the banks and a Council of the Revolution.',
    items: [
      { title: 'Lisbon', text: 'On 11 March, paratroopers attacked RAL 1 and attempted a coup d’état. The attempt failed; Spínola took refuge in Spain. On the 14th, the Government nationalised the banks and created the Council of the Revolution.' },
      { title: 'Economy', text: 'Banks and large companies pass to the State; workers’ commissions multiply; agrarian reform advances in the Alentejo. Employers speak of chaos; the left speaks of victory.' },
      { title: 'Security', text: 'COPCON and the workers’ commissions demand more initiative; moderates fear that security will be handed to a military faction. The MFA remains divided.' },
    ],
    memoFrom: 'Council of the Revolution',
    memoRole: 'Confidential',
    memoSubject: '11 March, the nationalisations and the Council of the Revolution',
    memoParagraphs: [
      'The attempted coup of 11 March accelerated the revolution: the banks were nationalised on the 14th, the Council of the Revolution concentrated powers and the MFA saw its radical wing grow. The left demands going all the way; moderates warn that radicalisation loses authority.',
      'The Council of the Revolution and the MFA set the pace of economic transformation and order in the streets. The left wants to deepen the conquests; moderates ask for limits and a pluralist road to the future.',
    ],
    agenda: ['11 March and the nationalisations', 'COPCON and order in the streets', 'The Council of the Revolution and the MFA'],
  },
  32: {
    masthead: 'A Hora Nova',
    edition: 'Portugal · July 1975 · 2$50',
    lead: 'CONSTITUENT ASSEMBLY: PS WINS WITH 37.9%',
    sub: 'Turnout of 91.7% in the first free elections in 50 years. PS ahead of PPD, PCP and CDS. Decolonisation accelerates; retornados arrive in their hundreds of thousands.',
    items: [
      { title: 'Constituent Assembly', text: 'The MFA–Parties Pact, signed on 11 April, guarantees elections to the Constituent Assembly on 25 April. That day, 91.7% of voters went to the polls: PS 37.9%, PPD 26.4%, PCP 12.5%, CDS 7.6%. Mário Soares’s PS claims the mandate, but the executive remains provisional.' },
      { title: 'Decolonisation', text: 'Mozambique becomes independent on 25 June, Cape Verde on 5 July and São Tomé and Príncipe on 12 July. Angola prepares for November; Timor is torn between parties.' },
      { title: 'North', text: 'On 10 July the PS and the PPD ministers leave the Fourth Provisional Government. Violence against left-wing offices begins to spread in the North and Centre.' },
    ],
    memoFrom: 'Presidency of the Council',
    memoRole: 'Confidential',
    memoSubject: 'The mandate of the ballot box, the retornados and tension in the North',
    memoParagraphs: [
      'The people voted mainly for the moderate left and the centre-right. Respecting the result recognises the PS mandate and gives the Constituent Assembly authority to write the Constitution; the executive remains provisional until a constitutional Government is formed after the 1976 elections. Sharing power with the MFA and the radical left may save the revolution, but drives away voters and widens the fracture.',
      'The independence of the provinces throws hundreds of thousands of retornados into Portugal. Welcoming them with a national plan costs money and creates friction; leaving them to their fate poisons the North and the whole country.',
    ],
    agenda: ['The result at the ballot box', 'Decolonisation and the retornados', 'The Government and violence in the North'],
  },
  33: {
    masthead: 'A Hora Nova',
    edition: 'Portugal · September 1975 · 3$00',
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
    edition: 'Portugal · July 1976 · 3$50',
    lead: 'CONSTITUTION APPROVED; CONSTITUTIONAL GOVERNMENT IN JULY',
    sub: 'The Constituent Assembly approves on 2 April the text that enters into force on 25 April 1976. The 25 April legislative elections open the way to Mário Soares’s First Constitutional Government in July 1976.',
    items: [
      { title: 'Constitution', text: 'On 2 April 1976, the Constituent Assembly approves the Constitution: pluralist democracy, universal suffrage, fundamental rights — and nationalisations, agrarian reform and workers’ rights as the conquests of April.' },
      { title: 'Elections', text: 'On 25 April 1976, the country votes in the first free legislative elections in 50 years; the PS wins without an absolute majority and the executive remains provisional until 23 July. On 27 June, Ramalho Eanes is elected President. On 23 July 1976, Mário Soares forms the First Constitutional Government.' },
      { title: 'World', text: 'Angola becomes independent on 11 November 1975; East Timor proclaims independence on 28 November and is invaded by Indonesia on 7 December. The retornados keep arriving.' },
    ],
    memoFrom: 'Presidency of the Republic',
    memoRole: 'Confidential',
    memoSubject: 'The Constitution, the elections and the consolidation of the Republic',
    memoParagraphs: [
      'The Constitution was written as a fragile compromise between the parties, the MFA and social movements. Applying it with free elections and transfer of power consolidates democracy; changing it to halt the conquests of April restores the conservative order; subordinating it to revolutionary power or military tutelage opens a people’s republic or a new authoritarianism.',
      'On 25 April 1976, the country closes the cycle opened in 1961 with genuine elections; on 23 July 1976, Mário Soares forms the First Constitutional Government. How the new executive applies the Constitution decides the regime that emerges from the PREC.',
    ],
    agenda: ['The 1976 Constitution', 'The elections of 25 April', 'The First Constitutional Government'],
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
      'The ship has vanished into the Atlantic. Half the world’s press lives on the story: a course for Africa, a landing in Angola, a revolt against the Government. The Americans have sent aircraft to search. The telephone rings again: General Botelho Moniz, Minister of Defence, asking for instructions — and President Américo Tomás, a rear admiral, asking what to tell the newspapers.',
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
  t0_cassanje: {
    title: 'The Baixa do Cassange revolt',
    eyebrow: 'Ministry for Overseas Territories · Confidential report',
    dateLabel: 'January 1961',
    blocks: [
      'CONFIDENTIAL REPORT — Province of Angola, district of Malanje. In Baixa do Cassange, the growers refuse to sow. They have burned the cotton seeds and attacked overseers of the Companhia Geral dos Algodões de Angola (Cotonang), the General Cotton Company of Angola. Behind the refusal runs a cult, a religious movement, they say, centred on Maria, who orders them not to work for the whites. The company demands a heavy hand. The local administration asks for instructions.',
      'Cotton is what sustains the region: compulsory crops, low prices, work ledgers. It is not the first time the Baixa has groaned. It is the first time it has groaned like this, with seeds on the ground and guards disarmed.',
      'Mr President, there are two ways to put an end to a revolt. One is to silence it. The other is to listen to it before it grows. And listening to it is not kindness: it is accounting. Cotonang does not run Angola — but in Malanje it runs a great deal.',
    ],
    choices: {
      esmagar: {
        label: 'Order first: crush the revolt and punish the ringleaders.',
        outcome:
          'The revolt is crushed within days. Military reports speak of a few hundred dead; missionaries and opponents speak of thousands. Cotonang breathes again; the ledgers begin to fill once more. In Baixa do Cassange a new silence settles, and among the survivors the certainty that the State knows only one way to answer.',
      },
      inspeccao: {
        label: 'Suspend compulsory crops and send an inspection.',
        outcome:
          'The inspection leaves for Malanje and Cotonang protests to the Ministry. The growers return to their land and sow what they choose. In Lisbon the uncomfortable idea is recorded that order cannot be bought with force alone. The settlers of the North take note: the Government hesitates.',
      },
      cotonang: {
        label: 'It is a labour question, not a political one. Let Cotonang and the local administration settle it.',
        outcome:
          'The company and the administrator come to an understanding as always: by force. The revolt fades without reaching the Lisbon newspapers. In Luanda and in the Baixa, nobody forgets it. And only a few weeks later, in the North, word begins to spread that someone is preparing something else.',
      },
    },
    interlude: {
      days: 'A few days later',
      line: 'Mr President, the reports from Baixa do Cassange arrived this morning. Cotonang has already sent people to Lisbon.',
    },
  },
  t0_marco: {
    title: 'Northern Angola',
    eyebrow: 'Council of Ministers · Palace of the Presidency',
    dateLabel: '20 March 1961',
    blocks: [
      'On 15 March, the UPA — União das Populações de Angola, Holden Roberto’s movement — launched coordinated attacks on farms, settlements and posts in northern Angola, from local networks and bases in the Congo. The UPA claims the attacks as the start of armed struggle. The first reports are a catalogue of horror: settler families killed, African workers killed, houses burned, people fleeing into the bush and into the Congo.',
      'In Angola there are few soldiers and fewer roads. The Air Force speaks of flying without means. In Luanda, the settlers arm themselves as best they can and demand protection. At the United Nations, Liberia has already asked for Angola to be discussed. The American ambassador, Elbrick, presses the Government for “immediate reforms”.',
      'Mr President, with the means available there nothing can be pacified. Either we send men, and many of them, and quickly, or we lose the North. And if the North is lost, I will not answer for Luanda.',
      'Send men, yes. But sending men without a new word about the Overseas Territories is pouring petrol on the fire. The world will not forgive us twice. We need reforms, and we need to say them aloud, before the UN says them for us.',
    ],
    choices: {
      forca: {
        label: '“To Angola, quickly and in force.”',
        outcome:
          'The order goes out in the following days, and on the night of 13 April Salazar announces to the country on radio and television: “The explanation is Angola, and moving quickly and in force is the objective that will put the Nation’s capacity for decision to the test.” In the days that follow, ships and aircraft begin pouring the first contingents into Luanda. The country realises there is a war; so do those who leave.',
      },
      limitado: {
        label: 'Limited reinforcement and an inquiry commission with reforms.',
        outcome:
          'Restrained reinforcements are announced, along with a study commission on the Overseas Territories. Half a measure for a whole war: in Lisbon nobody breaks with anybody, and in Angola people go on waiting. The regime’s hardliners seethe quietly; Botelho Moniz applauds in public and conspires in private.',
      },
      esperar: {
        label: 'Condemn foreign subversion and let the local administration respond.',
        outcome:
          'The official communiqué speaks of terrorists from abroad and of an administration that knows how to do its duty. In Luanda, the settlers feel abandoned. In New York, the Angola question enters the Security Council’s agenda. And in the North, the UPA moves freely through settlements where the Portuguese flag no longer flies.',
      },
    },
    interlude: {
      days: 'Three days later',
      line: 'Mr President, northern Angola is on fire. The General Staff asks for a word from you before the Council.',
    },
  },
  t0_abrilada: {
    title: 'The Abrilada',
    eyebrow: 'Office of the President of the Council · Night of 13 April',
    dateLabel: '13 April 1961',
    blocks: [
      'The telephone rings again. On the other end is an Air Force officer who remained loyal: General Botelho Moniz met with the American ambassador, generals and Air Force officers met away from the Government’s eyes, and there was talk of “immediate reforms” and of dismissing Salazar. In the early afternoon of 13 April, the conspirators gathered to carry out the replacement. They had not reckoned on the speed of São Bento.',
      'The President of the Republic is at the Palace, waiting for a decision. The National Guard and the PIDE occupy the sensitive points of Lisbon. Botelho Moniz, Almeida Fernandes — the Minister of the Army — and Vasco Lopes Alves have resigned. On the other side, nobody fired a shot.',
      'Mr President, Your Excellency knows I am not a barracks man. But if there are to be reforms in the Overseas Territories, now is the moment: those who opposed you are on their way out. If Your Excellency calls me, I will come.',
    ],
    choices: {
      assume: {
        label: 'Accept the resignations: the President of the Council takes over Defence and calls Adriano Moreira to the Overseas Territories.',
        outcome:
          'The decrees are issued still on the 13th: Botelho Moniz, Almeida Fernandes and Vasco Lopes Alves are relieved of their posts at their own request. Salazar is Minister of Defence; Mário Silva, Minister of the Army; Adriano Moreira, Overseas Minister. On 4 May, Franco Nogueira takes over Foreign Affairs. The conspiratorial wing of the barracks has been decapitated — and it kept the blow in memory.',
      },
      perdoa: {
        label: 'Forgive and keep Botelho Moniz: a Government of national opening.',
        outcome:
          'Botelho Moniz stays at Defence and emerges strengthened; the country and America breathe easier. Adriano Moreira enters the Overseas Ministry and Franco Nogueira the Necessidades. But the regime’s hardliners — and the generals who feel betrayed by a chief who forgives — do not forgive the clemency. The coup failed; the division stays within the house.',
      },
      purga: {
        label: 'Exemplary punishment: dismiss and remove from the Armed Forces all those implicated.',
        outcome:
          'There is no clemency: those implicated are dismissed, some transferred to the reserve, others kept under watch. Salazar takes over Defence, Mário Silva the Army, Adriano Moreira the Overseas Ministry. The officer corps closes ranks. It obeys — and keeps score. Every officer who sees a comrade-in-arms humiliated without proven guilt is one more man who, one day, may listen to those who speak of changing this. That night, Salazar explains to the country that he took over Defence because the explanation is Angola.',
      },
    },
    interlude: {
      days: 'The following afternoon',
      line: 'Mr President, there was movement at São Bento this afternoon. The generals have met; the country still knows nothing.',
    },
  },
  t1_gente: {
    title: 'People from afar',
    eyebrow: 'Office of the President of the Council · Audiences',
    dateLabel: 'May 1961',
    blocks: [
      'May 1961. This week the office opened its doors to people who did not come to discuss protocol: they brought letters, complaints and thanks. Some travelled hundreds of kilometres; others wrote from the other side of the Atlantic.',
      'Mr President, I have come from Uíge to thank you on behalf of three missions. The roofs are new and the children now have quinine. I will not promise you that they pray for you — but this week nobody went through fear alone.',
      'Father Manuel Torres was never received: the mission at Quibaxe had been burned a few days earlier and he stayed in the North to bury three catechists. A letter from him arrived, written in pencil, which the Chief of Staff read aloud.',
      'Mr President, I am Manuel’s mother. I came from Coimbra just to say thank you. He took his exams, passed, and reported to the barracks as I promised. I know the officers grumbled; I grumble every day against the war too — but not today.',
      'Mr President, I am on leave and asked to see you. You do not know me: I am Captain Mendes, from the North. I have not come to ask for anything — my wounded have either died or recovered. I came only to tell you that the numbers that reach your desk have names, and that the names remain.',
      'Captain Mendes did not come: he sent a note from the North, on military letter paper, thanking you for the helicopters. “Today two wounded men reached Luanda in two hours,” he wrote. “My men no longer look at the sky as if it were a lie.”',
    ],
    choices: {
      um_a_um: {
        label: 'Hear each of them, one by one, and promise only what can be delivered.',
        outcome:
          'Salazar hears each case one by one, without press and without photographs. Each case ends with a written promise or with a silence that lasts to the door. In Lisbon people remark that the President of the Council has wasted an entire afternoon listening to people who do not vote.',
      },
      todos_juntos: {
        label: 'Receive them all together, at the office door, for the press photograph.',
        outcome:
          'The photograph of the group audience appears in every government newspaper. The country is moved. Those who were in the room leave with the strange feeling of having served as scenery.',
      },
      chefe_gabinete: {
        label: 'Send them to the Chief of Staff: the President of the Council does not receive complaints.',
        outcome:
          'Dr Vasconcelos handles the requests in the adjoining office and takes note of everything. A question about letters from soldiers reaches an usher. The usher does not know how to answer. The story reaches Lisbon before the end of the week.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the letters and audience requests have arrived. Answers remain to be given.',
    },
  },
  t1_chegada: {
    title: 'The first troops',
    eyebrow: 'Military Command of Angola · Report to the President of the Council',
    dateLabel: 'May 1961',
    blocks: [
      'REPORT — LUANDA, MAY 1961. The first contingents have arrived; the North remains in the dark. Roads cut, farms abandoned, settlements without authority. The UPA moves through the forests and crosses back over the border whenever it suits it. The settlers ask for weapons and protection. Guides are lacking, maps are lacking, transport aviation is lacking.',
      'The commander asks for a clear line: what to do with the men who arrive. The time of the columns is the time of rains and tracks; every day of indecision costs lives, harvests and authority.',
      'Mr President, the soldiers going to the North do not know that land. Those who know it are the Angolans. Without them we walk blind, and the land is left to be conquered twice.',
    ],
    choices: {
      reocupar: {
        label: 'Reoccupy the settlements of the North and reopen the farms: the flag back where it was.',
        outcome:
          'The columns set out north. Settlement by settlement, the flag is raised again; the farms reopen in fear and in haste. The UPA retreats into the forests and across the border, where it regroups. The North is Portuguese by day, and nobody is by night.',
      },
      defender: {
        label: 'Defend the settlers and the urban centres; do not disperse forces.',
        outcome:
          'The towns are secured and the settlers calm down. But the interior is left to itself: the UPA installs itself in the abandoned settlements, collects taxes, judges and recruits. When at last someone looks at the map, another country will be growing there.',
      },
      locais: {
        label: 'Columns with local guides and recruitment of Angolan soldiers.',
        outcome:
          'Guides are paid, carriers and Angolan soldiers are recruited who know every track and every language. Half the guides are former plantation workers; they know the names of the sobas and the hours when the rivers can be crossed. The columns move faster and make fewer mistakes. In the farms and sanzalas, however, more than one settler turns up his nose: “now they have weapons”. And some say the enemy is being armed to serve us.',
      },
    },
    interlude: {
      days: 'Three weeks later',
      line: 'Mr President, the first contingents have disembarked in Luanda. The commander asks for instructions by telegram.',
    },
  },
  t1_onu: {
    title: 'New York condemns',
    eyebrow: 'Ministry of Foreign Affairs · Necessidades Palace',
    dateLabel: '9 June 1961',
    blocks: [
      'The Security Council has just adopted Resolution 163: Angola is a non-self-governing territory and the UN Subcommittee is tasked with studying the situation. Portugal refuses to provide information and contests the competence of the General Assembly. Franco Nogueira, the new Minister of Foreign Affairs, asks for instructions before the next debate.',
      'Mr President, the legal thesis is clear: Angola is an overseas province, Portugal is one and indivisible, and the UN has no jurisdiction over what happens inside Portugal. We can defend it tooth and nail, and lose it every year. Or we can gain time, and a few friends, with a concession of form. The decision rests with Your Excellency.',
    ],
    choices: {
      rejeitar: {
        label: 'Overseas provinces: Portugal does not account to anyone. Reject the resolution and contest the UN’s competence.',
        outcome:
          'The Portuguese delegation refuses the UN’s competence and refuses to provide information. The unitary thesis is set down as State doctrine. The country applauds the firmness; in New York, the agenda against Portugal fills with new items. Resolution 163 is the first of many.',
      },
      dialogo: {
        label: 'Accept talks and invite the UN to visit Angola.',
        outcome:
          'Portugal replies that it has nothing to hide and opens the door to a visit. In New York the surprise is great; in Lisbon, the government newspapers speak of concession — and some speak of treason. The hardliners accuse the Government of taking the hand of those who want to dismember the Empire. But for the first time in months, someone in London and Washington says that Portugal may not be impossible to hear.',
      },
      aliados: {
        label: 'Diplomatic war: mobilise London and Washington to block the debate.',
        outcome:
          'Telegrams to London, Washington and Paris; arguments of NATO, the Atlantic, anti-communism. The allies listen, thank us and promise “understanding”. In the vote, France and the United Kingdom abstain and Washington votes in favour with a speech about dialogue. The UN continues to condemn Portugal by an overwhelming majority, but the diplomatic machine has learned the art of losing more slowly.',
      },
    },
    interlude: {
      days: 'A week later',
      line: 'Mr President, New York has voted. Resolution 163 is on your desk.',
    },
  },
  t2_goa: {
    title: 'Thirty-six hours',
    eyebrow: 'State of India · Urgent communiqué',
    dateLabel: '18 December 1961',
    blocks: [
      'On the night of 17 to 18 December, the Indian Army crossed the border into Goa, Daman and Diu. Between thirty and forty-five thousand men, aircraft and ships against a few thousand scattered soldiers. Dabolim airport was bombed in the first hour; communications with Lisbon went down.',
      'Goa is the symbol of an empire the regime claims runs from the Minho to Timor. Four days earlier, Lisbon sent the Governor-General, General Vassalo e Silva, an express order: resist to the end and admit neither truce nor negotiation — “there can only be victorious or dead soldiers and sailors”. In Lisbon, the newspapers prepare editions that speak of heroic resistance.',
      'Mr President, we have neither ships nor aircraft that can reach Goa to rescue anyone. The Indian Union has tens of thousands of men and we have a few thousand. To resist is an order that can only end in one way; not to resist is a surrender this country will not forgive. In New York, at least, we can still force the Security Council to hear us.',
    ],
    choices: {
      resistir: {
        label: 'Resist to the end. There is no Portuguese surrender.',
        outcome:
          'The order was to resist to the end. Goa holds out for thirty-six hours; on 19 December, Vassalo e Silva disobeys and signs the unconditional surrender at 20:30, claiming to avoid a pointless massacre. Between three thousand and four thousand five hundred soldiers are taken prisoner. In Lisbon, the Government speaks of treason; the governor will be tried and expelled from the Army. In the homes of the prisoner soldiers, people pray and wait.',
      },
      poupar: {
        label: 'Authorise the governor to spare lives if resistance is futile.',
        outcome:
          'Vassalo e Silva surrenders on 19 December, with Goa already lost, and spares his men a senseless sacrifice. The hardliners speak of humiliation and treason; in the homes of the soldiers who return, people breathe again. The State of India is lost — and, for once, Lisbon spared lives and called it surrender.',
      },
      apelo: {
        label: 'A dramatic appeal to the allies and the Security Council.',
        outcome:
          'Portugal requests an urgent meeting of the Security Council. The body meets and listens; the Soviet veto blocks everything and the French and British merely express regret. Goa falls in thirty-six hours. In the corridors of the UN the idea remains that Portugal truly believes the allies will die for Goa. The allies, for their part, send condolences.',
      },
    },
    interlude: {
      days: 'Two days later',
      line: 'Mr President, communications with Goa were cut in the early afternoon. There are reports of Indian ships and aircraft.',
    },
  },
  t2_rostos: {
    title: 'What was sown',
    eyebrow: 'Office of the President of the Council · November audiences',
    dateLabel: 'November 1961',
    blocks: [
      'November 1961. This week the office receives people who have come to bring news of what was decided in the previous months. There is no protocol and there are no photographers: there are letters, hands and faces.',
      'Mr President, I come from Uíge. The camps have roofs, there is soup every night and the children sleep without cold again. This week nobody called me to bury anyone.',
      'Father Manuel Torres did not come. He sent a two-line letter: “The rains carried off three children from a single family. I buried them myself. I pray for Mr President.”',
      'Mr President, the school in Malanje has opened. Forty-five children have a desk and a book; the mothers send word to ask whether there will be a second classroom next year. I came to Lisbon on purpose to tell you this.',
      'Dr Joaquim Mbala wrote a short letter: “The school remains closed. Forty-five children remain at the door. I have not forgotten them, nor have I forgotten you.”',
      'Mr President, I am Captain Mendes. I am on leave and asked to thank you: the guides opened the tracks for us and we arrived before the UPA. My men no longer say they are alone.',
    ],
    choices: {
      prometer_mais: {
        label: 'Promise more resources to the works that are yielding results.',
        outcome:
          'Salazar authorises a discreet reinforcement for the works that are still standing. The money comes out of the reserves without passing through the Council. Thank-you letters reach the office; requests for new resources remain unanswered.',
      },
      rumo: {
        label: 'Hold the course: what has been decided stays decided.',
        outcome:
          'With no new promises and no new spending, the office closes the week as it opened it. Those who left satisfied will ask again; those who left empty-handed will write again. The President of the Council owes favours to nobody.',
      },
      imprensa: {
        label: 'Call in the press to show the works that have been done.',
        outcome:
          'The photograph of the visitors appears in three newspapers. The country is moved; Minister Moreira’s opponents ask why the works only appear when there are photographers. Those who were present leave with the feeling of having served as scenery.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, those who came this week have already left. Letters, requests and bills remain to be settled.',
    },
  },
  t2_balanco: {
    title: 'The year’s balance',
    eyebrow: 'Council of Ministers · End of the year',
    dateLabel: '28 December 1961',
    blocks: [
      'The year ends quietly. In New York the Committee of Seven was created to deal with the territories under Portuguese administration. In Angola, the war has no end in sight. In Lisbon, families count the sons who left and those who did not return. Nobody takes stock aloud.',
      'Mr President, the country can bear a great deal, but it cannot bear what it does not understand. If we tell it the truth — that the war will be long and that reforms are the only way to win it — perhaps it will follow us. If we lie to it, sooner or later the lie will collect interest.',
    ],
    choices: {
      franqueza: {
        label: 'Speak frankly to the country: the year was bad and the war will be long.',
        outcome:
          'The end-of-year speech promises no easy victories. It speaks of sacrifice, of difficult years, of necessary reforms. The government newspapers swallow it dry; the opposition does not quite know what to say. In the towns, many breathe easier; on the stock exchanges, securities fall; in the barracks, there is talk of weakness. In the barracks, some officers ask whether a Government that admits difficulties is not admitting weakness.',
      },
      firmeza: {
        label: 'Firmness and optimism: the Nation is united and nothing will shake its resolve.',
        outcome:
          'The speech is a hymn: Portugal does its duty, the soldiers are heroes, the Overseas Territories are one and indivisible. The newspapers applaud in headlines; the street, in the first days. Those with a son in Angola waiting for a letter are not fooled: the war goes on, and the Government did not say for how long.',
      },
      censura: {
        label: 'Silence and censorship: let the country not know what it cost.',
        outcome:
          'The casualty lists shrink in the newspapers; news from Angola speaks of calm and progress. Censorship works day and night. In the homes where a son is missing, nobody needs newspapers to know. And in the universities, among the young men who will be called up tomorrow, a mute anger begins to take shape.',
      },
    },
    interlude: {
      days: 'On New Year’s Eve',
      line: 'Mr President, the year is ending. The country asks what we are going to tell it at the end of the year.',
    },
  },
  t3_estudantes: {
    title: 'The University City',
    eyebrow: 'Ministry of the Interior · Urgent note',
    dateLabel: '24 March 1962',
    blocks: [
      'Lisbon students want to mark Student Day on 24 March. The Ministry of Education has banned it. The Inter-Associations Meeting decided to defy the ban. This morning, Riot Police occupied the University City and charged into hundreds of young people.',
      'The rector of the University of Lisbon, Marcelo Caetano, protests against the invasion of the University. If the Government does not back down, he says, he will have no choice but to resign. In Coimbra, students vote for “academic mourning” — a class strike. Censorship prevents Portuguese newspapers from reporting the case; abroad, the foreign press is already speaking of a university crisis.',
      'Mr President, I have served the Estado Novo since its beginning and it is not now that I will fail it. But the University is not a barracks, and students are not enemies. If the ban stands and the police remain inside the University, I cannot continue at the head of the rectory.',
    ],
    choices: {
      reprimir: {
        label: 'Order first: the police hold the University City and Student Day is not celebrated.',
        aideLine: 'Mr President, the police still occupy the University City. Students are detained and the rector wants to speak to you.',
        outcome:
          'The ban stands and Riot Police occupy the University City. The Government goes as far as authorising the celebrations for 7 and 8 April, but reverses course on 5 April; that day Marcelo Caetano resigns as rector. Academic mourning lasts until June; in May, a hunger strike begun by eighty-one students in the canteen ends with hundreds arrested when the police surround the building. Portuguese newspapers print not a line; the foreign press reports. In the corridors of Arts and Law, the names of those detained pass from hand to hand.',
      },
      recuar: {
        label: 'Back down: authorise the celebrations and receive Caetano at the office.',
        aideLine: 'Mr President, the police have left the University City. Students welcome the decision and the rector wants to speak to you.',
        outcome:
          'The Government authorises the celebrations for 7 and 8 April and the police leave the University City. Caetano stays at the rectory and leaves it with more prestige than he entered: he thanks Salazar in private and promises nothing on freedom of association. The University is protected, not freer. Students sing and make speeches with no police at the gate. In the ranks of the regime’s hardline wing there is talk of weakness and of a rector who thinks himself head of the Government. The President of the Council has bought time — and perhaps an ally for the day the chair grows tight.',
      },
      negociar: {
        label: 'Ban the street, but negotiate an honourable exit with Caetano.',
        aideLine: 'Mr President, the University City has been evacuated without arrests. The mixed commission is studying the associations’ rules and the rector wants a meeting with you.',
        outcome:
          'The University City is evacuated without charges, and a mixed commission studies the rules of the associations. Caetano does not resign, but he does not win either. Students return to classes with the feeling that they have won half-victories. In Lisbon and Coimbra, the movement stays alive, waiting for another occasion.',
      },
    },
    interlude: {
      days: 'Two days later',
      line: 'Mr President, news from the University City has arrived and the rector wants to speak to you.',
    },
  },
  t3_o_que_o_norte_pede: {
    title: 'What the North asks for',
    eyebrow: 'Office of the President of the Council · March 1962',
    dateLabel: 'March 1962',
    blocks: [
      'March 1962. News arrives from the Overseas Territories of what the medical posts, the schools and the books have bought — or not bought.',
      'Mr President, the medical post in Uíge attended two hundred people in its first month. The sobas of the neighbouring sanzalas no longer go to the UPA for justice: they come knocking at the administrator’s door.',
      'The medical post did not open. In Uíge, the sick are still taken by cart to Malanje, when there is a cart. The administrator writes that the sanzala chiefs have stopped coming.',
      'Mr President, the lanterns stay lit until nine at night in Malanje. Thirty children study after dinner; the parents pay me in maize and chickens for what the State does not pay.',
      'Mr President, the mothers of Coimbra heard your speech. My Manuel read it aloud in the barracks and the officers pulled long faces — but the mothers heard it.',
      'The mothers of Coimbra read the newspapers and found no names of their sons there. D. Aida Ramalho wrote again, on school letter paper: “You spoke of the Nation. We are the Nation that has sons in Angola.”',
    ],
    choices: {
      discurso: {
        label: 'Cite these works in the Easter speech, without promising anything more.',
        outcome:
          'The Easter speech lists schools, medical posts and roads with exact numbers. It is dry, almost bookkeeping, and for that very reason nobody can accuse it of demagogy. In Malanje, Dr Mbala has the clipping pinned to the school wall.',
      },
      dobro: {
        label: 'Promise double for next year.',
        outcome:
          'The office announces that the works will double in 1963. Father Torres thanks you; the Minister of Finance asks to speak to you before the next budget. Today’s promises are tomorrow’s bills.',
      },
      feito: {
        label: 'Say that the Government has already done what it could.',
        outcome:
          'The sentence comes out short and final: “The Government did what was within its reach.” In Lisbon, the government newspapers applaud the firmness. In the North, those who expected more shrug their shoulders and go home.',
      },
    },
    interlude: {
      days: 'A few days later',
      line: 'Mr President, the news from the North and from Coimbra is on your desk. What was promised in the speech has already come back in letters.',
    },
  },
  t3_reformas: {
    title: 'The Code and the settlers',
    eyebrow: 'Ministry for Overseas Territories · Draft decree',
    dateLabel: '27 April 1962',
    blocks: [
      'Adriano Moreira has a Rural Labour Code ready for the African provinces: written contract, minimum wage, working hours and labour inspection. The ban on compulsory crops — Cotonang’s cotton — had already been decided in 1961; the Code is the missing complement. It is what remains of the promise of progressive and irreversible autonomy for the territories.',
      'The reaction was not slow in coming. Settler associations in Angola and Mozambique speak of “treason against Portugal’s interests”. Cotonang and the coffee and sisal companies pull strings in Lisbon. In the government press, Moreira is called “the minister of the natives”. The regime’s hardline wing awaits a word from the President of the Council.',
      'Mr President, the man who works the compulsory crops is not an enemy: he is a man who was promised work and received only a ledger. If we give him a contract and a wage, we give him a reason to stay on Portugal’s side. If we leave him as he is, the UPA need not recruit anyone.',
      'Mr President, the minister calls it justice. In Malanje and Huambo they call it ruin. Those who cleared that land have no written contract and no minimum wage: they have a debt to the bank and a family in Lisbon. Touch the cotton and the coffee, and the North will be left without settlers. Without settlers, there is nobody to pay for the war.',
    ],
    choices: {
      apoiar: {
        label: 'Support Moreira: publish the Rural Labour Code and extend protection of the land.',
        outcome:
          'The Rural Labour Code (Decree No. 44 309) is published on 27 April and comes into force on 1 October. The International Labour Organization, which had been conducting an inquiry since 1961 on a complaint from Ghana, now follows the application of the Code — and does not hide its doubts. In the sanzalas word spreads that paper is now worth more than the overseer’s word. Among the settler associations there is talk of conspiracy; in Lisbon, some ministers no longer greet Moreira.',
      },
      controlada: {
        label: 'Publish the Code, but hold back autonomy: the Overseas Territories are one and indivisible.',
        outcome:
          'The Code comes out, but with a warning attached: no autonomy, no federalism, no concessions to the UN. Moreira thanks you in public and swallows it in private. The settlers calm down; foreign diplomats note that Lisbon keeps changing its language without changing its doctrine.',
      },
      travar: {
        label: 'Call Moreira to reason: war first, reforms afterwards.',
        outcome:
          'The Code stays in the drawer. Compulsory crops were ended by decree in 1961, but work on the plantations remains the same. Moreira leaves the office without a word. Cotonang and the settlers rejoice in silence; in Luanda’s commercial associations there is talk of victory. In New York, the Liberian representative reads aloud the infant mortality figures for Angola; nobody in Lisbon answers him.',
      },
    },
    interlude: {
      days: 'A few days later',
      line: 'Mr President, the Rural Labour Code is on your desk. The settler associations are asking for an audience.',
    },
  },
  t4_guerra: {
    title: 'The guerrillas learn',
    eyebrow: 'Army General Staff · Situation report',
    dateLabel: 'July 1962',
    blocks: [
      'SITUATION IN ANGOLA — LUANDA, JULY 1962. On 27 March the FNLA was born, from the merger of Holden Roberto’s UPA with other groups; on 5 April the GRAE, a government in exile, was announced. It keeps bases in the Congo and reappears where there are no troops. Agostinho Neto’s MPLA, divided and rebuilding, tries to establish itself in the Dembos and in Cabinda and keeps networks in Luanda. Portuguese columns reoccupy settlements by day; at night, the bush belongs to those who know it. The disposition needs more men, or more wings, or better eyes.',
      'The commander in Angola asks for a fundamental decision on force: more soldiers from the metropole, more enlisted Angolans, or more aviation and mobility. Each option costs money, lives or tranquillity in Lisbon.',
    ],
    choices: {
      angolanos: {
        label: 'More Angolan soldiers and local guides: they know the land.',
        outcome:
          'More Angolans enlist in the hunter companies and the militias. They know the language, the paths, the rainy seasons. The Army is more present and cheaper than sending contingents from the metropole. But more and more settlers look at black soldiers with suspicion, and more and more traditional chiefs receive weapons that may one day be turned.',
      },
      metropole: {
        label: 'More contingents from the metropole: the Nation does its duty.',
        outcome:
          'The ships fill again with twenty-year-old boys. Families say farewell on the Alcântara quay; call-up lists reach villages where nobody had ever seen a map of Angola. In Lisbon, mothers speak louder. The Army gains men; the regime spends a little of the country’s patience.',
      },
      aviacao: {
        label: 'Strengthen aviation and mobility instead of more men.',
        outcome:
          'Helicopters and transport aircraft arrive; airstrips open in the interior. Columns no longer walk for weeks on foot. The Government gains mobility without calling up more people. Pilots and paratroopers become the spearhead of the war — and the Air Force officers, the most weary of all.',
      },
    },
    interlude: {
      days: 'A week later',
      line: 'Mr President, the reports from Angola have arrived. The commander wants more men — or more wings.',
    },
  },
  t4_recepcao: {
    title: 'A toast at Palácio Foz',
    eyebrow: 'Palácio Foz · National Union reception',
    dateLabel: 'July 1962',
    blocks: [
      'The National Union holds a reception at Palácio Foz. Salazar rarely attends parties; tonight, advised by his chief of staff, he puts in an appearance. Glasses of port, generals in full dress, deputies and the government press at the door. Inside, three foreign journalists have managed to get an invitation.',
      'Mr President, Minister Moreira has brought two teachers from Luanda. If you speak to them tonight, tomorrow it will be known in New York; if you do not speak, it will be known in Lisbon.',
      'Mr President, one word from you is enough. Say that the Overseas Territories are not a farm and that reform continues — or say that everything is as it was, and I shall know what to do tomorrow.',
    ],
    choices: {
      reformas: {
        label: 'Speak to the guests: defend the reforms and promise that they will continue.',
        outcome:
          'The speech is brief and cold, as always. But the foreign journalists quote it word for word and the teachers from Luanda leave the room with a firmer step. At the generals’ tables, someone remarks that the President of the Council promises reforms to those who never asked for them. The hardline wing takes note once again.',
      },
      unidade: {
        label: 'Toast the unity of the Estado Novo and promise nothing new.',
        outcome:
          'The toast is applauded standing. The generals and deputies leave reassured: everything continues as before. The foreign journalists write that Lisbon preferred to say nothing; the teachers from Luanda leave in silence, not knowing what awaits them tomorrow.',
      },
      sair: {
        label: 'Leave early, without a speech: the office is waiting.',
        outcome:
          'Salazar greets half the room and withdraws before the toast. The reception goes on without him; the government press speaks of “work that cannot wait”. Outside, the foreign newspapers record only an absence and ask what it means.',
      },
    },
    interlude: {
      days: 'The following morning',
      line: 'Mr President, Palácio Foz was left in the dark. Two thank-you cards have already arrived, and one demand for explanations.',
    },
  },
  t4_leste: {
    title: 'News from the East',
    eyebrow: 'Military correspondence · Eastern Angola',
    dateLabel: 'August 1962',
    blocks: [
      'August 1962. On the office desk lies a typewritten letter, on military letter paper, stamped with the Eastern Angola postmark. The chief of staff read it before handing it over.',
      'EASTERN HEADQUARTERS, AUGUST 1962 — Mr President of the Council. I write to you from the East, where I have been posted with my company. Here there are no roads, only tracks; no farms, only bush. The FNLA and the MPLA are already appearing in settlements where only yesterday there was nothing but the Portuguese flag. My men are good; they lack trucks, guides and bread. If you ask me why I write to Your Excellency and not to my commander, I answer: because my commander writes numbers, and I write names. Captain Álvaro Mendes.',
      'Mr President, Captain Mendes asks nothing for himself: he asks for trucks, guides and bread for his men. If we answer him, tomorrow we shall know whether the East is lost. If we do not answer, we shall know either way.',
    ],
    choices: {
      reforcar: {
        label: 'Answer him and send a route opened to the East.',
        outcome:
          'Four trucks, two bulldozers and a detachment of guides leave Luanda. Captain Mendes replies by telegram, three words: “Arrived. Thank you. Mendes.” The reserves fall by 40 thousand contos; the disposition in the East breathes.',
      },
      arquivar: {
        label: 'File the letter in the confidential archive.',
        outcome:
          'The letter is filed in a folder stamped “Personal and confidential”. Nobody in Lisbon speaks of the East again this week. At the end of the month, Captain Mendes writes again — and this time he does not write to Your Excellency.',
      },
      chamar: {
        label: 'Summon him to Lisbon to testify before the Council.',
        outcome:
          'Captain Mendes travels from Luanda to Lisbon, uniform washed, and speaks for an hour to the Council of Ministers. Nobody interrupts him. Two generals leave the room in silence; the country reads the next day that “an officer from the East met the President of the Council”.',
      },
    },
    interlude: {
      days: 'Two weeks later',
      line: 'Mr President, Captain Mendes’s letter has been answered. The East has given a sign of life — or waits, according to your order.',
    },
  },
  t4_estudos: {
    title: 'General Studies',
    eyebrow: 'Ministry for Overseas Territories · Decree-Law',
    dateLabel: '21 August 1962',
    blocks: [
      'On the Council table, ready to sign, lies Decree-Law No. 44 530, creating the General University Studies in Angola and Mozambique, integrated into the Portuguese University. Classes will not begin until 1963, but it is the first time the Government has established higher education in the provinces. Beside the decree, Moreira lays another paper: a plan for primary schools, teacher training and literacy — made of numbers that frighten the Ministry of Finance.',
      'Mr President, a university in Luanda to train doctors, engineers and teachers is cheap. What is expensive is governing, for thirty years, people who cannot read. Illiteracy is the best recruiter our enemies have.',
    ],
    choices: {
      alfabetizar: {
        label: 'Create the General Studies and launch a literacy and primary-school plan.',
        outcome:
          'The decree signed, the General Studies are born in Luanda and Lourenço Marques, and with them a plan for primary schools and teacher training. Catholic missions and local administrations receive orders to open classrooms wherever there are pupils. The results will not be seen in months but in years — if the country holds out until then. In the budget, the education line for the Overseas Territories triples.',
      },
      elites: {
        label: 'Create the General Studies, and nothing more for now: the elites first.',
        outcome:
          'The decree signed, the General Studies are born with few courses and few students. It is a signal to the world and to the elites of the provinces. Primary school remains, for the overwhelming majority, a privilege of the few. In 1962, almost nobody in Angola or Mozambique can read a letter from the Government that governs them.',
      },
      adiar: {
        label: 'Postpone: the escudos go to the war.',
        outcome:
          'The General Studies decree remains unsigned; the literacy plan dies in the drawer. The millions left over fatten the Defence line. Portugal’s adversaries at the UN cite the illiteracy figures for Angola — 97 per cent — as proof that the thesis of “overseas provinces” is a sham.',
      },
    },
    interlude: {
      days: 'A few days later',
      line: 'Mr President, the General Studies decree is ready. Minister Moreira asks to speak to you before the Council.',
    },
  },
  t5_conselho: {
    title: 'The Overseas Council',
    eyebrow: 'Overseas Council · October plenary',
    dateLabel: 'October 1962',
    blocks: [
      'The Overseas Council meets to review the Organic Law of the Overseas Territories. In February, a Memorial attributed to Marcelo Caetano proposed a federal solution for the Overseas Territories; Salazar ordered it withdrawn, but its theses remain present in the plenary, alongside the unitarists and those who, with Moreira, speak of progressive autonomy. An old study recalls that it was once thought to give Cape Verde a statute similar to that of the adjacent islands — the Azores and Madeira.',
      'Mr President, unity is not defended with the word “indivisible” written in the Constitution. It is defended with institutions where the peoples of the Overseas Territories can decide their own interests. The Azores and Madeira have their own organs of government. Why should we not study the same for Cape Verde, for Guinea, for Angola, for Mozambique?',
      'Mr President, with all due respect to the Overseas Minister, every statute of autonomy we grant is a page the UN will read aloud tomorrow, demanding independence the day after. The unitary thesis is our legal trench. Whoever leaves it surrenders the field.',
    ],
    choices: {
      unitarismo: {
        label: 'Maintain unity: the Overseas Territories are Portugal, one and indivisible.',
        outcome:
          'The Council’s opinion ends without opening the door to autonomies. The revision of the Organic Law, the following year, will deny political autonomy to the provinces. The legal trench holds for another decade; those who asked for reforms within the regime are left without arguments.',
      },
      autonomia: {
        label: 'Accept the opinion: progressive autonomy, with a special statute for Cape Verde.',
        outcome:
          'The Council approves the principle of progressive autonomy and orders a study of a statute for Cape Verde similar to that of the adjacent islands. It is a timid document, full of conditions, but it says what has never been said: that the Overseas Territories can have their own governments. The hardline wing speaks of treason. In New York, diplomats who had been asking for audiences begin to be received.',
      },
      federalismo: {
        label: 'Go further: study a federal solution for the Overseas Territories.',
        outcome:
          'Jurists are sent to study a Portuguese federation, with chambers and representation of the provinces in the organs of sovereignty. The opinion is vague, the resistance enormous, and the hardline wing speaks of “Caetano-style federalism” as if it were a disease. But the idea is written down. One day, someone will reopen this dossier.',
      },
    },
    interlude: {
      days: 'Three days later',
      line: 'Mr President, the Overseas Council has just voted. The opinion is on its way to your office.',
    },
  },
  t5_moreira: {
    title: 'The troublesome minister',
    eyebrow: 'Palace of the Presidency · Office of the President of the Council',
    dateLabel: '4 December 1962',
    blocks: [
      'Adriano Moreira is hanging by a thread. The settlers and the companies demand his head; half the Government cannot stand him. Moreira offered his resignation after a conversation in which Salazar confessed that it was impossible to continue the decentralising line. The President of the Republic and the most senior ministers await a decision from the President of the Council.',
      'Mr President, I do not cling to the post. If you send me away, I shall go and thank you. I only ask you to think about what remains: some reforms half done, some schools opened, a few officials convinced that the State can still be reformed. If I leave and everything stops, nobody will ever believe again in reforms made by this regime.',
    ],
    choices: {
      demitir: {
        label: 'Dismiss Moreira.',
        outcome:
          'On 4 December, in a wider reshuffle — which also removes Salazar from Defence and changes the portfolios of the Army, Education, Economy and Health — Adriano Moreira leaves the Ministry for Overseas Territories. The hardline wing breathes; the settlers rejoice in Luanda and Lourenço Marques. The reforms are left without a patron and without haste. The path is the same as always again: war first, everything else after.',
      },
      manter: {
        label: 'Keep Moreira and publicly defend the reforms.',
        outcome:
          'Moreira stays. The regime’s hardline wing, the settlers and a good part of the ministers move into internal opposition. The President of the Republic makes his displeasure known. The President of the Council has gained a loyal minister and a policy — and paid for them with political capital he will need on other fronts.',
      },
      limitar: {
        label: 'Keep him, but subject him to the Overseas Council: reforms with a brake.',
        outcome:
          'Moreira stays at the Overseas Ministry, but every reform now depends on the plenary of the Overseas Council, where the unitarists hold a majority. The reforms continue to exist on paper and move at a procession’s pace. The settlers calm down, the reformers grow suspicious, and the Government gains a few months of quiet.',
      },
    },
    interlude: {
      days: 'A few days later',
      line: 'Mr President, Minister Moreira is waiting outside. Half the Government is demanding his head.',
    },
  },
  t5_natal: {
    title: 'Christmas 1962',
    eyebrow: 'Palace of São Bento · Christmas Eve 1962',
    dateLabel: 'December 1962',
    blocks: [
      'December 1962. Lisbon decks itself out for Christmas. In the office, the chief of staff sets on the desk a small parcel and three letters that have arrived from the North and from Coimbra.',
      'Mr President, my Manuel is on leave and came home for Christmas. He brought a photograph from the barracks and a letter for you. I will not tell you that the war is over; I will tell you that, this year, his chair is at the table.',
      'Mr President, my Manuel is not coming home for Christmas. He stayed in Angola, on duty. I sent him a parcel with sweets and socks; I do not know if it will arrive. I know that his chair is still empty at the table.',
      'Mr President, the infirmary in Uíge today has nine girls caring for the sick and twelve beds occupied. This year, for the first time, I celebrated midnight Mass without burying anyone on the eve.',
      'The infirmary in Uíge did not open. Father Torres did not write this Christmas; he sent only a picture of the Infant Jesus with a two-word note: “We pray for Your Excellency”.',
    ],
    choices: {
      quartel: {
        label: 'Spend Christmas Eve dinner with the soldiers’ families at Headquarters.',
        outcome:
          'Salazar appears unannounced at the Headquarters mess, where the families of soldiers on leave are gathered. He makes no speech: he shakes hands, asks names, promises to remember. The photographs go round the country on the 26th. The soldiers talk about it for months.',
      },
      gabinete: {
        label: 'Stay in the office, working through papers.',
        outcome:
          'The light in the São Bento office stays on late on Christmas night. The newspapers write that the President of the Council works while the country sits down to supper. In Coimbra, a mother reads the news and tells the others: “I work too, and nobody praises me.”',
      },
      mesa: {
        label: 'Invite D. Aida and Father Torres to the presidential table.',
        outcome:
          'The President of the Council’s table this year has two guests who are not in the yearbooks: a mother from Coimbra and a missionary from the North. The country comments; the hardline wing finds it strange. D. Aida takes home a memory she will never tell anyone about.',
      },
    },
    interlude: {
      days: 'On Christmas morning',
      line: 'Mr President, it is Christmas Day. There are people at the office door who have come a long way to see you — and the country is watching.',
    },
  },
  t6_tite: {
    title: 'The attack on Tite',
    eyebrow: 'Tite barracks · Southern Guinea',
    dateLabel: '23 January 1963',
    blocks: [
      '23 January 1963. Before dawn, the PAIGC attacks the barracks at Tite, south of Bissau. It is the first major attack of the armed struggle in Guinea: the small, flat province, crossed by rice paddies, wakes to war.',
      'REPORT OF THE GUINEA COMMAND — “The attack was carried out by groups coming from the southern border, with automatic weapons and light mortars. The garrison resisted; there are dead and wounded. The supply bases are in Conakry. The province today has about five thousand men to cover rivers, rice paddies and an open border two hundred kilometres long.”',
      'Mr President, Guinea is too small for a long war and too flat to hide in. Either we send it means now, or we will have to explain in Lisbon why Bissau lies two days’ march from an enemy base.',
      'In Lisbon, the Council is divided. Guinea seems far away; the Navy says it is enough; the Army recalls that in Angola the same was said in 1961.',
    ],
    choices: {
      reforcar: {
        label: 'Send reinforcements to Guinea and open garrisons in the south.',
        outcome:
          'Two battalions reach Bissau, a flotilla of launches and enough sandbags to garrison Bissau, Bolama and Catió. The Governor writes that the posts in the south are no longer alone. The rice paddies remain open, but now there are those who patrol them.',
      },
      esperar: {
        label: 'Trust the Navy and leave Guinea with the means it has.',
        outcome:
          'The Government decides that Guinea is a matter for the Navy and for the neighbourhood. In the following weeks, attacks multiply in the southern rice paddies and the advanced posts begin to be supplied at night, by boat, when the river allows.',
      },
      negociar: {
        label: 'Send discreet envoys to Conakry to open negotiations with the PAIGC.',
        outcome:
          'The envoys are received in Conakry and return with a PAIGC condition: civic liberties and negotiations for independence. The Government does not accept; the attempt fades within weeks. In Lisbon, the official newspapers do not say a word; the opposition, in Paris, says there was fear of negotiating.',
      },
    },
    interlude: {
      days: 'A few days later',
      line: 'Mr President, the attack on Tite has changed the map of the war. The Governor of Guinea awaits instructions; the General Staff asks for means.',
    },
  },
  t7_oua: {
    title: 'The voice of Africa',
    eyebrow: 'Addis Ababa · Founding of the OAU',
    dateLabel: '25 May 1963',
    blocks: [
      '25 May 1963. Thirty-two independent States sign in Addis Ababa the Charter of the Organisation of African Unity. In Dar es Salaam a Liberation Committee is born with money, weapons and promises for the movements fighting colonialism.',
      'On 31 July, in New York, the Security Council adopts Resolution 180: eight votes in favour, three abstentions. The text states that the thesis of the overseas provinces is contrary to the Charter and asks the Secretary-General to establish contacts with Portugal and with the African States.',
      'Mr President, the OAU has changed the map of our friendships. Where before there were States that sold us arms and listened to us, there will now be a committee that finances those who fight us. And Resolution 180 is no longer a moral condemnation: it is an invitation for us to sit down with the Africans.',
      'Lisbon’s allies — London, Washington, Paris — say in private that they understand the Portuguese position and in public that it is awkward. The Vatican speaks of missions and of peoples, not of provinces.',
    ],
    choices: {
      contra_ofensiva: {
        label: 'Intensify bilateral diplomacy: London, Washington, Paris and the Vatican.',
        outcome:
          'Franco Nogueira multiplies himself in journeys and memoranda. In London, Whitehall promises “understanding”; in Washington, the State Department speaks of Africa and of patience; the Vatican receives him with tea and caution. Portugal gains a few months and no new ally.',
      },
      denunciar: {
        label: 'Denounce the OAU as an instrument of Moscow and refuse any contact.',
        outcome:
          'The reply is short and definitive: Portugal does not sit with those who finance terrorists. In Lisbon, the newspapers applaud. In Addis Ababa and Dar es Salaam, the Portuguese delegation now has an empty chair beside those of the movements.',
      },
      contactos: {
        label: 'Accept discreet contacts with moderate African States.',
        outcome:
          'Through a South American ambassador, Lisbon sends signals to two African States that do not want Moscow in Africa. The talks produce nothing immediately — but, for the first time, there are Africans willing to listen to Lisbon other than through the press.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, from Addis Ababa only bad news arrives. Minister Franco Nogueira asks to speak to you before the declaration.',
    },
  },
  t7_declaracao: {
    title: 'Not for sale',
    eyebrow: 'National broadcast · Radio and press',
    dateLabel: '12 August 1963',
    blocks: [
      '12 August 1963. Three weeks after Resolution 180, the President of the Council speaks to the country on radio and in the press. The declaration was written and rewritten for days; the Government, the ambassadors and the provinces await the final line.',
      'DECLARATION ON OVERSEAS POLICY (12 August 1963) — “Portugal is not for sale.” “Angola is a Portuguese creation and does not exist without Portugal.” And further on: if necessary, the Portuguese people “will pronounce in a solemn and public act on what it thinks of overseas policy”.',
      'Mr President, the sentence about the solemn and public act has been in the speech for two versions and nobody has touched it. If it is taken seriously, it changes everything — and not only in New York. The National Union and the generals will ask who votes, on what and with what guarantees.',
      'The street shouts “Portugal is not for sale” and the government newspapers speak of firmness. In New York, the African delegates read the declaration attentively and note the only sentence that opens a door: that of the solemn and public act.',
    ],
    choices: {
      firmeza: {
        label: 'Close the door: the declaration is the policy and there is no consultation or negotiation.',
        outcome:
          'The declaration stands as it is: firmness without consultation. In Lisbon, the generals breathe a sigh of relief; in New York, the Portuguese delegation notes that there is nothing to negotiate. The word “self-determination” is pronounced again behind closed doors — and only in English.',
      },
      consulta: {
        label: 'Take the “solemn and public act” seriously: promise to consult the country on overseas policy.',
        outcome:
          'The office begins to study what a national consultation would be: who would vote, with what questions and what guarantees. The country does not yet know whether it is to be taken seriously; neither does the National Union. But in New York and London, for the first time, there are those who ask what Portugal would do if the people spoke.',
      },
      autonomia: {
        label: 'Announce a study of progressive autonomy for the provinces.',
        outcome:
          'Alongside firmness, the Government announces that it has ordered a study of progressive autonomy for the provinces. The settlers of the North call it treason aloud; the generals pull a face; some Africans who no longer believe in Lisbon pause for a moment to look at the door.',
      },
    },
    interlude: {
      days: 'The following week',
      line: 'Mr President, the declaration has gone round the world. In New York they ask what the “solemn and public act” means; in Lisbon, so do the generals.',
    },
  },
  t8_resolucao_183: {
    title: 'The eleventh of December',
    eyebrow: 'Security Council · New York',
    dateLabel: '11 December 1963',
    blocks: [
      '11 December 1963. The Security Council adopts Resolution 183: ten votes in favour, none against, France abstained. The text deplores that contacts between Portugal and the African States have failed, reaffirms the right to self-determination and asks Portugal for an amnesty as proof of good faith.',
      'RESOLUTION 183 (1963) — “... deplores that the contacts established in pursuance of resolution 180 have not led to agreement... reaffirms the right of peoples to self-determination... calls upon Portugal to grant an amnesty as proof of good faith... asks the Portuguese Government to inform the Secretary-General by 1 June 1964.”',
      'Mr President, the resolution obliges us to nothing that we have not refused. But the word amnesty is the only one that can still buy us time in New York. If we refuse it as a whole, we remain besieged until the next resolution — and there will always be a next one.',
      'In Lisbon, Christmas approaches. In homes where there are soldiers in Africa, letters count for more than newspapers; in the chancelleries, telegrams count for more than everything.',
    ],
    choices: {
      amnistia: {
        label: 'Grant a limited amnesty and reply in writing by June.',
        outcome:
          'The Government prepares a limited amnesty — release of some political prisoners, suspended sentences for others — and promises to reply to the UN by June. In New York, the delegates acknowledge the gesture without deluding themselves; in Lisbon, the hardline wing speaks of weakness and the opposition does not believe it.',
      },
      recusar: {
        label: 'Reject the resolution and reaffirm sovereignty.',
        outcome:
          'Lisbon’s reply is a refusal and an affirmation of sovereignty. The government newspapers speak of dignity; in New York, the Portuguese delegation begins to prepare the June report as one prepares a trench.',
      },
      silencio: {
        label: 'Do not reply: let the resolution fall into oblivion.',
        outcome:
          'The Government does not reply officially. The resolution is left without an addressee; the Secretary-General notes Lisbon’s silence. In Lisbon, nobody speaks of it; in New York, nobody forgets it.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, Resolution 183 is on your desk. Franco Nogueira asks what we are to reply by June.',
    },
  },
  t9_tridente: {
    title: 'Operation Tridente',
    eyebrow: 'Army General Staff · Lisbon',
    dateLabel: 'January 1964',
    blocks: [
      'January 1964. Lieutenant-Colonel Fernando Cavaleiro presents to the General Staff the plan for Operation Tridente: to reconquer the islands of Como, in southern Guinea, with about one thousand one hundred men, marines, paratroopers, artillery and aviation, in seventy-one days.',
      'TRIDENTE PLAN — “The islands of Caiar, Como and Catungo serve as bases for PAIGC incursions against Bissau and the south of the province. Objective: destroy the installations, reconquer the ground and install a garrison at Cachil. Means: BCav 490, detachments of marines, paratroopers, artillery and aviation.”',
      'The Navy supports the plan. The Governor-General of Guinea asks that the operation not leave the populations of the south without assistance. The General Staff officers recall that, in Angola, the great operations also promised much.',
    ],
    choices: {
      aprovar: {
        label: 'Approve the plan: one thousand one hundred men, seventy-one days, the islands of Como.',
        aideLine: 'Mr President, Tridente is under way. The General Staff is preparing the islands’ report; the Governor asks for assistance for the populations of the south.',
        outcome:
          'On 14 January Operation Tridente begins. For seventy-one days, the islands of Como are bombarded, assaulted and reconquered. The Portuguese reports speak of nine dead and forty-seven wounded, and of seventy-six guerrillas killed; the PAIGC withdraws to the interior and to Guinea-Conakry. When most of the forces withdraw, the guerrilla returns to the islands.',
      },
      quadricula: {
        label: 'Reject the offensive: stick to the grid and to the protection of the populations.',
        aideLine: 'Mr President, Tridente remains in the drawer. The Governor thanks you for the garrisons and resources for the populations of the south.',
        outcome:
          'Instead of a conventional offensive, Guinea receives more garrisons and fewer men in column. Cavaleiro’s officers are left with the plan in the drawer; the Governor-General thanks you for the means for the populations of the south. The war in Guinea will be slower, cheaper and more like an occupation.',
      },
      adiar: {
        label: 'Postpone Tridente and wait for the PAIGC congress at Cassacá.',
        aideLine: 'Mr President, the Tridente plan remains suspended. The General Staff asks for resources for the following quarter.',
        outcome:
          'The plan is suspended until after the PAIGC congress at Cassacá, where Amílcar Cabral is elected secretary-general and the party adopts a military structure. The PAIGC gains weeks of time; the General Staff gains an argument to ask for more means in the following quarter.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, the dispatches on Tridente have arrived. The Governor of Guinea awaits news about the south.',
    },
  },
  t10_comando_bissau: {
    title: 'United command in Bissau',
    eyebrow: 'Government Palace · Bissau',
    dateLabel: '20 May 1964',
    blocks: [
      '20 May 1964. Brigadier Arnaldo Schulz takes office in Bissau as Governor-General and Commander-in-Chief of Guinea, uniting civil and military powers in a single hand. At Cassacá, in the south, the PAIGC has elected Amílcar Cabral secretary-general and given the party command of the armed struggle.',
      'Mr President, in Guinea you do not win with columns that go and come back. I ask for means for the grid: garrisons, villages, rice, roads and local people. And I ask for one thing that no decree gives: time.',
      'Guinea is small, flat, crossed by rivers and rice paddies. The population is the real stake — and the real weapon. The PAIGC knows it as well as Schulz.',
    ],
    choices: {
      quadricula: {
        label: 'Give Schulz the grid: garrisons, villages and protection of the populations.',
        outcome:
          'Schulz divides the province into grids, covers the tabancas with garrisons and sets the soldiers to digging wells and opening roads. The great columns disappear from the map. The PAIGC continues to enter by the river and by the border, but finds fewer people to give it dinner and more people to warn the garrison.',
      },
      ofensiva: {
        label: 'Keep the great operations: fire on the PAIGC bases.',
        outcome:
          'The Government authorises new large-scale operations, with artillery and aviation fire on the PAIGC bases. Some bases are destroyed; others reappear elsewhere. The population of the rice paddies learns to keep away from both sides.',
      },
      politica: {
        label: 'Authorise Schulz to open contacts with tabanca chiefs and with PAIGC envoys.',
        outcome:
          'Schulz receives tabanca chiefs in Bissau and, through an intermediary, sends word to Conakry that he listens to proposals. Nothing is signed; in Lisbon, the hardline wing smells treason. But in New York and London, some diplomats note that there is someone in Guinea willing to talk.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, Brigadier Schulz is in Bissau with civil and military powers. He asks for a clear line for Guinea.',
    },
  },
  t11_chai: {
    title: 'The attack on Chai',
    eyebrow: 'Cabo Delgado and Niassa · Mozambique',
    dateLabel: '25 September 1964',
    blocks: [
      '25 September 1964. On the night of 24 to 25, FRELIMO attacks Cóbue, in Niassa, and Chai, in Cabo Delgado. The third front of the war has opened in Mozambique. A month later, Zambia becomes independent and Tete and Niassa acquire an open border.',
      'COMMUNIQUÉ OF THE MOZAMBIQUE COMMAND — “Armed groups attacked posts at Cóbue and Chai. FRELIMO claims the attacks. The province has just over twenty thousand men to cover a territory the size of France.”',
      'Mr President, the North is large, the troops are few and the border with Tanzania has no wall. Either we send means and roads to the Maconde plateau, or FRELIMO settles there as if it were at home.',
      'In Lisbon, the news arrives at the same time as the reports from Guinea and Angola. The country now has three fronts — and an Army that still thinks as if it had one.',
    ],
    choices: {
      reforcar: {
        label: 'Send reinforcements to northern Mozambique and open roads to the plateau.',
        outcome:
          'Two battalions, engineers and a company of hunters leave for the North. The roads advance slowly between the Rovuma and the Messalo; FRELIMO withdraws into the forests of the plateau and avoids the clash. The Governor writes that the North now has an opportunity — and still needs everything.',
      },
      esperar: {
        label: 'Trust the existing deployment: FRELIMO is a small group.',
        outcome:
          'The Government decides that Mozambique has enough men. In the following weeks, attacks multiply in Cabo Delgado and Niassa, and the villages of the Maconde plateau begin to see armed groups pass by that nobody pursues. On three fronts, the Army begins to stretch thin.',
      },
      dialogo: {
        label: 'Propose a development plan for the North and open a channel with FRELIMO.',
        outcome:
          'The Government approves a plan of schools, health and roads for the North and, through intermediaries in Dar es Salaam, makes known that it would listen to a proposal from FRELIMO. The reply is cold: freedom and independence. The attacks continue; the proposal remains on the table in Lisbon like a door left ajar.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, Mozambique has opened the third front. Governor Costa Almeida asks for instructions; the General Staff asks for means.',
    },
  },
  t12_delgado: {
    title: 'The thirteenth of February',
    eyebrow: 'Olivença · Border with Spain',
    dateLabel: '13 February 1965',
    blocks: [
      '13 February 1965. Humberto Delgado, the general without fear, is killed near Olivença, on the other side of the Spanish border, together with his Brazilian secretary Arajaryr Campos. The PIDE has been following him for months; in Lisbon, nobody claims the crime — and everyone knows who could have ordered it.',
      'PIDE NOTE — “General Humberto Delgado and his secretary were found lifeless in Villar de Maçada. Investigations continue. The political police neither confirms nor denies any involvement.”',
      'Mr President, the opposition in Paris and in Brazil will call it assassination. The foreign press too. If the Government stays silent, silence will be read as confession; if it opens an inquiry, the newspapers will ask who gave the order.',
      'Arajaryr Campos’s body remains unidentified for two days. The opposition now has a martyr; the Government, a problem that cannot be solved with censorship.',
    ],
    choices: {
      silencio: {
        label: 'Keep official silence: do not comment on the death or open an inquiry.',
        outcome:
          'The Portuguese press publishes three lines and a note of condolences to the family. In Paris and Rio de Janeiro, the opposition fills halls and newspapers with Delgado’s name; in New York, the African delegates cite the crime as proof that Portugal has not changed. Lisbon’s silence speaks louder than any communiqué.',
      },
      inquerito: {
        label: 'Open an inquiry and let the press report the death.',
        outcome:
          'The Government promises to establish responsibilities and lifts censorship on the news. The foreign newspapers note the novelty; the opposition divides between those who believe in the inquiry and those who call it a farce. In Lisbon, the PIDE receives the case file with an icy silence.',
      },
      propaganda: {
        label: 'Attribute the death to opposition score-settling and to the foreign press.',
        outcome:
          'The government press writes that Delgado was the victim of his own allies and that the foreign press invents crimes to discredit Portugal. In Lisbon, few believe it; in London and New York, nobody. Delgado’s name enters the history of the opposition as a permanent accusation.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, Delgado’s death has gone round the world. The foreign press awaits a reaction from you.',
    },
  },
  t12_orgulhosamente: {
    title: 'Proudly alone',
    eyebrow: 'Inauguration of the National Union · Lisbon',
    dateLabel: '18 February 1965',
    blocks: [
      '18 February 1965. Five days after Delgado’s death, the President of the Council speaks at the inauguration of the National Union leadership. He speaks of the defence effort — three and a half million contos a year, plus hundreds of thousands from the provinces — and of four years of struggle.',
      'SPEECH OF 18 FEBRUARY 1965 — “We Portuguese Europeans and Africans fought without spectacle and without alliances, proudly alone.” Further on: “in four years of struggles”; and he admits that “in the seven years to follow” the country will not be able to avoid choices.',
      'Mr President, the phrase will go round the world. The Overseas Territories are tired, the Economy grows but emigrates, and abroad they say Portugal is increasingly alone. Do you want to accentuate that solitude — or open a door that can be walked through?',
      'The street applauds the phrase. In London and Washington, the newspapers write that Portugal has isolated itself. In the Overseas Territories, three fronts await the next budget.',
    ],
    choices: {
      firmeza: {
        label: 'Accentuate the line: proudly alone, without negotiating with the UN.',
        outcome:
          'The speech stands as it is, and the Government repeats it on every occasion. In Lisbon, the government newspapers speak of dignity; abroad, of stubbornness. The allies continue to sell what they can and to condemn what they must. Portugal enters the fifth year of war without a political door in sight.',
      },
      abertura: {
        label: 'Maintain firmness in the speech, but discreetly open the door to a political solution.',
        outcome:
          'Alongside firmness, the office begins to study what a political solution could be: autonomy, consultation, negotiation under conditions. The generals and the settlers are suspicious; in London and New York, some diplomats once again take Lisbon’s telephone calls with curiosity.',
      },
      reformar: {
        label: 'Announce a reshuffle: Silva Cunha at the Overseas Ministry, Correia de Oliveira at the Economy, Ulisses Cortês at Finance.',
        outcome:
          'In March, the Government is reshuffled: Joaquim da Silva Cunha takes over the Overseas Ministry, José Gonçalo Correia de Oliveira the Economy and, in June, Ulisses Cortês Finance. The country notes that the President of the Council still rules; the new ministers swear loyalty and promise efficiency. The war continues unchanged.',
      },
    },
    interlude: {
      days: 'The following week',
      line: 'Mr President, the phrase “proudly alone” is in every newspaper. The Overseas Territories await the next budget.',
    },
  },
  t13_aguia: {
    title: 'Operation Águia',
    eyebrow: 'Maconde plateau · Cabo Delgado',
    dateLabel: 'August 1965',
    blocks: [
      'August 1965. Operation Águia is completing its final phases on the Maconde plateau, between the Rovuma and the Messalo: Agrupamento 23, with BCaç 558 and BCaç de Nampula, artillery and aviation, has been sweeping the plateau for weeks. FRELIMO does not give battle: it withdraws, disperses and takes the population with it.',
      'COMMUNIQUÉ OF THE MOZAMBIQUE COMMAND — “The White Eagle, Yellow Eagle, Golden Eagle and Red Eagle phases have met their objectives. Portuguese casualties are about ten dead and forty-five wounded. The main posts of Mueda, Nangololo, Diaca and Mocímboa do Rovuma remain garrisoned.”',
      'Mr President, we have taken the posts and lost the plateau. The guerrilla avoids battle and takes the population with it; when our men leave, the bases are left empty and the bush returns.',
      'In July, the Electoral College re-elected Américo Tomás for the 1965–1972 term. In November there will be legislative elections; the National Union stands without competition. On the plateau, the war does not wait for elections.',
    ],
    choices: {
      continuar: {
        label: 'Continue the great sweeps on the plateau.',
        outcome:
          'The Government authorises new sweeps and more fire on the plateau. FRELIMO bases are dislodged; the guerrillas disperse and reappear in another area. The population of the Macondes flees into the forests and into Tanzania, and the plateau is left without anyone to work the land or to inform the Portuguese.',
      },
      aldeamentos: {
        label: 'Stop the sweeps and fix men, schools and health care on the plateau.',
        outcome:
          'The Government suspends the great operations and orders administrative posts, teachers and nurses to be established on the plateau. It is little, it is slow and it makes no headlines; in the settlements where there is a doctor and a school, FRELIMO begins to find fewer open doors.',
      },
      retirar: {
        label: 'Withdraw to the main posts and spare the troops.',
        outcome:
          'The forces return to the main posts and the plateau is left to itself. The troops rest and the Treasury breathes; in Lisbon, the newspapers speak of “consolidation”. In the forests of the Macondes, FRELIMO settles in again.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, Operation Águia has ended without a decisive battle. The Maconde plateau remains to be won.',
    },
  },
  t14_udi: {
    title: 'The Eleventh of November',
    eyebrow: 'Salisbury · London · New York',
    dateLabel: '11 November 1965',
    blocks: [
      '11 November 1965. Ian Smith unilaterally declares Rhodesia’s independence. The United Kingdom speaks of sanctions, oil and a naval blockade on the Beira channel; Lisbon refuses to join, swaps London for Salisbury and draws closer to Pretoria. On 23 November, the Security Council approves Resolution 218, condemning Portugal once again — seven votes in favour, four abstentions.',
      'RESOLUTION 218 (1965) — “… deplores the attitude of Portugal, considers that the situation in the territories under its administration constitutes a threat to international peace and security and calls upon all States to refrain from providing assistance that would enable Portugal to continue its policy.”',
      'Mr President, London wants us to join the sanctions against Rhodesia. If we do, we lose the Mozambique corridor and are left at the mercy of a Government that has already condemned us at the UN. If we refuse, we end up closer to Salisbury and further from London.',
      'On 7 November, the National Union won every seat in the National Assembly. In Mozambique, the border with Rhodesia is the only road still linking the North to the sea without passing through adversaries. In Lisbon, nobody wants to lose that road.',
    ],
    choices: {
      recusar_sancoes: {
        label: 'Refuse the sanctions against Rhodesia and keep Mozambique’s borders open.',
        outcome:
          'Portugal refuses to join the sanctions and keeps oil and goods flowing through Mozambique. In London, the six-century-old alliance is reduced to words; in Salisbury and Pretoria, Lisbon gains friends who will not defend it at the UN. Resolution 218 is filed away without an answer.',
      },
      aderir: {
        label: 'Join the sanctions and the Beira patrol, alongside London.',
        outcome:
          'Against the hardliners and against the interests of the Mozambique corridor, Portugal joins the sanctions. London expresses its thanks in discreet notes; in New York, the Portuguese delegation is no longer completely alone. In Mozambique, the troops now have to watch the western border as well, and the settlers speak of betrayal.',
      },
      mediar: {
        label: 'Offer discreet mediation between London and Salisbury, without sanctions or a break.',
        outcome:
          'Lisbon offers itself as a discreet intermediary between London and Salisbury. Neither London nor Salisbury takes the offer seriously; in New York, the Portuguese delegation avoids the worst of Resolution 218. In Mozambique, nothing changes: the border stays open and the war goes on.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, Rhodesia’s UDI and Resolution 218 are on your desk. London awaits an answer; so does Salisbury.',
    },
  },
  t15_unita: {
    title: 'UNITA is born in Moxico',
    eyebrow: 'Moxico · Eastern Angola',
    dateLabel: 'March 1966',
    blocks: [
      'March 1966. In Tchocué do Muangai, in Moxico, Jonas Savimbi and a group of dissidents from the FNLA and the MPLA found UNITA. The PIDE confirms the creation of the movement on 11 April. Eastern Angola, until now crossed only by small guerrilla groups, now has a third movement.',
      'PIDE REPORT — “Savimbi’s group has established itself in the East, with support from bases abroad and contact with the Ovimbundu populations. It lacks the strength of the FNLA and the organisation of the MPLA, but it knows the bush and speaks the language of the land.”',
      'Mr President, UNITA is a split among enemies. It may be a relief — or a third Army fighting in the East. The Governor of Angola asks for roads and garrisons before the movement takes root.',
    ],
    choices: {
      ignorar: {
        label: 'Ignore UNITA: it is a split among enemies who will destroy one another.',
        outcome:
          'The Government decides not to attach importance to the split. In the following months, UNITA settles in the villages of Moxico, opens schools and promises justice; in Lisbon, it is still described in reports as a “group of bandits”.',
      },
      canal: {
        label: 'Open a discreet channel to Savimbi to split him from the FNLA and the MPLA.',
        outcome:
          'Through a trader from the East, Lisbon sends signals to Savimbi: money, weapons and tolerance in exchange for fighting the FNLA and the MPLA. The channel remains secret; the intelligence services call it “the card of the East”.',
      },
      reforcar_leste: {
        label: 'Reinforce the East: roads, garrisons and administration before UNITA grows.',
        outcome:
          'Engineers, two platoons and money for roads head to the East. The Governor of Angola writes that UNITA no longer finds villages without an administrator; in Lisbon, the Treasury pays the bill.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, UNITA has established itself in Moxico. The Governor of Angola asks for roads and garrisons for the East.',
    },
  },
  t16_recrutas: {
    title: 'Troops from the land',
    eyebrow: 'City Palace · Luanda and Lisbon',
    dateLabel: 'June 1966',
    blocks: [
      '1966. The war enters its sixth year and the Army begins recruiting soldiers from the land in Angola: from about a quarter of the effective strength, Africans will come to make up more than a third. At the same time, Finance is studying the Transactions Tax (IT) to finance the military effort Overseas.',
      'The officers are divided: some say Angolan soldiers know the terrain and the languages; others recall that, in 1961, many deserted or changed sides. In Lisbon, the country emigrates to escape conscription.',
    ],
    choices: {
      recrutar: {
        label: 'Bet on local recruitment: more Angolan soldiers, corporals and sergeants from the land.',
        outcome:
          'New companies of Angolan soldiers are formed, along with the first promotions of corporals and sergeants from the land. The Army gains interpreters and guides; some metropolitan officers grumble, but the columns begin to move faster.',
      },
      imposto: {
        label: 'Create the Transactions Tax to finance the Overseas.',
        outcome:
          'The Transactions Tax comes into force: a small levy on every purchase, collected without much fuss, which brings the Treasury another 120 thousand contos a quarter for the war. The country pays for the war without noticing — or notices, and keeps quiet.',
      },
      nenhum: {
        label: 'Keep the Army as it is: no recruits from the land and no new taxes.',
        outcome:
          'Nothing changes: local recruitment continues slowly and Finance creates no taxes. In Lisbon, trade breathes; in eastern Angola, the columns still need guides they do not have.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, local recruitment and the transactions tax are on your desk. Finance awaits your word.',
    },
  },
  t17_226: {
    title: 'Resolution 226',
    eyebrow: 'Security Council · New York',
    dateLabel: '14 October 1966',
    blocks: [
      '14 October 1966. The United Nations Security Council adopts Resolution 226 on the territories under Portuguese administration, reaffirming its condemnation of Portugal’s overseas policy and calling on States not to provide assistance to the war effort.',
      'Mr President, Resolution 226 tells us nothing new: it is the same condemnation with another number. If we respond with a gesture, the allies breathe and the Africans ask for more. If we refuse, we remain as always — proudly alone.',
      'In New York, the Portuguese delegation awaits instructions. In London and Washington, diplomats advise “restraint”; in Dar es Salaam and Conakry, the movements prepare a new diplomatic offensive.',
    ],
    choices: {
      rejeitar: {
        label: 'Reject Resolution 226 and reaffirm that the UN has no jurisdiction.',
        outcome:
          'Portugal’s reply is short: the UN has no jurisdiction to rule on Portuguese provinces. The pro-government newspapers applaud; in New York, the Portuguese delegation is left alone again and the allies merely shrug.',
      },
      gesto: {
        label: 'Make a minimal gesture: reply to the UN and study a humanitarian measure.',
        outcome:
          'Portugal replies in writing to the Secretary-General and allows a humanitarian measure for displaced populations to be studied. It is not much; in New York, some delegates note the novelty. In Lisbon, the hardline wing speaks of weakness.',
      },
      aliados: {
        label: 'Strengthen bilateral diplomacy with London, Washington and Paris.',
        outcome:
          'Franco Nogueira multiplies visits and memoranda. The allies promise understanding and continue selling what they can; Resolution 226 is left without a formal reply, like so many others.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, Resolution 226 is on your desk. Franco Nogueira awaits instructions for New York.',
    },
  },
  t18_emigracao: {
    title: 'Those who leave',
    eyebrow: 'Alcântara quay · Lisbon',
    dateLabel: 'April 1967',
    blocks: [
      '1967. The economy grows 6.9% a year and, at the same time, nearly a million Portuguese leave during the decade — many without a passport, along smuggling routes through Trás-os-Montes to France, others to Brazil. They flee poverty and conscription: they are the “defaulters” and the “draft resisters”.',
      'Mr President, every village in the interior has more men in France than in the square. The Army complains that there are no men for the troops; the Economy says that emigrants’ remittances sustain the country. We cannot close the doors and the war at the same time.',
    ],
    choices: {
      fechar: {
        label: 'Tighten controls on clandestine emigration and punish those who flee military service.',
        outcome:
          'The Fiscal Guard receives orders to tighten the routes of Trás-os-Montes and the lists of defaulters are read out in the barracks. A few thousand are caught; as many leave earlier, by more expensive routes. In the villages, the Government grows even more distant.',
      },
      legalizar: {
        label: 'Open legal emigration and negotiate with France the organised sending of workers.',
        outcome:
          'Lisbon opens negotiations with Paris for legal, controlled emigration. Emigrants’ remittances grow and ease the balance of payments; in the villages, families have French money and children far away. The Army continues to complain of a shortage of men.',
      },
      interior: {
        label: 'Invest in the interior: roads, schools and jobs to keep people in Portugal.',
        outcome:
          'The Government launches a plan for roads and schools in the interior provinces. It is little money for so much Portugal, but in some villages there is work and young people stay. Emigration continues; the flight merely becomes less total.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, the emigration statistics arrived this morning. There are villages where there are no longer men for the troops.',
    },
  },
  t19_igreja: {
    title: 'The divided Church',
    eyebrow: 'Lisbon and the Overseas · A divided Church',
    dateLabel: 'June 1967',
    blocks: [
      '1967. The death of the Bishop of Beira, D. Sebastião Soares de Resende, a critic of the colonial order, leaves the Portuguese Church more divided. Missionaries Overseas denounce violence and the PIDE watches the most critical; in Lisbon, the hierarchy continues to defend the Christian duty to civilise the Overseas.',
      'The Church was always a pillar of the Estado Novo. Now priests and bishops are divided between loyalty to Rome and loyalty to Lisbon. The Government needs it to justify the war; the war begins to stain the Church from within.',
    ],
    choices: {
      dialogo: {
        label: 'Open a channel with the hierarchy and listen to the missionaries Overseas.',
        outcome:
          'The Government receives bishops and missionaries and promises to study complaints of abuse. The hierarchy thanks it for its attention; some missionaries continue to write letters, now more afraid to send them. Rome watches.',
      },
      vigiar: {
        label: 'Set the PIDE to watch the most critical foreign missionaries.',
        outcome:
          'PIDE agents start attending Mass and reading the missions’ correspondence. Two foreign priests are expelled. In Lisbon, the hierarchy falls silent; in the foreign Catholic press, Portugal’s name begins to appear beside the word “mission” in another sense.',
      },
      missoes: {
        label: 'Fund missions and schools to recover the Church’s influence Overseas.',
        outcome:
          'The Government increases funds for missions, schools and hospitals in Angola and Mozambique. The hierarchy gives thanks in discreet letters; in missions where there are open schools, the Church supports the State again at table and in the pulpit.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, the hierarchy asks for an audience and there are letters from missionaries Overseas awaiting an answer.',
    },
  },
  t20_tete: {
    title: 'Sector F in Tete',
    eyebrow: 'Tete · Mozambique',
    dateLabel: 'October 1967',
    blocks: [
      'October 1967. A joint dispatch from the Ministers for Overseas Territories and Defence redefines the concepts of counter-subversion and proposes creating Sector F, in Tete, in western Mozambique. FRELIMO has not yet reached the Zambezi, but it is advancing in Niassa and preparing to descend into the centre of the country.',
      'Mr President, Tete is today a peaceful province and a future battlefield. If we secure the border with Zambia and the Zambezi corridor, FRELIMO will not enter the centre; if we wait, it will find open roads all the way to Beira.',
    ],
    choices: {
      sector_f: {
        label: 'Create Sector F and send resources to Tete and Cahora Bassa.',
        aideLine: 'Mr President, Sector F has been created. The Governor of Mozambique asks for resources for the garrisons and roads.',
        outcome:
          'Sector F is born with its own staff, engineers and garrisons along the Zambezi. The border with Zambia gains posts; the future Cahora Bassa dam, protection. FRELIMO will need more time to reach the centre.',
      },
      esperar: {
        label: 'Do not create new commands: let Tete wait for FRELIMO.',
        aideLine: 'Mr President, the Sector F dispatch has not been applied. Tete remains dependent on Nampula and the Governor asks for instructions.',
        outcome:
          'The dispatch goes unapplied and Tete remains dependent on the Nampula command. The province is peaceful, but thin on resources. When FRELIMO comes down from Niassa, it will find roads and administration undefended.',
      },
      dialogo: {
        label: 'Use Tete to open roads and schools, not only barracks.',
        aideLine: 'Mr President, Tete has received engineers and teachers. The Governor of Mozambique asks for resources for schools and roads.',
        outcome:
          'The dispatch is applied with a novelty: engineers and teachers working alongside the garrisons. In Tete, villages that have never seen an administrator receive a road, a school and a health post. In Lisbon, some call it “patience”; others, “weakness”.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, the dispatches on Tete have arrived. The Governor of Mozambique awaits news about resources.',
    },
  },
  t20_cheias: {
    title: 'The floods',
    eyebrow: 'Lisbon · 25 and 26 November 1967',
    dateLabel: 'November 1967',
    blocks: [
      '25 and 26 November 1967. Torrential rain falls on the Lisbon region during the night. Streams and creeks overflow, houses collapse, streets fill with water and mud. Hundreds of people die — perhaps up to seven hundred — and thousands of houses are destroyed.',
      'The following morning, Lisbon students organise relief brigades and collect food and clothing for the homeless. The PIDE watches: for the Government, the young people saving lives in the floods are the same ones protesting at the universities.',
    ],
    choices: {
      brigadas: {
        label: 'Accept and support the student brigades in relieving the victims.',
        outcome:
          'The Government opens roads and schools to the student brigades, who come to be seen on the street as heroes. The PIDE is ordered not to arrest anyone during the relief effort. At the universities, the same young people discover that the street is theirs too.',
      },
      censura: {
        label: 'Control information about the floods and watch the students.',
        outcome:
          'Censorship cuts photographs and numbers; the PIDE identifies students and makes arrests days later. The country realises that the Government feared the young more than the floods. The official death toll stays below the real one.',
      },
      ajuda: {
        label: 'Launch an emergency and reconstruction plan with money from the Treasury.',
        outcome:
          'The Government releases funds for housing, hospitals and reconstruction. Work begins slowly, as always; but many houses have a new roof and in Lisbon there are those who acknowledge that the State was there.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, Lisbon is in mourning. The students have organised relief brigades and the PIDE asks what it should do.',
    },
  },
  t22_spinola: {
    title: 'Spínola in Bissau',
    eyebrow: 'Bissau · 24 May 1968',
    dateLabel: 'May 1968',
    blocks: [
      '20 and 24 May 1968. Brigadier António de Spínola takes office in Lisbon as Governor-General and Commander-in-Chief of Guinea and reaches Bissau four days later, replacing Arnaldo Schulz. He brings his own programme: more contact with the populations, more local troops and a political line that does not fit inside the Army alone.',
      'Mr President, in Guinea you do not win with shots alone. Your Excellency has given me a small, tired province full of people who have not yet chosen any side. I ask you for the means to win it — or at least to keep us from losing both it and the country.',
      'In Bissau, Spínola begins touring the interior. In Lisbon, some ministers distrust the brigadier who speaks of peoples and of the future; Américo Tomás watches. In Niassa, FRELIMO holds its Second Congress and strengthens the military line around Samora Machel.',
    ],
    choices: {
      apoiar: {
        label: 'Support Spínola: give him the means to win over the populations of Guinea.',
        outcome:
          'Spínola receives resources for schools, health care and local troops in Guinea. In Bissau and in the tabancas, the new Governor is received with curiosity. The PAIGC calls him “the most dangerous enemy”; in Lisbon, the older generals turn up their noses.',
      },
      limitar: {
        label: 'Support Spínola, but without giving him political autonomy: Guinea is a military province.',
        outcome:
          'Spínola receives limited resources and strict instructions: no politics, only war. The Governor complies and keeps quiet. In Bissau, the chiefs of the tabancas keep waiting to know who is in charge; in Lisbon, nobody commits.',
      },
      contactos: {
        label: 'Authorise Spínola to open discreet contacts with PAIGC leaders.',
        outcome:
          'Through missionaries and tabanca chiefs, Spínola sends signals to Conakry. The PAIGC replies with conditions that Lisbon cannot yet accept; the conversation remains secret, like a door left ajar.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, Spínola has arrived in Bissau and is already touring the interior. He asks for resources and time; the generals in Lisbon are suspicious.',
    },
  },
  t22_queda: {
    title: 'The fall at Estoril',
    eyebrow: 'Fort of Santo António · Estoril',
    dateLabel: '3 August 1968',
    blocks: [
      '3 August 1968. At the Fort of Santo António, in Estoril, where he spends the summer, the President of the Council falls from a canvas chair on the veranda and hits his head. He seems merely shaken; he continues to receive visitors and attend to dispatches. The foreign press speaks of fatigue and rumours about his health.',
      'António, that blow to the head is no small matter. Let me bring you the doctor from Lisbon and have a proper examination. Your Excellency is seventy-nine years old and governs three fronts — you are not made of iron.',
      'The haematoma has not yet shown itself. Salazar insists on working; the office prepares the September operation. In Lisbon, nobody speaks of succession — everyone looks to Estoril.',
    ],
    choices: {
      sigilo: {
        label: 'Keep the fall secret and carry on the routine as if nothing had happened.',
        outcome:
          'The fall remains secret. Salazar appears in official photographs, reads dispatches and receives ministers; the country continues to see him as always. Only Dr. Antero and D. Emília know that his head aches and that his step is no longer the same.',
      },
      trabalhar: {
        label: 'Keep working even harder: the country cannot stop because of a chair.',
        outcome:
          'Salazar works twice as hard in the following weeks, as if he could defeat the haematoma through exhaustion. The dispatches go out signed; his body, however, begins to present the bill.',
      },
      delegar: {
        label: 'Retire to São Bento, delegate dispatches and rest.',
        outcome:
          'Salazar retires to São Bento and delegates more to the ministers. The office breathes; the ministers discover that they can decide without him. His health is grateful — and power, which is never delegated gladly, slips a little further away.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the fall at Estoril is a secret. Dr. Antero insisted on seeing you today.',
    },
  },
  t23_cadeira_vazia: {
    title: 'The Empty Chair',
    eyebrow: 'São Bento and Belém · September 1968',
    dateLabel: 'September 1968',
    blocks: [
      'September 1968. Salazar is at the Cruz Vermelha Hospital after surgery for a cerebral haematoma. On 16 September, at 13:45, he suffers a stroke that leaves him gravely incapacitated: he can no longer speak or govern. The chair of the President of the Council is empty.',
      'Under the Constitution, Américo Tomás must dismiss the President of the Council and appoint the successor. Tomás consults the Council of State, the military chiefs and the notables. Marcelo Caetano, Franco Nogueira and General Deslandes are the names under discussion; the decision cannot come from Salazar.',
      'Tomás seeks continuity without turning the vacancy into a coup. Caetano represents the documented succession; Nogueira, Deslandes and Moreira are alternate-history hypotheses, not Salazar’s wish.',
      'The decision rests with Belém. On 26 September Tomás dismisses Salazar on grounds of health and announces the chosen name; on the 27th, the successor takes office. Salazar does not speak, advise or choose in this succession.',
    ],
    choices: {
      caetano: {
        label: 'Tomás appoints Marcelo Caetano to continue the Government.',
        aideLine: 'Mr President of the Republic, the Council of State and the military chiefs have been heard. Belém is ready to announce its decision.',
        outcome:
          'Tomás dismisses Salazar on grounds of health on 26 September and appoints Marcelo Caetano after hearing the Council of State and the military chiefs. On the 27th, Caetano takes office promising “continuity that is movement”. This is the documented succession; Salazar does not intervene.',
      },
      nogueira: {
        label: 'Alternate history: Tomás appoints Franco Nogueira and the hard line on the overseas provinces.',
        aideLine: 'Mr President of the Republic, the Council of State and the military chiefs have been heard. Belém is ready to announce its decision.',
        outcome:
          'Alternate history: Tomás dismisses Salazar on grounds of health on 26 September and appoints Franco Nogueira after hearing the generals. On the 27th, Nogueira takes office with a programme of total resistance. This is not the documented appointment; Salazar does not intervene.',
      },
      silencio: {
        label: 'Tomás decides after the consultation, without fixing a name before hearing the Council of State.',
        aideLine: 'Mr President of the Republic, the Council of State and the military chiefs have been heard. Belém is ready to announce its decision.',
        outcome:
          'Tomás hears the Council of State and the military chiefs and makes the choice. On 26 September he dismisses Salazar on grounds of health; on the 27th, the successor takes office. Caetano is the documented course; Nogueira, Deslandes and Moreira are alternate history. Salazar does not intervene.',
      },
    },
    interlude: {
      days: 'The following week',
      line: 'Mr President of the Republic, the Council of State and the military chiefs have been heard. Belém is ready to announce its decision.',
    },
  },
  t24_primavera: {
    title: 'The Spring',
    eyebrow: 'Lisbon · 1969',
    dateLabel: '1969',
    blocks: [
      '1969. The new Government promises continuity. In October there are elections: the National Union opens its lists to independent candidates and a Liberal Wing is born — Sá Carneiro, Miller Guerra, Balsemão — speaking of liberties, of the press and of a revision of the Constitution.',
      'Alternate history: Adriano Moreira governs with the credit of the 1961–62 reforms: the Liberal Wing looks at him with hope; the settlers and the generals, with distrust.',
      'Alternate history: the new Government speaks of order and continuity, not of a Spring. The October elections are a formality; PIDE watches those who speak of liberties.',
      'In the three theatres, the war continues. In Lisbon, part of the country believes that this time the opening is for real; another part prepares to close it.',
    ],
    choices: {
      abertura: {
        label: 'Give the Liberal Wing room: relax censorship and let the elections be contested.',
        outcome:
          'Censorship relaxes and the Liberal Wing manages to elect deputies in October. In the streets, students and journalists speak up again. The ultras and PIDE speak of betrayal; Tomás watches in silence.',
      },
      continuidade: {
        label: 'Control the opening: elections within the National Union and reforms by the Government.',
        outcome:
          'The elections are held under control and the Liberal Wing enters the Assembly without power to change anything. The Government promises reforms for later; the street distrusts, the ultras breathe.',
      },
      fechar: {
        label: 'Close the Spring: arrest the agitators and halt any opening.',
        outcome:
          'PIDE receives orders to act and the Liberal Wing’s lists are purged. The Spring lasts one Summer. In 1970, the country returns to the silence of the aligned newspapers.',
      },
    },
    interlude: {
      days: 'Months later',
      line: 'Mr President, the October elections are approaching. The Liberal Wing is filling halls; the ultras are filling the corridors.',
    },
  },
  t25_grandes_operacoes: {
    title: 'The Year of the Great Operations',
    eyebrow: 'Lisbon · 1970',
    dateLabel: '1970',
    blocks: [
      '1970. Operation Gordian Knot is ready to take more than eight thousand men to the Maconde plateau; Mar Verde is being studied for an attack on Conakry. On 27 July Salazar dies in São Bento, never having known that he had been replaced; the funeral in Vimieiro is national.',
      'Gordian Knot is presented as a possible victory: the three FRELIMO bases may be found abandoned and the guerrillas may fall back to Tete. Mar Verde promises to free 26 prisoners, but Sékou Touré may survive and Cabral may be out of the country; the OAU and the UN already condemn the adventure.',
      'Mr President, Mar Verde could fail in what mattered most: Touré governs and Cabral lives. Guinea is not decided in Conakry; it is decided in the tabancas. Let me negotiate before the war eats us all.',
    ],
    choices: {
      autorizar: {
        label: 'Authorise the great operations and present Gordian Knot as a victory.',
        aideLine: 'Mr President of the Council, Gordian Knot has been authorised and Mar Verde remains in preparation. The General Staff awaits the reports; the country is preparing Salazar’s funeral in Vimieiro.',
        outcome:
          'Gordian Knot fills the newspapers and Mar Verde is a secret until it ceases to be one. The country believes in a victory; in Tete and in Conakry, the war continues. The foreign press speaks of isolation and adventure.',
      },
      limitar: {
        label: 'Limit the operations: no Mar Verde and containment in Mozambique.',
        aideLine: 'Mr President of the Council, Mar Verde has been cancelled and Gordian Knot is limited to presence actions. The General Staff is preparing the new deployment in Mozambique.',
        outcome:
          'The Government cancels Mar Verde and limits Gordian Knot to presence actions. The OAU has no new crime to denounce; the generals speak of weakness and FRELIMO continues to establish itself in Tete.',
      },
      negociar: {
        label: 'Keep the operations, but give Spínola a green light to negotiate with the PAIGC.',
        aideLine: 'Mr President of the Council, the operations continue, but Spínola has been given the green light to listen to Conakry. The talks are secret.',
        outcome:
          'Spínola receives discreet authorisation to listen to Conakry. The talks do not stop the war, but they open a door that, two years later, Senghor will try to walk through.',
      },
    },
    interlude: {
      days: 'Months later',
      line: 'Mr President of the Council, the dispatches on Gordian Knot and Mar Verde have arrived. The General Staff awaits instructions about the next deployment.',
    },
  },
  t26_lei_3_71: {
    title: 'Progressive Autonomy',
    eyebrow: 'National Assembly · Lisbon',
    dateLabel: 'August 1971',
    blocks: [
      '16 August 1971. Law No. 3/71 revises the Constitution and writes for the first time “progressive autonomy of the overseas provinces”. All the Liberal Wing’s proposals — direct election of the President, public liberties, press reform — are rejected. In July, twelve liberal deputies left the Assembly.',
      'LAW NO. 3/71 — “The progressive autonomy of the overseas provinces...” In the same month, the Government closes trade-union offices after a bank workers’ demonstration in Lisbon. The Liberal Wing speaks of a “minimal revision”; the ultras speak of surrender.',
      'The Government can turn progressive autonomy into a real policy — statutes, elected councils, negotiation — or leave it as a dead letter to placate New York and the allies.',
    ],
    choices: {
      autonomia_real: {
        label: 'Take progressive autonomy seriously: statutes, elected councils and negotiation.',
        outcome:
          'The Government approves statutes with elected councils and opens negotiations with the provinces. In New York, the Portuguese delegation is no longer alone; in Lisbon, the settlers and the generals speak of surrender.',
      },
      letra_morta: {
        label: 'Leave autonomy as a dead letter: one phrase for the UN and the allies.',
        outcome:
          'The law stays in the codes and life goes on unchanged. The UN registers the word “autonomy” and does not change its position; the Liberal Wing denounces the farce and the ultras breathe.',
      },
      rejeitar: {
        label: 'Halt autonomy: reinforce the unity of the State and censorship.',
        outcome:
          'Autonomy is forgotten and PIDE returns to the newsrooms. Portugal answers Resolution 294 with the same old line; in Lisbon, the Spring ends officially.',
      },
    },
    interlude: {
      days: 'Months later',
      line: 'Mr President, the Assembly has voted Law 3/71. New York is watching.',
    },
  },
  t27_senghor: {
    title: 'Senghor’s Plan',
    eyebrow: 'Cap Skiring · Senegal · 1972',
    dateLabel: '1972',
    blocks: [
      '1972. On 18 May, at Cap Skiring, the Senegalese President Léopold Sédar Senghor presents Spínola with a three-stage plan for Guinea: ceasefire and negotiations; internal autonomy; independence within a Portuguese-African community. In Lisbon, the Government is divided.',
      'Mr President, Senghor offers us an honourable way out for Guinea. If we refuse, the war continues and the UN recognises the PAIGC as the legitimate government. History does not forgive those who prefer a military defeat to a negotiation.',
      'In November, the UN General Assembly recognises the PAIGC as the legitimate representative of Guinea and Cape Verde. In December, the police break up the peace vigil at the Chapel of the Rato.',
    ],
    choices: {
      negociar: {
        label: 'Accept Senghor’s plan: open negotiations with the PAIGC on autonomy and independence.',
        outcome:
          'Portugal agrees to sit down with the PAIGC through Senghor as intermediary. The talks are slow and winding; the hardliners speak of betrayal, the allies breathe. For the first time, the war can end at a table, not in a revolution.',
      },
      recusar: {
        label: 'Reject the plan: there is no negotiating with those who speak on behalf of bandits.',
        outcome:
          'The answer is the usual one: Portugal does not negotiate with armed movements. Spínola receives orders to break off contacts; in Conakry, the PAIGC prepares new offensives.',
      },
      congelar: {
        label: 'Freeze: listen to Senghor without accepting or refusing.',
        outcome:
          'Lisbon leaves the plan on the table without answering. Senghor waits; the PAIGC strengthens its diplomacy. The war continues with a door left ajar.',
      },
    },
    interlude: {
      days: 'Months later',
      line: 'Mr President, Senghor’s plan has reached Lisbon. Spínola waits for an answer.',
    },
  },
  t28_cerco: {
    title: 'The Siege',
    eyebrow: 'Lisbon · 1973',
    dateLabel: '1973',
    blocks: [
      '1973. On 20 January, Amílcar Cabral is assassinated in Conakry. In July, the British newspaper The Times publishes the missionaries’ reports on Wiriyamu. On 24 September, Guinea-Bissau declares independence unilaterally. In October, the oil shock shakes the economy.',
      'Decree 353/73 of 13 July allows officers of the Special Officers Cadre (Q.E.O.) to enter the permanent cadre, threatening the captains. In September, 136 captains and subaltern officers meet at Alcáçovas. The Captains’ Movement is born.',
      'The Government can correct the injustice of the military career, repress the captains or deny Wiriyamu. Each path changes what remains of the regime.',
    ],
    choices: {
      reformar_carreira: {
        label: 'Correct the captains’ career grievance and open an inquiry into the Wiriyamu reports.',
        outcome:
          'The decree is revised and the captains breathe; the inquiry into Wiriyamu is announced aloud. The hardliners speak of betrayal; in Lisbon, officers begin to believe that the Government still listens to them.',
      },
      reprimir: {
        label: 'Repress the Captains’ Movement: arrests and transfers.',
        outcome:
          'PIDE receives lists of captains and some are transferred to the three fronts. Those who remain in Lisbon shut themselves in silence. The regime looks stronger — and the barracks, more dangerous.',
      },
      negar: {
        label: 'Deny everything: Wiriyamu is a foreign campaign against Portugal.',
        outcome:
          'The pro-government press speaks of slander and a foreign campaign. In London and Geneva, the missionaries are heard; in Lisbon, the word Wiriyamu enters PIDE’s files and street conversations.',
      },
    },
    interlude: {
      days: 'Months later',
      line: 'Mr President, the captains are meeting in Alcáçovas. The news from Wiriyamu has crossed the border.',
    },
  },
  t29_abril: {
    title: '25 April',
    eyebrow: 'Lisbon · 1974',
    dateLabel: '1974',
    blocks: [
      '1974. In February, Spínola’s “Portugal and the Future” calls the military solution into question. In March, Costa Gomes and Spínola are dismissed; the Captains’ Movement widens. On 25 April, the MFA columns take to the streets and the Government falls in Lisbon without much resistance.',
      'COMMUNIQUÉ OF THE ARMED FORCES MOVEMENT — “The Armed Forces Movement, in fulfilment of its programme, hands power to the National Salvation Junta. The outgoing Government remains responsible for the acts committed up to today.”',
      'On 27 July, Law 7/74 recognises the provinces’ right to self-determination and independence. Algiers (26 August) and Lusaka (7 September) negotiate with the PAIGC and FRELIMO. The country enters a revolution that no one knows where it will end.',
    ],
    choices: {
      entrega: {
        label: 'Hand power to the MFA and negotiate decolonisation.',
        outcome:
          'The Government hands over power without resisting. The National Salvation Junta opens negotiations with the PAIGC and FRELIMO; decolonisation is carried out in Algiers and Lusaka. It is 25 April that History will remember.',
      },
      acordo: {
        label: 'Sign a negotiated agreement with the movements, with a ceasefire and self-determination.',
        outcome:
          'If the contacts of recent years have borne fruit, the country reaches 1974 with an open negotiating table: ceasefire, autonomy and independence in stages. If they have not, the agreement is a dead letter and April does the rest.',
      },
      eleicoes: {
        label: 'Call free elections and a Constituent Assembly.',
        outcome:
          'The Government calls free elections and a Constituent Assembly. If the reforms of recent years have taken root, it is democracy that arrives in 1974; if not, the street and the barracks decide for it.',
      },
      resistir: {
        label: 'Resist with loyal forces: call on the generals and defend the State.',
        outcome:
          'The Government calls on the loyal generals and orders the streets closed. If the Army still obeys and the regime has strength, Portugal remains in the hands of those who have always governed it; if not, it is the military who take the Palace in the name of order.',
      },
    },
    interlude: {
      days: 'After April',
      line: 'Mr President, the MFA columns are in the streets of Lisbon. The Government has fallen.',
    },
  },
  p30_junta: {
    title: 'The National Salvation Junta',
    eyebrow: 'Palace of São Bento · May 1974',
    dateLabel: 'Lisbon, after 25 April',
    blocks: [
      'On 25 April 1974, the Armed Forces Movement brought down the Estado Novo in a few hours. The streets of Lisbon fill with people with carnations in the soldiers’ rifles; political prisoners leave Caxias; censorship ends. Power now lies in the hands of the National Salvation Junta and of a general whom the country learned to admire in the newspapers: António de Spínola.',
      'The first Provisional Government is negotiated within days. The PS, the PPD, the PCP and the MFA jostle for ministries; Spínola wants a strong presidency and a moderate Government; the left wants the Communist Party inside the executive and immediate decolonisation.',
      'Mr President, the revolution has won in Lisbon, but the country is not Lisbon alone. If the Government is born weak or partisan, the barracks and the street will bring it down within a few weeks.',
      'The shape of the Government will decide the confidence of the parties, the military and the Church. The moment calls for a founding choice.',
    ],
    choices: {
      governo_amplo: {
        label: 'Broad Government, with the PCP, PS, PPD and MDP.',
        outcome:
          'The provisional Government takes office with ministers from the PCP, PS, PPD and MDP. In Lisbon, workers applaud; the moderate barracks and the Catholic press speak of a “faction government”. The revolution gains social support and enemies inside the State itself.',
      },
      governo_moderado: {
        label: 'Moderate Government, without the PCP, with Spínola and the right.',
        outcome:
          'The Government takes office without communist ministers and with moderate military officers in key posts. The centre and the Church breathe; in the factories and neighbourhoods, the PCP and the radical left speak of “traitors to April”. The revolution has two Governments: that of São Bento and that of the streets.',
      },
      governo_militar: {
        label: 'Government led by the MFA, under direct supervision of the Junta.',
        outcome:
          'The Government is born under military tutelage: MFA officers in the ministries, the parties in the background. The Junta rules by communiqué and within a few weeks politics turns into conspiracy between captains and generals. Many Portuguese begin to ask when they will be able to vote.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the Provisional Government has been formed. The parties and the barracks are already counting the places allotted to them.',
    },
  },
  p30_majoria_silencio: {
    title: 'The silent majority',
    eyebrow: 'Belém Palace · 28 September 1974',
    dateLabel: 'The “silent majority”',
    blocks: [
      'Spínola appeals to the “silent majority”: he says the country is tired of demonstrations, strikes and slogans, and invites the Portuguese to gather in Lisbon in support of his presidency. The left-wing parties and the MFA respond with barricades in the streets; Spínola’s demonstrators cannot reach the centre.',
      'Behind the scenes, there is talk of a show of force with generals loyal to the President. The National Salvation Junta and MFA officers weigh their support: either Spínola prevails or he is replaced by Costa Gomes. The country is two steps away from an open political crisis.',
      'I am not against freedom: I am against the country being governed by the street. If this Government does not let me use the powers the Junta gave me, then someone tell me who rules Portugal.',
      'The cabinet braces for the longest night since April. The answer it gives will decide who leaves Belém Palace and who governs.',
    ],
    choices: {
      apoiar_spinola: {
        label: 'Support recentralising power in Spínola’s Presidency.',
        outcome:
          'Spínola remains in Belém with reinforced powers and the left is pushed out of the institutions. The Catholic right and the notables breathe, but the factories and neighbourhoods occupy themselves in protest; the street and the President face each other like two armies. The revolution continues — it just no longer passes through the Palace.',
      },
      defender_mfa: {
        label: 'Defend the MFA and the barricades of the left against Spínola.',
        outcome:
          'Spínola is isolated and resigns in the following days; Costa Gomes assumes the Presidency of the Republic. The MFA emerges stronger, the left-wing parties and radical military feel they own April; the right and part of the centre speak of a left-wing coup and begin to organise.',
      },
      compromisso_belém: {
        label: 'Negotiate an institutional exit: Spínola resigns, Costa Gomes presides.',
        outcome:
          'Spínola resigns from the Presidency on 30 September; Costa Gomes, an officer respected across all quarters of the MFA, takes office. The crisis closes without shots and without clear winners. Left and right continue to distrust each other — but the country has gained a few weeks to breathe.',
      },
    },
    interlude: {
      days: 'The following morning',
      line: 'Mr President, Belém woke to barricades and demonstrators. President Spínola wants to speak to you before noon.',
    },
  },
  p31_onze_marco: {
    title: '11 March',
    eyebrow: 'Light Artillery Regiment 1 · 11 March 1975',
    dateLabel: 'Lisbon, early hours of 11 March',
    blocks: [
      'In the early hours of 11 March, paratroopers and soldiers linked to Spínola attack RAL 1 and attempt to seize power. The operation fails: MFA officers react, the paratroopers split, and Spínola flees to Spain by aeroplane. Within a few hours the country knows that the military right attempted a coup — and lost.',
      'The response of the left is immediate: demonstrations, factory occupations, demands for nationalisation. On 14 March, the Government nationalises the banks (Decree-Law 132-A/75) and creates the Council of the Revolution (Law 5/75). The MFA concentrates powers; Vasco Gonçalves and the radical wing gain strength; moderates and the Church watch what is happening with alarm.',
      'Mr President, the people and the MFA have saved the revolution from a fascist coup. It would be a shame to stop now: those who conspired against the people cannot go on running the banks, the land and the factories.',
      'The Government can choose between nationalising and radicalising, moderating the process, or handing security to the revolutionary military. The answer defines whether March is the beginning or the end of the PREC.',
    ],
    choices: {
      nacionalizar: {
        label: 'Answer the coup with the nationalisation of the banks and the Council of the Revolution.',
        outcome:
          'The banks and insurance companies pass to the State; the Council of the Revolution concentrates the supervision of the Constitution. The left speaks of a historic victory; employers, the Church and moderate military speak of forced socialisation. The revolution changes gear — and those who only wanted to democratise the country can no longer stop it.',
      },
      moderar_11_marco: {
        label: 'Contain radicalisation: limited nationalisations and a democratic front.',
        outcome:
          'The Government nationalises only strategic areas and keeps a broad front with the parties of the Constituent Assembly. The radical left cries betrayal; the centre and moderate military gain ground. The summer will be just as hot, but the revolution still has a pluralist direction.',
      },
      militarizar_11_marco: {
        label: 'Hand security to the revolutionary military wing and COPCON.',
        outcome:
          'Otelo and COPCON take control of the streets and workers’ commissions arm themselves. The moderate parties lose power; the Church denounces a “left-wing military dictatorship”; conservative military and retornados take refuge in clandestinity. The State is divided into forces each calls its own.',
      },
    },
    interlude: {
      days: 'Two days later',
      line: 'Mr President, RAL 1 held out and Spínola fled to Spain. The country is asking how far we are going with the nationalisations.',
    },
  },
  p31_pacto_eleicoes: {
    title: 'The Pact and the elections',
    eyebrow: 'Belém Palace · April 1975',
    dateLabel: 'The MFA–Parties Pact and the election',
    blocks: [
      'On 11 April 1975, the MFA and the main parties discuss a pact that would subject the future Constitution to the conquests of April and guarantee free elections for the Constituent Assembly on 25 April. The parties prepare their lists; the PCP, the PS, the PPD and the CDS fill the streets with posters; but the radical wing of the MFA still distrusts “bourgeois elections”.',
      'The planned campaign is quick and enthusiastic: for the first time in fifty years, the Portuguese could freely choose their deputies. However, some propose postponing the vote and replacing it with popular assemblies, and others want to hold the Constituent Assembly without any pact with the military.',
      'Mr President, let the people vote. If the MFA and the parties believe in the freedom they proclaim, 25 April 1975 will be the test — and the people will know how to reward them with their confidence.',
      'The Government decides whether the pact applies, whether the vote is held without it, or whether the elections are postponed. The choice will echo in every ballot box — and in every barracks.',
    ],
    choices: {
      pacto_eleicoes: {
        label: 'Sign the MFA–Parties Pact and hold the elections of 25 April.',
        outcome:
          'The Pact is signed and the Constituent Assembly is elected freely on 25 April. The moderate left, the centre and the right claim victory; the radical wing of the MFA speaks of “bourgeois legality”. But the country now has an Assembly to talk to — and the democratic world recognises Portugal.',
      },
      eleicoes_sem_pacto: {
        label: 'Hold free elections without a pact with the MFA.',
        outcome:
          'The elections take place freely, but the MFA does not accept limiting in advance the powers of the future Constituent Assembly. For weeks, nobody knows whether the Government will respect the vote or whether the military will reinterpret it. The popular will is freer — and more fragile.',
      },
      adiar_eleicoes: {
        label: 'Postpone the elections and convene popular assemblies.',
        outcome:
          'The elections are postponed “until the people are mature”; workers’ and soldiers’ commissions organise assemblies. The revolutionary left applauds; the PS, the PPD, the CDS and the Church denounce a coup. The United States and Europe speak of people’s democracy; in Lisbon, people begin counting who has weapons.',
      },
    },
    interlude: {
      days: 'A few days later',
      line: 'Mr President, the posters are already in the streets. Mário Soares wants to know whether the elections will really take place on 25 April.',
    },
  },
  p32_constituinte: {
    title: 'The Constituent Assembly and the mandate',
    eyebrow: 'Lisbon · April 1975',
    dateLabel: 'The vote and representation',
    blocks: [
      'In April 1975, the country prepares for the vote for the Constituent Assembly and the future of the executive. The campaign fills the streets with posters; in the factories, the barracks and the parishes people argue over whether the ballot of 25 April will take place and who will come out of it.',
      'On 25 April 1975, 91.7% of Portuguese voters go to the polls — the highest turnout ever. The PS is the most voted party, with 37.9%; the PPD obtains 26.4%, the PCP 12.5%, the CDS 7.6%. The result gives no majority to anyone and contradicts all those who said the country was communist or reactionary.',
      'The Constituent Assembly opens in June. The PS claims the mandate to form a Government; the executive remains provisional. The MFA and the PCP recall that the ballot box does not erase the conquests of April; the centre-right parties demand that the result be respected without tutelage. In the streets, the radical left speaks of “bourgeois democracy” and the Catholic right of “betrayal by the ballot box”.',
      'Because the elections of 25 April 1975 were postponed, there is no electoral result to recognise. The popular assemblies take over the discussion of the mandate and the Constituent Assembly; the executive remains provisional and the calendar of the constitutional Government will have to be revised.',
      'Mr President, 91.7% of the Portuguese voted. Anyone who wants to govern against this result will have to explain why they asked for the vote. Our mandate is clear: freedom, bread and democracy.',
      'The Government can prioritise the vote, share power with the MFA and the PCP, or accelerate social reforms with popular legitimacy. Each road opens a different path to the Constituent Assembly and to the constitutional Government; the Government’s choice will decide which one prevails.',
    ],
    choices: {
      respeitar_urnas: {
        label: 'Prioritise the vote and recognise a democratic mandate.',
        outcome:
          'The Government prioritises the vote and opens talks with the democratic parties. If the elections take place, the mandate of the most voted party is recognised; if they were postponed, the priority is to reconstitute a legitimate Constituent Assembly. The executive remains provisional and the formation of the constitutional Government depends on the electoral calendar.',
      },
      partilhar_poder: {
        label: 'Share power with the MFA and the PCP.',
        outcome:
          'The Government includes MFA officers and communists in the institutional solution. The left stays inside the institutions; the democratic parties denounce a decision without a clear mandate. If there was a vote, the result is invoked in dispute; if the elections were postponed, this composition cannot be presented as the expression of a vote.',
      },
      aprofundar_revolucao: {
        label: 'Accelerate social reforms with popular legitimacy.',
        outcome:
          'The Government launches nationalisations and agrarian reform without waiting for the Constitution, presenting them as a response to popular will. If there was a vote, it invokes the ballot; if the elections were postponed, it seeks legitimacy in the assemblies. The centre applauds democracy and is alarmed by the haste; the left criticises the slowness; the right speaks of a “Chilean road to communism”.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the question of the vote and the mandate remains unresolved. The executive awaits instructions for the Constituent Assembly and for the Government’s calendar.',
    },
  },
  p32_descolonizacao: {
    title: 'The return',
    eyebrow: 'Lisbon quays · June–July 1975',
    dateLabel: 'The return',
    blocks: [
      'The negotiations in Algiers and Lusaka opened a calendar of independence: Mozambique on 25 June, Cape Verde on 5 July and São Tomé and Príncipe on 12 July; Angola prepares for 11 November. At Lisbon’s airports and quays, families born in Africa disembark: officials, traders, teachers and children who have never seen Portugal.',
      'The Government retained the overseas provinces until there were guarantees for the Portuguese, and the war continues. The planes and ships arriving in Lisbon bring families from different trajectories: there are retornados from territories already independent and others fleeing zones still in conflict. Nobody can declare decolonisation completed.',
      'Consultation with the populations was chosen before negotiating, but it did not produce a commonly accepted calendar. There are proclamations of independence, disputes yet to be resolved and families fleeing war zones. Decolonisation remains contested and incomplete; retornados of different trajectories arrive at the quays of Lisbon.',
      'The calendar of decolonisation remains open. At Lisbon’s airports and quays, families born in Africa disembark every day: officials, traders, teachers and children who have never seen Portugal.',
      'Estimates speak of hundreds of thousands of retornados — and they keep arriving. Many have lost home and job; some bring what they could; others arrive with nothing. The country, which still does not know quite what regime it will have, must decide how to receive them.',
      'Mr President, we ask not for charity: we ask for a roof, work and respect. We fought, we built, and now we are strangers in our own land. What the Government does for us will say what the Portugal of April is.',
      'A national reception plan costs money and patience; screening centres and camps keep order but humiliate; leaving everything to families and to the misericórdias is the easiest — and the one that marks a generation most.',
    ],
    choices: {
      integrar: {
        label: 'National reception and integration plan.',
        outcome:
          'The Government creates reception centres, provisional documents and work programmes. Municipal councils and the misericórdias cooperate; schools receive thousands of children. It is expensive and confusing, but in the streets of Lisbon there are no longer retornado families sleeping rough — and many begin to call Portugal “home” again.',
      },
      aquartelar: {
        label: 'Screening centres and temporary camps under military control.',
        outcome:
          'The retornados pass through screening centres and provisional camps before being distributed across the country. Order is kept and costs are lower; but images of families behind wire and the bureaucracy of the camps feed the resentment of those who have already lost everything.',
      },
      abandonar: {
        label: 'Leave it to families and the misericórdias to sort out.',
        outcome:
          'The State washes its hands: families, parishes and misericórdias do what they can. Many retornados sleep in boarding houses, garages and relatives’ homes; others leave for France. In the neighbourhoods of the North and the Lisbon outskirts, a resentment begins to grow that radical right-wing groups will capitalise on.',
      },
    },
    interlude: {
      days: 'The following week',
      line: 'Mr President, the planes from Luanda keep arriving. There are families at the airport waiting for a place to sleep.',
    },
  },
  p33_verao_quente: {
    title: 'The Hot Summer',
    eyebrow: 'Oporto, Braga, Famalicão · July–September 1975',
    dateLabel: 'The Hot Summer',
    blocks: [
      'The summer of 1975 is the hottest in Portuguese political memory. In the North and Centre, headquarters of the PCP, the radical left and newspapers are attacked and burned; in Aveiro, Guimarães, Famalicão and Fafe there are deaths. Responsibility is attributed to clandestine anti-communist groups — with no proven single command, but with local convoys, support from parts of the clergy and contacts with foreign countries.',
      'On 10 July the PS and the PPD ministers leave the Fourth Provisional Government. Fonte Luminosa fills with demonstrators on 19 July; Braga holds a huge march against “communism” on 10 August. In the Army, the Document of the Nine (8 August) proposes a pluralist exit; Vasco Gonçalves falls at the end of the month and, in September, the Sixth Provisional Government under Pinheiro de Azevedo takes office.',
      '«The country is divided between the fear of revolution and the fear of reaction. Anyone who wants to govern must choose which fear to fight first — and with what means.» — confidential report of the Presidency of the Republic',
      'The Government can defend democratic legality and protect all parties, impose a state of emergency and occupy the conflict zones militarily, or mobilise workers and the left against “reaction”. The autumn will depend on this choice.',
    ],
    choices: {
      defender_legalidade: {
        label: 'Defend democratic legality and protect all parties.',
        outcome:
          'The Government puts the Guard and the Army to escort party headquarters, condemns the attacks and arrests some of their perpetrators. The violence does not disappear, but the State reaffirms its monopoly of force and law. The left and the centre acknowledge it; the radical right calls it “protection for communism”.',
      },
      estado_sitio: {
        label: 'State of emergency and military occupation of the conflict zones.',
        outcome:
          'A state of emergency is declared in the North and Centre; troops occupy streets and headquarters. The attacks decrease, but mass arrests, arbitrary detentions and abuses by local military poison the relationship between the Government and the populations. Order returns by force; politics remains suspended.',
      },
      mobilizar_esquerda: {
        label: 'Mobilise workers and the left against “reaction”.',
        outcome:
          'Workers’ commissions and left-wing militias organise across the country; they answer attacks with occupations, pickets and violence. The Catholic North and the retornados feel even more besieged; moderate barracks begin to prepare a solution by force. The Hot Summer turns into street war.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, party headquarters are burning in the North and the Government of Vasco Gonçalves is hanging by a thread. The Nine have already circulated their document.',
    },
  },
  p33_25_novembro: {
    title: '25 November',
    eyebrow: 'Monsanto Air Region · 25 November 1975',
    dateLabel: 'Lisbon, the night of 25 November',
    blocks: [
      'On 25 November 1975, about a thousand paratroopers from Tancos occupy the Monsanto Air Region and other air bases. It is an attempted coup by the military left, supported by radical units and COPCON. Costa Gomes declares a state of siege in the Lisbon region and authorises a response; officers of the Group of the Nine prepare their intervention while the radical units assess their support.',
      'For hours, Lisbon fears civil war. Radio stations split, barracks barricade themselves and the parties call for calm. The outcome depends on the Government’s response and the balance of force between moderate officers and the mutineers; in the streets and the barracks, nobody yet knows who will control Lisbon by dawn.',
      'They told us we were going to save the revolution from a right-wing coup. When we realised we were taking air bases against our own chief, the crisis was still undecided. I do not know how this crisis will end; I only know that the officers have to decide quickly.',
      'The Government must choose how to answer 25 November: support the solution of the Group of the Nine and legality; negotiate a political exit with the mutineers; or side with the radical coup.',
    ],
    choices: {
      nove_vitoria: {
        label: 'Support the Group of the Nine and democratic legality.',
        aideLine:
          'Mr President, the officers of the Nine regain control of Lisbon. The paratroopers surrender and COPCON is being dissolved; the Government resumes its functions.',
        outcome:
          '25 November closes the radical PREC. Otelo is removed, COPCON is dissolved, the Government resumes its functions and the road to the 1976 Constitution stands open. The revolutionary left accuses the Nine of a moderate coup; the majority of the country, weary of violence, breathes. Portugal can now choose between pluralist democracy and new authoritarian temptations.',
      },
      negociar_25: {
        label: 'Negotiate a political exit with the mutineers, without winners.',
        aideLine:
          'Mr President, the Government is negotiating the surrender of the paratroopers. There are no clear winners: COPCON and the radical units keep influence and the agreement remains fragile.',
        outcome:
          'The Government negotiates the surrender of the paratroopers in exchange for guarantees for the radical military. Bloodshed is avoided, but nobody is truly defeated: COPCON and the radical units keep influence, the moderates distrust, and the country is left with a fragile agreement that pushes the decision to the Constituent Assembly.',
      },
      apoiar_radicais: {
        label: 'Support the radical military and the revolution against the Nine.',
        aideLine:
          'Mr President, the Government sided with the mutineers. Otelo and COPCON retain the lead, moderate officers have been removed and the Nine do not control Lisbon.',
        outcome:
          'The Government sides with the mutineers and 25 November wins. Otelo and COPCON take the lead; moderate officers are removed and the Group of the Nine dismantled. The country wakes up with a revolutionary power that promises bread and socialism — and with half the Army, the Church and the middle classes against it. Civil war draws closer.',
      },
    },
    interlude: {
      days: 'The following morning',
      line: 'Mr President, the situation at the bases is still being verified. The Government has to decide how to answer 25 November before the crisis closes.',
    },
  },
  p34_constituicao: {
    title: 'The Constitution',
    eyebrow: 'Palace of São Bento · April 1976',
    dateLabel: 'The constitutional text and the future of the Government',
    blocks: [
      'April 1976. The Constitution stands at the centre of Portuguese politics: in São Bento, deputies, MFA officers and social movements dispute every article of the text that will give the country a fundamental law. What is decided there will shape the regime that emerges from the PREC and the form of the next Government.',
      'On 2 April 1976, the Constituent Assembly, elected on 25 April 1975, meets for the final vote on the constitutional text. After a year of debate, deputies of every party crowd the corridors and accuse one another; the country waits for the decisive moment of the legislature.',
      'Because the elections of 1975 were postponed, there is no Constituent Assembly elected in that ballot. The constitutional text is discussed by parties, movements and popular assemblies; no approval can invoke a vote the country never cast.',
      'Three readings contest the text: a pact between parties and Army enshrining pluralist democracy and the conquests of April; a programme of transition to socialism subjecting property to popular power; or a conservative revision to halt nationalisations and agrarian reform.',
      'Without an elected Constituent Assembly, the text remains under debate between three readings: a pact between parties and Army, a programme of transition to socialism, or a conservative brake on nationalisations and agrarian reform.',
      'Mr President of the Assembly, the country expects a fundamental law that serves everyone, not a faction. If we keep it, Portugal will have democracy; if we use it as a trench, we will once again be ruled by revolution or by order.',
      'The Government prepares its position on the text and the future of the executive. The executive remains provisional and the legislative elections are set for 25 April; if the vote takes place, the First Constitutional Government will only take office after the ballot, on 23 July 1976.',
    ],
    choices: {
      constituicao_compromisso: {
        label: 'Defend the compromise text: pluralist democracy and the conquests of April.',
        outcome:
          'The Government defends a compromise text between pluralist democracy and the conquests of April. If the Constituent Assembly was elected, the text is approved as a national pact; if the elections were postponed, it makes public the need to reconstitute representation and the text remains under debate. The PS, the PPD and the CDS can recognise its legitimacy; the PCP and the radical military disagree about the scope of the text.',
      },
      constituicao_revolucionaria: {
        label: 'Impose a Constitution of transition to socialism.',
        outcome:
          'The Government imposes a text of transition to socialism and enshrines popular power. If the Constituent Assembly was elected, the text is approved as a programme of transition; if the elections were postponed, the transition is discussed in the assemblies. The radical left celebrates; the centre and the right denounce a party Constitution; Western chancelleries turn off the tap.',
      },
      constituicao_revisao: {
        label: 'Revise the text to halt nationalisations and agrarian reform.',
        outcome:
          'The Government revises the text to return property and limit nationalisations and agrarian reform. If the Constituent Assembly was elected, the revision is approved and the Constitution is born with a war of legitimacy inside it; if the elections were postponed, the revision is limited to institutional debate. The Church and the retornados applaud; the left speaks of a constitutional coup and the PCP leaves the Assembly.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the text of the Constitution remains under discussion. There is still to decide how to apply it and when the constitutional Government will take office; if the April elections go ahead, the First Constitutional Government will only be installed in July, on 23 July 1976.',
    },
  },
  p34_eleicoes_1976: {
    title: '25 April 1976',
    eyebrow: 'Lisbon · 25 April 1976',
    dateLabel: 'The date of the vote and the institutional future',
    blocks: [
      'On 25 April 1976, the country reaches the decisive moment of the cycle opened in 1961. The executive remains provisional and the date of the vote has become the centre of political life: in Lisbon, parties, barracks and streets argue over whether the ballot will decide the Government or power will remain above it.',
      'The date of 25 April 1976 is set for the first free legislative elections in fifty years. Parties prepare lists and rallies; the retornados queue to register; women sign up en masse. The PS, the PPD, the CDS and the PCP contest every vote, but in party offices and barracks nobody forgets that the result will only stand if those who hold the weapons accept it.',
      'Because the elections of 1975 were postponed, on 25 April 1976 there is no ballot box: the country debates how to reconstitute national representation. The executive remains provisional and the calendar of the constitutional Government will have to be revised.',
      'The Council of the Revolution keeps powers of veto, moderate and radical officers continue to compete for influence, and some propose a strong President to “put order” in the country. The ballot box will speak in April — the question is whether the Government born of it will be able to govern, or remain under the tutelage of those who hold the weapons.',
      'Without elections in 1975, no party can claim a mandate the ballot box never gave; the executive remains provisional and democracy will depend on the decision the country manages to build.',
      'Mr President, my sword is at the service of the Constitution and of the popular vote. An Army that respects itself does not govern: it guarantees that a Government arising from a valid vote can govern. If so, Portugal will have a democracy; if not, it will have only another form of authoritarianism.',
      'The Government decides how to close the cycle opened in 1961: prioritising the vote, keeping military tutelage, or strengthening the Presidency and the power of the barracks. The country will learn whether the next executive is born of the ballot box or of the gun.',
    ],
    choices: {
      eleicoes_1976: {
        label: 'Accept the elections and hand the Government to the winner.',
        outcome:
          'The Government opens the way to the vote and agrees to hand power to the winner. If the elections take place, the PS comes first with a relative majority, the PPD, the CDS and the PCP enter Parliament and, on 27 June, Ramalho Eanes is elected President of the Republic; on 23 July 1976, Mário Soares takes over as head of the First Constitutional Government. The Council of the Revolution loses powers and democracy, still fragile, comes to depend on the application of institutions. If the country descends into civil war, that Government will be born without authority over half the territory. If the elections were postponed, the priority is to set a valid calendar, without treating a government as formed on the basis of a nonexistent vote.',
      },
      tutela_militar: {
        label: 'Keep the Council of the Revolution as tutor of the Government.',
        outcome:
          'The Government tries to keep the Council of the Revolution as tutor of the executive. If there are elections, the vote will be limited by powers of veto and dismissal of ministers; if they were postponed, tutelage applies to the provisional executive. The left tolerates it; the centre and the right speak of a “façade democracy”.',
      },
      presidente_forte_1976: {
        label: 'Strengthen the Presidency and military power to “stabilise” the country.',
        outcome:
          'The President of the Republic receives exceptional powers and governs with a militarised executive. If there is a valid vote, the parties know that the last word may remain in Belém; if the vote is postponed, the regime becomes even more tutelary. Order returns to the streets, but part of the country will never forgive this solution.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, the calendar of the vote and the form of the Government are still to be decided.',
    },
  },
  priv_t0: {
    title: 'The house at São Bento',
    eyebrow: 'Residence of São Bento · After midnight',
    dateLabel: 'April 1961',
    blocks: [
      'April 1961. It is past midnight when the President of the Council comes home to the residence at São Bento. The house is small for the office: few lights on, the smell of wax and of the soup left waiting.',
      '“Your Excellency has not had dinner. I kept the soup on the stove and laid the table in the kitchen, which is warmer than the drawing room. If you like, I will call Dr. Antero — he rang twice tonight.”',
      'On the office desk three bundles of papers await. Beside them, an empty chair and the portrait of his mother, which he never ordered taken down.',
    ],
    choices: {
      cozinha: {
        label: 'Have the soup for dinner in the kitchen, listening to D. Emília tell the news from the street.',
        outcome:
          'D. Emília sits down opposite him, hands folded in her lap, and talks of the neighbours, the baker, the grandson called up for the army. Salazar listens to the end without interrupting. When he rises, he carries something rare with him: an hour in which nobody asked him for anything.',
      },
      gabinete: {
        label: 'Withdraw to the study and work through the three bundles until dawn.',
        outcome:
          'The light in the study stays on until three in the morning. The papers go out signed and without a single fold; by seven the President of the Council is already on his feet. D. Emília finds the soup bowl untouched and says nothing.',
      },
      convidar: {
        label: 'Have D. Emília summon Dr. Antero and dine together at the table in the drawing room.',
        outcome:
          'Dr. Antero arrives in a raincoat, with the instrument case he has not opened since his Coimbra days. They eat soup and cheese, talk of dead professors and of former pupils who grew rich. For an hour neither mentions Angola.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, the residence fell quiet in the small hours. Dr. Vasconcelos asks whether he may come in at nine with the first bundle.',
    },
  },
  priv_t1: {
    title: 'Dr. Antero’s coffee',
    eyebrow: 'Residence of São Bento · The doctor’s visit',
    dateLabel: 'May 1961',
    blocks: [
      'May 1961. Dr. Antero Guedes, physician and old friend from Coimbra, turns up at São Bento uninvited, his leather case under his arm. D. Emília lets him in before asking leave.',
      '“Your Excellency may send me away, but first let me listen to that heart. You are sixty-two, not thirty. And do not tell me the Fatherland cannot wait ten minutes.”',
      'The kitchen table now has two cups, not one. D. Emília has kept the habit of putting out the linen cloth on Thursdays.',
      'D. Emília tells the doctor, in a low voice, that the study light was still on at three. Dr. Antero makes no comment; he opens his case.',
      'Dr. Antero notices that the drawing-room chair has been out of place since the supper a week earlier. He says nothing; he sets his hat down on it.',
    ],
    choices: {
      caminhada: {
        label: 'Take his advice: go for a walk with him at dawn through the Baixa.',
        outcome:
          'The two of them leave at six in the morning, hats and coats on, like two retired schoolmasters. Dr. Antero talks of the market, the church works, the price of oranges. Salazar takes a deep breath as they reach the Terreiro do Paço. A guard recognises him and salutes; he returns the salute as though it were the most natural thing in the world.',
      },
      trabalho: {
        label: 'Return to the study after the examination: a dispatch is waiting.',
        outcome:
          'The examination lasts six minutes. Dr. Antero puts away his stethoscope slowly, like a man putting away an objection. At the door he tells D. Emília: “Make him soup; it is the only medicine he accepts.”',
      },
      volta_carro: {
        label: 'Ask Mr Rebelo to take him for a drive to the outskirts of Lisbon on Sunday.',
        outcome:
          'The following Sunday the car leaves São Bento without escort. In the market gardens on the outskirts, men and women stop work to watch the President of the Council go by. Salazar has the car stopped twice: he asks the price of cabbages and the name of a young man going to Angola with the next draft.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero left word that your blood pressure is fifty per cent higher than it should be. He says it is not a medical opinion: it is a threat.',
    },
  },
  priv_t2: {
    title: 'The chair at the table',
    eyebrow: 'Residence of São Bento · The silence after Goa',
    dateLabel: 'December 1961',
    blocks: [
      'December 1961. After Goa, the President of the Council comes home earlier than is his custom. There are three places set at the dining-room table, but D. Emília knows only one will be used.',
      'Since the walk at dawn, D. Emília has taken to putting a vase with a flower from the market on the table. Nobody ordered it; nobody forbade it.',
      '“Your Excellency need say nothing tonight. Dr. Antero is in the kitchen drinking his coffee; if you wish, he will come in. If not, I will tell him you are already asleep.”',
      'Goa was lost in thirty-six hours. In Lisbon people speak of treason, of shame, of an old Government. At São Bento the house is exactly the size of one man’s silence.',
    ],
    choices: {
      falar_goa: {
        label: 'Have Dr. Antero come in and say aloud what he thinks of the fall of Goa.',
        outcome:
          'Dr. Antero listens for twenty minutes without interrupting. When Salazar falls silent, he says only: “No dictatorship lasts for ever, António, but tonight your grief is real.” It is the first time in years that anyone has called him by his name.',
      },
      escrever: {
        label: 'Stay alone and write until morning the speech explaining Goa to the country.',
        outcome:
          'He fills four pages in small, straight handwriting. At five in the morning D. Emília finds him with the pen in his hand and his eyes red; she brings him a bowl of hot coffee and asks no questions.',
      },
      passeio_noite: {
        label: 'Send for Mr Rebelo and ask him to drive without a destination through the sleeping city.',
        outcome:
          'The car climbs the Areeiro, goes round the Rotunda, comes down to the river. Lisbon is dark and wet. Mr Rebelo does not ask where they are going; after twenty minutes he says only: “If you wish, Mr President, we can still be in time to see the sun rise.”',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the Goa speech is still on the desk. D. Emília sent word that the flower in the vase has been changed.',
    },
  },
  priv_t3: {
    title: 'D. Helena’s letter',
    eyebrow: 'Antechamber of the study · Late afternoon',
    dateLabel: 'February 1962',
    blocks: [
      'February 1962. In the late afternoon, D. Helena de Sousa, secretary to the President of the Council, asks leave to speak with him. She carries a letter in her hand, already opened, and her eyes show nights of poor sleep.',
      '“Mr President, my mother has fallen ill in Coimbra and the doctor says it is serious. I would ask you for a week — perhaps two. I have left everything in order in the files and D. Emília has offered to answer the telephone for me.”',
      'D. Helena knows the answer may not depend only on the rules of the Service. She has seen him at the kitchen table and knows there is a man beneath the President.',
    ],
    choices: {
      semana: {
        label: 'Grant her the two weeks and have the car take her to the station.',
        outcome:
          'D. Helena leaves for Coimbra on the night train, with a basket of fruit D. Emília prepared without being asked. She writes three days later: her mother is over the crisis. In the letter she adds a sentence outside protocol: “The President was very kind to me.”',
      },
      dias: {
        label: 'Grant her three days and ask her to return once her mother is treated.',
        outcome:
          'D. Helena is back on the fifth day, pale but composed, and takes up the files without a complaint. Her mother stayed convalescing at an aunt’s house. As she pours the tea, D. Emília remarks that not every employer knows how to count to three.',
      },
      recusar: {
        label: 'Refuse: there are urgent matters and the secretary is irreplaceable.',
        outcome:
          'D. Helena thanks him, closes the letter and returns to her place. She works late, as always. For weeks the letters she hands him are impeccably written — and without a single word too many.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, the files are in order, with or without D. Helena. Dr. Antero telephoned to ask whether Your Excellency has been sleeping.',
    },
  },
  priv_t4: {
    title: 'Mr Rebelo’s last service',
    eyebrow: 'Courtyard of São Bento · The car at a standstill',
    dateLabel: 'August 1962',
    blocks: [
      'August 1962. Mr Joaquim Rebelo, driver to the President of the Council for almost thirty years, parks the car at the door of São Bento and, against his custom, does not get out at once to open the door.',
      '“Mr President, I have done my sums this week. I am fifty-eight and my hands are no longer what they were. I would ask you to hand the wheel to someone else and let me go back home to Vila Franca. It is not illness, nor a complaint: it is age.”',
      'Since the night they drove without destination after Goa, Mr Rebelo has kept a map of Lisbon’s streets under the car mat. He shows it now, folded in four, like a man returning something borrowed.',
    ],
    choices: {
      despedida: {
        label: 'Accept his request and give him a farewell dinner with D. Emília and Dr. Antero.',
        outcome:
          'On the night of the farewell the kitchen table has four places. Mr Rebelo tells stories of journeys he had never told, and Dr. Antero laughs until he coughs. As he leaves, the driver places on the table a map of Lisbon’s streets, folded in four. Salazar keeps it in the top drawer.',
      },
      substituir: {
        label: 'Thank him for his service and send for a replacement that same week.',
        outcome:
          'Mr Rebelo hands over the keys on Monday and leaves for Vila Franca without ceremony. The replacement is punctual, discreet and says nothing. D. Emília says the house has been quieter since Mr Rebelo went away.',
      },
      poucos_anos: {
        label: 'Ask him to stay two more years and choose his own apprentice.',
        outcome:
          'Mr Rebelo agrees, on condition that he choose the boy who washes his car on Sundays. For weeks the two drive all over Lisbon, the old man teaching the lad the new streets.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, the car is washed and at the door. Mr Rebelo asks whether the map is still in the drawer.',
    },
  },
  priv_t5: {
    title: 'The last supper of the year',
    eyebrow: 'Residence of São Bento · Last night of the year',
    dateLabel: 'December 1962',
    blocks: [
      'December 1962. The last day of the year has come. In the city there are bells and fireworks; at São Bento, D. Emília has laid the kitchen table with the best cloth and asked whether it was to be for four or for one.',
      'Mr Rebelo’s place is taken by Dr. Antero, who came from the Fundão on purpose and brought a bottle of Dão wine.',
      'Mr Rebelo’s place was left empty. D. Emília set a lit candle there, “for the year to come”, she said, and explained no further.',
      '“Your Excellency’s birthday is in April, but tonight the year is ending. If you wish, I will serve supper; if not, I will put everything away and warm it up tomorrow.”',
      'Outside, the country prepares another year of war. Inside, the house is the size of a table and three people.',
    ],
    choices: {
      ceia: {
        label: 'Have supper with the whole household and stay at the table past midnight.',
        outcome:
          'They eat salt cod, sweet rice and mountain cheese. At midnight D. Emília opens the window to hear the bells; Dr. Antero proposes a quiet toast — “to the year that ends, António” — and nobody dares spoil it with politics.',
      },
      trabalhar: {
        label: 'Supper quickly and go back to the study: the new year begins with the Budget.',
        outcome:
          'Salazar eats a bowl of soup and shuts himself in the study. At half past eleven D. Emília knocks with a slice of sweet rice on a plate, leaves it among the papers and goes out without a word.',
      },
      brinde: {
        label: 'Invite D. Helena and Dr. Vasconcelos as well for a quick New Year toast.',
        outcome:
          'The secretary and the chief of staff arrive at half past eleven, full of ceremony, and leave at a quarter past midnight laughing at a joke D. Emília has told. Salazar sees them all off at the door, as the professor used to after class.',
      },
    },
    interlude: {
      days: 'New Year’s morning',
      line: 'Mr President, the first day of the year is at peace. At São Bento there is a dish of sweet rice on the table and Dr. Antero asks whether Your Excellency would like a game of cards.',
    },
  },
  priv_t6: {
    title: 'The seventy-fourth birthday',
    eyebrow: 'Residence of São Bento · Seventy-four years old',
    dateLabel: 'April 1963',
    blocks: [
      'April 1963. The President of the Council turns seventy-four. D. Emília has put an olive-oil cake with almonds on the kitchen table, and Dr. Antero has turned up with a bottle of Dão wine, uninvited.',
      '“Your Excellency is seventy-four today and still thinks the country cannot get along without you. Let me tell you something as a doctor: the country gets along, but the heart does not forgive. Eat the cake and do not speak of Angola tonight.”',
      '“Mr President, the ministers have already sent their cards up to the study desk. If you wish, I will serve dinner first and you can receive them afterwards. Or receive nobody: that is a right too.”',
    ],
    choices: {
      jantar: {
        label: 'Dine with the two of them at the kitchen table, no telephones or papers.',
        outcome:
          'They eat bean soup, olive-oil cake and cheese. Dr. Antero tells Coimbra stories Salazar has heard twenty times and listens as if they were new. At half past ten D. Emília turns out the kitchen light and nobody mentions Angola.',
      },
      ministros: {
        label: 'Receive the ministers’ congratulations and go back to the papers before lunch.',
        outcome:
          'The ministers file through the study, shake hands and leave a few short sentences. The olive-oil cake stays on the kitchen table between two piles of papers. In the late afternoon D. Emília finds it untouched and covers it with a cloth.',
      },
      trabalhar: {
        label: 'Work late: the Budget does not wait for birthdays.',
        outcome:
          'The study light stays on until one in the morning. Dr. Antero goes back to the Fundão without having eaten the cake; D. Emília keeps him a slice in a tin box, for next year.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero left word that Your Excellency must not forget to sleep. And that the olive-oil cake was meant to be eaten.',
    },
  },
  priv_t7: {
    title: 'The argument in the drawing room',
    eyebrow: 'Residence of São Bento · The argument in the drawing room',
    dateLabel: 'August 1963',
    blocks: [
      'August 1963. The declaration of the 12th is still in the newspapers when Dr. Antero appears at São Bento with a clipping in his coat pocket. D. Emília serves coffee and stays by the door.',
      'Since the birthday dinner, Dr. Antero no longer waits to be invited in.',
      '“Your Excellency said the people could speak at a solemn and public act. If you meant it, good. If it was only for show, worse — because there are people who believed it. And the men who believe are the ones who grow tired afterwards.”',
    ],
    choices: {
      ouvir: {
        label: 'Hear Dr. Antero out, even when he disagrees.',
        outcome:
          'Salazar lets him speak for twenty minutes without interrupting. When the doctor falls silent, he says only: “You are right about one thing: the people are not a decalogue.” Dr. Antero puts the clipping back in his pocket and pours himself more coffee.',
      },
      fechar: {
        label: 'Answer that politics is not discussed at the table.',
        outcome:
          'The reply is curt and final. Dr. Antero folds the clipping, rises and takes his leave with an exaggerated bow. At the door he tells D. Emília: “When he wants a doctor, he knows where I am.”',
      },
      carta: {
        label: 'Write him a letter by hand the next day.',
        outcome:
          'The next morning D. Emília takes to the post an envelope in the small handwriting of the President of the Council. Dr. Antero replies by postcard, two lines: “Received. I shall come to lunch on Sunday. I shall bring the wine.”',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero telephoned. He asks whether Your Excellency is in the mood for an argument — or for a coffee.',
    },
  },
  priv_t8: {
    title: 'Christmas 1963',
    eyebrow: 'Residence of São Bento · Christmas Eve 1963',
    dateLabel: 'December 1963',
    blocks: [
      '24 December 1963. Lisbon dresses up for Christmas. At São Bento, D. Emília has put the best cloth on the kitchen table and Dr. Antero arrived in the late afternoon with a bag of chestnuts.',
      'Since the argument in August, Dr. Antero had telephoned before turning up. Tonight he did not telephone — he knocked at the door as in the old days.',
      '“Your Excellency’s birthday is in April, but tonight is the longest night of the year. Roasting the chestnuts takes half an hour; Midnight Mass is at twelve. Choose whatever does you good.”',
    ],
    choices: {
      mesa: {
        label: 'Sit at the kitchen table and let the others do the talking.',
        outcome:
          'They eat salt cod, chestnuts and sweet rice. Dr. Antero tells stories from the Fundão and D. Emília laughs until her back aches. Salazar listens more than he speaks; when he notices, it is past midnight and nobody has reminded him of the papers.',
      },
      igreja: {
        label: 'Go to Midnight Mass with Dr. Antero and walk home.',
        outcome:
          'The two walk up to São Bento with their collars raised against the cold. Few people in the street recognise them; those who do stop and salute. Salazar returns the salute and asks Dr. Antero whether he still remembers the Latin of his first year.',
      },
      gabinete: {
        label: 'Supper quickly and shut himself in the study: telegrams do not wait for Christmas.',
        outcome:
          'The study light stays on until dawn. On the desk, three telegrams from Bissau and a report from Angola. D. Emília leaves a covered plate at the door; when he lifts the cloth at two in the morning, the salt cod is cold.',
      },
    },
    interlude: {
      days: 'Christmas morning',
      line: 'Mr President, at São Bento there are chestnuts on the table and Dr. Antero has fallen asleep on the sofa. The city woke up at peace.',
    },
  },
  priv_t9: {
    title: 'The seventy-fifth birthday',
    eyebrow: 'Residence of São Bento · Seventy-five years old',
    dateLabel: 'April 1964',
    blocks: [
      'April 1964. The President of the Council turns seventy-five. D. Emília has put an olive-oil cake on the kitchen table, and Dr. Antero has arrived from the Fundão with a bottle of Dão wine and a new story about Coimbra.',
      '“Seventy-five, and Your Excellency still wants to govern the world alone. Let me tell you something: the world is not governed alone, but neither does it let itself be governed. Eat the cake and sleep eight hours tonight.”',
      '“Mr President, the ministers’ cards are already in the study. The kitchen table is laid for three. Tell me what you prefer.”',
    ],
    choices: {
      jantar: {
        label: 'Dine with the two of them at the kitchen table, no telephones or papers.',
        outcome:
          'They eat soup, olive-oil cake and cheese. Dr. Antero tells the new story and D. Emília laughs as São Bento has not heard in a long time. At eleven nobody speaks of war or of the Ministry.',
      },
      ministros: {
        label: 'Receive the ministers’ congratulations and go back to the papers.',
        outcome:
          'The ministers file through the study; Dr. Antero waits in the kitchen with D. Emília, and at five in the afternoon gives up and goes back to the Fundão. The cake stays untouched under a cloth.',
      },
      trabalhar: {
        label: 'Work late: there are three fronts and a Budget to settle.',
        outcome:
          'The study light stays on until one in the morning. D. Emília keeps a slice of cake in a tin box and writes on a slip of paper: “for tomorrow”. Tomorrow it is not eaten.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero left word that Your Excellency is to sleep eight hours tonight. And that the cake was meant to be eaten.',
    },
  },
  priv_t10: {
    title: 'The week without D. Emília',
    eyebrow: 'Residence of São Bento · The week without D. Emília',
    dateLabel: 'August 1964',
    blocks: [
      'August 1964. D. Emília asks leave to spend a week in the Ribatejo, her native countryside, with her sick sister. She has not been away from São Bento in years; she says her niece will stand in for her, and that D. Helena has offered to bring the meals.',
      '“Mr President, it is only one week. My niece knows where everything is and D. Helena will keep an eye on things. If you would rather I did not go, I will not — but my sister is eighty already.”',
      'The house at São Bento is suddenly larger without D. Emília: the long corridors, the silent kitchen, the table laid for a single plate.',
    ],
    choices: {
      ferias: {
        label: 'Give her the week and stay at São Bento with D. Helena bringing the meals.',
        outcome:
          'D. Emília leaves for the Ribatejo with a basket of fruit. The following week D. Helena brings soup every night at half past eight, always with a question about the files to keep the silence out. D. Emília returns with a sprig of rosemary and the smell of the earth on her.',
      },
      adiar: {
        label: 'Ask her to put the journey off until the autumn.',
        outcome:
          'D. Emília nods and goes back to the kitchen. She writes to her sister that she will go only when it is possible; the house stays tidy, warm and mute. For weeks nobody at São Bento speaks of the sick sister — not even she.',
      },
      visitar: {
        label: 'Drive D. Emília to the Ribatejo and have lunch with her family.',
        outcome:
          'The car leaves São Bento one August morning, without escort or press. At the house of D. Emília’s sister there is a vine arbour, roast kid and children who cannot believe who is sitting at the table. Salazar eats twice and in the afternoon plays cards with the brother-in-law.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, D. Emília left the kitchen in order and a list of instructions. D. Helena asks whether she may bring the soup at half past eight.',
    },
  },
  priv_t11: {
    title: 'Christmas 1964',
    eyebrow: 'Residence of São Bento · Christmas Eve 1964',
    dateLabel: 'December 1964',
    blocks: [
      '24 December 1964. Three war fronts, a weary Overseas empire and a country that emigrates. At São Bento, D. Emília has put the best cloth on the kitchen table, and Dr. Antero arrived in the late afternoon with a bag of chestnuts and a bottle of Dão wine.',
      'D. Emília’s family sent a Christmas hamper with cheese, sausage and a home-made cake. The kitchen smells of a family home.',
      '“Your Excellency’s birthday is in April, but tonight is the longest night of the year. The chestnuts take half an hour; Mass is at midnight. And the war can wait for a Christmas Eve supper — it has waited for longer.”',
    ],
    choices: {
      mesa: {
        label: 'Sit at the kitchen table and let the others do the talking.',
        outcome:
          'They eat salt cod, chestnuts and sweet rice. Dr. Antero tells stories from the Fundão and D. Emília laughs until her back aches. Salazar listens more than he speaks; when he notices, it is past midnight and nobody has reminded him of the telegrams.',
      },
      igreja: {
        label: 'Go to Midnight Mass with Dr. Antero and walk home.',
        outcome:
          'The two walk up to São Bento with their collars raised against the cold. Few people in the street recognise them; those who do stop and salute. Salazar asks Dr. Antero whether he still remembers the Latin of his first year.',
      },
      gabinete: {
        label: 'Supper quickly and shut himself in the study: there are reports from three theatres.',
        outcome:
          'The study light stays on until dawn. On the desk, reports from Angola, Guinea and Mozambique. D. Emília leaves a covered plate at the door; when he lifts the cloth at two in the morning, the salt cod is cold.',
      },
    },
    interlude: {
      days: 'Christmas morning',
      line: 'Mr President, at São Bento there are chestnuts on the table and Dr. Antero has fallen asleep on the sofa. The city woke up at peace.',
    },
  },
  priv_t12: {
    title: 'Dr. Antero’s heart',
    eyebrow: 'Residence of São Bento · April 1965',
    dateLabel: 'April 1965',
    blocks: [
      'April 1965. D. Emília comes into the study with a telegram from Fundão: Dr. Antero has suffered a heart attack and is bedridden at home, in the care of the village doctor.',
      '“Mr President, Dr. Antero is seventy-three and lives far from the doctors of Lisbon. His sister asks me to tell you. I have done my duty: I have told you.”',
      'Dr. Antero is one of the few who speak to him by name and without ceremony. At the distance of a telegram, friendship is reduced to a decision: go, send, or telephone.',
    ],
    choices: {
      visitar: {
        label: 'Drive to Fundão to visit him.',
        outcome:
          'The car takes the road to Fundão on an April morning. Dr. Antero is in bed, thinner, his hand cold; seeing Salazar at the door, he tries to sit up and scolds him for the bends in the road. They talk for two hours. On parting, the doctor says: “Go back to Lisbon, António. And eat.”',
      },
      tratamento: {
        label: 'Send the best doctor in Lisbon to Fundão and pay for the treatment.',
        outcome:
          'A doctor from Lisbon takes the first train to Fundão, with instructions to spare no expense. Dr. Antero recovers slowly and sends word that he is grateful — and that there was no need for such a fuss over an old heart.',
      },
      telefonar: {
        label: 'Telephone him and carry on working: there are three fronts and the Government.',
        outcome:
          'The call lasts three minutes. Dr. Antero’s voice is weak; he asks about the dispatches and tells him to get back to work. When he hangs up, Salazar stays for a moment with his hand on the receiver — and then returns to his desk. The letters to Fundão are now written by D. Emília.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero is recovering in Fundão. D. Emília asks whether there is news.',
    },
  },
  priv_t13: {
    title: 'The empty chair',
    eyebrow: 'Residence of São Bento · August 1965',
    dateLabel: 'August 1965',
    blocks: [
      'August 1965. Dr. Antero still cannot travel and the kitchen table at São Bento has an empty chair. D. Emília puts his plate out from habit and then takes it away, saying nothing.',
      'Since the visit to Fundão, a letter from the doctor arrives every week. The handwriting shakes a little, but his opinions remain firm.',
      '“Mr President, Dr. Antero wrote to ask whether you still remember how to play cards. I do not know what to answer him. That is for you to decide.”',
    ],
    choices: {
      fundao: {
        label: 'Spend two days in Fundão at the bedside of his friend.',
        outcome:
          'Salazar reaches Fundão on a hot afternoon and stays two days. They play cards, argue about Coimbra and the price of things, and Dr. Antero tells him what student life was like in 1910. On parting, the doctor walks him to the gate with his cane and says nothing.',
      },
      cartas: {
        label: 'Write to him every week, in his usual handwriting.',
        outcome:
          'Every week D. Emília takes to the post an envelope in the small handwriting of the President of the Council. Dr. Antero replies by postcard, two or three lines: “Received. I am better. Do not work so hard.”',
      },
      rotina: {
        label: 'Return to the usual routine: dispatches do not wait for friends.',
        outcome:
          'The chair stays empty at the kitchen table. D. Emília stops setting his plate. At São Bento, routine closes in on itself, tidy and silent; after a month, nobody speaks of Dr. Antero aloud any more.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, a letter has arrived from Fundão in Dr. Antero’s handwriting. D. Emília has put his chair back at the table.',
    },
  },
  priv_t14: {
    title: 'Christmas 1965',
    eyebrow: 'Residence of São Bento · Christmas night 1965',
    dateLabel: 'December 1965',
    blocks: [
      '24 December 1965. The year closes with three wars, an independent Rhodesia and a country ever more alone. At São Bento, D. Emília has put the best cloth on the kitchen table and Dr. Antero, still with his cane, has arrived from Fundão with a bag of chestnuts.',
      'Dr. Antero had not been to São Bento since August. Tonight he knocked at the door without telephoning, as in the old days.',
      '“Your Excellency’s birthday is in April, but tonight is the longest night of the year. I am seventy-three already and have a cane; you are seventy-six and have three wars. Let us roast the chestnuts and not talk politics.”',
    ],
    choices: {
      mesa: {
        label: 'Sit at the kitchen table and let the others do the talking.',
        outcome:
          'They eat salt cod, chestnuts and sweet rice. Dr. Antero tells stories from Fundão and D. Emília laughs until her back aches. Salazar listens more than he speaks; when he notices, it is past midnight and nobody has reminded him of the telegrams.',
      },
      igreja: {
        label: 'Go to Midnight Mass with Dr. Antero and walk home.',
        outcome:
          'The two walk up to São Bento, the doctor leaning on his cane and on his friend’s arm, collars raised against the cold. In the street, those who recognise them stop and salute. Salazar returns the salute and asks Dr. Antero whether he still remembers first-year Latin.',
      },
      gabinete: {
        label: 'Supper quickly and shut himself in the study: telegrams do not wait for Christmas.',
        outcome:
          'The study light stays on until dawn. On the desk, three telegrams from Mozambique and a report from Guinea. D. Emília leaves a covered plate at the door; when he lifts the cloth at two in the morning, the salt cod is cold.',
      },
    },
    interlude: {
      days: 'Christmas morning',
      line: 'Mr President, the first day of 1966 is at peace. At São Bento there are chestnuts on the table and Dr. Antero has fallen asleep on the sofa.',
    },
  },
  priv_t15: {
    title: 'Seventy-seven years old',
    eyebrow: 'Residence of São Bento · Seventy-seven years old',
    dateLabel: 'April 1966',
    blocks: [
      'April 1966. The President of the Council turns seventy-seven. D. Emília has put an olive-oil cake on the kitchen table and Dr. Antero has come from Fundão with a bottle of Dão wine and a new story.',
      '“Seventy-seven years and three war fronts. Your Excellency does not tire, but the body tires on its own. Eat the cake and sleep eight hours tonight; the war will still be there tomorrow.”',
    ],
    choices: {
      jantar: {
        label: 'Dine with the two of them at the kitchen table, no telephones or dispatches.',
        outcome:
          'They eat soup, olive-oil cake and cheese. Dr. Antero tells the new story and D. Emília laughs. At eleven o’clock, nobody at São Bento speaks of war.',
      },
      ministros: {
        label: 'Receive the ministers’ congratulations and return to the dispatches.',
        outcome:
          'The ministers file through the study; Dr. Antero waits in the kitchen and at five in the afternoon gives up and goes back to Fundão. The cake stays under a cloth.',
      },
      trabalhar: {
        label: 'Work late: there are three fronts and a Budget to close.',
        outcome:
          'The study light stays on until one in the morning. D. Emília keeps a slice of cake in a tin box and writes on a slip of paper: “for tomorrow”.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero left word that Your Excellency is to sleep eight hours tonight.',
    },
  },
  priv_t16: {
    title: 'A week in Fundão',
    eyebrow: 'Residence of São Bento · August 1966',
    dateLabel: 'August 1966',
    blocks: [
      'August 1966. Dr. Antero insists: a week in Fundão, far from telegrams, will do him more good than all the medicines. D. Emília has already packed the suitcase and notified the study.',
      '“Mr President, the car is at the door and the suitcase is packed. If you stay, I will unpack it; but afterwards do not complain when Dr. Antero scolds you.”',
    ],
    choices: {
      fundao: {
        label: 'Go to Fundão for a week, to Dr. Antero’s house.',
        outcome:
          'Salazar spends a week at the doctor’s house, playing cards, taking naps and listening to stories of Coimbra. The mountains are cool; the telephone rings once a day and D. Emília screens the calls.',
      },
      descanso: {
        label: 'Stay at São Bento, but rest between two bundles of dispatches.',
        outcome:
          'Salazar stays at São Bento, reads less and sleeps more. Dr. Antero telephones every night; D. Emília answers for him: “The President is well today, thank you.”',
      },
      trabalho: {
        label: 'There are no holidays: the study stays open all summer.',
        outcome:
          'The study stays open all summer. Dr. Antero goes to Fundão alone and sends a postcard saying that the mountains are fine and his friend is stubborn.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, the suitcase is packed and the car is at the door. The study is in the hands of Dr. Vasconcelos.',
    },
  },
  priv_t17: {
    title: 'Christmas 1966',
    eyebrow: 'Residence of São Bento · Christmas 1966',
    dateLabel: 'December 1966',
    blocks: [
      '24 December 1966. The war enters its sixth winter. At São Bento, D. Emília has put the best cloth on the kitchen table and Dr. Antero has arrived from Fundão with chestnuts and Dão wine.',
      '“Your Excellency’s birthday is in April, but tonight is the longest night of the year. Let us roast the chestnuts and not talk politics.”',
    ],
    choices: {
      mesa: {
        label: 'Sit at the kitchen table and let the others do the talking.',
        outcome:
          'They eat salt cod, chestnuts and sweet rice. Dr. Antero tells stories from Fundão and D. Emília laughs until her back aches. Salazar listens more than he speaks.',
      },
      igreja: {
        label: 'Go to Midnight Mass with Dr. Antero and walk home.',
        outcome:
          'The two walk up to São Bento, collars raised against the cold. In the street, those who recognise them salute.',
      },
      gabinete: {
        label: 'Supper quickly and shut himself in the study: there are three fronts.',
        outcome:
          'The study light stays on until dawn. D. Emília leaves a covered plate at the door; when he lifts the cloth at two in the morning, the salt cod is cold.',
      },
    },
    interlude: {
      days: 'Christmas morning',
      line: 'Mr President, at São Bento there are chestnuts on the table and Dr. Antero has fallen asleep on the sofa.',
    },
  },
  priv_t18: {
    title: 'Seventy-eight years old',
    eyebrow: 'Residence of São Bento · Seventy-eight years old',
    dateLabel: 'April 1967',
    blocks: [
      'April 1967. The President of the Council turns seventy-eight. D. Emília has put the cake on the kitchen table and Dr. Antero has arrived from Fundão with the Dão wine.',
      '“Seventy-eight years, and you still insist on governing alone a country that emigrates. Eat the cake and take a nap; the world can bear a nap.”',
    ],
    choices: {
      jantar: {
        label: 'Dine with the two of them at the kitchen table, no telephones or dispatches.',
        outcome:
          'They eat soup, olive-oil cake and cheese. Dr. Antero tells the story from Fundão and D. Emília laughs. At eleven o’clock, nobody speaks of war.',
      },
      ministros: {
        label: 'Receive the ministers’ congratulations and return to the dispatches.',
        outcome:
          'The ministers file through the study; Dr. Antero waits in the kitchen and goes back to Fundão without waiting for the cake.',
      },
      trabalhar: {
        label: 'Work late: the Budget does not wait for birthdays.',
        outcome: 'The study light stays on until one in the morning. The cake stays under a cloth.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero left word that Your Excellency should take a nap.',
    },
  },
  priv_t19: {
    title: 'D. Emília’s hands',
    eyebrow: 'Residence of São Bento · August 1967',
    dateLabel: 'August 1967',
    blocks: [
      'August 1967. D. Emília’s hands are deformed by arthritis and for weeks she has been dropping pans and sugar bowls. She does not complain; she covers her hands with a cloth when the President of the Council is at table.',
      '“Mr President, it is age reaching the hands. I still manage dinner; if one day I cannot, my niece will come to help.”',
    ],
    choices: {
      ajudante: {
        label: 'Hire a kitchen helper, paid by the State.',
        outcome:
          'A niece of D. Emília begins coming three days a week. D. Emília resists, then thanks her; her hands rest and the kitchen still smells of soup.',
      },
      descanso: {
        label: 'Ask her to rest and serve her tea with his own hands.',
        outcome:
          'Salazar makes the tea, burns his fingers on the kettle and carries it to the kitchen. D. Emília laughs and cries at the same time. That night dinner is simple and nobody minds.',
      },
      rotina: {
        label: 'Take no notice: D. Emília has always managed and will go on managing.',
        outcome:
          'Routine continues. D. Emília breaks fewer plates, hides her hands better and never complains. The house at São Bento is run as always: without complaints and without a word too many.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, D. Emília thanked you. Her hands no longer hold the pans as they once did.',
    },
  },
  priv_t20: {
    title: 'Christmas 1967',
    eyebrow: 'Residence of São Bento · Christmas 1967',
    dateLabel: 'December 1967',
    blocks: [
      '24 December 1967. Lisbon is still cleaning the mud of the November floods. At São Bento, D. Emília has put the best cloth on the kitchen table and Dr. Antero has arrived from Fundão with chestnuts and a box of candles for the victims.',
      '“Your Excellency saw the floods from the study window. There are people in Lisbon who saw them from their own front door. Tonight, at least, eat with your own and stay a while.”',
    ],
    choices: {
      bairros: {
        label: 'Visit the neighbourhoods hit by the floods on Christmas morning.',
        outcome:
          'Salazar leaves São Bento without an escort and visits three flooded neighbourhoods. He speaks with women who have lost everything, promises houses and hears names that were not in the reports. On returning, dinner is cold and he eats it all.',
      },
      mesa: {
        label: 'Sit at the kitchen table and let the others do the talking.',
        outcome:
          'They eat salt cod, chestnuts and sweet rice. Dr. Antero speaks of the Fundão floods of 1955; D. Emília speaks of the victims in Lisbon. Salazar listens more than he speaks.',
      },
      gabinete: {
        label: 'Supper quickly and return to the study: there are reports from the three fronts.',
        outcome:
          'The study light stays on until dawn. D. Emília leaves a covered plate at the door; when he lifts the cloth at two in the morning, the salt cod is cold.',
      },
    },
    interlude: {
      days: 'Christmas morning',
      line: 'Mr President, Lisbon is still cleaning the mud. At São Bento there are chestnuts on the table and Dr. Antero has fallen asleep on the sofa.',
    },
  },
  priv_t21: {
    title: 'Seventy-nine years old',
    eyebrow: 'Residence of São Bento · Seventy-nine years old',
    dateLabel: 'April 1968',
    blocks: [
      'April 1968. The President of the Council turns seventy-nine. D. Emília has put the olive-oil cake on the kitchen table and Dr. Antero has arrived from Fundão with the Dão wine and a doctor’s face.',
      '“Seventy-nine years. Your Excellency knows that I do not give advice that I could not repeat at table: eat the cake, sleep more and do not think the country is eternal.”',
    ],
    choices: {
      jantar: {
        label: 'Dine with the two of them at the kitchen table, no telephones or dispatches.',
        outcome:
          'They eat soup, olive-oil cake and cheese. Dr. Antero tells the story from Fundão and D. Emília laughs until her back aches. Salazar listens more than he speaks.',
      },
      ministros: {
        label: 'Receive the ministers’ congratulations and return to the dispatches.',
        outcome:
          'The ministers file through the study; Dr. Antero waits in the kitchen and goes back to Fundão without waiting for the cake.',
      },
      trabalhar: {
        label: 'Work late: there are three fronts and a succession nobody mentions.',
        outcome: 'The study light stays on until one in the morning. The cake stays under a cloth.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero left word that Your Excellency should not think the country is eternal.',
    },
  },
  priv_t22: {
    title: 'The room at Estoril',
    eyebrow: 'Santo António Fort · Estoril',
    dateLabel: 'August 1968',
    blocks: [
      'August 1968. After the fall from the chair on the veranda, Salazar insists on staying at Estoril. D. Emília has brought the soup in a thermos; Dr. Antero has turned up by car, his leather case under his arm.',
      '“Let me see that head, António. A fall at seventy-nine is no joke. If you do not let me examine you today, I will write to Tomás — and this time I mean it.”',
    ],
    choices: {
      exame: {
        label: 'Let Dr. Antero examine him and follow his instructions.',
        outcome:
          'Dr. Antero examines him for half an hour, frowns and recommends rest and a specialist in Lisbon. Salazar promises; D. Emília writes the instructions down on a slip of paper.',
      },
      trabalhar: {
        label: 'Carry on with dispatches on the veranda: his head aches, but the country does not stop.',
        outcome:
          'Salazar works through dispatches on the veranda until late afternoon, the papers held down by a glass weight. Dr. Antero leaves without saying goodbye; D. Emília stands at the door with her arms crossed.',
      },
      tomas: {
        label: 'Write Américo Tomás a confidential letter on the state of the Government.',
        outcome:
          'Salazar writes by hand a confidential letter to the President of the Republic. He speaks of the Government, the forces and what must be done if he should fail. He seals the envelope, hands it to D. Emília and never mentions it again.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, Dr. Antero has been to Estoril. D. Emília asks whether Your Excellency wishes to see the doctor from Lisbon.',
    },
  },
  priv_t23: {
    title: 'D. Emília’s newspaper',
    eyebrow: 'Residence of São Bento · December 1968',
    dateLabel: 'December 1968',
    blocks: [
      'December 1968. At São Bento, the new President of the Council governs the country; Salazar still receives a newspaper printed only for him, with news from a world in which he still rules. D. Emília comes into the room with the tea and the folded newspaper.',
      '“Mr President, I have brought you the newspaper and the tea. Dr. Antero sent word that he will come by tomorrow to see you — if you like, I shall read the news aloud.”',
    ],
    choices: {
      ficcao: {
        label: 'Let D. Emília read the false newspaper as though it were true.',
        outcome:
          'D. Emília reads aloud the news from the false newspaper: works, audiences, a country still governed by him. Salazar listens and asks questions. At the door, D. Emília folds the newspaper and pauses for a moment in silence.',
      },
      verdade: {
        label: 'Ask her to read him the real newspaper, with the successor’s name.',
        outcome:
          'D. Emília hesitates, then reads the real newspaper in a low voice: the name of the new President of the Council, the ministers, the decisions. Salazar listens to the end without interrupting. When she finishes, he says: “Thank you. You may go.”',
      },
      silencio: {
        label: 'Stay silent, eyes open, with nobody reading anything.',
        outcome:
          'Salazar stays silent. D. Emília sets the newspaper on the bedside table, serves the tea and tiptoes out. The house at São Bento is like that: full of care and empty of truth.',
      },
    },
    interlude: {
      days: 'The next morning',
      line: 'Mr President, D. Emília asked whether you would like her to read you the newspaper again.',
    },
  },
  alt_causa_do_rei: {
    title: 'The King’s Cause',
    eyebrow: 'Alternative event · Lisbon',
    dateLabel: 'A drawing room in Lapa, at nightfall',
    blocks: [
      'The crisis of authority has given new life to an old cause. In a mansion in Lapa, monarchists of several generations — old Integralists, landowners, a judge of the Council, a professor of law — meet far from the newspapers. They are not many, but they have money, friends in the press and ears in some barracks. They say the Republic no longer knows how to govern itself and that only the Crown can give the country back a legitimate arbiter.',
      'They speak of the claimant of the House of Braganza, of restoring the monarchy by peaceful means and of a word the country has not heard since 1910: restoration. A former deputy of the National Union and a retired officer exchange glances; they know part of the Government tolerates them and another part despises them.',
      'Mr President of the Council, we have not come to ask for posts: we have come to offer a way out. The Republic that governs us no longer believes in itself. A King restores legitimacy to the country without a shot. Give us a hearing and the King’s Cause places itself at the service of order.',
      'The cabinet is divided. Tolerating the King’s Cause gives it a public square and a press; promising a national consultation opens a box nobody knows how to shut; ordering the PIDE to close the mansion humiliates an old right that still thinks itself useful.',
    ],
    choices: {
      tolerar: {
        label: 'Tolerate the King’s Cause and let it meet in public.',
        outcome:
          'The King’s Cause holds a congress in Lisbon and Oporto, with wide press coverage. The country discovers that the Crown has a voice again. Republicans and democrats mobilise against what they call a “restorationist adventure”; in the officers’ messes, some smile and others are indignant. The monarchical question is placed on the table — and it is not the Government that will be able to take it off again.',
      },
      consultar: {
        label: 'Promise a national consultation on restoring the monarchy.',
        outcome:
          'The Government announces that it will study “the free pronouncement of the Nation on the form of the State”. Monarchists celebrate; the republican and socialist opposition denounces a manoeuvre to postpone real elections; foreign chancelleries ask for explanations. The consultation is never actually scheduled, but as long as the promise exists, every political battle becomes like disputing a plebiscite on the question of the regime.',
      },
      reprimir: {
        label: 'Order the PIDE to shut down the King’s Cause and arrest the organisers.',
        outcome:
          'The PIDE enters the mansion before midnight: arrests, seized papers, an official note that speaks of a “seditious association”. The King’s Cause returns to clandestinity and to drawing rooms; some officers who had cherished it feel the blow as an affront. The Government has shown it does not tremble before an absent King — and is left more alone among those who call themselves its friends.',
      },
    },
    interlude: {
      days: 'A week later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  alt_greve_do_tejo: {
    title: 'The strike that stopped the Tagus',
    eyebrow: 'Alternative event · Lisbon',
    dateLabel: 'Before dawn, in the shipyards and on the transport network',
    blocks: [
      'At dawn, the quays of Lisbon are silent. From Alcântara to Xabregas, crane operators, dockers and tram workers stop work; in Barreiro, the industrial belt joins them. No party claims the strike: it is the clandestine committees, the banned unions, the students handing out leaflets at factory gates who speak. They demand pay rises, the right to strike and trade-union freedom.',
      '“Workers of Lisbon: we are not asking for charity, we are asking for what we create with our own hands. The Tagus is ours. Nobody goes back to work until the Government answers.” — leaflet of the strike committees',
      'At noon, the city holds its breath. The PIDE assures everyone it is all the work of the PCP; the Minister of the Economy looks at the trade balance and the idle warehouses; the Army waits for orders. The strike has no single face — and that is what makes it hard to arrest.',
      'In the office, the telephones do not stop ringing. Civil governors ask for instructions, foreign broadcasters seek news, and every hour that passes without an answer is read in the factories as a sign of weakness. The Government must choose: it can send in the Army, receive the workers, or wait for exhaustion to do the work that politics does not.',
    ],
    choices: {
      reprimir: {
        label: 'Occupy the shipyards with the Army and arrest the pickets.',
        outcome:
          'Soldiers occupy the quays, the pickets are dispersed and two hundred men are detained. Within a few days the shipyards are back at work under watch. The strike is over; the clandestine networks have learned what they already suspected — that the Government answers with troops — and leaflets begin to circulate from hand to hand in the factories. The city does not forget the silence of the quays.',
      },
      negociar: {
        label: 'Receive the pickets and negotiate pay rises and the right to strike.',
        outcome:
          'The Government receives a committee of workers with no party flags and signs an agreement: pay rises, the right of assembly and an end to reprisals. It is the first time an illegal strike ends in a signed piece of paper. The press speaks of “new times”; employers and the hardest officers speak of capitulation. The country has realised that the street also knows how to win.',
      },
      esperar: {
        label: 'Let the strike run its course and negotiate with time.',
        outcome:
          'The strike lasts eleven days. The workers wring partial gains from it, but exhaustion and lack of money eventually break it. The economy pays the bill; the Government avoids bloodshed and is left with the image of a power that does not know how to decide. In the factories, nobody forgets that there were eleven days when Lisbon stopped.',
      },
    },
    interlude: {
      days: 'Two weeks later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  alt_igreja_na_rua: {
    title: 'The Church in the street',
    eyebrow: 'Alternative event · Oporto',
    dateLabel: 'Peace procession, after Mass at the cathedral',
    blocks: [
      'After Mass at Oporto Cathedral, thousands of people take to the streets. They carry no party flags or portraits of politicians: mothers of soldiers, parish young people, workers and a few priests in black cassocks walk in silence with white handkerchiefs. A document is read from the pulpit and handed out: it calls for “the peace that is possible, the end of censorship and respect for the consciences of Christians”.',
      'In Lisbon, other parish priests sign it. The PIDE takes note; the hierarchy is divided between those who want to preserve the alliance with the State and those who can no longer bear to see the Church silent. In Rome, the nunciature watches. The regime discovers that its oldest ally has just learned to walk the streets without asking permission.',
      'At the door of the office, the Minister of the Interior asks whether this is a procession or a demonstration. Nobody knows how to answer. What is known is that the police cannot arrest thousands of people with white handkerchiefs without the whole world seeing — and that the Government can no longer count on the Church as it once did.',
      'We have not come to do politics. We have come to say that Christ does not order killing in the name of the Fatherland. If that is subversion, then the Gospel is subversive.',
    ],
    choices: {
      dialogar: {
        label: 'Receive a delegation of Catholics and promise to review censorship of the Catholic press.',
        outcome:
          'The Government receives priests and laypeople and promises to end prior censorship of Catholic newspapers. The hierarchy calms tempers; the procession’s document is now quoted from every pulpit as a recognised voice. Nationalists accuse the Government of weakness; young Catholics discover that they too are a civic force.',
      },
      proibir: {
        label: 'Ban the procession and escort churches with police.',
        outcome:
          'Police surround the cathedral and block the procession from leaving. Priests read the document inside the church; photographs of officers at church doors go round the world. The hierarchy protests in writing, Catholics feel the affront and the conflict between Church and State hardens. The Government may have won the street for a day; it has lost pulpits for many years.',
      },
      tolerar: {
        label: 'Let the procession pass in silence.',
        outcome:
          'The procession moves through the streets of Oporto without a single minister commenting. The bishops thank the Government for its prudence; the PIDE files away names. The image of thousands of Catholics in the street against the war remains in the foreign press — and in the memory of those who were there.',
      },
    },
    interlude: {
      days: 'A week later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  alt_colonos_levantados: {
    title: 'The settlers rise',
    eyebrow: 'Alternative event · Luanda',
    dateLabel: 'Settlers’ assembly, in the hall of the Commercial Association',
    blocks: [
      'In Luanda and Nova Lisboa, settlers’ associations and the province’s newspapers call emergency assemblies. There is talk of treason: they say Lisbon is preparing to hand the provinces over to the “terrorists”; that it was the settlers who raised that land with their own hands; that they accept neither autonomy nor negotiations. A Settlers’ Junta is formed — merchants, farmers, former officials — announcing a march and civil disobedience until Lisbon “gives guarantees”.',
      'In the hall, a few uniformed officials and officers of the garrison watch in silence. The Governor telegraphs Lisbon: there are settlers demanding “a government of the province” and others speaking of a march on the capital. The Army watches, waiting to learn which side order is on.',
      'In Lisbon, the telegram passes from hand to hand. It is known that the province cannot be governed against the settlers, but also that the Government’s word cannot be contradicted in public. And yet, if the settlers win, who is left to govern Angola and Mozambique?',
      'As long as one settler stands, Angola will not be surrendered. It is not Lisbon that decides whether we stay or leave: it is the blood we have put into this soil.',
    ],
    choices: {
      firme: {
        label: 'Reassert the Government’s authority and arrest the ringleaders.',
        outcome:
          'The PIDE and the Army detain the Junta’s leaders and cancel the march. The settlers go back to their business grumbling; the Luanda press is forced to publish the official note. The officers who attended the assembly did not like what they saw — or what they did. But Lisbon’s authority has remained intact, for now.',
      },
      negociar: {
        label: 'Negotiate with the settlers: promise them representation and protection of their property.',
        outcome:
          'A mediator sent from Lisbon promises seats on the provincial councils and guarantees for property. The settlers cancel the march, but hand over a “Charter of Luanda” with conditions. It seems the country is now governed with the permission of those who call themselves threatened; reforms are put on hold and, in the courts and the shops, everyone takes note of who is in charge in the province.',
      },
      ceder: {
        label: 'Suspend autonomy and declare that the Overseas territories remain Portuguese.',
        outcome:
          'Lisbon backs down. Autonomy is suspended “pending further study” and the Government reaffirms that the Overseas territories are Portugal. The settlers applaud standing; the foreign press speaks of a Government that bends to pressure from settlers armed with newspapers. The word given in Lisbon lies in tatters — and across the border, the movements celebrate proof that Lisbon only yields when it is afraid.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  alt_frente_democratica: {
    title: 'The Democratic Front',
    eyebrow: 'Alternative event · Lisbon',
    dateLabel: 'Hall of the Commercial Association, a Sunday afternoon',
    blocks: [
      'In a hall in Lisbon, representatives of the republican opposition, progressive Catholics, socialists, independent monarchists and students approve a common document: “Programme for Democracy”. They demand free elections, freedom of expression and association, amnesty for political prisoners, autonomy for the provinces and a negotiated peace. They call it the Democratic Front.',
      'The PIDE takes notes at the door; the press is divided between silence and innuendo; in foreign chancelleries, someone writes a report. For the first time in many years, the opposition speaks almost with a single voice — and the Government knows that one common voice is harder to divide than ten separate ones.',
      'In the corridors of the office, some speak of opening negotiations with the Front to split it; others of detaining it before it grows. The President of the Republic asks for information; the Army, for calm. One thing is certain: if the Democratic Front leaves that room with a common programme, Portuguese politics will never be the same again.',
      'We are not asking for the country to fall: we are asking for the country to be able to choose. If this Government believes in the nation it claims to defend, let it speak freely.',
    ],
    choices: {
      legalizar: {
        label: 'Tolerate the Democratic Front and open negotiations with the opposition.',
        outcome:
          'The hall fills up; the Front holds rallies and the Government opens “talks” with a committee of notables. Some restrictions on the press are lifted, the oldest prisoners are released. The hardliners of the Army and the National Union speak of capitulation. Abroad, Portugal begins to be seen differently — and inside the country, the Front becomes living proof that civil society also makes history.',
      },
      dialogar: {
        label: 'Receive a delegation from the Front and promise to study the programme.',
        outcome:
          'The Government receives the delegation, hears the programme and promises to “study it carefully”. There are no arrests or fundamental changes, but the opposition leaves the meeting with what it lacked most: respectability. The time gained by the Government is also time gained by the Front, which sets up committees and begins to look like an alternative government waiting for its hour.',
      },
      reprimir: {
        label: 'Detain the leaders and shut down the Democratic Front.',
        outcome:
          'The PIDE detains the leaders and closes the hall. The Front goes underground and its programme begins to circulate on typewritten sheets; students and workers respond with partial strikes and protests. The foreign press speaks of repression. Moderates lose ground and the most radical gain it — and the Government is left with an opposition it can no longer listen to, but can no longer ignore either.',
      },
    },
    interlude: {
      days: 'A week later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  alt_liga_da_nacao: {
    title: 'The League of the Nation',
    eyebrow: 'Alternative event · Coimbra',
    dateLabel: 'League of the Nation march, from the university square to the centre',
    blocks: [
      'A new movement appears in Coimbra and spreads to Lisbon: the League of the Nation, led by former Integralists, young nationalists and discontented officers, promises to “defend the Overseas territories and the soul of Portugal” against the “surrenderists” who, they say, govern in Lisbon. The green shirts and the marches recall older times. They demand the resignation of the reformers, an end to any negotiation and a “renewed Estado Novo”.',
      'Some members of the National Union finance their posters; uniformed officers watch the parades from afar. They are not yet illegal. Their presence in the street puts pressure on the Government and fills the moderate right with silence, unsure whether to fight them or use them.',
      'The League grows to the rhythm of the reforms the Government announces — and every reform that retreats is a victory it claims as its own. To let it march is to recognise that the street also belongs to the enemies of opening; to ban it is to risk having part of its own base against it. The Government will have to choose what to do with this right that no longer asks permission.',
      'They have given us a country on its knees and call it progress. We say: not an inch of land, not a crumb of sovereignty. All of Portugal, or nothing.',
    ],
    choices: {
      proibir: {
        label: 'Dissolve the League of the Nation and arrest the organisers.',
        outcome:
          'The police close the headquarters and detain the main leaders. There are protests in Coimbra and some officers complain under their breath. The Government reasserts its authority — and sends a clear signal to the nationalist fringes that the street is not theirs. The League’s networks, however, do not disappear: they merely change house and name.',
      },
      tolerar: {
        label: 'Tolerate the League of the Nation and let it march.',
        outcome:
          'The League marches down Lisbon’s Baixa at parade step, to cries of “All of Portugal”. The Government watches without intervening. In the universities and working-class neighbourhoods there are clashes between League youths and left-wing students; the foreign press speaks of a regime that no longer controls its own extremists. With each passing day, the Government looks smaller than the street.',
      },
      canalizar: {
        label: 'Channel the League into the National Union and promise firmness in the Overseas territories.',
        outcome:
          'The Government integrates the League’s leaders into the National Union youth and receives them at the Ministry. In return, it reaffirms sovereignty over the Overseas territories and promises a “firm hand” against subversion. The reformist wing feels the brakes; the settlers, relief; the nationalists, that the State has recognised their worth. The League stops marching against the Government: it now marches beside it.',
      },
    },
    interlude: {
      days: 'Two weeks later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  prec_restauracao: {
    title: 'The Crown as a way out',
    eyebrow: 'Alternative event · Lisbon',
    dateLabel: 'Hall of a mansion in Lapa, a night of crisis',
    blocks: [
      'With the country divided between the revolution of the streets and the barracks, an unusual delegation knocks at the door of São Bento: monarchists of several generations, former Integralists, notables and two retired officers. They say neither the Republic of parties nor military dictatorship can give Portugal stability. They propose a “solution from above”: a King as national arbiter or, if the Crown frightens people too much, a soldier-President with exceptional powers.',
      'The memory of 1910 still divides the country, but fear of civil war weighs more than the old quarrel between monarchists and republicans. The conservatives promise support in the chambers and barracks; the monarchists guarantee money and press. The left and the republican parties have already announced demonstrations for the next day.',
      'Mr President, we have not come to restore the past: we have come to prevent the abyss. A King or a strong President gives the country back an arbiter nobody disputes. Without that, in a month Portugal will be at war with itself.',
      'The cabinet is divided. Accepting monarchical restoration means breaking with the Republic of 1910 and with the left; choosing a strong presidency means keeping the republican façade with a power above the parties; refusing means betting on democratic legality — and facing those who control the streets and some military units.',
    ],
    choices: {
      restauracao: {
        label: 'Accept the restoration of the monarchy as an authority of national arbitration.',
        outcome:
          'The Government announces the opening of talks to restore the monarchy, “as guarantor of national unity”. Monarchists celebrate; the republican parties denounce an institutional coup d’État; the moderate barracks accept the solution as the lesser evil. Within a few days, Portugal ceases to be a republic — without anyone having voted for it.',
      },
      presidencia_forte: {
        label: 'Accept a strong Presidency, republican and military, above the parties.',
        outcome:
          'The cabinet drafts a constitutional reform giving the President powers to dismiss governments, dissolve assemblies and legislate by decree. The republican form is kept; power concentrates in Belém. Conservatives applaud, the left speaks of a “republican monarchy” and the country enters a path of stability without freedom.',
      },
      republica_legal: {
        label: 'Reject the solution from above and reaffirm the democratic Republic.',
        outcome:
          'The Government receives the delegation and answers with the Constitution in hand: there will be no King and no strong President without a popular vote. The monarchists withdraw offended; the conservatives accuse the Government of naivety; the left and the republicans breathe again. Portuguese democracy wins an important battle — and keeps losing streets to those who do not believe in it.',
      },
    },
    interlude: {
      days: 'A week later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  prec_ordem_conservadora: {
    title: 'The March of the Silent Majority',
    eyebrow: 'Alternative event · Braga',
    dateLabel: 'March of the silent majority, between the cathedral and the centre',
    blocks: [
      'After Mass, Braga fills with people from all over the North: Catholic families, retornados from Angola and Mozambique, small traders, farmers, young people with white handkerchiefs. It is not a party that summons them: it is the parishes, the retornados’ associations and the local councils. They demand “order, bread and respect for Christian Portugal” — and an end to occupations, revolutionary commissions and anti-clerical campaigns.',
      'At the head of the march, mayors and priests hand over a memorandum: they demand a Government of national unity to put an end to the “revolutionary chaos”, protect property and guarantee religious freedoms. Some groups shout slogans against the PCP and the MFA; the police and the Guard watch. In Lisbon, the moderate barracks ask whether this is not the “silent majority” that was missing.',
      'Mr President, we have not come to ask for dictatorship: we have come to ask for order. The people of the North want to work, pray and live in peace. If the Government does not give them that, there will be those who promise it to them — and it will not be with democratic scruples.',
      'The Government can support the “silent majority” and govern to its right, defend democratic legality and protect the threatened left, or negotiate a pact of social peace in the North with bishops and mayors.',
    ],
    choices: {
      ordem_restaurada: {
        label: 'Support the march and govern with the silent majority.',
        outcome:
          'The Government aligns with the “silent majority”: it suspends occupations, reviews the workers’ commissions and promises order. The North applauds; the radical left and the PCP speak of a reactionary coup and mobilise the factories. Portugal enters a spiral of confrontation between a conservative Government and a left that no longer believes in the ballot box.',
      },
      legalidade_norte: {
        label: 'Defend democratic legality and protect all parties.',
        outcome:
          'The Government recognises the right to demonstrate, but refuses the ultimatum and orders the protection of left-wing headquarters against attacks. The moderate bishops support restraint; the most radicalised groups in the North consider themselves betrayed. Democracy withstands the pressure — but parishes and barracks begin to look on Lisbon as an enemy.',
      },
      pacto_norte_alt: {
        label: 'Negotiate a pact of social peace in the North with bishops and mayors.',
        outcome:
          'The Government receives a delegation of bishops, mayors and retornados’ associations and signs a pact: the parishes condemn violence, the Government suspends collective accusations and creates employment programmes in the North. The march dissolves without incident. Not everyone is satisfied, but for now the country avoids a war between the North and Lisbon.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  prec_republica_popular: {
    title: 'All Power to the Workers',
    eyebrow: 'Alternative event · Lisbon',
    dateLabel: 'Plenary of the workers’ commissions, in the shipyards',
    blocks: [
      'In the shipyards of the South Bank, delegates of workers’ commissions, COPCON soldiers, PCP militants and members of the far left approve a motion already circulating throughout the country: “All power to the workers’ commissions and to the revolutionary MFA”. They say elections and the Constituent Assembly are bourgeois institutions; that the revolution will only win if power passes from the ballot box to the workplaces and the barracks.',
      'It is not a classic military coup: it is a movement from below, rooted in the factories, the neighbourhoods and Army units. The moderate parties, the Church and the retornados watch in dread; Western chancelleries already speak of a “second Cuba”. The Government must decide whether to ride this movement, contain it or turn it into a new regime.',
      'Mr President, for fifty years they told us that politics was for the doctors. Now that we know how to read, we want to decide. The factories are ours, the land belongs to those who work it, and power must be where the work is.',
      'The Government chooses between approving popular power, containing the radicals or negotiating a compromise that recognises social gains without handing the State over to the commissions.',
    ],
    choices: {
      poder_popular: {
        label: 'Approve popular power and subordinate elections to the commissions.',
        outcome:
          'The Government recognises the workers’ commissions as the basis of power and postpones elections until “after the victory of the revolution”. The revolutionary left celebrates in ecstasy; the moderate parties and the Church are silenced or go underground. Portugal enters an experience of popular democracy that no Western country recognises — and which does not yet know whether it will last.',
      },
      conter_radicais: {
        label: 'Contain the radicals: recognise social gains within the law.',
        outcome:
          'The Government keeps the nationalisations and workers’ rights, but subjects the commissions to the law and guarantees elections. The most radical commissions speak of betrayal; the moderate parties and the officers of the Group of the Nine breathe again. The revolution continues within the democratic framework — for now.',
      },
      acordo_trabalhadores: {
        label: 'Negotiate a social pact with the commissions and the parties.',
        outcome:
          'The Government summons the commissions, the unions and the parties to a social pact table: wages, employment, agrarian reform with compensation and confirmation of the elections. Neither the radicals nor the right are satisfied, but the country gains a truce and a possible Constitution.',
      },
    },
    interlude: {
      days: 'Days later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
    },
  },
  prec_guerra_civil: {
    title: 'The Divided Country',
    eyebrow: 'Alternative event · Roads of the North',
    dateLabel: 'November 1975 · barricades and halted trains',
    blocks: [
      'The country divides into maps nobody drew. In the North and Centre, armed anti-communist groups control roads and small towns, receive support from landowners and part of the clergy, and attack buses and left-wing headquarters. In Lisbon and the Alentejo, workers’ commissions and left-wing militias occupy factories, search cars and detain “reactionaries”. Between the two, the Guard and the Army split into units that no longer all obey the same command.',
      'These are no longer merely attacks attributed to clandestine networks such as the ELP or the MDLP: they are open clashes, hostages, halted trains, towns on the brink of declaring themselves autonomous. The Government receives contradictory reports: in Braga, mayors ask for protection against “the communists”; in Setúbal, commissions demand weapons against “the fascists”. The country is heading for civil war unless someone stops the spiral.',
      '“There is no monopoly of the State’s force in several municipalities of the North and Centre. Armed groups of opposite sign challenge one another on national roads; the civilian population is between two fires. A situation liable to degenerate into widespread armed conflict in the coming weeks.” — confidential report',
      'The Government can propose a Government of national unity that disarms both sides, decree martial law and crush one of the camps by force, or recognise the power of the commissions and the popular militias. Each path saves one part of the country and loses the other.',
    ],
    choices: {
      unidade_nacional: {
        label: 'Form a Government of national unity and disarm the armed groups.',
        outcome:
          'The Government brings PS, PPD, CDS, PCP and moderate officers together in an emergency pact: surrender of weapons, local truces, an Army presence on the roads and a common minimum programme until the elections. It is not a perfect peace: there are arrests, suspicions and groups that do not hand over their weapons. But the train between Lisbon and Oporto runs again — and the country narrowly avoids civil war.',
      },
      lei_marcial: {
        label: 'Decree martial law and crush the armed groups and the militias.',
        outcome:
          'The Army, under the command of moderate officers, occupies the roads and disarms both sides. The left-wing militias are dissolved, the commissions occupied and the anti-communist groups pursued — when not integrated as auxiliaries of order. Violence falls, but the country remains under a state of siege and democracy is postponed: order has won by force, not by law.',
      },
      autogestao: {
        label: 'Recognise the power of the commissions and the popular militias against reaction.',
        outcome:
          'The Government arms the commissions, legalises the popular militias and launches an offensive against the anti-communist networks of the North. Oporto and Braga are surrounded by militias; there is fighting in several cities. The left speaks of victory; the country enters a spiral of violence very close to civil war — and neither side seems able to stop it.',
      },
    },
    interlude: {
      days: 'Weeks later',
      line: 'Mr President, the dispatches have already gone out. What happened these days is in the report I leave on your desk.',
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
      'The empire of 1961 ends in 1975, with independence for Angola, Mozambique, Cape Verde, São Tomé and Timor.',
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
      '1976. On 2 April the Constituent Assembly approves the Constitution of the Portuguese Republic; on 25 April, two years after 25 April 1974, it enters into force and the country votes in the first free legislative elections in fifty years. The PS wins; in June, Ramalho Eanes is elected President. The executive remains provisional until 23 July 1976, when Mário Soares forms the First Constitutional Government. The cycle opened in 1961 closes in a pluralist democracy, with the conquests of April — nationalisations, agrarian reform, workers’ rights — written into law.',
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
    kicker: 'Documented succession · continuity',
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
    kicker: 'Alternate history · reform with continuity',
    title: 'Alternate history · President of the Council · 27 September 1968',
    paragraphs: [
      'Alternate history: after consulting the Council of State and the military chiefs, Américo Tomás chooses Adriano Moreira — the Overseas Minister who survived the battles of 1961–62 and whom the country identifies with social reform and the promise of progressive autonomy. On 27 September 1968, Moreira takes office with a mandate to reform without breaking.',
      'The new President of the Council inherits the Estado Novo and the three fronts, but also the credit of the reforms he made and the memory of not yielding to the settlers and the generals. PIDE and Tomás watch him; Salazar stays in São Bento, fed a fake newspaper telling him he still governs, until his death on 27 July 1970.',
    ],
    seeds: [
      'Progressive autonomy for real: statutes, elected councils and possible negotiation with Guinea and Cape Verde (the seed of Senghor).',
      'The hardliners and the settlers resist: every reformist step faces the Army, PIDE and the interests of Angola and Mozambique.',
      'By 1974 the question will no longer be whether independence comes, but whether Portugal negotiates it or loses it in the streets.',
    ],
  },
  nogueira: {
    kicker: 'Alternate history · the closed fist',
    title: 'Alternate history · President of the Council · 27 September 1968',
    paragraphs: [
      'Alternate history: the generals and the hardline wing impose on Américo Tomás the name of Alberto Franco Nogueira, Foreign Minister since 1961, the voice of “proudly alone” and an implacable opponent of any understanding with the UN or the movements. On 27 September 1968, Nogueira takes office with a programme of total resistance.',
      'The new President of the Council governs with the Army, PIDE and the National Union, without a single political opening. The war continues on three fronts and the country deepens its isolation, leaning on South Africa and Rhodesia. Salazar stays in São Bento, fed a fake newspaper telling him he still governs, until his death on 27 July 1970.',
    ],
    seeds: [
      'War without end or negotiation: more isolation, more emigration, more international pressure.',
      'The military temptation: the generals feel entitled to run the country like a barracks.',
      'When the war becomes untenable, change will not come from above — it will come from a revolution.',
    ],
  },
  deslandes: {
    kicker: 'Alternate history · military tutelage',
    title: 'Alternate history · President of the Council of a national salvation junta · 27 September 1968',
    paragraphs: [
      'Alternate history: lacking confidence in a Government that has lost the streets and the barracks, the military chiefs block Caetano’s path. Américo Tomás, with no viable alternative, calls on General Venâncio Deslandes — Chief of the General Staff — to lead a “national salvation junta” with PIDE and the ultras. On 27 September 1968, Deslandes takes office.',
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

export function interludeInLang(
  scene: SceneDef,
  lang: Lang,
  fallback: { days: string; line: string },
): { days: string; line: string; translated: boolean } {
  const en = lang === 'en' ? EN_SCENES[scene.id]?.interlude : undefined;
  const days = lang === 'en' ? en?.days ?? scene.daysLater ?? fallback.days : scene.daysLater ?? fallback.days;
  return {
    days,
    line: lang === 'en' ? en?.line ?? fallback.line : fallback.line,
    translated: lang === 'pt' || Boolean(en),
  };
}

export function sceneInLang(scene: SceneDef, lang: Lang): { scene: SceneDef; translated: boolean; interlude?: { days: string; line: string } } {
  const en = lang === 'en' ? EN_SCENES[scene.id] : undefined;
  if (!en) return { scene, translated: lang === 'pt' };
  if (en.blocks.length !== scene.blocks.length) return { scene, translated: false };
  const blocks = scene.blocks.map((b, i) => ({
    ...b,
    text: en.blocks[i],
    ...(b.role ? { role: roleInLang(b.role, lang) } : {}),
  }));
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
  const name = hasText(en.name) ? en.name : op.name;
  const blurb = hasText(en.blurb) ? en.blurb : op.blurb;
  const note = hasText(en.note) ? en.note : op.note;
  return { op, name, blurb, note, translated: hasText(en.name) && hasText(en.blurb) && hasText(en.note) };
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

const EN_PREC_DYNAMIC_TEXT: Record<string, string> = {
  [PREC_POSTPONED_ELECTION_PARAGRAPH]:
    '1976. The decision to postpone the 1975 elections was recorded: there was no elected Constituent Assembly in that ballot and no PS result to recognise. The constitutional cycle remains open and the Government’s calendar will have to be revised.',
  [PREC_POSTPONED_ELECTION_SECOND]:
    'No constitutional Government of 1976 can be treated as formed on the basis of that cycle. Democracy will depend on valid representation and the application of institutions, not on a result that does not exist.',
  [PREC_POSTPONED_PRESIDENCY_SEED]:
    'The 1975 vote was postponed; the electoral calendar and the formation of a constitutional executive remain to be defined.',
  [PREC_OVERSEAS_ALTERNATIVE_SEEDS.retained]:
    'The decision to retain the overseas provinces keeps the war going and prevents decolonisation from being declared completed; the retornados come from different trajectories.',
  [PREC_OVERSEAS_ALTERNATIVE_SEEDS.referendum]:
    'Consultation with the populations was chosen, but did not produce a commonly accepted calendar; decolonisation remains contested and incomplete.',
};

export function endingInLang(def: EndingDef, id: EndingId, lang: Lang): { ending: EndingDef; translated: boolean } {
  if (lang === 'en' && EN_ENDINGS[id]) {
    const en = EN_ENDINGS[id];
    const ptPrec = Object.prototype.hasOwnProperty.call(PREC_ENDINGS, id)
      ? PREC_ENDINGS[id as keyof typeof PREC_ENDINGS]
      : undefined;
    if (!ptPrec) {
      const extraParagraphs = def.paragraphs.slice(en.paragraphs.length);
      const extraSeeds = def.seeds.slice(en.seeds.length);
      return {
        ending: {
          ...def,
          kicker: en.kicker,
          title: en.title,
          paragraphs: [...en.paragraphs, ...extraParagraphs],
          seeds: [...en.seeds, ...extraSeeds],
        },
        translated: extraParagraphs.length === 0 && extraSeeds.length === 0,
      };
    }

    let fullyTranslated = true;
    const translate = (text: string, index: number, ptBase: string[], enBase: string[]): string => {
      if (ptBase[index] === text && enBase[index]) return enBase[index];
      const translated = EN_PREC_DYNAMIC_TEXT[text];
      if (translated) return translated;
      fullyTranslated = false;
      return text;
    };
    return {
      ending: {
        ...def,
        kicker: en.kicker,
        title: en.title,
        paragraphs: def.paragraphs.map((text, i) => translate(text, i, ptPrec.paragraphs, en.paragraphs)),
        seeds: def.seeds.map((text, i) => translate(text, i, ptPrec.seeds, en.seeds)),
      },
      translated: fullyTranslated,
    };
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
  'Governador-Geral nomeado de Angola': 'Governor-General designate of Angola',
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
  'Pároco no Norte · grupo de sacerdotes': 'Parish priest in the North · group of priests',
  'Chefe do Estado-Maior do Exército': 'Chief of the Army General Staff',
  'Chefe de Gabinete': 'Chief of Staff',
  'Secretária particular': 'Private secretary',
  'Ministro da Defesa Nacional': 'Minister of National Defence',
  'Subsecretário de Estado da Administração Ultramarina': 'Under-Secretary of State for Overseas Administration',
  'Ministro do Ultramar': 'Minister for Overseas Territories',
  'Professor do Instituto Superior de Estudos Ultramarinos': 'Professor at the Higher Institute of Overseas Studies',
  'Oficial do Exército em Angola, de licença': 'Army officer in Angola, on leave',
  'Reitor da Universidade de Lisboa': 'Rector of the University of Lisbon',
  'Associação Comercial de Angola · parecer entregue ao Ministério': 'Angola Commercial Association · opinion submitted to the Ministry',
  'Médico e amigo de Coimbra': 'Doctor and friend from Coimbra',
  'Chefe do Estado-Maior-General das Forças Armadas': 'Chief of the General Staff of the Armed Forces',
  'Porta-voz dos que chegam das províncias': 'Spokesperson for those arriving from the provinces',
  'Testemunho citado no relatório reservado': 'Testimony quoted in the confidential report',
  'Intervenção na Assembleia': 'Intervention in the Assembly',
  'Governanta da residência de São Bento': 'Housekeeper at the São Bento residence',
  'Secretária do Presidente do Conselho': 'Secretary to the President of the Council',
  'Motorista do Presidente do Conselho': 'Driver of the President of the Council',
  'Porta-voz da Causa do Rei': 'Spokesperson for the Cause of the King',
  'Pároco no Porto': 'Parish priest in Oporto',
  'Presidente da Associação de Colonos de Nova Lisboa': 'President of the Nova Lisboa Settlers’ Association',
  'Advogada, porta-voz da Frente Democrática': 'Lawyer, spokesperson for the Democratic Front',
  'Líder da Liga da Nação': 'Leader of the League of the Nation',
  'Porta-voz do movimento cívico do Norte': 'Spokesperson for the civic movement in the North',
  'Operária metalúrgica, porta-voz do plenário': 'Metalworker, spokesperson for the plenary',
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
    summary: '225 thousand contos to open the Uíge–Sanza Pombo track and garrison twelve villages.',
    letter: [
      'Mr President, the North is cut off for lack of roads. The UPA reaches Sanza Pombo in one night; my column takes two weeks. I ask for 225 thousand contos to open sixty kilometres of track between Uíge and Sanza Pombo, with bridges and twelve garrisoned villages.',
      'I do not promise it will end the war. I promise that when the column arrives, it will find no ashes left.',
    ],
    options: {
      sim: {
        label: 'Grant the 225 thousand contos',
        letterTitle: 'The Sanza Pombo track is open',
        letterParagraphs: [
          'Mr President, the track is open. Captain Mendes’s column went from Uíge to Sanza Pombo in three days, with water, ammunition and a full company.',
          'The villages along the way received protection. Captain Mendes asks me to tell you that, for the first time, his men arrived before the UPA.',
        ],
      },
      parcial: {
        label: 'Grant in part — 115 thousand',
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
    summary: '180 thousand contos for helicopters and transport planes in the North.',
    letter: [
      'Mr President, my soldiers walk and the wounded come back on their comrades’ backs. I ask for 180 thousand contos for helicopters and transport aircraft: one hour of flight is worth a week of column.',
      'With aircraft I reach attacked villages the same day. Without them, I arrive in time to bury the dead.',
    ],
    options: {
      sim: {
        label: 'Grant the 180 thousand contos',
        letterTitle: 'The first helicopters have arrived',
        letterParagraphs: [
          'Mr President, the first helicopters have begun flying in the North. The wounded reach Luanda in two hours, not four days; two attacked villages received help before nightfall.',
          'The pilots ask for more airstrips. Army officers look at the sky with respect — and a touch of envy.',
        ],
      },
      parcial: {
        label: 'Grant in part — 90 thousand',
        letterTitle: 'Two planes and no helicopter',
        letterParagraphs: [
          'Mr President, with 90 thousand I bought two transport aircraft and rented an airstrip. They carry supplies and orders; they cannot lift wounded out of the bush.',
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
    summary: '105 thousand contos for roofs, medicines and protection for the missions of the North.',
    letter: [
      'Mr President, I have three missions in the North, between Uíge and the Congo. Roof tiles, quinine and powdered milk are lacking; and men are lacking to ensure the neighbouring villages are not burned by anyone — by either side.',
      'I ask for 105 thousand contos. It is not charity: it is the only presence of the State those people have seen in years.',
    ],
    options: {
      sim: {
        label: 'Grant the 105 thousand contos',
        letterTitle: 'The missions held out',
        letterParagraphs: [
          'Mr President, the roofs are new and the quinine arrived in time. When the UPA men passed the Quibaxe mission, they found the villages full and nobody fled.',
          'I do not promise they will pray for you. I promise that this week nobody at those three missions went hungry or was afraid alone.',
        ],
      },
      parcial: {
        label: 'Grant in part — 55 thousand',
        letterTitle: 'Enough for the roofs',
        letterParagraphs: [
          'Mr President, 55 thousand roofed two missions and bought half the quinine I asked for. The third mission still has a thatched roof and the children still have fever.',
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
    summary: '70 thousand contos to open a primary school in Malanje and pay four teachers.',
    letter: [
      'Mr President, I am a teacher in Malanje and I have forty-five children at the door of a classroom that does not exist. I ask for 70 thousand contos: a roof, benches, books and the salaries of four teachers.',
      'Some tell you that teaching is dangerous. I say the opposite: it is the only thing that is not yet on the other side.',
    ],
    options: {
      sim: {
        label: 'Grant the 70 thousand contos',
        letterTitle: 'The school in Malanje has opened',
        letterParagraphs: [
          'Mr President, I write to you from the new classroom in Malanje, with forty-five pupils seated on new wooden benches. You do not know me and I am not a man to thank governments — but I promised to write if the school opened.',
          'They learn to read their name, to count, and the map of Portugal. Next door, in the village, some say they no longer need the leaflets that come from the Congo. I hope they are right.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'A classroom with twenty pupils',
        letterParagraphs: [
          'Mr President, with 40 thousand I opened one classroom with twenty pupils and one teacher. The other twenty-five stayed at the door.',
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
    summary: '105 thousand contos for weapons and ammunition for the self-defence militias of Uíge.',
    letter: [
      'Mr President, I am a farmer in Uíge, a former Army sergeant. When the UPA fell on the farms, the men of the North defended themselves with shotguns and machetes. I ask for 105 thousand contos for weapons and ammunition for the self-defence militias.',
      'I do not ask you to send soldiers — I have seen they do not arrive in time. I ask you to let us defend what is ours.',
    ],
    options: {
      sim: {
        label: 'Grant the 105 thousand contos',
        letterTitle: 'The Uíge militias fought well',
        letterParagraphs: [
          'Mr President, the weapons arrived and the men of Uíge no longer run. Last week we drove off a UPA group near our farm.',
          'Some spoke of reprisals against neighbouring villages. I know nothing of that; I know the settlers sleep in their homes again — and that abroad, at the UN, they are calling us savages again.',
        ],
      },
      parcial: {
        label: 'Grant in part — 55 thousand',
        letterTitle: 'Few weapons, many promises',
        letterParagraphs: [
          'Mr President, 55 thousand bought old weapons and half the ammunition I asked for. The settlers are grateful, but they do not forget they were the first to be attacked.',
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
    summary: '75 thousand contos for a network of informers and listening posts in Luanda and the North.',
    letter: [
      'Mr President, the political police knows less today than the enemy. I ask for 75 thousand contos to set up a network of informers in Luanda and the North, with listening posts at stations and docks.',
      'Without information, we can only arrest after the damage is done. With it, we can arrest before.',
    ],
    options: {
      sim: {
        label: 'Grant the 75 thousand contos',
        letterTitle: 'The informer network is in place',
        letterParagraphs: [
          'Mr President, the network is in place. Last week we broke up a clandestine meeting in Luanda and detained forty-seven people; some had no case to answer, but all now know PIDE listens.',
          'Catholic circles and students complain. That is not my concern: my concern is order.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Informers only in Luanda',
        letterParagraphs: [
          'Mr President, with 40 thousand I set up informers in Luanda; in the North we are still blind. Rumours reached us of a meeting in the Dembos, but nobody saw it.',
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
    summary: '90 thousand contos to recruit guides and Angolan soldiers for the columns in the North.',
    letter: [
      'Mr President, soldiers from the metropole do not know these tracks or these languages. I ask for 90 thousand contos to recruit guides and Angolan soldiers: men who know where the villages are and where the rivers can be crossed.',
      'With them, the columns move fast and make fewer mistakes. Without them, we walk blind — and pay with lives.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'The guides opened the tracks',
        letterParagraphs: [
          'Mr President, the guides and Angolan soldiers went with the columns. In two weeks, three tracks were crossed without a single casualty and two villages received help in time.',
          'Captain Mendes wrote to me in his own hand: “now we arrive before the UPA”. The settlers of Uíge, for their part, still look sideways at our new soldiers.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'Guides for half the columns',
        letterParagraphs: [
          'Mr President, with 45 thousand I enlisted guides for half the columns. Those move fast; the others still walk blind, and one lost a whole day at a crossing of tracks.',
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
    summary: '120 thousand contos for food, blankets and medicines for families who fled the villages.',
    letter: [
      'Mr President, thousands of people have fled the villages of the North and are camped around Luanda and Uíge, without roofs or food. The rains begin in a few weeks. I ask for 120 thousand contos for food, blankets and medicines.',
      'I do not ask you to save the war. I ask you to save this rainy season.',
    ],
    options: {
      sim: {
        label: 'Grant the 120 thousand contos',
        letterTitle: 'The camps have roofs',
        letterParagraphs: [
          'Mr President, the blankets and maize arrived before the rains. In the camps of Uíge and Luanda there are now canvas roofs, latrines and one pot of soup per family.',
          'Children still die of fever, but no longer of cold and hunger. This week nobody called me to bury anyone.',
        ],
      },
      parcial: {
        label: 'Grant in part — 60 thousand',
        letterTitle: 'Half the blankets',
        letterParagraphs: [
          'Mr President, 60 thousand roofed two camps and bought half the blankets. In the queues at the gate were left the women with small children and the old without family.',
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
    summary: '150 thousand contos for four medical posts and rural schools in the recaptured areas of the North.',
    letter: [
      'Mr President, we have recaptured villages, but the State has not yet entered them: there is no doctor, no school, nobody to register a birth. I ask for 150 thousand contos for four medical posts and rural schools in the North.',
      'A village with a doctor and a school is a village that will not call the UPA again.',
    ],
    options: {
      sim: {
        label: 'Grant the 150 thousand contos',
        letterTitle: 'The Uíge medical post has opened',
        letterParagraphs: [
          'Mr President, the Uíge medical post has opened with a nurse, a midwife and two hundred consultations in its first month. Two rural schools began classes under new roofs.',
          'The sobas of the neighbouring villages came to bring me chickens and maize. It is not votes: it is the first time they have seen the State do anything for them.',
        ],
      },
      parcial: {
        label: 'Grant in part — 75 thousand',
        letterTitle: 'One medical post, no school',
        letterParagraphs: [
          'Mr President, with 75 thousand I opened a medical post in Uíge and left the schools for a better occasion. Consultations fill up; the children still have no classes.',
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
    summary: '55 thousand contos for books, lanterns and school supplies in Malanje.',
    letter: [
      'Mr President, I write again from Malanje. The existing schools need books, chalk and lanterns to study at night; and some want to open a second classroom.',
      'I ask for 55 thousand contos. Not for me: for the children who still have to share one book between five.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'Books and lanterns in Malanje',
        letterParagraphs: [
          'Mr President, the books and lanterns have arrived. At night, Malanje now has thirty lit lanterns over thirty exercise books — and a second classroom with twenty-five more pupils.',
          'The parents pay me in maize and chickens what the State does not pay. If you ask whether it is worth it, look at the lights.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'One book for every three pupils',
        letterParagraphs: [
          'Mr President, 30 thousand bought twelve books and six lanterns. One book for every three pupils; at night they study in turns.',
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
    summary: '135 thousand contos to repair bridges and roads in the settler areas of Uíge.',
    letter: [
      'Mr President, the farms still standing have coffee and cotton to carry out, but the bridges have been blown and lorries cannot pass. I ask for 135 thousand contos to repair bridges and roads in Uíge.',
      'Whoever has land and a road has a reason to stay. Whoever does not, sells up and leaves.',
    ],
    options: {
      sim: {
        label: 'Grant the 135 thousand contos',
        letterTitle: 'Uíge’s bridges are repaired',
        letterParagraphs: [
          'Mr President, the bridges are repaired and the lorries pass again. Uíge coffee went down to the port and eleven families who were about to board for Brazil stayed on their land.',
          'The settlers now say the Government, when it wants to, governs. May God give you health to keep wanting to.',
        ],
      },
      parcial: {
        label: 'Grant in part — 70 thousand',
        letterTitle: 'One bridge, two weeks of waiting',
        letterParagraphs: [
          'Mr President, 70 thousand repaired one bridge and half a road. Coffee reaches the port two weeks late and half of it is left behind.',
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
    summary: '165 thousand contos for roads and lorries linking the North to eastern Angola.',
    letter: [
      'Mr President, the guerrillas are moving East and we are still stuck with the roads of the North. I ask for 165 thousand contos to open tracks and buy lorries for the East.',
      'Whoever arrives first keeps the ground. Whoever arrives second finds the enemy’s flag.',
    ],
    options: {
      sim: {
        label: 'Grant the 165 thousand contos',
        letterTitle: 'The lorries reached the East',
        letterParagraphs: [
          'Mr President, the lorries and new tracks brought the East within reach of the columns. Two guerrilla bases were found before they could be occupied.',
          'The commander in the East asked me to tell you that, for the first time, the initiative is ours.',
        ],
      },
      parcial: {
        label: 'Grant in part — 85 thousand',
        letterTitle: 'Halfway to the East',
        letterParagraphs: [
          'Mr President, 85 thousand bought four lorries and opened half the road to the East. The other half remains closed, and the guerrillas got there first.',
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
    summary: '90 thousand contos for an infirmary and a nursing school in Uíge.',
    letter: [
      'Mr President, the missions of the North fill with sick people who have nowhere to be treated. I ask for 90 thousand contos for an infirmary in Uíge and to teach local girls to care for their own.',
      'I do not ask for doctors: I ask for people of the land who will stay when we leave.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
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
    summary: '135 thousand contos for ammunition, food and evacuations before the rainy season.',
    letter: [
      'Mr President, I have been appointed to govern Angola and take over the province with the rains at the door. Before taking office I must supply the posts in the East and evacuate the wounded. I ask for 135 thousand contos for ammunition, food and transport.',
      'If winter catches us without this, the posts will hold — the men, I am not so sure.',
    ],
    options: {
      sim: { label: 'Grant the 135 thousand contos' },
      parcial: { label: 'Grant in part — 70 thousand' },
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
    summary: '120 thousand contos for batteries, garrisons and gunboats in southern Guinea, after the attack on Tite.',
    letter: [
      'Mr President, the PAIGC attacked the Tite barracks on 23 January and Guinea now has a war inside its own house. Their bases are in Conakry, only days’ march away; our garrisons in the south are straw posts.',
      'I ask for 120 thousand contos for batteries, garrisons at Bissau, Bolama and Catió and two gunboats to patrol the rivers and rice paddies. Without this, the province is a narrow, defenceless target.',
    ],
    options: {
      sim: {
        label: 'Grant the 120 thousand contos',
        letterTitle: 'The southern garrisons are standing',
        letterParagraphs: [
          'Mr President, the garrisons of Bissau, Bolama and Catió received men, sandbags and batteries. The two gunboats already patrol the river; last week they stopped a night crossing near Catió.',
          'The village chiefs of the south have begun sending me messages instead of waiting for nightfall. The province is still small and exposed — but it is no longer alone.',
        ],
      },
      parcial: {
        label: 'Grant in part — 60 thousand',
        letterTitle: 'Half the garrisons',
        letterParagraphs: [
          'Mr President, 60 thousand reinforced Bissau and Bolama and bought one gunboat. Catió still has the same platoon as always, and the southern paddies are open to anyone who knows the paths.',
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
    summary: '75 thousand contos for leave, replacements and rest for officers who have been in the bush since 1961.',
    letter: [
      'Mr President, I write from northern Angola, where many of us have not seen our families since 1961. Some captains have already lost two winters and two leaves; those who hold on do so out of stubbornness.',
      'I ask for 75 thousand contos to pay for leave, replacements and rest for regular officers in the North. A tired man gives worse orders than a fresh one.',
    ],
    options: {
      sim: {
        label: 'Grant the 75 thousand contos',
        letterTitle: 'The officers are going on leave',
        letterParagraphs: [
          'Mr President, the first group of officers left for Lisbon at the start of the month. Those who stayed look like different men: they know their turn is coming.',
          'The sector commander told me orders are now obeyed without grumbling. I do not know whether it is the new men or the rested men. Probably both.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Half the leaves',
        letterParagraphs: [
          'Mr President, 40 thousand paid for half the leaves. The longest-serving went first; the others stayed counting months on a wallpaper.',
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
    summary: '165 thousand contos for villages beside the garrisons, farmland and access roads in the North.',
    letter: [
      'Mr President, in the North we have recaptured villages, but the settlements remain scattered across the bush, far from the garrisons and close to the guerrillas. I ask for 165 thousand contos for villages beside the roads, with farmland and wells.',
      'Whoever lives within sight of the garrison does not feed the UPA at night. Whoever lives far away feeds whoever gets there first.',
    ],
    options: {
      sim: {
        label: 'Grant the 165 thousand contos',
        letterTitle: 'The villages took people in',
        letterParagraphs: [
          'Mr President, four villages opened in the North, with wells, maize fields and a dirt road to the nearest garrison. One hundred and eighty families settled there, families who had lived scattered before.',
          'There are many complaints: new land, taxes, neighbours they did not choose. But UPA columns no longer find anyone to feed them in secret in that sector.',
        ],
      },
      parcial: {
        label: 'Grant in part — 85 thousand',
        letterTitle: 'Villages for half the settlements',
        letterParagraphs: [
          'Mr President, 85 thousand opened two villages and improved the road to a third. Half the settlements remain where they were, at the mercy of whoever passes at night.',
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
    summary: '60 thousand contos to train local teachers in Malanje — primary schools for the interior.',
    letter: [
      'Mr President, the schools of Malanje have pupils and no teachers: those who come from the metropole do not want to stay, and those from the land have nowhere to learn to teach. I ask for 60 thousand contos to open a primary-teacher course in Malanje.',
      'Every teacher who leaves here will teach fifty children in their own language and their own land. I do not ask for charity: I ask for people who will stay.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The teachers’ course opened in Malanje',
        letterParagraphs: [
          'Mr President, the course opened with thirty-two students — twenty-one women, eleven men — in a room lent by the seminary. They have already learned to read, count and write in Portuguese the stories they knew by heart.',
          'Next year they will be in schools in the interior, teaching other children. I have never seen the Government do anything so quickly that made so much sense.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'A course with half the seats',
        letterParagraphs: [
          'Mr President, 30 thousand paid for sixteen students and a room with a zinc roof. The other sixteen who applied went home to wait for better luck.',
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
    summary: '85 thousand contos for a surgical team and rapid evacuations in eastern Angola.',
    letter: [
      'Mr President, in the East a wounded man takes two days to reach a doctor — when he reaches one at all. I ask for 85 thousand contos for a field infirmary with a surgeon, sutures and an evacuation aircraft.',
      'I do not ask you to end the war. I ask you not to let men who could live die on a stretcher.',
    ],
    options: {
      sim: {
        label: 'Grant the 85 thousand contos',
        letterTitle: 'The Eastern infirmary has opened',
        letterParagraphs: [
          'Mr President, the infirmary opened in a canvas tent with a surgeon from Luanda and twenty beds. In its first month it operated on thirty-two men and evacuated nine to the metropole.',
          'One of them, a twenty-year-old second lieutenant, asked me to write to you: he wants to return to his company. I told him to learn to walk first.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'An infirmary without a surgeon',
        letterParagraphs: [
          'Mr President, 40 thousand bought beds, bandages and a male nurse. The surgeon stayed in Luanda waiting for transport.',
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
    summary: '45 thousand contos for books, exercise books and supplies for the teachers’ course in Malanje.',
    letter: [
      'Mr President, the teachers’ course in Malanje is still running, but the students share three textbooks and write in used exercise books. I ask for 45 thousand contos for books, exercise books and chalk.',
      'I do not ask for buildings: I ask for what goes into the hands of those who want to learn to teach.',
    ],
    options: {
      sim: {
        label: 'Grant the 45 thousand contos',
        letterTitle: 'The students now have books',
        letterParagraphs: [
          'Mr President, every student on the course received a textbook and a ream of paper. Classes are now full, and the women who teach in the villages came to ask for books for their schools.',
          'One of the students, Mr Domingos, wrote on the first page: “to teach other people’s children”. That is far finer than any speech.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'One book for every two students',
        letterParagraphs: [
          'Mr President, 25 thousand bought one book for every two students and chalk until the end of the year. They still study aloud, in pairs.',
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
    summary: '135 thousand contos for garrisons, roads, rice and wells in the villages of southern Guinea.',
    letter: [
      'Mr President, the grid demands presence and presence demands bread: without roads, rice and wells, the garrisons are left stranded and the populations leave. I ask for 135 thousand contos to open roads, garrison villages and buy seeds and rice.',
      'Every village that stays on our side is a village the PAIGC cannot use at night.',
    ],
    options: {
      sim: {
        label: 'Grant the 135 thousand contos',
        letterTitle: 'The southern villages have roads and rice',
        letterParagraphs: [
          'Mr President, roads reached four villages, the wells are open and the garrisons have rice to cook. The chiefs of the south have begun sending their children to the post school.',
          'The PAIGC still crosses the rivers at night, but it finds no dinner and no silence. The grid advances slowly — that is how it advances.',
        ],
      },
      parcial: {
        label: 'Grant in part — 70 thousand',
        letterTitle: 'The grid reached half the villages',
        letterParagraphs: [
          'Mr President, 70 thousand opened one road and reinforced three garrisons. The central villages are still waiting.',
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
    summary: '150 thousand contos to open roads and schools in the East before the guerrillas get there first.',
    letter: [
      'Mr President, in eastern Angola there are sand roads that end halfway and schools that have not yet begun. The FNLA and the MPLA are already there; if we do not arrive with roads and schools, they will arrive with flags. I ask for 150 thousand contos.',
      'Whoever opens a road before the guerrillas does not have to conquer it afterwards.',
    ],
    options: {
      sim: {
        label: 'Grant the 150 thousand contos',
        letterTitle: 'The East has roads and two new schools',
        letterParagraphs: [
          'Mr President, the sand road reached two villages in the East and two schools opened with local teachers. Traders have begun sending lorries again.',
          'The FNLA still crosses the border, but there is now an administrator, a school and a road where before there was only bush. The East is beginning to exist for the State.',
        ],
      },
      parcial: {
        label: 'Grant in part — 75 thousand',
        letterTitle: 'One road and one school in the East',
        letterParagraphs: [
          'Mr President, 75 thousand extended the road and opened one school. The other village is still waiting for a roof.',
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
    summary: '135 thousand contos for garrisons, roads and roofs in Cabo Delgado and Niassa.',
    letter: [
      'Mr President, FRELIMO has opened the third front and the North is exposed: posts with ten men, roads that end in the bush, villages without roofs. I ask for 135 thousand contos to garrison Cabo Delgado and Niassa and open roads to the plateau.',
      'If the road arrives before FRELIMO, the plateau stays ours. If it arrives afterwards, it stays theirs.',
    ],
    options: {
      sim: {
        label: 'Grant the 135 thousand contos',
        letterTitle: 'The garrisons and roads of the North',
        letterParagraphs: [
          'Mr President, the garrisons of Cabo Delgado and Niassa received men and roofs, and the road reached the Maconde plateau. FRELIMO attacks continue, but they now meet garrisoned posts.',
          'The Maconde chiefs came to shake my hand in Mueda. It is not peace; it is a front that can hold through the winter.',
        ],
      },
      parcial: {
        label: 'Grant in part — 70 thousand',
        letterTitle: 'Half the garrisons of the North',
        letterParagraphs: [
          'Mr President, 70 thousand reinforced half the garrisons and extended the road to the first plateau. Niassa stayed as it was.',
          'We did what we could. FRELIMO can count the escudos that arrive too.',
        ],
      },
      nao: {
        label: 'Refuse — Mozambique has governed itself',
        letterTitle: 'The North is exposed',
        letterParagraphs: [
          'Mr President, without reinforcements or roads the posts of the North remain exposed. FRELIMO attacked two villages in Cabo Delgado and settled on the Maconde plateau.',
          'The province holds. But every month that passes costs more than the 135 thousand I asked for.',
        ],
      },
    },
  },
  req_aida_feridos: {
    title: 'The wounded men’s train',
    summary: '60 thousand contos to bring wounded soldiers from Africa home to their parents for Christmas.',
    letter: [
      'Mr President, I have heard that there are wounded men from Guinea and Mozambique spending Christmas in the hospitals of Bissau and Lourenço Marques, far from their mothers. I ask for 60 thousand contos to bring those who can travel home by ship and train.',
      'My Manuel is well, as well as one can be in Angola. Other mothers are not so lucky; at least let them have their sons at the table.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The wounded reached home for Christmas',
        letterParagraphs: [
          'Mr President, I do not know how to thank you: one hundred and twenty wounded men reached home before Christmas, some on crutches, some by ship and train, each with his mother at the door.',
          'In Coimbra the mothers who received them say the Government, when it wants to, remembers people. I promised to write and tell you it was not only the newspapers that noticed.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'Half the wounded reached home',
        letterParagraphs: [
          'Mr President, 30 thousand brought sixty wounded men home, while those from the islands stayed watching the mainland from afar.',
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
    summary: '90 thousand contos for a network of informers in Paris, Madrid and Rio de Janeiro after Delgado’s death.',
    letter: [
      'Mr President, after Olivença the opposition will redouble its propaganda abroad and every eye will be on us. I ask for 90 thousand contos to pay informers in Paris, Madrid and Rio de Janeiro and to listen in on exiles’ meetings.',
      'I do not ask you to arrest anyone: I ask you to know first what they are going to say.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'The informer network is in place',
        letterParagraphs: [
          'Mr President, the network is in place in three cities. In the first month it told us of two opposition meetings before they ended and of a newspaper preparing an article on Olivença.',
          'In Paris, no conversation between exiles reaches London without first reaching Lisbon. As for what foreign newspapers say about us, that cannot be bought with escudos.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'Informers for half of Europe',
        letterParagraphs: [
          'Mr President, 45 thousand paid for informers in Paris and Madrid; in Rio de Janeiro, only an occasional correspondent.',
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
    summary: '85 thousand contos for schools, medicines and roofs at three missions in Uíge.',
    letter: [
      'Mr President, three missions in the North have received threats and two attached schools have been closed. Families still send their children, but roofs, quinine and books are lacking. I ask for 85 thousand contos.',
      'I do not ask for armed protection: I ask for open schools and medicines. An open school is harder to burn than a flag.',
    ],
    options: {
      sim: {
        label: 'Grant the 85 thousand contos',
        letterTitle: 'The schools of Uíge have reopened',
        letterParagraphs: [
          'Mr President, the three schools have reopened with new roofs and books; the missions received quinine, serum and a midwife. Families are sending their children again in the morning.',
          'There is still fear in the North. But a school is the one thing nobody can explain to a child any other way.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Two schools have reopened',
        letterParagraphs: [
          'Mr President, 40 thousand reopened two schools and bought medicines for one mission. The third remains shut.',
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
    summary: '105 thousand contos for food, health posts and administrators on the Maconde plateau.',
    letter: [
      'Mr President, after Águia the Maconde plateau has been left without people: the villages fled into the bush and to Tanzania. I ask for 105 thousand contos for food, health posts and administrators to bring the State in behind the troops.',
      'Without people, the plateau is only bush. And in the bush, whoever is there rules.',
    ],
    options: {
      sim: {
        label: 'Grant the 105 thousand contos',
        letterTitle: 'The plateau has people and bread again',
        letterParagraphs: [
          'Mr President, the food and health posts brought some families back to the villages of the plateau. Three now have an administrator, a teacher and a nurse.',
          'FRELIMO remains in the forests, but it is beginning to lack people to feed it. The Maconde chiefs came to Mueda asking for more schools.',
        ],
      },
      parcial: {
        label: 'Grant in part — 55 thousand',
        letterTitle: 'Food for half the plateau',
        letterParagraphs: [
          'Mr President, 55 thousand kept the health posts running and distributed food to half the villages. The other half remains in the bush.',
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
    summary: '55 thousand contos to reopen the school in Chai with a roof, books and a second teacher.',
    letter: [
      'Mr President, I am a teacher in Chai, where the war began. The school lost its roof and half its children; those who stayed sit on the ground in the shade of a mango tree. I ask for 55 thousand contos for a roof, books, desks and to pay a second teacher.',
      'I do not ask for weapons or speeches. I ask for one room with a roof for fifty children who still want to learn to read.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The school in Chai has a new roof',
        letterParagraphs: [
          'Mr President, the school has a zinc roof, desks and new books, and there are two of us teaching. Fifty-three children came back, some from the bush with their mothers.',
          'The mothers say that with the school open they no longer have to choose between sending their children to Tanzania and watching them grow up unable to read. Thank you, in the name of Chai.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'The school in Chai reopened with half the desks',
        letterParagraphs: [
          'Mr President, 25 thousand roofed half the school and bought twenty desks. The other children still sit on the ground.',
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
    summary: '70 thousand contos for Christmas rotations and leave for officers in eastern Angola.',
    letter: [
      'Mr President, in the East officers who have had no leave in 1965 ask to spend Christmas at home. I ask for 70 thousand contos for rotations, fares and rations for those who stay.',
      'It is not much: it is one Christmas. But for a man who has been in the bush for two years, a Christmas at home is worth a promotion.',
    ],
    options: {
      sim: { label: 'Grant the 70 thousand contos' },
      parcial: { label: 'Grant in part — 40 thousand' },
      nao: { label: 'Refuse — the war does not stop for Christmas' },
    },
  },
  req_mendes_unita: {
    title: 'The East and UNITA',
    summary: '90 thousand contos for roads, guides and garrisons in eastern Angola before UNITA takes root.',
    letter: [
      'Mr President, in the East the name of Savimbi and UNITA is circulating. It is still a small group, but it knows the bush and speaks the language of the villages. I ask for 90 thousand contos for roads, guides and garrisons in Moxico.',
      'Whoever arrives first with a road and an administration does not have to conquer the village afterwards.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'The East has roads and guides',
        letterParagraphs: [
          'Mr President, the roads reached three villages in Moxico and local guides enlisted. UNITA no longer moves without being seen.',
          'There is still bush enough for everyone. But the State got to some villages first.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'Half the roads of the East',
        letterParagraphs: [
          'Mr President, 45 thousand paid for one track and two guides. The other half of the East is still waiting.',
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
    summary: '55 thousand contos for scholarships and transport for the students of the Malanje course.',
    letter: [
      'Mr President, the students of the teachers’ course come from villages ten and twenty kilometres away, and many stop coming because they have nothing to eat and nowhere to sleep. I ask for 55 thousand contos for scholarships and transport.',
      'A good teacher in a village is worth more than a battalion — and costs less.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The students no longer miss classes',
        letterParagraphs: [
          'Mr President, with the scholarships and transport all thirty-two students came. Some bring their lunch wrapped in a banana leaf.',
          'Next year they will be teachers in their own lands.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'Half the scholarships',
        letterParagraphs: [
          'Mr President, 25 thousand paid scholarships for half the students. The others still walk the road on foot, when they can.',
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
    summary: '130 thousand contos to arm and pay village militias and local soldiers in Guinea.',
    letter: [
      'Mr President, the garrisons are too few for so many villages. I ask for 130 thousand contos to arm and pay village militias and recruit local soldiers who know the rice paddies.',
      'Whoever defends his own land need not wait for Lisbon.',
    ],
    options: {
      sim: {
        label: 'Grant the 130 thousand contos',
        letterTitle: 'The village militias are on their feet',
        letterParagraphs: [
          'Mr President, the village militias have received rifles and pay. They know the paths and warn the garrison before the PAIGC arrives.',
          'In two villages the guerrillas were met with stones. That cannot be bought in Lisbon; it is paid for in trust.',
        ],
      },
      parcial: {
        label: 'Grant in part — 60 thousand',
        letterTitle: 'Militias in half the villages',
        letterParagraphs: [
          'Mr President, 60 thousand armed half the planned villages. The others remain left to themselves.',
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
    summary: '120 thousand contos for roads, schools and administration in the East and Moxico.',
    letter: [
      'Mr President, I have taken office in Luanda and toured the East. There are villages without an administrator, without a school and without a road; UNITA arrives first with promises. I ask for 120 thousand contos for roads, schools and administrative chiefs.',
      'Angola is not governed from Luanda. It is governed where the people are — and the people of the East are far from everything.',
    ],
    options: {
      sim: {
        label: 'Grant the 120 thousand contos',
        letterTitle: 'The East gained administrators and schools',
        letterParagraphs: [
          'Mr President, the East now has administrators, teachers and two new roads. UNITA is beginning to complain that the villages no longer open their doors to it.',
          'Much remains to be done. But the State is there now.',
        ],
      },
      parcial: {
        label: 'Grant in part — 60 thousand',
        letterTitle: 'Half the plan for the East',
        letterParagraphs: [
          'Mr President, 60 thousand opened one road and appointed four administrators. The schools were left for next year.',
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
    summary: '145 thousand contos for roads, wells and villages in the East and Moxico.',
    letter: [
      'Mr President, the East is a province the size of France with three sand roads. I ask for 145 thousand contos for roads, wells and villages linking the settlements to the garrisons and the market.',
      'The guerrillas live on distance. Shorten the distance and the guerrillas have nowhere to stay.',
    ],
    options: {
      sim: {
        label: 'Grant the 145 thousand contos',
        letterTitle: 'The East is closer',
        letterParagraphs: [
          'Mr President, the roads and wells have changed the East. Villages sell maize to the garrisons and send their children to school.',
          'UNITA is still in the bush, but it is no longer the only one promising a future.',
        ],
      },
      parcial: {
        label: 'Grant in part — 70 thousand',
        letterTitle: 'Half the roads of the East',
        letterParagraphs: [
          'Mr President, 70 thousand opened one road and three wells. Half the villages remain far from everything.',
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
    summary: '75 thousand contos for two schools and a dispensary in missions of northern Angola.',
    letter: [
      'Mr President, in the North the missions still do the work the State does not manage to do: schools, dispensaries, births. I ask for 75 thousand contos for two schools and a dispensary.',
      'Nobody here asks which side a sick man is on.',
    ],
    options: {
      sim: {
        label: 'Grant the 75 thousand contos',
        letterTitle: 'The Northern dispensary has opened',
        letterParagraphs: [
          'Mr President, the dispensary has opened and the two schools have roofs. In the first month the priest-doctor treated one hundred and eighty people.',
          'The war goes on outside. In here there is quinine and there are exercise books.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'One school and half a dispensary',
        letterParagraphs: [
          'Mr President, 40 thousand paid for one school and medicines for half the dispensary.',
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
    summary: '85 thousand contos for PIDE informers and infiltrators in northern Mozambique and Tanzania.',
    letter: [
      'Mr President, in Mozambique we are strong in the towns and blind in the bush. I ask for 85 thousand contos for informers in Cabo Delgado, Niassa and beside FRELIMO camps in Tanzania.',
      'Arresting in Lisbon is easy. What matters is knowing who enters through the Rovuma before they enter.',
    ],
    options: {
      sim: {
        label: 'Grant the 85 thousand contos',
        letterTitle: 'The network is in place in the North',
        letterParagraphs: [
          'Mr President, the network is in place in Cabo Delgado and Niassa. Our infiltrators reached FRELIMO camps in Tanzania.',
          'In Lisbon the foreign press speaks of “spy rings”. We call it intelligence.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Informers in Cabo Delgado',
        letterParagraphs: [
          'Mr President, 40 thousand paid for informers in Cabo Delgado. Niassa and Tanzania remain uncovered.',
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
    summary: '45 thousand contos to pay a second teacher and buy school supplies in Chai.',
    letter: [
      'Mr President, the school in Chai has sixty children and one teacher. I ask for 45 thousand contos to pay a second teacher and buy exercise books and chalk.',
      'The war took our roof; the school gave us back our children. Help me not to lose them again.',
    ],
    options: {
      sim: {
        label: 'Grant the 45 thousand contos',
        letterTitle: 'The school in Chai has two teachers',
        letterParagraphs: [
          'Mr President, there are two of us teachers and sixty children with new exercise books. The mothers no longer have to choose between school and the bush.',
          'Thank you, in the name of Chai.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'Exercise books for half the children',
        letterParagraphs: [
          'Mr President, 25 thousand bought exercise books for half the children. The second teacher is still unpaid.',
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
    summary: '150 thousand contos for Sector F, roads in Tete and protection for Cahora Bassa.',
    letter: [
      'Mr President, with Sector F, Tete needs roads, garrisons and engineers before FRELIMO comes down from Niassa. I ask for 150 thousand contos for Sector F and the road to Tete.',
      'Tete is the gateway to central Mozambique. Whoever closes it closes the country.',
    ],
    options: {
      sim: {
        label: 'Grant the 150 thousand contos',
        letterTitle: 'Sector F is operational',
        letterParagraphs: [
          'Mr President, Sector F has a staff, engineers and garrisons along the roads of Tete. The Zambian border is covered.',
          'FRELIMO has not yet reached the Zambezi. When it does, we will already be there.',
        ],
      },
      parcial: {
        label: 'Grant in part — 75 thousand',
        letterTitle: 'Half a Sector F',
        letterParagraphs: [
          'Mr President, 75 thousand installed the Sector F staff and opened half the road.',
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
    summary: '90 thousand contos for shelter, clothing and medicines for the victims of the Lisbon floods.',
    letter: [
      'Mr President, I saw the Lisbon floods from my window and then in the street, with the students’ brigades. There are families without homes, without clothes and without their children. I ask for 90 thousand contos for shelter, clothing and medicines.',
      'My Manuel is in Angola; other sons are under the mud. Help them.',
    ],
    options: {
      sim: {
        label: 'Grant the 90 thousand contos',
        letterTitle: 'The flood families have roofs',
        letterParagraphs: [
          'Mr President, the funds arrived before Christmas. There is shelter, clothing and medicine for the homeless.',
          'In Lisbon the students’ brigades and the Government worked side by side. It was the first time in years I heard both praised in the same sentence.',
        ],
      },
      parcial: {
        label: 'Grant in part — 45 thousand',
        letterTitle: 'Half the families received help',
        letterParagraphs: [
          'Mr President, 45 thousand housed half the families. The rest are still with relatives and in public halls.',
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
    summary: '105 thousand contos for schools, roads and garrisons in Guinea before the handover of command.',
    letter: [
      'Mr President, my time in Bissau is nearing its end. Before handing over command, I ask for 105 thousand contos for schools, roads and garrisons in the villages of the south.',
      'I leave Guinea at war, but with schools open. It is little for what has been lost; it is much for those who stay.',
    ],
    options: {
      sim: {
        label: 'Grant the 105 thousand contos',
        letterTitle: 'Schulz hands over Guinea with schools open',
        letterParagraphs: [
          'Mr President, the schools and roads are done. I hand Guinea to my successor with the villages closer to the State than when I arrived.',
          'I leave you an unfinished war and a people who have not yet chosen a side. Good luck to you both.',
        ],
      },
      parcial: {
        label: 'Grant in part — 55 thousand',
        letterTitle: 'Half of Schulz’s works',
        letterParagraphs: [
          'Mr President, 55 thousand paid for two schools and one road.',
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
    summary: '60 thousand contos to place the first graduates of the course in rural schools.',
    letter: [
      'Mr President, the first students of the teachers’ course will graduate this year. I ask for 60 thousand contos to place them in rural schools in Malanje, with pay and materials.',
      'I do not ask you to celebrate the course: I ask you to give it work.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The new teachers left for the villages',
        letterParagraphs: [
          'Mr President, the eighteen graduates went to rural schools in Malanje and the interior. Each takes a letter from me and a notebook of plans.',
          'For the first time there are teachers who come from the land and want to stay there.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'Half the teachers placed',
        letterParagraphs: [
          'Mr President, 30 thousand placed half the graduates.',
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
    summary: '135 thousand contos for schools, health, local troops and roads in Guinea with Spínola in Bissau.',
    letter: [
      'Mr President, I have reached Bissau and seen the province with my own eyes: there are people who have not yet chosen a side. I ask for 135 thousand contos for schools, health posts, local troops and roads.',
      'Guinea is decided in the villages, not in Lisbon. Give me the means and I will give you the province.',
    ],
    options: {
      sim: {
        label: 'Grant the 135 thousand contos',
        letterTitle: 'Spínola wins villages',
        letterParagraphs: [
          'Mr President, schools and health posts have opened; local troops have grown and roads have reached new villages.',
          'The PAIGC remains strong, but it is no longer the only flag in the interior. I ask you for time — and courage for what comes next.',
        ],
      },
      parcial: {
        label: 'Grant in part — 70 thousand',
        letterTitle: 'Spínola advances with half the means',
        letterParagraphs: [
          'Mr President, 70 thousand opened schools in half the planned villages.',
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
    summary: '130 thousand contos for roads, schools and administration in eastern Angola.',
    letter: [
      'Mr President, in the East UNITA already has schools and promises; we have roads and administration in half the villages. I ask for 130 thousand contos to reach the other half.',
      'The East is decided by the school and the road, not by barbed wire.',
    ],
    options: {
      sim: {
        label: 'Grant the 130 thousand contos',
        letterTitle: 'The East has administration everywhere',
        letterParagraphs: [
          'Mr President, the roads and schools reached Moxico. UNITA complains that the villages no longer obey it.',
          'Angola is ours for the time being — and the time being depends on these things.',
        ],
      },
      parcial: {
        label: 'Grant in part — 65 thousand',
        letterTitle: 'Half the East covered',
        letterParagraphs: [
          'Mr President, 65 thousand paid for two more roads and one school.',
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
    summary: '70 thousand contos to open Malanje’s first secondary school, with classrooms, books and teachers.',
    letter: [
      'Mr President, students from the teachers’ course already teach in the villages and ask me to continue their studies. There is no secondary school in Malanje. I ask for 70 thousand contos to open the first.',
      'A people that learns to read does not turn back. Help us give it the second book.',
    ],
    options: {
      sim: { label: 'Grant the 70 thousand contos' },
      parcial: { label: 'Grant in part — 40 thousand' },
      nao: { label: 'Refuse — no funds for a secondary school' },
    },
  },
  req_mbala_1969: {
    title: 'Schools for the new time',
    summary: '55 thousand contos for classrooms, books and teachers in Malanje, in the new Government’s first year.',
    letter: [
      'Mr President, the new Government speaks of movement. In Malanje, the movement that is missing is a classroom with a roof and books for the children who have finished the teachers’ course.',
      'I ask for 55 thousand contos. I do not ask you for speeches: I ask for desks.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The Malanje schools opened',
        letterParagraphs: [
          'Mr President, the classrooms opened with new desks and books. Sixty children learned to read this year.',
          'Thank you for remembering Malanje.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'Half the desks',
        letterParagraphs: [
          'Mr President, 25 thousand paid for half the desks. The other children remain on the floor.',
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
    summary: '85 thousand contos for leave, rotation and rest for officers in eastern Angola.',
    letter: [
      'Mr President, officers in the East have been asking for leave for two years. I ask for 85 thousand contos for rotations and rest.',
      'A rested officer makes fewer mistakes and obeys better.',
    ],
    options: {
      sim: {
        label: 'Grant the 85 thousand contos',
        letterTitle: 'The officers went on leave',
        letterParagraphs: [
          'Mr President, the first group left for Lisbon. Those who stayed look like different men.',
          'Thank you for remembering the men.',
        ],
      },
      parcial: {
        label: 'Grant in part — 40 thousand',
        letterTitle: 'Half the leave',
        letterParagraphs: [
          'Mr President, 40 thousand paid for half the leave.',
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
    summary: '130 thousand contos for schools, health and local troops in Guinea, in the year of Mar Verde.',
    letter: [
      'Mr President, after Mar Verde, Guinea needs a policy, not only coups. I ask for 130 thousand contos for schools, health posts and local troops.',
      'Every tabanca with a school is a tabanca that does not open its door to the PAIGC.',
    ],
    options: {
      sim: {
        label: 'Grant the 130 thousand contos',
        letterTitle: 'Guinea has schools and local troops',
        letterParagraphs: [
          'Mr President, schools and health posts have opened in new tabancas and the local troops have grown.',
          'The PAIGC remains strong, but it is no longer the only flag in the interior.',
        ],
      },
      parcial: {
        label: 'Grant in part — 65 thousand',
        letterTitle: 'Half of Guinea’s programme',
        letterParagraphs: [
          'Mr President, 65 thousand paid for half the planned schools and posts.',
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
    summary: '120 thousand contos for roads, schools and administration in eastern Angola.',
    letter: [
      'Mr President, in the East UNITA has already opened schools and promises justice; we have roads in half the villages. I ask for 120 thousand contos to reach the other half.',
      'Whoever has the school and the road does not need to win the war in the bush.',
    ],
    options: {
      sim: {
        label: 'Grant the 120 thousand contos',
        letterTitle: 'The East is closer to the State',
        letterParagraphs: [
          'Mr President, the roads and schools have reached Moxico.',
          'UNITA complains that the villages no longer obey it.',
        ],
      },
      parcial: {
        label: 'Grant in part — 60 thousand',
        letterTitle: 'Half the East covered',
        letterParagraphs: [
          'Mr President, 60 thousand paid for two roads and one school.',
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
    summary: '60 thousand contos for PIDE informants in student and trade-union circles.',
    letter: [
      'Mr President, the universities and bank workers have stirred again. I ask for 60 thousand contos for informants and wiretaps.',
      'It is better to know today what is being prepared than to arrest tomorrow those who have already taken to the streets.',
    ],
    options: {
      sim: {
        label: 'Grant the 60 thousand contos',
        letterTitle: 'The network is in the universities and banks',
        letterParagraphs: [
          'Mr President, the network informed us of three meetings before they ended.',
          'The foreign press speaks of policing the universities.',
        ],
      },
      parcial: {
        label: 'Grant in part — 30 thousand',
        letterTitle: 'Informants in half the faculties',
        letterParagraphs: [
          'Mr President, 30 thousand paid for half the network.',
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
    summary: '55 thousand contos to reopen schools and pay teachers on the Makonde plateau.',
    letter: [
      'Mr President, after the great operations, the schools on the plateau were left without roofs and without teachers. I ask for 55 thousand contos to reopen them.',
      'The children returned to the bush with their mothers. The school is the only thing that can bring them back.',
    ],
    options: {
      sim: {
        label: 'Grant the 55 thousand contos',
        letterTitle: 'The plateau schools reopened',
        letterParagraphs: [
          'Mr President, three schools have reopened with roofs and teachers.',
          'Some families have returned from the bush.',
        ],
      },
      parcial: {
        label: 'Grant in part — 25 thousand',
        letterTitle: 'One school reopened',
        letterParagraphs: [
          'Mr President, 25 thousand paid for one school.',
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
      'Mr President, Decree 353/73 allows Q.E.O. officers to enter the permanent cadre and affects the captains’ career. My comrades are furious — and it is not about politics: it is about justice.',
      'Revise the decree. If you order the arrest of those who complain, no one in Lisbon will know whom to trust when the hour comes.',
    ],
    options: {
      rever: { label: 'Revise the decree and negotiate with the captains' },
      reprimir: { label: 'Repress the Captains’ Movement' },
    },
  },
  req_mbala_1973: {
    title: 'Books and schools for 1974',
    summary: '60 thousand contos for books, desks and teachers in Malanje.',
    letter: [
      'Mr President, for 1974 I ask for 60 thousand contos for books and teachers. Malanje’s schools have waiting lists.',
      'If the new time comes, let it find children who know how to read.',
    ],
    options: {
      sim: { label: 'Grant the 60 thousand contos' },
      parcial: { label: 'Grant in part — 30 thousand' },
      nao: { label: 'Refuse — no funds for books' },
    },
  },
  req_mendes_1974: {
    title: 'The soldiers’ return',
    summary: '70 thousand contos to prepare rotations and the return of soldiers from Africa.',
    letter: [
      'Mr President, if April has come, the soldiers want to return. I ask for 70 thousand contos for rotations, transport and travel rations.',
      'Let us go home. We have waited long enough.',
    ],
    options: {
      sim: { label: 'Grant the 70 thousand contos' },
      parcial: { label: 'Grant in part — 40 thousand' },
      nao: { label: 'Refuse — the war is not over yet' },
    },
  },
  req_mbala_1974: {
    title: 'Schools for the new time',
    summary: '60 thousand contos for books, desks and teachers in Malanje for the new year.',
    letter: [
      'Mr President, the new time is at the door. In Malanje, the schools still have no desks and have waiting lists. I ask for 60 thousand contos.',
      'What happens in April matters less than what is taught afterwards.',
    ],
    options: {
      sim: { label: 'Grant the 60 thousand contos' },
      parcial: { label: 'Grant in part — 30 thousand' },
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
    title: 'The mandate and the Constituent Assembly',
    summary: 'Organise representation and prepare the road to a constitutional Government.',
    letter: [
      'Mr President, if the elections of 25 April 1975 take place, the PS may claim the mandate according to the result; if they were postponed, the popular assemblies will have to assume that role. The PPD, the CDS, the PCP and the MFA disagree about how to legitimise the Constituent Assembly.',
      'If there is a ballot, the constitutional Government will only be formed after the 1976 elections; if the vote is postponed, the calendar will have to be revised. The executive remains provisional in both cases, and the conquests of April cannot be erased by a partisan decision.',
    ],
    options: {
      governar_ps: {
        label: 'Prioritise the vote and prepare the constitutional Government',
        letterTitle: 'The vote and the mandate',
        letterParagraphs: [
          'Mr President, the Government prioritises the vote and opens talks with the democratic parties. If the elections take place, the mandate of the most voted party will be recognised; if they were postponed, the priority will be to reconstitute a legitimate Constituent Assembly.',
          'The executive remains provisional. The Constituent Assembly will write the Constitution with the electorate in mind; the formation of the constitutional Government will depend on the electoral calendar.',
        ],
      },
      partilhar: { label: 'Share power with the MFA and the PCP' },
      frente_popular: { label: 'Popular-front Government with the PCP and the radical left' },
    },
  },
  req_prec_retornados: {
    title: 'Hundreds of thousands on their way home',
    summary: 'Housing, work and documents for those arriving from the provinces and from transition zones.',
    letter: [
      'Mr President, planes and ships arrive every day from Luanda, Lourenço Marques and Bissau. People born in Africa who do not know Lisbon, who lost home, job and country in a week. Estimates speak of hundreds of thousands — and they will keep arriving until the calendar of decolonisation is resolved.',
      'A national reception plan gives them shelter and work, but costs millions and stirs the country. Screening camps save money and keep order, at the cost of yet another wound. Leaving everything to families and charitable societies is the cheapest — and the cruellest.',
    ],
    options: {
      acolher: {
        label: 'National reception and integration plan',
        letterTitle: 'The retornados have shelter and work',
        letterParagraphs: [
          'Mr President, reception centres operate in Lisbon, Oporto and Setúbal; there are documents, temporary housing and work in public works. Many still wait, but they are no longer alone.',
          'In schools there are children who arrived from Angola and speak of a land they left behind. Portugal is beginning to realise that they too are the country.',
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
      'Mr President, the constitutional text will be discussed in April, with or without an elected Constituent Assembly. There are three paths: a Constitution of compromise between pluralist democracy and the conquests of April; a Constitution of transition to socialism, which subordinates property to popular power; or a conservative revision, which halts the nationalisations and agrarian reform.',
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
      'Mr President, on 25 April 1976 we can decide whether to close the cycle opened in 1961 with free legislative elections or with a further postponement of the vote. The country is tired of revolutions and bombs; it wants to vote and wants to see the Government respect the vote.',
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
