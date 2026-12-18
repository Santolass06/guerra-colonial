import type { GameState } from '../../sim/types';
import { PREC_ENDING_IDS, getPrecEnding, type PrecEndingId } from '../era1974/endings';
import {
  counterInsurgencyCredit,
  deficitQuarters,
  isBankrupt,
  isMilitaryCollapsed,
  reformRequestScore,
  warCollapseScore,
} from '../../sim/legacy';

export { reformRequestScore };

export type InterimId = 'golpe' | 'abertura' | 'punho' | 'guerra';
export type LegacyEndingId = 'abril' | 'acordo' | 'democracia' | 'punho' | 'junta';
export type EndingId = LegacyEndingId | PrecEndingId;

export interface EndingDef {
  id: EndingId;
  kicker: string;
  title: string;
  paragraphs: string[];
  seeds: string[];
}

export function coupRisk(state: GameState): number {
  const m = state.meters;
  const f = state.flags;
  let risk = (100 - m.exercito) * 0.55 + (100 - m.autoridade) * 0.25 + (100 - m.opiniao) * 0.15;
  if (f.purgas1961) risk += 8;
  if (f.repressaoEstudantil) risk += 4;
  if (f.aberturaAbril1961) risk += 3;
  if (f.salazarDefesa) risk -= 3;
  if (m.internacional < 25) risk += 5;
  if (f.maroscaExposta) risk += 3;
  if (state.turn >= 0) risk += warCollapseScore(state) * 20;
  const dq = deficitQuarters(state);
  if (dq > 0) risk += Math.min(6, 1.5 * dq);
  if (f.criseTesouro === true || f.criseFinanceiraHist === true) risk += 2;
  return Math.max(0, Math.min(100, Math.round(risk)));
}

export function reformScore(state: GameState): number {
  const f = state.flags;
  return (
    (f.moreiraApoiado ? 2 : f.reformaControlada ? 1 : 0) +
    (f.alfabetizacao ? 2 : f.estudosGerais ? 1 : 0) +
    (f.aberturaUniversitaria ? 2 : 0) +
    (f.autonomiaSuspensa ? 0 : f.autonomiaAceite ? 2 : f.federalismo ? 2 : 0) +
    (f.dialogoOnu ? 1 : 0) +
    (f.moreiraMantido ? 1 : 0) +
    (f.req_escola_sim ? 1 : 0) +
    (f.req_estudantes_sim ? 1 : 0) +
    (f.consultaNacional1963 ? 1 : 0) +
    (f.autonomia1963 ? 1 : 0) +
    (f.amnistia1963 ? 1 : 0) +
    (f.req_professores_sim ? 1 : 0) +
    (f.quadriculaGuine ? 1 : 0) +
    (f.dialogoMocambique1964 ? 1 : 0) +
    (f.abertura1965 ? 1 : 0) +
    (f.aldeamentosMocambique ? 1 : 0) +
    (f.sancoesRodesia ? 2 : 0) +
    (f.req_professores_1964 ? 1 : 0) +
    (f.req_escolas_1965 ? 1 : 0) +
    (f.gesto226 ? 1 : 0) +
    (f.emigracaoLegal ? 1 : 0) +
    (f.dialogoIgreja ? 1 : 0) +
    (f.teteDesenvolvimento ? 1 : 0) +
    (f.brigadas1967 ? 1 : 0) +
    (f.amnistiaDesertores ? 1 : 0) +
    (f.req_bolsas_1966 ? 1 : 0) +
    (f.req_professora_chai ? 1 : 0) +
    (f.req_professores_colocados ? 1 : 0) +
    (f.req_escolas_1968 ? 1 : 0) +
    (f.abertura1968 ? 2 : 0) +
    (f.consulta1968 ? 2 : 0) +
    (f.abertura1969 ? 2 : 0) +
    (f.autonomiaReal1971 ? 2 : 0) +
    (f.negociacao1972 ? 2 : 0) +
    (f.carreiraMilitar1973 ? 1 : 0) +
    (f.finalAcordo ? 1 : 0) +
    counterInsurgencyCredit(state)
  );
}

