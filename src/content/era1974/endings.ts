import type { GameState } from '../../sim/types';
import type { EndingDef } from '../era1961/endings';

export type PrecEndingId =
  | 'democracia1976'
  | 'republica-popular'
  | 'ordem-conservadora'
  | 'guerra-civil'
  | 'presidencialismo-spinolista';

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
      '1976. A 2 de Abril, a Assembleia Constituinte aprova a Constituição da República Portuguesa; a 25 de Abril, dois anos depois do 25 de Abril de 1974, entra em vigor e o País vota nas primeiras eleições legislativas livres em cinquenta anos. O PS vence; em Junho, Ramalho Eanes é eleito Presidente. O ciclo aberto em 1961 fecha-se numa democracia pluralista, com as conquistas de Abril — nacionalizações, reforma agrária, direitos dos trabalhadores — inscritas na lei.',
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

/**
 * Final PREC ending, computed from the flags and currents of Livro VI.
 * The five families match the history dossier: pluralist democracy (1976), people's republic,
 * restored conservative order, civil war and a strongman/monarchical presidency.
 */
export function computePrecEndingId(state: GameState): PrecEndingId {
  const f = state.flags;
  const s = state.sentiments;
  const comunistas = s.comunistas ?? 44;
  const conservadores = s.conservadores ?? 38;
  const catolicos = s.catolicos ?? 55;
  const retornados = s.retornados ?? 42;

  const noke = f.precNoveVitoria === true;
  const unidade = f.precUnidadeNacional === true;
  const compromisso = f.precConstituicaoCompromisso === true;

  // 1. Civil war: armed polarisation that no institution contains.
  const spiral =
    f.precLeiMarcial === true ||
    (f.precMobilizacaoEsquerda === true &&
      (f.precOrdemRestaurada === true || f.precApoioNorte === true) &&
      unidade !== true) ||
    (f.precRadicaisVitoria === true && f.precOrdemRestaurada === true && unidade !== true) ||
    (comunistas >= 64 && conservadores >= 58 && !noke && !unidade && !compromisso);
  if (spiral) return 'guerra-civil';

  // 2. Restored conservative order.
  if (
    f.precConstituicaoConservadora === true ||
    (f.precOrdemRestaurada === true && !noke) ||
    (f.precProtecaoIgreja === true && catolicos >= 58 && !noke)
  ) {
    return 'ordem-conservadora';
  }

  // 3. Strongman / monarchical presidency («solução de cima»): an explicit choice of a strong
  // President at the end of the period is honoured even after a moderate 25 November victory.
  if (
    f.precCoroaAceita === true ||
    f.precPresidenteForte === true ||
    f.precTutelaMilitar === true ||
    (f.precSpinolaForte === true && f.precSpinolaCaiu !== true && !noke)
  ) {
    return 'presidencialismo-spinolista';
  }

  // 4. People's republic: explicit revolutionary constitution/people's power always counts;
  // postponed elections count unless free elections or a compromise constitution later overrode them.
  if (
    f.precPoderPopular === true ||
    (f.precRadicaisVitoria === true && !noke) ||
    f.precConstituicaoRevolucionaria === true ||
    (f.precEleicoesAdiadas === true && !noke && f.precEleicoes1976 !== true && f.precConstituicaoCompromisso !== true) ||
    (f.precAutogestao === true && comunistas >= 50 && !noke)
  ) {
    return 'republica-popular';
  }

  // 5. Historical path: pluralist democracy under the 1976 Constitution.
  void retornados;
  return 'democracia1976';
}

export function getPrecEnding(id: PrecEndingId, state: GameState): EndingDef {
  const def = PREC_ENDINGS[id];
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
  return { ...def, paragraphs: [...def.paragraphs], seeds: [...def.seeds, ...extra] };
}
