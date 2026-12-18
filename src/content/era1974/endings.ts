import type { GameState } from '../../sim/types';
import type { EndingDef } from '../era1961/endings';

export type PrecEndingId =
  | 'democracia1976'
  | 'republica-popular'
  | 'ordem-conservadora'
  | 'guerra-civil'
  | 'presidencialismo-spinolista';

export const PREC_POSTPONED_ELECTION_PARAGRAPH =
  '1976. A opção de adiar as eleições de 1975 ficou registrada: não houve uma Constituinte eleita nesse sufrágio nem um resultado do PS a reconhecimento. O ciclo constitucional ficou aberto e o calendário do governo terá de ser revisto.';
export const PREC_POSTPONED_ELECTION_SECOND =
  'Não se pode dar por formado um Governo constitucional de 1976 com base nesse ciclo. A democracia dependerá de uma representatividade válida e da aplicação das instituições, não de um resultado que não existe.';
export const PREC_POSTPONED_PRESIDENCY_SEED =
  'O sufrágio de 1975 foi adiado; o calendário eleitoral e a formação de um executivo constitucional ficam por definir.';
export const PREC_OVERSEAS_ALTERNATIVE_SEEDS = {
  retained:
    'A opção de reter as províncias ultramarinas mantém a guerra e impede dar por concluída a descolonização; os retornados vêm de trajectórias diferentes.',
  referendum:
    'A consulta às populações foi escolhida, mas não produziu um calendário comum aceite; a descolonização continua contestada e inconclusa.',
} as const;

export const PREC_ENDING_IDS: PrecEndingId[] = [
  'democracia1976',
  'republica-popular',
  'ordem-conservadora',
  'guerra-civil',
  'presidencialismo-spinolista',
];

