import { describe, expect, it } from 'vitest';
import { EN_SCENES, sceneInLang } from '../src/content/era1961/en';
import { INTERLUDES } from '../src/content/era1961/interludes';
import { SCENES } from '../src/content/era1961/scenes';
import { createInitialState } from '../src/sim/engine';
import type { Choice, GameState, SceneDef } from '../src/sim/types';

function getScene(id: string): SceneDef {
  const scene = SCENES.find((item) => item.id === id);
  if (!scene) throw new Error(`Missing scene ${id}`);
  return scene;
}

function getChoice(scene: SceneDef, id: string): Choice {
  const choice = scene.choices.find((item) => item.id === id);
  if (!choice) throw new Error(`Missing choice ${scene.id}:${id}`);
  return choice;
}

function getEnChoice(sceneId: string, choiceId: string) {
  const choice = EN_SCENES[sceneId]?.choices[choiceId];
  if (!choice) throw new Error(`Missing EN choice ${sceneId}:${choiceId}`);
  return choice;
}

function stateWithFlags(flags: Record<string, string | number | boolean>): GameState {
  const state = createInitialState();
  return { ...state, flags: { ...state.flags, ...flags } };
}

function visibleBlocks(scene: SceneDef, state: GameState) {
  return scene.blocks.filter((block) => !block.when || block.when(state));
}

