import { describe, expect, it } from 'vitest';
import { THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { requestsForTurn } from '../src/content/era1961/requests';
import { createInitialState, emptyOrders, forecastOperationContext, resolveTurn, validateOrders } from '../src/sim/engine';
import {
  OP_GRADES,
  exposureForecastFor,
  exposureRiskFor,
  forcedExposureReasonFor,
  initialExposureFor,
  type OperationProfile,
} from '../src/sim/theatre';
import type { GameState, IntelLevel, OperationPlan } from '../src/sim/types';

const INTEL_LEVELS: IntelLevel[] = ['minima', 'normal', 'reforcada'];

function plansFor(profile: OperationProfile): OperationPlan[] {
  const covers = profile.exposure?.coverOptions.map((cover) => cover.id) ?? [undefined];
  return profile.fundingAllowed.flatMap((funding) =>
    profile.commanders.flatMap((commander) =>
      INTEL_LEVELS.flatMap((intel) =>
        covers.map((cover) => ({
          funding,
          commander: commander.id,
          intel,
          ...(cover ? { cover } : {}),
        })),
      ),
    ),
  );
}

function stateAt25(): GameState {
  return { ...createInitialState(), phase: 'warroom', turn: 25, playedScenes: ['p_santa_maria'] };
}

function ordersFor(state: GameState, opIds: string[]) {
  const orders = emptyOrders();
  for (const req of requestsForTurn(state.turn)) orders.answers[req.id] = req.options[0].id;
  orders.operacoes = [...opIds];
  return orders;
}

describe('forced exposure forecast matches initial resolution', () => {
  it('matches initialExposureFor for every allowed plan and grade at the upper random-roll boundary', () => {
    for (const profile of Object.values(THEATRE_PROFILES)) {
      for (const plan of plansFor(profile)) {
        const risk = exposureRiskFor(profile, plan);
        for (const grade of OP_GRADES) {
          const forecast = exposureForecastFor(profile, plan, grade, risk);
          const reason = forcedExposureReasonFor(profile, plan, grade, risk);
          const label = `${profile.opId}/${grade}/${JSON.stringify(plan)}`;
          expect(reason, label).toBe(forecast.kind === 'forced' ? forecast.reason : null);
          expect(
            initialExposureFor(profile, plan, grade, risk, 0.999999),
            label,
          ).toBe(forecast.kind === 'forced' || (forecast.kind === 'random' && 99.9999 < risk));
        }
      }
    }
  });

  it('marks the Mar Verde historical plan as guaranteed while preserving random exposure for other plans', () => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const historicalRisk = exposureRiskFor(profile, profile.historicalPlan);
    expect(historicalRisk).toBe(57);
    expect(forcedExposureReasonFor(profile, profile.historicalPlan, 'historico', historicalRisk)).toBe('historico');
    expect(initialExposureFor(profile, profile.historicalPlan, 'historico', historicalRisk, 0.99)).toBe(true);

    const other: OperationPlan = { ...profile.historicalPlan, cover: 'comercial' };
    const risk = exposureRiskFor(profile, other);
    expect(forcedExposureReasonFor(profile, other, 'sucesso', risk)).toBeNull();
    expect(initialExposureFor(profile, other, 'sucesso', risk, 0.99)).toBe(99 < risk);
    expect(initialExposureFor(profile, other, 'sucesso', risk, 0)).toBe(0 < risk);
  });

  it('distinguishes Marosca leak rules from failure and from non-leak grades', () => {
    const profile = THEATRE_PROFILES.op_marosca;
    const historicalRisk = exposureRiskFor(profile, profile.historicalPlan);
    expect(forcedExposureReasonFor(profile, profile.historicalPlan, 'historico', historicalRisk)).toBeNull();
    expect(initialExposureFor(profile, profile.historicalPlan, 'historico', historicalRisk, 0)).toBe(false);
    expect(forcedExposureReasonFor(profile, profile.historicalPlan, 'falha', historicalRisk)).toBe('falha');

    const routine: OperationPlan = { ...profile.historicalPlan, cover: 'rotina' };
    const criticalRisk = exposureRiskFor(profile, routine);
    expect(criticalRisk).toBeGreaterThanOrEqual(75);
    expect(forcedExposureReasonFor(profile, routine, 'historico', criticalRisk)).toBe('leak');
    expect(initialExposureFor(profile, routine, 'historico', criticalRisk, 0.99)).toBe(true);
    expect(forcedExposureReasonFor(profile, routine, 'sucesso', criticalRisk)).toBeNull();
    expect(initialExposureFor(profile, routine, 'sucesso', criticalRisk, 0)).toBe(false);
  });

  it('distinguishes deferred Marosca leaks from outcomes that cannot expose', () => {
    const profile = THEATRE_PROFILES.op_marosca;
    const risk = exposureRiskFor(profile, profile.historicalPlan);
    expect(exposureForecastFor(profile, profile.historicalPlan, 'historico', risk)).toEqual({ kind: 'deferred', leakTurn: 28 });
    expect(initialExposureFor(profile, profile.historicalPlan, 'historico', risk, 0)).toBe(false);
    expect(exposureForecastFor(profile, profile.historicalPlan, 'sucesso', 100)).toEqual({ kind: 'never' });
    expect(initialExposureFor(profile, profile.historicalPlan, 'sucesso', 100, 0)).toBe(false);
  });

  it('handles certain and impossible random-roll boundaries without calling them uncertain', () => {
    const profile = THEATRE_PROFILES.op_mar_verde;
    const plan: OperationPlan = { ...profile.historicalPlan, cover: 'comercial' };
    expect(exposureForecastFor(profile, plan, 'sucesso', 100)).toEqual({ kind: 'forced', reason: 'risco' });
    expect(initialExposureFor(profile, plan, 'sucesso', 100, 0.999999)).toBe(true);
    expect(exposureForecastFor(profile, plan, 'sucesso', 0)).toEqual({ kind: 'never' });
    expect(initialExposureFor(profile, plan, 'sucesso', 0, 0)).toBe(false);
  });

  it('uses the same post-request operation context as engine resolution', () => {
    const state = stateAt25();
    const orders = ordersFor(state, ['op_mar_verde']);
    const forecast = forecastOperationContext(state, orders, 'op_mar_verde');
    expect(forecast).not.toBeNull();
    if (!forecast) throw new Error('missing Mar Verde forecast');
    const progress = resolveTurn(state, orders).state.operationProgress.op_mar_verde;
    expect(forecast.scored.score).toBe(progress.score);
    expect(forecast.scored.grade).toBe(progress.grade);
    expect(forecast.risk).toBe(progress.exposureRisk);
  });

  it('matches resolution for the second operation after the first operation effects', () => {
    const state = stateAt25();
    const orders = ordersFor(state, ['op_no_gordio', 'op_mar_verde']);
    expect(validateOrders(state, orders)).toEqual([]);
    const resolved = resolveTurn(state, orders).state;
    for (const opId of orders.operacoes) {
      const forecast = forecastOperationContext(state, orders, opId);
      expect(forecast).not.toBeNull();
      if (!forecast) throw new Error(`missing forecast for ${opId}`);
      const progress = resolved.operationProgress[opId];
      expect(forecast.scored.score, opId).toBe(progress.score);
      expect(forecast.scored.grade, opId).toBe(progress.grade);
      expect(forecast.risk, opId).toBe(progress.exposureRisk);
    }
  });

  it('never marks a public operation as exposed', () => {
    const profile = THEATRE_PROFILES.op_tridente;
    const risk = exposureRiskFor(profile, profile.historicalPlan);
    expect(forcedExposureReasonFor(profile, profile.historicalPlan, 'falha', risk)).toBeNull();
    expect(initialExposureFor(profile, profile.historicalPlan, 'falha', risk, 0)).toBe(false);
  });
});
