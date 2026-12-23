import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '../src/i18n';
import { afterReport, createInitialState, emptyOrders, nextTheatreCue, resolveTurn } from '../src/sim/engine';
import {
  exposureRiskFor,
  outcomeTextFor,
  progressLineFor,
  sceneBlocksFor,
  type OperationProfile,
} from '../src/sim/theatre';
import type { GameState, OperationProgress, SceneBlock } from '../src/sim/types';
import { requestsForTurn } from '../src/content/era1961/requests';
import { THEATRE_PROFILES, theatreMapFor } from '../src/content/era1961/theatre';
import { EN_THEATRE, EN_THEATRE_MAPS, EN_THEATRE_ROLES } from '../src/content/era1961/theatre/en';
import { theatreMapInLang, theatreProfileInLang } from '../src/content/era1961/enTheatre';
import { TheatreView, theatreLiveMessageForState } from '../src/ui/TheatreView';

const noop = () => undefined;

function stateFor(profile: OperationProfile, phaseIndex: number, exposed: boolean): GameState {
  const phase = profile.phases[phaseIndex];
  const progress: OperationProgress = {
    opId: profile.opId,
    plan: profile.historicalPlan,
    startedTurn: profile.baselineTurn,
    resolvedTurn: profile.baselineTurn,
    score: 50,
    grade: 'historico',
    alternateHistory: false,
    phaseIndex: phaseIndex + 1,
    status: phaseIndex === profile.phases.length - 1 && exposed ? 'concluida' : 'emCurso',
    exposed,
    exposureRisk: exposureRiskFor(profile, profile.historicalPlan),
  };
  return {
    ...createInitialState(),
    phase: 'theatre',
    turn: profile.baselineTurn,
    guided: true,
    operationProgress: { [profile.opId]: progress },
    theatreQueue: [{ opId: profile.opId, sceneId: phase.sceneId, phaseIndex }],
  };
}

