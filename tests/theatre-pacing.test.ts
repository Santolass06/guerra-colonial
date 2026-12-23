import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { createInitialState, nextTheatreCue, skipTheatreCues, theatreCueIdentity } from '../src/sim/engine';
import { exposureRiskFor, type OperationProfile } from '../src/sim/theatre';
import type { GameState, OperationProgress, TheatreCue } from '../src/sim/types';
import { I18nProvider } from '../src/i18n';
import { TheatreView } from '../src/ui/TheatreView';

const noop = () => undefined;

function cueAt(profile: OperationProfile, phaseIndex: number): TheatreCue {
  return { opId: profile.opId, sceneId: profile.phases[phaseIndex].sceneId, phaseIndex };
}

function theatreState(profile: OperationProfile, phaseIndexes: number[], guided = false): GameState {
  const base = createInitialState();
  const progress: OperationProgress = {
    opId: profile.opId,
    plan: profile.historicalPlan,
    startedTurn: profile.baselineTurn,
    resolvedTurn: profile.baselineTurn,
    score: 50,
    grade: 'historico',
    alternateHistory: false,
    phaseIndex: profile.phases.length,
    status: 'concluida',
    exposed: false,
    exposureRisk: exposureRiskFor(profile, profile.historicalPlan),
  };
  return {
    ...base,
    phase: 'theatre',
    turn: profile.baselineTurn,
    operationProgress: { [profile.opId]: progress },
    theatreQueue: phaseIndexes.map((index) => cueAt(profile, index)),
    ...(guided ? { guided: true } : {}),
  };
}

function renderTheatre(state: GameState, summaryDefault: boolean): string {
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      lang: 'pt',
      children: createElement(TheatreView, {
        state,
        onNext: noop,
        onSkipAll: noop,
        summaryDefault,
        onOpenTerm: noop,
      }),
    }),
  );
}

function drainManually(state: GameState): GameState {
  let next = state;
  let guard = state.theatreQueue.length + 1;
  while (next.phase === 'theatre' && guard > 0) {
    next = nextTheatreCue(next);
    guard -= 1;
  }
  expect(guard).toBeGreaterThanOrEqual(0);
  expect(next.phase).not.toBe('theatre');
  return next;
}

describe('theatre pacing engine', () => {
  it('drains exactly the same state as manual next-cue consumption', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const state = theatreState(profile, [0, 1]);
    const manual = drainManually(state);
    const skipped = skipTheatreCues(state);
    expect(skipped).toEqual(manual);
    expect(skipped.phase).toBe('briefing');
    expect(skipped.turn).toBe(profile.baselineTurn + 1);
    expect(skipped.theatreQueue).toEqual([]);
  });

  it('preserves non-theatre state and handles an empty theatre queue without looping', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const warroom = { ...theatreState(profile, [0]), phase: 'warroom' as const, theatreQueue: [] };
    expect(skipTheatreCues(warroom)).toEqual(warroom);
    const empty = { ...theatreState(profile, []), theatreQueue: [] };
    expect(skipTheatreCues(empty)).toEqual(drainManually(empty));
  });
});

describe('theatre pacing view', () => {
  it('renders a compact repeat-operation summary with an optional full map and global skip', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const state = theatreState(profile, [0, 1]);
    const full = renderTheatre(state, false);
    const summary = renderTheatre(state, true);
    expect(full).toContain('data-testid="theatre-map"');
    expect(full).not.toContain('data-testid="theatre-op-summary"');
    expect(summary).toContain('data-testid="theatre-op-summary"');
    expect(summary).toContain('data-action="show-full-theatre"');
    expect(summary).toContain('data-testid="skip-all-theatres"');
    expect(summary).not.toContain('data-testid="theatre-map"');
    expect(summary).not.toContain('data-testid="theatre-timeline"');
    expect(renderTheatre(theatreState(profile, [0]), true)).not.toContain('data-testid="skip-all-theatres"');
  });

  it('keeps only the current phase in the default timeline and collapses phase details', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const html = renderTheatre(theatreState(profile, [0, 1]), false);
    expect(html).toContain('data-timeline-phase="tridente_lancamento"');
    expect(html).not.toContain('data-timeline-phase="tridente_retirada"');
    expect(html).toContain('data-testid="theatre-phase-nav"');
    expect(html).toContain('data-testid="theatre-callout-details"');
    expect(html).not.toContain('O grosso do BCav 490 prepara a reembarque');
  });

  it('starts guided cues fully revealed and verified without a beat-click tax', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const html = renderTheatre(theatreState(profile, [0], true), false);
    expect(html).toContain('data-testid="theatre-verification"');
    expect(html).not.toContain('data-action="theatre-next-beat"');
    expect(html).not.toContain('data-action="skip-theatre"');
  });

  it('keeps advance identities stable per queue position and distinct after every transition', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const initial = theatreState(profile, [0, 1]);
    const initialIdentity = theatreCueIdentity(initial);
    expect(theatreCueIdentity(initial)).toBe(initialIdentity);
    const next = nextTheatreCue(initial);
    expect(theatreCueIdentity(next)).not.toBe(initialIdentity);
    expect(theatreCueIdentity({ ...next, turn: next.turn + 1 })).not.toBe(theatreCueIdentity(next));
    const duplicate = theatreState(profile, [0, 0]);
    expect(theatreCueIdentity(nextTheatreCue(duplicate))).not.toBe(theatreCueIdentity(duplicate));
  });
});
