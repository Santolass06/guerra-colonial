import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EN_SCENES } from '../src/content/era1961/en';
import { SCENES } from '../src/content/era1961/scenes';
import { I18nProvider, type Lang } from '../src/i18n';
import { createInitialState } from '../src/sim/engine';
import type { GameState, SceneDef } from '../src/sim/types';
import { SceneView } from '../src/ui/SceneView';

const engineMock = vi.hoisted(() => ({ currentScene: vi.fn() }));

vi.mock('../src/sim/engine', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/sim/engine')>();
  return { ...actual, currentScene: engineMock.currentScene, currentChoice: () => null };
});

const sourceScene = SCENES.find((scene) => scene.id === 't1_gente');
if (!sourceScene) throw new Error('Missing t1_gente scene for conditional block test');

// Keep the real scene and its EN entry, but make the first and third narrator
// blocks mutually exclusive so the initial reveal exposes the filtering.
const conditionalScene: SceneDef = {
  ...sourceScene,
  blocks: sourceScene.blocks.map((block, index) => ({
    ...block,
    when:
      index === 0
        ? (state: GameState) => state.flags.sceneBlockTest === 'yes'
        : index === 2
          ? (state: GameState) => state.flags.sceneBlockTest === 'no'
          : () => false,
  })),
};

function stateFor(answer: 'yes' | 'no'): GameState {
  const state = createInitialState();
  return {
    ...state,
    phase: 'scene',
    sceneQueue: [conditionalScene.id],
    sceneIndex: 0,
    chosenChoiceId: null,
    flags: { ...state.flags, sceneBlockTest: answer },
  };
}

function renderScene(answer: 'yes' | 'no', lang: Lang): string {
  const view = createElement(SceneView, {
    state: stateFor(answer),
    onChoose: () => undefined,
    onContinue: () => undefined,
    onOpenTerm: () => undefined,
  });
  return renderToStaticMarkup(createElement(I18nProvider, { lang, children: view }));
}

function textContent(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

function expectSceneFlowToBeComplete(html: string): void {
  expect(html).not.toContain('data-action="next-beat"');
  expect(html).toContain('data-choice="um_a_um"');
}

describe('SceneView conditional scene blocks', () => {
  beforeEach(() => {
    engineMock.currentScene.mockReturnValue(conditionalScene);
  });

  it('hides when=false blocks and shows when=true blocks in Portuguese', () => {
    const yes = renderScene('yes', 'pt');
    const no = renderScene('no', 'pt');

    expect(textContent(yes)).toContain(sourceScene.blocks[0].text);
    expect(textContent(yes)).not.toContain(sourceScene.blocks[2].text);
    expectSceneFlowToBeComplete(yes);

    expect(textContent(no)).not.toContain(sourceScene.blocks[0].text);
    expect(textContent(no)).toContain(sourceScene.blocks[2].text);
    expectSceneFlowToBeComplete(no);
  });

  it('keeps the same filtering after English localization', () => {
    const yes = renderScene('yes', 'en');
    const no = renderScene('no', 'en');
    const englishBlocks = EN_SCENES.t1_gente.blocks;

    expect(textContent(yes)).toContain(englishBlocks[0]);
    expect(textContent(yes)).not.toContain(englishBlocks[2]);
    expectSceneFlowToBeComplete(yes);

    expect(textContent(no)).not.toContain(englishBlocks[0]);
    expect(textContent(no)).toContain(englishBlocks[2]);
    expectSceneFlowToBeComplete(no);
  });
});
