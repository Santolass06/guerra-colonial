import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  advanceScene,
  baseNet,
  beginTurn,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  estimatedReservesAfter,
  fiscalSentimentEffects,
  openingEconomyFor,
  resolveTurn,
  startPrologue,
  taxPolicyFor,
  validateOrders,
} from '../src/sim/engine';
import { isValidGameState, parseSaveDetailed, serializeSave } from '../src/sim/persist';
import { TAX_PRESETS, type Effect, type GameState, type Orders, type TaxPolicy, type TaxPreset } from '../src/sim/types';
import { REQUESTS } from '../src/content/era1961/requests';
import { THEATRE_PROFILES } from '../src/content/era1961/theatre';
import { I18nProvider } from '../src/i18n';
import { WarRoom } from '../src/ui/WarRoom';
import { isDefaultOrders, sanitizeOrders } from '../src/ui/ordersDraft';
import { answerRequestsCompatibly } from '../scripts/qa/order-compatibility';

const noop = () => undefined;

function stateAt(turn = 0): GameState {
  return { ...createInitialState(1961), phase: 'warroom', turn };
}

function answered(state: GameState, orders: Orders): Orders {
  return answerRequestsCompatibly(state, orders, (optionIds) => optionIds[0]);
}

function renderFiscal(state: GameState, lang: 'pt' | 'en'): string {
  const html = renderToStaticMarkup(
    createElement(I18nProvider, { lang, children: createElement(WarRoom, { state, onConfirm: noop, onOpenTerm: noop }) }),
  );
  return html.match(/<details class="panel fiscal-policy"[\s\S]*?<\/details>/)?.[0] ?? '';
}

