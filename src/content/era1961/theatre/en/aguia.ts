import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Operation Águia — Maconde, Cabo Delgado',
  commanders: {
    agrupamento23: { note: 'The historical grouping: infantry, 8.8 cm artillery and air support.' },
    regiao: { note: 'Further away from the plateau and the sweep columns.' },
    forca_aerea: { note: 'Without enough infantry, the plateau is left unswept.' },
  },
  phases: {
    aguia_varredura: {
      title: 'Águia Branca, Amarela, d’Ouro and Vermelha',
      progress: {
        falha: 'The columns were ambushed and withdrew from the plateau; FRELIMO keeps its bases and the population.',
        parcial: 'The columns reached some objectives, but ambushes and mines halted the sweep.',
        historico: 'Agrupamento 23 swept the plateau in four phases (Águia Branca, Amarela, d’Ouro and Vermelha); the posts held, but most of the plateau population remained outside Portuguese control.',
        sucesso: 'FRELIMO’s bases were dismantled with fewer casualties; the posts of Mueda, Nangololo and Miteda held the plateau.',
        excepcional: 'FRELIMO was driven out of the plateau with heavy losses and the population returned to the villages; northern Mozambique gained a rare truce.',
      },
    },
    aguia_planalto: {
      title: 'The plateau after Águia',
      progress: {
        falha: 'The plateau was left open to FRELIMO; the isolated posts live on air resupply.',
        parcial: 'The posts hold, but the resupply columns are ambushed on the tracks.',
        historico: 'The posts hold; FRELIMO avoids battle, conserves its forces and takes refuge in Tanzania, while the plateau population stays away.',
        sucesso: 'The posts consolidate and the tracks are patrolled again; FRELIMO falls back to the border.',
        excepcional: 'The plateau is linked by safe roads and the administration returns; FRELIMO loses its rear area in the North.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Wounded Águia',
      outcome: 'The columns were ambushed and withdrew with losses. FRELIMO keeps its plateau bases and the Government avoids speaking of defeat.',
      press: '“OPERATION IN THE NORTH ENDS WITHOUT OBJECTIVES” — A Hora Nova',
    },
    parcial: {
      title: 'Águia mid-flight',
      outcome: 'The columns reached some objectives, but mines and ambushes halted the sweep. The posts hold; FRELIMO conserves its forces.',
      press: '“MACONDE PLATEAU: INCOMPLETE SWEEP” — A Hora Nova',
    },
    historico: {
      title: 'Águia: the plateau swept',
      outcome: 'Agrupamento 23 swept the plateau between 2 July and 6 September 1965. The posts held, with about ten dead and forty-five wounded Portuguese; FRELIMO avoided battle and most of the plateau population remained outside Portuguese control.',
      press: '“OPERATION ÁGUIA: MACONDE PLATEAU SWEPT” — A Hora Nova',
    },
    sucesso: {
      title: 'Águia: posts consolidated',
      outcome: 'FRELIMO’s bases were dismantled with fewer casualties and the posts of Mueda, Nangololo and Miteda held the plateau. The population remains distrustful, but the tracks are patrolled again.',
      press: '“ÁGUIA: NORTHERN MOZAMBIQUE UNDER CONTROL” — A Hora Nova',
    },
    excepcional: {
      title: 'Águia: the plateau reconquered',
      outcome: 'FRELIMO was driven out of the plateau with heavy losses and the population returned to the villages. Northern Mozambique gains a rare truce — and the Government a victory it can show to the World.',
      press: '“VICTORY ON THE PLATEAU: POPULATION RETURNS TO MUEDA” — A Hora Nova',
    },
  },
  scenes: {
    aguia_varredura: {
      eyebrow: 'Mozambique · Cabo Delgado',
      dateLabel: '2 July — 6 September 1965',
      title: 'Águia — the sweep of the plateau',
      blocks: {
        '2 de Julho de 1965. O Agrupamento 23 — o BCaç 558, o BCaç de Nampula, uma bateria de 8,8 cm e aviação — sai de Mueda para varrer o planalto dos Macondes entre o Rovuma e o Messalo. A operação chama-se Águia e divide-se em quatro fases: Águia Branca, Amarela, d’Ouro e Vermelha.': '2 July 1965. Agrupamento 23 — BCaç 558, BCaç de Nampula, an 8.8 cm battery and aircraft — leaves Mueda to sweep the Maconde plateau between the Rovuma and the Messalo. The operation is called Águia and divides into four phases: Águia Branca, Amarela, d’Ouro and Vermelha.',
        'A FRELIMO, instalada no planalto desde 1964, não espera pelas colunas em campo aberto. Desfaz os acampamentos, dispersa os guerrilheiros e deixa minas e emboscadas nas picadas. As colunas portuguesas tomam posições e mantêm postos em Mueda, Nangololo, Diaca, Mocímboa do Rovuma e Nangade.': 'FRELIMO, established on the plateau since 1964, does not wait for the columns in open ground. It breaks up the camps, disperses the guerrillas and leaves mines and ambushes on the tracks. The Portuguese columns take up positions and maintain posts at Mueda, Nangololo, Diaca, Mocímboa do Rovuma and Nangade.',
        'Meu comandante, a picada está minada até ao cruzamento. Os homens que aqui estavam já lá não estão: levaram as cabanas, o gado e as mulheres para o mato. Se avançarmos, tomamos o vazio; se ficarmos, eles voltam à noite.': 'My commander, the track is mined as far as the crossroads. The men who were here are here no longer: they took the huts, the cattle and the women into the bush. If we advance, we take empty ground; if we stay, they come back at night.',
        'Até 6 de Setembro, as colunas cumprem as quatro fases. Os postos mantêm-se e a FRELIMO evita a batalha decisiva, conservando forças e a passagem para a Tanzânia. Do lado português, cerca de dez mortos e quarenta e cinco feridos. A maior parte da população do planalto fica fora do controlo da administração.': 'By 6 September, the columns have completed the four phases. The posts hold and FRELIMO avoids the decisive battle, conserving its forces and the crossing into Tanzania. On the Portuguese side, about ten dead and forty-five wounded. Most of the plateau population remains outside the administration’s control.',
      },
    },
    aguia_planalto: {
      eyebrow: 'Mozambique · Maconde plateau',
      dateLabel: 'September 1965',
      title: 'Águia — the plateau afterwards',
      blocks: {
        'Setembro de 1965. As colunas regressam às bases; ficam os postos e as guarnições locais. Nas picadas, os sapadores continuam a levantar minas e as escoltas passam a sair de dia, em coluna fechada.': 'September 1965. The columns return to base; the posts and the local garrisons remain. On the tracks, the sappers go on lifting mines and the escorts begin to move by day, in closed column.',
        'Tomámos o planalto no mapa. No terreno, quem manda nas picadas é quem põe as minas. Se quisermos a população de volta, temos de lhe dar escola, médico e mercado — e não só uma bandeira no posto.': 'We took the plateau on the map. On the ground, the one who rules the tracks is the one who lays the mines. If we want the population back, we have to give them school, doctor and market — and not just a flag at the post.',
        'A FRELIMO evita a batalha e conserva forças; o planalto continua a ser uma fronteira aberta para a Tanzânia. O Governo apresenta Águia como vitória; os oficiais no terreno sabem que a vitória é feita de postos e de picadas, e que custa todos os dias.': 'FRELIMO avoids battle and conserves its forces; the plateau remains an open frontier towards Tanzania. The Government presents Águia as a victory; the officers on the ground know that victory is made of posts and tracks, and that it costs every day.',
      },
    },
  },
};

export default EN_PROFILE;
