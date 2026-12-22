import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  advanceScene,
  afterReport,
  baseNet,
  chooseOption,
  createInitialState,
  currentScene,
  delayedConsequenceReserveDelta,
  emptyOrders,
  enterScenes,
  estimatedReservesAfter,
  nextTheatreCue,
  operationCosts,
  requestCommitment,
  reserveBridgeForTurn,
  resolveTurn,
  sceneChoiceReserveDelta,
  startPrologue,
  troopUpkeepCost,
  validateOrders,
} from '../src/sim/engine';
import { requestsForTurn } from '../src/content/era1961/requests';
import { THEATRE_PROFILES, theatreProfileFor } from '../src/content/era1961/theatre';
import { TURN_INFO } from '../src/content/era1961/briefings';
import type { GameState, Orders } from '../src/sim/types';
import { I18nProvider, dictionaryEntry } from '../src/i18n';
import { BriefingScreen } from '../src/ui/Screens';
import { PrecCouncil } from '../src/ui/PrecCouncil';
import { WarRoom } from '../src/ui/WarRoom';
import { publicSourceRef } from '../src/ui/sourceRef';

const noop = () => undefined;

function render(node: ReturnType<typeof createElement>, lang: 'pt' | 'en' = 'pt'): string {
  return renderToStaticMarkup(createElement(I18nProvider, { lang, children: node }));
}

function playScenes(state: GameState): GameState {
  let s = state;
  let guard = 0;
  while (s.phase === 'scene') {
    const scene = currentScene(s);
    if (!scene) throw new Error('missing current scene');
    s = chooseOption(s, scene.choices[0].id);
    s = advanceScene(s);
    if (++guard > 50) throw new Error('scene loop stuck');
  }
  return s;
}

function answerFirst(state: GameState, base: Orders = emptyOrders()): Orders {
  const orders: Orders = {
    ...base,
    answers: { ...base.answers },
    ramos: { ...base.ramos },
    doutrina: { ...base.doutrina },
    operacoes: [...base.operacoes],
    opPlans: { ...(base.opPlans ?? {}) },
  };
  for (const req of requestsForTurn(state.turn)) orders.answers[req.id] = req.options[0].id;
  return orders;
}

describe('public source references', () => {
  it('translates internal dossier paths into short public labels', () => {
    expect(publicSourceRef('research/history/2026-12-16-operations-dossier.md §4.1', 'pt')).toBe(
      'Dossier de Operações, §4.1',
    );
    expect(publicSourceRef('research/history/2026-12-16-operations-dossier.md §4.1', 'en')).toBe(
      'Operations dossier, §4.1',
    );
    expect(publicSourceRef('research/history/2026-12-16-operations-dossier.md §5.8', 'en')).toBe(
      'Operations dossier, §5.8',
    );
    expect(publicSourceRef('research/history/other-dossier.md §2', 'pt')).toBe('Dossier histórico, §2');
    expect(publicSourceRef('research/history/other-dossier.md §2', 'en')).toBe('Historical dossier, §2');
    for (const raw of [
      'research/history/2026-12-16-operations-dossier.md §4.13',
      'research/history/other-dossier.md §2',
      'research/x.md',
    ]) {
      for (const lang of ['pt', 'en'] as const) {
        const out = publicSourceRef(raw, lang);
        expect(out).not.toMatch(/research\/|\.md\b/);
        expect(out.length).toBeGreaterThan(3);
      }
    }
    expect(publicSourceRef('Dossier, §4.2', 'pt')).toBe('Dossier, §4.2');
  });

  it('renders every theatre profile callout source without raw internal paths', () => {
    let count = 0;
    for (const profile of Object.values(THEATRE_PROFILES)) {
      for (const scene of Object.values(profile.scenes)) {
        const groups = [scene.callouts ?? [], ...Object.values(scene.calloutsByGrade ?? {})];
        for (const callouts of groups) {
          for (const c of callouts) {
            for (const lang of ['pt', 'en'] as const) {
              const out = publicSourceRef(c.sourceRef, lang);
              expect(out, `${profile.opId}/${scene.id}`).toBeTruthy();
              expect(out, `${profile.opId}/${scene.id}`).not.toMatch(/research\/|\.md\b/);
              expect(out, `${profile.opId}/${scene.id}`).toContain('§');
              count += 1;
            }
          }
        }
      }
    }
    expect(count).toBeGreaterThan(20);
    const view = readFileSync('src/ui/TheatreView.tsx', 'utf8');
    expect(view).toContain('publicSourceRef(c.sourceRef, lang)');
    expect(view).not.toContain(': {c.sourceRef}');
    expect(readFileSync('src/ui/Credits.tsx', 'utf8')).not.toContain('research/');
  });
});

