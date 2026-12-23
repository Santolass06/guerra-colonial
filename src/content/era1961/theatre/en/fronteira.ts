import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Border interdiction operation',
  commanders: {
    comando_fronteira: { note: 'Generic command; the northern border is long, covered in bush and impossible to close with a continuous cordon.' },
    batalhoes_fronteira: { note: 'The garrisons of the posts reoccupied in 1961 hold the villages, but there are not enough men to patrol the whole line.' },
    forca_aerea: { note: 'Aviation reconnoitres tracks and supports isolated posts, but does not replace presence on the ground.' },
  },
  phases: {
    fronteira_postos: {
      title: 'Posts and patrols',
      progress: {
        falha: 'The posts are left isolated and the patrols do not leave the garrisons; infiltration passes between them unnoticed.',
        parcial: 'Some posts are reinforced and the odd column is intercepted, but the border remains open along almost the whole line.',
        historico: 'Reinforced posts and some columns intercepted along the Congo border; the continuous “dam” is never set up — the terrain, the bush and the lack of men make it impossible. Infiltration continues, but slower and costlier for the UPA/FNLA.',
        sucesso: 'The posts coordinate with patrols and local guides; several columns are intercepted and crossing the border becomes riskier for the UPA/FNLA.',
        excepcional: 'Alternate history: posts, patrols, information and support to the populations close the main border corridors; the UPA/FNLA loses supplies and infiltration almost stops in the quarter.',
      },
    },
    fronteira_interdicao: {
      title: 'Interdiction and counter-infiltration',
      progress: {
        falha: 'Interdiction produces no results: UPA/FNLA columns bypass the posts and resupply the bases inland.',
        parcial: 'Pressure on the corridors reduces some infiltrations, but arms smuggling and refugees continue to cross the border.',
        historico: 'The border remains porous: some columns and shipments are intercepted, but the UPA/FNLA reopens routes and infiltration goes on. The operation reduces external support for one quarter; the continuous barrier never existed and the searches of sanzalas and crops leave refugees along the way.',
        sucesso: 'The main corridors come under surveillance and the UPA/FNLA infiltrates less and more slowly; the searches and the destruction of crops continue to feed the exodus to the Congo.',
        excepcional: 'Alternate history: the network of posts, patrols and information cuts UPA/FNLA resupply for months; the human cost is contained and the border ceases to be a motorway for weapons.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Open border',
      outcome: 'The posts are left isolated and the patrols cannot leave the garrisons; UPA/FNLA columns cross the border without difficulty. The operation is presented as a step backwards and makes clear that the Congo border cannot be closed with a wire cordon.',
      press: '“CONGO BORDER: ISOLATED POSTS AND HALTED PATROLS” — A Hora Nova',
    },
    parcial: {
      title: 'Border half-watched',
      outcome: 'Some posts are reinforced and the odd column is intercepted, but the border remains open along almost the whole line. The UPA/FNLA changes route and the operation reduces external support only a little; in the sanzalas, the searches and the destruction of crops leave more distrust than security.',
      press: '“BORDER: SOME COLUMNS INTERCEPTED” — A Hora Nova',
    },
    historico: {
      title: 'Border: posts and patrols',
      outcome: 'The northern border posts are reinforced and some columns are intercepted, but the “Northern border dam” — studied by the command — is never set up: the terrain, the bush and the lack of men make it impossible. Infiltration continues and the operation reduces UPA/FNLA external support only for one quarter; the searches and the destruction of crops leave refugees and resentment.',
      press: '“NORTHERN BORDER: POSTS REINFORCED AGAINST INFILTRATION” — A Hora Nova',
    },
    sucesso: {
      title: 'Border: corridors under surveillance',
      outcome: 'The posts coordinate with patrols and local guides and several columns are intercepted; crossing the border becomes riskier for the UPA/FNLA. External support falls during the quarter and the Government presents the operation as proof that the North is being closed — without admitting that the continuous barrier never existed.',
      press: '“NORTHERN BORDER UNDER CONTROL: UPA COLUMNS INTERCEPTED” — A Hora Nova',
    },
    excepcional: {
      title: 'Border: the Congo no longer gets through',
      outcome: 'Alternate history: posts, patrols, information and support to the populations close the main northern border corridors; the UPA/FNLA loses supplies and infiltrates far less. The human cost is contained and the North gains some time — but the border remains a long and hard line to defend.',
      press: '“VICTORY ON THE BORDER: INFILTRATION ALMOST STOPPED” — A Hora Nova',
    },
  },
  scenes: {
    fronteira_postos: {
      eyebrow: 'Angola · Northern border (Noqui, Maquela, Cuimba, São Salvador)',
      dateLabel: '1962',
      title: 'Border — the posts',
      blocks: {
        '1962. A fronteira norte de Angola com o Congo é uma linha longa, cortada por rios, picadas e mata fechada. Depois da reocupação de 1961, os postos de Noqui, Maquela do Zombo, Cuimba e São Salvador do Congo voltam a ter bandeira portuguesa. O comando estuda uma «barragem da fronteira Norte» — um cordão contínuo de postos e patrulhas — mas o terreno, a vegetação e o custo tornam o projecto impossível. A operação no terreno é uma abstracção representativa da interdição de 1962; não é a «Operação Fronteira» de 1970, em Moçambique.': '1962. Angola’s northern border with the Congo is a long line, cut by rivers, tracks and dense bush. After the 1961 reoccupation, the posts of Noqui, Maquela do Zombo, Cuimba and São Salvador do Congo fly the Portuguese flag again. The command studies a “Northern border dam” — a continuous cordon of posts and patrols — but the terrain, the vegetation and the cost make the project impossible. The operation on the ground is a representative abstraction of the 1962 interdiction; it is not the 1970 “Operação Fronteira” in Mozambique.',
        'Meu comandante, daqui até ao próximo posto são horas de picada e dois rios. Com os homens que tenho, patrulho a estrada e mais nada: quem quiser atravessar a mata passa por ali sem nos ver.': 'My commander, it is hours of track and two rivers from here to the next post. With the men I have, I patrol the road and nothing else: whoever wants to cross the bush passes by without seeing us.',
        'As guarnições da fronteira — batalhões e companhias de caçadores, como o BCaç 92 — vivem de reabastecimentos irregulares e de guias locais. A Força Aérea reconhece picadas e apoia postos isolados; em Junho de 1961, um PV-2 perdeu-se perto de Sanza Pombo. As colunas da UPA e, depois de Março de 1962, da FNLA atravessam a fronteira de noite, com armas e mantimentos, em direcção às sanzalas do interior.': 'The border garrisons — battalions and light infantry companies, such as BCaç 92 — live on irregular resupply and local guides. The Air Force reconnoitres tracks and supports isolated posts; in June 1961 a PV-2 was lost near Sanza Pombo. The columns of the UPA and, after March 1962, of the FNLA cross the border at night, with weapons and supplies, heading for the inland sanzalas.',
        'ORDEM DE SERVIÇO (texto ilustrativo) — «Reforçar os postos da fronteira; patrulhar picadas e vaus; impedir a passagem de gente e material para as sanzalas. Não há efectivos para um cordão contínuo: onde não houver homens, marcar presença com patrulhas e reconhecimento aéreo.»': 'SERVICE ORDER (illustrative text) — “Reinforce the border posts; patrol tracks and fords; prevent the passage of people and materiel to the sanzalas. There are no troops for a continuous cordon: where there are no men, mark presence with patrols and air reconnaissance.”',
        'Os homens que passam não vêm pelos postos. Vêm pelo mato, à noite, e dormem nas sanzalas antes de seguir para sul. Se queimarem as colheitas dessas sanzalas, Deus que ajude os que lá ficam — vão acabar por dar razão aos que fogem.': 'The men who pass do not come by the posts. They come through the bush, at night, and sleep in the sanzalas before heading south. If they burn the crops of those sanzalas, may God help those who stay — they will end up proving right those who flee.',
      },
    },
    fronteira_interdicao: {
      eyebrow: 'Angola · Border corridors and coffee roads',
      dateLabel: '1962',
      title: 'Border — the interdiction',
      blocks: {
        '1962. A interdição faz-se como se pode: patrulhas a pé, emboscadas nas picadas, controlo de vaus e guias locais. Não há arame nem linha contínua — a «barragem da fronteira Norte» ficou no papel. As colunas que atravessam são por vezes intercetadas; as que passam deixam armas, panfletos e recrutas às sanzalas do interior.': '1962. Interdiction is done as best it can: foot patrols, ambushes on tracks, control of fords and local guides. There is no wire and no continuous line — the “Northern border dam” stayed on paper. The columns that cross are sometimes intercepted; those that get through leave weapons, leaflets and recruits with the inland sanzalas.',
        'Apanhámos três homens com caixas de munições e papel da UPA. Os outros dois que vinham atrás fugiram para o mato. Se não os seguirmos, amanhã já estão numa sanzala a dizer que a tropa não chega a todo o lado.': 'We caught three men with boxes of ammunition and UPA documents. The other two who were behind them fled into the bush. If we do not follow them, tomorrow they will be in a sanzala saying that the troops do not reach everywhere.',
        'RELATÓRIO DO COMANDO DA FRONTEIRA NORTE (texto ilustrativo). Postos guarnecidos: Noqui, Maquela, Cuimba, São Salvador, Sacandica, Tomboco. Colunas intercetadas no trimestre: 4. Barragem contínua: não montada — terreno e falta de efectivos. Observações: buscas a sanzalas e destruição de colheitas provocaram fuga de famílias para o Congo; a infiltração prossegue por picadas secundárias.': 'REPORT OF THE NORTHERN BORDER COMMAND (illustrative text). Garrisoned posts: Noqui, Maquela, Cuimba, São Salvador, Sacandica, Tomboco. Columns intercepted in the quarter: 4. Continuous barrier: not set up — terrain and lack of troops. Notes: searches of sanzalas and destruction of crops caused families to flee to the Congo; infiltration continues along secondary tracks.',
        'A operação tem um custo escondido: as patrulhas queimam colheitas e cabanas para negar comida à guerrilha, e milhares de pessoas fogem para o Congo ou para o mato. Em Dezembro de 1962, a Assembleia-Geral da ONU aprova resoluções que condenam Portugal. Só em 1963 o Exército criará a UTCI, unidade de pára-quedistas e rastreadores para caçar colunas em infiltração.': 'The operation has a hidden cost: the patrols burn crops and huts to deny food to the guerrillas, and thousands of people flee to the Congo or the bush. In December 1962 the UN General Assembly approves resolutions condemning Portugal. Only in 1963 will the Army create the UTCI, a unit of paratroopers and trackers to hunt infiltrating columns.',
        'Primeiro vieram os homens da UPA buscar milho. Depois veio a tropa queimar o que ficou. Agora dizem que a fronteira está fechada. Fechada para quem? Para nós, que não temos para onde ir.': 'First the UPA men came to take the maize. Then the troops came to burn what was left. Now they say the border is closed. Closed to whom? To us, who have nowhere to go.',
      },
    },
  },
};

export default EN_PROFILE;
