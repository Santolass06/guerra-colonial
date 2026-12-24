import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '../src/i18n';
import type { OperationCallout, TheatreMapDef } from '../src/sim/theatre';
import { TheatreMapInspector, type TheatreMapSelection } from '../src/ui/TheatreMapInspector';
import { visibleMapSet } from '../src/ui/theatreMapGeometry';

const noop = () => undefined;

const map: TheatreMapDef = {
  id: 'inspector-test',
  title: 'Mapa de teste',
  viewBox: '0 0 1000 640',
  shapes: [],
  points: [
    { id: 'alpha', x: 100, y: 100, label: 'Alpha', kind: 'base' },
    { id: 'bravo', x: 300, y: 200, label: 'Bravo', kind: 'objectivo' },
    { id: 'context', x: 500, y: 300, label: 'Contexto', kind: 'ponto' },
  ],
  routes: [{ id: 'route', from: 'alpha', to: 'bravo', kind: 'terra', phase: 0 }],
};

const visible = visibleMapSet({
  map,
  activePoints: ['alpha', 'bravo'],
  activeRoutes: ['route'],
  contextPoints: ['context'],
});

const callouts: OperationCallout[] = [
  {
    pointId: 'alpha',
    kind: 'terreno',
    textPt: 'Terreno alvo',
    textEn: 'Target terrain',
    sourceRef: 'research/history/operations-dossier.md §3',
  },
  {
    routeId: 'route',
    kind: 'efectivo',
    textPt: 'Coluna em movimento',
    textEn: 'Column moving',
    sourceRef: 'research/history/operations-dossier.md §4',
  },
];

function renderInspector(lang: 'pt' | 'en', selection: TheatreMapSelection | null, view: 'inline' | 'expanded' = 'inline') {
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      lang,
      children: createElement(TheatreMapInspector, {
        map,
        visible,
        callouts,
        selection,
        view,
        onSelect: noop,
        onClose: noop,
      }),
    }),
  );
}

describe('theatre map inspector (SSR)', () => {
  it('lists every visible point and route as a native pressed button', () => {
    const html = renderInspector('pt', null);
    for (const id of ['alpha', 'bravo', 'context']) {
      expect(html).toContain(`data-map-inspect-point="${id}"`);
    }
    expect(html).toContain('data-map-inspect-route="route"');
    expect(html).toContain('Pontos e itinerários');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain('data-testid="theatre-map-selection-inline"');
  });

  it('shows the selected point kind, targeted callout and public source', () => {
    const html = renderInspector('pt', { kind: 'point', id: 'alpha', view: 'inline' });
    expect(html).toContain('data-testid="theatre-map-selection-inline"');
    expect(html).toContain('Alpha');
    expect(html).toContain('Base');
    expect(html).toContain('Em destaque');
    expect(html).toContain('Terreno alvo');
    expect(html).toContain('Dossier de Operações');
    expect(html).toContain('Fechar detalhe');
    expect(html).toMatch(/data-map-inspect-point="alpha"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*data-map-inspect-point="alpha"/);
    expect(html).not.toContain('Coluna em movimento');
  });

  it('shows route endpoints and only route callouts in English', () => {
    const html = renderInspector('en', { kind: 'route', id: 'route', view: 'inline' });
    expect(html).toContain('Alpha → Bravo');
    expect(html).toContain('Land');
    expect(html).toContain('Column moving');
    expect(html).toContain('Operations dossier');
    expect(html).toContain('Close details');
    expect(html).not.toContain('Target terrain');
  });

  it('keeps inline and expanded details isolated and supports context status', () => {
    const inline = renderInspector('pt', { kind: 'point', id: 'context', view: 'expanded' });
    expect(inline).not.toContain('data-testid="theatre-map-selection-inline"');
    const expanded = renderInspector('pt', { kind: 'point', id: 'context', view: 'expanded' }, 'expanded');
    expect(expanded).toContain('data-testid="theatre-map-selection-expanded"');
    expect(expanded).toContain('Contexto');
    expect(expanded).toContain('Ponto · Contexto');
  });

  it('falls back to authored Portuguese when an English callout is blank', () => {
    const original = callouts[0].textEn;
    callouts[0].textEn = '   ';
    try {
      const html = renderInspector('en', { kind: 'point', id: 'alpha', view: 'inline' });
      expect(html).toContain('Terreno alvo');
      expect(html).not.toContain('Target terrain');
    } finally {
      callouts[0].textEn = original;
    }
  });
});