export const PREC_ENDINGS: Record<PrecEndingId, EndingDef> = {
  democracia1976: {
    id: 'democracia1976',
    kicker: 'Fim · Livro VI · 1976',
    title: 'A República dos Cravos',
    paragraphs: [
      '1976. A 2 de Abril, a Assembleia Constituinte aprova a Constituição da República Portuguesa; a 25 de Abril, dois anos depois do 25 de Abril de 1974, entra em vigor e o País vota nas primeiras eleições legislativas livres em cinquenta anos. O PS vence; em Junho, Ramalho Eanes é eleito Presidente. O executivo continua provisional até 23 de Julho de 1976, quando Mário Soares forma o I Governo Constitucional. O ciclo aberto em 1961 fecha-se numa democracia pluralista, com as conquistas de Abril — nacionalizações, reforma agrária, direitos dos trabalhadores — inscritas na lei.',
      'Não foi uma transição limpa: houve violência no Verão Quente, casas e sedes destruídas, mortos, um 25 de Novembro à beira da guerra civil, centenas de milhares de retornados a chegar das províncias independentes. A democracia portuguesa nasce com essas feridas — e com a teimosia dos que, em 1975, escolheram a legalidade em vez da vitória de uma facção.',
    ],
    seeds: [
      'A Constituição de 1976 consagra um compromisso entre democracia pluralista e conquistas de Abril; a sua revisão marcará as décadas seguintes.',
      'A descolonização completa-se: Angola independente a 11 de Novembro de 1975, Timor-Leste proclamado a 28 de Novembro e invadido pela Indonésia a 7 de Dezembro.',
      'Os retornados, as feridas da guerra e os anos de ajustamento económico serão o teste da jovem democracia.',
    ],
  },
  'republica-popular': {
    id: 'republica-popular',
    kicker: 'Fim · Livro VI · 1976',
    title: 'A República Popular',
    paragraphs: [
      '1976. A revolução não pára em Abril: as comissões de trabalhadores, o COPCON e a esquerda revolucionária tomam a dianteira. As eleições são subordinadas ao poder popular ou adiadas; a banca, a indústria e a terra passam para o Estado e para as comissões; a Constituição nasce como programa de transição para o socialismo, não como compromisso entre partidos.',
      'O País entra numa experiência de ruptura que nenhuma potência ocidental reconhece de bom grado. Há pão, alfabetização e orgulho nas fábricas ocupadas; há também prisões, assembleias dominadas por activistas e um êxodo de quadros e proprietários. A República Popular de Portugal é jovem, isolada e cercada por dentro — e ainda não sabe se sobreviverá a si própria.',
    ],
    seeds: [
      'Uma república popular de inspiração socialista: partido único ou frente de esquerda, economia planificada, aliança com o bloco soviético e Cuba.',
      'O embargo ocidental e a fuga de capitais e quadros testam a economia; a NATO e a Espanha pós-Franco observam com hostilidade.',
      'A liberdade de imprensa e de oposição é formal ou inexistente: a revolução devora os seus próprios moderados.',
    ],
  },
  'ordem-conservadora': {
    id: 'ordem-conservadora',
    kicker: 'Fim · Livro VI · 1976',
    title: 'A Ordem Restaurada',
    paragraphs: [
      '1976. A mobilização do Norte católico, dos retornados e das redes conservadoras venceu a rua e os quartéis. Depois de um período de governos fortes e de eleições sucessivamente adiadas ou limitadas, a ordem é restaurada em nome da Nação e da paz social: as nacionalizações são revistas, a reforma agrária travada, os partidos de esquerda vigiados e a imprensa disciplinada.',
      'A democracia não chega em 1976 — ou chega pela metade, com um Parlamento fraco e um Governo que governa por decreto. O País reencontra a ordem e alguma prosperidade, à custa de uma liberdade que fica prometida para depois. Quem viveu o Verão Quente sabe que a fronteira entre ordem e autoritarismo é uma linha muito fina.',
    ],
    seeds: [
      'Uma democracia de baixa intensidade ou um novo autoritarismo de feição nacionalista e católica, com eleições adiadas.',
      'A economia estabiliza-se com ajuda externa; os retornados são integrados à força de trabalho e de propaganda.',
      'A esquerda passa à clandestinidade; a memória de Abril divide o País durante gerações.',
    ],
  },
  'guerra-civil': {
    id: 'guerra-civil',
    kicker: 'Fim · Livro VI · 1976',
    title: 'O País Dividido',
    paragraphs: [
      '1976. O Verão Quente não acaba com o Outono: os atentados de um lado e as ocupações e milícias do outro alimentam-se, o Estado perde o monopólio da força e o País divide-se em zonas de influência. O 25 de Novembro não fecha a crise — abre-a: unidades militares e grupos armados digladiam-se nos arredores de Lisboa e nas capitais de distrito do Norte.',
      'Não é ainda uma guerra civil declarada, mas já ninguém acredita que baste um decreto para a evitar. As chancelarias estrangeiras retiram famílias; as Nações Unidas pedem mediação; os retornados e os camponeses fogem das zonas de confronto. O Portugal que sai de Abril é um País partido ao meio — e nenhum dos lados tem força para o reunificar sozinho.',
    ],
    seeds: [
      'Violência política armada prolongada, com zonas controladas por facções e intervenção estrangeira possível.',
      'A economia desorganiza-se; o êxodo de população e a fome voltam a estar na ordem do dia.',
      'A democracia de 1976 é adiada por tempo indeterminado — ou nunca chega nos termos em que foi sonhada.',
    ],
  },
  'presidencialismo-spinolista': {
    id: 'presidencialismo-spinolista',
    kicker: 'Fim · Livro VI · 1976',
    title: 'O Presidente-Soldado',
    paragraphs: [
      '1976. Em vez de um Parlamento forte, o País escolhe uma autoridade acima dos partidos: um Presidente-soldado com poderes excepcionais, ou uma restauração monárquica que devolve à Coroa o papel de árbitro nacional. A Constituição é outorgada ou aprovada sob tutela; os partidos existem, mas governam sob vigilância; as nacionalizações são corrigidas e a ordem é garantida por um executivo militarizado.',
      'É a «solução de cima» que os monárquicos e os conservadores sonharam nos momentos de impasse: evita a guerra civil e o salto revolucionário, mas paga o preço com uma democracia de fachada. Portugal reencontra um chefe — e perde, por muitos anos, a possibilidade de se governar a si próprio sem tutor.',
    ],
    seeds: [
      'Uma presidência forte de feição militar ou uma restauração monárquica: eleições existem, mas o poder fica acima delas.',
      'A descolonização conclui-se por acordo; os retornados são integrados sob um discurso de unidade nacional.',
      'A oposição democrática espera a sua hora; a memória do 25 de Abril torna-se a bandeira de quem luta por eleições verdadeiras.',
    ],
  },
};

export type PrecPath = PrecEndingId | 'open';

