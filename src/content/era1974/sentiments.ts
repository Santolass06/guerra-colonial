import type { EraSentimentConfig } from '../../sim/sentiments';

/**
 * PREC (1974–1976) era configuration. The engine is era-agnostic: when Livro VI opens
 * after 25 April 1974, the campaign swaps the era config and the same sentiment/alternative-event
 * machinery runs on these currents. All speakers and events are fictionalised through
 * collective actors; authorship of political violence remains attributed, never asserted.
 */
export const ERA1974_SENTIMENTS: EraSentimentConfig = {
  eraId: '1974-prec',
  title: 'Sentimentos históricos · 1974–1976',
  titleEn: 'Historical sentiments · 1974–1976',
  sentiments: [
    {
      id: 'monarquicos',
      name: 'Monárquicos e direita tradicional',
      nameEn: 'Monarchists and traditional right',
      blurb: 'Restauracionistas, notáveis e velhas elites que procuram uma autoridade acima dos partidos.',
      blurbEn: 'Restorationists, notables and old elites looking for an authority above the parties.',
      start: 18,
    },
    {
      id: 'catolicos',
      name: 'Católicos',
      nameEn: 'Catholics',
      blurb: 'Hierarquia, paróquias do Norte e famílias que temem a revolução cultural e anticlerical.',
      blurbEn: 'Hierarchy, northern parishes and families fearing cultural and anticlerical revolution.',
      start: 55,
    },
    {
      id: 'republicanos',
      name: 'Republicanos e moderados',
      nameEn: 'Republicans and moderates',
      blurb: 'PS, PPD, oficiais do Grupo dos Nove e cidadãos que querem eleições e ordem democrática.',
      blurbEn: 'PS, PPD, Grupo dos Nove officers and citizens who want elections and democratic order.',
      start: 46,
    },
    {
      id: 'comunistas',
      name: 'Comunistas e esquerda revolucionária',
      nameEn: 'Communists and revolutionary left',
      blurb: 'PCP, comissões de trabalhadores, COPCON, extrema-esquerda e movimentos sociais em ruptura.',
      blurbEn: 'PCP, workers’ commissions, COPCON, far left and social movements in rupture.',
      start: 44,
    },
    {
      id: 'conservadores',
      name: 'Conservadores e spinolistas',
      nameEn: 'Conservatives and Spinolists',
      blurb: 'Spínola, redes anticomunistas no país e no estrangeiro, empresários e exilados da direita.',
      blurbEn: 'Spínola, anti-communist networks at home and abroad, businessmen and right-wing exiles.',
      start: 38,
    },
    {
      id: 'retornados',
      name: 'Retornados e colonos',
      nameEn: 'Retornados and settlers',
      blurb: 'Quem chega das províncias independentes em 1975–76, entre a perda, a raiva e a vontade de recomeçar.',
      blurbEn: 'Those arriving from the newly independent provinces in 1975–76, between loss, anger and the will to rebuild.',
      start: 42,
    },
  ],
};

export interface PrecAltEventBlueprint {
  id: string;
  title: string;
  titleEn: string;
  currents: string[];
  ending: string;
  summary: string;
  summaryEn: string;
}

/**
 * Design blueprints for the PREC chapter's alternative events. Each event is gated by its
 * currents and by carried flags from Books I–V; the matching ending family is the one the
 * history desk dossier proposes for the Livro VI branch.
 */