describe('B4 treasury and contingent transparency', () => {
  it('reconciles report closing reserves to the next briefing and warroom across several turns', () => {
    let s = startPrologue(createInitialState(1961));
    s = playScenes(enterScenes(s, -1));
    let prevReport: ReturnType<typeof resolveTurn>['report'] | null = null;
    let sawSceneDelta = 0;
    const warroomByTurn: Record<number, GameState> = {};

    for (let turn = 0; turn <= 5; turn++) {
      expect(s.phase).toBe('briefing');
      expect(s.turn).toBe(turn);
      if (prevReport) {
        const delayed = delayedConsequenceReserveDelta(s, turn);
        expect(s.reservas, `briefing turn ${turn}`).toBe(prevReport.after.reservas + delayed);
        const bridge = reserveBridgeForTurn(s, turn);
        expect(bridge.priorReserves, `briefing bridge turn ${turn}`).toBe(prevReport.after.reservas);
        expect(bridge.delayedConsequences).toBe(delayed);
        expect(bridge.sceneDecisions).toBe(0);
        expect(bridge.other, `briefing other turn ${turn}`).toBe(0);
      }

      s = playScenes(enterScenes(s, turn));
      expect(s.phase).toBe('warroom');
      warroomByTurn[turn] = s;
      if (prevReport) {
        const bridge = reserveBridgeForTurn(s, turn);
        const delayed = delayedConsequenceReserveDelta(s, turn);
        const scenes = sceneChoiceReserveDelta(s, turn);
        if (scenes !== 0) sawSceneDelta += 1;
        expect(bridge.priorReserves, `warroom bridge turn ${turn}`).toBe(prevReport.after.reservas);
        expect(bridge.delayedConsequences).toBe(delayed);
        expect(bridge.sceneDecisions).toBe(scenes);
        expect(bridge.other, `warroom other turn ${turn}`).toBe(0);
        expect(
          bridge.priorReserves! + bridge.delayedConsequences + bridge.sceneDecisions + bridge.other,
          `warroom sum turn ${turn}`,
        ).toBe(s.reservas);
      }

      const orders = answerFirst(s);
      const expectedAfter = estimatedReservesAfter(s, orders);
      expect(expectedAfter).toBe(
        s.reservas +
          baseNet(s) -
          requestCommitment(orders) -
          orders.contingente * 25 -
          troopUpkeepCost(s.theatres.angola.tropas + orders.contingente) -
          operationCosts(orders),
      );
      const res = resolveTurn(s, orders);
      expect(res.state.reservas, `resolve turn ${turn}`).toBe(expectedAfter);
      expect(res.report.after.reservas).toBe(res.state.reservas);

      let next = afterReport(res.state);
      while (next.phase === 'theatre') next = nextTheatreCue(next);
      s = next;
      prevReport = res.report;
    }
    expect(sawSceneDelta).toBeGreaterThan(0);
  });

  it('renders the bridge, separates secret funds from the sum and explains the contingent', () => {
    let s = startPrologue(createInitialState(1961));
    s = playScenes(enterScenes(s, -1));
    for (let turn = 0; turn <= 4; turn++) {
      s = playScenes(enterScenes(s, turn));
      if (turn < 4) {
        const orders = answerFirst(s);
        s = afterReport(resolveTurn(s, orders).state);
        while (s.phase === 'theatre') s = nextTheatreCue(s);
      }
    }
    expect(s.phase).toBe('warroom');
    expect(s.turn).toBe(4);
    const sceneDelta = sceneChoiceReserveDelta(s, 4);
    expect(sceneDelta).not.toBe(0);

    const html = render(createElement(WarRoom, { state: s, onConfirm: noop, onOpenTerm: noop }), 'pt');
    const budgetList = html.match(/<dl class="budget-list">[\s\S]*?<\/dl>/)?.[0] ?? '';
    expect(budgetList).toContain('Reservas no fim do relatório anterior');
    expect(budgetList).toContain('Decisões de cena desde o relatório anterior');
    expect(budgetList).toContain('Reservas à entrada do trimestre');
    expect(budgetList).toContain('Reservas após as decisões');
    expect(budgetList).not.toContain('Fundos reservados disponíveis');
    expect(html).toContain('data-testid="budget-secret-funds"');
    expect(html).toContain('Fundos reservados disponíveis');
    expect(html).toContain('À parte: não entram nas reservas nem no total abaixo.');
    const expectedAfter = estimatedReservesAfter(s, emptyOrders());
    expect(html).toContain(`data-testid="reserves-after" aria-live="polite" aria-atomic="true">${Math.round(expectedAfter).toLocaleString('pt-PT')}<`);

    expect(html).toContain('data-testid="contingent-breakdown"');
    expect(html).toContain('Tropas já em Angola');
    expect(html).toContain('Reforço deste trimestre');
    expect(html).toContain('Total após envio');
    expect(html).toContain('Passos de 5 mil homens; máximo de 15 mil por trimestre.');
    expect(html).toContain('data-testid="contingent-cost-preview"');
    expect(html).toContain('Custo de envio');
    expect(dictionaryEntry('wr.secretNote')?.pt).toContain('À parte');

    const en = render(createElement(WarRoom, { state: s, onConfirm: noop, onOpenTerm: noop }), 'en');
    expect(en).toContain('Reserved funds available');
    expect(en).toContain('Separate from reserves: not included in the total below.');
    expect(en).toContain('Steps of 5k men; maximum 15k per quarter.');
    expect(en).toContain('Deployment cost');
  });
});

