import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '../src/i18n';
import {
  privateStats,
  privateStatsInLang,
  privateStatsNeedsFallback,
} from '../src/content/era1961/private';
import {
  bondStats,
  bondStatsInLang,
  bondStatsNeedsFallback,
} from '../src/content/era1961/relations';
import { theatreProfileFor } from '../src/content/era1961/theatre';
import { EN_THEATRE } from '../src/content/era1961/theatre/en';
import { createInitialState } from '../src/sim/engine';
import type { GameState, OperationProgress } from '../src/sim/types';
import { BriefingScreen } from '../src/ui/Screens';

const noop = () => undefined;

const highFlags: Record<string, string> = {
  priv_t0: 'cozinha', priv_t1: 'caminhada', priv_t2: 'falar_goa', priv_t3: 'semana',
  priv_t4: 'despedida', priv_t5: 'ceia', priv_t6: 'jantar', priv_t7: 'ouvir',
  priv_t8: 'mesa', priv_t9: 'jantar', priv_t10: 'visitar', priv_t11: 'mesa',
  priv_t12: 'tratamento', priv_t13: 'fundao', priv_t14: 'mesa', priv_t15: 'jantar',
  priv_t16: 'fundao', priv_t17: 'mesa', priv_t18: 'jantar', priv_t19: 'descanso',
  priv_t20: 'mesa', priv_t21: 'jantar', priv_t22: 'exame', priv_t23: 'ficcao',
  ans_req_mendes_licencas: 'sim', ans_req_mendes_enfermaria: 'sim',
  ans_req_mendes_1973: 'rever', ans_req_mendes_1974: 'sim',
};

const lowFlags: Record<string, string> = {
  priv_t0: 'gabinete', priv_t1: 'trabalho', priv_t2: 'escrever', priv_t3: 'recusar',
  priv_t4: 'poucos_anos', priv_t5: 'trabalhar', priv_t7: 'fechar', priv_t10: 'adiar',
  priv_t12: 'telefonar', priv_t13: 'rotina', priv_t19: 'rotina',
  ans_req_mendes_licencas: 'nao', ans_req_mendes_enfermaria: 'nao',
};

function stateWithFlags(flags: Record<string, string>): GameState {
  return { ...createInitialState(), flags };
}

function briefingState(turn: number, operationProgress: GameState['operationProgress'] = {}): GameState {
  return { ...createInitialState(), phase: 'briefing', turn, operationProgress };
}

function renderEn(state: GameState): string {
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      lang: 'en',
      children: createElement(BriefingScreen, { state, onOpenCouncil: noop, onOpenTerm: noop }),
    }),
  );
}

describe('private and bond EN helpers', () => {
  it('localizes private labels and notes with complete coverage in high, initial and low states', () => {
    const states = [createInitialState(), stateWithFlags(highFlags), stateWithFlags(lowFlags)];
    for (const state of states) {
      const pt = privateStats(state);
      const en = privateStatsInLang(pt, 'en');
      expect(privateStatsInLang(pt, 'pt')).toBe(pt);
      expect(privateStatsNeedsFallback(pt)).toBe(false);
      expect(en.saudeLabel).not.toBe(pt.saudeLabel);
      expect(en.casaLabel).not.toBe(pt.casaLabel);
      expect(en.saudeNote).not.toBe(pt.saudeNote);
      expect(en.casaNote).not.toBe(pt.casaNote);
      expect(en.saudeNote.trim().length).toBeGreaterThan(20);
      expect(en.casaNote.trim().length).toBeGreaterThan(20);
    }
  });

  it('localizes bond roles, levels and notes, including identical Cordial translations', () => {
    const states = [createInitialState(), stateWithFlags(highFlags), stateWithFlags(lowFlags)];
    for (const state of states) {
      const pt = bondStats(state);
      const en = bondStatsInLang(pt, 'en');
      expect(bondStatsInLang(pt, 'pt')).toBe(pt);
      expect(bondStatsNeedsFallback(pt)).toBe(false);
      expect(en.map((bond) => bond.id)).toEqual(pt.map((bond) => bond.id));
      pt.forEach((bond, index) => {
        expect(en[index].role).not.toBe(bond.role);
        expect(en[index].note).not.toBe(bond.note);
        expect(en[index].note.trim().length).toBeGreaterThan(20);
        if (bond.level === 'Cordial') expect(en[index].level).toBe('Cordial');
        else expect(en[index].level).not.toBe(bond.level);
      });
    }
  });

  it('reports unknown PT fields as fallback instead of claiming coverage', () => {
    const priv = privateStats(createInitialState());
    const unknownPriv = { ...priv, saudeNote: 'Nova nota PT' };
    expect(privateStatsNeedsFallback(unknownPriv)).toBe(true);
    expect(privateStatsInLang(unknownPriv, 'en').saudeNote).toBe('Nova nota PT');

    const bond = bondStats(createInitialState())[0];
    const unknownBond = { ...bond, note: 'Nova nota PT' };
    expect(bondStatsNeedsFallback([unknownBond])).toBe(true);
    expect(bondStatsInLang([unknownBond], 'en')[0].note).toBe('Nova nota PT');
  });
});

describe('BriefingScreen conditional auxiliary fallback', () => {
  it('shows no en-note at turn 0 or turn 12 without theatre progress', () => {
    for (const turn of [0, 12]) {
      const state = briefingState(turn);
      const html = renderEn(state);
      expect(html).not.toContain('data-testid="en-note"');
      expect(html).toContain('Tired');
      expect(html).toContain('D. Emília performs her duties discreetly');
      expect(html).not.toContain(privateStats(state).casaNote);
      expect(html).not.toContain(bondStats(state)[0].note);
    }
  });

  it('renders translated theatre progress without an auxiliary fallback', () => {
    const profile = theatreProfileFor('op_norte')!;
    const progress: OperationProgress = {
      opId: profile.opId,
      plan: profile.historicalPlan,
      startedTurn: 0,
      resolvedTurn: 0,
      score: 50,
      grade: 'historico',
      alternateHistory: false,
      phaseIndex: 1,
      status: 'emCurso',
      exposed: true,
      exposureRisk: 0,
    };
    const html = renderEn(briefingState(12, { [profile.opId]: progress }));
    const phase = profile.phases[0];
    const en = EN_THEATRE[profile.opId];
    expect(html).not.toContain('data-testid="en-note"');
    expect(html).not.toContain('Some auxiliary side-panel text remains in Portuguese.');
    expect(html).toContain('data-testid="theatre-card"');
    expect(html).toContain(en.name);
    const progressEn = en.phases?.[phase.id]?.progress?.historico;
    expect(progressEn).toBeDefined();
    expect(html).toContain(progressEn);
    expect(html).not.toContain(phase.progress.historico);
    expect(html).toContain('D. Emília performs her duties discreetly');
  });
});
