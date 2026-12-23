import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { dictionaryEntry, I18nProvider, translate } from '../src/i18n';
import {
  EN_ROLES,
  EN_SCENES,
  interludeInLang,
  roleInLang,
  sceneInLang,
} from '../src/content/era1961/en';
import { SCENES } from '../src/content/era1961/scenes';
import { ALT_SCENES } from '../src/content/era1961/altEvents';
import { PREC_ALT_SCENES } from '../src/content/era1974/altEvents';
import { PREC_SCENES } from '../src/content/era1974/scenes';
import { DEFAULT_INTERLUDE, INTERLUDES } from '../src/content/era1961/interludes';
import { TURN_INFO } from '../src/content/era1961/briefings';
import { createInitialState } from '../src/sim/engine';
import type { GameState } from '../src/sim/types';
import { turnInfoInLang } from '../src/ui/turnLabels';
import { SceneView } from '../src/ui/SceneView';
import { PrecCouncil } from '../src/ui/PrecCouncil';
import { GuidedCouncil } from '../src/ui/GuidedCouncil';
import { WarRoom } from '../src/ui/WarRoom';
import { BriefingScreen } from '../src/ui/Screens';
import { theatreProfileFor } from '../src/content/era1961/theatre';
import { EN_THEATRE } from '../src/content/era1961/theatre/en';
import type { OperationProgress } from '../src/sim/types';

const ALL_SCENES = [...SCENES, ...ALT_SCENES, ...PREC_ALT_SCENES];
const noop = () => undefined;

function stateAt(phase: GameState['phase'], turn: number): GameState {
  return { ...createInitialState(), phase, turn };
}

function renderEn(node: ReactNode): string {
  return renderToStaticMarkup(createElement(I18nProvider, { lang: 'en', children: node }));
}

describe('i18n tail — roles and interludes', () => {
  it('translates every speech role in the 91-scene corpus', () => {
    expect(ALL_SCENES).toHaveLength(91);
    const roles = new Set<string>();
    let speechBlocks = 0;

    for (const scene of ALL_SCENES) {
      const loc = sceneInLang(scene, 'en');
      expect(loc.translated, scene.id).toBe(true);
      scene.blocks.forEach((block, index) => {
        if (block.kind !== 'speech' || !block.role) return;
        speechBlocks += 1;
        roles.add(block.role);
        expect(EN_ROLES[block.role], `${scene.id}: ${block.role}`).toBeDefined();
        expect(loc.scene.blocks[index].role).toBe(roleInLang(block.role, 'en'));
        expect(loc.scene.blocks[index].role).not.toBe(block.role);
      });
    }

    expect(speechBlocks).toBe(92);
    expect(roles.size).toBe(37);
    expect(roleInLang('Secretária particular', 'en')).toBe('Private secretary');
  });

  it('uses the EN interlude days instead of raw PT daysLater', () => {
    expect(ALL_SCENES.filter((item) => item.daysLater)).toHaveLength(77);
    for (const scene of ALL_SCENES.filter((item) => item.daysLater)) {
      const fallback = INTERLUDES[scene.id] ?? DEFAULT_INTERLUDE;
      const loc = interludeInLang(scene, 'en', fallback);
      expect(loc.translated, scene.id).toBe(true);
      expect(loc.days, scene.id).toBe(EN_SCENES[scene.id].interlude?.days);
      expect(loc.days, scene.id).not.toBe(scene.daysLater);
    }

    const scene = SCENES.find((item) => item.id === 't1_gente')!;
    const state: GameState = {
      ...stateAt('scene', scene.turn),
      sceneQueue: [scene.id],
      sceneIndex: 0,
      chosenChoiceId: scene.choices[0].id,
    };
    const html = renderEn(
      createElement(SceneView, { state, onChoose: noop, onContinue: noop, onOpenTerm: noop }),
    );
    expect(html).toContain(EN_SCENES[scene.id].interlude!.days);
    expect(html).not.toContain(scene.daysLater!);
  });

  it('has PT/EN interlude parity for all ten PREC scenes', () => {
    expect(PREC_SCENES).toHaveLength(10);
    for (const scene of PREC_SCENES) {
      const en = EN_SCENES[scene.id].interlude;
      const pt = INTERLUDES[scene.id];
      expect(en, scene.id).toBeDefined();
      expect(pt, scene.id).toBeDefined();
      expect(en!.days.trim().length, scene.id).toBeGreaterThan(0);
      expect(en!.line.trim().length, scene.id).toBeGreaterThan(20);
      expect(en!.days).not.toBe(scene.daysLater);
      expect(en!.line).not.toBe(pt!.line);
      const loc = interludeInLang(scene, 'en', pt!);
      expect(loc).toEqual({ days: en!.days, line: en!.line, translated: true });
    }
  });
});

