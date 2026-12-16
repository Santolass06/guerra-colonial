import { describe, expect, it } from 'vitest';
import {
  EN_BRIEFINGS,
  EN_REQUESTS,
  EN_ROLES,
  briefingInLang,
  requestInLang,
  roleInLang,
  sceneInLang,
} from '../src/content/era1961/en';
import { getBriefing } from '../src/content/era1961/briefings';
import { SCENES } from '../src/content/era1961/scenes';
import { PREC_BRIEFINGS } from '../src/content/era1974/briefings';
import { PREC_REQUESTS } from '../src/content/era1974/requests';
import { createInitialState } from '../src/sim/engine';

function nonEmpty(value: string | undefined, label: string): string {
  expect(typeof value, `missing ${label}`).toBe('string');
  expect(value!.trim().length, `empty ${label}`).toBeGreaterThan(0);
  return value!;
}

describe('i18n PREC (Livro VI, turns 30–34)', () => {
  it('has full EN_BRIEFINGS parity for turns 30–34 and translates them through briefingInLang', () => {
    const state = createInitialState();
    expect(PREC_BRIEFINGS).toHaveLength(5);

    for (let turn = 30; turn <= 34; turn++) {
      const pt = PREC_BRIEFINGS[turn - 30];
      const en = EN_BRIEFINGS[turn];
      expect(en, `missing EN briefing ${turn}`).toBeDefined();
      const e = en!;

      nonEmpty(e.masthead, `briefing ${turn} masthead`);
      const edition = nonEmpty(e.edition, `briefing ${turn} edition`);
      const lead = nonEmpty(e.lead, `briefing ${turn} lead`);
      const sub = nonEmpty(e.sub, `briefing ${turn} sub`);
      nonEmpty(e.memoFrom, `briefing ${turn} memoFrom`);
      nonEmpty(e.memoRole, `briefing ${turn} memoRole`);
      const memoSubject = nonEmpty(e.memoSubject, `briefing ${turn} memoSubject`);

      expect(edition).not.toBe(pt.edition);
      expect(lead).not.toBe(pt.lead);
      expect(sub).not.toBe(pt.sub);
      expect(memoSubject).not.toBe(pt.memoSubject);

      expect(e.items, `briefing ${turn} items`).toBeDefined();
      expect(e.items!).toHaveLength(pt.items.length);
      expect(e.items!).toHaveLength(3);
      e.items!.forEach((item, i) => {
        expect(item.title.trim().length, `briefing ${turn} item ${i} title`).toBeGreaterThan(0);
        expect(item.text.trim().length, `briefing ${turn} item ${i} text`).toBeGreaterThan(20);
        expect(item.text).not.toBe(pt.items[i].text);
      });

      expect(e.memoParagraphs, `briefing ${turn} memoParagraphs`).toBeDefined();
      expect(e.memoParagraphs!).toHaveLength(pt.memoParagraphs.length);
      expect(e.memoParagraphs!).toHaveLength(2);
      e.memoParagraphs!.forEach((p, i) => {
        expect(p.trim().length, `briefing ${turn} memoParagraph ${i}`).toBeGreaterThan(20);
        expect(p).not.toBe(pt.memoParagraphs[i]);
      });

      expect(e.agenda, `briefing ${turn} agenda`).toBeDefined();
      expect(e.agenda!).toHaveLength(pt.agenda.length);
      expect(e.agenda!.length).toBeGreaterThanOrEqual(1);
      e.agenda!.forEach((a, i) => {
        expect(a.trim().length, `briefing ${turn} agenda ${i}`).toBeGreaterThan(4);
        expect(a).not.toBe(pt.agenda[i]);
      });

      const base = getBriefing(state, turn);
      expect(base.lead).toBe(pt.lead);
      const loc = briefingInLang(base, turn, 'en', state.flags);
      expect(loc.translated, `briefingInLang ${turn}`).toBe(true);
      expect(loc.briefing.masthead).toBe(e.masthead);
      expect(loc.briefing.edition).toBe(edition);
      expect(loc.briefing.lead).toBe(lead);
      expect(loc.briefing.sub).toBe(sub);
      expect(loc.briefing.memoSubject).toBe(memoSubject);
      expect(loc.briefing.items).toEqual(e.items);
      expect(loc.briefing.memoParagraphs).toEqual(e.memoParagraphs);
      expect(loc.briefing.agenda).toEqual(e.agenda);
    }
  });

  it('translates all 10 PREC requests, options, consequences and roles', () => {
    expect(PREC_REQUESTS).toHaveLength(10);
    const roles = new Set<string>();

    for (const req of PREC_REQUESTS) {
      const en = EN_REQUESTS[req.id];
      expect(en, `missing EN request ${req.id}`).toBeDefined();
      const e = en!;

      expect(e.title.trim().length, `${req.id} title`).toBeGreaterThan(5);
      expect(e.title).not.toBe(req.title);
      expect(e.summary.trim().length, `${req.id} summary`).toBeGreaterThan(20);
      expect(e.summary).not.toBe(req.summary);

      expect(e.letter, `${req.id} letter`).toHaveLength(req.letter.length);
      e.letter.forEach((p, i) => {
        expect(p.trim().length, `${req.id} letter ${i}`).toBeGreaterThan(20);
        expect(p).not.toBe(req.letter[i]);
      });

      expect(Object.keys(e.options).sort(), `${req.id} option keys`).toEqual(
        req.options.map((o) => o.id).sort(),
      );
      for (const opt of req.options) {
        const eo = e.options[opt.id];
        expect(eo, `${req.id}:${opt.id} option`).toBeDefined();
        expect(eo.label.trim().length, `${req.id}:${opt.id} label`).toBeGreaterThan(5);
        expect(eo.label).not.toBe(opt.label);
        if (opt.consequence) {
          expect(eo.letterTitle?.trim().length, `${req.id}:${opt.id} letterTitle`).toBeGreaterThan(5);
          expect(eo.letterTitle).not.toBe(opt.consequence.letter.title);
          expect(eo.letterParagraphs, `${req.id}:${opt.id} letterParagraphs`).toHaveLength(
            opt.consequence.letter.paragraphs.length,
          );
          eo.letterParagraphs!.forEach((p, i) => {
            expect(p.trim().length, `${req.id}:${opt.id} letterParagraph ${i}`).toBeGreaterThan(20);
            expect(p).not.toBe(opt.consequence!.letter.paragraphs[i]);
          });
          roles.add(opt.consequence.letter.role);
        } else {
          expect(eo.letterTitle).toBeUndefined();
          expect(eo.letterParagraphs).toBeUndefined();
        }
      }
      roles.add(req.role);

      const loc = requestInLang(req, 'en');
      expect(loc.translated, `requestInLang ${req.id}`).toBe(true);
      expect(loc.request.title).toBe(e.title);
      expect(loc.request.summary).toBe(e.summary);
      expect(loc.request.letter).toEqual(e.letter);
      expect(loc.request.role).toBe(roleInLang(req.role, 'en'));
      expect(loc.request.role).not.toBe(req.role);
      expect(loc.request.options.map((o) => o.id).sort()).toEqual(
        req.options.map((o) => o.id).sort(),
      );
      for (const opt of req.options) {
        const locOpt = loc.request.options.find((o) => o.id === opt.id)!;
        const eo = e.options[opt.id];
        expect(locOpt.label).toBe(eo.label);
        if (opt.consequence) {
          expect(locOpt.consequence?.letter.title).toBe(eo.letterTitle);
          expect(locOpt.consequence?.letter.paragraphs).toEqual(eo.letterParagraphs);
          expect(locOpt.consequence?.letter.role).toBe(roleInLang(opt.consequence.letter.role, 'en'));
          expect(locOpt.consequence?.letter.role).not.toBe(opt.consequence.letter.role);
        }
      }
    }

    const expectedRoles = [
      'Associação de retornados das províncias',
      'Chefe do Estado-Maior do Exército',
      'Comandante do COPCON',
      'Ministro dos Negócios Estrangeiros',
      'Pároco no Norte · porta-voz do clero',
      'Presidente da República',
      'Primeiro-Ministro',
      'Secretário-Geral do PS',
    ].sort();
    expect([...roles].sort()).toEqual(expectedRoles);
    for (const role of roles) {
      expect(EN_ROLES[role], `missing EN role ${role}`).toBeDefined();
      expect(EN_ROLES[role].trim().length).toBeGreaterThan(3);
      expect(EN_ROLES[role]).not.toBe(role);
      expect(roleInLang(role, 'en')).toBe(EN_ROLES[role]);
      expect(roleInLang(role, 'pt')).toBe(role);
    }
  });

  it('falls back to Portuguese for an untranslated PREC scene', () => {
    const scene = SCENES.find((s) => s.id === 'p30_junta');
    expect(scene, 'missing PREC scene p30_junta').toBeDefined();
    const loc = sceneInLang(scene!, 'en');
    expect(loc.translated).toBe(false);
    expect(loc.scene.title).toBe(scene!.title);
    expect(loc.scene.blocks).toEqual(scene!.blocks);
  });
});
