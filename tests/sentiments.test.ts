import { describe, expect, it } from 'vitest';
import {
  afterReport,
  advanceScene,
  applyEffect,
  chooseOption,
  createInitialState,
  currentScene,
  emptyOrders,
  enterScenes,
  resolveTurn,
  scenesForTurn,
  sceneById,
  startPrologue,
  LAST_TURN,
} from '../src/sim/engine';
import {
  ALT_SCENE_TURN,
  SENTIMENT_BANDS,
  altScenesForTurn,
  clampSentiments,
  initialSentiments,
  sentimentBand,
  sentimentMoves,
  type AltSceneDef,
  type EraSentimentConfig,
} from '../src/sim/sentiments';
import { ERA1961_SENTIMENTS, driftEra1961Sentiments } from '../src/content/era1961/sentiments';
import { ALT_SCENES } from '../src/content/era1961/altEvents';
import { ERA1974_SENTIMENTS, PREC_ALT_EVENTS } from '../src/content/era1974/sentiments';
import { CODEX } from '../src/content/era1961/codex';
import { requestsForTurn } from '../src/content/era1961/requests';
import { answerRequestsCompatibly } from '../scripts/qa/order-compatibility';
import { isValidGameState } from '../src/sim/persist';
import { mulberry32 } from '../src/sim/rng';
import type { GameState } from '../src/sim/types';

const SENTIMENT_CODEX: Record<string, string> = {
  nacionalistas: 'nacionalistas',
  catolicos: 'catolicos',
  africanistas: 'africanistas',
  republicanos: 'oposicao-democratica',
  socialistas: 'oposicao-democratica',
  monarquicos: 'monarquia',
};

function runScenesRandom(s: GameState, rng: () => number, picks: Record<string, string>): GameState {
  let guard = 0;
  while (s.phase === 'scene') {
    const scene = currentScene(s);
    if (!scene) throw new Error('scene phase without scene');
    const pick = scene.choices[Math.floor(rng() * scene.choices.length)].id;
    picks[scene.id] = pick;
    s = chooseOption(s, pick);
    s = advanceScene(s);
    if (++guard > 40) throw new Error('stuck in scenes');
  }
  return s;
}

function randomPlay(seed: number): { state: GameState; altSeen: string[] } {
  const rng = mulberry32(seed * 104729 + 17);
  const picks: Record<string, string> = {};
  const altSeen: string[] = [];
  let s = startPrologue(createInitialState(seed));
  s = enterScenes(s, -1);
  s = runScenesRandom(s, rng, picks);
  for (let t = 0; t <= LAST_TURN; t++) {
    s = enterScenes(s, t);
    if (s.phase === 'scene') {
      for (const id of s.sceneQueue) if (id.startsWith('alt_') || id.startsWith('prec_')) altSeen.push(id);
      s = runScenesRandom(s, rng, picks);
    }
    const o = answerRequestsCompatibly(s, emptyOrders(), (optionIds) =>
      optionIds[Math.floor(rng() * optionIds.length)],
    );
    const res = resolveTurn(s, o);
    s = afterReport(res.state);
  }
  return { state: s, altSeen };
}

function stateAt(turn: number): GameState {
  const base = createInitialState();
  return { ...base, phase: 'briefing', turn, playedScenes: ['p_santa_maria'] };
}