describe('B9 operation reauthorization gates', () => {
  const stateAt = (turn: number): GameState => {
    const base = createInitialState(1961);
    return {
      ...base,
      phase: 'warroom',
      turn,
      theatres: {
        ...base.theatres,
        angola: { ...base.theatres.angola, tropas: 20 },
      },
    };
  };

  for (const opId of ['op_sanzalas', 'op_comandos'] as const) {
    it(`blocks ${opId} while pending and renews once after conclusion`, () => {
      const state = stateAt(2);
      const profile = theatreProfileFor(opId)!;
      const historicalOrders: Orders = {
        ...emptyOrders(),
        ramos: { exercito: 40, forcaAerea: 20, fuzileiros: 40 },
        doutrina: { mobilidade: 30, ocupacao: 30, psicossocial: 40 },
        operacoes: [opId],
        opPlans: { [opId]: profile.historicalPlan },
      };
      const first = resolveTurn(state, answerFirst(state, historicalOrders));
      expect(first.state.operationProgress[opId].status).toBe('emCurso');
      const firstLines = first.report.narrative.filter((line) =>
        line.includes(`Teatro de Operações — ${profile.name}`),
      );
      expect(firstLines).toHaveLength(1);
      expect(firstLines[0]).not.toContain('[História alternativa]');

      let next = afterReport(first.state);
      while (next.phase === 'theatre') next = nextTheatreCue(next);
      const nextWarroom: GameState = { ...next, phase: 'warroom' };
      const alternateOrders: Orders = {
        ...historicalOrders,
        opPlans: { [opId]: { ...profile.historicalPlan, intel: 'reforcada' } },
      };
      const duplicateOrders = answerFirst(nextWarroom, alternateOrders);
      expect(validateOrders(nextWarroom, duplicateOrders).join(' ')).toContain('Operação em curso');
      expect(() => resolveTurn(nextWarroom, duplicateOrders)).toThrow('Operação em curso');

      const pending = resolveTurn(
        nextWarroom,
        answerFirst(nextWarroom, { ...historicalOrders, operacoes: [], opPlans: {} }),
      );
      expect(pending.state.operationProgress[opId].status).toBe('concluida');
      let afterPending = afterReport(pending.state);
      while (afterPending.phase === 'theatre') afterPending = nextTheatreCue(afterPending);
      const renewalWarroom: GameState = { ...afterPending, phase: 'warroom' };
      const renewalOrders = answerFirst(renewalWarroom, alternateOrders);
      expect(validateOrders(renewalWarroom, renewalOrders)).toEqual([]);

      const baseline = resolveTurn(
        renewalWarroom,
        answerFirst(renewalWarroom, { ...renewalOrders, operacoes: [], opPlans: {} }),
      );
      const renewed = resolveTurn(renewalWarroom, renewalOrders);
      const progress = renewed.state.operationProgress[opId];
      expect(renewed.state.reservas).toBe(baseline.state.reservas - operationCosts(renewalOrders));
      expect(progress.alternateHistory).toBe(true);
      expect(progress.status).toBe('emCurso');
      expect(renewed.state.theatreQueue.filter((cue) => cue.opId === opId)).toHaveLength(1);
      const renewalLines = renewed.report.narrative.filter((line) =>
        line.includes(`Teatro de Operações — ${profile.name}`),
      );
      expect(renewalLines).toHaveLength(1);
      expect(renewalLines[0]).toContain('[História alternativa]');

      let afterRenewal = afterReport(renewed.state);
      while (afterRenewal.phase === 'theatre') afterRenewal = nextTheatreCue(afterRenewal);
      const phaseWarroom: GameState = { ...afterRenewal, phase: 'warroom' };
      const phaseResult = resolveTurn(phaseWarroom, answerFirst(phaseWarroom));
      expect(phaseResult.state.operationProgress[opId].status).toBe('concluida');
      const phaseLines = phaseResult.report.narrative.filter((line) =>
        line.includes(`Teatro de Operações — ${profile.name}`),
      );
      expect(phaseLines).toHaveLength(1);
      expect(phaseLines[0].includes('[História alternativa]')).toBe(progress.alternateHistory);
    });
  }

  it('shows pending, concluded and renewal states in PT and EN', () => {
    const progressFor = (opId: string, status: 'emCurso' | 'concluida'): GameState['operationProgress'][string] => {
      const profile = theatreProfileFor(opId)!;
      return {
        opId,
        plan: profile.historicalPlan,
        startedTurn: 1,
        resolvedTurn: 1,
        score: 50,
        grade: 'historico',
        alternateHistory: false,
        phaseIndex: status === 'emCurso' ? 1 : profile.phases.length,
        status,
        exposed: false,
        exposureRisk: 0,
      };
    };
    const pendingState = { ...stateAt(2), operationProgress: { op_norte: progressFor('op_norte', 'emCurso') } };
    const pendingPt = render(createElement(WarRoom, { state: pendingState, onConfirm: noop, onOpenTerm: noop }), 'pt');
    const pendingEn = render(createElement(WarRoom, { state: pendingState, onConfirm: noop, onOpenTerm: noop }), 'en');
    expect(pendingPt).toContain('Em curso — as fases seguintes são automáticas; não requer nova autorização nem pagamento.');
    expect(pendingEn).toContain('In progress — further phases are automatic; no new authorisation or payment.');
    expect(pendingPt).toMatch(/<button(?=[^>]*disabled)(?=[^>]*data-op="op_norte")[^>]*>/);

    const outsideState = { ...stateAt(3), operationProgress: { op_norte: progressFor('op_norte', 'emCurso') } };
    const outsideHtml = render(createElement(WarRoom, { state: outsideState, onConfirm: noop, onOpenTerm: noop }), 'pt');
    expect(outsideHtml).toContain('data-op="op_norte"');
    expect(outsideHtml).toContain('Em curso — as fases seguintes são automáticas; não requer nova autorização nem pagamento.');
    expect(outsideHtml).toMatch(/<button(?=[^>]*disabled)(?=[^>]*data-op="op_norte")[^>]*>/);

    const concludedState = { ...stateAt(2), operationProgress: { op_norte: progressFor('op_norte', 'concluida') } };
    expect(render(createElement(WarRoom, { state: concludedState, onConfirm: noop, onOpenTerm: noop }), 'pt')).toContain('Concluída — não pode ser repetida.');
    expect(render(createElement(WarRoom, { state: concludedState, onConfirm: noop, onOpenTerm: noop }), 'en')).toContain('Concluded — cannot be repeated.');

    const renewalState = { ...stateAt(8), operationProgress: { op_guine_patrulhas: progressFor('op_guine_patrulhas', 'concluida') } };
    expect(render(createElement(WarRoom, { state: renewalState, onConfirm: noop, onOpenTerm: noop }), 'pt')).toContain('Disponível para renovar — nova autorização e custo.');
    expect(render(createElement(WarRoom, { state: renewalState, onConfirm: noop, onOpenTerm: noop }), 'en')).toContain('Available to renew — new authorisation and cost.');
  });
});