describe('Economy-linked fiscal revenue', () => {
  it('uses opening Economy, preserves the historical transaction tax and clamps low revenue', () => {
    const state = stateAt();
    for (const [economy, expected] of [[0, 450], [26, 510], [56, 600], [86, 690], [100, 732]] as const) {
      expect(baseNet({ ...state, meters: { ...state.meters, economia: economy } })).toBe(expected);
    }
    expect(baseNet({
      ...state,
      meters: { ...state.meters, economia: 0 },
      taxPolicy: { companies: 'reduced', population: 'reduced' },
    })).toBe(345);
    expect(baseNet({ ...state, flags: { impostoTransaccoes: true } })).toBe(720);
    expect(baseNet({
      ...state,
      flags: { impostoTransaccoes: true },
      taxPolicy: { companies: 'increased', population: 'increased' },
    })).toBe(885);
  });

  it('captures Economy before scenes and uses that same snapshot for forecast and resolution', () => {
    const initial = stateAt();
    const opening = beginTurn(initial, 0);
    expect(opening.turnOpeningEconomy).toBe(56);
    const legacyBriefing = { ...initial, phase: 'briefing' as const, turnOpeningEconomy: undefined };
    expect(enterScenes(legacyBriefing, 0).turnOpeningEconomy).toBe(56);
    const afterScene = {
      ...opening,
      phase: 'warroom' as const,
      meters: { ...opening.meters, economia: 70 },
    };
    expect(openingEconomyFor(afterScene)).toBe(56);
    expect(baseNet(afterScene)).toBe(600);
    const orders = answered(afterScene, {
      ...emptyOrders(),
      nextTaxPolicy: { companies: 'increased', population: 'increased' },
    });
    const expected = estimatedReservesAfter(afterScene, orders);
    const resolved = resolveTurn(afterScene, orders);
    expect(resolved.state.reservas).toBe(expected);
    expect(resolved.state.meters.economia).not.toBe(70);
    const next = beginTurn(resolved.state, 1);
    expect(next.turnOpeningEconomy).toBe(resolved.state.meters.economia);
  });

  it('captures turn-zero opening Economy after the prologue rather than before it', () => {
    const prologue = enterScenes(startPrologue(createInitialState(1961)), -1);
    expect(prologue.turnOpeningEconomy).toBeUndefined();
    const chosen = chooseOption(prologue, currentScene(prologue)!.choices[0].id);
    const afterPrologueEffect = { ...chosen, meters: { ...chosen.meters, economia: 70 } };
    const opening = advanceScene(afterPrologueEffect);
    expect(opening.phase).toBe('briefing');
    expect(opening.turnOpeningEconomy).toBe(70);
    expect(baseNet(opening)).toBe(642);
  });

  it('keeps all nine next-quarter policies out of the current quarter and charges their revenue once next quarter', () => {
    const revenue: Record<TaxPreset, number> = { reduced: -60, current: 0, increased: 90 };
    const populationRevenue: Record<TaxPreset, number> = { reduced: -45, current: 0, increased: 75 };
    const economyEffect: Record<TaxPreset, number> = { reduced: 0.6, current: 0, increased: -0.6 };
    const opinionEffect: Record<TaxPreset, number> = { reduced: 0.5, current: 0, increased: -0.7 };
    const orderEffect: Record<TaxPreset, number> = { reduced: 0.3, current: 0, increased: -0.4 };

    for (const companies of TAX_PRESETS) {
      for (const population of TAX_PRESETS) {
        const label = `${companies}/${population}`;
        const policy: TaxPolicy = { companies, population };
        const state = stateAt();
        const orders = answered(state, { ...emptyOrders(), nextTaxPolicy: policy });
        const controlOrders = answered(state, emptyOrders());
        const expectedCurrent = estimatedReservesAfter(state, orders);
        expect(estimatedReservesAfter(state, controlOrders), label).toBe(expectedCurrent);

        const current = resolveTurn(state, orders);
        const control = resolveTurn(state, controlOrders);
        expect(current.state.reservas, label).toBe(expectedCurrent);
        expect(current.state.reservas, label).toBe(control.state.reservas);
        expect(current.state.meters, label).toEqual(control.state.meters);
        expect(current.state.sentiments, label).toEqual(control.state.sentiments);
        expect(current.state.taxPolicy, label).toEqual(policy);

        const nextState = { ...beginTurn(current.state, 1), phase: 'warroom' as const };
        const nextControlState = { ...beginTurn(control.state, 1), phase: 'warroom' as const };
        const nextOrders = answered(nextState, { ...emptyOrders(), nextTaxPolicy: policy });
        const nextControlOrders = answered(nextControlState, emptyOrders());
        const expectedNext = estimatedReservesAfter(nextState, nextOrders);
        const next = resolveTurn(nextState, nextOrders);
        const nextControl = resolveTurn(nextControlState, nextControlOrders);
        expect(next.state.reservas, label).toBe(expectedNext);
        expect(
          next.state.reservas - nextControl.state.reservas,
          label,
        ).toBeCloseTo(revenue[companies] + populationRevenue[population], 8);
        expect(next.state.meters.economia - nextControl.state.meters.economia, label).toBeCloseTo(economyEffect[companies], 8);
        expect(next.state.meters.opiniao - nextControl.state.meters.opiniao, label).toBeCloseTo(opinionEffect[population], 8);
        expect(next.state.meters.ordem - nextControl.state.meters.ordem, label).toBeCloseTo(orderEffect[population], 8);
        expect(next.state.meters.autoridade, label).toBe(nextControl.state.meters.autoridade);
        expect(next.state.meters.exercito, label).toBe(nextControl.state.meters.exercito);
        expect(next.state.meters.internacional, label).toBe(nextControl.state.meters.internacional);
      }
    }
  });

  it('applies direct social-current effects from the active policy only', () => {
    expect(fiscalSentimentEffects({ companies: 'current', population: 'current' })).toEqual({});
    expect(fiscalSentimentEffects({ companies: 'increased', population: 'increased' })).toEqual({
      africanistas: -0.15,
      republicanos: 0.2,
      socialistas: 0.3,
    });
    expect(fiscalSentimentEffects({ companies: 'reduced', population: 'reduced' })).toEqual({
      africanistas: 0.15,
      republicanos: -0.1,
      socialistas: -0.15,
    });
  });

  it('keeps immediate reserve effects out of content resolved after the forecast snapshot', () => {
    const effects: { id: string; effect: Effect | undefined }[] = [];
    for (const request of REQUESTS) {
      for (const option of request.options) effects.push({ id: `${request.id}/${option.id}`, effect: option.effects });
    }
    const requestEffectCount = effects.length;
    expect(requestEffectCount).toBeGreaterThan(200);
    for (const profile of Object.values(THEATRE_PROFILES)) {
      for (const phase of profile.phases) {
        effects.push({ id: `${profile.opId}/${phase.id}`, effect: phase.effects });
        for (const [grade, effect] of Object.entries(phase.effectsByGrade ?? {})) {
          effects.push({ id: `${profile.opId}/${phase.id}/${grade}`, effect });
        }
      }
      for (const [grade, outcome] of Object.entries(profile.outcomes)) {
        effects.push({ id: `${profile.opId}/outcome/${grade}`, effect: outcome.effects });
      }
      effects.push({ id: `${profile.opId}/exposure`, effect: profile.exposure?.effects });
    }
    expect(effects.length).toBeGreaterThan(requestEffectCount + 50);
    for (const { id, effect } of effects) expect(effect?.reservas ?? 0, id).toBe(0);
  });
});