function renderTheatre(state: GameState, lang: 'pt' | 'en', summaryDefault = false): string {
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      lang,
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

function renderEn(state: GameState, summaryDefault = false): string {
  return renderTheatre(state, 'en', summaryDefault);
}

function blockEn(opId: string, sceneId: string, block: SceneBlock): string {
  const entry = EN_THEATRE[opId].scenes?.[sceneId]?.blocks?.[block.text];
  if (typeof entry !== 'string') throw new Error(`Missing string EN block for ${opId}/${sceneId}`);
  return entry;
}

function htmlText(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');
}

function expectBlock(html: string, opId: string, sceneId: string, block: SceneBlock): void {
  expect(htmlText(html)).toContain(blockEn(opId, sceneId, block));
}

function expectTranslatedShell(html: string): void {
  expect(html).not.toContain('data-testid="en-note"');
  expect(html).not.toContain('Some Theatre of Operations text has not yet been translated');
}

describe('TheatreView EN render flows', () => {
  it('renders the public Viriato phase, outcome, blocks, roles and map in English', () => {
    const profile = THEATRE_PROFILES.op_norte;
    const phase = profile.phases[1];
    const scene = profile.scenes[phase.sceneId];
    const en = EN_THEATRE[profile.opId];
    const enPhase = en.phases?.[phase.id];
    const enScene = en.scenes?.[scene.id];
    const html = renderEn(stateFor(profile, 1, true));
    const first = scene.blocks[0];
    const document = scene.blocks.find((block) => block.kind === 'document')!;
    const speech = scene.blocks.find((block) => block.kind === 'speech' && block.role)!;

    expectTranslatedShell(html);
    expect(html).toContain(enScene?.title);
    expect(html).toContain(enPhase?.progress?.historico);
    expect(html).toContain(en.outcomes?.historico?.title);
    expect(html).toContain(en.outcomes?.historico?.outcome);
    expectBlock(html, profile.opId, scene.id, first);
    expectBlock(html, profile.opId, scene.id, document);
    expect(html).toContain(EN_THEATRE_ROLES[speech.role!]);
    expect(html).toContain(EN_THEATRE_MAPS[profile.mapId].title);
    expect(html).toContain('ATLANTIC OCEAN');
    expect(html).not.toContain(scene.title);
    expect(html).not.toContain(phase.progress.historico);
    expect(htmlText(html)).not.toContain(first.text);
  });

  it('renders the current-phase public summary without the obsolete PT notice', () => {
    const profile = THEATRE_PROFILES.op_norte;
    const phase = profile.phases[1];
    const scene = profile.scenes[phase.sceneId];
    const en = EN_THEATRE[profile.opId];
    const html = renderEn(stateFor(profile, 1, true), true);

    expectTranslatedShell(html);
    expect(html).toContain('data-testid="theatre-op-summary"');
    expect(html).toContain(en.scenes?.[scene.id]?.title);
    expect(html).toContain(en.phases?.[phase.id]?.progress?.historico);
    expect(html).toContain(en.outcomes?.historico?.outcome);
    expect(html).toContain('Show phase map');
    expect(html).not.toContain(scene.title);
    expect(html).not.toContain(phase.progress.historico);
  });

  it('keeps Mar Verde hidden narration and progress in their English hidden variants', () => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const phase = profile.phases[0];
    const scene = profile.scenes[phase.sceneId];
    const en = EN_THEATRE[profile.opId];
    const selected = sceneBlocksFor(profile, scene, false, 'historico');
    const html = renderEn(stateFor(profile, 0, false));

    expect(selected.length).toBeGreaterThan(0);
    expectTranslatedShell(html);
    expect(html).toContain(en.phases?.[phase.id]?.progressHidden?.historico);
    expectBlock(html, profile.opId, scene.id, selected[0]);
    expect(html).toContain('Cover held');
    expect(html).toContain(EN_THEATRE_MAPS[profile.mapId].title);
    expect(html).not.toContain(en.phases?.[phase.id]?.progress?.historico);
    expect(htmlText(html)).not.toContain(selected[0].text);
  });

  it('renders Mar Verde exposed narration, outcome and cover story in English', () => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const phase = profile.phases[1];
    const scene = profile.scenes[phase.sceneId];
    const en = EN_THEATRE[profile.opId];
    const selected = sceneBlocksFor(profile, scene, true, 'historico');
    const html = renderEn(stateFor(profile, 1, true));

    expect(selected.length).toBeGreaterThan(0);
    expectTranslatedShell(html);
    expect(html).toContain(en.phases?.[phase.id]?.progress?.historico);
    expect(html).toContain(en.outcomes?.historico?.outcome);
    expect(html).toContain(en.coverStory);
    expectBlock(html, profile.opId, scene.id, selected[0]);
    expect(html).toContain('Resolution 290');
    expect(html).not.toContain(en.phases?.[phase.id]?.progressHidden?.historico);
    expect(html).not.toContain(en.outcomes?.historico?.outcomeHidden);
  });

  it('keeps Marosca exposure-scene hidden titles, setup blocks and outcomes in English', () => {
    const profile = THEATRE_PROFILES.op_marosca;
    const phase = profile.phases[1];
    const scene = profile.scenes[phase.sceneId];
    const en = EN_THEATRE[profile.opId];
    const selected = sceneBlocksFor(profile, scene, false, 'historico');
    const html = renderEn(stateFor(profile, 1, false));

    expect(selected.length).toBeGreaterThan(0);
    expectTranslatedShell(html);
    expect(html).toContain(en.scenes?.[scene.id]?.hiddenTitle);
    expect(html).toContain(en.phases?.[phase.id]?.progressHidden?.historico);
    expect(html).toContain(en.outcomes?.historico?.outcomeHidden);
    expectBlock(html, profile.opId, scene.id, selected[0]);
    expect(html).not.toContain(en.phases?.[phase.id]?.progress?.historico);
    expect(html).not.toContain(en.outcomes?.historico?.outcome);
    expect(htmlText(html)).not.toContain(selected[0].text);
  });

  it.each(['', '   '])('falls back to PT hidden scene and phase titles for blank EN value %j', (blank) => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const enScene = EN_THEATRE.op_mar_verde.scenes!.marverde_eco;
    const enPhase = EN_THEATRE.op_mar_verde.phases!.marverde_eco;
    const originalSceneEn = enScene.hiddenTitle!;
    const originalPhaseEn = enPhase.hiddenTitle!;
    const expectedScenePt = profile.scenes.marverde_eco.hiddenTitle!;
    const expectedPhasePt = profile.phases[1].hiddenTitle!;
    enScene.hiddenTitle = blank;
    enPhase.hiddenTitle = blank;
    try {
      const state = stateFor(profile, 1, false);
      const localized = theatreProfileInLang(profile, 'en');
      expect(localized.translated).toBe(false);
      expect(localized.profile.scenes.marverde_eco.hiddenTitle).toBe(expectedScenePt);
      expect(localized.profile.phases[1].hiddenTitle).toBe(expectedPhasePt);
      expect(theatreLiveMessageForState(state, 'en')).toBe(`Theatre of Operations: ${expectedScenePt}.`);
      const html = renderEn(state);
      expect(html).toContain('data-testid="en-note"');
      expect(html).toContain(expectedScenePt);
      expect(html).toContain(expectedPhasePt);
    } finally {
      enScene.hiddenTitle = originalSceneEn;
      enPhase.hiddenTitle = originalPhaseEn;
    }
  });

  it.each(['', '   '])('falls back to PT hidden progress and outcome for blank EN value %j', (blank) => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const enPhase = EN_THEATRE.op_mar_verde.phases!.marverde_eco;
    const enOutcome = EN_THEATRE.op_mar_verde.outcomes!.historico!;
    const originalProgressEn = enPhase.progressHidden!.historico!;
    const originalOutcomeEn = enOutcome.outcomeHidden!;
    const expectedProgressPt = profile.phases[1].progressHidden!.historico!;
    const expectedOutcomePt = profile.outcomes.historico.outcomeHidden!;
    enPhase.progressHidden!.historico = blank;
    enOutcome.outcomeHidden = blank;
    try {
      const localized = theatreProfileInLang(profile, 'en');
      expect(localized.translated).toBe(false);
      expect(progressLineFor(localized.profile, localized.profile.phases[1], 'historico', false)).toBe(expectedProgressPt);
      expect(outcomeTextFor(localized.profile, 'historico', false)).toBe(expectedOutcomePt);
      const html = renderEn(stateFor(profile, 1, false));
      expect(html).toContain('data-testid="en-note"');
      expect(html).toContain(expectedProgressPt);
      expect(html).toContain(expectedOutcomePt);
    } finally {
      enPhase.progressHidden!.historico = originalProgressEn;
      enOutcome.outcomeHidden = originalOutcomeEn;
    }
  });

  it.each(['', '   '])('falls back to the PT situation for blank EN value %j', (blank) => {
    const profile = THEATRE_PROFILES.op_norte;
    const phase = profile.phases[0];
    const originalEn = phase.situationEn!;
    phase.situationEn = blank;
    try {
      const localized = theatreProfileInLang(profile, 'en');
      expect(localized.translated).toBe(false);
      const html = renderEn(stateFor(profile, 0, true));
      expect(html).toContain('data-testid="en-note"');
      expect(html).toContain('data-testid="theatre-situation"');
      expect(htmlText(html)).toContain(phase.situationPt);
    } finally {
      phase.situationEn = originalEn;
    }
  });

  it.each(['', '   '])('falls back to the PT map title for blank EN value %j', (blank) => {
    const profile = THEATRE_PROFILES.op_norte;
    const rawMap = theatreMapFor(profile.mapId)!;
    const enMap = EN_THEATRE_MAPS[profile.mapId];
    const originalEn = enMap.title;
    enMap.title = blank;
    try {
      const localized = theatreMapInLang(rawMap, 'en');
      expect(localized.translated).toBe(false);
      expect(localized.map.title).toBe(rawMap.title);
      expect(renderEn(stateFor(profile, 1, true))).toContain('data-testid="en-note"');
    } finally {
      enMap.title = originalEn;
    }
  });

  it('never renders a public outcome title while a secret outcome is hidden', () => {
    const profile = THEATRE_PROFILES.op_marosca;
    const hidden = stateFor(profile, 1, false);
    hidden.operationProgress.op_marosca = {
      ...hidden.operationProgress.op_marosca,
      grade: 'parcial',
      alternateHistory: true,
    };
    for (const summary of [false, true]) {
      const pt = renderTheatre(hidden, 'pt', summary);
      expect(pt).not.toContain('Marosca parcial: uma povoação, 63 mortos');
      expect(pt).not.toContain('63 mortos');
      expect(pt).toContain(profile.outcomes.parcial.outcomeHidden);
      expect(pt).toContain(profile.name);

      const en = renderEn(hidden, summary);
      expect(en).not.toContain('Partial Marosca: one village, 63 dead');
      expect(en).not.toContain('63 dead');
      expect(en).toContain(EN_THEATRE.op_marosca.outcomes!.parcial!.outcomeHidden);
      expect(en).toContain(EN_THEATRE.op_marosca.name);
    }

    const exposed = stateFor(profile, 1, true);
    exposed.operationProgress.op_marosca = {
      ...exposed.operationProgress.op_marosca,
      grade: 'parcial',
      alternateHistory: true,
      status: 'concluida',
    };
    expect(renderTheatre(exposed, 'pt')).toContain('Marosca parcial: uma povoação, 63 mortos');
    expect(renderEn(exposed)).toContain('Partial Marosca: one village, 63 dead');
  });

  it('keeps the Marosca partial toll out of the real hidden flow and restores it only on exposure', () => {
    const base = createInitialState(1961);
    const state: GameState = {
      ...base,
      phase: 'warroom',
      turn: 27,
      guided: true,
      playedScenes: ['p_santa_maria'],
      meters: { ...base.meters, internacional: 18 },
      theatres: {
        ...base.theatres,
        mocambique: { ...base.theatres.mocambique, controlo: 72, guerrilha: 38, apoio: 34 },
      },
    };
    const orders = emptyOrders();
    for (const request of requestsForTurn(state.turn)) orders.answers[request.id] = request.options[0].id;
    orders.operacoes = ['op_marosca'];
    orders.opPlans = {
      op_marosca: { funding: 'reservados', commander: 'comando_zot', intel: 'normal', cover: 'negacao' },
    };
    const first = resolveTurn(state, orders);
    expect(first.state.operationProgress.op_marosca).toMatchObject({ grade: 'parcial', exposed: false, status: 'emCurso' });
    const firstTheatre = afterReport(first.state);
    const hiddenHtml = renderEn(firstTheatre);
    expect(hiddenHtml).not.toContain('Partial Marosca: one village, 63 dead');
    expect(hiddenHtml).not.toContain('63 dead');
    expect(first.report.narrative.join(' ')).toContain('O registo interno mantém a cobertura reservada');
    expect(first.report.narrative.join(' ')).not.toContain('63');

    let briefing = nextTheatreCue(firstTheatre);
    while (briefing.phase === 'theatre') briefing = nextTheatreCue(briefing);
    expect(briefing).toMatchObject({ phase: 'briefing', turn: 28 });
    const secondOrders = emptyOrders();
    for (const request of requestsForTurn(briefing.turn)) secondOrders.answers[request.id] = request.options[0].id;
    const second = resolveTurn({ ...briefing, phase: 'warroom' }, secondOrders);
    expect(second.state.operationProgress.op_marosca).toMatchObject({ grade: 'parcial', exposed: true, status: 'concluida' });
    const publicHtml = renderEn(afterReport(second.state));
    expect(publicHtml).toContain('Partial Marosca: one village, 63 dead');
    expect(publicHtml).toContain('63 dead, according to the Portuguese inquiry');
  });
});
