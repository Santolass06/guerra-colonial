export interface PortraitDef {
  id: string;
  name: string;
  /** Path to a freely licensed historical photograph (with credit) — or undefined for illustrations. */
  src?: string;
  credit?: string;
  /** Monogram for illustrated portraits (fictional characters, or real people without a free photo). */
  initials: string;
  tone: string;
  fictional?: boolean;
}

/**
 * House rule (CEO): real photographs carry a photographer/source credit underneath;
 * fictional or illustrated portraits have no photographer credit.
 */
export const PORTRAITS: Record<string, PortraitDef> = {
  salazar: {
    id: 'salazar',
    name: 'António de Oliveira Salazar',
    src: '/portraits/salazar.jpg',
    credit: 'Fotografia: Manuel Alves de San Payo · domínio público',
    initials: 'AS',
    tone: '#213b31',
  },
  tomas: {
    id: 'tomas',
    name: 'Américo Tomás',
    src: '/portraits/tomas.jpg',
    credit: 'Fotografia: Manuel Alves de San Payo · domínio público',
    initials: 'AT',
    tone: '#2a3f52',
  },
  moreira: {
    id: 'moreira',
    name: 'Adriano Moreira',
    src: '/portraits/moreira.jpg',
    credit: 'Fotografia: Instituto de Estudos Avançados em Catolicismo e Globalização · CC BY 2.0',
    initials: 'AM',
    tone: '#4a3a26',
  },
  galvao: {
    id: 'galvao',
    name: 'Henrique Galvão',
    src: '/portraits/galvao.jpg',
    credit: 'Fotografia: Vida Gallega, 1934 · domínio público',
    initials: 'HG',
    tone: '#3b3a46',
  },
  delgado: {
    id: 'delgado',
    name: 'Humberto Delgado',
    src: '/portraits/delgado.jpg',
    credit: 'Fotografia: autor desconhecido · domínio público',
    initials: 'HD',
    tone: '#334436',
  },
  cabral: {
    id: 'cabral',
    name: 'Amílcar Cabral',
    src: '/portraits/cabral.jpg',
    credit: 'Fotografia: autor anónimo · domínio público',
    initials: 'AC',
    tone: '#40362a',
  },
  neto: {
    id: 'neto',
    name: 'Agostinho Neto',
    src: '/portraits/neto.jpg',
    credit: 'Fotografia: Rob Mieremet / Anefo · CC0',
    initials: 'AN',
    tone: '#3c3a2e',
  },
  roberto: {
    id: 'roberto',
    name: 'Holden Roberto',
    src: '/portraits/roberto.jpg',
    credit: 'Fotografia: Rob Mieremet / Anefo · CC BY-SA 3.0 nl',
    initials: 'HR',
    tone: '#2e3d3a',
  },
  // Illustrations only (no photographer credit)
  moniz: { id: 'moniz', name: 'Júlio Botelho Moniz', initials: 'BM', tone: '#4b3a2a' },
  nogueira: { id: 'nogueira', name: 'Alberto Franco Nogueira', initials: 'FN', tone: '#2f3f4a' },
  caetano: { id: 'caetano', name: 'Marcelo Caetano', initials: 'MC', tone: '#3a3a36' },
  vassalo: { id: 'vassalo', name: 'Manuel Vassalo e Silva', initials: 'VS', tone: '#3f3a2c' },
  liborio: { id: 'liborio', name: 'General Monteiro Libório', initials: 'ML', tone: '#3a4034' },
  lopesalves: { id: 'lopesalves', name: 'Vasco Lopes Alves', initials: 'LA', tone: '#2f3c4a' },
  colonos: { id: 'colonos', name: 'Associações de colonos', initials: 'AC', tone: '#5a3a2a' },
  tavares: { id: 'tavares', name: 'Álvaro da Silva Tavares', initials: 'ST', tone: '#3a4234' },
  deslandes: { id: 'deslandes', name: 'Venâncio Deslandes', initials: 'VD', tone: '#333f36' },
  mendes: { id: 'mendes', name: 'Capitão Álvaro Mendes', initials: 'AM', tone: '#3f3a2c', fictional: true },
  mbala: { id: 'mbala', name: 'Dr. Joaquim Mbala', initials: 'JM', tone: '#3c3a2a', fictional: true },
  padre: { id: 'padre', name: 'Padre Manuel Torres', initials: 'MT', tone: '#3b3b46', fictional: true },
  anacleto: { id: 'anacleto', name: 'Anacleto Bento', initials: 'AB', tone: '#4a3b2c', fictional: true },
  aida: { id: 'aida', name: 'D. Aida Ramalho', initials: 'AR', tone: '#4d3340', fictional: true },
  lobo: { id: 'lobo', name: 'Dr. Armando Lobo', initials: 'AL', tone: '#2f3742', fictional: true },
  silvino: { id: 'silvino', name: 'Silvino Silvério Marques', initials: 'SM', tone: '#35413b' },
  schulz: { id: 'schulz', name: 'Arnaldo Schulz', initials: 'AS', tone: '#33403a' },
  almeida: { id: 'almeida', name: 'José Augusto da Costa Almeida', initials: 'CA', tone: '#3a3a45' },
  amelia: { id: 'amelia', name: 'D. Amélia Mucavele', initials: 'AM', tone: '#4a3a2e', fictional: true },
  vasco: { id: 'vasco', name: 'Vasco António Martins Rodrigues', initials: 'VR', tone: '#31424a' },
  emilia: { id: 'emilia', name: 'D. Emília Pais', initials: 'EP', tone: '#4a3a34', fictional: true },
  guedes: { id: 'guedes', name: 'Dr. Antero Guedes', initials: 'AG', tone: '#37404a', fictional: true },
  rebola: { id: 'rebola', name: 'Sr. Joaquim Rebola', initials: 'JR', tone: '#3c3c33', fictional: true },
  aide: {
    id: 'aide',
    name: 'Dr. Nuno de Vasconcelos',
    initials: 'NV',
    tone: '#2d4238',
    fictional: true,
  },
  secretary: {
    id: 'secretary',
    name: 'D. Helena de Sousa',
    initials: 'HS',
    tone: '#5a2f2a',
    fictional: true,
  },
};