/** Positive democratic settlement condition (constitution/elections/25 Nov/legacy legitimacy). */
export function isPositiveDemocracySettlement(flags: GameState['flags']): boolean {
  const noke = flags.precNoveVitoria === true;
  const negociado = flags.precNoveNegociado === true;
  const compromisso = flags.precConstituicaoCompromisso === true;
  const constRev = flags.precConstituicaoRevolucionaria === true;
  const constCons = flags.precConstituicaoConservadora === true;
  const eleicoes1976 = flags.precEleicoes1976 === true;
  const legitimidade = typeof flags.precLegitimidade === 'number' ? (flags.precLegitimidade as number) : 100;
  return (
    (noke || negociado) &&
    eleicoes1976 &&
    (compromisso || (!constRev && !constCons)) &&
    flags.precTutelaMilitar !== true &&
    flags.precPresidenteForte !== true &&
    flags.precCoroaAceita !== true &&
    flags.precGuerraPerdida !== true &&
    flags.precCriseFinanceira !== true &&
    legitimidade >= 55
  );
}

function ruleFamily(state: GameState): PrecEndingId | null {
  const f = state.flags;
  const s = state.sentiments;
  const comunistas = s.comunistas ?? 44;
  const conservadores = s.conservadores ?? 38;
  const catolicos = s.catolicos ?? 55;

  const noke = f.precNoveVitoria === true;
  const negociado = f.precNoveNegociado === true;
  const unidade = f.precUnidadeNacional === true;
  const compromisso = f.precConstituicaoCompromisso === true;
  const constRev = f.precConstituicaoRevolucionaria === true;
  const constCons = f.precConstituicaoConservadora === true;
  const eleicoes1976 = f.precEleicoes1976 === true;
  const tutela = f.precTutelaMilitar === true;
  const presidenteForte = f.precPresidenteForte === true;
  const t34Settlement =
    compromisso || constRev || constCons || eleicoes1976 || tutela || presidenteForte;

  // 1. Armed self-managed militias remain an armed-polarisation path even after a late vote.
  if (f.precAutogestao === true && !unidade) return 'guerra-civil';

  // 2. A positive, legitimate democratic settlement (constitution of compromise, free 1976
  // elections, a won/negotiated 25 November, solvent Treasury and held fronts) supersedes
  // earlier political pressure and lone martial law.
  if (isPositiveDemocracySettlement(f)) return 'democracia1976';

  // 3. Civil war: armed polarisation that no institution contains; a locked guerra-civil path
  // without a positive democratic settlement stays locked even after its settlement flags are stripped.
  if (f.precCaminho === 'guerra-civil' && unidade !== true) return 'guerra-civil';
  const spiral =
    (f.precLeiMarcial === true && !t34Settlement) ||
    (f.precMobilizacaoEsquerda === true &&
      (f.precOrdemRestaurada === true || f.precApoioNorte === true) &&
      unidade !== true) ||
    (f.precRadicaisVitoria === true && f.precOrdemRestaurada === true && unidade !== true) ||
    (comunistas >= 64 && conservadores >= 58 && !noke && !unidade && !compromisso);
  if (spiral) return 'guerra-civil';

  // 4. Restored conservative order.
  if (
    constCons ||
    (f.precOrdemRestaurada === true && !noke) ||
    (f.precProtecaoIgreja === true && catolicos >= 58 && !noke)
  ) {
    return 'ordem-conservadora';
  }

  // 5. Strongman / monarchical presidency («solução de cima»): an explicit choice of a strong
  // President at the end of the period is honoured even after a moderate 25 November victory.
  if (
    f.precCoroaAceita === true ||
    presidenteForte ||
    tutela ||
    (f.precSpinolaForte === true && f.precSpinolaCaiu !== true && !noke)
  ) {
    return 'presidencialismo-spinolista';
  }

  // 6. People's republic: explicit revolutionary constitution/people's power always counts;
  // postponed elections count unless free elections or a compromise constitution later overrode them.
  if (
    f.precPoderPopular === true ||
    (f.precRadicaisVitoria === true && !noke) ||
    constRev ||
    (f.precEleicoesAdiadas === true && !noke && !eleicoes1976 && !compromisso)
  ) {
    return 'republica-popular';
  }
  void negociado;
  return null;
}

/** Path as it stands before the final-period (turn 34) decisions: a locked family or 'open'. */
export function precPathAt34(state: GameState): PrecPath {
  return ruleFamily(state) ?? 'open';
}

/**
 * Final PREC ending, computed from the flags and currents of Livro VI.
 * A positive democratic settlement wins; a locked earlier path keeps its family; otherwise
 * the strongest structural current decides, never an automatic democracy.
 */
