import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Sector F — Tete and Cahora Bassa',
  commanders: {
    sector_f: { note: 'Generic command, with no commander named in the sources; created in November 1967 to garrison Tete before the FRELIMO offensive.' },
    engenheiros: { note: 'The engineers open roads and tracks and prepare the link to the Zambezi; without enough infantry, the garrisons are left isolated.' },
    forca_aerea: { note: 'Tete airfield and the helicopters link the sub-sectors, but do not replace presence on the ground.' },
  },
  phases: {
    tete_quartel: {
      title: 'Setting up Sector F and the barracks',
      progress: {
        falha: 'Sector F is set up late and badly: men, roads and the link between Tete, Fingoé, Bene and Furancungo are lacking, and the garrisons are left isolated before March 1968.',
        parcial: 'The Tete headquarters and some posts are ready, but the Fingoé, Bene and Furancungo sub-sectors are left incomplete and the roads unfinished when FRELIMO opens the front.',
        historico: 'In November 1967 (8 November in one chronology; “end of the year” in another), Sector F is born with headquarters in Tete and four sub-sectors — Tete, Fingoé, Bene and Furancungo; engineers and garrisons open roads and watch Zambia, Malawi and Rhodesia. In 1968 six battalions were being spoken of. Cahora Bassa is still a project; FRELIMO prepares the offensive.',
        sucesso: 'Sector F is set up in time: the four sub-sectors have garrisons and roads, the engineers link Tete to Furancungo and Songo, and aviation secures the resupply.',
        excepcional: 'Alternate history: Sector F is born complete, with roads, garrisons and intelligence, and closes the approaches from Zambia and Malawi before FRELIMO opens the Tete front.',
      },
    },
    tete_frente: {
      title: 'The opening of the Tete front',
      progress: {
        falha: 'FRELIMO opens the front on 8 March 1968 and takes the initiative in Capoche and Furancungo; the Portuguese columns lose posts and the roads are left cut.',
        parcial: 'FRELIMO opens the Tete front in March 1968 and establishes itself at Chofombo and Furancungo; the Portuguese garrisons hold Tete and the main roads, but infiltration through Zambia and Malawi continues.',
        historico: 'On 8 March 1968, FRELIMO opens the Tete front at Capoche, Chofombo and Furancungo, linked to Zambia and Tanzania; Sector F responds with patrols and columns on the roads. The front grows until the end of the war; Cahora Bassa only begins in 1969 (Zamco, agreement with South Africa) and the reordering of the Zambezi populations — 25,000 planned, 42,000 by the end of 1973 — will weigh on support.',
        sucesso: 'FRELIMO opens the front in March 1968, but the Sector F garrisons and columns hold Tete, Furancungo and the main roads; infiltration becomes slower and the posts hold.',
        excepcional: 'Alternate history: the Sector F columns contain the FRELIMO offensive in March 1968 and close the routes from Zambia and Malawi; Tete and the Zambezi corridor are left secure, but the international campaign against Cahora Bassa continues.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Sector F failed: Tete left ungarrisoned',
      outcome: 'Sector F never manages to set up: men, roads and command are lacking, and the garrisons are left isolated at Tete and Furancungo. FRELIMO enters through Zambia and Capoche without finding organised resistance and the Zambezi corridor is left open.',
      press: '“TETE: ISOLATED GARRISONS AND FRONT OPEN” — A Hora Nova',
    },
    parcial: {
      title: 'Sector F: Tete half-garrisoned',
      outcome: 'Some Sector F barracks and roads are ready, but the Fingoé, Bene and Furancungo sub-sectors remain badly garrisoned. FRELIMO opens the Tete front on 8 March 1968 and establishes itself at Chofombo and Furancungo; the Zambezi corridor comes under pressure.',
      press: '“TETE: SECTOR F SETS UP WITH DIFFICULTIES” — A Hora Nova',
    },
    historico: {
      title: 'Sector F: Tete before FRELIMO',
      outcome: 'In November 1967 (8 November in one chronology; “end of the year” in another), the Army creates Sector F, with headquarters in Tete and four sub-sectors — Tete, Fingoé, Bene and Furancungo —, and installs garrisons, engineers and roads; in 1968 six battalions were being spoken of. On 8 March 1968, FRELIMO opens the Tete front at Capoche, Chofombo and Furancungo, linked to Zambia and Tanzania; the sector responds with patrols and columns, but the front grows until the end of the war. Cahora Bassa is still a project: the Zamco contract dates from 1968, the agreement with South Africa from 1969, construction begins in 1969 and the reordering of the Zambezi populations (25,000 planned, 42,000 by the end of 1973) will weigh on support.',
      press: '“SECTOR F: TETE GARRISONED AND ROADS OPEN” — A Hora Nova',
    },
    sucesso: {
      title: 'Sector F: Tete secure before the offensive',
      outcome: 'Sector F is set up in time: Tete, Fingoé, Bene and Furancungo receive solid garrisons, roads and air link. When FRELIMO opens the front on 8 March 1968, the Portuguese columns respond without losing the main posts and infiltration from Zambia and Malawi becomes slower; Cahora Bassa remains unbuilt and the international campaign against the project grows.',
      press: '“SECTOR F: TETE FRONT CONTAINED ON THE ROADS” — A Hora Nova',
    },
    excepcional: {
      title: 'Sector F: the Zambezi closed',
      outcome: 'Alternate history: with strong garrisons, roads and intelligence, Sector F closes the approaches from Zambia and Malawi and contains the FRELIMO offensive in March 1968; Tete and the Zambezi corridor are left secure. The Cahora Bassa dam begins in 1969 with less armed contestation, but South African financing and the reordering of the populations go on feeding the international campaign against Portugal.',
      press: '“TETE: FRELIMO FRONT CONTAINED AND ZAMBEZI PROTECTED” — A Hora Nova',
    },
  },
  scenes: {
    tete_quartel: {
      eyebrow: 'Mozambique · Tete, Fingoé, Bene and Furancungo',
      dateLabel: '1967',
      title: 'Sector F — the Tete barracks',
      blocks: {
        'Novembro de 1967. O comando português cria o Sector F, com quartel-general em Tete e quatro subsectores de batalhão — Tete, Fingoé, Bene e Furancungo —, para guarnecer a fronteira com a Zâmbia, o Malawi e a Rodésia e proteger o corredor do Zambeze antes de a FRELIMO abrir a frente. A data exacta varia nas fontes (8 de Novembro numa cronologia; «final do ano» noutra). Em Setembro, a PIDE já tinha detetado guerrilheiros na Macanga; em 1968 falava-se de seis batalhões na região. Cahora Bassa ainda é um projecto: o contrato da Zamco e o acordo com a África do Sul só serão assinados em 1968–69 e a construção começa em 1969.': 'November 1967. The Portuguese command creates Sector F, with headquarters in Tete and four battalion sub-sectors — Tete, Fingoé, Bene and Furancungo —, to garrison the border with Zambia, Malawi and Rhodesia and protect the Zambezi corridor before FRELIMO opens the front. The exact date varies in the sources (8 November in one chronology; “end of the year” in another). In September, the PIDE had already detected guerrillas in Macanga; in 1968 six battalions were being spoken of in the region. Cahora Bassa is still a project: the Zamco contract and the agreement with South Africa will only be signed in 1968–69 and construction begins in 1969.',
        'Quero estradas entre Tete, Fingoé, Bene e Furancungo antes das chuvas, e uma guarnição em cada pontão do Zambeze. A FRELIMO ainda não está aqui em força, mas quem chegar primeiro fica com os caminhos.': 'I want roads between Tete, Fingoé, Bene and Furancungo before the rains, and a garrison at every crossing on the Zambezi. FRELIMO is not here in strength yet, but whoever arrives first keeps the paths.',
        'Meu major, com quatro subsectores e seis batalhões não se fecha uma fronteira de centenas de quilómetros. Patrulhamos as estradas e os postos; a mata e o rio ficam para quem conhece o terreno.': 'My major, with four sub-sectors and six battalions one cannot close a border of hundreds of kilometres. We patrol the roads and the posts; the bush and the river are left to those who know the ground.',
        'ORDEM DE OPERAÇÕES DO SECTOR F (texto ilustrativo) — «Guarnecer Tete, Fingoé, Bene e Furancungo; vigiar as aproximações da Zâmbia, do Malawi e da Rodésia; abrir e reparar estradas e pontes; proteger os trabalhos de estudo do aproveitamento do Zambeze. Não hostilizar a população; atrair os régulos e as populações para a autoridade portuguesa.»': 'SECTOR F OPERATIONS ORDER (illustrative text) — “Garrison Tete, Fingoé, Bene and Furancungo; watch the approaches from Zambia, Malawi and Rhodesia; open and repair roads and bridges; protect the study works for the harnessing of the Zambezi. Do not antagonise the population; draw the régulos and the populations towards Portuguese authority.”',
        'O Sector F nasce numa corrida contra o tempo: a FRELIMO prepara há meses a abertura de uma terceira frente em Tete, ligada à Zâmbia e à Tanzânia. A 8 de Março de 1968, com ataques em Chimuala, Cassuende e no vale do Capoche, a frente abre-se — e o sector criado em Novembro de 1967 vai ter de responder.': 'Sector F is born in a race against time: FRELIMO has been preparing for months the opening of a third front in Tete, linked to Zambia and Tanzania. On 8 March 1968, with attacks at Chimuala, Cassuende and in the Capoche valley, the front opens — and the sector created in November 1967 will have to respond.',
      },
    },
    tete_frente: {
      eyebrow: 'Mozambique · Capoche, Furancungo, Zóbuè and Zambezi',
      dateLabel: '1968',
      title: 'Sector F — the Tete front opens',
      blocks: {
        '8 de Março de 1968. A FRELIMO abre a frente de Tete com ataques em Chimuala e Cassuende, no vale do Capoche, e bases em Chofombo e Furancungo, ligadas à Zâmbia e à Tanzânia. As guarnições do Sector F respondem com patrulhas e colunas nas estradas; em Março, o presidente da FRELIMO, Eduardo Mondlane, declara que a organização não deixará o projecto do vale do Zambeze em paz. A frente de Tete vai crescer até ao fim da guerra.': '8 March 1968. FRELIMO opens the Tete front with attacks at Chimuala and Cassuende, in the Capoche valley, and bases at Chofombo and Furancungo, linked to Zambia and Tanzania. The Sector F garrisons respond with patrols and columns on the roads; in March, the president of FRELIMO, Eduardo Mondlane, declares that the organisation will not leave the Zambezi valley project in peace. The Tete front will grow until the end of the war.',
        'Os guerrilheiros entraram pela Zâmbia e pelo Capoche sem darem um tiro na fronteira. Agora batem nas estradas entre Furancungo e Tete e desaparecem na mata. Nós seguramos os postos, mas o rio e o planalto são deles à noite.': 'The guerrillas came in through Zambia and Capoche without firing a shot at the border. Now they strike the roads between Furancungo and Tete and disappear into the bush. We hold the posts, but the river and the plateau are theirs at night.',
        'RELATÓRIO DO SECTOR F (texto ilustrativo) — Ataques da FRELIMO em Março de 1968 no Capoche, Chimuala e Cassuende. Bases detetadas em Chofombo e Furancungo. Patrulhas e colunas de resposta nas estradas Tete–Furancungo e Tete–Zóbuè. Observações: a infiltração a partir da Zâmbia e do Malawi continua; os trabalhos de Cahora Bassa só começarão em 1969 e já são contestados no estrangeiro.': 'SECTOR F REPORT (illustrative text) — FRELIMO attacks in March 1968 at Capoche, Chimuala and Cassuende. Bases detected at Chofombo and Furancungo. Response patrols and columns on the Tete–Furancungo and Tete–Zóbuè roads. Observations: infiltration from Zambia and Malawi continues; the Cahora Bassa works will only begin in 1969 and are already contested abroad.',
        'Em Lisboa, o sector é apresentado como prova de que Tete foi guarnecido a tempo. No estrangeiro, a campanha contra o financiamento de Cahora Bassa cresce: o consórcio Zamco é liderado pela Anglo American e a África do Sul compra a maior parte da energia futura; empresas italianas e suecas retiram-se sob pressão; a OUA e a Assembleia-Geral da ONU apoiam a FRELIMO. A barragem e o reordenamento das populações do Zambeze — 25 mil pessoas previstas, 42 mil no fim de 1973 — vão pagar-se em coerção e desconfiança.': 'In Lisbon, the sector is presented as proof that Tete was garrisoned in time. Abroad, the campaign against the financing of Cahora Bassa grows: the Zamco consortium is led by Anglo American and South Africa buys most of the future energy; Italian and Swedish companies withdraw under pressure; the OAU and the UN General Assembly support FRELIMO. The dam and the reordering of the Zambezi populations — 25,000 people planned, 42,000 by the end of 1973 — will be paid for in coercion and distrust.',
        'Primeiro disseram que a barragem trazia estradas e trabalho. Depois vieram dizer que temos de sair da terra dos nossos antepassados para dar lugar à água e aos colonos. Onde é que ficam as nossas machambas e os nossos mortos?': 'First they said the dam brought roads and work. Then they came to say that we have to leave the land of our ancestors to make room for the water and the settlers. Where do our machambas and our dead end up?',
      },
    },
  },
};

export default EN_PROFILE;