describe('B10 copy and accessible sentiment explanations', () => {
  it('tightens copy keys and changes the fine-tune label when expanded', () => {
    expect(dictionaryEntry('wr.finetuneToggle')).toEqual({ pt: 'Ajustar finamente', en: 'Fine-tune' });
    expect(dictionaryEntry('wr.finetuneHide')).toEqual({ pt: 'Recolher ajuste', en: 'Hide fine-tune' });
    expect(dictionaryEntry('set.resetShort')).toEqual({ pt: 'Repor', en: 'Reset' });
    const hint = dictionaryEntry('sc.hint')!;
    expect(hint.pt).not.toMatch(/ouvir|Clique/i);
    expect(hint.en).not.toMatch(/Click/i);
    expect(hint.pt).not.toBe(hint.en);

    const warRoom = readFileSync('src/ui/WarRoom.tsx', 'utf8');
    expect(warRoom).toContain("fineTuneOpen ? t('wr.finetuneHide') : t('wr.finetuneToggle')");
    const app = readFileSync('src/App.tsx', 'utf8');
    expect(app).toContain("{tr('set.resetShort')}");
    expect(app).toContain('testId="leave-confirm-modal"');
    expect(dictionaryEntry('cf.leaveTitle')).toEqual({ pt: 'Voltar ao menu?', en: 'Back to the menu?' });
    expect(dictionaryEntry('cf.leaveNote')!.pt).toContain('O rascunho fica guardado.');
    for (const key of [
      'br.lookAhead',
      'br.bondsNote',
      'br.sentimentWhy',
      'br.sentimentExplain',
      'wr.finetuneHide',
      'set.resetShort',
      'cf.leaveTitle',
      'cf.leaveNote',
      'cf.leaveConfirm',
      'wr.secretNote',
      'wr.prevReportReserves',
      'wr.delayedConsequences',
      'wr.sceneDecisions',
      'wr.otherAdjustments',
      'wr.contingentExistingLabel',
      'wr.contingentReinforcementLabel',
      'wr.contingentTotalLabel',
      'wr.contingentStepNote',
      'wr.contingentSendCost',
    ] as const) {
      const entry = dictionaryEntry(key)!;
      expect(entry, key).toBeDefined();
      expect(entry.pt.trim().length, key).toBeGreaterThan(0);
      expect(entry.en.trim().length, key).toBeGreaterThan(0);
      expect(entry.pt, `${key} untranslated`).not.toBe(entry.en);
    }
  });

  it('renders accessible sentiment details, bonds note and newspaper look-ahead framing', () => {
    const briefing = render(
      createElement(BriefingScreen, {
        state: { ...createInitialState(), phase: 'briefing', turn: 0 },
        onOpenCouncil: noop,
        onOpenTerm: noop,
      }),
      'pt',
    );
    expect(briefing).toContain('data-testid="newspaper-lookahead"');
    expect(briefing).toContain('Abertura do período · inclui os assuntos que marcam os meses seguintes');
    expect(briefing).toContain('data-testid="bonds-note"');
    expect(briefing).toContain('Laços narrativos — não alteram indicadores nem decisões.');
    expect(briefing).toContain('<details class="sentiment-help">');
    expect(briefing).toContain('Explicação do sentimento');
    expect(briefing).not.toContain('title="Correntes');

    const briefingEn = render(
      createElement(BriefingScreen, {
        state: { ...createInitialState(), phase: 'briefing', turn: 0 },
        onOpenCouncil: noop,
        onOpenTerm: noop,
      }),
      'en',
    );
    expect(briefingEn).toContain('Period opening · includes the issues shaping the months ahead');
    expect(briefingEn).toContain('Narrative bonds — they do not change indicators or decisions.');
    expect(briefingEn).toContain('<details class="sentiment-help">');
    expect(briefingEn).toContain('Sentiment explanation');

    const precState: GameState = {
      ...createInitialState(),
      phase: 'warroom',
      turn: 30,
      sentiments: {
        monarquicos: 18,
        catolicos: 55,
        republicanos: 46,
        comunistas: 44,
        conservadores: 38,
        retornados: 42,
      },
    };
    const precEn = render(
      createElement(PrecCouncil, { state: precState, onConfirm: noop, onOpenTerm: noop }),
      'en',
    );
    expect(precEn).toContain('data-sentiment="monarquicos"');
    expect(precEn).toContain('<details class="sentiment-help">');
    expect(precEn).toContain('Restorationists, notables and old elites looking for an authority above the parties.');
    expect(precEn).toContain('Sentiment explanation');

    const journal = readFileSync('src/ui/Journal.tsx', 'utf8');
    const rail = readFileSync('src/ui/ViewRail.tsx', 'utf8');
    expect(journal).toContain('SentimentDetail');
    expect(journal).not.toContain('title={row.blurb}');
    expect(rail).toContain('SentimentDetail');
    expect(rail).not.toContain('title={row.blurb}');
    expect(TURN_INFO[0].period.length).toBeGreaterThan(3);
  });
});

describe('Archive layout guard', () => {
  it('keeps archive items at natural height inside the scrolling list', () => {
    const css = readFileSync('src/ui/styles.css', 'utf8');
    const rules = [...css.matchAll(/\.archive-item\s*\{([^}]*)\}/g)].map((match) => match[1]);
    const touchRule = rules[rules.length - 1];
    expect(touchRule).toContain('min-height: 44px');
    expect(touchRule).toMatch(/flex-shrink:\s*0|flex:\s*none/);
    expect(css).toMatch(/\.archive-list\s*\{[^}]*overflow-y:\s*auto/);
    expect(css).toMatch(/\.archive-modal\s*\{[^}]*overflow-y:\s*auto/);
    expect(css).toMatch(/\.archive-entry-head\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(readFileSync('src/ui/Archive.tsx', 'utf8')).toContain('backdropClassName="archive-backdrop"');
  });
});
