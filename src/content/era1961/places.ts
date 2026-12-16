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
};

/** Codex entries that show a place photograph. */
export const CODEX_PLACES: Record<string, string> = {
  abrilada: 'lisboa',
  'estado-novo': 'lisboa',
  marco: 'luanda',
};
