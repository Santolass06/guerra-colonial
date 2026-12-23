import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createInitialState } from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { EN_OPERATIONS, requestInLang } from '../src/content/era1961/en';
import { OPERATIONS } from '../src/content/era1961/operations';
import type { GameState } from '../src/sim/types';
import { I18nProvider } from '../src/i18n';
import { WarRoom } from '../src/ui/WarRoom';

const noop = () => undefined;

function render(node: ReturnType<typeof createElement>, lang: 'pt' | 'en' = 'pt'): string {
  return renderToStaticMarkup(createElement(I18nProvider, { lang, children: node }));
}

function stateAt(turn: number): GameState {
  return { ...createInitialState(), phase: 'warroom', turn };
}

function warRoomHtml(turn = 0, lang: 'pt' | 'en' = 'pt'): string {
  return render(createElement(WarRoom, { state: stateAt(turn), onConfirm: noop, onOpenTerm: noop }), lang);
}

describe('WarRoom prototype — two-step semantics', () => {
  it('defaults to step 1 with accessible tab and tabpanel wiring, keeping both steps in the tree', () => {
    const html = warRoomHtml(0);
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Passos do Conselho"');
    const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>/g)].map((m) => m[0]);
    expect(tabs).toHaveLength(2);
    expect(tabs[0]).toContain('id="wr-tab-requests"');
    expect(tabs[0]).toContain('aria-selected="true"');
    expect(tabs[0]).toContain('aria-controls="wr-panel-requests"');
    expect(tabs[0]).toContain('tabindex="0"');
    expect(tabs[0]).toContain('data-testid="wr-step-1"');
    expect(tabs[1]).toContain('id="wr-tab-forces"');
    expect(tabs[1]).toContain('aria-selected="false"');
    expect(tabs[1]).toContain('aria-controls="wr-panel-forces"');
    expect(tabs[1]).toContain('tabindex="-1"');
    expect(tabs[1]).toContain('data-testid="wr-step-2"');

    const step1 = html.match(/<section role="tabpanel" id="wr-panel-requests"[^>]*>/)?.[0] ?? '';
    expect(step1).toContain('aria-labelledby="wr-tab-requests"');
    expect(step1).not.toContain('hidden');
    const step2 = html.match(/<section role="tabpanel" id="wr-panel-forces"[^>]*>/)?.[0] ?? '';
    expect(step2).toContain('aria-labelledby="wr-tab-forces"');
    expect(step2).toContain('hidden=""');

    expect(html).toContain('data-request-card="req_estrada"');
    expect(html).toContain('data-testid="contingent-breakdown"');
    expect(html).toContain('data-testid="wr-next-step"');
    expect(html).toContain('data-testid="wr-prev-step"');
  });

  it('renders the sticky compact summary with live reserves, answered x/y, fit and ops count', () => {
    const html = warRoomHtml(0);
    expect(html).toMatch(/<div class="warroom-summary" role="group" aria-label="Resumo das decisões do trimestre" data-testid="warroom-summary">/);
    expect(html).toMatch(/data-testid="reserves-after" aria-live="polite" aria-atomic="true">[\d\s]+</);
    expect(html).toMatch(/data-testid="sticky-answered">0\/7</);
    expect(html).toMatch(/data-testid="sticky-fit">[A-Za-zÀ-ÿ]+ \(\d+%\)</);
    expect(html).toMatch(/data-testid="sticky-ops">0\/2</);
  });
});

describe('WarRoom prototype — presets', () => {
  it('renders four preset radio cards with Equilibrado active and no custom state by default', () => {
    const html = warRoomHtml(0);
    expect(html).toContain('data-testid="warroom-presets"');
    expect(html).toContain('Predefinições de ramos e doutrina');
    const inputs = [...html.matchAll(/<input type="radio"[^>]*>/g)].map((m) => m[0]);
    expect(inputs).toHaveLength(4);
    const ids = inputs.map((tag) => tag.match(/data-preset="([^"]+)"/)?.[1]);
    expect(ids).toEqual(['equilibrado', 'golpeRapido', 'ocupacaoControlo', 'accaoPsicologica']);
    const checked = inputs.filter((tag) => tag.includes('checked=""'));
    expect(checked).toHaveLength(1);
    expect(checked[0]).toContain('data-preset="equilibrado"');
    expect(html).not.toContain('data-testid="preset-custom"');
    for (const name of ['Equilibrado', 'Golpe rápido', 'Ocupação e controlo', 'Acção psicológica']) {
      expect(html).toContain(name);
    }
  });

  it('renders preset, step and letter copy in English', () => {
    const html = warRoomHtml(0, 'en');
    for (const text of [
      'Branch and doctrine presets',
      'Balanced',
      'Rapid strike',
      'Occupation and control',
      'Psychological action',
      'Read letter',
      'Council steps',
      'Forces and operations',
    ]) {
      expect(html).toContain(text);
    }
    expect(html).not.toContain('Ler carta');
    expect(html).not.toContain('Golpe rápido');
    expect(html).not.toContain('Predefinições de ramos e doutrina');
  });
});

