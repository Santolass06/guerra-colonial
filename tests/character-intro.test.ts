import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CODEX } from '../src/content/era1961/codex';
import { sceneInLang } from '../src/content/era1961/en';
import { codexInLang } from '../src/content/era1961/enCodex';
import { PRIVATE_SCENES } from '../src/content/era1961/private';
import { I18nProvider, type Lang } from '../src/i18n';
import { createInitialState } from '../src/sim/engine';
import type { GameState } from '../src/sim/types';
import { CharacterIntro } from '../src/ui/CharacterIntro';
import { BriefingScreen } from '../src/ui/Screens';

const noop = () => undefined;

function render(node: ReactNode, lang: Lang): string {
  return renderToStaticMarkup(createElement(I18nProvider, { lang, children: node }));
}

function textContent(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

describe('character introductions', () => {
  it('marks only the first speeches and preserves intro ids through EN localization', () => {
    const introductions = PRIVATE_SCENES.flatMap((scene) =>
      scene.blocks.filter((block) => block.introEntryId).map((block) => ({ scene: scene.id, entryId: block.introEntryId })),
    );
    expect(introductions).toEqual([
      { scene: 'priv_t0', entryId: 'emilia' },
      { scene: 'priv_t1', entryId: 'guedes' },
    ]);
    for (const sceneId of ['priv_t0', 'priv_t1']) {
      const scene = PRIVATE_SCENES.find((candidate) => candidate.id === sceneId)!;
      const localized = sceneInLang(scene, 'en').scene;
      expect(localized.blocks[1].introEntryId).toBe(scene.blocks[1].introEntryId);
    }
  });

  it('renders localized first-contact cards with portrait, lightbox and Archive action', () => {
    for (const entryId of ['emilia', 'guedes']) {
      const raw = CODEX.find((entry) => entry.id === entryId)!;
      const pt = render(createElement(CharacterIntro, { entryId, onOpenTerm: noop }), 'pt');
      expect(pt).toContain(`data-testid="character-intro" data-entry-id="${entryId}"`);
      expect(pt).toContain(`data-portrait="${entryId}"`);
      expect(pt).toContain('data-testid="portrait-zoom"');
      expect(pt).toContain('zoom-cue');
      expect(pt).toContain('data-testid="character-intro-archive"');
      expect(textContent(pt)).toContain(raw.kicker);
      expect(textContent(pt)).toContain(raw.paragraphs[0]);
      expect(textContent(pt)).toContain('Ver no Arquivo');

      const en = render(createElement(CharacterIntro, { entryId, onOpenTerm: noop }), 'en');
      const localizedResult = codexInLang(raw, 'en');
      const localized = localizedResult.entry;
      expect(localizedResult.translated).toBe(true);
      expect(localized.kicker).not.toBe(raw.kicker);
      expect(localized.paragraphs[0]).not.toBe(raw.paragraphs[0]);
      expect(textContent(en)).toContain(localized.kicker);
      expect(textContent(en)).toContain(localized.paragraphs[0]);
      expect(textContent(en)).toContain('View in Archive');
    }
  });

  it('links every bond name and portrait to the correct Archive entry', () => {
    const state: GameState = { ...createInitialState(), phase: 'briefing', turn: 1 };
    const html = render(createElement(BriefingScreen, { state, onOpenCouncil: noop, onOpenTerm: noop }), 'pt');
    for (const [bondId, archiveId] of [['emilia', 'emilia'], ['guedes', 'guedes'], ['helena', 'secretary'], ['mendes', 'mendes']]) {
      const row = html.match(new RegExp(`<li[^>]*data-bond="${bondId}"[\\s\\S]*?</li>`))?.[0] ?? '';
      expect(row, bondId).toContain(`data-bond-archive="${archiveId}"`);
      expect(row, bondId).toContain(`data-portrait-archive="${archiveId}"`);
      expect(row, bondId).toContain('data-testid="portrait-archive"');
      expect(row, bondId).toContain('class="portrait-archive"');
      expect(row, bondId).toContain('archive-cue');
      expect(row, bondId).not.toContain('zoom-cue');
    }
    const en = render(createElement(BriefingScreen, { state, onOpenCouncil: noop, onOpenTerm: noop }), 'en');
    expect(en).toContain('D. Emília Pais: Archive');
    expect(en).toContain('data-bond-archive="emilia"');
    expect(en).toContain('data-portrait-archive="guedes"');
  });
});