export function hardScore(state: GameState): number {
  const f = state.flags;
  return (
    (f.purgas1961 ? 1 : 0) +
    (f.repressaoEstudantil ? 1 : 0) +
    (f.unitarismo ? 1 : 0) +
    (f.moreiraTravado || f.moreiraDemitido ? 1 : 0) +
    (f.censura1961 ? 1 : 0) +
    (f.goaResistir ? 1 : 0) +
    (f.req_milicias_sim ? 1 : 0) +
    (f.req_pide_sim ? 1 : 0) +
    (f.linhaFirme1963 ? 1 : 0) +
    (f.recusaOua ? 1 : 0) +
    (f.recusa183 ? 1 : 0) +
    (f.ofensivaGuine ? 1 : 0) +
    (f.delgadoPropaganda ? 1 : 0) +
    (f.orgulhosamente1965 ? 1 : 0) +
    (f.recusaSancoesRodesia ? 1 : 0) +
    (f.aguiaContinuar ? 1 : 0) +
    (f.recusa226 ? 1 : 0) +
    (f.rigorDesertores ? 1 : 0) +
    (f.vigiarIgreja ? 1 : 0) +
    (f.censuraCheias ? 1 : 0) +
    (f.linhaDura1968 ? 1 : 0) +
    (f.fecho1969 ? 1 : 0) +
    (f.recusaSenghor ? 1 : 0) +
    (f.reprimir1973 ? 1 : 0) +
    (f.finalResistir ? 1 : 0)
  );
}

/** Interim 1961–68 outcome, used only to align the 1968 successor. */
export function interimOutcome(state: GameState): InterimId {
  const risk = coupRisk(state);
  if (risk >= 58 || state.meters.autoridade <= 30 || state.meters.exercito <= 28) return 'golpe';
  const reform = reformScore(state);
  const hard = hardScore(state);
  if (reform >= 16 && reform >= hard + 2) return 'abertura';
  if (hard >= 4 && hard > reform) return 'punho';
  return 'guerra';
}

/** Final 1961–74 ending. */
export function computeEndingId(state: GameState): LegacyEndingId {
  const f = state.flags;
  const risk = coupRisk(state);
  const reform = reformScore(state);
  const hard = hardScore(state);
  const collapsed = isMilitaryCollapsed(state);
  const bankrupt = isBankrupt(state);
  // «A Democracia Conquistada» needs reforms delivered through the requests, not only scene stances,
  // and a State that still holds the fronts and can pay its bills.
  const hasReformMandate = reform >= 16 && reformRequestScore(state) >= 2;
  if (f.finalResistir) {
    if (risk >= 55 || hard < 6 || collapsed || bankrupt) return 'junta';
    return 'punho';
  }
  if (f.finalEleicoes) {
    if (risk >= 60) return 'junta';
    if (hasReformMandate && !collapsed && !bankrupt) return 'democracia';
    return 'abril';
  }
  if (f.finalAcordo) {
    const canNegotiate =
      f.negociacao1972 || f.contactosPaigc1968 || f.abertura1968 || f.dialogoMocambique1964 || f.contactosAfrican1963;
    if (canNegotiate && !collapsed && !bankrupt) return 'acordo';
    return 'abril';
  }
  if (f.finalEntrega) return 'abril';
  if (risk >= 60) return 'junta';
  if (collapsed || bankrupt) return 'abril';
  if (hasReformMandate) return 'democracia';
  return 'abril';
}

