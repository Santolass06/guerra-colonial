import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Villages and farmland in the North',
  commanders: {
    regiao_militar: { note: 'The grid and the light infantry companies protect the aldeamentos, but do not replace the civil administration.' },
    administracao_civil: { note: 'The administration chooses the sites and opens roads; without means, the aldeamentos are left on dry land and far from the harvests.' },
    milicias_locais: { note: 'The régulos and the local militias watch the single entrance; loyalty depends on protection and food.' },
  },
  phases: {
    aldeamentos_construcao: {
      title: 'Aldeamentos',
      progress: {
        falha: 'The aldeamentos never open: families flee into the bush, the sites have no water and the works stop.',
        parcial: 'Some aldeamentos open beside the garrisons, but half of the families refuse to move or desert in the first weeks.',
        historico: 'Families are concentrated in aldeamentos beside the garrisons and the roads, with farmland and a guarded entrance; some accept out of fear or for food, others flee into the bush. Control rises, but the support of the populations falls with coercion.',
        sucesso: 'The aldeamentos open with wells, fields and a school, and several families settle without open resistance; the protection of the garrisons reduces UPA/FNLA incursions.',
        excepcional: 'Alternate history: aldeamentos with water, fields and schools receive families of their own will; the protection of the garrisons separates the population from the guerrillas without the cost of coercion.',
      },
    },
    aldeamentos_colheitas: {
      title: 'Harvests',
      progress: {
        falha: 'The first harvests are lost to drought, hunger and UPA/FNLA attacks; the aldeamentos empty and the guerrillas recruit among the discontented.',
        parcial: 'The harvests are enough to feed some aldeamentos, but hunger and abandonment undermine confidence; the UPA/FNLA attacks the most isolated.',
        historico: 'The first harvests grow in the new fields, but hunger, abandonment and attacks on the isolated aldeamentos continue; some of the aldeados pass information to the guerrillas. Control rises on the map and popular support continues to fall — the programme extends eastwards in the following years.',
        sucesso: 'The harvests and the fields hold the population in the aldeamentos; the local militias help protect the villages and the UPA/FNLA loses its support base in the sector.',
        excepcional: 'Alternate history: abundant harvests, wells and schools consolidate loyal and protected aldeamentos; the war in the North loses one of its sources and the population finds security without losing the land.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Empty aldeamentos',
      outcome: 'The aldeamentos never open and the families flee into the bush; the works stop and the UPA/FNLA recruits among the discontented. The programme is presented as a retreat and makes clear that concentrating populations by force wins no one.',
      press: '“ALDEAMENTOS IN THE NORTH: WORKS STOP AND FAMILIES FLEE” — A Hora Nova',
    },
    parcial: {
      title: 'Aldeamentos half-done',
      outcome: 'Some aldeamentos open beside the garrisons, but half of the families refuse to move or desert in the first weeks. Control rises a little and the support of the populations falls; the programme continues, more out of stubbornness than result.',
      press: '“NORTH: ALDEAMENTOS OPEN WITH DIFFICULTY” — A Hora Nova',
    },
    historico: {
      title: 'Aldeamentos and farmland',
      outcome: 'Families are concentrated in aldeamentos beside the garrisons, with farmland, wells and a guarded entrance. Portuguese control rises on the map, but the price is coercion: hunger, abandonment and UPA/FNLA attacks on the isolated aldeamentos; some of the aldeados pass information to the guerrillas and popular support falls.',
      press: '“ALDEAMENTOS IN THE NORTH: POPULATION CONCENTRATED BESIDE THE GARRISONS” — A Hora Nova',
    },
    sucesso: {
      title: 'Aldeamentos: harvests and protection',
      outcome: 'The aldeamentos open with wells, fields and a school, and the first harvests hold the population. The militias and the garrisons protect the most exposed aldeamentos and the UPA/FNLA loses its support base in the sector; the cost in displaced people and lost land continues to weigh.',
      press: '“ALDEAMENTOS OF THE NORTH: FIRST HARVESTS AND SCHOOLS” — A Hora Nova',
    },
    excepcional: {
      title: 'Aldeamentos: the North reordered with consent',
      outcome: 'Alternate history: aldeamentos with water, fields, schools and protection receive families of their own will; the population separates from the guerrillas without the cost of coercion. Control rises and popular support too — the exception that the history of the programme rarely allowed.',
      press: '“ALDEAMENTOS OF THE NORTH: POPULATION ADHERES TO THE NEW SETTLEMENTS” — A Hora Nova',
    },
  },
  scenes: {
    aldeamentos_construcao: {
      eyebrow: 'Angola · Dembos, Uíge and the Congo border',
      dateLabel: '1962',
      title: 'Aldeamentos — concentrating to protect',
      blocks: {
        '1962. O Governo e o Exército lançam no Norte um programa de aldeamentos e campos de cultivo: famílias dispersas nas sanzalas passam a ser concentradas junto das guarnições e das estradas, em povoados com casas, poços e uma entrada vigiada. É uma campanha representativa do reordenamento rural de 1962–63 — o Plano Centauro Grande é de 1962 e o Plano Marfim Negro de Junho de 1963 —, não uma única operação com data marcada.': '1962. The Government and the Army launch in the North a programme of aldeamentos and farmland: families scattered in the sanzalas come to be concentrated beside the garrisons and the roads, in settlements with houses, wells and a guarded entrance. It is a representative campaign of the rural reordering of 1962–63 — the Centauro Grande Plan is from 1962 and the Marfim Negro Plan from June 1963 —, not a single operation with a set date.',
        'Meu comandante, o sítio tem água e madeira, mas está longe das lavras. Se trouxermos as famílias à força, ficam connosco de dia e fogem à noite. Se lhes dermos poço e campo, talvez fiquem.': 'My commander, the site has water and timber, but it is far from the fields. If we bring the families by force, they stay with us by day and flee at night. If we give them a well and a field, perhaps they will stay.',
        'Entre 1961 e 1964 serão criados cerca de cento e trinta aldeamentos no Norte de Angola, pensados para até dois mil habitantes cada, com campos de cultivo, assistência de saúde e auto-defesa. As famílias são muitas vezes avisadas ou obrigadas a mudar-se; os aldeamentos têm arame, um único portão vigiado e milícias locais. Depois de 1961, todos os habitantes são legalmente cidadãos portugueses e não há estado de emergência: a remoção forçada não tem base legal.': 'Between 1961 and 1964 some 130 aldeamentos will be created in northern Angola, planned for up to two thousand inhabitants each, with farmland, health care and self-defence. The families are often warned or forced to move; the aldeamentos have wire, a single guarded gate and local militias. After 1961 all inhabitants are legally Portuguese citizens and there is no state of emergency: forced removal has no legal basis.',
        'Senhor capitão, a minha gente vai para onde o senhor mandar. Mas a terra é dos antepassados e o milho não cresce no sítio novo. Se derem escola e médico, os novos ficam; se derem só arame, os velhos voltam para a sanzala.': 'Sir, my people go where you order. But the land belongs to the ancestors and the maize does not grow on the new site. If you give a school and a doctor, the newcomers stay; if you give only wire, the old ones go back to the sanzala.',
        'RELATÓRIO DE INSTALAÇÃO (texto ilustrativo) — Aldeamento n.º 12: 64 famílias instaladas, 210 pessoas. Poço aberto; escola por abrir; campo de milho por limpar. Entrada única com portão e guarda de milícia. Observações: 9 famílias regressaram à sanzala de origem na primeira semana.': 'SETTLEMENT REPORT (illustrative text) — Aldeamento No. 12: 64 families settled, 210 people. Well opened; school yet to open; maize field yet to clear. Single entrance with gate and militia guard. Notes: 9 families returned to their home sanzala in the first week.',
      },
    },
    aldeamentos_colheitas: {
      eyebrow: 'Angola · Aldeamentos of the North',
      dateLabel: '1963',
      title: 'Aldeamentos — the harvests',
      blocks: {
        '1963. Nos campos novos, o milho começa a crescer. As famílias que ficaram nos aldeamentos vivem entre a protecção da guarnição e a vigilância do portão: quem sai para a sanzala precisa de autorização, quem recebe visita é vigiado. A UPA/FNLA ataca os aldeamentos mais isolados e tenta impedir as colheitas.': '1963. In the new fields, the maize begins to grow. The families who stayed in the aldeamentos live between the protection of the garrison and the watch of the gate: whoever leaves for the sanzala needs authorisation, whoever receives a visitor is watched. The UPA/FNLA attacks the most isolated aldeamentos and tries to prevent the harvests.',
        'Temos poço e escola para os meninos, isso é verdade. Mas a comida não chega até à próxima colheita e os homens da guerrilha dizem que quem ficar aqui é traidor. Se a tropa não guardar as lavras, não sei quem fica.': 'We have a well and a school for the children, that is true. But the food does not last until the next harvest and the guerrilla men say that whoever stays here is a traitor. If the troops do not guard the fields, I do not know who stays.',
        'CIRCULAR DA ADMINISTRAÇÃO (texto ilustrativo) — «Nos aldeamentos, a saída para as sanzalas fica sujeita a autorização do chefe de posto. As colheitas serão recolhidas em celeiro comum e distribuídas pelas famílias inscritas. Qualquer contacto com elementos suspeitos será comunicado à guarnição.»': 'ADMINISTRATION CIRCULAR (illustrative text) — “In the aldeamentos, leaving for the sanzalas is subject to the authorisation of the post chief. The harvests will be collected in a common barn and distributed among the registered families. Any contact with suspicious elements will be reported to the garrison.”',
        'As primeiras colheitas não resolvem o problema: há fome, abandono e famílias que fogem para a mata ou para o Congo. Em Lisboa, o programa é apresentado como prova de que o Exército protege e desenvolve; em Nova Iorque e em Genebra, as remoções forçadas e o trabalho agrícola vigorarão nas críticas à política portuguesa. O controlo sobe no mapa; o apoio das populações continua a cair.': 'The first harvests do not solve the problem: there is hunger, abandonment and families who flee into the bush or to the Congo. In Lisbon, the programme is presented as proof that the Army protects and develops; in New York and Geneva, the forced removals and the agricultural labour will figure prominently in the criticism of Portuguese policy. Control rises on the map; the support of the populations continues to fall.',
        'O comandante pede-me números de gente instalada e de hectares lavrados. Eu vejo famílias que comem uma vez por dia e homens que nos escondem quem passa à noite. Ganhámos o terreno e perdemos a gente.': 'The commander asks me for numbers of settled people and cultivated hectares. I see families who eat once a day and men who hide from us whoever passes at night. We have won the ground and lost the people.',
      },
    },
  },
};

export default EN_PROFILE;
