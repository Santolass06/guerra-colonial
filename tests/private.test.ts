import { describe, expect, it } from 'vitest';
import {
  advanceScene,
  afterReport,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  resolveTurn,
  startPrologue,
} from '../src/sim/engine';
import {
  PRIVATE_BASE,
  PRIVATE_DELTAS,
  PRIVATE_SCENES,
  privateEpilogue,
  privateStats,
} from '../src/content/era1961/private';
import { SCENES } from '../src/content/era1961/scenes';
import { bondStats } from '../src/content/era1961/relations';
import { INTERLUDES } from '../src/content/era1961/interludes';
import { requestsForTurn } from '../src/content/era1961/requests';
import type { GameState, Orders } from '../src/sim/types';

function answered(state: GameState): Orders {
  const o = emptyOrders();
  for (const req of requestsForTurn(state.turn)) o.answers[req.id] = req.options[req.options.length - 1].id;
  return o;
}

function runScenes(state: GameState, picks: Record<string, string>): GameState {
  let s = state;
  let guard = 0;
  while (s.phase === 'scene') {
    const scene = currentScene(s);
    if (!scene) throw new Error('no scene');
    const choice = picks[scene.id] ?? scene.choices[0].id;
    s = chooseOption(s, choice);
    s = advanceScene(s);
    if (++guard > 60) throw new Error('scene loop stuck');
  }
  return s;
}

