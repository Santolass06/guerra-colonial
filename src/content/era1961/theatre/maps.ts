import type { TheatreMapDef } from '../../../sim/theatre';

/**
 * Original schematic SVG base maps for the Teatro de Operações pilots.
 * Shapes and points are deliberately simplified schematics, not survey maps.
 */
export const THEATRE_MAPS: Record<string, TheatreMapDef> = {
  guine_como: {
    id: 'guine_como',
    title: 'Guiné · arquipélago de Como (esquema)',
    viewBox: '0 0 640 400',
    shapes: [
      { d: 'M 470 0 C 520 70 480 130 540 190 C 590 240 560 320 620 400', kind: 'costa' },
      { d: 'M 0 120 C 110 150 170 130 250 170 C 330 210 420 170 470 190', kind: 'rio' },
      { d: 'M 0 280 C 90 260 150 300 230 280 C 310 260 400 300 540 270', kind: 'rio' },
      { d: 'M 120 0 C 160 90 140 180 190 260 C 240 340 300 370 380 400', kind: 'fronteira' },
    ],
    points: [
      { id: 'bissau', x: 110, y: 95, label: 'Bissau', kind: 'base' },
      { id: 'catio', x: 250, y: 235, label: 'Catió', kind: 'base' },
      { id: 'caiar', x: 180, y: 315, label: 'Caiar', kind: 'objectivo' },
      { id: 'como', x: 330, y: 300, label: 'Como', kind: 'objectivo' },
      { id: 'catungo', x: 430, y: 265, label: 'Catungo', kind: 'objectivo' },
      { id: 'cachil', x: 365, y: 345, label: 'Cachil', kind: 'ponto' },
    ],
    routes: [
      { id: 'r_catio_caiar', from: 'catio', to: 'caiar', kind: 'mar', phase: 0 },
      { id: 'r_catio_como', from: 'catio', to: 'como', kind: 'mar', phase: 0 },
      { id: 'r_como_catungo', from: 'como', to: 'catungo', kind: 'mar', phase: 0 },
      { id: 'r_como_cachil', from: 'como', to: 'cachil', kind: 'terra', phase: 1 },
    ],
  },
  cabo_delgado: {
    id: 'cabo_delgado',
    title: 'Moçambique · planalto dos Macondes e Tete (esquema)',
    viewBox: '0 0 640 400',
    shapes: [
      { d: 'M 500 0 C 540 80 510 150 560 220 C 600 280 580 340 620 400', kind: 'costa' },
      { d: 'M 0 160 C 100 130 170 170 250 150 C 330 130 400 170 520 150', kind: 'rio' },
      { d: 'M 60 0 C 90 80 70 150 110 230 C 150 310 220 360 300 400', kind: 'fronteira' },
      { d: 'M 170 90 C 250 60 360 70 430 110 C 480 140 470 210 390 230 C 300 250 200 220 160 170 Z', kind: 'planalto' },
    ],
    points: [
      { id: 'mueda', x: 210, y: 150, label: 'Mueda', kind: 'base' },
      { id: 'nangololo', x: 285, y: 115, label: 'Nangololo', kind: 'ponto' },
      { id: 'miteda', x: 350, y: 170, label: 'Miteda', kind: 'ponto' },
      { id: 'gungunhana', x: 415, y: 125, label: 'Base A · Gungunhana', kind: 'objectivo' },
      { id: 'base_moz', x: 455, y: 185, label: 'Base B · Moçambique', kind: 'objectivo' },
      { id: 'nampula', x: 490, y: 270, label: 'Base C · Nampula', kind: 'objectivo' },
      { id: 'tete', x: 150, y: 330, label: 'Tete', kind: 'ponto' },
    ],
    routes: [
      { id: 'r_mueda_gungunhana', from: 'mueda', to: 'gungunhana', kind: 'terra', phase: 0 },
      { id: 'r_mueda_moz', from: 'mueda', to: 'base_moz', kind: 'terra', phase: 0 },
      { id: 'r_mueda_nampula', from: 'mueda', to: 'nampula', kind: 'terra', phase: 0 },
      { id: 'r_planalto_tete', from: 'mueda', to: 'tete', kind: 'terra', phase: 1 },
    ],
  },
  conakry: {
    id: 'conakry',
    title: 'Conacri · noite de 21–22 de novembro de 1970 (esquema)',
    viewBox: '0 0 640 400',
    shapes: [
      { d: 'M 0 210 C 90 190 150 230 230 210 C 310 190 390 240 470 220 C 540 200 590 240 640 220', kind: 'costa' },
      { d: 'M 0 330 C 120 310 210 350 320 330 C 430 310 530 350 640 330', kind: 'rio' },
      { d: 'M 420 0 C 400 70 450 130 430 220', kind: 'fronteira' },
    ],
    points: [
      { id: 'soga', x: 85, y: 110, label: 'Ilha de Soga', kind: 'base' },
      { id: 'desembarque', x: 250, y: 245, label: 'Praia do desembarque', kind: 'desembarque' },
      { id: 'porto', x: 310, y: 225, label: 'Porto', kind: 'objectivo' },
      { id: 'paigc', x: 345, y: 185, label: 'Sede do PAIGC', kind: 'objectivo' },
      { id: 'radio', x: 405, y: 155, label: 'Rádio', kind: 'objectivo' },
      { id: 'aeroporto', x: 475, y: 105, label: 'Aeroporto', kind: 'objectivo' },
    ],
    routes: [
      { id: 'r_soga_desembarque', from: 'soga', to: 'desembarque', kind: 'mar', phase: 0 },
      { id: 'r_desembarque_porto', from: 'desembarque', to: 'porto', kind: 'terra', phase: 0 },
      { id: 'r_desembarque_paigc', from: 'desembarque', to: 'paigc', kind: 'terra', phase: 0 },
      { id: 'r_paigc_radio', from: 'paigc', to: 'radio', kind: 'terra', phase: 0 },
      { id: 'r_radio_aeroporto', from: 'radio', to: 'aeroporto', kind: 'terra', phase: 0 },
    ],
  },
};
