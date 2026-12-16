export interface PlaceDef {
  id: string;
  name: string;
  src: string;
  credit: string;
}

/** Freely licensed place photographs. Credit is always shown; modern photos are labelled as such. */
export const PLACES: Record<string, PlaceDef> = {
  lisboa: {
    id: 'lisboa',
    name: 'Lisboa — Praça do Comércio e Baixa',
    src: '/places/lisboa.jpg',
    credit: 'Fotografia: Deensel · CC BY 2.0 · vista actual',
  },
  luanda: {
    id: 'luanda',
    name: 'Luanda — baía e cidade',
    src: '/places/luanda.jpg',
    credit: 'Fotografia: David Stanley · CC BY 2.0 · vista de 2015',
  },
  goa: {
    id: 'goa',
    name: 'Goa — Panaji (Nova Goa), vista da cidade',
    src: '/places/goa.jpg',
    credit: 'Fotografia: Fredericknoronha · CC BY-SA 4.0 · vista actual',
  },
  bissau: {
    id: 'bissau',
    name: 'Bissau — cidade, junto ao rio Geba',
    src: '/places/bissau.jpg',
    credit: 'Fotografia: VOA Português · domínio público · vista de 2014',
  },
  maputo: {
    id: 'maputo',
    name: 'Maputo (Lourenço Marques) — baía e cidade',
    src: '/places/maputo.jpg',
    credit: 'Fotografia: Andrew Moir · CC BY 2.0 · vista actual',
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
};
