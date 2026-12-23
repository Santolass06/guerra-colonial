import type { TheatreMapAnnotation, TheatreMapDef, TheatreMapPoint, TheatreMapShapeKind } from '../../../sim/theatre';
import { GEO_MAPS } from './geo.generated';

/**
 * Original staff-map style base maps for the Teatro de Operações.
 * Base geometry: Natural Earth 1:10m (public domain), simplified/projected by
 * scripts/build-theatre-maps.mjs (see research/assets/geo/README.md); hand-authored
 * relief, minor rivers, Conacri inset, labels, routes and annotations.
 * Every map is a schematic («esquema»), without scale bar or survey precision.
 */

type Shape = { d: string; kind: TheatreMapShapeKind };

const geoShapes = (id: keyof typeof GEO_MAPS): Shape[] => {
  const g = GEO_MAPS[id];
  return [
    ...g.layers.land.map((d) => ({ d, kind: 'terra' as const })),
    ...g.layers.lake.map((d) => ({ d, kind: 'lago' as const })),
    ...g.layers.river.map((d) => ({ d, kind: 'rio' as const })),
    ...g.layers.border.map((d) => ({ d, kind: 'fronteira' as const })),
    ...g.layers.coast.map((d) => ({ d, kind: 'costa' as const })),
  ];
};

const s = (d: string, kind: TheatreMapShapeKind): Shape => ({ d, kind });
const P = (
  id: string,
  x: number,
  y: number,
  label: string,
  kind: TheatreMapPoint['kind'],
  priority: 1 | 2 | 3,
  anchor: 'start' | 'middle' | 'end',
  dx: number,
  dy: number,
  geo?: [number, number],
): TheatreMapPoint => ({
  id,
  x,
  y,
  label,
  kind,
  labelPriority: priority,
  labelAnchor: anchor,
  labelDx: dx,
  labelDy: dy,
  ...(geo ? { lon: geo[0], lat: geo[1] } : {}),
});