export function computePrecEndingId(state: GameState): PrecEndingId {
  const ruled = ruleFamily(state);
  if (ruled) return ruled;
  const s = state.sentiments;
  const conservadores = s.conservadores ?? 38;
  const catolicos = s.catolicos ?? 55;
  const comunistas = s.comunistas ?? 44;
  if (conservadores >= 50 || (catolicos >= 65 && conservadores >= 45)) return 'ordem-conservadora';
  if (comunistas >= 50) return 'republica-popular';
  return 'presidencialismo-spinolista';
}

/**
 * Keep the final-period report, flags and ending coherent when earlier periods locked a path:
 * unless a positive democratic settlement survives, final-period flags are aligned to the path.
 */
export function normalizePrecFinalFlags(flags: GameState['flags']): void {
  const path = typeof flags.precCaminho === 'string' ? (flags.precCaminho as PrecPath) : null;
  const baseGov = typeof flags.precBaseGov === 'string' ? (flags.precBaseGov as string) : '';
  delete flags.precBaseGov;
  if (!path || path === 'open') return;
  if (path !== 'guerra-civil' && path !== 'presidencialismo-spinolista' && isPositiveDemocracySettlement(flags)) return;
  if (path === 'guerra-civil') {
    if (flags.precAutogestao !== true && isPositiveDemocracySettlement(flags)) {
      delete flags.precLeiMarcial;
      delete flags.precEstadoSitio;
      delete flags.precEstadoEmergencia;
      return;
    }
  }
  delete flags.precConstituicaoCompromisso;
  delete flags.precConstituicaoRevolucionaria;
  delete flags.precConstituicaoConservadora;
  delete flags.precEleicoes1976;
  delete flags.precTutelaMilitar;
  delete flags.precPresidenteForte;
  if (baseGov.includes('p')) flags.precPresidenteForte = true;
  if (baseGov.includes('t')) flags.precTutelaMilitar = true;
  if (path === 'ordem-conservadora') {
    flags.precConstituicaoConservadora = true;
    flags.precPresidenteForte = true;
  } else if (path === 'presidencialismo-spinolista') {
    flags.precConstituicaoCompromisso = true;
    flags.precPresidenteForte = true;
  } else if (path === 'republica-popular') {
    flags.precConstituicaoRevolucionaria = true;
  }
}

export interface PrecFinalNarrativeOverrides {
  constitution?: string;
  presidency?: string;
  seed?: string;
}

/** Describe mixed final decisions without changing the selected ending family. */
export function precFinalNarrativeOverrides(
  state: GameState,
  ending: PrecEndingId,
): PrecFinalNarrativeOverrides {
  const flags = state.flags;
  const path = flags.precCaminho;
  if (path && path !== 'open') return {};
  if (computePrecEndingId(state) !== ending || ruleFamily(state) === null) return {};
  const constitution =
    flags.precConstituicaoCompromisso === true
      ? 'compromisso'
      : flags.precConstituicaoRevolucionaria === true
        ? 'revolucionaria'
        : flags.precConstituicaoConservadora === true
          ? 'conservadora'
          : null;
  const presidency =
    flags.precEleicoes1976 === true
      ? 'eleicoes'
      : flags.precTutelaMilitar === true
        ? 'tutela'
        : flags.precPresidenteForte === true
          ? 'presidente'
          : null;
  if (!constitution || !presidency) return {};

  const overrides: PrecFinalNarrativeOverrides = {};
  if (flags.precEleicoesAdiadas === true) {
    return {
      constitution: PREC_POSTPONED_ELECTION_PARAGRAPH,
      presidency: PREC_POSTPONED_ELECTION_SECOND,
      seed: PREC_POSTPONED_PRESIDENCY_SEED,
    };
  }
  if (ending === 'presidencialismo-spinolista') {
    if (constitution === 'compromisso') {
      overrides.constitution = 'A Constituição de compromisso foi aprovada, mas o regime final mantém o poder acima dos partidos.';
    } else if (constitution === 'revolucionaria') {
      overrides.constitution = 'A Constituição de transição para o socialismo foi aprovada, mas o executivo militarizado limita o poder popular.';
    } else {
      overrides.constitution = 'A revisão conservadora foi aprovada, mas o regime final mantém o poder acima dos partidos.';
    }
  }
  if (ending === 'republica-popular' && constitution !== 'revolucionaria') {
    overrides.constitution = constitution === 'compromisso'
      ? 'A Constituição de compromisso foi aprovada, mas o poder popular limita o seu cumprimento.'
      : 'A revisão conservadora foi aprovada, mas o poder popular limita o seu cumprimento.';
  }
  if (ending === 'ordem-conservadora' && constitution !== 'conservadora') {
    overrides.constitution = constitution === 'compromisso'
      ? 'A Constituição de compromisso foi aprovada, mas um Governo conservador limita o seu cumprimento.'
      : 'A Constituição revolucionária foi aprovada, mas um Governo conservador limita o poder popular.';
  }
  if (ending === 'guerra-civil') {
    overrides.constitution = 'A decisão constitucional foi tomada, mas o País divide-se em zonas de influência e o texto não consegue unir as facções.';
  }
  if (presidency === 'eleicoes' && ending !== 'democracia1976') {
    if (ending === 'republica-popular') {
      overrides.presidency = 'As eleições realizaram-se, mas o poder popular mantém a dianteira e o sufrágio não produz uma alternância democrática plena.';
    } else if (ending === 'ordem-conservadora') {
      overrides.presidency = 'As eleições realizaram-se, mas as forças conservadoras e um Governo forte limitam o alcance do voto.';
      overrides.seed = 'As eleições realizaram-se, mas a ordem conservadora e um Governo forte limitam a democracia.';
    } else if (ending === 'guerra-civil') {
      overrides.presidency = 'As eleições realizaram-se, mas o País divide-se e o Governo não consegue impor a sua autoridade em todo o território.';
    } else {
      overrides.presidency = 'As eleições realizaram-se, mas o poder fica acima do Parlamento, com um Presidente forte ou uma tutela militar.';
    }
  }
  return overrides;
}