function legacyExtraSeeds(state: GameState, legacyId?: LegacyEndingId): string[] {
  const f = state.flags;
  const extra: string[] = [];
  if (f.maroscaExposta || (f.maroscaFeita && !f.maroscaLimpa)) extra.push('Wiriyamu fica na memória do mundo como o nome que Portugal nunca soube ter: a represália de Tete pesa mais do que qualquer vitória.');
  if (f.planoSenghorAceite && legacyId !== 'acordo') extra.push('O plano de Senghor continua em cima da mesa por cumprir.');
  if (f.noGordioFeito) extra.push('Nó Górdio foi apresentado como vitória em 1970: as bases estavam vazias e a FRELIMO reapareceu em Tete.');
  if (f.marVerdeFeito) {
    if (f.marVerdeFalhou) {
      extra.push('Mar Verde falhou em Conacri: os 26 prisioneiros não foram libertados e Lisboa ficou sem cobertura.');
    } else if (f.marVerdeExposto) {
      extra.push(
        f.marVerdeExcepcional
          ? 'Mar Verde derrubou Sékou Touré (história alternativa), mas a operação foi exposta e a OUA e a ONU condenaram Portugal.'
          : 'Mar Verde libertou 26 prisioneiros e deixou Touré no poder, com a OUA e a ONU a condenar Portugal.',
      );
    } else {
      extra.push(
        f.marVerdeExcepcional
          ? 'Mar Verde derrubou Sékou Touré (história alternativa) e a cobertura aguentou-se: não há crédito público para a operação.'
          : 'Mar Verde libertou 26 prisioneiros e deixou Touré no poder; a cobertura aguentou-se e não há crédito público para a operação.',
      );
    }
  }
  if (f.sucessor1968) extra.push('O sucessor nomeado por Américo Tomás em 1968 governou até ao fim — e entra na História com o peso que esse tempo lhe der.');
  return extra;
}

