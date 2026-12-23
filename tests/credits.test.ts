import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { CREDITS, CREDITS_VERSION, PLACE_CREDITS, PORTRAIT_CREDITS, RTP_LINKS, type CreditsCopy } from '../src/content/credits';
import { PORTRAITS } from '../src/content/era1961/portraits';
import { PLACES } from '../src/content/era1961/places';
import { dictionaryEntry } from '../src/i18n';
import { legacyHitsInValue } from '../scripts/qa/orthography-policy';

const PORTRAIT_IDS = [
  'salazar', 'tomas', 'moreira', 'galvao', 'delgado', 'cabral', 'neto', 'roberto', 'moniz',
  'nogueira', 'caetano', 'vassalo', 'deslandes', 'soares', 'otelo', 'calvao', 'kaulza',
];

const shape = (copy: CreditsCopy) =>
  Object.fromEntries(
    Object.entries(copy).map(([k, v]) => [k, Array.isArray(v) ? `array:${v.length}` : 'string']),
  );

describe('credits data (PT/EN)', () => {
  it('lists the 17 distributed portrait photographs with URLs matching portrait metadata', () => {
    expect(PORTRAIT_CREDITS).toHaveLength(17);
    expect(PORTRAIT_CREDITS.map((r) => r.id)).toEqual(PORTRAIT_IDS);
    for (const row of PORTRAIT_CREDITS) {
      const p = PORTRAITS[row.id];
      expect(p, row.id).toBeDefined();
      expect(p.illustration, `${row.id} must be photo-backed`).toBeFalsy();
      expect(row.name.pt).toBe(p.name);
      expect(row.name.en).toBe(p.name);
      expect(row.sourceUrl, `${row.id} sourceUrl parity`).toBe(p.sourceUrl);
      expect(row.licenseUrl, `${row.id} licenseUrl parity`).toBe(p.licenseUrl);
      expect(row.sourceUrl, `${row.id} source URL`).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      if (row.licenseUrl) expect(row.licenseUrl, `${row.id} licence URL`).toMatch(/^https:\/\//);
      expect(row.credit.pt.startsWith(p.credit!), `${row.id} PT credit starts with portrait credit`).toBe(true);
      expect(row.credit.pt.startsWith('Fotografia:'), `${row.id} PT credit label`).toBe(true);
      expect(row.credit.en.startsWith('Photograph:'), `${row.id} EN credit label`).toBe(true);
      if (p.changeNote) {
        expect(row.change, `${row.id} change copy`).toBeDefined();
        expect(row.change!.pt.startsWith(p.changeNote), `${row.id} PT change starts with portrait note`).toBe(true);
        expect(row.change!.en.length, `${row.id} EN change`).toBeGreaterThan(0);
      }
    }
    for (const id of ['liborio', 'tavares', 'schulz', 'costagomes', 'eanes', 'spinola']) {
      expect(PORTRAIT_IDS).not.toContain(id);
      expect(PORTRAIT_CREDITS.some((r) => r.id === id)).toBe(false);
    }
    for (const id of ['salazar', 'tomas', 'galvao', 'delgado', 'cabral']) {
      expect(PORTRAIT_CREDITS.find((r) => r.id === id)!.licenseUrl, `${id} pending licence stays absent`).toBeUndefined();
    }
  });

  it('lists the 6 place and archival document photographs with URLs matching metadata', () => {
    expect(PLACE_CREDITS).toHaveLength(6);
    expect(PLACE_CREDITS.map((r) => r.id).sort()).toEqual(Object.keys(PLACES).sort());
    for (const row of PLACE_CREDITS) {
      const place = PLACES[row.id];
      expect(row.sourceUrl, `${row.id} sourceUrl parity`).toBe(place.sourceUrl);
      expect(row.licenseUrl, `${row.id} licenseUrl parity`).toBe(place.licenseUrl);
      expect(row.sourceUrl, `${row.id} source URL`).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(row.credit.pt.startsWith(place.credit), `${row.id} PT credit starts with place credit`).toBe(true);
      expect(row.credit.en.startsWith('Photograph:'), `${row.id} EN credit label`).toBe(true);
      expect(row.change, `${row.id} change copy`).toBeDefined();
      expect(row.change!.pt.startsWith(place.changeNote!), `${row.id} PT change stays in sync`).toBe(true);
    }
    expect(PLACE_CREDITS.find((r) => r.id === 'bissau')!.licenseUrl).toBeUndefined();
  });

  it('includes CC BY-SA adaptation notes and preserves the unmodified PIDE document terms', () => {
    const shareAlike = [...PORTRAIT_CREDITS, ...PLACE_CREDITS].filter((r) => r.credit.en.includes('CC BY-SA'));
    expect(shareAlike.map((r) => r.id).sort()).toEqual(['goa', 'otelo', 'pide-carimbo', 'roberto', 'soares']);
    for (const row of shareAlike) {
      expect(row.licenseUrl, `${row.id} licence URL`).toMatch(/by-sa/);
      if (row.id === 'pide-carimbo') {
        expect(row.change?.pt).toBe('imagem original, sem alterações');
        expect(row.change?.en).toBe('original image, unmodified');
      } else {
        expect(row.change?.pt, `${row.id} PT adaptation note`).toMatch(/adaptação sob a mesma licença/);
        expect(row.change?.en, `${row.id} EN adaptation note`).toMatch(/adaptation under the same/);
      }
    }
  });

  it('keeps PT and EN copy in parity with every required section present', () => {
    expect(shape(CREDITS.pt)).toEqual(shape(CREDITS.en));
    for (const lang of ['pt', 'en'] as const) {
      const copy = CREDITS[lang];
      for (const [key, value] of Object.entries(copy)) {
        if (typeof value === 'string') {
          expect(value.trim().length, `${lang}.${key} empty`).toBeGreaterThan(0);
        } else {
          expect(value.length, `${lang}.${key} list`).toBeGreaterThan(0);
          for (const item of value) expect(item.trim().length, `${lang}.${key} item`).toBeGreaterThan(0);
        }
      }
      expect(copy.team).toHaveLength(13);
      expect(copy.accessibility.length).toBeGreaterThanOrEqual(8);
      expect(copy.publisherValue).toContain('André Santos (CEO)');
      expect(copy.noticesText).toContain('THIRD-PARTY-NOTICES.md');
      expect(copy.contactFull).toContain('THIRD-PARTY-NOTICES.md');
      expect(copy.accessibilityHeading.length).toBeGreaterThan(3);
      expect(copy.contactHeading.length).toBeGreaterThan(3);
      expect(copy.disclaimer.length).toBeGreaterThan(200);
    }
    expect(CREDITS.pt.title).toBe('Créditos');
    expect(CREDITS.en.title).toBe('Credits');
    expect(CREDITS.pt.teamHeading).toBe('Equipa (funções)');
    expect(CREDITS.en.teamHeading).toBe('Team (roles)');
    expect(CREDITS.pt.photosHeading).toBe('Fotografias históricas');
    expect(CREDITS.en.photosHeading).toBe('Historical photographs');
    expect(CREDITS.pt.illustrationsHeading).toBe('Ilustrações originais');
    expect(CREDITS.en.illustrationsHeading).toBe('Original illustrations');
    expect(CREDITS.pt.placesHeading).toBe('Fotografias de lugares');
    expect(CREDITS.en.placesHeading).toBe('Place photographs');
    expect(CREDITS.pt.fontsHeading).toBe('Tipos de letra e bibliotecas de código aberto');
    expect(CREDITS.en.fontsHeading).toBe('Fonts and open-source software');
    expect(CREDITS.pt.rtpHeading).toBe('Fontes externas creditadas (RTP)');
    expect(CREDITS.en.rtpHeading).toBe('Credited external references (RTP)');
    expect(CREDITS.pt.disclaimerHeading).toBe('Aviso histórico');
    expect(CREDITS.en.disclaimerHeading).toBe('Historical disclaimer');
    expect(CREDITS.pt.accessibilityHeading).toBe('Acessibilidade');
    expect(CREDITS.en.accessibilityHeading).toBe('Accessibility');
    expect(CREDITS.pt.contactHeading).toBe('Contacto e ligações');
    expect(CREDITS.en.contactHeading).toBe('Contact and links');
    expect(CREDITS.pt.illustrationsNoCredit).toContain('Não têm crédito de fotógrafo');
    expect(CREDITS.en.illustrationsNoCredit).toContain('no photographer credit');
    expect(CREDITS.pt.disclaimer).toContain('ficção histórica');
    expect(CREDITS.en.disclaimer).toContain('historical fiction');
    for (const lang of ['pt', 'en'] as const) {
      const copy = CREDITS[lang];
      expect(copy.contactWebsite).not.toMatch(/\[|a confirmar|to be confirmed/i);
      expect(copy.contactEmail).not.toMatch(/\[|a confirmar|to be confirmed/i);
      expect(copy.contactWebsite).toContain('github.com/Santolass06/guerra-colonial');
      expect(copy.contactEmail).toContain('github.com/Santolass06/guerra-colonial/issues');
      const offlineLine = copy.accessibility.find((line) => /sem conta|no account/i.test(line));
      expect(offlineLine, `${lang} offline/account accessibility line`).toBeDefined();
      expect(offlineLine).toContain(lang === 'pt' ? 'versões para computador e Android' : 'desktop and Android builds');
      expect(offlineLine).not.toMatch(/^Monojogador offline|^Offline single-player/);
    }
    expect(CREDITS.pt.rtpNoMedia).toContain('Nenhum vídeo');
    expect(CREDITS.en.rtpNoMedia).toContain('No RTP video');
  });

  it('avoids internal author strings, policy-breaking spellings and RTP media embeds', () => {
    expect(JSON.stringify(CREDITS)).not.toMatch(/Studio Director/i);
    expect(legacyHitsInValue(CREDITS.pt, 'src/content/credits.ts')).toEqual([]);
    expect(CREDITS_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(RTP_LINKS).toHaveLength(5);
    for (const link of RTP_LINKS) {
      expect(link.url).toMatch(/^https:\/\/[a-z.]*rtp\.pt\//);
      expect(link.url).not.toMatch(/\.(mp4|webm|mp3|wav|m3u8|jpg|jpeg|png|webp|svg|gif)(\?|$)/i);
      expect(link.label.pt.length).toBeGreaterThan(3);
      expect(link.label.en.length).toBeGreaterThan(3);
    }
  });

  it('ships the notices source file and i18n keys for the modal and credit links', () => {
    const notices = readFileSync('THIRD-PARTY-NOTICES.md', 'utf8');
    expect(notices).toContain('Third-party notices');
    expect(notices).toContain('MIT License');
    expect(notices).toContain('SIL Open Font License');
    expect(notices).toContain('Historical portrait photographs (17 distributed)');
    const viteConfig = readFileSync('vite.config.ts', 'utf8');
    expect(viteConfig).toContain('third-party-notices.txt');
    expect(viteConfig).toContain('THIRD-PARTY-NOTICES.md');
    for (const key of [
      'st.credits', 'credits.open', 'credits.close', 'credits.source', 'credits.licence',
      'credits.sourceAria', 'credits.licenceAria', 'credits.newTab', 'credits.noticesLink',
      'credits.version', 'credits.helpNote',
    ]) {
      const entry = dictionaryEntry(key);
      expect(entry, `missing i18n key ${key}`).toBeDefined();
      expect(entry!.pt.trim().length, `${key} pt`).toBeGreaterThan(0);
      expect(entry!.en.trim().length, `${key} en`).toBeGreaterThan(0);
      expect(entry!.pt, `${key} untranslated`).not.toBe(entry!.en);
    }
  });

  it('lists exactly the shipped illus_* SVG filenames in notices §5', () => {
    const notices = readFileSync('THIRD-PARTY-NOTICES.md', 'utf8');
    const start = notices.indexOf('## 5. Original artwork');
    const end = notices.indexOf('## 6. Credited external references');
    expect(start, 'notices §5 heading').toBeGreaterThanOrEqual(0);
    expect(end, 'notices §6 heading').toBeGreaterThan(start);
    const section = notices.slice(start, end);
    const filesLine = section.split('\n').find((l) => l.includes('Files:') && l.includes('illus_'));
    expect(filesLine, 'notices §5 Files: list line').toBeDefined();
    const listed = [...filesLine!.matchAll(/illus_([a-z0-9-]+)/gi)].map((m) => `illus_${m[1].toLowerCase()}.svg`);
    const shipped = readdirSync('public/portraits').filter((f) => /^illus_[a-z0-9-]+\.svg$/i.test(f));
    expect(new Set(listed).size, 'duplicate filename in notices §5 Files: list').toBe(listed.length);
    expect([...listed].sort()).toEqual([...shipped].sort());
  });
});