export const PREC_ALT_EVENTS: PrecAltEventBlueprint[] = [
  {
    id: 'prec_restauracao',
    title: 'A Coroa como saída',
    titleEn: 'The Crown as a way out',
    currents: ['monarquicos', 'conservadores'],
    ending: 'presidencialismo-spinolista',
    summary:
      'Num impasse entre revolução e contragolpe, monárquicos e conservadores propõem uma solução de autoridade «acima dos partidos» — restauração ou presidência forte de Spínola. Só abre se a direita conservadora e a causa monárquica crescerem juntas.',
    summaryEn:
      'In a deadlock between revolution and counter-coup, monarchists and conservatives propose an authority “above the parties” — restoration or a strong Spínola presidency. Opens only if the conservative right and the monarchist cause rise together.',
  },
  {
    id: 'prec_ordem_conservadora',
    title: 'A Ordem Restaurada',
    titleEn: 'The Restored Order',
    currents: ['conservadores', 'catolicos', 'retornados'],
    ending: 'ordem-conservadora',
    summary:
      'A mobilização católica do Norte, os retornados e as redes conservadoras vencem a rua e os quartéis: a democracia é adiada e a ordem restaurada por um governo forte. Só abre com católicos, conservadores e retornados mobilizados.',
    summaryEn:
      'Catholic mobilisation in the North, the retornados and conservative networks win the street and the barracks: democracy is postponed and order restored by a strong government. Opens with Catholics, conservatives and retornados mobilised.',
  },
  {
    id: 'prec_republica_popular',
    title: 'A República Popular',
    titleEn: 'The People’s Republic',
    currents: ['comunistas'],
    ending: 'republica-popular',
    summary:
      'Comissões de trabalhadores, COPCON e a esquerda revolucionária levam a revolução até ao fim, subordinando ou cancelando as eleições. Só abre com os comunistas e a esquerda revolucionária em ruptura.',
    summaryEn:
      'Workers’ commissions, COPCON and the revolutionary left carry the revolution to the end, subordinating or cancelling elections. Opens only with communists and revolutionary left on the brink.',
  },
  {
    id: 'prec_guerra_civil',
    title: 'O País Dividido',
    titleEn: 'The Divided Country',
    currents: ['comunistas', 'conservadores', 'retornados'],
    ending: 'guerra-civil',
    summary:
      'A violência política dos dois extremos alimenta-se e o país perde o monopólio da força: o Verão Quente prolonga-se num conflito aberto. Só abre com polos opostos em ruptura simultânea.',
    summaryEn:
      'Political violence from both extremes feeds on itself and the state loses its monopoly of force: the Hot Summer turns into open conflict. Opens only when opposite poles reach rupture at once.',
  },
  {
    id: 'prec_democracia_1976',
    title: 'A República dos Cravos',
    titleEn: 'The Republic of Carnations',
    currents: ['republicanos', 'catolicos'],
    ending: 'democracia1976',
    summary:
      'Depois do 25 de Novembro, os moderados garantem a Constituição de 1976 e eleições livres; a corrente republicana e católica moderada sustenta o compromisso. É o caminho histórico, mas no jogo também tem de ser conquistado.',
    summaryEn:
      'After 25 November, moderates guarantee the 1976 Constitution and free elections; republican and moderate Catholic currents sustain the compromise. It is the historical path, but in the game it too must be won.',
  },
];

/**
 * Drift of the PREC currents, read after each period's decisions. The currents respond to the
 * institutions and camps built in Livro VI; no dice are involved.
 */
