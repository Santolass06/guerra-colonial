import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Local recruitment and African troops',
  commanders: {
    recrutamento: { note: 'Generic command, with no commander named in the sources: it coordinates the recruitment of Angolans for light infantry, militias and local companies.' },
    instrucao: { note: 'Instruction trains local corporals and sergeants, but the officer corps remains Portuguese and promotions remain unequal.' },
    auxiliares: { note: 'The auxiliary units provide trackers and light troops; the Flechas, created by the PIDE in 1966, remain marked by violence and by the distrust of the populations.' },
  },
  phases: {
    africanizacao_recrutamento: {
      title: 'Recruitment and instruction',
      progress: {
        falha: 'The recruiters return empty-handed: the sanzalas hide the able-bodied men, desertions multiply and the local companies are left unformed.',
        parcial: 'Some districts hand over recruits, but instruction in Portuguese drags on, uniforms and pay are lacking, and half of the men disappear in the first weeks.',
        historico: 'In 1966–67, local recruitment accelerates: Angolans enter light-infantry companies, militias and local battalions and receive basic instruction in Portuguese; the PIDE Flechas and the Transactions Tax (July 1966) sustain the effort. The Army becomes more African, but pay and promotion remain unequal.',
        sucesso: 'The recruitment and instruction campaigns run at a good pace: more Angolans enlist as volunteers, the local companies become operational and the first corporals from the land take over platoons.',
        excepcional: 'Alternate history: local recruitment is done with fair pay, solid instruction and open promotion; the Angolan companies become the backbone of the Army in Angola without the price of coercion.',
      },
    },
    africanizacao_unidades: {
      title: 'Special units and costs',
      progress: {
        falha: 'The auxiliary units and the Flechas act without control and turn against the villages; fear and desertion grow and local recruitment loses credibility.',
        parcial: 'The local and auxiliary units provide guides and information, but unequal pay, Flechas abuses and the distrust of the sanzalas limit the support gained.',
        historico: 'In 1967, some 13,000 of the nearly 50,000 men in Angola are African; the local companies, the GE/TE/Fiéis/Leais and the Flechas carry out area control, intelligence and sweeps. The Army becomes more African and relieves the metropolis, but unequal pay, coercion in recruitment and Flechas violence weigh on the support of the populations. The Transactions Tax covers 39% in 1967 and 42% in 1968 of extraordinary spending (10% in 1966).',
        sucesso: 'The local companies and the auxiliary groups take over area control and intelligence in several districts; metropolitan casualties fall and the Flechas are held in check by the Portuguese commands.',
        excepcional: 'Alternate history: a truly integrated Army — equal pay, promotion by merit and discipline over the auxiliaries — gives Portugal more men, better guides and fewer casualties, even though colonial legitimacy goes on being contested in New York and Addis Ababa.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Africanisation failed: recruits without instruction',
      outcome: 'The local recruitment campaign fails: the sanzalas hide the men, desertions multiply and the local companies never manage to form. The Flechas and the recruiters leave distrust and fear; the Army in Angola remains dependent on the metropolis and the war effort does not grow.',
      press: '“ANGOLA: LOCAL RECRUITMENT FAILS AND COMPANIES ARE LEFT UNFORMED” — A Hora Nova',
    },
    parcial: {
      title: 'Africanisation half-way',
      outcome: 'Some Angolans enlist and the first local companies enter area control, but instruction drags on, pay and promotion remain unequal and the Flechas spread fear in the sanzalas. The Army becomes a little more African; the support of the populations pays the bill.',
      press: '“ANGOLA: LOCAL COMPANIES IN INSTRUCTION” — A Hora Nova',
    },
    historico: {
      title: 'Africanisation: a more African Army',
      outcome: 'Between 1966 and 1968, local recruitment accelerates: in 1967 some 13,000 of the nearly 50,000 men in Angola are African. Local companies, GE, TE, Fiéis, Leais and the Flechas — created by the PIDE in 1966 — carry out area control, intelligence and sweeps; the Transactions Tax (Decree-Law No. 47 066, of 1 July 1966) finances the war. Many Angolans enlist for the pay, for the status or to protect the family; others are pressured by authorities and chiefs. Unequal pay, promotion barriers and Flechas violence weigh on the support of the populations. The Army becomes more African and the metropolis breathes — but the war goes on.',
      press: '“ANGOLA: ARMY RECRUITS MORE ANGOLANS FOR THE LOCAL COMPANIES” — A Hora Nova',
    },
    sucesso: {
      title: 'Africanisation: local companies consolidated',
      outcome: 'Recruitment and instruction go well: more Angolans enlist as volunteers, the local companies become operational and the first corporals from the land take over platoons. Metropolitan casualties fall and information on the guerrilla improves; unequal pay and distrust of the Flechas remain to be resolved.',
      press: '“ANGOLA: LOCAL COMPANIES TAKE OVER AREA CONTROL” — A Hora Nova',
    },
    excepcional: {
      title: 'Africanisation: integrated Army',
      outcome: 'Alternate history: local recruitment is done with fair pay, solid instruction and promotion by merit; the Angolan companies become the backbone of the Army in Angola and the Flechas are kept under rigorous discipline. Portugal gains more men, better guides and fewer metropolitan casualties — but the UN and the OAU go on rejecting colonial legitimacy.',
      press: '“ANGOLA: SOLDIERS OF THE LAND PROMOTED TO CORPORALS AND SERGEANTS” — A Hora Nova',
    },
  },
  scenes: {
    africanizacao_recrutamento: {
      eyebrow: 'Angola · Luanda, Carmona, Negage and Malanje',
      dateLabel: '1966',
      title: 'Africanisation — recruiting and instructing',
      blocks: {
        '1966. O Exército português precisa de mais homens em Angola e a metrópole já não chega. O recrutamento de angolanos, iniciado em 1961, acelera-se a partir de 1966: companhias de caçadores locais, milícias e batalhões incorporam soldados da terra, instruídos em português e colocados às ordens de oficiais portugueses. É um processo representativo de 1966–68, não uma operação única com data marcada.': '1966. The Portuguese Army needs more men in Angola and the metropolis no longer suffices. The recruitment of Angolans, begun in 1961, accelerates from 1966: local light-infantry companies, militias and battalions incorporate soldiers from the land, instructed in Portuguese and placed under the orders of Portuguese officers. It is a process representative of 1966–68, not a single operation with a marked date.',
        'Quero duzentos homens em três semanas e todos a entender ordens em português. Se o recrutador prometer soldo e não houver comida nem farda, na semana seguinte estão a desertar para a mata.': 'I want two hundred men in three weeks and all of them understanding orders in Portuguese. If the recruiter promises pay and there is no food and no uniform, the following week they are deserting into the bush.',
        'A 1 de Julho de 1966, o Decreto-Lei n.º 47 066 cria o Imposto sobre as Transações (IT) para financiar a guerra; nesse ano cobre cerca de 10% das despesas extraordinárias do Ultramar, subindo até 87% em 1973 segundo os quadros do estudo de referência (com uma discrepância textual assinalada). No mesmo ano nascem as Flechas, guias e rastreadores da PIDE que passam a actuar como força auxiliar no Norte e no Leste.': 'On 1 July 1966, Decree-Law No. 47 066 creates the Transactions Tax (IT) to finance the war; that year it covers about 10% of extraordinary overseas spending, rising to 87% in 1973 according to the tables of the reference study (with a noted textual discrepancy). In the same year the Flechas are born, PIDE guides and trackers who come to act as an auxiliary force in the North and the East.',
        'Alistei-me pelo soldo e para tirar o meu irmão da cadeia do posto. Dizem que vamos ser cabos e sargentos da terra; mas os cursos de cabos são para poucos e o ordenado é metade do de um soldado europeu.': 'I enlisted for the pay and to get my brother out of the post’s jail. They say we will be corporals and sergeants from the land; but the corporals’ courses are for the few and the wage is half that of a European soldier.',
        'CIRCULAR DE RECRUTAMENTO (texto ilustrativo) — «Os administradores e chefes de posto devem apresentar no acto da incorporação o número de homens válidos de cada sanzala. Os voluntários recebem prémio de alistamento; os restantes são distribuídos pelas companhias locais.»': 'RECRUITMENT CIRCULAR (illustrative text) — “The administrators and post chiefs must present, at the act of incorporation, the number of able-bodied men of each sanzala. Volunteers receive an enlistment bonus; the rest are distributed among the local companies.”',
        'RELATÓRIO DE RECRUTAMENTO — CARMONA (texto ilustrativo): recrutas incorporados no trimestre: 420; voluntários: 260; instrução básica em português; 3 deserções na primeira semana; pedidos de isenção dos régulos: 11.': 'RECRUITMENT REPORT — CARMONA (illustrative text): recruits incorporated in the quarter: 420; volunteers: 260; basic instruction in Portuguese; 3 desertions in the first week; exemption requests from the régulos: 11.',
      },
    },
    africanizacao_unidades: {
      eyebrow: 'Angola · Carmona, Malanje, Nova Lisboa and Sá da Bandeira',
      dateLabel: '1966–1968',
      title: 'Africanisation — special units and costs',
      blocks: {
        '1966–1968. O Exército em Angola torna-se mais africano: em 1967, cerca de 13 000 dos quase 50 000 homens em Angola eram africanos; no fim da guerra seriam 27 900 efectivos locais, 42% do Exército em Angola, além de cerca de 10 000 auxiliares — GE, TE, Fiéis, Flechas e Leais. Muitos alistam-se pelo soldo, pelo estatuto ou para proteger a família; outros são pressionados por autoridades e chefes.': '1966–1968. The Army in Angola becomes more African: in 1967, some 13,000 of the nearly 50,000 men in Angola were African; by the end of the war there would be 27,900 local effectives, 42% of the Army in Angola, besides some 10,000 auxiliaries — GE, TE, Fiéis, Flechas and Leais. Many enlist for the pay, for the status or to protect the family; others are pressured by authorities and chiefs.',
        'O comandante diz que somos todos portugueses. No rancho somos companheiros, na promoção não: eu fico em cabo dez anos e um branco chega de Lisboa e passa à frente. Ainda assim, quem conhece a mata somos nós.': 'The commander says we are all Portuguese. At mess we are companions, in promotion we are not: I stay a corporal for ten years and a white man arrives from Lisbon and goes ahead of me. All the same, those who know the bush are us.',
        'Vieram buscar o meu filho mais velho para as Flechas. Ele agora anda com a PIDE pelos acampamentos e já não dorme em casa. Dizem que defende a povoação; nós temos medo dos que vêm de noite e dos que andam de dia.': 'They came to take my eldest son for the Flechas. He now goes around with the PIDE through the camps and no longer sleeps at home. They say he defends the village; we are afraid of those who come by night and of those who walk by day.',
        'RELATÓRIO DE INSTRUÇÃO E UNIDADES AUXILIARES (texto ilustrativo) — Companhias locais com instrução concluída: 6. Grupos de Flechas em operações: 4. Desertores recapturados: 17. Observações: queixas de soldo desigual e de castigos; nas povoações, desconfiança em relação aos auxiliares das Flechas.': 'INSTRUCTION AND AUXILIARY UNITS REPORT (illustrative text) — Local companies with instruction completed: 6. Flechas groups in operations: 4. Recaptured deserters: 17. Observations: complaints of unequal pay and of punishments; in the villages, distrust of the Flechas auxiliaries.',
        'ORDEM DE OPERAÇÕES DA REGIÃO MILITAR (texto ilustrativo) — «As unidades locais e os grupos auxiliares assumem a quadrícula, a informação e as batidas na área das suas sanzalas. Os oficiais continuam a ser metropolitanos; a promoção de cabos e sargentos da terra fica sujeita a parecer do comando.»': 'MILITARY REGION OPERATIONS ORDER (illustrative text) — “The local units and the auxiliary groups take over area control, intelligence and sweeps in the area of their sanzalas. The officers continue to be metropolitan; the promotion of corporals and sergeants from the land remains subject to the command’s opinion.”',
        'Em 1968, Lisboa fala de um Exército «pluricontinental» e de uma guerra mais barata em vidas metropolitanas; a ONU e a OUA rejeitam essa leitura. O recrutamento local dá mais homens, melhores guias e mais informação — mas a desigualdade de soldo e de promoção, a coerção no recrutamento e a violência das Flechas pesam no apoio das populações e deixam feridas que duram depois de 1974.': 'In 1968, Lisbon speaks of a “pluricontinental” Army and of a war cheaper in metropolitan lives; the UN and the OAU reject that reading. Local recruitment gives more men, better guides and more information — but unequal pay and promotion, coercion in recruitment and Flechas violence weigh on the support of the populations and leave wounds that last beyond 1974.',
      },
    },
  },
};

export default EN_PROFILE;