export function getPrecEnding(id: PrecEndingId, state: GameState): EndingDef {
  const def = PREC_ENDINGS[id];
  const flags = state.flags;
  const overrides = precFinalNarrativeOverrides(state, id);
  const postponed = flags.precEleicoesAdiadas === true;
  const paragraphs = [...def.paragraphs];
  const seeds = [...def.seeds];
  if (!postponed && overrides.constitution) paragraphs[0] = overrides.constitution;
  if (!postponed && overrides.presidency) paragraphs[1] = overrides.presidency;
  if (!postponed && overrides.seed) seeds[0] = overrides.seed;

  const overseas = flags.precReterUltramar === true
    ? 'retained'
    : flags.precReferendoUltramar === true
      ? 'referendum'
      : null;
  if (postponed && id === 'democracia1976') {
    paragraphs[0] = PREC_POSTPONED_ELECTION_PARAGRAPH;
    paragraphs[1] = PREC_POSTPONED_ELECTION_SECOND;
  }
  if (postponed && id === 'presidencialismo-spinolista') {
    seeds[0] = PREC_POSTPONED_PRESIDENCY_SEED;
  }
  if (overseas) {
    const overseasSeed = PREC_OVERSEAS_ALTERNATIVE_SEEDS[overseas];
    if (id === 'democracia1976' || id === 'presidencialismo-spinolista') seeds[1] = overseasSeed;
    else seeds.push(overseasSeed);
  }

  const extra: string[] = [];
  const democratic = id === 'democracia1976';
  const popular = id === 'republica-popular';
  const monarchistOrStrongman = id === 'presidencialismo-spinolista';
  if (democratic) {
    if (state.flags.precChegada === 'acordo') extra.push('A paz negociada em 1974 deu a Portugal uma vantagem rara: a descolonização começou antes de a revolução se dividir sobre ela.');
    if (state.flags.precChegada === 'democracia') extra.push('As reformas de 1961–74 tinham preparado eleitores e instituições: a democracia de 1976 não nasceu do nada.');
    if (state.flags.precChegada === 'abril') extra.push('O 25 de Abril de 1974 abriu a porta; o que veio depois foi decidido por quem teve coragem de não a fechar.');
  }
  if ((democratic || popular) && state.flags.precPcpNoGoverno === true) extra.push('O PCP entrou no primeiro Governo provisório e ajudou a dar à revolução uma base operária sem a entregar a uma só facção.');
  if (democratic) {
    if (state.flags.precIntegracaoRetornados === true) extra.push('Centenas de milhares de retornados foram recebidos com um plano nacional: a maior operação de acolhimento da história portuguesa.');
    if (state.flags.precCamposRetornados === true) extra.push('Os centros de triagem e os campos temporários marcaram uma geração de retornados.');
  }
  if (monarchistOrStrongman && state.flags.precCoroaAceita === true) extra.push('A Coroa voltou a sentar-se no Palácio — não por herança, mas por acordo entre elites assustadas.');
  return { ...def, paragraphs, seeds: [...seeds, ...extra] };
}