describe('legacy narration contradictions', () => {
  it('uses request answers for t1_gente visitors and keeps every outcome attendance-neutral', () => {
    const scene = getScene('t1_gente');
    const hidden = visibleBlocks(
      scene,
      stateWithFlags({
        ans_req_missoes: 'nao',
        ans_req_estudantes: 'nao',
        ans_req_helicopteros: 'sim',
      }),
    );

    expect(hidden.some((block) => block.speaker === 'Padre Manuel Torres')).toBe(false);
    expect(hidden.some((block) => block.speaker === 'D. Aida Ramalho')).toBe(false);
    expect(hidden.some((block) => block.speaker === 'Capitão Álvaro Mendes')).toBe(false);

    const present = visibleBlocks(
      scene,
      stateWithFlags({
        ans_req_missoes: 'sim',
        ans_req_estudantes: 'sim',
        ans_req_helicopteros: 'nao',
      }),
    );
    expect(present.map((block) => block.speaker)).toEqual(
      expect.arrayContaining(['Padre Manuel Torres', 'D. Aida Ramalho', 'Capitão Álvaro Mendes']),
    );

    for (const choice of scene.choices) {
      const en = getEnChoice(scene.id, choice.id);
      expect(choice.outcome).not.toMatch(/Padre|capitão Mendes|mãe do Manuel|missionário|mãe de Coimbra/);
      expect(en.outcome).not.toMatch(/Father|Captain Mendes|Manuel’s mother|missionary|mother from Coimbra/);
    }
  });

  it('does not invent a school, children or Dr Mbala in t2_rostos outcomes and fallback', () => {
    const scene = getScene('t2_rostos');
    const state = stateWithFlags({
      ans_req_refugiados: 'nao',
      ans_req_escola: 'nao',
      ans_req_guias: 'nao',
    });
    expect(visibleBlocks(scene, state).some((block) => block.speaker === 'Dr. Joaquim Mbala')).toBe(false);

    for (const choiceId of ['prometer_mais', 'imprensa']) {
      const choice = getChoice(scene, choiceId);
      const en = getEnChoice(scene.id, choiceId);
      expect(choice.outcome).not.toMatch(/Mbala|Malanje|crianças de Malanje|livros novos|segunda sala/);
      expect(en.outcome).not.toMatch(/Mbala|Malanje|children of Malanje|new books|second classroom/);
    }
    expect(INTERLUDES.t2_rostos.line).not.toContain('Mbala');
    expect(EN_SCENES.t2_rostos.interlude?.line).not.toContain('Mbala');
  });

  it('uses choice-specific university interludes after recuar and negociar', () => {
    const scene = getScene('t3_estudantes');
    const recuar = getChoice(scene, 'recuar');
    const negociar = getChoice(scene, 'negociar');

    expect(recuar.aideLine).toContain('polícia já saiu');
    expect(negociar.aideLine).toContain('sem prisões');
    expect(getChoice(scene, 'reprimir').aideLine).toContain('detidos');

    const localized = sceneInLang(scene, 'en');
    for (const choice of [recuar, negociar]) {
      const en = getEnChoice(scene.id, choice.id);
      expect(choice.aideLine).not.toMatch(/detid|ocupad/);
      expect(en.aideLine).not.toMatch(/detained|occupy/);
      expect(localized.scene.choices.find((item) => item.id === choice.id)?.aideLine).toBe(en.aideLine);
    }
    expect(INTERLUDES.t3_estudantes.line).not.toContain('detidos');
    expect(EN_SCENES.t3_estudantes.interlude?.line).not.toContain('detained');
  });

  it('makes Tridente and Tete interludes reflect approval, refusal and postponement', () => {
    const tridente = getScene('t9_tridente');
    expect(getChoice(tridente, 'aprovar').aideLine).toContain('em curso');
    expect(getChoice(tridente, 'quadricula').aideLine).toContain('gaveta');
    expect(getChoice(tridente, 'adiar').aideLine).toContain('suspenso');
    expect(INTERLUDES.t9_tridente.line).not.toContain('espera a sua palavra');
    expect(EN_SCENES.t9_tridente.interlude?.line).not.toContain('awaits your word');

    const tete = getScene('t20_tete');
    expect(tete.blocks[0].text).toContain('propõe a criação do Sector F');
    expect(tete.blocks[0].text).not.toContain('cria o Sector F');
    expect(EN_SCENES.t20_tete.blocks[0]).toContain('proposes creating Sector F');
    expect(EN_SCENES.t20_tete.blocks[0]).not.toContain('creates Sector F');
    expect(getChoice(tete, 'esperar').aideLine).toContain('ficou por aplicar');
    expect(getEnChoice(tete.id, 'esperar').aideLine).toContain('has not been applied');
    expect(INTERLUDES.t20_tete.line).not.toContain('está pronto');
    expect(EN_SCENES.t20_tete.interlude?.line).not.toContain('is ready');
  });

  it('presents great operations as plans and makes the limited interlude explicit', () => {
    const scene = getScene('t25_grandes_operacoes');
    const [opening, assessment, spinola] = scene.blocks;

    expect(opening.text).toContain('está preparado');
    expect(opening.text).not.toMatch(/Em Julho, a Operação .* leva|em Novembro, Mar Verde ataca/);
    expect(assessment.text).toContain('possível vitória');
    expect(assessment.text).not.toContain('são encontradas abandonadas');
    expect(assessment.text).not.toContain('Mar Verde liberta 26');
    expect(spinola.text).toContain('Mar Verde pode falhar');

    expect(EN_SCENES.t25_grandes_operacoes.blocks[0]).toContain('is ready');
    expect(EN_SCENES.t25_grandes_operacoes.blocks[0]).not.toContain('attacks Conakry');
    expect(EN_SCENES.t25_grandes_operacoes.blocks[1]).toContain('possible victory');
    expect(EN_SCENES.t25_grandes_operacoes.blocks[1]).not.toContain('Mar Verde frees 26');
    expect(EN_SCENES.t25_grandes_operacoes.blocks[2]).toContain('could fail');

    const limited = getChoice(scene, 'limitar');
    expect(limited.aideLine).toContain('Mar Verde foi cancelada');
    expect(limited.aideLine).toContain('limitado a acções de presença');
    expect(getEnChoice(scene.id, 'limitar').aideLine).toContain('Mar Verde has been cancelled');
    expect(INTERLUDES.t25_grandes_operacoes.line).not.toContain('apresentado como vitória');
    expect(EN_SCENES.t25_grandes_operacoes.interlude?.line).not.toContain('on every front page');
  });

  it('keeps every targeted choice-specific interlude available in English', () => {
    for (const sceneId of ['t3_estudantes', 't9_tridente', 't20_tete', 't25_grandes_operacoes']) {
      const scene = getScene(sceneId);
      const localized = sceneInLang(scene, 'en');
      for (const choice of scene.choices) {
        const en = getEnChoice(sceneId, choice.id);
        expect(en.aideLine, `${sceneId}:${choice.id} EN aideLine`).toBeDefined();
        expect(
          localized.scene.choices.find((item) => item.id === choice.id)?.aideLine,
          `${sceneId}:${choice.id} localized aideLine`,
        ).toBe(en.aideLine);
      }
    }
  });
});
