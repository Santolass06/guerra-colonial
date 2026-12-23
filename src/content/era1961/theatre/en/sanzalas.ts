import type { EnTheatreProfile } from './types';

const EN_PROFILE: EnTheatreProfile = {
  name: 'Psychological action campaign in the sanzalas',
  commanders: {
    comando_psicologica: { note: 'Generic command; the doctrine of “conquest and adherence of the population” will only be codified in February 1963, in “O Exército na Guerra Subversiva”.' },
    administracao_norte: { note: 'The civilian services give a face to the Portuguese presence, but depend on the protection of the garrisons and the régulos.' },
    forca_aerea: { note: 'Aviation guarantees links and cover, but does not replace the teams on the ground.' },
  },
  phases: {
    sanzalas_equipas: {
      title: 'Teams and initial phases',
      progress: {
        falha: 'The teams do not reach the sanzalas: cut roads, guides who never show up and leaflets burned before anyone reads them. Propaganda falls into a void between the garrisons.',
        parcial: 'Some teams settle beside the garrisons, but the more distant sanzalas remain closed and distrustful; contact is left half-done.',
        historico: 'Civic-military teams tour the sanzalas of the Dembos, Uíge and the border with leaflets, radio and a “show of presence”; contact begins, but fear of the UPA and distrust limit everything.',
        sucesso: 'The teams are received in several sanzalas and the first contact posts open without incident; the population begins to distinguish the troops from the guerrillas.',
        excepcional: 'Alternate history: civic-military teams enter the sanzalas in safety and are received by régulos and families; the Portuguese presence takes root before any coercion.',
      },
    },
    sanzalas_escolas: {
      title: 'Schools and the abstraction card',
      progress: {
        falha: 'The schools close and the abstraction card is refused in almost all the sanzalas; hostility grows and the guerrillas recruit among the discontented.',
        parcial: 'Some schools and health posts open, but the abstraction card is seen as surveillance and the adherence of the sanzalas is left half-done.',
        historico: 'Schools, health posts and the abstraction card link part of the sanzalas to the administration; support rises in some villages and the guerrillas grow more slowly in the following quarter, but coercion and fear limit the result.',
        sucesso: 'The schools and posts work and the abstraction card is accepted in several sanzalas; support grows and the guerrillas lose recruits and information in the North.',
        excepcional: 'Alternate history: schools, health and the abstraction card consolidate a network of loyal sanzalas without coercion; the guerrillas lose their popular base and the North gains an administration with a human face.',
      },
    },
  },
  outcomes: {
    falha: {
      title: 'Words without echo',
      outcome: 'The teams cannot enter the sanzalas and the leaflets are burned or handed to the guerrillas. Distrust grows, the schools do not open and the North looks at the troops as yet another threat.',
      press: '“NORTH: TROOPS RETURN WITHOUT OPENING SCHOOLS” — A Hora Nova',
    },
    parcial: {
      title: 'Half a campaign in the sanzalas',
      outcome: 'Some teams open schools and health posts, but the abstraction card is seen as informing and half of the sanzalas remain out of contact. Support rises little and the guerrillas keep their network of informers.',
      press: '“SCHOOLS OPEN IN THE NORTH; ADHERENCE LEFT HALF-DONE” — A Hora Nova',
    },
    historico: {
      title: 'Sanzalas: conquest and adherence',
      outcome: 'Civic-military teams, schools, health posts and the abstraction card bring part of the sanzalas closer to the administration. Support rises in some villages and the guerrillas grow more slowly in the following quarter — but coercion and the fear of the night continue to weigh on the North.',
      press: '“PSYCHOLOGICAL ACTION IN THE NORTH: SCHOOLS AND POSTS BESIDE THE SANZALAS” — A Hora Nova',
    },
    sucesso: {
      title: 'Sanzalas on the side of the administration',
      outcome: 'Schools and health posts work, the abstraction card is accepted in several sanzalas and the population begins to inform the troops. Support grows and the guerrillas lose recruits in the North; the Government presents the campaign as proof that the war is won with presence.',
      press: '“NORTH: SANZALAS ADHERE TO SCHOOLS AND HEALTH POSTS” — A Hora Nova',
    },
    excepcional: {
      title: 'Sanzalas: the North won without coercion',
      outcome: 'Alternate history: schools, health posts and the abstraction card consolidate a network of loyal sanzalas without deportations or reprisals. The guerrillas lose their popular base in the North and the administration gains a legitimacy that arms never gave it.',
      press: '“VICTORY IN THE NORTH: SCHOOLS OPEN IN ALL THE SANZALAS” — A Hora Nova',
    },
  },
  scenes: {
    sanzalas_equipas: {
      eyebrow: 'Angola · North (Dembos, Uíge and border)',
      dateLabel: '1961',
      title: 'Sanzalas — the teams reach the North',
      blocks: {
        '1961. No Norte de Angola, depois dos combates do Verão, as sanzalas continuam espalhadas pela mata, longe das guarnições. O Exército começa uma campanha de acção psicológica: equipas cívico-militares, panfletos, emissões de rádio e «acção de presença» junto das povoações. É uma campanha representativa de 1961–62, não uma operação única com data marcada.': '1961. In northern Angola, after the summer fighting, the sanzalas remain scattered through the bush, far from the garrisons. The Army begins a psychological action campaign: civic-military teams, leaflets, radio broadcasts and a “show of presence” among the villages. It is a representative campaign of 1961–62, not a single operation with a set date.',
        'PANFLETO LANÇADO SOBRE AS SANZALAS (texto ilustrativo) — «A tropa portuguesa traz escola, médico e protecção. Quem ajuda os bandos atrai a guerra para a sanzala.»': 'LEAFLET DROPPED OVER THE SANZALAS (illustrative text) — “The Portuguese troops bring school, doctor and protection. Whoever helps the bands draws the war onto the sanzala.”',
        'Meu comandante, entramos numa sanzala e ninguém fala. Os homens foram para a mata, as mulheres dizem que não sabem de nada e o professor fechou a escola. Se não trouxermos médico e comida, o panfleto é só papel.': 'My commander, we enter a sanzala and nobody speaks. The men have gone into the bush, the women say they know nothing and the teacher has closed the school. If we do not bring a doctor and food, the leaflet is just paper.',
        'A campanha reúne equipas cívico-militares, autoridades administrativas, professores e pessoal de saúde, com cobertura da Força Aérea. A doutrina só será codificada em Fevereiro de 1963, em «O Exército na Guerra Subversiva», com a «conquista e adesão das populações» no centro; no terreno, a presença portuguesa convive com o medo da UPA e com a memória das represálias.': 'The campaign brings together civic-military teams, administrative authorities, teachers and health staff, with Air Force cover. The doctrine will only be codified in February 1963, in “O Exército na Guerra Subversiva”, with “conquest and adherence of the population” at its centre; on the ground, the Portuguese presence coexists with fear of the UPA and with the memory of reprisals.',
        'Senhor alferes, as famílias mandam os filhos à escola se houver comida e se a noite for segura. Se a tropa prometer e não voltar, quem paga são elas.': 'Sir, the families send their children to school if there is food and if the night is safe. If the troops promise and do not come back, it is they who pay.',
      },
    },
    sanzalas_escolas: {
      eyebrow: 'Angola · Dembos, Uíge and the Congo border',
      dateLabel: '1961–1962',
      title: 'Sanzalas — schools and the abstraction card',
      blocks: {
        '1961–1962. Junto das guarnições abrem escolas e postos de saúde; a administração distribui o «cartão-abstracção», que liga cada família à sanzala e ao posto militar. A guerra continua: as sanzalas que aceitam a escola podem ser acusadas de colaborar; as que recusam ficam suspeitas de apoiar a guerrilha.': '1961–1962. Beside the garrisons, schools and health posts open; the administration issues the “abstraction card”, which ties each family to the sanzala and the military post. The war goes on: sanzalas that accept the school may be accused of collaborating; those that refuse are suspected of supporting the guerrillas.',
        'Hoje atendi vinte e três pessoas e vacinei nove crianças. À noite, dois homens vieram dizer-me que a sanzala não quer o cartão: dizem que é para vigiar. Se a tropa souber escutar, ainda ganhamos isto.': 'Today I treated twenty-three people and vaccinated nine children. At night, two men came to tell me that the sanzala does not want the card: they say it is for watching. If the troops know how to listen, we can still win this.',
        'RELATÓRIO DE SITUAÇÃO — SANZALAS DOS DEMBOS (texto ilustrativo). Escolas abertas: 3. Postos de saúde: 2. Cartões-abstracção emitidos: 147. Observações: duas famílias partiram para a mata depois da última patrulha; a guerrilha continua a passar à noite e a cobrar mantimentos.': 'SITUATION REPORT — SANZALAS OF THE DEMBOS (illustrative text). Schools open: 3. Health posts: 2. Abstraction cards issued: 147. Notes: two families left for the bush after the last patrol; the guerrillas continue to pass through at night and to exact supplies.',
        'O comandante quer números: escolas, cartões, doentes tratados. Mas o que decide se a sanzala fica connosco é a noite. Se a guerrilha aparecer e nós não estivermos lá, nenhum cartão vale nada.': 'The commander wants numbers: schools, cards, patients treated. But what decides whether the sanzala stays with us is the night. If the guerrillas appear and we are not there, no card is worth anything.',
        'A campanha não é neutra: a acção psicológica anda de mãos dadas com o reordenamento e a vigilância. Em Nova Iorque e em Genebra, a repressão em Angola já é tema de resoluções e queixas; em Lisboa, o Governo fala de presença e de progresso. O apoio sobe em algumas sanzalas — e a desconfiança cresce nas outras.': 'The campaign is not neutral: psychological action goes hand in hand with reordering and surveillance. In New York and Geneva, repression in Angola is already the subject of resolutions and complaints; in Lisbon, the Government speaks of presence and progress. Support rises in some sanzalas — and distrust grows in the others.',
      },
    },
  },
};

export default EN_PROFILE;
