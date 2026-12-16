import type { Briefing } from './briefings';
import type { EndingDef, EndingId, SuccessorDef, SuccessorId } from './endings';
import type { OperationDef } from '../../sim/types';
import type { SceneDef } from '../../sim/types';
import type { Lang } from '../../i18n';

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
    note: 'Available in 1962, with at least 18k men and Marines ≥ 30%.',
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
    blurb: 'A 71-day conventional offensive with BCaç 490, marines, paratroopers, artillery and air power to retake the islands of Caiar, Como and Catungo, PAIGC bases in southern Guinea.',
    note: 'Available in 1964. Retakes the Como islands and pushes the guerrillas back — but the PAIGC returns once the force withdraws.',
  },
  op_aguia: {
    name: 'Operation Águia — Maconde, Cabo Delgado',
    blurb: 'Agrupamento 23 (BCaç 558 and BCaç de Nampula), artillery and air power sweep the Maconde plateau between the Rovuma and the Messalo in nomadisation phases.',
    note: 'Available in 1965. Strikes FRELIMO bases on the plateau; the guerrillas avoid battle and the plateau population drifts away.',
  },
  op_grifo: {
    name: 'Operation Grifo — ambush in the Guileje corridor',
    blurb: 'Elements of Paratroop Battalion No. 12 ambush a PAIGC column in the Guileje corridor, southern Guinea.',
    note: 'Available in 1966. Small intelligence and ambush operation: pushes the guerrillas back in Guinea at little political cost.',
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

export function briefingInLang(b: Briefing, turn: number, lang: Lang): { briefing: Briefing; translated: boolean } {
  if (lang === 'en' && EN_BRIEFINGS[turn]) return { briefing: { ...b, ...EN_BRIEFINGS[turn] }, translated: true };
  return { briefing: b, translated: lang === 'pt' };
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
    const from = 1961 + Math.floor(op.fromTurn / 3);
    const to = 1961 + Math.floor(op.toTurn / 3);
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
