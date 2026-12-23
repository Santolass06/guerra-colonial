import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { dictionaryEntry, dictionaryKeys } from '../src/i18n';
import { EN_BRIEFINGS, EN_ENDINGS, EN_OPERATIONS, EN_REQUESTS, EN_ROLES, EN_SCENES, EN_SUCCESSORS, briefingInLang, endingInLang, inboxInLang, opInLang, requestInLang, requirementTextInLang, sceneInLang, successorInLang } from '../src/content/era1961/en';
import { SCENES } from '../src/content/era1961/scenes';
import { OPERATIONS, requirementText } from '../src/content/era1961/operations';
import { getEnding, SUCCESSORS } from '../src/content/era1961/endings';
import { getBriefing } from '../src/content/era1961/briefings';
import { requestsForTurn } from '../src/content/era1961/requests';
import type { RequestDef } from '../src/content/era1961/requests';
import type { InboxItem } from '../src/sim/types';
import { createInitialState } from '../src/sim/engine';
import { findUnexpectedLegacy } from '../scripts/qa/orthography-policy';

describe('i18n (PT/EN)', () => {
  it('has a non-empty Portuguese and English string for every key', () => {
    const keys = dictionaryKeys();
    expect(keys.length).toBeGreaterThan(80);
    for (const k of keys) {
      const e = dictionaryEntry(k)!;
      expect(e.pt.trim().length, `pt empty for ${k}`).toBeGreaterThan(0);
      expect(e.en.trim().length, `en empty for ${k}`).toBeGreaterThan(0);
      const sameAllowed = ['tb.menu', 'help.angola', 'set.langPt', 'set.langEn', 'st.title', 'map.lisboa'];
      if (!sameAllowed.includes(k)) expect(e.pt, `untranslated key ${k}`).not.toBe(e.en);
    }
  });

  it('keeps AO90 PT-PT orthography in Portuguese entries and avoids placeholder leaks', () => {
    for (const k of dictionaryKeys()) {
      const e = dictionaryEntry(k)!;
      expect(findUnexpectedLegacy(e.pt, 'src/i18n.tsx'), `spelling outside D26 in pt for ${k}: ${e.pt}`).toEqual([]);
      expect(e.pt).not.toMatch(/\{[a-z]+\}/);
      expect(e.en).not.toMatch(/\{[a-z]+\}/);
    }
  });

  it('is wired through the UI components (no component left outside the provider)', () => {
    const dir = 'src/ui';
    const files = readdirSync(dir).filter((f) => f.endsWith('.tsx') && statSync(join(dir, f)).isFile());
    const users = files.filter((f) => readFileSync(join(dir, f), 'utf8').includes('useI18n'));
    expect(users).toEqual(expect.arrayContaining(['Screens.tsx', 'TopBar.tsx', 'SceneView.tsx', 'WarRoom.tsx', 'ReportView.tsx', 'Archive.tsx']));
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain('I18nProvider');
    expect(app).toContain("lang === 'en' ? 'en' : 'pt-PT'");
  });
});