describe('historical sentiments (era-agnostic layer)', () => {
  it('keeps era configs complete for 1961–74 and for the 1974–76 PREC design, including monarchists', () => {
    for (const cfg of [ERA1961_SENTIMENTS, ERA1974_SENTIMENTS]) {
      expect(cfg.sentiments.length).toBeGreaterThanOrEqual(6);
      const ids = cfg.sentiments.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const def of cfg.sentiments) {
        expect(def.start).toBeGreaterThanOrEqual(0);
        expect(def.start).toBeLessThanOrEqual(100);
        expect(def.name.trim().length).toBeGreaterThan(3);
        expect(def.nameEn.trim().length).toBeGreaterThan(3);
        expect(def.blurb.trim().length).toBeGreaterThan(10);
        expect(def.blurbEn.trim().length).toBeGreaterThan(10);
        expect(def.name).not.toBe(def.nameEn);
      }
    }
    expect(ERA1961_SENTIMENTS.sentiments.map((s) => s.id)).toEqual([
      'nacionalistas',
      'catolicos',
      'africanistas',
      'republicanos',
      'socialistas',
      'monarquicos',
    ]);
    expect(ERA1974_SENTIMENTS.sentiments.some((s) => s.id === 'monarquicos')).toBe(true);
    expect(ERA1974_SENTIMENTS.sentiments.some((s) => s.id === 'comunistas')).toBe(true);
    expect(ERA1974_SENTIMENTS.sentiments.some((s) => s.id === 'conservadores')).toBe(true);
    // PREC alternative events map to the five post-April ending families and only use declared currents.
    const eraIds = new Set(ERA1974_SENTIMENTS.sentiments.map((s) => s.id));
    expect(PREC_ALT_EVENTS).toHaveLength(5);
    expect(new Set(PREC_ALT_EVENTS.map((e) => e.ending))).toEqual(
      new Set(['democracia1976', 'republica-popular', 'ordem-conservadora', 'guerra-civil', 'presidencialismo-spinolista']),
    );
    for (const ev of PREC_ALT_EVENTS) {
      expect(ev.currents.length).toBeGreaterThan(0);
      for (const c of ev.currents) expect(eraIds.has(c), `unknown PREC current ${c}`).toBe(true);
      expect(ev.titleEn).not.toBe(ev.title);
      expect(ev.summaryEn.length).toBeGreaterThan(30);
    }
    expect(PREC_ALT_EVENTS.some((e) => e.currents.includes('monarquicos'))).toBe(true);
  });

  it('initialises, clamps, bands and reports movement generically for any era config', () => {
    const synthetic: EraSentimentConfig = {
      eraId: 'test-era',
      title: 'Teste',
      titleEn: 'Test',
      sentiments: [
        { id: 'a', name: 'Corrente A', nameEn: 'Current A', blurb: 'Blurb A long enough', blurbEn: 'Blurb A long enough', start: 40 },
        { id: 'b', name: 'Corrente B', nameEn: 'Current B', blurb: 'Blurb B long enough', blurbEn: 'Blurb B long enough', start: 70 },
      ],
    };
    expect(initialSentiments(synthetic)).toEqual({ a: 40, b: 70 });
    expect(clampSentiments({ a: 95, b: 5 }, { a: 20, b: -20 })).toEqual({ a: 100, b: 0 });
    expect(clampSentiments({ a: 50, b: 50 }, { a: Number.NaN })).toEqual({ a: 50, b: 50 });
    expect(sentimentBand(0)).toBe('dormant');
    expect(sentimentBand(25)).toBe('latent');
    expect(sentimentBand(45)).toBe('alive');
    expect(sentimentBand(65)).toBe('mobilised');
    expect(sentimentBand(80)).toBe('rupture');
    for (const band of Object.keys(SENTIMENT_BANDS) as (keyof typeof SENTIMENT_BANDS)[]) {
      expect(SENTIMENT_BANDS[band].pt.length).toBeGreaterThan(2);
      expect(SENTIMENT_BANDS[band].en.length).toBeGreaterThan(2);
      expect(SENTIMENT_BANDS[band].pt).not.toBe(SENTIMENT_BANDS[band].en);
    }
    expect(sentimentMoves(synthetic, { a: 40, b: 70 }, { a: 44.5, b: 69.2 })).toEqual([
      { id: 'a', name: 'Corrente A', nameEn: 'Current A', delta: 4.5 },
    ]);
  });

  it('applies sentiment effects with clamping and drifts each quarter from institutions and decisions', () => {
    const base = createInitialState();
    const up = applyEffect(base, { sentiments: { monarquicos: 200, socialistas: -200 } });
    expect(up.sentiments.monarquicos).toBe(100);
    expect(up.sentiments.socialistas).toBe(0);
    expect(base.sentiments.monarquicos).toBe(26);

    const lowAuthority = stateAt(12);
    lowAuthority.meters.autoridade = 32;
    lowAuthority.meters.opiniao = 40;
    const highAuthority = stateAt(12);
    highAuthority.meters.autoridade = 72;
    highAuthority.meters.opiniao = 70;
    expect(driftEra1961Sentiments(lowAuthority).monarquicos).toBeGreaterThan(driftEra1961Sentiments(highAuthority).monarquicos + 1);
    expect(driftEra1961Sentiments(lowAuthority).monarquicos).toBeGreaterThan(0.8);

    const repressive = { ...stateAt(15), flags: { repressaoEstudantil: true, censura1961: true, rigorDesertores: true } };
    expect(driftEra1961Sentiments(repressive).socialistas).toBeGreaterThan(driftEra1961Sentiments(stateAt(15)).socialistas + 0.5);
    const reform = { ...stateAt(15), flags: { moreiraApoiado: true, autonomiaAceite: true, aberturaUniversitaria: true, alfabetizacao: true } };
    expect(driftEra1961Sentiments(reform).republicanos).toBeGreaterThan(driftEra1961Sentiments(stateAt(15)).republicanos);

    let s = startPrologue(createInitialState());
    s = enterScenes(s, -1);
    while (s.phase === 'scene') {
      s = chooseOption(s, currentScene(s)!.choices[0].id);
      s = advanceScene(s);
    }
    s = enterScenes(s, 0);
    while (s.phase === 'scene') {
      s = chooseOption(s, currentScene(s)!.choices[0].id);
      s = advanceScene(s);
    }
    const orders = emptyOrders();
    for (const req of requestsForTurn(0)) orders.answers[req.id] = req.options[0].id;
    const res = resolveTurn(s, orders);
    for (const def of ERA1961_SENTIMENTS.sentiments) {
      expect(res.state.sentiments[def.id]).toBeGreaterThanOrEqual(0);
      expect(res.state.sentiments[def.id]).toBeLessThanOrEqual(100);
    }
    expect(res.report.narrative.some((p) => p.startsWith('Sentimentos históricos:'))).toBe(true);
  });
});

