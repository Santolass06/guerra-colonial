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