describe('fiscal save, draft and interface compatibility', () => {
  it('defaults old saves to Keep/Keep and rejects invalid policy data without a migration', () => {
    const old = stateAt();
    expect(old.taxPolicy).toBeUndefined();
    expect(isValidGameState(old)).toBe(true);
    expect(taxPolicyFor(old)).toEqual({ companies: 'current', population: 'current' });
    expect(baseNet(old)).toBe(600);
    const legacyPastBriefing = { ...old, meters: { ...old.meters, economia: 70 } };
    expect(openingEconomyFor(legacyPastBriefing)).toBe(70);
    expect(baseNet(legacyPastBriefing)).toBe(642);
    expect(beginTurn(legacyPastBriefing, 1).turnOpeningEconomy).toBe(70);
    expect(isValidGameState({ ...old, taxPolicy: { companies: 'invalid', population: 'current' } })).toBe(false);
    expect(isValidGameState({ ...old, taxPolicy: { companies: 'current', population: 'current', extra: true } })).toBe(false);
    expect(isValidGameState({ ...old, turnOpeningEconomy: null })).toBe(false);
    expect(isValidGameState({ ...old, turnOpeningEconomy: 101 })).toBe(false);
    expect(isValidGameState({
      ...old,
      lastOrders: { ...emptyOrders(), nextTaxPolicy: { companies: 'current', population: 'invalid' } },
    })).toBe(false);

    const policy: TaxPolicy = { companies: 'increased', population: 'reduced' };
    const parsed = parseSaveDetailed(serializeSave({
      ...old,
      taxPolicy: policy,
      turnOpeningEconomy: 56,
      lastOrders: { ...emptyOrders(), nextTaxPolicy: policy },
    }));
    expect(parsed.status).toBe('ok');
    expect(parsed.state?.taxPolicy).toEqual(policy);
    expect(parsed.state?.turnOpeningEconomy).toBe(56);
    expect(parsed.state?.lastOrders?.nextTaxPolicy).toEqual(policy);
  });

  it('sanitizes draft policy fields and treats the active policy as the default', () => {
    const policy: TaxPolicy = { companies: 'increased', population: 'reduced' };
    const state = { ...stateAt(), taxPolicy: policy };
    expect(sanitizeOrders({ ...emptyOrders(), nextTaxPolicy: policy }, state)?.nextTaxPolicy).toEqual(policy);
    expect(sanitizeOrders({
      ...emptyOrders(),
      nextTaxPolicy: { companies: 'invalid', population: 'current' },
    }, state)?.nextTaxPolicy).toBeUndefined();
    expect(isDefaultOrders(emptyOrders(), state)).toBe(true);
    expect(isDefaultOrders({ ...emptyOrders(), nextTaxPolicy: policy }, state)).toBe(true);
    expect(isDefaultOrders({
      ...emptyOrders(),
      nextTaxPolicy: { companies: 'reduced', population: 'reduced' },
    }, state)).toBe(false);
  });

  it('rejects fiscal orders in PREC instead of silently ignoring them', () => {
    const state = stateAt(30);
    const orders = answered(state, {
      ...emptyOrders(),
      nextTaxPolicy: { companies: 'increased', population: 'current' },
    });
    expect(validateOrders(state, orders)).toContain('A política fiscal não se aplica ao período revolucionário.');
  });

  it('renders localized fiscal labels and the Economy-linked current revenue', () => {
    const base = stateAt();
    const state = { ...base, meters: { ...base.meters, economia: 26 }, turnOpeningEconomy: 56 };
    const pt = renderFiscal(state, 'pt');
    expect(pt).toContain('Impostos para o próximo trimestre');
    expect(pt).toContain('Empresas');
    expect(pt).toContain('Populações');
    expect(pt).toContain('Aliviar');
    expect(pt).toContain('Manter');
    expect(pt).toContain('Aumentar');
    expect(pt).toContain('Economia de abertura');
    expect(pt).not.toContain('Economy');
    expect(pt).toContain('data-current-revenue="600"');
    expect(pt).toContain('data-next-revenue="510"');
    expect(pt).toContain('data-policy-delta="0"');
    expect(pt).toContain('Diferença face à política actual, com a mesma Economia');
    expect(pt).toContain('data-opening-economy="56"');
    expect(pt).toContain('data-council-economy="26"');

    const en = renderFiscal(state, 'en');
    expect(en).toContain('Taxes for next quarter');
    expect(en).toContain('Companies');
    expect(en).toContain('Population');
    expect(en).toContain('Reduce');
    expect(en).toContain('Keep');
    expect(en).toContain('Increase');
    expect(en).toContain('opening Economy');
    expect(en).toContain('data-current-revenue="600"');
    expect(en).toContain('data-next-revenue="510"');
    expect(en).toContain('data-policy-delta="0"');
    expect(en).toContain('Difference from current policy with the same Economy');
  });
});
