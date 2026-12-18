import { describe, expect, it } from 'vitest';
import { createInitialState, emptyOrders, resolveTurn } from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { theatreProfileFor } from '../src/content/era1961/theatre';
import { progressLineFor } from '../src/sim/theatre';
import type { GameState, OpGrade, OperationPlan, OperationProgress, Orders } from '../src/sim/types';

function stateAt(turn: number): GameState {
  const base = createInitialState();
  return { ...base, phase: 'warroom', turn, playedScenes: ['p_santa_maria'] };
}

function ordersFor(state: GameState, opId: string | null = null, plan?: OperationPlan): Orders {
  const orders = emptyOrders();
  for (const req of requestsForTurn(state.turn)) orders.answers[req.id] = req.options[0].id;
  if (opId) {
    orders.operacoes = [opId];
    if (plan) orders.opPlans = { [opId]: plan };
  }
  return orders;
}

describe('three-theatre war model regressions', () => {
  it('keeps Guinea and Mozambique unchanged when only Angola troops and contingent change', () => {
    const base = stateAt(13);
    const passive: GameState = {
      ...base,
      theatres: { ...base.theatres, angola: { ...base.theatres.angola, tropas: 5 } },
    };
    const deployed: GameState = {
      ...base,
      theatres: { ...base.theatres, angola: { ...base.theatres.angola, tropas: 40 } },
    };
    const passiveResult = resolveTurn(passive, { ...ordersFor(passive), contingente: 0 });
    const deployedResult = resolveTurn(deployed, { ...ordersFor(deployed), contingente: 15 });

    expect(deployedResult.state.theatres.guine).toEqual(passiveResult.state.theatres.guine);
    expect(deployedResult.state.theatres.mocambique).toEqual(passiveResult.state.theatres.mocambique);
  });

  it('uses each theatre own troops for that theatre drift', () => {
    const base = stateAt(13);
    const low: GameState = {
      ...base,
      theatres: {
        ...base.theatres,
        guine: { ...base.theatres.guine, tropas: 1 },
        mocambique: { ...base.theatres.mocambique, tropas: 1 },
      },
    };
    const high: GameState = {
      ...base,
      theatres: {
        ...base.theatres,
        guine: { ...base.theatres.guine, tropas: 35 },
        mocambique: { ...base.theatres.mocambique, tropas: 35 },
      },
    };
    const lowResult = resolveTurn(low, ordersFor(low));
    const highResult = resolveTurn(high, ordersFor(high));

    for (const id of ['guine', 'mocambique'] as const) {
      expect(highResult.state.theatres[id].controlo).toBeGreaterThan(lowResult.state.theatres[id].controlo);
      expect(highResult.state.theatres[id].guerrilha).toBeLessThan(lowResult.state.theatres[id].guerrilha);
    }
    expect(highResult.state.theatres.angola).toEqual(lowResult.state.theatres.angola);
  });

  it('scopes operations and their effort to the operation own theatre', () => {
    const base = stateAt(25);
    const none = resolveTurn(base, ordersFor(base));
    const guine = resolveTurn(base, ordersFor(base, 'op_mar_verde'));
    const mozambique = resolveTurn(base, ordersFor(base, 'op_no_gordio'));

    expect(guine.state.theatres.guine).not.toEqual(none.state.theatres.guine);
    expect(guine.state.theatres.mocambique).toEqual(none.state.theatres.mocambique);
    expect(mozambique.state.theatres.mocambique).not.toEqual(none.state.theatres.mocambique);
    expect(mozambique.state.theatres.guine).toEqual(none.state.theatres.guine);
  });

  it('uses Tridente phase progress instead of a static withdrawal warning', () => {
    const profile = theatreProfileFor('op_tridente')!;
    const phase = profile.phases[1];
    const grades: OpGrade[] = ['falha', 'parcial', 'historico', 'sucesso', 'excepcional'];

    for (const grade of grades) {
      const state = stateAt(10);
      const progress: OperationProgress = {
        opId: profile.opId,
        plan: profile.historicalPlan,
        startedTurn: 9,
        resolvedTurn: 9,
        score: 50,
        grade,
        alternateHistory: grade !== 'historico',
        phaseIndex: 1,
        status: 'emCurso',
        exposed: false,
        exposureRisk: 0,
      };
      state.operationProgress = { [profile.opId]: progress };
      const result = resolveTurn(state, ordersFor(state));
      const warning = result.report.warnings.find((line) => line.includes('Operação Tridente'));

      expect(warning, `Tridente ${grade}`).toBeDefined();
      expect(warning).toContain(progressLineFor(profile, phase, grade, false));
      if (grade === 'sucesso' || grade === 'excepcional') {
        expect(warning).not.toContain('outra vez expostas');
        expect(warning).not.toContain('regressou às ilhas');
      }
    }
  });

  it('does not emit Nó Górdio abandoned-base warnings for success or exceptional', () => {
    const profile = theatreProfileFor('op_no_gordio')!;
    const plan: OperationPlan = { ...profile.historicalPlan, intel: 'reforcada' };
    const successState = stateAt(25);
    const success = resolveTurn(successState, ordersFor(successState, profile.opId, plan));

    expect(success.state.operationProgress[profile.opId].grade).toBe('sucesso');
    const successWarnings = success.report.warnings.join(' ');
    expect(successWarnings).toContain(profile.outcomes.sucesso.outcome);
    expect(successWarnings).not.toContain('bases da FRELIMO estavam abandonadas');
    expect(successWarnings).not.toContain('a população saiu');

    const exceptionalState = stateAt(25);
    exceptionalState.meters = { ...exceptionalState.meters, internacional: 100 };
    exceptionalState.theatres = {
      ...exceptionalState.theatres,
      mocambique: { ...exceptionalState.theatres.mocambique, controlo: 98, guerrilha: 4, apoio: 100 },
    };
    const exceptionalOrders = ordersFor(exceptionalState, profile.opId, plan);
    exceptionalOrders.ramos = { exercito: 0, forcaAerea: 0, fuzileiros: 100 };
    exceptionalOrders.doutrina = { mobilidade: 100, ocupacao: 0, psicossocial: 0 };
    const exceptional = resolveTurn(exceptionalState, exceptionalOrders);

    expect(exceptional.state.operationProgress[profile.opId].grade).toBe('excepcional');
    const exceptionalWarnings = exceptional.report.warnings.join(' ');
    expect(exceptionalWarnings).toContain(profile.outcomes.excepcional.outcome);
    expect(exceptionalWarnings).not.toContain('bases da FRELIMO estavam abandonadas');
    expect(exceptionalWarnings).not.toContain('a população saiu');
    expect(exceptionalWarnings).not.toContain('guerrilha desloca-se para Tete');
  });
});