describe('English narrative layer (phase 2)', () => {
  it('translates every ending and successor completely', () => {
    const state = createInitialState();
    const endingIds = ['abril', 'acordo', 'democracia', 'punho', 'junta'] as const;
    for (const id of endingIds) {
      expect(EN_ENDINGS[id]).toBeDefined();
      const loc = endingInLang(getEnding(id, state), id, 'en');
      expect(loc.translated).toBe(true);
      expect(loc.ending.title).toBe(EN_ENDINGS[id].title);
      expect(loc.ending.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(loc.ending.seeds.length).toBeGreaterThanOrEqual(3);
      for (const p of [...loc.ending.paragraphs, ...loc.ending.seeds]) expect(p.trim().length).toBeGreaterThan(10);
    }
    const succIds = ['caetano', 'moreira', 'nogueira', 'deslandes'] as const;
    for (const id of succIds) {
      expect(EN_SUCCESSORS[id]).toBeDefined();
      const loc = successorInLang(SUCCESSORS[id], id, 'en');
      expect(loc.translated).toBe(true);
      expect(loc.successor.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(loc.successor.seeds.length).toBeGreaterThanOrEqual(3);
      expect(successorInLang(SUCCESSORS[id], id, 'pt').translated).toBe(true);
      expect(successorInLang(SUCCESSORS[id], id, 'pt').successor.paragraphs[0]).toBe(SUCCESSORS[id].paragraphs[0]);
    }
  });

  it('translates every operation card and its requirements', () => {
    for (const op of OPERATIONS) {
      const loc = opInLang(op, 'en');
      expect(loc.translated, `missing EN operation ${op.id}`).toBe(true);
      expect(loc.name).not.toBe(op.name);
      expect(loc.blurb.length).toBeGreaterThan(20);
      expect(loc.note.length).toBeGreaterThan(20);
      const req = requirementTextInLang(op, 'en', requirementText);
      expect(req.length).toBeGreaterThan(3);
      expect(req).not.toMatch(/mil homens|Requer|Mobilidade|Ocupação|Acção|Ação/);
      if (op.requires?.axis) {
        expect(req).toMatch(/Mobility|Occupation|Psychological action/);
      }
      expect(loc.op.id).toBe(op.id);
    }
  });

  it.each(['', '   '])('falls back field-by-field for blank operation copy %j', (blank) => {
    const op = OPERATIONS.find((candidate) => candidate.id === 'op_tridente')!;
    const en = EN_OPERATIONS[op.id];
    const original = { name: en.name, blurb: en.blurb, note: en.note };
    en.name = blank;
    en.blurb = blank;
    en.note = blank;
    try {
      expect(opInLang(op, 'en')).toMatchObject({
        name: op.name,
        blurb: op.blurb,
        note: op.note,
        translated: false,
      });
    } finally {
      en.name = original.name;
      en.blurb = original.blurb;
      en.note = original.note;
    }
  });

  it('translates the prologue scene block-by-block and the opening briefing', () => {
    const scene = SCENES.find((s) => s.id === 'p_santa_maria')!;
    const en = EN_SCENES.p_santa_maria;
    expect(en.blocks).toHaveLength(scene.blocks.length);
    expect(Object.keys(en.choices).sort()).toEqual(scene.choices.map((c) => c.id).sort());
    for (const c of scene.choices) {
      expect(en.choices[c.id].label.length).toBeGreaterThan(10);
      expect(en.choices[c.id].outcome.length).toBeGreaterThan(40);
    }
    const loc = sceneInLang(scene, 'en');
    expect(loc.translated).toBe(true);
    expect(loc.scene.title).toBe('The missing liner');
    expect(loc.scene.blocks[0].text).toContain('telephone rings');
    expect(loc.interlude?.line).toContain('Recife');
    // Untranslated scenes fall back to Portuguese with a flag for the UI notice.
    const other = { ...SCENES.find((s) => s.id === 'priv_t0')!, id: '__untranslated__' };
    const fallback = sceneInLang(other, 'en');
    expect(fallback.translated).toBe(false);
    expect(fallback.scene.title).toBe(other.title);
    expect(sceneInLang(scene, 'pt').translated).toBe(true);

    const b0 = EN_BRIEFINGS[0]!;
    expect(b0.lead).toBe('THE SANTA MARIA IS STILL MISSING');
    expect(b0.items).toHaveLength(3);
    expect(b0.memoParagraphs).toHaveLength(2);
    expect(b0.agenda).toHaveLength(3);
    const state = createInitialState();
    const brief = briefingInLang(getBriefing(state, 0), 0, 'en');
    expect(brief.translated).toBe(true);
    expect(brief.briefing.lead).toBe(b0.lead);
    // Phase 2b: all 30 newspaper briefings are fully translated with complete structured fields.
    for (let turn = 1; turn <= 29; turn++) {
      const en = EN_BRIEFINGS[turn];
      expect(en, `missing EN briefing ${turn}`).toBeDefined();
      const locBrief = briefingInLang(getBriefing(state, turn), turn, 'en', state.flags);
      expect(locBrief.translated).toBe(true);
      expect(locBrief.briefing.edition.length).toBeGreaterThan(10);
      expect(locBrief.briefing.lead.length).toBeGreaterThan(10);
      expect(locBrief.briefing.sub.length).toBeGreaterThan(10);
      expect(locBrief.briefing.items).toHaveLength(3);
      expect(locBrief.briefing.memoParagraphs).toHaveLength(2);
      expect(locBrief.briefing.agenda.length).toBeGreaterThanOrEqual(1);
      expect(locBrief.briefing.lead).not.toBe(getBriefing(state, turn).lead);
      expect(locBrief.briefing.memoSubject).not.toBe(getBriefing(state, turn).memoSubject);
    }
    const outOfRange = getBriefing(state, 1);
    const fallbackBrief = briefingInLang(outOfRange, 99, 'en');
    expect(fallbackBrief.translated).toBe(false);
    expect(fallbackBrief.briefing.lead).toBe(outOfRange.lead);
  });
});


describe('English narrative layer — requests and delayed letters (turn 0)', () => {
  it('translates all seven turn-0 requests, options and delayed letters with key parity', () => {
    const turn0 = requestsForTurn(0);
    expect(turn0).toHaveLength(7);
    for (const req of turn0) {
      const en = EN_REQUESTS[req.id];
      expect(en, `missing EN request ${req.id}`).toBeDefined();
      expect(en.title).not.toBe(req.title);
      expect(en.summary.length).toBeGreaterThan(20);
      expect(en.letter).toHaveLength(req.letter.length);
      const loc = requestInLang(req, 'en');
      expect(loc.translated).toBe(true);
      expect(loc.request.title).toBe(en.title);
      expect(loc.request.letter).toHaveLength(req.letter.length);
      expect(Object.keys(en.options).sort()).toEqual(req.options.map((o) => o.id).sort());
      for (const opt of req.options) {
        const eo = en.options[opt.id];
        expect(eo.label.length).toBeGreaterThan(5);
        if (opt.consequence) {
          expect(eo.letterTitle?.length).toBeGreaterThan(5);
          expect(eo.letterParagraphs, `missing consequence paragraphs ${req.id}:${opt.id}`).toHaveLength(opt.consequence.letter.paragraphs.length);
        }
      }
    }
    expect(Object.keys(EN_ROLES).length).toBeGreaterThanOrEqual(8);
    // Request roles are translated; untranslated requests fall back to Portuguese with the flag.
    const estrada = turn0.find((r) => r.id === 'req_estrada')!;
    const loc = requestInLang(estrada, 'en');
    expect(loc.request.role).toBe('Governor-General of Angola');
    expect(loc.request.options.find((o) => o.id === 'sim')?.consequence?.letter.role).toBe('Governor-General of Angola');
    // Turn 1: both requests translated with complete options and consequence letters.
    const turn1 = requestsForTurn(1);
    expect(turn1).toHaveLength(2);
    for (const req of turn1) {
      const en = EN_REQUESTS[req.id];
      expect(en, `missing EN request ${req.id}`).toBeDefined();
      expect(en.letter).toHaveLength(req.letter.length);
      expect(Object.keys(en.options).sort()).toEqual(req.options.map((o) => o.id).sort());
      for (const opt of req.options) {
        expect(en.options[opt.id].label.length).toBeGreaterThan(5);
        if (opt.consequence) expect(en.options[opt.id].letterParagraphs).toHaveLength(opt.consequence.letter.paragraphs.length);
      }
      expect(requestInLang(req, 'en').translated).toBe(true);
    }
    // Turns 2–29: all requests of 1961–74 translated, including immediate-only ones.
    for (let turn = 2; turn <= 29; turn++) {
      for (const req of requestsForTurn(turn)) {
        const en = EN_REQUESTS[req.id];
        expect(en, `missing EN request ${req.id}`).toBeDefined();
        expect(en.letter).toHaveLength(req.letter.length);
        expect(Object.keys(en.options).sort()).toEqual(req.options.map((o) => o.id).sort());
        for (const opt of req.options) {
          expect(en.options[opt.id].label.length).toBeGreaterThan(5);
          if (opt.consequence) {
            expect(en.options[opt.id].letterTitle?.length).toBeGreaterThan(5);
            expect(en.options[opt.id].letterParagraphs).toHaveLength(opt.consequence.letter.paragraphs.length);
          }
        }
        expect(requestInLang(req, 'en').translated).toBe(true);
      }
    }
    const untranslated: RequestDef = {
      id: 'req_synthetic_untranslated',
      turn: 24,
      kind: 'politica',
      from: 'Synthetic Author',
      role: 'Governador-Geral de Angola',
      portrait: 'tavares',
      title: 'Pergunta sintética sem tradução',
      summary: 'Resumo sintético sem tradução.',
      letter: ['Carta sintética sem tradução.'],
      options: [{ id: 'sim', label: 'Sim', cost: 0 }],
    };
    const fallback = requestInLang(untranslated, 'en');
    expect(fallback.translated).toBe(false);
    expect(fallback.request.title).toBe(untranslated.title);
    expect(fallback.request.letter).toEqual(untranslated.letter);
    expect(requestInLang(untranslated, 'pt').translated).toBe(true);
    expect(requestInLang(estrada, 'pt').request.title).toBe(estrada.title);
  });

  it('translates delayed inbox letters when the request has an English consequence', () => {
    const item: InboxItem = {
      turn: 1,
      requestId: 'req_estrada',
      title: 'A picada de Sanza Pombo está aberta',
      from: 'Álvaro da Silva Tavares',
      role: 'Governador-Geral de Angola',
      portrait: 'tavares',
      paragraphs: ['PT 1', 'PT 2'],
    };
    const loc = inboxInLang(item, 'sim', 'en');
    expect(loc.translated).toBe(true);
    expect(loc.item.title).toBe('The Sanza Pombo track is open');
    expect(loc.item.role).toBe('Governor-General of Angola');
    expect(loc.item.paragraphs).toHaveLength(2);
    expect(loc.item.paragraphs[0]).toContain('Captain Mendes');
    const partial = inboxInLang(item, 'parcial', 'en');
    expect(partial.translated).toBe(true);
    expect(partial.item.title).toBe('The track goes halfway');
    const fallbackItem: InboxItem = { ...item, requestId: 'req_synthetic_untranslated' };
    expect(inboxInLang(fallbackItem, 'sim', 'en').translated).toBe(false);
    expect(inboxInLang(fallbackItem, 'sim', 'en').item.paragraphs).toEqual(item.paragraphs);
    expect(inboxInLang(item, 'sim', 'pt').item.title).toBe(item.title);
    expect(inboxInLang(item, 'sim', 'pt').translated).toBe(true);
  });
});
