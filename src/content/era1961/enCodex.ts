import type { CodexEntry } from './codex';

export interface EnCodexEntry {
  name: string;
  kicker: string;
  paragraphs: string[];
  fiction?: string;
}

export const EN_CODEX: Record<string, EnCodexEntry> = {
  salazar: {
    name: 'António de Oliveira Salazar',
    kicker: 'President of the Council · 1889–1970',
    paragraphs: [
      'Professor of Finance at the University of Coimbra, Minister of Finance in 1928 and President of the Council since 1932. He governs the Estado Novo with an iron hand, accumulating portfolios and deciding by decree. On 13 April 1961 he also takes over National Defence, after the Abrilada, and holds it until December 1962.',
      'His private life is austere and solitary: unmarried, with no family of his own. The colonial war consumes his last years in power: in September 1968 he suffers a stroke and is removed from politics.',
    ],
    fiction: 'In this game, the player may act differently from the historical Salazar — including in his private life. Those choices are alternate history, not historical fact.',
  },
  tomas: {
    name: 'Américo Tomás',
    kicker: 'President of the Republic · 1894–1987',
    paragraphs: [
      'A rear admiral in the Navy, he was elected President of the Republic in 1958, officially defeating Humberto Delgado, the opposition candidate, who denounced fraud. The Presidency holds reserve powers, especially in crises; in 1961–62 it backs the Government\'s colonial policy without reservation.',
    ],
  },
  botelho: {
    name: 'Júlio Botelho Moniz',
    kicker: 'Minister of National Defence · 1900–1970',
    paragraphs: [
      'Army general, Minister of National Defence since 1958. In March 1961 he met the US ambassador, admitted reforms and gathered senior commanders to discuss replacing the Government. The attempted coup of 13 April 1961 — the "Abrilada" — failed and led to his dismissal.',
    ],
    fiction: 'The Council of Ministers dialogues are fictionalised from the documented facts.',
  },
  moreira: {
    name: 'Adriano Moreira',
    kicker: 'Minister for the Overseas Provinces · 1922–2022',
    paragraphs: [
      'Professor at the Instituto Superior de Estudos Ultramarinos (Higher Institute for Overseas Studies, Lisbon), close to lusotropicalism, he was Under-Secretary of State for Overseas Administration when he was called to the Ministry of Overseas on 13 April 1961. He advocates a "progressive and irreversible autonomy" for the provinces: he repeals the Native Statute (Estatuto dos Indígenas, September 1961), has the Rural Labour Code approved (April 1962, in force from 1 October) and creates the General University Studies in Angola and Mozambique (August 1962). He is dismissed on 4 December 1962, after the failure of the Overseas Council plenary and the victory of the integrationist theses; his line of progressive autonomy is left without a patron.',
    ],
  },
  nogueira: {
    name: 'Alberto Franco Nogueira',
    kicker: 'Minister of Foreign Affairs · 1961–1969',
    paragraphs: [
      'A career diplomat, director-general of Political Affairs since 1959, he succeeds Marcello Mathias at the Foreign Ministry (Palácio das Necessidades) on 4 May 1961. At the UN he defends the unitarist thesis — Portugal one and indivisible, the overseas provinces are not non-self-governing territories — with a skill that earns him respect even among adversaries.',
    ],
    fiction: 'Fictionalised dialogues based on documented positions.',
  },
  caetano: {
    name: 'Marcelo Caetano',
    kicker: 'Rector of the University of Lisbon · 1906–1980',
    paragraphs: [
      'A law professor, former national commissioner of the Portuguese Youth (Mocidade Portuguesa) and one of the ideologues of the Estado Novo, he is rector of the University of Lisbon in 1962. In March of that year he protests against the riot police entering the University City and resigns on 5 April, when the Government maintains the ban on Student Day.',
      'In February 1962, a Memorial attributed to him proposes a federalist solution for the Overseas; Salazar orders it withdrawn. His theses were present at the plenary of the Overseas Council in October 1962, where the unitarist current won. He will succeed Salazar in September 1968.',
    ],
  },
  galvao: {
    name: 'Henrique Galvão',
    kicker: 'Oppositionist · 1895–1970',
    paragraphs: [
      'A former Army officer and colonial administrator, he breaks with the Estado Novo in the 1940s and is imprisoned. Exiled in Venezuela, in January 1961 he leads the seizure of the liner Santa Maria at the head of a commando of the Iberian Revolutionary Liberation Directorate (DRIL). The operation — "Dulcineia" — ends in Recife, with political asylum in Brazil.',
    ],
  },
  delgado: {
    name: 'Humberto Delgado',
    kicker: 'General, opposition candidate · 1906–1965',
    paragraphs: [
      'An Air Force general, opposition candidate for the Presidency in 1958, where his phrase "Obviamente, demito-o!" ("Obviously, I will dismiss him!") became famous. Officially defeated with about a quarter of the vote, he denounced fraud. In exile, in 1960, he advocated a programme respecting "the general principle of self-determination" of the peoples under the Portuguese flag. He is assassinated by the PIDE on 13 February 1965.',
    ],
  },
  vassalo: {
    name: 'Manuel Vassalo e Silva',
    kicker: 'Governor-General of the State of India',
    paragraphs: [
      'General, governor-general and commander-in-chief in Goa in December 1961. Faced with the Indian invasion, he disobeys the order to resist to the end and signs an unconditional surrender on 19 December, claiming to avoid a pointless massacre. About three thousand Portuguese soldiers are taken prisoner. On his return, he is court-martialled and expelled from the Army.',
    ],
  },
  roberto: {
    name: 'Holden Roberto',
    kicker: 'Leader of UPA / FNLA · 1923–2007',
    paragraphs: [
      'Leader of the Union of the Peoples of Angola (União das Populações de Angola, UPA), a nationalist organisation with bases in the Congo-Léopoldville. On 15 March 1961 the UPA launches attacks in northern Angola. In March 1962 it merges with other groups and creates the FNLA; in April it forms the Revolutionary Government of Angola in Exile (GRAE).',
    ],
  },
  cabral: {
    name: 'Amílcar Cabral',
    kicker: 'Founder of the PAIGC · 1924–1973',
    paragraphs: [
      'A Guinean-Cape Verdean agronomist, in 1956 he founds the African Party for the Independence of Guinea and Cape Verde (PAIGC), with the motto "Unity and Struggle" ("Unidade e Luta") and a programme of equality regardless of ethnicity, sex or origin. The armed struggle begins in Guinea in January 1963, with bases in Guinea-Conakry and liberated zones where the PAIGC organises schools, courts and popular assemblies.',
    ],
  },
  'estado-novo': {
    name: 'The Estado Novo (New State)',
    kicker: 'Corporate dictatorship · 1933–1974',
    paragraphs: [
      'An authoritarian regime founded by the Constitution of 1933, under Salazar\'s leadership. Executive power concentrated in the President of the Council, a single party (União Nacional, National Union), a National Assembly without legal opposition, corporate unions, prior censorship and a political police (PIDE).',
      'Opposition is tolerated in staged elections and repressed outside them: arrests, deportations, surveillance. In 1958 the direct presidential election gives Humberto Delgado 23 to 25% of the official vote; in 1959 the Government abolishes direct suffrage for the office.',
    ],
  },
  ultramar: {
    name: 'Overseas Provinces',
    kicker: 'The unitarist thesis',
    paragraphs: [
      'After the constitutional revision of 1951, the colonies are renamed "overseas provinces", integrated into a "pluriracial and multicontinental nation" and politically one with the metropole. The thesis serves to refuse UN jurisdiction over Angola, Guinea and Mozambique.',
      'The UN General Assembly rejects it: in December 1960, Resolution 1514 (XV) proclaims the Declaration on the Granting of Independence; Resolution 1541 (XV) sets out the principles and the three paths to self-government — independence, free association or integration with an independent State; Resolution 1542 (XV) declares that Portugal must transmit information on the listed territories.',
    ],
  },
  pide: {
    name: 'PIDE',
    kicker: 'International and State Defence Police',
    paragraphs: [
      'The regime\'s political police, responsible for surveillance, arrest and interrogation of opponents, at home and abroad. It also operates in the overseas provinces, with informant networks and delegations in Luanda, Bissau and Lourenço Marques; it is reorganised in April 1961 (Decree-Law No. 43 582) for the war overseas and, from April 1962, is headed by Fernando da Silva Pais. It is not the State\'s only intelligence service.',
    ],
  },
  'santa-maria': {
    name: 'The seizure of the Santa Maria',
    kicker: '22 January to 2 February 1961',
    paragraphs: [
      'The liner Santa Maria, of the Companhia Colonial de Navegação (Colonial Navigation Company), is seized in the early hours of 22 January 1961 by about two dozen DRIL men led by Captain Henrique Galvão. On board were some 600 passengers and 350 crew; one officer dies resisting. The ship is renamed "Santa Liberdade" and, after days of international search, enters Recife on 2 February. The attackers receive asylum in Brazil; the ship returns to Lisbon on 16 February.',
      'She was a transatlantic liner on the Lisbon–Venezuela–Curaçao–Miami run. The DRIL seizure, known as Operation "Dulcineia", was not ordinary piracy: it sought to denounce the Estado Novo before international opinion. For Salazar\'s Government it was an act of piracy and banditry in the service of foreign interests; for the opposition, a public indictment of the regime. In the game, the ship\'s disappearance opens the opening scene and the briefing of March 1961.',
    ],
  },
  cassanje: {
    name: 'Baixa do Cassange',
    kicker: 'January–February 1961',
    paragraphs: [
      'A cotton-producing region in the district of Malanje, under the exploitation of Cotonang. The growers, forced to produce cotton at low prices, refuse to work and burn seeds in early 1961, in a movement crossed by a cult of Mary. The revolt is violently repressed by the authorities and the company.',
    ],
  },
  marco: {
    name: '4 February and 15 March 1961',
    kicker: 'The start of the war in Angola',
    paragraphs: [
      'On 4 February 1961, armed groups attack prisons and police stations in Luanda; the MPLA claims the action as the beginning of the armed struggle. On 15 March, the UPA launches simultaneous attacks on farms and settlements in northern Angola: between 300 and 800 settlers are killed in the following weeks (some estimates are higher), and reprisals by the Army and militias kill between 4,000 and 50,000 among the African population, according to various authors. About 150,000 Angolans take refuge in the Congo.',
    ],
  },
  abrilada: {
    name: 'The Abrilada',
    kicker: '13 April 1961',
    paragraphs: [
      'An attempted military coup led by the Minister of Defence, General Botelho Moniz, with the support of senior officers and contacts with the American ambassador. The plan was detected mainly by loyal officers, notably the Air Force officer Kaúlza de Arriaga. Salazar reacts immediately: the ministers implicated are dismissed at their own request and, on the same day, Salazar takes over Defence, Mário Silva the Army and Adriano Moreira the Overseas. On 4 May, Franco Nogueira takes over Foreign Affairs.',
    ],
  },
  onu: {
    name: 'The UN and self-determination',
    kicker: 'Resolutions 1514, 1541, 1542 (1960) and 163 (1961)',
    paragraphs: [
      'In December 1960 the UN General Assembly adopts the Declaration on the Granting of Independence to Colonial Countries and Peoples (1514), the principles for determining non-self-governing territories (1541) and the list of territories under Portuguese administration (1542). Resolution 1541 admits three forms of self-government: independence, free association with an independent State or integration with an independent State.',
      'On 9 June 1961, the Security Council adopts Resolution 163 on Angola. On 19 December 1961, General Assembly Resolution 1699 (XVI) creates the Committee of Seven to follow the Portuguese colonial question. Portugal rejects the UN\'s competence and invokes the thesis of the overseas provinces.',
    ],
  },
  goa: {
    name: 'Goa, Damão and Diu',
    kicker: '17–19 December 1961',
    paragraphs: [
      'On the night of 17 to 18 December 1961, some 45,000 Indian troops enter Goa, Damão and Diu. Dabolim airport is bombed and communications with Lisbon fall silent. Vassalo e Silva surrenders on 19 December, after 36 hours of operations, disobeying the order to resist to the end. About three thousand soldiers are taken prisoner. Portugal never recognises Indian sovereignty over Goa until 1974.',
    ],
  },
  crise62: {
    name: 'The 1962 academic crisis',
    kicker: '24 March – June 1962',
    paragraphs: [
      'On 24 March 1962, riot police occupy the University City of Lisbon to prevent the Student Day commemorations. There follows an "academic mourning" — a class boycott — in Lisbon and Coimbra, lasting until June. The Government authorises the celebrations for 7 and 8 April, but reverses on 5 April; that day Marcelo Caetano, rector of the University of Lisbon, resigns. In May, a hunger strike begun by 81 students in the canteen ends with hundreds detained (up to about 1,500, according to the student associations). Censorship keeps the country from knowing; the foreign press reports it.',
    ],
  },
  reformas62: {
    name: 'Moreira\'s reforms (1961–62)',
    kicker: 'Citizenship, labour, land and education',
    paragraphs: [
      'Three distinct instruments, on three distinct dates. (1) The end of compulsory crops — cotton — comes out of the 1961 legislation (Decree No. 43 639, of 2 May, and the reorganisation of the cotton institutes in August). (2) On 6 September 1961, Decree-Law No. 43 893 repeals the Native Statute and a package of decrees regulates land (Decree No. 43 894), chieftaincies and courts. (3) On 27 April 1962 the Rural Labour Code is published (Decree No. 44 309), regulating contracts, wages and inspection of rural labour and entering into force on 1 October 1962 — it does not ban compulsory crops.',
      'On 21 August 1962 the General University Studies in Angola and Mozambique are created (Decree-Law No. 44 530); classes only begin in 1963. Political autonomy for the provinces is refused by the revision of the Organic Law of the Overseas in 1963; Moreira is dismissed on 4 December 1962. At the Overseas Council of October 1962 there was discussion of unity, federalism (a Memorial attributed to Caetano, of February 1962, withdrawn by order of Salazar) and progressive autonomy — including a study to give Cape Verde a statute similar to that of the adjacent islands.',
    ],
  },
  cotonang: {
    name: 'Cotonang',
    kicker: 'Companhia Geral dos Algodões de Angola (General Cotton Company of Angola)',
    paragraphs: [
      'A Portuguese-Belgian company that exploited cotton in the Baixa do Cassange, in Malanje, through the compulsory-crops regime: growers were forced to sow cotton and sell the crop at prices set by the company.',
      'In January 1961, growers refused to sow and burned the seeds; the revolt was violently repressed. The compulsory cotton-crops regime was abolished in 1961 (Decree No. 43 639, of 2 May, and reorganisation of the cotton institutes in August).',
      'See also [[cassanje|Baixa do Cassange]] and [[reformas62|Moreira\'s reforms]].',
    ],
  },
  upa: {
    name: 'UPA, FNLA and GRAE',
    kicker: 'Angolan nationalist movements',
    paragraphs: [
      'The Union of the Peoples of Angola (UPA), of [[roberto|Holden Roberto]], was founded in the 1950s among exiles in the Congo and had bases in the Congo-Léopoldville. On 15 March 1961 it launched coordinated attacks on farms and settlements in northern Angola.',
      'On 27 March 1962, the UPA merged with other groups and gave rise to the National Front for the Liberation of Angola (FNLA); on 5 April 1962 the Revolutionary Government of Angola in Exile (GRAE) was announced, with Holden Roberto as prime minister.',
      'The FNLA rivalled the [[mpla|MPLA]] for international recognition and for leadership of the armed struggle.',
    ],
  },
  mpla: {
    name: 'MPLA',
    kicker: 'Popular Movement for the Liberation of Angola (Movimento Popular de Libertação de Angola)',
    paragraphs: [
      'Founded in 1956, with Agostinho Neto among its leading figures, the MPLA claims the attacks of 4 February 1961 in Luanda as the start of the armed struggle.',
      'In 1962 it was divided and rebuilding; it sought to establish itself in the Dembos and in Cabinda and maintained networks in Luanda. Its main external base was the Congo-Léopoldville.',
    ],
  },
  paigc: {
    name: 'PAIGC',
    kicker: 'African Party for the Independence of Guinea and Cape Verde',
    paragraphs: [
      'Founded in 1956 by [[cabral|Amílcar Cabral]] and other Guinean and Cape Verdean nationalists, with the motto "Unity and Struggle" and the goal of liberating Guinea and Cape Verde.',
      'The armed struggle in Guinea begins in January 1963, with bases in Guinea-Conakry, and organises liberated zones with schools, courts and popular assemblies.',
    ],
  },
  oit: {
    name: 'ILO — International Labour Organization',
    kicker: 'Geneva · forced labour in the colonies',
    paragraphs: [
      'In 1961, on a complaint from Ghana, the ILO set up a Commission of Inquiry that visited Angola and Mozambique and presented its report in February 1962, concluding that forced labour existed.',
      'The Rural Labour Code of 1962 was followed with attention by the ILO, but it was not what prompted the inquiry.',
    ],
  },
  colunas: {
    name: 'Columns and tracks (picadas)',
    kicker: 'The war in the bush',
    paragraphs: [
      '"Column" is the name given to forces advancing together through the interior — infantry, vehicles, artillery and sometimes cavalry — along roads and tracks cut through the bush.',
      'A "picada" is a track cut through the bush, often by bulldozers or machete, linking settlements and posts. Without tracks and without local guides, columns get lost and guerrilla ambushes become easier.',
    ],
  },
  sanzalas: {
    name: 'Sanzalas and aldeamentos',
    kicker: 'Rural settlements in Angola',
    paragraphs: [
      '"Sanzala" is the name given to African rural settlements in Angola — adobe or thatched houses, organised around the extended family and the traditional authority of the soba (chief).',
      'During the war, the Army sought to concentrate populations in guarded "aldeamentos" (resettlement villages), to separate them from the guerrillas. The measure protected some settlements and tore others from their land and crops.',
    ],
  },
  fuzileiros: {
    name: 'Marines and Commandos',
    kicker: 'Special forces of the Navy and Army',
    paragraphs: [
      'The Fuzileiros (Naval infantry/Marines) and the Army Commandos were special troops, trained for raids, landings and sensitive, short-duration operations.',
      'They were not oriented towards psychological action among the populations — that was closer to the work of the Army and Air Force (transport, liaison and support to settlements).',
    ],
  },
  aide: {
    name: 'Dr. Nuno de Vasconcelos',
    kicker: 'Chief of Staff (Chefe de Gabinete) · fictional character',
    paragraphs: [
      'A young jurist from Coimbra, chief of staff to the President of the Council in this game. He organises audiences, takes files for signature and brings the day\'s news.',
      'He does not exist in the historical record: he is a fictional character created to give a face to the daily work of the office.',
    ],
    fiction: 'Entirely fictional character. Any resemblance to real persons is coincidental.',
  },
  secretary: {
    name: 'D. Helena de Sousa',
    kicker: 'Private secretary · fictional character',
    paragraphs: [
      'Private secretary in the office for more than ten years. She knows the President of the Council\'s schedule, the calls that do not get through and the files that wait.',
      'She is a fictional character, with no photograph: her portrait is an illustration without photographer credit, as the game\'s rule requires for anything not historical.',
    ],
    fiction: 'Entirely fictional character.',
  },
  tavares: {
    name: 'Álvaro da Silva Tavares',
    kicker: 'Governor-General of Angola · 1960–1961',
    paragraphs: [
      'Governor-General of Angola since January 1960, succeeded in June 1961 by General Venâncio Deslandes. He governed the early war in the North, with scarce military means and roads still to be opened.',
    ],
    fiction: 'The letters and requests attributed to Silva Tavares in this game are historical fiction built on the documented situation of Angola in 1961.',
  },
  deslandes: {
    name: 'Venâncio Augusto Deslandes',
    kicker: 'Governor-General and Commander-in-Chief of Angola · 1961–1962',
    paragraphs: [
      'General, governor-general and commander-in-chief of Angola from June 1961. He declared military operations in the North concluded in October 1961 and was dismissed in September 1962, after conflicts with the Minister for the Overseas.',
    ],
    fiction: 'The requests and letters attributed to him are historical fiction.',
  },
  mendes: {
    name: 'Captain Álvaro Mendes',
    kicker: 'Army officer in Angola · fictional character',
    paragraphs: [
      'A 31-year-old captain from Guarda, a caçadores (light infantry) officer in northern Angola. He writes to the President of the Council when the war the books tell does not seem to be the one he is living.',
      'He is the voice of the men who carry out Lisbon\'s decisions: he asks for helicopters, guides, roads, and reminds that numbers have names.',
    ],
    fiction: 'Entirely fictional character. Any resemblance to real persons is coincidental.',
  },
  mbala: {
    name: 'Dr. Joaquim Mbala',
    kicker: 'Primary-school teacher in Malanje · fictional character',
    paragraphs: [
      'A primary-school teacher in Malanje, 38 years old, trained at the primary teacher-training school. He asks for schools, books and salaries for teachers; he believes that teaching to read is the only thing still not on the other side.',
      'He is the Angolan face of the promise of education and citizenship that the regime claimed it wanted to fulfil.',
    ],
    fiction: 'Entirely fictional character.',
  },
  padre: {
    name: 'Father Manuel Torres',
    kicker: 'Missionary in northern Angola · fictional character',
    paragraphs: [
      'A Catholic missionary in the North, between Uíge and the Congo border, responsible for three missions and the sanzalas around them. He asks for roofs, medicines and protection for the populations.',
      'He does not play politics: he counts hunger, fear and the quinine that is missing.',
    ],
    fiction: 'Entirely fictional character.',
  },
  anacleto: {
    name: 'Anacleto Bento',
    kicker: 'Portuguese farmer in Uíge · fictional character',
    paragraphs: [
      'A Portuguese farmer in Uíge, 48 years old, a former Army sergeant. He asks for arms for the settlers\' self-defence militias after the attacks of March 1961.',
      'He is the voice of the northern settlers: those who stayed, those who armed themselves, those who boarded for Luanda.',
    ],
    fiction: 'Entirely fictional character.',
  },
  aida: {
    name: 'D. Aida Ramalho',
    kicker: 'Mother of a conscripted university student · fictional character',
    paragraphs: [
      'Mother of Manuel Ramalho, 19, a law student in Coimbra called up for the 1961 contingent. She writes to the President of the Council asking that her son be allowed to finish the year.',
      'It is not politics, as she says: it is a mother. She represents the families who pay for the war in letters.',
    ],
    fiction: 'Entirely fictional character.',
  },
  lobo: {
    name: 'Dr. Armando Lobo',
    kicker: 'PIDE inspector · fictional character',
    paragraphs: [
      'An inspector of the political police, 44 years old, responsible for the informant network in Luanda and the North. He asks for funds for wiretaps and informants: "with it, we can arrest beforehand".',
      'His effectiveness is measured in orders carried out and innocents detained.',
    ],
    fiction: 'Entirely fictional character.',
  },
  silvino: {
    name: 'Silvino Silvério Marques',
    kicker: 'Governor-General of Angola · 1962–1966',
    paragraphs: [
      'Colonel (later general) Silvino Silvério Marques was appointed Governor-General and High Commissioner of Angola on 4 October 1962, formally took office on 24 October and arrived in Angola on 5 November, in the succession following Deslandes; he remained in office until October 1966.',
      'He governed the military consolidation in the North and the launch of the aldeamentos and cultivation fields. His letters and requests in this game are historical fiction built on the documented situation of 1963.',
    ],
    fiction: 'Dialogue and correspondence fictionalised from the office and documented context; there is no documentary record of these letters.',
  },
  vasco: {
    name: 'Vasco António Martins Rodrigues',
    kicker: 'Governor-General of Guinea · 1962–1964',
    paragraphs: [
      'A captain-lieutenant (captain-de-mar-guerra, naval commander), Governor-General of Guinea from 1962 to May 1964, when he was replaced together with commander-in-chief Brigadier Fernando Louro de Sousa by Brigadier Arnaldo Schulz, who combined the two posts.',
      'He governed the province when the PAIGC\'s armed struggle began there, with the attack on the Tite barracks on 23 January 1963. His requests and letters in this game are historical fiction.',
    ],
    fiction: 'Dialogue and correspondence fictionalised; the biography and dates in office are documented.',
  },
  emilia: {
    name: 'D. Emília Pais',
    kicker: 'Housekeeper of the São Bento residence · fictional character',
    paragraphs: [
      'Housekeeper of the São Bento house, 61 years old, from Ribatejo. She keeps the President of the Council\'s small household, cooks, knows his schedule and is the first to notice when he does not come to dinner.',
      'She is the voice of Salazar\'s domestic life: the soup that goes cold, the light left on until dawn, the table laid for more than one place.',
    ],
    fiction: 'Entirely fictional character. Salazar\'s austerity and solitary life are documented; the housekeeper is not.',
  },
  guedes: {
    name: 'Dr. Antero Guedes',
    kicker: 'Physician and old Coimbra colleague · fictional character',
    paragraphs: [
      'A doctor in Fundão, 70 years old, an old Coimbra friend. He has treated Salazar since student days and is one of the few who speak to him without ceremony — and who call him by his name.',
      'He insists on check-ups, walks at dawn and fewer hours in the office. Salazar listens with the patience he gives old friends and promises him nothing.',
    ],
    fiction: 'Entirely fictional character. Any resemblance to real persons is coincidental.',
  },
  rebelo: {
    name: 'Mr. Joaquim Rebelo',
    kicker: 'Driver of the President of the Council · fictional character',
    paragraphs: [
      'Driver at São Bento for almost thirty years, 58 years old, from Vila Franca de Xira. Discreet, punctual, he knows Lisbon street by street and never comments on what he hears inside the car.',
      'In August 1962 he asks to hand over the steering wheel to someone else and return to his home town — "it is age", he says. Whoever takes the wheel from him also takes on the silence of the house.',
    ],
    fiction: 'Entirely fictional character. Salazar had drivers in the service of the State; this one, his story and his request are fiction.',
  },
  guine: {
    name: 'Portuguese Guinea',
    kicker: 'Province of Guinea · second front, 1963',
    paragraphs: [
      'A small, flat province, crossed by rivers and bolanhas (tidal rice fields), with an open border with Guinea-Conakry, where the PAIGC had its bases. In January 1963, with the attack on the Tite barracks, the war\'s second front opened there.',
      'Bissau, Bolama and Catió were the main Portuguese centres. The province had just over five thousand men in early 1963 and about nine thousand six hundred by the end of the year; the rivers and the bolanhas became the key to defence and infiltration.',
    ],
  },
  tite: {
    name: 'Tite and the start of the war in Guinea',
    kicker: '23 January 1963',
    paragraphs: [
      'The PAIGC attack on the Tite barracks, south of Bissau, on 23 January 1963, marked the start of the armed struggle in Guinea. The attack was not a complete surprise: the province was small, flood-prone and vulnerable to infiltration from Guinea-Conakry.',
    ],
  },
  oua: {
    name: 'Organisation of African Unity',
    kicker: 'Addis Ababa · 25 May 1963',
    paragraphs: [
      'Founded in Addis Ababa on 25 May 1963 by 32 independent African States. Its Liberation Committee, based in Dar es Salaam, became the main African channel for recognition, money and arms for the liberation movements.',
    ],
  },
  'resolucao-183': {
    name: 'Security Council Resolutions 180 and 183',
    kicker: '31 July and 11 December 1963',
    paragraphs: [
      'Resolution 180 (31 July 1963, 8 votes in favour and 3 abstentions) states that the thesis of the overseas provinces is contrary to the Charter and calls on States to refrain from giving assistance, including arms sales. Resolution 183 (11 December 1963, 10–0–1, France abstaining) deplores the failure of contacts, reaffirms self-determination, calls for an amnesty and requests a report by 1 June 1964.',
    ],
  },
  schulz: {
    name: 'Arnaldo Schulz',
    kicker: 'Governor-General and Commander-in-Chief of Guinea · 1964–1968',
    paragraphs: [
      'Brigadier (later general), he took office in Bissau on 20 May 1964 as Governor-General and Commander-in-Chief of Guinea, replacing Governor Vasco Rodrigues and commander-in-chief Brigadier Fernando Louro de Sousa and combining the two posts. He remained until May 1968, when he was replaced by Spínola.',
      'His governorship in Guinea became associated with the quadrícula (grid system), the protection of populations and the aldeamentos. His requests and letters in this game are historical fiction built on the documented situation.',
    ],
    fiction: 'Dialogue and correspondence fictionalised; the biography and dates in office are documented.',
  },
  almeida: {
    name: 'José Augusto da Costa Almeida',
    kicker: 'Governor-General of Mozambique · 1964–1968',
    paragraphs: [
      'Governor-General of Mozambique from 1964, succeeding Rear Admiral Sarmento Rodrigues, until 1968. He governed the province when FRELIMO opened the third front in Cabo Delgado and Niassa (September 1964).',
      'The correspondence and requests attributed to him in this game are historical fiction; the dates in office and the context are documented.',
    ],
    fiction: 'Dialogue and correspondence fictionalised from the office and documented context.',
  },
  amelia: {
    name: 'D. Amélia Mucavele',
    kicker: 'Primary-school teacher in Cabo Delgado · fictional character',
    paragraphs: [
      'A primary-school teacher in Chai, Cabo Delgado, 34 years old, where the war in Mozambique began in September 1964. She asks for a roof, books and a second teacher for the children who stayed.',
      'She is the voice of the populations of northern Mozambique, between FRELIMO and the Portuguese Army: people who did not choose the war and who still want a school with a roof.',
    ],
    fiction: 'Entirely fictional character. Any resemblance to real persons is coincidental.',
  },
  mocambique: {
    name: 'Mozambique',
    kicker: 'Province of Mozambique · third front, 1964',
    paragraphs: [
      'A Portuguese province in East Africa, with the North separated from the rest by the Messalo River and from abroad by Tanzania and Niassa; Zambia\'s independence (24 October 1964) opened Tete and Niassa to infiltration.',
      'On 25 September 1964, with attacks on Cóbue and Chai, FRELIMO opened the war\'s third front. The Makonde Plateau, in Cabo Delgado, became the main theatre.',
    ],
  },
  frelimo: {
    name: 'FRELIMO',
    kicker: 'Mozambique Liberation Front · founded in 1962',
    paragraphs: [
      'The Mozambique Liberation Front (Frente de Libertação de Moçambique), founded in 1962 and led by Eduardo Mondlane. With bases in Tanzania, it opened the armed struggle in Mozambique on the night of 24 to 25 September 1964, with attacks on Cóbue (Niassa) and Chai (Cabo Delgado); the official date is 25 September.',
      'It avoided large battles and sought to keep the population of the Makonde Plateau on its side, while the Portuguese Army tried to win through firepower and mobility.',
    ],
  },
  tridente: {
    name: 'Operation Tridente',
    kicker: 'Guinea · 14 January — 24 March 1964',
    paragraphs: [
      'A tripartite conventional offensive against the islands of Caiar, Como and Catungo, in Guinea, commanded by Lieutenant-Colonel Fernando Cavaleiro and organised by Brigadier Louro de Sousa. About 1,100 men, the 490th Cavalry Battalion (BCav 490), marines, paratroopers, artillery, aviation and Navy.',
      'The islands were retaken after seventy-one days, with nine Portuguese dead and forty-seven wounded and seventy-six guerrillas killed according to Portuguese reports. When most of the force withdrew, the PAIGC returned; it was a warning of the limits of conventional operations in Guinea.',
    ],
  },
  aguia: {
    name: 'Operation Águia (Eagle)',
    kicker: 'Mozambique · 2 July — 6 September 1965',
    paragraphs: [
      'An operation by Group 23 (BCaç 558 and the Nampula BCaç, with artillery and aviation) on the Makonde Plateau, between the Rovuma and the Messalo, in Cabo Delgado, conducted in phases of nomadisation.',
      'FRELIMO avoided battle, suffered few casualties and kept the population; in the end, the Portuguese garrisoned the main posts, but most of the plateau\'s population was outside their control.',
    ],
  },
  orgulhosamente: {
    name: '"Proudly alone" ("Orgulhosamente sós")',
    kicker: 'Speech of 18 February 1965',
    paragraphs: [
      'At the inauguration of the União Nacional leadership, Salazar declared: "we Portuguese, Europeans and Africans, fight without spectacle and without alliances, proudly alone". He cited the defence effort of three and a half million contos a year, plus hundreds of thousands from the provinces, and four years of struggle.',
      'The phrase became the summary of Portuguese foreign policy at the height of isolation: without weighty allies, without negotiation with the UN, with the three war fronts open.',
    ],
  },
  udi: {
    name: 'Rhodesia\'s UDI',
    kicker: '11 November 1965',
    paragraphs: [
      'Rhodesia\'s unilateral declaration of independence by Ian Smith, on 11 November 1965, broke with London. The United Kingdom imposed sanctions and organised the Beira Patrol; Lisbon refused to join, keeping the Mozambique corridor open and drawing closer to Salisbury and Pretoria.',
      'The episode worsened Portugal\'s diplomatic isolation: the alliance with London was reduced to words and Security Council Resolution 218 again condemned Portugal.',
    ],
  },
  'resolucao-218': {
    name: 'Security Council Resolution 218',
    kicker: '23 November 1965',
    paragraphs: [
      'A UN Security Council resolution on the territories under Portuguese administration, adopted on 23 November 1965 with seven votes in favour and four abstentions. It deplored Portugal\'s attitude and appealed to States to refrain from assisting its overseas policy.',
    ],
  },
  rebocho: {
    name: 'Camilo Rebocho Vaz',
    kicker: 'Governor-General of Angola · 1966–1972',
    paragraphs: [
      'Colonel (later general) Camilo Augusto de Miranda Rebocho Vaz was Governor-General and High Commissioner of Angola from 27 October 1966 to 1 November 1972, succeeding Silvino Silvério Marques.',
      'He governed Angola during the period of UNITA\'s expansion in the East and the Africanisation of the Army. His letters and requests in this game are historical fiction.',
    ],
    fiction: 'Dialogue and correspondence fictionalised from the office and documented context.',
  },
  spinola: {
    name: 'António de Spínola',
    kicker: 'Governor-General and Commander-in-Chief of Guinea · 1968–1973',
    paragraphs: [
      'Brigadier (later general), appointed on 2 May 1968 Governor-General and Commander-in-Chief of Guinea; he took office in Lisbon on 20 May and arrived in Bissau on 24 May, succeeding Arnaldo Schulz. He stayed in Guinea until 6 August 1973.',
      'In Guinea he sought to combine military action with contact with the populations and local troops, and later defended a political and federalist solution for the Overseas. In 1974 he would be President of the National Salvation Junta. His requests and lines in this game are historical fiction.',
    ],
    fiction: 'Dialogue and correspondence fictionalised from the documented biography and context.',
  },
  unita: {
    name: 'UNITA',
    kicker: 'National Union for the Total Independence of Angola · 1966',
    paragraphs: [
      'Founded in March 1966 at Tchocué do Muangai, in Moxico, by Jonas Savimbi and dissidents from the FNLA and the MPLA; the PIDE registered its creation on 11 April 1966.',
      'Based in eastern Angola and supported among the Ovimbundu populations, it became the third movement of the Angolan armed struggle, alongside the FNLA and the MPLA.',
    ],
  },
  cheias1967: {
    name: 'The floods of November 1967',
    kicker: 'Lisbon · 25 and 26 November 1967',
    paragraphs: [
      'Torrential rain on the night of 25 to 26 November 1967 caused catastrophic floods in the Lisbon region: 462 official deaths, perhaps up to seven hundred, and about twenty thousand houses destroyed.',
      'Lisbon students organised relief brigades and were afterwards persecuted by the regime — a landmark episode in the radicalisation of university youth.',
    ],
  },
  'mar-verde': {
    name: 'Operation Mar Verde (Green Sea)',
    kicker: 'Conakry · 21–22 November 1970',
    paragraphs: [
      'A Portuguese amphibious raid against Conakry, with marines and Guinean dissidents, to overthrow Sékou Touré, neutralise the PAIGC and free 26 Portuguese prisoners.',
      'The prisoners were freed, but Touré survived and Cabral was out of the country; the OAU and the UN condemned Portugal (Resolution 290, 8 December 1970).',
    ],
  },
  'no-gordio': {
    name: 'Operation Nó Górdio (Gordian Knot)',
    kicker: 'Mozambique · 1 July — 6 August 1970',
    paragraphs: [
      'The largest operation of the war, commanded by Kaúlza de Arriaga on the Makonde Plateau: more than eight thousand men, commandos, paratroopers, marines, artillery and aviation.',
      'FRELIMO\'s three main bases were found abandoned; the guerrillas withdrew to Tete and the plateau was left without population. A political and media victory, militarily inconclusive.',
    ],
  },
  wiriyamu: {
    name: 'Wiriyamu',
    kicker: 'Tete · 16 December 1972',
    paragraphs: [
      'A reprisal by Portuguese forces against villages in the district of Tete (Wiriyamu, Chawola, Joawo and others), with a death toll estimated between about 150 and 400 according to the missionaries.',
      'The case was concealed until 10 July 1973, when the British newspaper The Times published the missionaries\' allegations; the international scandal marked the end of the regime.',
    ],
  },
  'lei-3-71': {
    name: 'Law No. 3/71 and progressive autonomy',
    kicker: '16 August 1971',
    paragraphs: [
      'The constitutional revision of 1971, which introduced the principle of "progressive autonomy of the overseas provinces", rejecting all the proposals of the Liberal Wing (direct election of the President, public liberties, press reform).',
    ],
  },
  '25-abril': {
    name: '25 April 1974',
    kicker: 'Lisbon · 25 April 1974',
    paragraphs: [
      'A military coup by the Armed Forces Movement (Movimento das Forças Armadas) that overthrew the Estado Novo and handed power to the National Salvation Junta. Law 7/74 (27 July) opened the way to independence for the provinces; Algiers (26 August, with the PAIGC) and Lusaka (7 September, with FRELIMO) negotiated decolonisation.',
    ],
  },
  'declaracao-1963': {
    name: 'The declaration of 12 August 1963',
    kicker: 'Radio and press · "Portugal is not for sale"',
    paragraphs: [
      'In his declaration to the Nation of 12 August 1963, Salazar stated that "Portugal is not for sale" and that Angola was "a Portuguese creation". At the same time, he admitted that the Portuguese people might pronounce "in a solemn and public act" on overseas policy — the seed of a national consultation.',
    ],
  },
  'rtp-arquivos': {
    name: 'RTP Arquivos and the use of images with credit',
    kicker: 'Public audiovisual archive · terms of use',
    paragraphs: [
      'RTP Arquivos makes available the historical archive of public radio and television, including speeches, news bulletins and footage of the Colonial War. Consultation is public, but reproduction of images and sound in new content — videos, series, games — requires prior authorisation and licensing from RTP (arquivo@rtp.pt).',
      'The price list provides commercial Internet/Webcasting licences (3 years, several countries, from €400 per minute of television, plus archive costs) and non-commercial licences limited to private and closed-circuit viewing. RTP\'s terms also allow the right of quotation — short excerpts, with source, author and date clearly identified — and prohibit reproduction without consent. In this game only credited references and outbound links are used, without embedding RTP video or audio files.',
    ],
  },
  monarquia: {
    name: 'Monarchists and the Cause of the King (Causa do Rei)',
    kicker: 'Restorationism · 1910–1974',
    paragraphs: [
      'The Portuguese monarchy was overthrown by the republican revolution of 5 October 1910. In the following decades, monarchists divided between integralists, who dreamed of a corporate and Catholic State, and liberal monarchists, close to the democratic opposition. The Estado Novo, being a republic, tolerated monarchist circles and used part of their imagery.',
      'In the 1960s, the Causa do Rei remained a minority, but it had money, its own press and friends in some barracks. Whenever the regime\'s authority wavered or Salazar\'s succession opened up, the idea of a restoration "above" the parties circulated again as a way out of the impasse. In the game, the monarchist current can open an alternate event: the Causa do Rei as arbiter of the crisis.',
    ],
  },
  nacionalistas: {
    name: 'Nationalists and integralism',
    kicker: 'The radical right · from Integralismo Lusitano to the Liga da Nação',
    paragraphs: [
      'Integralismo Lusitano, founded in 1914, was the main Portuguese monarchist-corporate movement and influenced sectors of the Estado Novo, especially in youth policy and the conception of the Overseas. After 1934, the integralists split between those who accommodated themselves to the regime and those who continued to dream of a revolutionary right.',
      'In the 1960s and 1970s, radical nationalist fringes — discontented officers, former integralists and young members of the União Nacional — reacted to any political opening or negotiation overseas with the language of "surrender" and "treason". When the regime seemed to give way, they could organise in street leagues and pressure the Government from the right.',
    ],
  },
  catolicos: {
    name: 'Catholics: hierarchy and conscience',
    kicker: 'Church, missions and the colonial war',
    paragraphs: [
      'The Catholic Church was one of the pillars of the Estado Novo: the Concordat of 1940, religious education and the overseas missions bound the hierarchy and the regime together. But the colonial war divided Catholics. Bishops and missionaries denounced massacres and abuses; progressive Catholics, students and workers demanded freedom and peace; part of the northern clergy stayed on the Government\'s side.',
      'When repression hit students, priests or Catholic newspapers, an autonomous Catholic current grew that no longer let itself be read only through the hierarchy. Processions, petitions and homilies could become the public voice of those asking for an end to the war — and force the Government to choose between dialogue and prohibition.',
    ],
  },
  africanistas: {
    name: 'Settlers and africanistas',
    kicker: 'The Portuguese of the Overseas · interests and fears',
    paragraphs: [
      'Africanistas was the name given to the white settlers of Angola and Mozambique, to the merchants and industrialists linked to the Overseas and to officials who made careers in the provinces. For many, the Overseas was not a matter of doctrine: it was the land where their children had been born, where they had houses, farms and businesses.',
      'From the 1960s onwards, settlers\' associations and the provincial press reacted with suspicion to reforms, autonomy and negotiations. When Lisbon seemed willing to give way, the settlers spoke of treason and promised resistance; when the Government yielded to pressure, its authority and its word were called into question.',
    ],
  },
  'oposicao-democratica': {
    name: 'Republicans, democrats and socialists',
    kicker: 'Opposition to the Estado Novo · 1961–1974',
    paragraphs: [
      'Opposition to the Estado Novo was a mosaic: liberal republicans and democratic monarchists, progressive Catholics, students, socialists and the clandestine PCP, as well as the liberation movements in the provinces. Censorship, the PIDE and elections without freedom kept them divided, but the war, emigration and weariness brought them closer.',
      'In moments of crisis, the opposition tried to speak with a single voice — common programmes, democratic fronts, single electoral lists — and it was then that the Government had to choose between tolerating, dialoguing or repressing. Each of those choices changed the balance between reform and revolution.',
    ],
  },
  prec: {
    name: 'PREC — Ongoing Revolutionary Process (Processo Revolucionário Em Curso)',
    kicker: '1974–1976 · between revolution and the Constitution',
    paragraphs: [
      'PREC designates the revolutionary period opened by 25 April 1974 and politically closed with 25 November 1975 and the Constitution of 1976. In the broad sense it runs from April 1974 to the entry into force of the Constitution, on 25 April 1976; in the strict sense, it is the radical phase that begins after 11 March 1975, peaks in the Hot Summer and ends with 25 November 1975.',
      'It is marked by the Spínola crisis of 28 September 1974, his resignation from the Presidency on 30 September, the attempted coup of 11 March 1975, the nationalisations of banking and industry, the Council of the Revolution, the election of the Constituent Assembly on 25 April 1975, decolonisation, the political violence of the Hot Summer, 25 November and the Constitution of 1976. The game treats this period as Book VI, with its own currents and alternate events.',
    ],
  },
  'onze-marco': {
    name: '11 March 1975',
    kicker: 'The failed coup and the radicalisation of the revolution',
    paragraphs: [
      'In the early hours of 11 March 1975, military men linked to former President Spínola attempted a coup d\'état: paratroopers attacked the 1st Light Artillery Regiment in Lisbon. The attempt failed after hours of tension and negotiations; Spínola took refuge in Spain and was expelled from the Armed Forces on 25 March.',
      'In the following days, popular and MFA mobilisation accelerated radicalisation: on 14 March the banks were nationalised (Decree-Law 132-A/75) and the Council of the Revolution and the MFA Assembly were created (Law 5/75). The left gained strength; Vasco Gonçalves\'s Government drew close to the PCP and the workers\' commissions.',
    ],
  },
  'constituinte-1975': {
    name: 'The Constituent Assembly of 1975',
    kicker: '25 April 1975 · 91.7% turnout',
    paragraphs: [
      'On 25 April 1975, a year after the revolution, the Portuguese freely elected the Constituent Assembly: 91.7% turnout, the highest in Portuguese history. The PS won 37.9% of the vote, the PPD 26.4%, the PCP 12.5%, the CDS 7.6%, the MDP 4.1% and the UDP 0.7%.',
      'The result confounded both those who said the country was communist and those who said it was reactionary: most voters chose parties of the moderate left and the centre-right. The Constituent Assembly opened in June 1975 and approved the Constitution on 2 April 1976.',
    ],
  },
  'verao-quente': {
    name: 'The Hot Summer and political violence',
    kicker: '1975 · bombings, marches and deaths',
    paragraphs: [
      'In the summer of 1975, especially in the North and Centre, attacks and bombings multiplied against PCP offices, left-wing party headquarters and newspapers, attributed to clandestine anti-communist groups such as the ELP, the MDLP and the Movimento Maria da Fonte — with no proven single command, though with local complicity and support from sectors of the clergy and abroad. The violence was asymmetric: a study linked to the PCP counted 405 far-right terrorist acts between May 1975 and March 1976, more than 70% in the North; other counts speak of 453 acts recorded by the military judicial police in 1976 and 566 politically violent acts between May 1975 and April 1977, with more than ten dead.',
      'Documented fatal cases include Aveiro (18 July 1975), Guimarães (23 July), Famalicão (3 August) and Fafe (7 August). There was also far-left violence, occupations and reprisals, and violence by State forces. The figures vary according to the sources and should be read as estimates; the attribution of each attack remains, in many cases, contested.',
    ],
  },
  '25-novembro': {
    name: '25 November 1975',
    kicker: 'The attempted coup of the military left',
    paragraphs: [
      'On 25 November 1975, about a thousand paratroopers from Tancos occupied the Monsanto Air Region and other air bases, in an attempted coup by the military left with the support of radical units and COPCON. President Costa Gomes declared a state of siege in the Lisbon region and authorised the response; officers of the Group of Nine, with Ramalho Eanes among them, regained control.',
      'The attempt failed. Otelo Saraiva de Carvalho and Fabião were removed, COPCON was dissolved on 27 November and the 6th Provisional Government resumed its functions. 25 November closed the radical PREC and opened the way to the Constitution of 1976 and the free elections of 25 April 1976.',
    ],
  },
  'constituicao-1976': {
    name: 'The Constitution of 1976',
    kicker: '2 and 25 April 1976',
    paragraphs: [
      'The Constitution of the Portuguese Republic was approved by the Constituent Assembly on 2 April 1976 and entered into force on 25 April 1976. It enshrines pluralist democracy, universal suffrage, fundamental rights, separation of powers and a President elected by direct suffrage — and also writes in the conquests of April: nationalisations, agrarian reform and workers\' rights.',
      'On 25 April 1976 the first free legislative elections in fifty years were held; the PS was the most voted party and Mário Soares formed a Government. On 27 June, Ramalho Eanes was elected President of the Republic. Decolonisation was complete: Mozambique independent on 25 June 1975, Cape Verde on 5 July, São Tomé and Príncipe on 12 July, Angola on 11 November; East Timor proclaimed independence on 28 November 1975 and was invaded by Indonesia on 7 December.',
    ],
  },
  g3: {
    name: 'G-3 rifle',
    kicker: 'Standard automatic rifle · 1961–1974',
    paragraphs: [
      'A German-designed automatic rifle (Heckler & Koch G3) in 7.62×51 mm NATO calibre, derived from the Spanish CETME and adopted by the Bundeswehr in 1959. Portugal received its first batches in 1961, designated m/961, and from 1962 produced it under licence at the Fábrica Militar de Braço de Prata in Lisbon, where almost 300,000 examples were made up to 1974.',
      'It was the basic infantry weapon of the Portuguese forces on the three African fronts — Army, Marines (Fuzileiros) and Air Force — and only in 1965 was it officially classed as the "service rifle". Heavier and of more powerful calibre than the AK-47, with a 20-round magazine, it was considered robust and simple to train conscripts on; in 1974, MFA soldiers displayed it with carnations, linking it to the Carnation Revolution.',
    ],
  },
  ak47: {
    name: 'AK-47',
    kicker: 'Soviet assault rifle · 1960s–70s',
    paragraphs: [
      'Soviet assault rifle designed by Mikhail Kalashnikov and adopted by the Red Army in 1949, in 7.62×39 mm calibre. The Soviet Union, the Warsaw Pact countries and China produced and supplied large quantities of this type — including copies such as the Chinese Type 56 — to allied states and liberation movements during the Cold War.',
      'In Portuguese-speaking Africa, the PAIGC, the MPLA and FRELIMO used it above all from the mid-1960s, alongside SKS carbines, PPSh submachine guns and other weapons. Lighter than the G-3 and with a 30-round magazine, it gave more automatic fire in close combat, though with shorter range and less power; Portuguese sources consider it the most common guerrilla weapon. It was not, however, their only weapon: at the start of the struggle they used bolt-action rifles and weapons of various origins, and later RPG rocket launchers and other heavy weapons appeared.',
    ],
  },
  'alouette-iii': {
    name: 'Alouette III',
    kicker: 'Light helicopter · Sud Aviation / Aérospatiale · 1963–1974',
    paragraphs: [
      'A French light helicopter designed by Sud Aviation (later Aérospatiale, SE 3160) and used by the Portuguese Air Force from 1963, the year the first aircraft reached Angola; 142 examples were acquired up to 1975. It could carry five equipped soldiers or two stretchers and was fitted with a side-mounted 20 mm cannon for fire support. The earlier, smaller Alouette II had been used since 1961 for liaison and medical evacuation.',
      'Despite its vulnerability to small arms and anti-aircraft fire, the Alouette III gave the Portuguese forces unprecedented mobility in Angola, Guinea and Mozambique: heli-assaults, troop transport, medical evacuation, reconnaissance and fire support. In the game it appears in the Marines\' raids and in operations such as Nó Górdio, often evacuating wounded. For the movements it became a frequent target once they received anti-aircraft weapons, such as Soviet Strela-2 missiles in 1973.',
    ],
  },
  puma: {
    name: 'Puma SA-330',
    kicker: 'Medium transport helicopter · Sud Aviation / Aérospatiale',
    paragraphs: [
      'A French medium transport helicopter, developed by Sud Aviation (later Aérospatiale) as the SA 330 Puma, with two engines and capacity for about 16 to 20 soldiers, six stretchers or some three tonnes of cargo. Around the turn of the 1970s, the Portuguese Air Force received thirteen examples; the first operational flight in Angola took place in October 1970.',
      'The Pumas operated mainly in Angola (Squadron 94, in the North and East) and in Mozambique (from 1971), transporting special forces, intercepting guerrilla columns near the borders, and carrying out medical evacuation and logistics; they never reached Guinea during the war. More autonomous than the Alouettes and able to fly at night, they were few in number and remained vulnerable to anti-aircraft weapons. In the game they represent the Portuguese leap in air mobility in the final years of the conflict.',
    ],
  },
  't6-texan': {
    name: 'T-6 Texan',
    kicker: 'North American T-6 · training and light attack · 1961–1974',
    paragraphs: [
      'A single-engine training and light attack aircraft by North American Aviation, known as the T-6 Texan (Harvard in Commonwealth countries), designed in the mid-1930s and used by dozens of air forces. The Portuguese Air Force flew T-6s and Harvards from the late 1940s; in 1961, short of means, it began arming them with machine guns and rocket pods for close support, armed reconnaissance and column escort.',
      'It operated in Angola, Guinea and Mozambique from short, improvised strips, often as an airborne command post or supporting the Navy\'s river operations. It was flexible and economical, but lightly armoured and vulnerable to anti-aircraft fire; the spread of weapons such as the Soviet Strela-2 from 1973 reduced its room for manoeuvre. In the game it appears in support of the Marines and in the air operations in Angola and Nó Górdio.',
    ],
  },
  'f86f-sabre': {
    name: 'F-86F Sabre',
    kicker: 'North American F-86F · Air Force fighter · 1961–1964',
    paragraphs: [
      'A transonic jet fighter by North American Aviation, used in the Korean War and operated by several NATO countries. Portugal received F-86F Sabres under its defence agreements with the United States in the late 1950s; in August 1961, after the first attacks in northern Guinea, it sent eight aircraft from Monte Real to Bissalanca in Operation "Atlas".',
      'In Guinea, where the PAIGC war began in 1963, the F-86Fs were the Air Force\'s main combat aircraft until 1964, flying air defence, armed reconnaissance and fire support with machine guns, bombs, rockets and napalm. Their presence caused friction with Washington, which did not want equipment from the US military aid programme used in Africa; in 1964, under American pressure, the Sabres were withdrawn and replaced mainly by T-6s and, later, by Fiat G.91s.',
    ],
  },
  'pv2-harpoon': {
    name: 'PV-2 Harpoon',
    kicker: 'Lockheed PV-2 · maritime patrol and light bombing',
    paragraphs: [
      'A twin-engine patrol bomber by Lockheed (Vega PV-2 Harpoon), derived from the Ventura and designed during the Second World War for maritime surveillance and anti-submarine warfare. The Portuguese Air Force received surplus Harpoons from 1954 and, in 1960, sent the first ones to Luanda, where they joined Squadron 91; the gun turrets were removed and the aircraft adapted for tactical bombing and close support in a tropical climate.',
      'In Angola, the PV-2s were among the first means of response in 1961: they bombed and strafed the Dembos with napalm from 1 July, supported columns and carried out reconnaissance; one PV-2 was lost near Sanza Pombo in June that year. They also flew in Guinea, including Operation Tridente (1964), but bombing dispersed forces proved inaccurate and the aircraft were slow and vulnerable; they lost prominence without ceasing to be used into the 1970s. In the game they appear in Operation Viriato, on the northern border and supporting the 1961–62 raids.',
    ],
  },
  'b26-invader': {
    name: 'B-26 Invader',
    kicker: 'Douglas B-26 · light bombing and reconnaissance',
    paragraphs: [
      'A twin-engine light bomber and attack aircraft by Douglas, originally designated A-26 Invader and later redesignated B-26 — distinct from the Second World War Martin B-26 Marauder. After Washington refused an official sale of bombers, the Portuguese Air Force acquired seven examples through private intermediaries in 1965; they reached Tancos between June and August that year and were overhauled at OGMA.',
      'In 1970 they were tested in Guinea and, in 1971–72, six went to Angola, where they revived Squadron 93 at Air Base No. 9 in Luanda, replacing the F-84Gs in armed reconnaissance, interdiction and light bombing. They were few, already more than twenty years old, and never played a decisive role; in 1974–75 they were abandoned in Luanda. The clandestine purchase, made outside official channels, shows Portugal\'s difficulty in obtaining military equipment. In the game, the B-26s represent the late air effort in Angola.',
    ],
  },
  noratlas: {
    name: 'Nord Noratlas',
    kicker: 'Tactical transport · Nord 2501 / 2502',
    paragraphs: [
      'A French twin-engine tactical transport aircraft by Nord Aviation (N 2501 and N 2502), designed in the late 1940s and used by France in Indochina and Algeria and by several European countries. The N 2502 had two small auxiliary jet engines at the wingtips to boost take-off power; its pod-like "belly" fuselage, nicknamed "barriga de ginguba" in Angola, made loading and parachute drops easier.',
      'The Portuguese Air Force operated Noratlas aircraft from 1960, in Angola (Squadron 92, Luanda), Mozambique (Squadron 102, Beira) and Guinea, carrying troops and cargo, dropping paratroopers and linking the theatres with the metropole. In the first months of 1961 they were decisive in evacuating some 3,500 people from northern Angola to Luanda. Unarmed and already a 1940s design, they were slow and vulnerable, but their payload and paratroop capacity made them one of Portugal\'s main tactical transport aircraft until the end of the conflict. In the game they represent the logistics and air mobility of the forces in the field.',
    ],
  },
  do27: {
    name: 'Dornier Do 27',
    kicker: 'Liaison, observation and light support · Dornier',
    paragraphs: [
      'A German single-engine light aircraft (Dornier Do 27), high-wing and built for short, rough strips, with fixed landing gear and room for about half a dozen passengers. The Portuguese Air Force acquired some 146 examples, including surplus Luftwaffe batches, and used them from 1961 in Angola, Guinea and Mozambique.',
      'It was the Air Force\'s light "workhorse": liaison, observation, aerial reconnaissance, casualty evacuation, mail transport and airborne command post, often operating from strips cut near the troops. Some Do 27s were fitted with 37 mm rocket pods for light fire support, but the aircraft was slow and vulnerable to small arms and anti-aircraft fire. In the game it appears in the air support for Nó Górdio (1970), among the means of Operation Santuário.',
    ],
  },
  mig: {
    name: 'MiG-17 and MiG-21',
    kicker: 'Soviet jet fighters · Cold War and Guinea-Conakry',
    paragraphs: [
      'The MiG, the designation of the Soviet Mikoyan-Gurevich design bureau, were among the most widely exported jet fighters of the Cold War. The MiG-17, a 1950s generation aircraft, and the more modern, supersonic MiG-21 were supplied by the Soviet Union and its allies to states and liberation movements in Africa and Asia.',
      'In Guinea-Conakry, neighbour to Portuguese Guinea, the Guinean Air Force received ten MiG-17Fs and two training MiG-15s in the early 1960s; despite Portuguese reports of MiG-21s and PAIGC pilots in training, MiG-21s only reached Guinea in 1986. In November 1970, Operation Mar Verde aimed to destroy the MiG-17s at Conakry airport, but they were not there — they had reportedly been moved to Labé or were inoperable — and a MiG-17 still overflew the city in the morning. In the game, Operation Mar Verde reflects that failure: the MiGs do not take off.',
    ],
  },
  nota: {
    name: 'Note on sources and fiction',
    kicker: 'How this book was written',
    paragraphs: [
      'This book dramatises documented facts: dates, decrees, elections, UN resolutions and public positions are based on historical sources (Diário do Governo, archives, the press of the time, academic studies and chronologies). The figures for the budget, troop strength and casualties are a simplified game model, not an exact statistical reconstruction.',
      'The dialogues, the Council of Ministers scenes and the alternate decisions are historical fiction. Where the player diverges from real history, the game shows a plausible possibility — not a fact.',
    ],
  },
};

export function codexInLang(
  entry: CodexEntry,
  lang: 'pt' | 'en',
): { entry: CodexEntry; translated: boolean } {
  if (lang === 'pt') return { entry, translated: true };
  const en = EN_CODEX[entry.id];
  if (!en) return { entry, translated: false };
  const merged: CodexEntry = {
    ...entry,
    name: en.name,
    kicker: en.kicker,
    paragraphs: en.paragraphs,
    ...(en.fiction !== undefined ? { fiction: en.fiction } : {}),
  };
  return { entry: merged, translated: true };
}