describe('private life layer (A casa de São Bento)', () => {
  it('tracks qualitative relationship bonds with household and Captain Mendes', () => {
    const fresh = createInitialState();
    const base = bondStats(fresh);
    expect(base.map((b) => b.id)).toEqual(['emilia', 'guedes', 'helena', 'mendes']);
    expect(base.find((b) => b.id === 'emilia')?.level).toBe('Cordial');
    expect(base.find((b) => b.id === 'guedes')?.level).toBe('Amigo');
    expect(base.find((b) => b.id === 'mendes')?.level).toBe('Cordial');

    const best: GameState = {
      ...fresh,
      flags: {
        priv_t0: 'cozinha', priv_t1: 'caminhada', priv_t3: 'semana', priv_t5: 'ceia', priv_t7: 'ouvir',
        priv_t10: 'visitar', priv_t12: 'tratamento', priv_t13: 'fundao', priv_t19: 'descanso', priv_t23: 'verdade',
        ans_req_mendes_licencas: 'sim', ans_req_mendes_enfermaria: 'sim', ans_req_mendes_1973: 'rever', ans_req_mendes_1974: 'sim',
      },
    };
    const top = bondStats(best);
    expect(top.find((b) => b.id === 'emilia')?.level).toBe('Íntima');
    expect(top.find((b) => b.id === 'guedes')?.level).toBe('Amigo de sempre');
    expect(top.find((b) => b.id === 'helena')?.level).toBe('Lealdade incondicional');
    expect(top.find((b) => b.id === 'mendes')?.level).toBe('Confiança');

    const worst: GameState = {
      ...fresh,
      flags: {
        priv_t1: 'trabalho', priv_t3: 'recusar', priv_t7: 'fechar', priv_t10: 'adiar', priv_t12: 'telefonar',
        priv_t13: 'rotina', priv_t19: 'rotina', ans_req_mendes_licencas: 'nao', ans_req_mendes_enfermaria: 'nao',
      },
    };
    const low = bondStats(worst);
    expect(low.find((b) => b.id === 'emilia')?.level).toBe('Distante');
    expect(low.find((b) => b.id === 'guedes')?.level).toBe('Afastado');
    expect(low.find((b) => b.id === 'helena')?.level).toBe('Distante');
    expect(low.find((b) => b.id === 'mendes')?.level).toBe('Decepcionado');
  });

  it('authors one private scene per turn, each with deltas for every choice, interlude and codex-worthy cast', () => {
    expect(PRIVATE_SCENES).toHaveLength(24);
    expect(new Set(PRIVATE_SCENES.map((s) => s.turn))).toEqual(new Set(Array.from({ length: 24 }, (_, i) => i)));
    for (const sc of PRIVATE_SCENES) {
      expect(INTERLUDES[sc.id], `missing interlude ${sc.id}`).toBeDefined();
      expect(SCENES.some((s) => s.id === sc.id)).toBe(true);
      expect(sc.choices.length).toBeGreaterThanOrEqual(3);
      for (const c of sc.choices) {
        expect(PRIVATE_DELTAS[`${sc.id}:${c.id}`], `missing delta ${sc.id}:${c.id}`).toBeDefined();
        expect(c.effects?.flags?.[`priv_t${sc.turn}`]).toBe(c.id);
      }
    }
  });

  it('derives qualitative health and household states from the choices', () => {
    const fresh = createInitialState();
    const base = privateStats(fresh);
    expect(base.saude).toBe(PRIVATE_BASE.saude);
    expect(base.casa).toBe(PRIVATE_BASE.casa);
    expect(base.saudeLabel).toBe('Cansado');
    expect(base.casaLabel).toBe('Silenciosa');

    const best: GameState = {
      ...fresh,
      flags: { priv_t0: 'cozinha', priv_t1: 'caminhada', priv_t2: 'falar_goa', priv_t3: 'semana', priv_t4: 'despedida', priv_t5: 'ceia', priv_t6: 'jantar', priv_t7: 'ouvir', priv_t8: 'mesa', priv_t9: 'jantar', priv_t10: 'visitar', priv_t11: 'mesa', priv_t12: 'visitar', priv_t13: 'fundao', priv_t14: 'mesa', priv_t15: 'jantar', priv_t16: 'fundao', priv_t17: 'mesa', priv_t18: 'jantar', priv_t19: 'descanso', priv_t20: 'mesa', priv_t21: 'jantar', priv_t22: 'exame', priv_t23: 'ficcao' },
    };
    const b = privateStats(best);
    expect(b.saude).toBeGreaterThanOrEqual(70);
    expect(b.casa).toBeGreaterThanOrEqual(68);
    expect(b.saudeLabel).toBe('Com vigor');
    expect(b.casaLabel).toBe('Povoada');
    expect(privateEpilogue(best)).toContain('povoada');
    expect(privateEpilogue(best)).toContain('mapa das ruas de Lisboa');

    const worst: GameState = {
      ...fresh,
      flags: { priv_t0: 'gabinete', priv_t1: 'trabalho', priv_t2: 'escrever', priv_t3: 'recusar', priv_t4: 'poucos_anos', priv_t5: 'trabalhar' },
    };
    const w = privateStats(worst);
    expect(w.saude).toBeLessThan(35);
    expect(w.casa).toBeLessThan(30);
    expect(w.saudeLabel).toBe('Esgotado');
    expect(w.casaLabel).toBe('Vazia');
    expect(privateEpilogue(worst)).toContain('vazia');
  });

  it('frames late and PREC epilogues retrospectively after Salazar’s death in 1970', () => {
    const fresh = createInitialState();
    const rich = {
      priv_t0: 'cozinha', priv_t3: 'semana', priv_t4: 'despedida', priv_t5: 'ceia',
      priv_t7: 'ouvir', priv_t12: 'tratamento', priv_t23: 'verdade',
    };
    const prec: GameState = {
      ...fresh,
      phase: 'epilogue',
      turn: 34,
      endingId: 'democracia1976',
      flags: { ...rich },
    };
    const precText = privateEpilogue(prec);
    expect(precText).not.toContain('chega ao fim do ano');
    expect(precText).not.toContain('Salazar chega');
    expect(precText).not.toContain('a casa é povoada');
    expect(precText).toContain('27 de Julho de 1970');
    expect(precText).toContain('1974');
    for (const name of ['D. Emília', 'Dr. Antero', 'D. Helena', 'Sr. Rebelo']) {
      expect(precText).toContain(name);
    }

    const legacy: GameState = {
      ...fresh,
      phase: 'epilogue',
      turn: 29,
      endingId: 'punho',
      flags: { ...rich },
    };
    const legacyText = privateEpilogue(legacy);
    expect(legacyText).not.toContain('chega ao fim do ano');
    expect(legacyText).toContain('27 de Julho de 1970');
    expect(legacyText).toContain('povoada');
    expect(legacyText).toContain('mapa das ruas de Lisboa');
    expect(legacyText).not.toContain('o 25 de Abril abriu as portas');
  });

  it('warns and costs authority when the President is exhausted by the final quarter', () => {
    const taxing: Record<string, string> = {
      priv_t0: 'gabinete',
      priv_t1: 'trabalho',
      priv_t2: 'escrever',
      priv_t3: 'recusar',
      priv_t4: 'poucos_anos',
      priv_t5: 'trabalhar',
      priv_t6: 'trabalhar',
      priv_t7: 'fechar',
      priv_t8: 'gabinete',
      priv_t9: 'trabalhar',
      priv_t10: 'adiar',
      priv_t11: 'gabinete',
      priv_t12: 'telefonar',
      priv_t13: 'rotina',
      priv_t14: 'gabinete',
      priv_t15: 'trabalhar',
      priv_t16: 'trabalho',
      priv_t17: 'gabinete',
      priv_t18: 'trabalhar',
      priv_t19: 'rotina',
      priv_t20: 'gabinete',
      priv_t21: 'trabalhar',
      priv_t22: 'trabalhar',
      priv_t23: 'verdade',
    };
    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    s = runScenes(s, {});
    let lastWarnings: string[] = [];
    for (let t = 0; t <= 29; t++) {
      s = enterScenes(s, t);
      s = runScenes(s, taxing);
      const res = resolveTurn(s, answered(s));
      lastWarnings = res.report.warnings;
      s = afterReport(res.state);
    }
    expect(s.phase).toBe('briefing');
    expect(s.turn).toBe(30);
    expect(privateStats(s).saude).toBeLessThan(35);
    expect(lastWarnings.some((w) => w.includes('esgotamento'))).toBe(true);
    expect(privateEpilogue(s)).toContain('esgotamento');
  });
});
