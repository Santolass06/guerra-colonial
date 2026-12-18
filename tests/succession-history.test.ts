import { describe, expect, it } from 'vitest';
import { afterReport, applyEffect, createInitialState } from '../src/sim/engine';
import { SCENES } from '../src/content/era1961/scenes';
import { computeSuccessor, SUCCESSORS } from '../src/content/era1961/endings';
import { sceneInLang, successorInLang } from '../src/content/era1961/en';
import { GUIDED_SCENE_CHOICES } from '../src/content/guided';

function successionScene() {
  const scene = SCENES.find((candidate) => candidate.id === 't23_cadeira_vazia');
  if (!scene) throw new Error('missing t23_cadeira_vazia');
  return scene;
}

function successionChoice(id: string) {
  const choice = successionScene().choices.find((candidate) => candidate.id === id);
  if (!choice) throw new Error(`missing succession choice ${id}`);
  return choice;
}

describe('1968 succession history', () => {
  it('leaves the post-stroke decision with Tomás in PT and EN', () => {
    const scene = successionScene();
    expect(scene.turn).toBe(23);
    expect(scene.blocks.filter((block) => block.kind === 'speech').map((block) => block.speaker)).not.toContain('Salazar');
    expect(scene.blocks.some((block) => block.text.includes('Tomás consulta o Conselho de Estado'))).toBe(true);
    for (const choice of scene.choices) {
      expect(choice.outcome).not.toContain('Salazar pronuncia');
      expect(choice.outcome).not.toContain('Salazar diz');
      expect(choice.outcome).not.toContain('Salazar não indica');
      expect(choice.aideLine).toContain('Presidente da República');
    }

    const localized = sceneInLang(scene, 'en');
    expect(localized.translated).toBe(true);
    expect(localized.scene.blocks).toHaveLength(scene.blocks.length);
    for (const choice of localized.scene.choices) {
      expect(choice.outcome).not.toContain('Salazar pronounces');
      expect(choice.outcome).not.toContain('Salazar tells');
      expect(choice.outcome).not.toContain('Salazar names');
      expect(choice.aideLine).toContain('President of the Republic');
    }
  });

  it('records Tomás’s explicit nominations and keeps the guided successor Caetano', () => {
    expect(GUIDED_SCENE_CHOICES.t23_cadeira_vazia).toBe('caetano');
    for (const [choiceId, successor] of [
      ['caetano', 'caetano'],
      ['nogueira', 'nogueira'],
    ] as const) {
      const state = applyEffect(createInitialState(), successionChoice(choiceId).effects);
      expect(state.flags.sucessor1968).toBe(successor);
      const legacyFlag = choiceId === 'caetano' ? 'aconselhouCaetano' : 'aconselhouNogueira';
      expect(state.flags[legacyFlag]).toBe(true);
      expect(computeSuccessor(state, 'golpe')).toBe(successor);
      const report = { ...state, phase: 'report' as const, turn: 23 };
      expect(afterReport(report).flags.sucessor1968).toBe(successor);
    }

    const deferred = applyEffect(createInitialState(), successionChoice('silencio').effects);
    expect(deferred.flags.sucessor1968).toBeUndefined();
    expect(deferred.flags.aconselhouSilencio).toBe(true);
    expect(computeSuccessor(deferred, 'golpe')).toBe('deslandes');
    expect(computeSuccessor(deferred, 'punho')).toBe('nogueira');
    const reform = {
      ...deferred,
      flags: { ...deferred.flags, moreiraMantido: true, consultaNacional1963: true },
    };
    expect(computeSuccessor(reform, 'abertura')).toBe('moreira');
    const deferredWithLegacyAdvice = {
      ...reform,
      flags: { ...reform.flags, aconselhouCaetano: true },
    };
    expect(computeSuccessor(deferredWithLegacyAdvice, 'abertura')).toBe('moreira');
  });

  it('marks every non-canonical successor card as alternate history in PT and EN', () => {
    expect(SUCCESSORS.caetano.kicker).toContain('documentada');
    expect(successorInLang(SUCCESSORS.caetano, 'caetano', 'en').successor.kicker).toContain('Documented');
    for (const id of ['moreira', 'nogueira', 'deslandes'] as const) {
      const pt = SUCCESSORS[id];
      expect(pt.kicker).toContain('História alternativa');
      expect(pt.title).toContain('História alternativa');
      expect(pt.paragraphs[0]).toContain('História alternativa');
      const localized = successorInLang(pt, id, 'en');
      expect(localized.translated).toBe(true);
      expect(localized.successor.kicker).toContain('Alternate history');
      expect(localized.successor.title).toContain('Alternate history');
      expect(localized.successor.paragraphs[0]).toContain('Alternate history');
    }
  });

  it('keeps legacy advice flags readable without overriding a recorded Tomás decision', () => {
    const legacy = { ...createInitialState(), flags: { aconselhouNogueira: true } };
    expect(computeSuccessor(legacy, 'abertura')).toBe('nogueira');
    const recorded = { ...legacy, flags: { ...legacy.flags, sucessor1968: 'caetano' as const } };
    expect(computeSuccessor(recorded, 'golpe')).toBe('caetano');
  });
});