describe('i18n tail — turn labels and auxiliary UI', () => {
  it('localizes every chapter and the PREC period labels without changing PT', () => {
    for (const info of TURN_INFO) {
      expect(turnInfoInLang(info, 'en').chapter).not.toBe(info.chapter);
      expect(turnInfoInLang(info, 'pt')).toEqual(info);
    }
    expect(turnInfoInLang(TURN_INFO[30], 'en')).toEqual({
      period: 'April — September 1974',
      chapter: 'Book VI · The Junta and the silent majority',
      short: 'Apr–Sep 1974',
    });
    expect(turnInfoInLang(TURN_INFO[34], 'en').period).toBe('December 1975 — July 1976');
  });

  it('renders English chapter and period labels in both council screens', () => {
    const state = stateAt('warroom', 30);
    const prec = renderEn(
      createElement(PrecCouncil, { state, onConfirm: noop, onOpenTerm: noop }),
    );
    const guided = renderEn(createElement(GuidedCouncil, { state, onConfirm: noop }));
    for (const html of [prec, guided]) {
      expect(html).toContain('Book VI · The Junta and the silent majority');
      expect(html).toContain('April — September 1974');
      expect(html).not.toContain(TURN_INFO[30].chapter);
      expect(html).not.toContain(TURN_INFO[30].period);
    }
  });

  it('renders translated WarRoom contingent, doctrine, branch and fit text', () => {
    const html = renderEn(
      createElement(WarRoom, { state: stateAt('warroom', 0), onConfirm: noop, onOpenTerm: noop }),
    );
    for (const text of [
      'Contingent to send this quarter',
      'Employment doctrine · percentage allocation',
      'Mobility and rapid strike',
      'Armed Forces branches · percentage allocation',
      'Marines and Commandos',
      'Branch and doctrine coherence:',
    ]) {
      expect(html).toContain(text);
    }
    for (const text of [
      'Contingente a enviar este trimestre',
      'Doutrina de emprego · repartição percentual',
      'Ramos das Forças Armadas · repartição percentual',
      'Coerência entre ramos e doutrina:',
    ]) {
      expect(html).not.toContain(text);
    }
    expect(translate('en', 'wr.contingentCost')).toBe('Each thousand men costs');
    expect(translate('pt', 'wr.contingentCost')).toBe('Cada mil homens custa');
  });

  it('keeps briefing auxiliary text translated when theatre progress exists', () => {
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
    const state = { ...stateAt('briefing', 12), operationProgress: { [profile.opId]: progress } };
    const html = renderEn(
      createElement(BriefingScreen, {
        state,
        onOpenCouncil: noop,
        onOpenTerm: noop,
      }),
    );
    const phase = profile.phases[0];
    const en = EN_THEATRE[profile.opId];
    expect(html).toContain('Control: state presence (0–100%)');
    expect(html).toContain('Second front opened in Tite');
    expect(html).toContain('Third front opened by FRELIMO');
    expect(html).not.toContain('Some auxiliary side-panel text remains in Portuguese.');
    expect(html).not.toContain('data-testid="en-note"');
    expect(html).toContain(en.name);
    const progressEn = en.phases?.[phase.id]?.progress?.historico;
    expect(progressEn).toBeDefined();
    expect(html).toContain(progressEn);
    expect(html).not.toContain(phase.progress.historico);
    expect(html).not.toContain('Controlo: presença do Estado');
    expect(html).not.toContain('Segunda frente aberta em Tite');
    expect(html).not.toContain('Terceira frente aberta pela FRELIMO');
    expect(html).toContain('Volume XXXV · No. 10,412');
    expect(html).toContain('Certified by Censorship');
    expect(html).not.toContain('Certificada pela Censura');
  });

  it('keeps the new auxiliary strings non-empty with PT/EN parity', () => {
    const keys = [
      'wr.contingentTitle',
      'wr.contingentCost',
      'wr.contingentUpkeep',
      'wr.doctrineTitle',
      'wr.doctrine.mobilidade',
      'wr.doctrineBlurb.mobilidade',
      'wr.branchTitle',
      'wr.branch.forcaAerea',
      'wr.branchBlurb.fuzileiros',
      'wr.fitLabel',
      'wr.fitWeak',
      'wr.fitHelp',
      'br.angolaCaption',
      'br.guineCaption',
      'br.guineNoteLow',
      'br.guineNoteHigh',
      'br.mozCaption',
      'br.mozNoteLow',
      'br.mozNoteHigh',
      'br.auxFallback',
      'br.newspaperVolume',
      'br.newspaperPrice',
      'br.newspaperFooter',
      'sc.interludeEnNote',
    ] as const;
    for (const key of keys) {
      const entry = dictionaryEntry(key);
      expect(entry, key).toBeDefined();
      expect(entry!.pt.trim().length, key).toBeGreaterThan(0);
      expect(entry!.en.trim().length, key).toBeGreaterThan(0);
      expect(entry!.en, key).not.toBe(entry!.pt);
    }
  });
});