describe('WarRoom prototype — collapsed request letters', () => {
  it('collapses every letter by default behind «Ler carta» while title, summary and options stay visible', () => {
    const html = warRoomHtml(0);
    const details = [...html.matchAll(/<details class="request-letter-details"[^>]*>/g)].map((m) => m[0]);
    expect(details).toHaveLength(7);
    for (const tag of details) expect(tag).not.toContain('open');
    expect(html).toMatch(
      /<details class="request-letter-details" data-testid="request-letter-req_estrada"><summary class="request-letter-summary">Ler carta<\/summary><div class="request-letter">/,
    );
    expect(html).toMatch(/<\/details><div class="request-options"/);
    expect(html).toContain('<h3 class="request-title">A picada entre Uíge e Sanza Pombo</h3>');
    expect(html).toContain('Senhor Presidente, o Norte está cortado por falta de estradas.');
  });

  it('removes the option cost chip only when the label already contains the amount', () => {
    const html = warRoomHtml(0);
    for (const raw of requestsForTurn(0)) {
      const rq = requestInLang(raw, 'pt').request;
      for (const opt of rq.options) {
        const match = html.match(
          new RegExp(`<button[^>]*data-request="${raw.id}" data-option="${opt.id}"[^>]*>([\\s\\S]*?)</button>`),
        );
        expect(match, `${raw.id}/${opt.id}`).toBeTruthy();
        const body = match![1];
        const duplicated = opt.cost > 0 && opt.label.includes(String(opt.cost));
        if (duplicated) {
          expect(body, `${raw.id}/${opt.id} duplicated chip`).not.toContain('<span>');
        } else {
          expect(body, `${raw.id}/${opt.id} chip`).toContain('<span>');
          if (opt.cost > 0) expect(body, `${raw.id}/${opt.id} cost`).toContain(String(opt.cost));
          else expect(body, `${raw.id}/${opt.id} no-cost`).toContain('Sem custo directo');
        }
      }
    }
  });
});

describe('WarRoom prototype — compact mix and Angola panel', () => {
  it('shows a compact allocation summary while fine-tune is closed, with no sliders or resets', () => {
    const html = warRoomHtml(0);
    expect(html).toContain('data-testid="mix-summary"');
    expect(html).not.toContain('data-doctrine-slider');
    expect(html).not.toContain('data-branch-slider');
    expect(html).not.toContain('data-testid="doctrine-reset"');
    expect(html).not.toContain('data-testid="branch-reset"');
    expect(html).toMatch(/data-doctrine="mobilidade">50%</);
    expect(html).toMatch(/data-doctrine="ocupacao">30%</);
    expect(html).toMatch(/data-doctrine="psicossocial">20%</);
    expect(html).toMatch(/data-branch="exercito">50%</);
    expect(html).toMatch(/data-branch="forcaAerea">30%</);
    expect(html).toMatch(/data-branch="fuzileiros">20%</);
    expect(html).toContain('Repartição actual dos esforços');
  });

  it('keeps only equipamento in the Angola panel stats; the theatre summary owns controlo/guerrilha/apoio', () => {
    const html = warRoomHtml(0);
    const angola = html.match(/<section class="panel angola-panel"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(angola).toBeTruthy();
    const stats = angola.match(/<div class="theatre-stats">([\s\S]*?)<\/div>/)?.[1] ?? '';
    expect(stats).toContain('Equipamento');
    expect(stats).not.toContain('Controlo');
    expect(stats).not.toContain('Guerrilha');
    expect(stats).not.toContain('Apoio');
    const summary = html.match(/<section\s+class="panel theatres-summary-panel"[\s\S]*?<\/section>/)?.[0] ?? '';
    expect(summary).toContain('Controlo');
    expect(summary).toContain('Guerrilha');
    expect(summary).toContain('Apoio');
  });
});

describe('WarRoom operation localisation fallback', () => {
  it.each(['', '   '])('renders PT name and blurb for blank EN operation copy %j', (blank) => {
    const op = OPERATIONS.find((candidate) => candidate.id === 'op_tridente')!;
    const en = EN_OPERATIONS[op.id];
    const original = { name: en.name, blurb: en.blurb };
    en.name = blank;
    en.blurb = blank;
    try {
      const html = warRoomHtml(9, 'en');
      expect(html).toContain(`<strong>${op.name}</strong>`);
      expect(html).toContain(`<p>${op.blurb}</p>`);
      expect(html).toContain('data-testid="en-note"');
    } finally {
      en.name = original.name;
      en.blurb = original.blurb;
    }
  });
});

describe('WarRoom prototype — validation errors', () => {
  it('shows the first error and a collapsible list with all remaining errors', () => {
    const html = warRoomHtml(0);
    expect(html).toMatch(/<div class="warn-line warroom-errors" role="status" aria-live="polite" data-testid="wr-errors">/);
    expect(html).toContain('Falta responder ao pedido');
    expect(html).toContain('E mais 6');
    const more = html.match(/<details class="warroom-errors-more">([\s\S]*?)<\/details>/)?.[1] ?? '';
    expect([...more.matchAll(/<li>/g)]).toHaveLength(6);
    expect(html).toMatch(/<button type="button" class="btn-primary btn-large btn-wide" disabled="" data-action="resolve">/);
  });
});