export function driftEra1974Sentiments(state: {
  meters: { economia: number; autoridade: number; exercito: number; opiniao: number; internacional: number; ordem: number };
  flags: Record<string, number | string | boolean>;
}): Record<string, number> {
  const f = state.flags;
  const m = state.meters;
  const d: Record<string, number> = {
    monarquicos: 0.05,
    catolicos: 0.05,
    republicanos: 0.1,
    comunistas: 0.1,
    conservadores: 0.05,
    retornados: 0.05,
  };

  // Comunistas e esquerda revolucionária
  if (f.precNacionalizacao === true) d.comunistas += 0.5;
  if (f.precReformaAgraria === true) d.comunistas += 0.5;
  if (f.precCopconForte === true || f.precCopconApoiado === true) d.comunistas += 0.4;
  if (f.precPoderPopular === true) d.comunistas += 0.6;
  if (f.precRadicaisVitoria === true) d.comunistas += 0.5;
  if (f.precMobilizacaoEsquerda === true) d.comunistas += 0.5;
  if (f.precAutogestao === true) d.comunistas += 0.4;
  if (
    f.precNoveVitoria === true ||
    f.precCopconLimitado === true ||
    f.precCopconDissolvido === true ||
    f.precReformaTravada === true ||
    f.precConstituicaoConservadora === true
  ) {
    d.comunistas -= 0.45;
  }
  if (m.economia < 42) d.comunistas += 0.35;

  // Conservadores e spinolistas
  if (f.precOrdemRestaurada === true) d.conservadores += 0.8;
  if (f.precPresidenteForte === true) d.conservadores += 0.5;
  if (f.precApoioNorte === true) d.conservadores += 0.4;
  if (f.precLeiMarcial === true) d.conservadores += 0.6;
  if (f.precSpinolaForte === true && f.precSpinolaCaiu !== true) d.conservadores += 0.5;
  if (f.precConstituicaoConservadora === true) d.conservadores += 0.6;
  if (f.precRetornadosAbandonados === true) d.conservadores += 0.25;
  if (f.precNoveVitoria === true) d.conservadores -= 0.35;
  if (f.precMobilizacaoEsquerda === true || f.precPoderPopular === true) d.conservadores += 0.4;
  if (m.ordem < 48) d.conservadores += 0.35;
  if (m.economia < 42) d.conservadores += 0.2;

  // Católicos
  if (f.precApoioNorte === true) d.catolicos += 0.5;
  if (f.precProtecaoIgreja === true) d.catolicos += 0.4;
  if (f.precPactoNorte === true) d.catolicos += 0.25;
  if (f.precIntegracaoRetornados === true || f.precAcolhimentoRetornados === true) d.catolicos += 0.2;
  if (f.precMobilizacaoEsquerda === true || f.precPoderPopular === true) d.catolicos += 0.35;
  if (f.precNacionalizacao === true || f.precReformaAgraria === true) d.catolicos -= 0.15;

  // Republicanos e moderados
  if (f.precNoveVitoria === true) d.republicanos += 0.7;
  if (f.precRespeitarEleicoes === true) d.republicanos += 0.5;
  if (f.precConstituicaoCompromisso === true) d.republicanos += 0.5;
  if (f.precEleicoes1976 === true) d.republicanos += 0.5;
  if (f.precFirmezaDemocratica === true) d.republicanos += 0.4;
  if (f.precUnidadeNacional === true) d.republicanos += 0.4;
  if (f.precLegalidadeNorte === true) d.republicanos += 0.3;
  if (f.precGovernoPS === true) d.republicanos += 0.4;
  if (f.precPoderPartilhado === true || f.precPartilhaPoder === true) d.republicanos -= 0.35;
  if (f.precEleicoesAdiadas === true || f.precPoderPopular === true || f.precRadicaisVitoria === true) d.republicanos -= 0.5;
  if (m.opiniao >= 55) d.republicanos += 0.25;

  // Monárquicos e direita tradicional
  if (m.autoridade < 45) d.monarquicos += 0.7;
  if (m.autoridade < 30) d.monarquicos += 0.4;
  if (m.ordem < 42) d.monarquicos += 0.3;
  if (f.precSpinolaForte === true && f.precSpinolaCaiu !== true) d.monarquicos += 0.6;
  if (f.precPresidenteForte === true) d.monarquicos += 0.5;
  if (f.precCoroaAceita === true) d.monarquicos += 0.6;
  if (f.precCoroaRecusada === true) d.monarquicos -= 0.5;
  if (f.precNoveVitoria === true) d.monarquicos -= 0.2;
  if (m.autoridade > 55) d.monarquicos -= 0.2;

  // Retornados e colonos
  if (f.precIntegracaoRetornados === true || f.precAcolhimentoRetornados === true) d.retornados += 0.35;
  if (f.precCamposRetornados === true) d.retornados -= 0.3;
  if (f.precRetornadosAbandonados === true) d.retornados -= 0.5;
  if (f.precOrdemRestaurada === true) d.retornados += 0.3;
  if (f.precReformaAgraria === true) d.retornados += 0.25;

  return d;
}
