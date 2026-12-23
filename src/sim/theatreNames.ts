import type { Lang } from '../i18n';
import type { TheatreId } from './types';

export const GUINEA_BISSAU_NAME_TURN = 29;

export function theatreNameForTurn(id: TheatreId, lang: Lang, turn: number): string {
  if (id === 'angola') return 'Angola';
  if (id === 'guine') {
    if (turn >= GUINEA_BISSAU_NAME_TURN) return lang === 'en' ? 'Guinea-Bissau' : 'Guiné-Bissau';
    return lang === 'en' ? 'Guinea' : 'Guiné';
  }
  return lang === 'en' ? 'Mozambique' : 'Moçambique';
}