const hachures = (segments: [number, number, number, number][]): Shape =>
  s(segments.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`).join(''), 'relevo');

/* ------------------------------------------------------------------ */
/* Angola · Norte e Dembos                                             */
/* ------------------------------------------------------------------ */

const ANGOLA_NORTE_SHAPES: Shape[] = [
  ...geoShapes('angola_norte'),
  s('M 474 436 C 450 442 424 450 402 458 C 386 464 372 470 356 476', 'rio'),
  s('M 436 438 C 446 446 454 450 466 455', 'rio'),
  s('M 530 322 C 540 334 545 342 552 356', 'rio'),
  s('M 343 342 C 360 348 378 358 392 370', 'rio'),
  s('M 420 340 C 447 314 500 300 555 310 C 592 317 620 345 612 384 C 604 418 560 446 512 446 C 470 446 432 426 420 396 C 412 376 410 358 420 340 Z', 'planalto'),
  hachures([
    [434, 350, 446, 340], [452, 335, 466, 327], [472, 324, 488, 318], [496, 316, 514, 312],
    [522, 311, 540, 310], [548, 311, 566, 314], [574, 318, 590, 326], [596, 334, 606, 348],
    [460, 420, 474, 414], [480, 410, 494, 404], [500, 402, 514, 398], [520, 396, 534, 394],
    [540, 393, 556, 393], [562, 394, 578, 396], [470, 380, 482, 372], [492, 366, 504, 358],
    [516, 352, 528, 346], [540, 342, 552, 338], [590, 360, 600, 370], [596, 382, 588, 394],
  ]),
  hachures([
    [620, 272, 638, 266], [646, 264, 664, 264], [672, 266, 688, 272],
    [618, 286, 632, 280], [640, 278, 654, 278],
  ]),
];

const ANGOLA_NORTE_POINTS: TheatreMapPoint[] = [
  P('luanda', 356.4, 474.4, 'Luanda', 'base', 1, 'middle', 0, -4, [13.23, -8.84]),
  P('caxito', 414.1, 439.2, 'Caxito', 'base', 2, 'start', 12, -14, [13.66, -8.58]),
  P('quissacala', 452, 454, 'Quissacala', 'ponto', 2, 'middle', 0, 20),
  P('pedra_verde', 512, 460, 'Pedra Verde', 'objectivo', 3, 'start', 10, -2),
  P('ucua', 468, 380, 'Úcua', 'base', 2, 'middle', 0, -8),
  P('quibaxe', 498, 412, 'Quibaxe', 'ponto', 3, 'start', 10, -2),
  P('quitexe', 550, 356, 'Quitexe', 'ponto', 2, 'middle', 0, 26),
  P('mucondo', 516, 326, 'Mucondo', 'ponto', 3, 'middle', -20, 14),
  P('nambuangongo', 470, 334, 'Nambuangongo', 'objectivo', 1, 'end', -30, -22),
  P('quipedro', 560, 292, 'Quipedro', 'base', 2, 'end', -10, -2),
  P('ambriz', 342.3, 341, 'Ambriz', 'base', 1, 'end', -10, 4, [13.125, -7.855]),
  P('zala', 416, 356, 'Zala', 'ponto', 3, 'end', -10, 28),
  P('onzo', 452, 350, 'Onzo', 'ponto', 3, 'end', -10, -8),
  P('sacandica', 486.6, 89.7, 'Sacandica', 'base', 2, 'start', 10, -2, [14.2, -6.0]),
  P('caiongo', 596, 302, 'Caiongo', 'objectivo', 2, 'middle', 0, 26),
  P('tomboco', 392.6, 198.1, 'Tomboco', 'base', 2, 'middle', 0, -4, [13.5, -6.8]),
  P('noqui', 412.7, 76.2, 'Noqui', 'base', 1, 'middle', 0, -4, [13.65, -5.9]),
  P('maquela', 674.5, 96.5, 'Maquela do Zombo', 'base', 1, 'start', 10, -2, [15.6, -6.05]),
  P('cuimba', 543, 109, 'Cuimba', 'base', 2, 'end', -10, 20),
  P('mbonzokongo', 491.9, 126.3, 'São Salvador do Congo', 'base', 1, 'start', 10, 34, [14.24, -6.27]),
  P('sanza_pombo', 755, 238.7, 'Sanza Pombo', 'ponto', 2, 'middle', 0, -4, [16.2, -7.1]),
  P('carmona', 620, 272, 'Carmona (Uíge)', 'base', 1, 'start', 10, 4),
  P('negage', 612, 366, 'Negage', 'base', 2, 'start', 10, -8),
  P('malanje', 773.8, 569.2, 'Malanje', 'base', 1, 'middle', 0, -36, [16.34, -9.54]),
  P('nova_lisboa', 574, 548, 'Nova Lisboa (Huambo)', 'base', 3, 'end', -10, -2),
  P('sa_bandeira', 372, 584, 'Sá da Bandeira (Lubango)', 'base', 3, 'start', 10, -2),
  P('sanzala_dembos', 432, 392, 'Sanzalas dos Dembos', 'ponto', 2, 'end', -40, 26),
  P('sanzala_uige', 664, 316, 'Sanzalas do Uíge', 'ponto', 2, 'start', 10, -2),
  P('sanzala_congo', 590, 200, 'Sanzalas da fronteira', 'ponto', 2, 'middle', 0, -4),
  P('acampamento', 378, 352, 'Acampamento UPA (esquema)', 'objectivo', 2, 'end', -22, 26),
];

const ANGOLA_NORTE_ROUTES: TheatreMapDef['routes'] = [
  { id: 'r_v96_ucua_quitexe', from: 'ucua', to: 'quitexe', kind: 'terra', phase: 0, via: [{ x: 497, y: 406 }, { x: 520, y: 385 }] },
  { id: 'r_v96_quitexe_nambuangongo', from: 'quitexe', to: 'nambuangongo', kind: 'terra', phase: 0, via: [{ x: 548, y: 356 }, { x: 530, y: 338 }, { x: 510, y: 328 }] },
  { id: 'r_v114_caxito_quissacala', from: 'caxito', to: 'quissacala', kind: 'terra', phase: 0, via: [{ x: 432, y: 438 }, { x: 448, y: 440 }] },
  { id: 'r_v149_ambriz_zala', from: 'ambriz', to: 'zala', kind: 'terra', phase: 0, via: [{ x: 380, y: 350 }] },
  { id: 'r_v149_zala_onzo', from: 'zala', to: 'onzo', kind: 'terra', phase: 0 },
  { id: 'r_v149_onzo_nambuangongo', from: 'onzo', to: 'nambuangongo', kind: 'terra', phase: 0, via: [{ x: 462, y: 348 }] },
  { id: 'r_v_air_luanda_quipedro', from: 'luanda', to: 'quipedro', kind: 'ar', phase: 1, via: [{ x: 396, y: 442 }, { x: 462, y: 372 }] },
  { id: 'r_v_esmeralda_ucua_pedra_verde', from: 'ucua', to: 'pedra_verde', kind: 'terra', phase: 1, via: [{ x: 492, y: 416 }] },
  { id: 'r_v_border_nambuangongo_sacandica', from: 'nambuangongo', to: 'sacandica', kind: 'terra', phase: 1, via: [{ x: 450, y: 250 }, { x: 460, y: 150 }] },
  { id: 'r_v_caiongo_nambuangongo', from: 'nambuangongo', to: 'caiongo', kind: 'terra', phase: 1, via: [{ x: 520, y: 300 }] },
  { id: 'r_sanzalas_equipas', from: 'luanda', to: 'carmona', kind: 'terra', phase: 0, via: [{ x: 414, y: 439 }, { x: 438, y: 392 }, { x: 545, y: 345 }] },
  { id: 'r_sanzalas_escolas', from: 'sanzala_dembos', to: 'sanzala_congo', kind: 'terra', phase: 1, via: [{ x: 470, y: 280 }, { x: 520, y: 200 }] },
  { id: 'r_comandos_mar', from: 'luanda', to: 'ambriz', kind: 'mar', phase: 0, via: [{ x: 310, y: 432 }, { x: 292, y: 386 }] },
  { id: 'r_comandos_assalto', from: 'ambriz', to: 'acampamento', kind: 'rio', phase: 0, via: [{ x: 352, y: 347 }] },
  { id: 'r_comandos_batida', from: 'acampamento', to: 'zala', kind: 'terra', phase: 1, via: [{ x: 404, y: 368 }] },
  { id: 'r_comandos_emboscada', from: 'acampamento', to: 'onzo', kind: 'terra', phase: 1, via: [{ x: 420, y: 372 }] },
  { id: 'r_fronteira_posts', from: 'noqui', to: 'sanza_pombo', kind: 'terra', phase: 0, via: [{ x: 540, y: 107 }, { x: 492, y: 126 }, { x: 674, y: 96 }, { x: 720, y: 160 }] },
  { id: 'r_fronteira_patrulhas', from: 'maquela', to: 'tomboco', kind: 'terra', phase: 0, via: [{ x: 580, y: 122 }, { x: 480, y: 156 }] },
  { id: 'r_fronteira_interdicao', from: 'carmona', to: 'maquela', kind: 'terra', phase: 1, via: [{ x: 566, y: 236 }, { x: 540, y: 107 }] },
  { id: 'r_aldeamentos_concentracao', from: 'carmona', to: 'sanzala_dembos', kind: 'terra', phase: 0, via: [{ x: 640, y: 322 }, { x: 560, y: 348 }] },
  { id: 'r_aldeamentos_colheitas', from: 'sanzala_dembos', to: 'sanzala_uige', kind: 'terra', phase: 1, via: [{ x: 520, y: 398 }, { x: 592, y: 362 }] },
  { id: 'r_africanizacao_recrutamento', from: 'luanda', to: 'carmona', kind: 'terra', phase: 0, via: [{ x: 414, y: 439 }, { x: 466, y: 450 }, { x: 545, y: 380 }] },
  { id: 'r_africanizacao_instrucao', from: 'carmona', to: 'negage', kind: 'terra', phase: 0 },
  { id: 'r_africanizacao_norte', from: 'carmona', to: 'malanje', kind: 'terra', phase: 0, via: [{ x: 648, y: 342 }, { x: 700, y: 450 }] },
  { id: 'r_africanizacao_sul', from: 'luanda', to: 'nova_lisboa', kind: 'terra', phase: 1, via: [{ x: 380, y: 490 }, { x: 450, y: 514 }, { x: 520, y: 534 }] },
  { id: 'r_africanizacao_sul2', from: 'nova_lisboa', to: 'sa_bandeira', kind: 'terra', phase: 1 },
  { id: 'r_africanizacao_auxiliares', from: 'negage', to: 'malanje', kind: 'terra', phase: 1, via: [{ x: 648, y: 380 }, { x: 700, y: 480 }] },
];

const ANGOLA_NORTE_ANNOTATIONS: TheatreMapAnnotation[] = [
  { x: 52, y: 330, text: 'OCEANO ATLÂNTICO', kind: 'agua', rotate: -82, anchor: 'middle', size: 'sm' },
  { x: 850, y: 330, text: 'CONGO', kind: 'pais', anchor: 'middle' },
  { x: 300, y: 48, text: 'RIO CONGO', kind: 'rio', rotate: 6, anchor: 'middle', size: 'sm' },
  { x: 566, y: 600, text: 'RIO CUANZA', kind: 'rio', rotate: 3, anchor: 'middle', size: 'sm' },
];

/* ------------------------------------------------------------------ */
/* Guiné · sul e corredor do Guileje                                   */
/* ------------------------------------------------------------------ */

const GUINE_SHAPES: Shape[] = [
  ...geoShapes('guine'),
  s('M 250 196 C 310 205 380 198 450 180 C 500 168 540 150 560 130', 'rio'),
  s('M 430 320 C 455 320 470 300 480 280 C 486 268 480 252 470 240', 'rio'),
  s('M 300 320 C 320 345 350 370 380 378 C 420 388 450 380 480 390', 'rio'),
  s('M 500 470 C 470 482 440 488 420 500 C 405 508 396 520 394 536', 'rio'),
  s('M 330 420 C 360 440 390 452 430 452 C 452 452 468 460 480 470', 'rio'),
  s('M 180 470 C 230 452 280 460 330 480 C 380 500 430 480 470 450 C 510 420 540 420 570 440 C 600 460 640 480 680 500', 'mangal'),
  s('M 470 420 C 500 400 530 410 550 430 C 560 450 540 470 510 470 C 485 470 465 450 470 420 Z', 'planalto'),
  hachures([
    [486, 432, 500, 424], [508, 422, 522, 426], [530, 430, 540, 442], [486, 448, 500, 456],
    [508, 458, 524, 456],
  ]),
];

const GUINE_POINTS: TheatreMapPoint[] = [
  P('bissau', 373.3, 292.6, 'Bissau', 'base', 1, 'middle', 0, -4, [-15.598, 11.865]),
  P('cacheu', 240.9, 196.3, 'Cacheu', 'base', 2, 'middle', 0, 42, [-16.165, 12.269]),
  P('farim', 459.9, 142.9, 'Farim', 'ponto', 2, 'middle', 0, -4, [-15.227, 12.493]),
  P('bambadinca', 543.2, 253.2, 'Bambadinca', 'ponto', 2, 'middle', 0, -4, [-14.87, 12.03]),
  P('tite', 446, 326, 'Tite', 'ponto', 2, 'middle', 0, -4),
  P('bolama', 396, 364, 'Bolama', 'base', 2, 'middle', 0, -4),
  P('buba', 515.2, 358.1, 'Buba', 'base', 2, 'middle', 0, -4, [-14.99, 11.59]),
  P('catio', 476, 438, 'Catió', 'base', 1, 'middle', 0, -4),
  P('mejo', 442, 468, 'Mejo', 'base', 2, 'end', -10, -2),
  P('guileje', 452, 494, 'Guileje', 'ponto', 2, 'end', -10, 10),
  P('emboscada', 494, 486, 'Emboscada', 'objectivo', 1, 'start', 10, -2),
  P('tenhege', 530, 504, 'Rio Tenhege', 'ponto', 2, 'start', 10, 10),
  P('cacine', 512, 546, 'Cacine', 'base', 2, 'middle', 0, 10),
];

const GUINE_ROUTES: TheatreMapDef['routes'] = [
  { id: 'r_grifo_mejo_emboscada', from: 'mejo', to: 'emboscada', kind: 'terra', phase: 0, via: [{ x: 466, y: 478 }] },
  { id: 'r_grifo_emboscada_tenhege', from: 'emboscada', to: 'tenhege', kind: 'terra', phase: 0, via: [{ x: 512, y: 495 }] },
  { id: 'r_grifo_tenhege_mejo', from: 'tenhege', to: 'mejo', kind: 'terra', phase: 1, via: [{ x: 502, y: 524 }, { x: 466, y: 502 }] },
  { id: 'r_patrulhas_bissau_tite', from: 'bissau', to: 'tite', kind: 'rio', phase: 0, via: [{ x: 404, y: 300 }, { x: 426, y: 310 }] },
  { id: 'r_patrulhas_tite_bambadinca', from: 'tite', to: 'bambadinca', kind: 'rio', phase: 0, via: [{ x: 484, y: 302 }, { x: 514, y: 286 }] },
  { id: 'r_patrulhas_bolama_buba', from: 'bolama', to: 'buba', kind: 'mar', phase: 0, via: [{ x: 436, y: 374 }, { x: 472, y: 368 }] },
  { id: 'r_patrulhas_catio_cacine', from: 'catio', to: 'cacine', kind: 'rio', phase: 0, via: [{ x: 492, y: 470 }, { x: 506, y: 510 }] },
  { id: 'r_patrulhas_bissau_cacheu', from: 'bissau', to: 'cacheu', kind: 'mar', phase: 1, via: [{ x: 330, y: 262 }, { x: 286, y: 228 }] },
  { id: 'r_patrulhas_cacheu_farim', from: 'cacheu', to: 'farim', kind: 'rio', phase: 1, via: [{ x: 318, y: 204 }, { x: 392, y: 186 }] },
  { id: 'r_patrulhas_bissau_bolama', from: 'bissau', to: 'bolama', kind: 'mar', phase: 1, via: [{ x: 376, y: 330 }] },
  { id: 'r_patrulhas_buba_catio', from: 'buba', to: 'catio', kind: 'mar', phase: 1, via: [{ x: 508, y: 402 }, { x: 488, y: 420 }] },
];

const GUINE_ANNOTATIONS: TheatreMapAnnotation[] = [
  { x: 60, y: 300, text: 'OCEANO ATLÂNTICO', kind: 'agua', rotate: -78, anchor: 'middle', size: 'sm' },
  { x: 180, y: 62, text: 'SENEGAL', kind: 'pais', anchor: 'middle' },
  { x: 700, y: 92, text: 'GUINÉ (CONACRI)', kind: 'pais', anchor: 'middle' },
  { x: 330, y: 390, text: 'ARQUIPÉLAGO DOS BIJAGÓS', kind: 'regiao', anchor: 'middle', size: 'sm' },
  { x: 692, y: 182, text: 'RIO GÊBA', kind: 'rio', rotate: -24, anchor: 'middle', size: 'sm' },
];

/* ------------------------------------------------------------------ */
/* Guiné · arquipélago de Como (ampliação)                             */
/* ------------------------------------------------------------------ */

const GUINE_COMO_SHAPES: Shape[] = [
  ...geoShapes('guine_como'),
  s('M 700 420 C 748 406 800 410 834 438 C 846 456 830 470 800 474 C 760 476 706 462 700 420 Z', 'mangal'),
  s('M 420 300 C 448 286 476 292 488 314 C 494 336 474 356 448 352 C 426 346 412 324 420 300 Z', 'mangal'),
  s('M 505 330 C 520 312 556 306 590 318 C 618 328 626 352 604 368 C 576 384 530 378 510 360 C 498 348 498 340 505 330 Z', 'planalto'),
  hachures([
    [520, 332, 532, 324], [540, 322, 554, 320], [562, 320, 576, 324], [586, 330, 598, 340],
    [524, 350, 538, 356], [546, 360, 562, 362], [570, 364, 584, 360],
  ]),
];

const GUINE_COMO_POINTS: TheatreMapPoint[] = [
  P('bissau', 118, 312, 'Bissau', 'base', 2, 'middle', 0, -4),
  P('catio', 548, 278, 'Catió', 'base', 1, 'middle', 0, -4),
  P('caiar', 462, 562, 'Caiar', 'objectivo', 1, 'middle', 0, -4),
  P('como', 742, 522, 'Como', 'objectivo', 1, 'start', 12, -6),
  P('catungo', 860, 466, 'Catungo', 'objectivo', 1, 'middle', 0, -4),
  P('cachil', 682, 586, 'Cachil', 'ponto', 2, 'middle', 0, -4),
];

const GUINE_COMO_ROUTES: TheatreMapDef['routes'] = [
  { id: 'r_catio_caiar', from: 'catio', to: 'caiar', kind: 'mar', phase: 0, via: [{ x: 498, y: 430 }] },
  { id: 'r_catio_como', from: 'catio', to: 'como', kind: 'mar', phase: 0, via: [{ x: 630, y: 400 }] },
  { id: 'r_como_catungo', from: 'como', to: 'catungo', kind: 'mar', phase: 0, via: [{ x: 806, y: 480 }] },
  { id: 'r_como_cachil', from: 'como', to: 'cachil', kind: 'terra', phase: 1, via: [{ x: 716, y: 556 }] },
];

const GUINE_COMO_ANNOTATIONS: TheatreMapAnnotation[] = [
  { x: 250, y: 330, text: 'OCEANO ATLÂNTICO', kind: 'agua', rotate: -12, anchor: 'middle', size: 'sm' },
  { x: 118, y: 430, text: 'a noroeste, fora da carta', kind: 'regiao', anchor: 'start', size: 'sm' },
  { x: 300, y: 532, text: 'ESTUÁRIO DO CACINE', kind: 'agua', rotate: -10, anchor: 'middle', size: 'sm' },
];

/* ------------------------------------------------------------------ */
/* Moçambique · planalto dos Macondes e Tete                           */
/* ------------------------------------------------------------------ */

const CABO_DELGADO_SHAPES: Shape[] = [
  ...geoShapes('cabo_delgado'),
  s('M 310 250 C 420 240 520 212 610 202 C 680 194 742 184 792 180', 'rio'),
  s('M 300 560 C 400 532 480 520 560 524 C 640 528 720 546 798 570', 'rio'),
  s('M 360 340 C 420 330 470 320 520 322 C 548 324 564 336 560 352 C 540 376 480 384 430 376 C 396 370 366 358 360 340 Z', 'mangal'),
  s('M 560 130 C 610 120 680 130 720 165 C 740 190 748 225 730 255 C 700 285 650 292 610 280 C 575 268 555 235 552 200 C 548 172 550 148 560 130 Z', 'planalto'),
  hachures([
    [566, 148, 578, 138], [588, 136, 604, 132], [614, 131, 632, 133], [642, 136, 660, 142],
    [670, 148, 686, 158], [696, 166, 710, 180], [718, 190, 726, 208], [730, 218, 728, 236],
    [722, 246, 710, 260], [698, 270, 682, 278], [668, 282, 650, 284], [636, 284, 620, 280],
    [572, 230, 578, 214], [582, 200, 592, 188], [600, 180, 614, 174],
  ]),
  s('M 730 178 C 760 170 790 180 800 200 C 790 214 760 214 740 204 Z', 'mangal'),
  s('M 740 500 C 770 492 800 498 812 516 C 796 530 760 528 742 520 Z', 'mangal'),
  s('M 637 177 C 600 152 520 128 464 106', 'estrada'),
  s('M 637 177 C 690 148 740 132 782 124', 'estrada'),
  s('M 637 177 C 692 182 742 184 786 182', 'estrada'),
  s('M 637 177 C 712 210 758 232 782 264 C 806 330 816 420 800 486', 'estrada'),
  s('M 637 177 C 640 290 610 400 566 470 C 556 488 544 502 536 510', 'estrada'),
  s('M 536 510 C 600 532 720 512 800 486', 'estrada'),
];

const CABO_DELGADO_POINTS: TheatreMapPoint[] = [
  P('mueda', 630, 170, 'Mueda', 'base', 1, 'middle', 0, -4),
  P('nangololo', 574, 226, 'Nangololo', 'ponto', 2, 'middle', 0, -4),
  P('miteda', 676, 268, 'Miteda', 'ponto', 2, 'middle', 0, -4),
  P('gungunhana', 684, 182, 'Base A · Gungunhana', 'objectivo', 1, 'start', 10, -2),
  P('base_moz', 718, 226, 'Base B · Moçambique', 'objectivo', 1, 'middle', 60, -4),
  P('nampula', 748, 276, 'Base C · Nampula', 'objectivo', 1, 'middle', 0, 34),
  P('tete', 124, 552, 'Tete', 'ponto', 2, 'middle', 0, -4),
];

const CABO_DELGADO_ROUTES: TheatreMapDef['routes'] = [
  { id: 'r_mueda_gungunhana', from: 'mueda', to: 'gungunhana', kind: 'terra', phase: 0, via: [{ x: 658, y: 174 }] },
  { id: 'r_mueda_moz', from: 'mueda', to: 'base_moz', kind: 'terra', phase: 0, via: [{ x: 676, y: 182 }, { x: 702, y: 204 }] },
  { id: 'r_mueda_nampula', from: 'mueda', to: 'nampula', kind: 'terra', phase: 0, via: [{ x: 690, y: 206 }, { x: 720, y: 242 }] },
  { id: 'r_planalto_tete', from: 'mueda', to: 'tete', kind: 'terra', phase: 1, via: [{ x: 560, y: 356 }, { x: 392, y: 478 }, { x: 260, y: 532 }] },
];

const CABO_DELGADO_ANNOTATIONS: TheatreMapAnnotation[] = [
  { x: 910, y: 330, text: 'OCEANO ÍNDICO', kind: 'agua', rotate: 90, anchor: 'middle', size: 'sm' },
  { x: 462, y: 80, text: 'TANZÂNIA', kind: 'pais', anchor: 'middle' },
  { x: 452, y: 136, text: 'RIO ROVUMA', kind: 'rio', rotate: -12, anchor: 'middle', size: 'sm' },
  { x: 285, y: 290, text: 'RIO MESSALO', kind: 'rio', rotate: -8, anchor: 'middle', size: 'sm' },
  { x: 430, y: 556, text: 'RIO MONTEPUEZ', kind: 'rio', rotate: 4, anchor: 'middle', size: 'sm' },
  { x: 566, y: 314, text: 'Planalto dos Macondes', kind: 'relevo', anchor: 'middle', size: 'sm' },
  { x: 124, y: 584, text: 'a sul, fora da carta', kind: 'regiao', anchor: 'start', size: 'sm' },
];

/* ------------------------------------------------------------------ */
/* Moçambique · Tete e Zambeze                                         */
/* ------------------------------------------------------------------ */

const TETE_SHAPES: Shape[] = [
  ...geoShapes('tete_zambeze'),
  s('M 424 206 C 438 246 430 282 448 320 C 462 346 482 358 502 372', 'rio'),
  s('M 556 442 C 566 468 578 486 596 498 C 618 512 640 516 660 516', 'rio'),
  s('M 590 120 C 630 95 690 100 730 130 C 750 150 745 185 720 205 C 680 220 630 210 600 185 C 580 165 575 140 590 120 Z', 'planalto'),
  hachures([
    [596, 138, 610, 128], [620, 122, 636, 118], [646, 116, 664, 116], [674, 118, 692, 124],
    [702, 132, 716, 144], [724, 156, 730, 172], [728, 186, 720, 200], [648, 198, 664, 204],
    [676, 208, 692, 204], [618, 188, 632, 196], [604, 172, 614, 160],
  ]),
  s('M 420 520 C 456 512 492 520 526 540 C 552 556 574 574 590 594 C 562 600 528 590 498 574 C 464 556 438 544 420 520 Z', 'mangal'),
  s('M 250 560 C 300 548 350 560 392 584 C 360 606 300 608 262 592 Z', 'planalto'),
  hachures([
    [272, 578, 286, 568], [296, 566, 312, 562], [324, 562, 340, 566], [350, 570, 364, 578],
    [292, 590, 308, 596], [320, 598, 338, 598],
  ]),
];

const TETE_POINTS: TheatreMapPoint[] = [
  P('songo', 402.1, 302.5, 'Songo · Cahora Bassa', 'base', 1, 'middle', 0, -4, [32.72, -15.6]),
  P('tete', 548, 400, 'Tete', 'base', 1, 'middle', 0, -4),
  P('joawo', 500, 398, 'Joawo', 'objectivo', 1, 'end', -10, -2),
  P('wiriyamu', 530, 424, 'Wiriyamu', 'objectivo', 1, 'start', 10, 18),
  P('chawola', 498, 438, 'Chawola', 'objectivo', 1, 'end', -10, -2),
  P('changara', 486, 510, 'Changara', 'ponto', 2, 'middle', 0, -4),
  P('furancungo', 635, 179.8, 'Furancungo', 'base', 2, 'middle', 0, 26, [34.1, -14.9]),
  P('zambia_arrow', 213.1, 92.1, 'Da Zâmbia', 'desembarque', 2, 'start', 20, 24, [31.6, -14.4]),
  P('malawi_arrow', 837.5, 74.6, 'Do Malawi', 'desembarque', 2, 'middle', 0, -4, [35.3, -14.3]),
  P('beira_arrow', 905, 591.7, 'Para Beira / Chimoio', 'desembarque', 2, 'end', -10, -2, [35.7, -17.25]),
  P('rhodesia_arrow', 381.9, 582.9, 'Da Rodésia', 'desembarque', 2, 'start', 10, -2, [32.6, -17.2]),
  P('fingoe', 566, 340, 'Fingoé', 'base', 2, 'middle', 0, -4),
  P('bene', 612, 360, 'Bene', 'base', 2, 'start', 10, -2),
  P('chofombo', 432.5, 214.8, 'Chofombo · Capoche', 'objectivo', 1, 'middle', 0, -4, [32.9, -15.1]),
  P('zobue', 694.1, 200.8, 'Zóbuè', 'ponto', 2, 'start', 10, -2, [34.45, -15.02]),
];

const TETE_ROUTES: TheatreMapDef['routes'] = [
  { id: 'r_marosca_tete_wiriyamu', from: 'tete', to: 'wiriyamu', kind: 'ar', phase: 0, via: [{ x: 550, y: 424 }] },
  { id: 'r_marosca_tete_chawola', from: 'tete', to: 'chawola', kind: 'ar', phase: 0, via: [{ x: 538, y: 446 }] },
  { id: 'r_marosca_tete_joawo', from: 'tete', to: 'joawo', kind: 'ar', phase: 0, via: [{ x: 528, y: 388 }] },
  { id: 'r_tete_sector_f_quartel', from: 'tete', to: 'fingoe', kind: 'terra', phase: 0 },
  { id: 'r_tete_sector_f_bene', from: 'tete', to: 'bene', kind: 'terra', phase: 0 },
  { id: 'r_tete_sector_f_furancungo', from: 'tete', to: 'furancungo', kind: 'terra', phase: 0, via: [{ x: 590, y: 324 }, { x: 630, y: 232 }] },
  { id: 'r_tete_sector_f_songo', from: 'tete', to: 'songo', kind: 'terra', phase: 0, via: [{ x: 492, y: 346 }, { x: 442, y: 320 }] },
  { id: 'r_tete_frelimo_zambia', from: 'zambia_arrow', to: 'chofombo', kind: 'terra', phase: 1, via: [{ x: 300, y: 130 }, { x: 368, y: 168 }] },
  { id: 'r_tete_frelimo_chofombo_furancungo', from: 'chofombo', to: 'furancungo', kind: 'terra', phase: 1, via: [{ x: 520, y: 156 }, { x: 580, y: 138 }] },
  { id: 'r_tete_frelimo_malawi_zobue', from: 'malawi_arrow', to: 'zobue', kind: 'terra', phase: 1, via: [{ x: 780, y: 130 }, { x: 742, y: 168 }] },
  { id: 'r_tete_frelimo_zobue_tete', from: 'zobue', to: 'tete', kind: 'terra', phase: 1, via: [{ x: 674, y: 288 }, { x: 614, y: 362 }] },
  { id: 'r_tete_resposta_capoche', from: 'tete', to: 'chofombo', kind: 'terra', phase: 1, via: [{ x: 494, y: 338 }, { x: 464, y: 272 }] },
];

const TETE_ANNOTATIONS: TheatreMapAnnotation[] = [
  { x: 120, y: 170, text: 'ZÂMBIA', kind: 'pais', anchor: 'middle' },
  { x: 770, y: 280, text: 'MALAWI', kind: 'pais', rotate: 82, anchor: 'middle', size: 'sm' },
  { x: 570, y: 606, text: 'RODÉSIA', kind: 'pais', anchor: 'middle' },
  { x: 470, y: 352, text: 'RIO ZAMBEZE', kind: 'rio', rotate: 40, anchor: 'middle', size: 'sm' },
  { x: 212, y: 336, text: 'CAHORA BASSA', kind: 'agua', rotate: 4, anchor: 'middle', size: 'sm' },
  { x: 764, y: 44, text: 'LAGO NIASSA', kind: 'agua', anchor: 'middle', size: 'sm' },
];

/* ------------------------------------------------------------------ */
/* Conacri · noite de 21–22 de novembro de 1970 (ampliação)            */
/* ------------------------------------------------------------------ */

const CONAKRY_LAND =
  'M 540 22 L 978 22 L 978 618 L 700 618 C 686 568 662 522 628 492 C 596 466 548 452 500 448 C 466 452 430 460 396 474 C 356 488 314 498 278 494 C 252 490 240 474 246 458 C 256 438 296 424 350 408 C 404 392 462 372 524 352 C 592 330 660 308 716 288 C 752 274 776 248 766 214 C 754 178 708 144 660 114 C 612 84 568 54 540 22 Z';

const CONAKRY_SHAPES: Shape[] = [
  s(CONAKRY_LAND, 'terra'),
  s(CONAKRY_LAND, 'costa'),
  s('M 78 250 C 90 236 116 232 136 240 C 150 246 152 262 138 272 C 118 284 92 278 82 266 Z', 'terra'),
  s('M 78 250 C 90 236 116 232 136 240 C 150 246 152 262 138 272 C 118 284 92 278 82 266 Z', 'costa'),
  s('M 86 522 C 102 510 132 508 148 520 C 160 532 152 550 130 558 C 104 566 80 554 78 538 C 78 532 82 526 86 522 Z', 'terra'),
  s('M 86 522 C 102 510 132 508 148 520 C 160 532 152 550 130 558 C 104 566 80 554 78 538 C 78 532 82 526 86 522 Z', 'costa'),
  s('M 176 496 C 188 488 206 490 214 500 C 220 510 210 522 194 526 C 178 528 168 518 170 508 Z', 'terra'),
  s('M 176 496 C 188 488 206 490 214 500 C 220 510 210 522 194 526 C 178 528 168 518 170 508 Z', 'costa'),
  s('M 780 148 L 904 190 L 900 204 L 776 162 Z', 'terra'),
  s('M 780 148 L 904 190 L 900 204 L 776 162 Z', 'costa'),
  s('M 420 402 L 748 304', 'estrada'),
  s('M 436 426 L 766 330', 'estrada'),
  s('M 458 448 L 726 380', 'estrada'),
  s('M 500 454 L 690 412', 'estrada'),
  s('M 470 388 L 498 446', 'estrada'),
  s('M 536 366 L 570 456', 'estrada'),
  s('M 602 342 L 638 482', 'estrada'),
  s('M 672 320 L 702 462', 'estrada'),
  s('M 730 298 L 760 430', 'estrada'),
  s('M 802 170 C 776 212 740 258 704 292', 'estrada'),
  s('M 652 322 C 628 336 606 348 588 360', 'estrada'),
  s('M 590 372 C 572 402 558 430 552 454', 'estrada'),
  s('M 378 406 C 420 392 470 380 520 366', 'estrada'),
  s('M 530 444 L 534 488 L 548 488 L 546 440 Z', 'terra'),
  s('M 530 444 L 534 488 M 546 440 L 548 488', 'costa'),
  s('M 566 446 L 570 482 L 584 482 L 582 450 Z', 'terra'),
  s('M 566 446 L 570 482 M 582 450 L 584 482', 'costa'),
  s('M 612 430 L 618 466 L 630 466 L 626 426 Z', 'terra'),
  s('M 612 430 L 618 466 M 626 426 L 630 466', 'costa'),
  s('M 474 486 C 490 500 508 512 526 522 C 550 536 576 544 600 552 C 578 562 548 556 520 544 C 494 532 470 516 450 500 Z', 'mangal'),
];

const CONAKRY_POINTS: TheatreMapPoint[] = [
  P('soga', 112, 270, 'Ilha de Soga', 'base', 2, 'middle', 0, -4),
  P('desembarque', 366, 404, 'Praia do desembarque', 'desembarque', 1, 'middle', 0, -4),
  P('porto', 552, 456, 'Porto', 'objectivo', 1, 'middle', 0, -4),
  P('paigc', 600, 356, 'Sede do PAIGC', 'objectivo', 1, 'middle', 0, -4),
  P('radio', 680, 300, 'Rádio', 'objectivo', 1, 'middle', 0, -4),
  P('aeroporto', 838, 178, 'Aeroporto', 'objectivo', 1, 'middle', 0, -4),
];

const CONAKRY_ROUTES: TheatreMapDef['routes'] = [
  { id: 'r_soga_desembarque', from: 'soga', to: 'desembarque', kind: 'mar', phase: 0, via: [{ x: 190, y: 330 }, { x: 282, y: 372 }] },
  { id: 'r_desembarque_porto', from: 'desembarque', to: 'porto', kind: 'terra', phase: 0, via: [{ x: 448, y: 414 }, { x: 508, y: 438 }] },
  { id: 'r_desembarque_paigc', from: 'desembarque', to: 'paigc', kind: 'terra', phase: 0, via: [{ x: 456, y: 388 }, { x: 530, y: 366 }] },
  { id: 'r_paigc_radio', from: 'paigc', to: 'radio', kind: 'terra', phase: 0, via: [{ x: 640, y: 326 }] },
  { id: 'r_radio_aeroporto', from: 'radio', to: 'aeroporto', kind: 'terra', phase: 0, via: [{ x: 748, y: 250 }] },
];

const CONAKRY_ANNOTATIONS: TheatreMapAnnotation[] = [
  { x: 76, y: 380, text: 'OCEANO ATLÂNTICO', kind: 'agua', rotate: -76, anchor: 'middle', size: 'sm' },
  { x: 132, y: 592, text: 'Îles de Los', kind: 'regiao', anchor: 'middle', size: 'sm' },
  { x: 144, y: 292, text: 'a ~220–300 km NO', kind: 'regiao', anchor: 'start', size: 'sm' },
  { x: 840, y: 226, text: 'Pista', kind: 'regiao', anchor: 'middle', size: 'sm' },
];

/* ------------------------------------------------------------------ */

export const THEATRE_MAPS: Record<string, TheatreMapDef> = {
  guine_como: {
    id: 'guine_como',
    title: 'Guiné · arquipélago de Como (esquema)',
    viewBox: '0 0 1000 640',
    shapes: GUINE_COMO_SHAPES,
    points: GUINE_COMO_POINTS,
    routes: GUINE_COMO_ROUTES,
    cartouche: {
      title: 'Guiné · Ilhas de Como',
      subtitle: 'Teatro de Operações · carta de estado-maior',
      note: 'Esquema · sem escala',
    },
    annotations: GUINE_COMO_ANNOTATIONS,
    layout: { cartouche: 'tl', stamp: 'tr' },
  },
  cabo_delgado: {
    id: 'cabo_delgado',
    title: 'Moçambique · planalto dos Macondes e Tete (esquema)',
    viewBox: '0 0 1000 640',
    shapes: CABO_DELGADO_SHAPES,
    points: CABO_DELGADO_POINTS,
    routes: CABO_DELGADO_ROUTES,
    cartouche: {
      title: 'Moçambique · Cabo Delgado',
      subtitle: 'Teatro de Operações · carta de estado-maior',
      note: 'Esquema · sem escala',
    },
    annotations: CABO_DELGADO_ANNOTATIONS,
    layout: { cartouche: 'tl', stamp: 'tr' },
  },
  conakry: {
    id: 'conakry',
    title: 'Conacri · noite de 21–22 de novembro de 1970 (esquema)',
    viewBox: '0 0 1000 640',
    shapes: CONAKRY_SHAPES,
    points: CONAKRY_POINTS,
    routes: CONAKRY_ROUTES,
    cartouche: {
      title: 'Conacri · 21–22 Nov 1970',
      subtitle: 'Operação Mar Verde · ampliação',
      note: 'Esquema · sem escala',
    },
    annotations: CONAKRY_ANNOTATIONS,
    inset: { x: 14, y: 14, w: 972, h: 612, label: 'Ampliação · Conacri' },
    layout: { cartouche: 'tl', stamp: 'tr' },
  },
  angola_norte: {
    id: 'angola_norte',
    title: 'Angola · Norte e Dembos (esquema)',
    viewBox: '0 0 1000 640',
    shapes: ANGOLA_NORTE_SHAPES,
    points: ANGOLA_NORTE_POINTS,
    routes: ANGOLA_NORTE_ROUTES,
    cartouche: {
      title: 'Angola · Norte e Dembos',
      subtitle: 'Teatro de Operações · carta de estado-maior',
      note: 'Esquema · sem escala',
    },
    annotations: ANGOLA_NORTE_ANNOTATIONS,
    inset: { x: 318, y: 496, w: 372, h: 116, label: 'Extensão sul (esquema)' },
    layout: { cartouche: 'tl', stamp: 'br' },
  },
  guine: {
    id: 'guine',
    title: 'Guiné · sul e corredor do Guileje (esquema)',
    viewBox: '0 0 1000 640',
    shapes: GUINE_SHAPES,
    points: GUINE_POINTS,
    routes: GUINE_ROUTES,
    cartouche: {
      title: 'Guiné · Sul e Guileje',
      subtitle: 'Teatro de Operações · carta de estado-maior',
      note: 'Esquema · sem escala',
    },
    annotations: GUINE_ANNOTATIONS,
    layout: { cartouche: 'tl', stamp: 'br' },
  },
  tete_zambeze: {
    id: 'tete_zambeze',
    title: 'Moçambique · Tete e Zambeze (esquema)',
    viewBox: '0 0 1000 640',
    shapes: TETE_SHAPES,
    points: TETE_POINTS,
    routes: TETE_ROUTES,
    cartouche: {
      title: 'Moçambique · Tete e Zambeze',
      subtitle: 'Teatro de Operações · carta de estado-maior',
      note: 'Esquema · sem escala',
    },
    annotations: TETE_ANNOTATIONS,
    layout: { cartouche: 'bl', stamp: 'tl' },
  },
};

for (const [mapId, def] of Object.entries(THEATRE_MAPS)) {
  def.shapes = def.shapes.map((shape, index) => ({ ...shape, id: `${mapId}_s${index + 1}` }));
}