export function getEnding(id: EndingId, state: GameState): EndingDef {
  if ((PREC_ENDING_IDS as string[]).includes(id)) {
    const prec = getPrecEnding(id as PrecEndingId, state);
    const extra = legacyExtraSeeds(state);
    return { ...prec, seeds: [...prec.seeds, ...extra] };
  }
  const f = state.flags;
  const endings: Record<LegacyEndingId, EndingDef> = {
    abril: {
      id: 'abril',
      kicker: 'Fim · 1974',
      title: 'O 25 de Abril',
      paragraphs: [
        '25 de Abril de 1974. O Movimento das Forças Armadas derruba o Estado Novo em Lisboa. O País que sai à rua não é o de 1961: três frentes de guerra, mais de um milhão de emigrantes, uma juventude que já não acredita e um Exército que se cansou de obedecer.',
        'O poder passa para a Junta de Salvação Nacional. A Lei 7/74 abre caminho à independência das províncias; Argel (26 de Agosto) e Lusaka (7 de Setembro) negociam com o PAIGC e a FRELIMO. A guerra acaba sem vitória — e começa uma revolução que ninguém em São Bento previu.',
      ],
      seeds: [
        'Descolonização e democracia: a Assembleia Constituinte de 1975 e o Portugal que nasce depois de 1974.',
        'O império de 1961 termina em 1975, com independências em Angola, Moçambique, Cabo Verde, São Tomé e Timor.',
        'As feridas de treze anos de guerra — os mortos, os emigrantes, os retornados — marcam as décadas seguintes.',
      ],
    },
    acordo: {
      id: 'acordo',
      kicker: 'Fim · 1974',
      title: 'A Paz Negociada',
      paragraphs: [
        '1974. O Governo que herdou o Estado Novo em 1968 chega ao fim do império por uma mesa de negociações, e não por Argel ou Lusaka. Os contactos de 1972 e a abertura política deram fruto: é assinado um acordo de cessar-fogo e de autodeterminação, com autonomia progressiva e negociações para a independência.',
        'Não é uma vitória de ninguém. Os movimentos exigem mais do que lhes deram; os colonos e os generais sentem-se traídos; a ONU e a OUA vigiam o processo. Mas em 1974 há uma chance de a guerra acabar com uma assinatura em vez de um banho de sangue.',
      ],
      seeds: [
        'Uma transição negociada: autonomia, referendo ou independência em etapas, com garantias para as populações.',
        'A paz chega por acordo; a democracia em Lisboa ainda tem de ser conquistada.',
        'O País que sai de 1974 é mais pequeno — e talvez mais livre.',
      ],
    },
    democracia: {
      id: 'democracia',
      kicker: 'Fim · 1974',
      title: 'A Democracia Conquistada',
      paragraphs: [
        '1974. Depois de oito anos de reformas, o País chega a 1974 com eleições livres e uma Assembleia Constituinte marcada. O Estado Novo acaba sem revolução nas ruas: acaba nas urnas, com o que as reformas de 1961–74 tornaram possível.',
        'A guerra continua a ser resolvida à mesa das negociações, com a autodeterminação das províncias. Não é o caminho mais curto nem o mais seguro; é o que dá à democracia portuguesa uma legitimidade que nenhum golpe lhe poderia dar.',
      ],
      seeds: [
        'Democracia por dentro: eleições livres, liberdade de imprensa, partidos e sindicatos.',
        'A descolonização negocia-se com quem tem as armas e com quem tem os votos.',
        'O 25 de Abril será lembrado como uma transição — ou como a revolução que não foi precisa.',
      ],
    },
    punho: {
      id: 'punho',
      kicker: 'Fim · 1974',
      title: 'O Punho Fechado',
      paragraphs: [
        '1974. O Estado Novo resiste. As três frentes aguentam-se, a PIDE/DGS prende os capitães antes que conspirem e o País continua fechado sobre si mesmo. O Governo chama-lhe vitória; o País chama-lhe cansaço.',
        'A guerra entra no décimo quarto ano sem solução militar à vista. O império continua de pé, graças ao isolamento, à censura e à emigração. O punho fecha-se com força — e é quando fecha que o braço começa a cansar-se.',
      ],
      seeds: [
        'Não há 25 de Abril em 1974: o regime continua, cada vez mais só e mais duro.',
        'A mudança, quando vier, será ruptura — ou não virá.',
        'Milhões de portugueses continuam a emigrar; as províncias continuam a sangrar.',
      ],
    },
    junta: {
      id: 'junta',
      kicker: 'Fim · 1974',
      title: 'A Junta Militar',
      paragraphs: [
        '1974. A crise final não desemboca numa revolução democrática, mas numa junta militar. Os generais tomam o Palácio e governam em nome da ordem, da Pátria e do Ultramar; os partidos são proibidos, a censura fica e os capitães são presos ou dispersos nas três frentes.',
        'O império militariza-se: negociar é traição, resistir é dever. A guerra continua sem data de fim, e o País fica entregue aos quartéis e a uma economia de guerra que a emigração e o petróleo caro vão esgotar.',
      ],
      seeds: [
        'Uma ditadura militar em Portugal: sem partidos, sem liberdade de imprensa, sem eleições.',
        'A guerra vira destino: a independência das províncias é adiada para um futuro sem data.',
        'A queda da junta, quando vier, será tão violenta como a sua chegada.',
      ],
    },
  };
  const legacyId = id as LegacyEndingId;
  const def = endings[legacyId];
  let paragraphs = [...def.paragraphs];
  if (legacyId === 'abril' || legacyId === 'acordo' || legacyId === 'democracia') {
    const wins: string[] = [];
    if (f.req_escolas_1968 || f.req_professores_colocados) wins.push('escolas e professores que sobreviveram à guerra');
    if (f.negociacao1972) wins.push('a mesa de negociações aberta em 1972');
    if (f.autonomiaReal1971) wins.push('a autonomia que a Lei 3/71 prometeu a sério');
    if (f.quadriculaGuine) wins.push('as populações da Guiné ganhas antes das armas');
    if (f.sancoesRodesia) wins.push('o lastro de Londres contra o isolamento');
    if (wins.length > 0) {
      paragraphs = [def.paragraphs[0].replace('1974. ', `1974. ${listPt(wins)}. `), ...def.paragraphs.slice(1)];
    }
  }
  const extra = legacyExtraSeeds(state, legacyId);
  return { ...def, paragraphs, seeds: [...def.seeds, ...extra] };
}