describe('alternative events (1961–74 and cross-era engine)', () => {
  it('authors six complete, one-time alternative events with well-formed choices and flags', () => {
    expect(ALT_SCENES.length).toBe(6);
    expect(new Set(ALT_SCENES.map((s) => s.id)).size).toBe(ALT_SCENES.length);
    const sentimentIds = new Set(ERA1961_SENTIMENTS.sentiments.map((s) => s.id));
    for (const sc of ALT_SCENES) {
      expect(sc.turn).toBe(ALT_SCENE_TURN);
      expect(sc.id.startsWith('alt_')).toBe(true);
      expect(sceneById(sc.id)).toBe(sc);
      expect(sc.fromTurn).toBeGreaterThanOrEqual(0);
      expect(sc.toTurn).toBeLessThanOrEqual(LAST_TURN);
      expect(sc.fromTurn!).toBeLessThanOrEqual(sc.toTurn!);
      expect(sc.blocks.length).toBeGreaterThanOrEqual(4);
      expect(sc.choices.length).toBeGreaterThanOrEqual(2);
      expect(sc.eyebrow).toContain('Acontecimento alternativo');
      expect(sc.title.length).toBeGreaterThan(5);
      expect(sc.daysLater?.length).toBeGreaterThan(3);
      let flagged = false;
      for (const c of sc.choices) {
        expect(c.label.length).toBeGreaterThan(10);
        expect(c.outcome.length).toBeGreaterThan(60);
        expect(c.effects).toBeDefined();
        expect(Object.keys(c.effects?.sentiments ?? {}).length).toBeGreaterThan(0);
        for (const key of Object.keys(c.effects?.sentiments ?? {})) expect(sentimentIds.has(key)).toBe(true);
        if (c.effects?.flags && Object.keys(c.effects.flags).some((f) => f.startsWith('alt'))) flagged = true;
      }
      expect(flagged).toBe(true);
    }
    // Each sentiment has a codex entry that anchors its historical explanation.
    for (const def of ERA1961_SENTIMENTS.sentiments) {
      const entryId = SENTIMENT_CODEX[def.id];
      expect(CODEX.some((c) => c.id === entryId), `missing codex entry for ${def.id}`).toBe(true);
    }
  });

  it('fires only inside its turn window, only when triggered, and only once', () => {
    const monarquia = ALT_SCENES.find((s) => s.id === 'alt_causa_do_rei')!;
    const before = stateAt(5);
    before.sentiments.monarquicos = 90;
    before.meters.autoridade = 30;
    expect(altScenesForTurn([monarquia], before, 5)).toHaveLength(0);
    const after = stateAt(15);
    after.sentiments.monarquicos = 90;
    after.meters.autoridade = 30;
    expect(altScenesForTurn([monarquia], after, 15).map((s) => s.id)).toEqual(['alt_causa_do_rei']);
    after.sentiments.monarquicos = 20;
    expect(altScenesForTurn([monarquia], after, 15)).toHaveLength(0);
    after.sentiments.monarquicos = 90;
    after.playedScenes = [...after.playedScenes, 'alt_causa_do_rei'];
    expect(altScenesForTurn([monarquia], after, 15)).toHaveLength(0);
  });

  it('prepends triggered alternative events to the turn queue and records them as played once resolved', () => {
    const s = stateAt(15);
    s.sentiments.monarquicos = 90;
    s.meters.autoridade = 30;
    const queue = scenesForTurn(s, 15);
    expect(queue[0].id).toBe('alt_causa_do_rei');
    expect(queue.length).toBeGreaterThan(1);
    const entered = enterScenes(s, 15);
    expect(entered.phase).toBe('scene');
    expect(entered.sceneQueue[0]).toBe('alt_causa_do_rei');
    expect(isValidGameState(entered)).toBe(true);
    expect(currentScene(entered)?.id).toBe('alt_causa_do_rei');
    const chosen = chooseOption(entered, 'tolerar');
    expect(chosen.sentiments.monarquicos).toBe(100);
    expect(chosen.flags.altMonarquiaTolerada).toBe(true);
    expect(chosen.playedScenes).toContain('alt_causa_do_rei');
    const next = advanceScene(chosen);
    expect(next.sceneQueue[next.sceneIndex]).not.toBe('alt_causa_do_rei');
    expect(scenesForTurn(chosen, 15).some((sc) => sc.id === 'alt_causa_do_rei')).toBe(false);
  });

  it('checks that every alternative event is reachable through its trigger conditions', () => {
    const cases: { id: string; setup: (s: GameState) => void; turn: number }[] = [
      {
        id: 'alt_causa_do_rei',
        turn: 15,
        setup: (s) => {
          s.sentiments.monarquicos = 60;
          s.meters.autoridade = 40;
        },
      },
      {
        id: 'alt_greve_do_tejo',
        turn: 15,
        setup: (s) => {
          s.sentiments.socialistas = 60;
          s.meters.opiniao = 40;
        },
      },
      {
        id: 'alt_igreja_na_rua',
        turn: 15,
        setup: (s) => {
          s.sentiments.catolicos = 65;
          s.flags.vigiarIgreja = true;
        },
      },
      {
        id: 'alt_colonos_levantados',
        turn: 15,
        setup: (s) => {
          s.sentiments.africanistas = 65;
          s.flags.autonomiaAceite = true;
        },
      },
      {
        id: 'alt_frente_democratica',
        turn: 15,
        setup: (s) => {
          s.sentiments.republicanos = 60;
          s.sentiments.socialistas = 48;
          s.meters.opiniao = 45;
        },
      },
      {
        id: 'alt_liga_da_nacao',
        turn: 15,
        setup: (s) => {
          s.sentiments.nacionalistas = 70;
          s.flags.autonomiaAceite = true;
          s.flags.moreiraApoiado = true;
          s.flags.alfabetizacao = true;
        },
      },
    ];
    expect(cases.map((c) => c.id).sort()).toEqual(ALT_SCENES.map((s) => s.id).sort());
    for (const c of cases) {
      const s = stateAt(c.turn);
      c.setup(s);
      expect(altScenesForTurn(ALT_SCENES, s, c.turn).map((sc) => sc.id), `not reachable: ${c.id}`).toContain(c.id);
    }
  });

  it('stays era-agnostic: a synthetic era event queues through the same engine rules', () => {
    const syntheticAlt: AltSceneDef = {
      id: 'alt_test_era',
      turn: ALT_SCENE_TURN,
      trigger: (s) => (s.sentiments.a ?? 0) > 50,
      fromTurn: 0,
      toTurn: 30,
      eyebrow: 'Acontecimento alternativo · teste',
      dateLabel: 'Teste',
      title: 'Evento de teste',
      blocks: [{ kind: 'narrator', text: 'Teste.' }],
      choices: [
        { id: 'sim', label: 'Aceitar', outcome: 'Aceite.', effects: { sentiments: { a: 10 } } },
        { id: 'nao', label: 'Recusar', outcome: 'Recusado.' },
      ],
    };
    const s = createInitialState();
    s.sentiments.a = 60;
    expect(altScenesForTurn([syntheticAlt], s, 3).map((e) => e.id)).toEqual(['alt_test_era']);
    s.sentiments.a = 40;
    expect(altScenesForTurn([syntheticAlt], s, 3)).toHaveLength(0);
  });

  it('rejects saves with missing or out-of-bounds historical sentiments', () => {
    const valid = stateAt(3);
    expect(isValidGameState(valid)).toBe(true);
    const missing: GameState = { ...valid, sentiments: { ...valid.sentiments } };
    delete missing.sentiments.monarquicos;
    expect(isValidGameState(missing)).toBe(false);
    expect(isValidGameState({ ...valid, sentiments: { ...valid.sentiments, monarquicos: 120 } })).toBe(false);
    expect(isValidGameState({ ...valid, sentiments: { ...valid.sentiments, monarquicos: Number.NaN } })).toBe(false);
    expect(isValidGameState({ ...valid, sentiments: null })).toBe(false);
  });

  it('fires alternative events naturally across seeded random playthroughs and keeps state valid', () => {
    const fired: Record<string, number> = {};
    let runsWithAlt = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const { state, altSeen } = randomPlay(seed);
      expect(state.phase).toBe('epilogue');
      expect(isValidGameState(state)).toBe(true);
      if (altSeen.length > 0) runsWithAlt++;
      for (const id of altSeen) fired[id] = (fired[id] ?? 0) + 1;
      const cfg = state.turn >= 30 ? ERA1974_SENTIMENTS : ERA1961_SENTIMENTS;
      for (const def of cfg.sentiments) {
        expect(state.sentiments[def.id]).toBeGreaterThanOrEqual(0);
        expect(state.sentiments[def.id]).toBeLessThanOrEqual(100);
      }
    }
    console.log('alternative events fired across 80 random runs:', fired);
    expect(runsWithAlt).toBeGreaterThan(5);
    expect(Object.keys(fired).length).toBeGreaterThanOrEqual(3);
  }, 30000);
});