/** Speaker name (as written in scene blocks) → portrait id. */
export const SPEAKER_PORTRAITS: Record<string, string> = {
  'General Botelho Moniz': 'moniz',
  'Adriano Moreira': 'moreira',
  'Contra-almirante Vasco Lopes Alves': 'lopesalves',
  'Franco Nogueira': 'nogueira',
  'Marcelo Caetano': 'caetano',
  'General Monteiro Libório': 'liborio',
  'Associações de colonos': 'colonos',
  'Dr. Nuno de Vasconcelos': 'aide',
  'D. Helena de Sousa': 'secretary',
  'Álvaro da Silva Tavares': 'tavares',
  'General Venâncio Deslandes': 'deslandes',
  'Anacleto Bento': 'anacleto',
  'Dr. Joaquim Mbala': 'mbala',
  'Padre Manuel Torres': 'padre',
  'Capitão Álvaro Mendes': 'mendes',
  'D. Aida Ramalho': 'aida',
  'Dr. Armando Lobo': 'lobo',
  'D. Emília Pais': 'emilia',
  'Dr. Antero Guedes': 'guedes',
  'Sr. Joaquim Rebola': 'rebola',
  'Coronel Silvino Silvério Marques': 'silvino',
  'Capitão-de-mar-guerra Vasco Rodrigues': 'vasco',
  'Brigadeiro Arnaldo Schulz': 'schulz',
  'José Augusto da Costa Almeida': 'almeida',
  'D. Amélia Mucavele': 'amelia',
};

/** Codex entry id → portrait id (for the Archive). */
export const CODEX_PORTRAITS: Record<string, string> = {
  salazar: 'salazar',
  tomas: 'tomas',
  botelho: 'moniz',
  moreira: 'moreira',
  nogueira: 'nogueira',
  caetano: 'caetano',
  galvao: 'galvao',
  delgado: 'delgado',
  vassalo: 'vassalo',
  roberto: 'roberto',
  cabral: 'cabral',
  neto: 'neto',
  aide: 'aide',
  secretary: 'secretary',
  tavares: 'tavares',
  deslandes: 'deslandes',
  mendes: 'mendes',
  mbala: 'mbala',
  padre: 'padre',
  anacleto: 'anacleto',
  aida: 'aida',
  lobo: 'lobo',
  silvino: 'silvino',
  vasco: 'vasco',
  schulz: 'schulz',
  almeida: 'almeida',
  amelia: 'amelia',
  emilia: 'emilia',
  guedes: 'guedes',
  rebola: 'rebola',
};