function listPt(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

export type SuccessorId = 'caetano' | 'moreira' | 'nogueira' | 'deslandes';

export interface SuccessorDef {
  id: SuccessorId;
  name: string;
  title: string;
  portrait: string;
  kicker: string;
  paragraphs: string[];
  seeds: string[];
}

export const SUCCESSORS: Record<SuccessorId, SuccessorDef> = {
  caetano: {
    id: 'caetano',
    name: 'Marcelo Caetano',
    title: 'Presidente do Conselho · 27 de setembro de 1968',
    portrait: 'caetano',
    kicker: 'Sucessão documentada · a continuidade',
    paragraphs: [
      'A 26 de setembro de 1968, Américo Tomás exonera Salazar por razões de saúde e nomeia Marcelo Caetano, professor de Direito, antigo reitor e membro do Conselho de Estado. A 27, Caetano toma posse com a promessa de «continuidade que é movimento» e de um Governo de «homens comuns».',
      'Caetano herda o Estado Novo inteiro — três frentes de guerra, a PIDE, a censura e o compromisso de defender as províncias ultramarinas. Promete uma «evolução na continuidade» e uma Primavera que os ultras e o Presidente Tomás tratarão de limitar. Salazar fica em São Bento, informado por um jornal falso de que ainda governa, até morrer a 27 de Julho de 1970.',
    ],
    seeds: [
      'Primavera Marcelista: eleições de 1969, Ala Liberal, revisão constitucional de 1971 com «autonomia progressiva» — e o fecho gradual da abertura.',
      'A guerra continua em três frentes: Spínola na Guiné, Nó Górdio em Moçambique (1970), Mar Verde (1970), o desgaste até 1974.',
      'Quando Salazar morre em 1970, Caetano fica sem o mito — e com os generais à porta.',
    ],
  },
  moreira: {
    id: 'moreira',
    name: 'Adriano Moreira',
    title: 'História alternativa · Presidente do Conselho · 27 de setembro de 1968',
    portrait: 'moreira',
    kicker: 'História alternativa · a reforma com continuidade',
    paragraphs: [
      'História alternativa: depois de consultar o Conselho de Estado e os chefes militares, Américo Tomás escolhe Adriano Moreira — o ministro do Ultramar que sobreviveu às batalhas de 1961–62 e que o País identifica com as reformas sociais e com a promessa de autonomia progressiva. A 27 de setembro de 1968, Moreira toma posse com um mandato para reformar sem romper.',
      'O novo Presidente do Conselho herda o Estado Novo e as três frentes de guerra, mas também o crédito das reformas que fez e a memória de não ter cedido às pressões dos colonos e dos generais. A PIDE e Tomás vigiam-no; Salazar fica em São Bento, informado por um jornal falso de que ainda governa, até morrer a 27 de Julho de 1970.',
    ],
    seeds: [
      'Autonomia progressiva a sério: estatutos, conselhos eleitos e negociação possível com a Guiné e Cabo Verde (a semente de Senghor).',
      'A ala dura e os colonos resistem: cada avanço reformista enfrenta o Exército, a PIDE e os interesses de Angola e Moçambique.',
      'Em 1974, a questão já não será se haverá independência, mas se Portugal a negociará ou a perderá nas ruas.',
    ],
  },
  nogueira: {
    id: 'nogueira',
    name: 'Alberto Franco Nogueira',
    title: 'História alternativa · Presidente do Conselho · 27 de setembro de 1968',
    portrait: 'nogueira',
    kicker: 'História alternativa · o punho fechado',
    paragraphs: [
      'História alternativa: os generais e a ala dura impõem a Américo Tomás o nome de Alberto Franco Nogueira, ministro dos Negócios Estrangeiros desde 1961, voz de «orgulhosamente sós» e adversário implacável de qualquer entendimento com a ONU ou com os movimentos. A 27 de setembro de 1968, Nogueira toma posse com um programa de resistência total.',
      'O novo Presidente do Conselho governa com o Exército, a PIDE e a União Nacional, sem uma única abertura política. A guerra continua em três frentes e o País aprofunda o isolamento, encostado à África do Sul e à Rodésia. Salazar fica em São Bento, informado por um jornal falso de que ainda governa, até morrer a 27 de Julho de 1970.',
    ],
    seeds: [
      'Guerra sem fim nem negociação: mais isolamento, mais emigração, mais pressão internacional.',
      'A tentação militar: os generais sentem-se autorizados a tratar o País como quartel.',
      'Quando a guerra se tornar insustentável, a mudança não virá de cima — virá de uma revolução.',
    ],
  },
  deslandes: {
    id: 'deslandes',
    name: 'General Venâncio Deslandes',
    title: 'História alternativa · Presidente do Conselho de uma junta de salvação nacional · 27 de setembro de 1968',
    portrait: 'deslandes',
    kicker: 'História alternativa · a tutela militar',
    paragraphs: [
      'História alternativa: sem confiança num Governo que perdeu a rua e os quartéis, os chefes militares fecham o caminho a Caetano. Américo Tomás, sem alternativa que se imponha, chama o general Venâncio Deslandes — chefe do Estado-Maior-General das Forças Armadas — para liderar uma «junta de salvação nacional» com o PIDE e os ultras. A 27 de setembro de 1968, Deslandes toma posse.',
      'O novo Governo promete ordem, austeridade e vitória militar. Governa por despacho militar, com o País em três frentes e uma oficialidade dividida entre obedecer e conspirar. Salazar fica em São Bento, informado por um jornal falso de que ainda governa, até morrer a 27 de Julho de 1970.',
    ],
    seeds: [
      'Uma junta militar governa Portugal: mais censura, mais guerra, mais tutela dos quartéis.',
      'Os capitães e os tenentes que servem nas três frentes tornam-se o único contrapoder organizado.',
      'Em 1974, a queda do regime será militar, rápida e confusa — ou não haverá 1974 como o conhecemos.',
    ],
  },
};

export function computeSuccessor(state: GameState, endingId?: InterimId): SuccessorId {
  // The rewritten t23 scene records Tomás's nomination directly. A recorded
  // nomination is the decision shown by the scene, including alternate paths.
  const recorded = state.flags.sucessor1968;
  if (
    recorded === 'caetano' ||
    recorded === 'moreira' ||
    recorded === 'nogueira' ||
    recorded === 'deslandes'
  ) {
    return recorded;
  }
  const interim = endingId ?? interimOutcome(state);
  if (interim === 'golpe') return 'deslandes';
  // Older saves used `aconselhou*` for Salazar's old advice. New scenes write
  // them only as legacy mirrors; `sucessor1968` is the authoritative decision.
  // A silence flag means Tomás deferred to the consultation, not Salazar's advice.
  if (state.flags.aconselhouSilencio !== true) {
    if (state.flags.aconselhouCaetano === true) return 'caetano';
    if (state.flags.aconselhouNogueira === true) return 'nogueira';
  }
  // With no explicit nomination, Tomás's decision follows the political and
  // military balance of the record.
  if (interim === 'punho') return 'nogueira';
  if (interim === 'abertura') {
    const reformRecord =
      state.flags.moreiraMantido === true ||
      state.flags.moreiraApoiado === true ||
      state.flags.consultaNacional1963 === true ||
      state.flags.autonomia1963 === true ||
      state.flags.abertura1965 === true ||
      state.flags.consulta1968 === true ||
      state.flags.abertura1968 === true;
    const moreiraStrong = (state.flags.moreiraMantido === true || state.flags.moreiraApoiado === true) && reformRecord;
    return moreiraStrong ? 'moreira' : 'caetano';
  }
  return 'caetano';
}
