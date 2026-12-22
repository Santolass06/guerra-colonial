import { describe, expect, it } from 'vitest';
import { PLACES } from '../src/content/era1961/places';
import { PORTRAITS } from '../src/content/era1961/portraits';
import { PLACE_CREDITS, PORTRAIT_CREDITS } from '../src/content/credits';
import { localizedCreditText } from '../src/ui/creditText';

const PORT_TOKENS = /Fotografia:|domínio público|redimensionada|vista actual|autor desconhecido|autor anónimo|recortada|convertida de TIFF|adaptação sob|vista de \d{4}|carimbo de|agosto|imagem original|sem alterações/;

describe('localized photo credits (EN)', () => {
  it('translates the complete portrait and place credit vocabulary', () => {
    expect(localizedCreditText('Fotografia: Manuel Alves de San Payo · domínio público', 'en')).toBe(
      'Photograph: Manuel Alves de San Payo · public domain',
    );
    expect(localizedCreditText('Fotografia: autor desconhecido · domínio público', 'en')).toBe(
      'Photograph: unknown author · public domain',
    );
    expect(localizedCreditText('Fotografia: autor anónimo · domínio público', 'en')).toBe(
      'Photograph: anonymous author · public domain',
    );
    expect(localizedCreditText('Fotografia: Fredericknoronha · CC BY-SA 4.0 · vista actual', 'en')).toBe(
      'Photograph: Fredericknoronha · CC BY-SA 4.0 · current view',
    );
    expect(localizedCreditText('Fotografia: David Stanley · CC BY 2.0 · vista de 2015', 'en')).toBe(
      'Photograph: David Stanley · CC BY 2.0 · 2015 view',
    );
    expect(localizedCreditText(PLACES['pide-carimbo'].credit, 'en')).toBe(
      'Photograph: Xicodaponte · CC BY-SA 4.0 · exit stamp dated 28 August 1968',
    );
    expect(localizedCreditText(PLACES['pide-carimbo'].changeNote, 'en')).toBe('original image, unmodified');
    expect(localizedCreditText('redimensionada', 'en')).toBe('resized');
    expect(localizedCreditText('recortada e redimensionada', 'en')).toBe('cropped and resized');
    expect(localizedCreditText('redimensionada; adaptação sob a mesma licença', 'en')).toBe(
      'resized; adaptation under the same licence',
    );
    expect(
      localizedCreditText(
        'convertida de TIFF para JPEG, recortada e redimensionada; adaptação sob a mesma licença',
        'en',
      ),
    ).toBe(
      'converted from TIFF to JPEG, cropped and resized; adaptation under the same licence',
    );
  });

  it('leaves Portuguese text untouched and handles empty input', () => {
    const pt = 'Fotografia: autor desconhecido · domínio público';
    expect(localizedCreditText(pt, 'pt')).toBe(pt);
    expect(localizedCreditText('', 'en')).toBe('');
    expect(localizedCreditText(undefined, 'en')).toBe('');
  });

  it('renders every portrait and place photo credit/change note in EN without Portuguese tokens', () => {
    let credits = 0;
    let changes = 0;
    for (const p of Object.values(PORTRAITS)) {
      if (p.illustration) {
        expect(p.credit, `${p.id} illustration credit stays absent`).toBeUndefined();
        continue;
      }
      expect(p.credit, `${p.id} credit`).toBeTruthy();
      credits += 1;
      const en = localizedCreditText(p.credit, 'en');
      expect(en.startsWith('Photograph:'), `${p.id}: ${en}`).toBe(true);
      expect(en, `${p.id}: ${en}`).not.toMatch(PORT_TOKENS);
      if (p.changeNote) {
        changes += 1;
        const changeEn = localizedCreditText(p.changeNote, 'en');
        expect(changeEn, `${p.id} change`).not.toMatch(PORT_TOKENS);
        expect(changeEn, `${p.id} change`).not.toBe(p.changeNote);
      }
    }
    for (const place of Object.values(PLACES)) {
      credits += 1;
      const en = localizedCreditText(place.credit, 'en');
      expect(en.startsWith('Photograph:'), `${place.id}: ${en}`).toBe(true);
      expect(en, `${place.id}: ${en}`).not.toMatch(PORT_TOKENS);
      const changeEn = localizedCreditText(place.changeNote, 'en');
      expect(changeEn, `${place.id} change`).not.toMatch(PORT_TOKENS);
      expect(changeEn, `${place.id} change`).not.toBe(place.changeNote);
      changes += 1;
    }
    expect(credits).toBe(24);
    expect(changes).toBe(18);
  });

  it('keeps the separate EN credits rows free of Portuguese credit tokens', () => {
    for (const row of [...PORTRAIT_CREDITS, ...PLACE_CREDITS]) {
      expect(localizedCreditText(row.credit.en, 'en'), `${row.id} EN credit`).not.toMatch(PORT_TOKENS);
      expect(row.credit.en.startsWith('Photograph:'), `${row.id} EN credit label`).toBe(true);
      if (row.change) {
        expect(localizedCreditText(row.change.en, 'en'), `${row.id} EN change`).not.toMatch(PORT_TOKENS);
      }
    }
  });
});
