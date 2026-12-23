import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '../src/i18n';
import { EN_OPERATIONS } from '../src/content/era1961/en';
import { theatreProfileFor } from '../src/content/era1961/theatre';
import { createInitialState, guidedOrdersFor, validateOrders } from '../src/sim/engine';
import { deriveStrategicMap } from '../src/sim/strategicMap';
import type { GameState, OperationProgress } from '../src/sim/types';
import { OPERATIONS } from '../src/content/era1961/operations';
import { BriefingScreen } from '../src/ui/Screens';
import { GuidedCouncil } from '../src/ui/GuidedCouncil';
import { StrategicMap } from '../src/ui/StrategicMap';
import { ViewRail } from '../src/ui/ViewRail';
import { Journal } from '../src/ui/Journal';

const noop = () => undefined;

function operationState(): GameState {
  const profile = theatreProfileFor('op_norte')!;
  const progress: OperationProgress = {
    opId: profile.opId,
    plan: profile.historicalPlan,
    startedTurn: 12,
    resolvedTurn: 12,
    score: 50,
    grade: 'historico',
    alternateHistory: false,
    phaseIndex: 1,
    status: 'emCurso',
    exposed: false,
    exposureRisk: 0,
  };
  return {
    ...createInitialState(),
    phase: 'briefing',
    turn: 12,
    operationProgress: { [profile.opId]: progress },
  };
}

function guidedOperationState(): GameState {
  const base = createInitialState();
  const state: GameState = {
    ...base,
    phase: 'warroom',
    turn: 1,
    guided: true,
    theatres: {
      ...base.theatres,
      angola: { ...base.theatres.angola, tropas: 20 },
    },
  };
  expect(validateOrders(state, guidedOrdersFor(state))).toEqual([]);
  return state;
}

function renderEn(node: ReactNode): string {
  return renderToStaticMarkup(createElement(I18nProvider, { lang: 'en', children: node }));
}

function withBlankOperationField(field: 'name' | 'blurb' | 'note', blank: string, run: () => void): void {
  const entry = EN_OPERATIONS.op_norte;
  const original = entry[field];
  entry[field] = blank;
  try {
    run();
  } finally {
    entry[field] = original;
  }
}

function withBlankOperationName(blank: string, run: () => void): void {
  withBlankOperationField('name', blank, run);
}

function briefing(state: GameState): ReactNode {
  return createElement(BriefingScreen, { state, onOpenCouncil: noop, onOpenTerm: noop });
}

function rail(state: GameState): ReactNode {
  return createElement(ViewRail, { state, onOpenJournal: noop });
}

function journal(state: GameState): ReactNode {
  return createElement(Journal, { state, onClose: noop });
}

function guidedCouncil(state: GameState): ReactNode {
  return createElement(GuidedCouncil, { state, onConfirm: noop });
}

describe('operation name fallback disclosure', () => {
  it.each(['', '   '])('exposes model metadata and a visible StrategicMap notice for blank EN name %j', (blank) => {
    withBlankOperationName(blank, () => {
      const profile = theatreProfileFor('op_norte')!;
      const model = deriveStrategicMap(operationState());
      const summary = model.theatres.angola.operations.find((op) => op.opId === profile.opId)!;
      expect(summary.nameEn).toBe(profile.name);
      expect(summary.nameEnFallback).toBe(true);
      expect(model.operationNameFallback).toBe(true);
      const html = renderEn(createElement(StrategicMap, { model, idPrefix: 'fallback', variant: 'expanded' }));
      expect(html).toContain(profile.name);
      expect(html).toContain('data-testid="en-note"');
    });
  });

  it.each(['', '   '])('shows the PT operation name and notice in Briefing for blank EN name %j', (blank) => {
    withBlankOperationName(blank, () => {
      const profile = theatreProfileFor('op_norte')!;
      const html = renderEn(briefing(operationState()));
      expect(html).toContain(profile.name);
      expect(html).toContain('Some auxiliary side-panel text remains in Portuguese.');
      expect(html).toContain('data-testid="en-note"');
    });
  });

  it.each(['', '   '])('shows the PT operation name and notice in ViewRail for blank EN name %j', (blank) => {
    withBlankOperationName(blank, () => {
      const profile = theatreProfileFor('op_norte')!;
      const html = renderEn(rail(operationState()));
      expect(html).toContain(profile.name);
      expect(html).toContain('data-testid="en-note"');
    });
  });

  it.each(['', '   '])('shows the PT operation name and notice in Journal for blank EN name %j', (blank) => {
    withBlankOperationName(blank, () => {
      const profile = theatreProfileFor('op_norte')!;
      const html = renderEn(journal(operationState()));
      expect(html).toContain(profile.name);
      expect(html).toContain('data-testid="en-note"');
    });
  });

  it.each(['', '   '])('shows the PT operation name and notice in GuidedCouncil for blank EN name %j', (blank) => {
    withBlankOperationName(blank, () => {
      const operation = OPERATIONS.find((op) => op.id === 'op_norte')!;
      const html = renderEn(guidedCouncil(guidedOperationState()));
      expect(html).toContain(operation.name);
      expect(html).toContain('data-testid="en-note"');
    });
  });

  it('shows the PT operation blurb and notice in GuidedCouncil when only that EN field is blank', () => {
    withBlankOperationField('blurb', '   ', () => {
      const operation = OPERATIONS.find((op) => op.id === 'op_norte')!;
      const html = renderEn(guidedCouncil(guidedOperationState()));
      expect(html).toContain(operation.blurb);
      expect(html).toContain('data-testid="en-note"');
    });
  });

  it('keeps operation fallback notices absent when the EN name is complete', () => {
    const state = operationState();
    const model = deriveStrategicMap(state);
    expect(model.operationNameFallback).toBe(false);
    const map = renderEn(createElement(StrategicMap, { model, idPrefix: 'complete', variant: 'expanded' }));
    expect(map).not.toContain('data-testid="en-note"');
    expect(renderEn(rail(state))).not.toContain('data-testid="en-note"');
    expect(renderEn(journal(state))).not.toContain('data-testid="en-note"');
    const guided = renderEn(guidedCouncil(guidedOperationState()));
    expect(guided).toContain(EN_OPERATIONS.op_norte.name);
    expect(guided).not.toContain('data-testid="en-note"');
  });
});
