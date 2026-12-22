export interface PlaceDef {
  id: string;
  name: string;
  src: string;
  credit: string;
  sourceUrl?: string;
  licenseUrl?: string;
  changeNote?: string;
}

/** Freely licensed place photographs. Credit is always shown; modern photos are labelled as such. */
export const PLACES: Record<string, PlaceDef> = {
  lisboa: {
    id: 'lisboa',
    name: 'Lisboa — Praça do Comércio e Baixa',
    src: '/places/lisboa.jpg',
    credit: 'Fotografia: Deensel · CC BY 2.0 · vista actual',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Pra%C3%A7a_do_Com%C3%A9rcio_and_Baixa_Pombalina_(cropped_and_retouched).jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    changeNote: 'redimensionada',
  },
  luanda: {
    id: 'luanda',
    name: 'Luanda — baía e cidade',
    src: '/places/luanda.jpg',
    credit: 'Fotografia: David Stanley · CC BY 2.0 · vista de 2015',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Luanda_Skyline_-_Angola_2015.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    changeNote: 'redimensionada',
  },
  goa: {
    id: 'goa',
    name: 'Goa — Panaji (Nova Goa), vista da cidade',
    src: '/places/goa.jpg',
    credit: 'Fotografia: Fredericknoronha · CC BY-SA 4.0 · vista actual',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Goa,_India._A_view_of_Panjim.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    changeNote: 'redimensionada; adaptação sob a mesma licença',
  },
  bissau: {
    id: 'bissau',
    name: 'Bissau — cidade, junto ao rio Geba',
    src: '/places/bissau.jpg',
    credit: 'Fotografia: VOA Português · domínio público · vista de 2014',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Cidade_de_Bissau,_por_altura_das_Elei%C3%A7%C3%B5es_Gerais_de_13_de_Abril_de_2014.jpg',
    changeNote: 'redimensionada',
  },
  maputo: {
    id: 'maputo',
    name: 'Maputo (Lourenço Marques) — baía e cidade',
    src: '/places/maputo.jpg',
    credit: 'Fotografia: Andrew Moir · CC BY 2.0 · vista actual',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Maputo_skyline_from_cruiseship_East_Africa_-_Flickr_-_moron_noodle.jpg',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    changeNote: 'redimensionada',
  },
  'pide-carimbo': {
    id: 'pide-carimbo',
    name: "PIDE — carimbo de saída, Barca d'Alva",
    src: '/places/pide-carimbo.png',
    credit: "Fotografia: Xicodaponte · CC BY-SA 4.0 · carimbo de 28 de agosto de 1968",
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Carimbo_PIDE.png',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    changeNote: 'imagem original, sem alterações',
  },
};

/** Codex entries that show a place photograph. */
export const CODEX_PLACES: Record<string, string> = {
  abrilada: 'lisboa',
  'estado-novo': 'lisboa',
  marco: 'luanda',
  goa: 'goa',
  guine: 'bissau',
  mocambique: 'maputo',
  pide: 'pide-carimbo',
};
