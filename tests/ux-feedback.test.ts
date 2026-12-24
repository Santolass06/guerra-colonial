import { describe, expect, it } from 'vitest';
import { createInitialState, emptyOrders, PERCENT_STEP, validateOrders } from '../src/sim/engine';
import { BRANCH_KEYS, DOCTRINE_AXES, mixFit, type GameState, type MeterKey, type Orders, type TurnReport } from '../src/sim/types';
import {
  applyWarRoomPreset,
  defaultMix,
  matchWarRoomPreset,
  rebalanceMix,
  WARROOM_PRESETS,
  warRoomPreset,
} from '../src/ui/warroomMix';
import {
  THEATRE_ZOOM_DEFAULT,
  THEATRE_ZOOM_LEVELS,
  THEATRE_ZOOM_MAX,
  atMaxTheatreZoom,
  atMinTheatreZoom,
  clampTheatreZoom,
  stepTheatreZoom,
} from '../src/ui/theatreZoom';
import {
  JOURNAL_PANEL_ID,
  buildJournalTurns,
  journalSentiments,
  journalTheatreName,
  meterBand,
} from '../src/ui/journalData';
import { dictionaryEntry } from '../src/i18n';
import { TURN_INFO } from '../src/content/era1961/briefings';
import { requestById, requestsForTurn } from '../src/content/era1961/requests';
import { requestInLang } from '../src/content/era1961/en';
import { periodInLang } from '../src/ui/turnLabels';

function reportFor(
  turn: number,
  beforeMeters: Record<MeterKey, number>,
  afterMeters: Record<MeterKey, number>,
  beforeReservas: number,
  afterReservas: number,
  warnings: string[],
  war: Partial<TurnReport['war']> = {},
): TurnReport {
  const angola = (controlo: number) => ({ controlo, guerrilha: 10, apoio: 52, tropas: 5 });
  return {
    turn,
    periodLabel: TURN_INFO[turn].period,
    title: `Relatório ${turn}`,
    narrative: ['Narrativa de teste.'],
    war: {
      militaresMortos: 0,
      civisMortos: 0,
      guerrilhaMortos: 0,
      controloDelta: 0,
      guerrilhaDelta: 0,
      apoioDelta: 0,
      tropas: 5,
      ...war,
    },
    before: { reservas: beforeReservas, meters: beforeMeters, angola: angola(50) },
    after: { reservas: afterReservas, meters: afterMeters, angola: angola(50) },
    press: [],
    warnings,
  };
}

function expectValidMix(out: Record<string, number>, keys: readonly string[], label: string): void {
  let total = 0;
  for (const k of keys) {
    const v = out[k];
    expect(Number.isInteger(v), `${label} ${k}=${v}`).toBe(true);
    expect(v, `${label} ${k}=${v}`).toBeGreaterThanOrEqual(0);
    expect(v, `${label} ${k}=${v}`).toBeLessThanOrEqual(100);
    expect(v % PERCENT_STEP, `${label} ${k}=${v}`).toBe(0);
    total += v;
  }
  expect(total, `${label} sum`).toBe(100);
}

describe('WarRoom fine-tune mix helpers', () => {
  it('starts from the 50/30/20 default for doctrine and branches without sharing references', () => {
    const doctrine = defaultMix(DOCTRINE_AXES);
    const branches = defaultMix(BRANCH_KEYS);
    expect(doctrine).toEqual({ mobilidade: 50, ocupacao: 30, psicossocial: 20 });
    expect(branches).toEqual({ exercito: 50, forcaAerea: 30, fuzileiros: 20 });
    expect(doctrine).toEqual(emptyOrders().doutrina);
    expect(branches).toEqual(emptyOrders().ramos);
    expect(defaultMix(DOCTRINE_AXES)).not.toBe(doctrine);
    expectValidMix(doctrine, DOCTRINE_AXES, 'doctrine default');
    expectValidMix(branches, BRANCH_KEYS, 'branch default');
    const shifted = rebalanceMix(doctrine, DOCTRINE_AXES, 'psicossocial', 0);
    expect(shifted).not.toEqual(doctrine);
    expect(defaultMix(DOCTRINE_AXES)).toEqual(doctrine);
    expect(defaultMix(BRANCH_KEYS)).toEqual(branches);
  });

  it('redistributes proportionally to the current mix and reaches 30/50/20 via the fine-tune sliders', () => {
    const base = defaultMix(DOCTRINE_AXES);
    const shifted = rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', 50);
    expect(shifted).toEqual({ mobilidade: 35, ocupacao: 50, psicossocial: 15 });
    expect(base).toEqual({ mobilidade: 50, ocupacao: 30, psicossocial: 20 });
    const step2 = rebalanceMix(shifted, DOCTRINE_AXES, 'psicossocial', 20);
    expect(step2).toEqual({ mobilidade: 35, ocupacao: 45, psicossocial: 20 });
    const step3 = rebalanceMix(step2, DOCTRINE_AXES, 'ocupacao', 50);
    expect(step3).toEqual({ mobilidade: 30, ocupacao: 50, psicossocial: 20 });
  });

  it('lets one doctrine be ignored down to 0 and reaches 50/50/0, 0/0/100 and 100/0/0', () => {
    const base = defaultMix(DOCTRINE_AXES);
    const ignored = rebalanceMix(base, DOCTRINE_AXES, 'psicossocial', 0);
    expect(ignored).toEqual({ mobilidade: 60, ocupacao: 40, psicossocial: 0 });
    expect(rebalanceMix(ignored, DOCTRINE_AXES, 'mobilidade', 50)).toEqual({ mobilidade: 50, ocupacao: 50, psicossocial: 0 });
    expect(rebalanceMix(ignored, DOCTRINE_AXES, 'ocupacao', 50)).toEqual({ mobilidade: 50, ocupacao: 50, psicossocial: 0 });
    expect(rebalanceMix(base, DOCTRINE_AXES, 'psicossocial', 100)).toEqual({ mobilidade: 0, ocupacao: 0, psicossocial: 100 });
    expect(rebalanceMix(base, DOCTRINE_AXES, 'mobilidade', 100)).toEqual({ mobilidade: 100, ocupacao: 0, psicossocial: 0 });
    const zeroMov = rebalanceMix(base, DOCTRINE_AXES, 'mobilidade', 0);
    expect(zeroMov).toEqual({ mobilidade: 0, ocupacao: 60, psicossocial: 40 });
    expect(rebalanceMix(zeroMov, DOCTRINE_AXES, 'ocupacao', 0)).toEqual({ mobilidade: 0, ocupacao: 0, psicossocial: 100 });
    expect(rebalanceMix(zeroMov, DOCTRINE_AXES, 'psicossocial', 0)).toEqual({ mobilidade: 0, ocupacao: 100, psicossocial: 0 });
  });

  it('keeps a zero other at zero and splits equally in 5s when both others are zero', () => {
    const withZero = { mobilidade: 60, ocupacao: 40, psicossocial: 0 };
    expect(rebalanceMix(withZero, DOCTRINE_AXES, 'mobilidade', 20)).toEqual({ mobilidade: 20, ocupacao: 80, psicossocial: 0 });
    const onlyOne = { mobilidade: 100, ocupacao: 0, psicossocial: 0 };
    expect(rebalanceMix(onlyOne, DOCTRINE_AXES, 'mobilidade', 50)).toEqual({ mobilidade: 50, ocupacao: 25, psicossocial: 25 });
    expect(rebalanceMix(onlyOne, DOCTRINE_AXES, 'mobilidade', 35)).toEqual({ mobilidade: 35, ocupacao: 35, psicossocial: 30 });
    const branches = defaultMix(BRANCH_KEYS);
    const ignored = rebalanceMix(branches, BRANCH_KEYS, 'fuzileiros', 0);
    expect(ignored).toEqual({ exercito: 60, forcaAerea: 40, fuzileiros: 0 });
    expect(rebalanceMix(ignored, BRANCH_KEYS, 'exercito', 50)).toEqual({ exercito: 50, forcaAerea: 50, fuzileiros: 0 });
  });

  it('snaps inputs to multiples of 5 and never produces out-of-range or non-100 mixes', () => {
    const base = defaultMix(DOCTRINE_AXES);
    expect(rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', 33)).toEqual({ mobilidade: 45, ocupacao: 35, psicossocial: 20 });
    expect(rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', -20)).toEqual(rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', 0));
    expect(rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', 140)).toEqual(rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', 100));
    expect(rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', Number.NaN)).toEqual(rebalanceMix(base, DOCTRINE_AXES, 'ocupacao', 0));

    const rawMixes: Record<(typeof DOCTRINE_AXES)[number], number>[] = [
      { mobilidade: 50, ocupacao: 30, psicossocial: 20 },
      { mobilidade: 100, ocupacao: 0, psicossocial: 0 },
      { mobilidade: 0, ocupacao: 100, psicossocial: 0 },
      { mobilidade: 0, ocupacao: 0, psicossocial: 100 },
      { mobilidade: 35, ocupacao: 50, psicossocial: 15 },
      { mobilidade: 5, ocupacao: 90, psicossocial: 5 },
      { mobilidade: 0, ocupacao: 65, psicossocial: 35 },
    ];
    for (const mix of rawMixes) {
      for (const key of DOCTRINE_AXES) {
        for (let value = -10; value <= 110; value += 5) {
          const out = rebalanceMix(mix, DOCTRINE_AXES, key, value);
          const label = JSON.stringify({ mix, key, value, out });
          expectValidMix(out, DOCTRINE_AXES, label);
          expect(out[key], label).toBe(Math.max(0, Math.min(100, Math.round(value / 5) * 5)));
        }
      }
    }
    const branchMixes: Record<(typeof BRANCH_KEYS)[number], number>[] = [
      { exercito: 50, forcaAerea: 30, fuzileiros: 20 },
      { exercito: 100, forcaAerea: 0, fuzileiros: 0 },
      { exercito: 0, forcaAerea: 100, fuzileiros: 0 },
      { exercito: 0, forcaAerea: 0, fuzileiros: 100 },
      { exercito: 60, forcaAerea: 40, fuzileiros: 0 },
      { exercito: 5, forcaAerea: 5, fuzileiros: 90 },
    ];
    for (const mix of branchMixes) {
      for (const key of BRANCH_KEYS) {
        for (let value = 0; value <= 100; value += 5) {
          const out = rebalanceMix(mix, BRANCH_KEYS, key, value);
          const label = JSON.stringify({ mix, key, value, out });
          expectValidMix(out, BRANCH_KEYS, label);
          expect(out[key], label).toBe(value);
        }
      }
    }
  });
});

describe('WarRoom presets', () => {
  it('defines four coherent presets summing to 100 in steps of 5 for both groups', () => {
    expect(WARROOM_PRESETS.map((p) => p.id)).toEqual(['equilibrado', 'golpeRapido', 'ocupacaoControlo', 'accaoPsicologica']);
    for (const preset of WARROOM_PRESETS) {
      expectValidMix(preset.ramos, BRANCH_KEYS, `${preset.id} ramos`);
      expectValidMix(preset.doutrina, DOCTRINE_AXES, `${preset.id} doutrina`);
    }
  });

  it('keeps Equilibrado at the 50/30/20 defaults and reaches the operation gates with the themed presets', () => {
    const equilibrado = warRoomPreset('equilibrado');
    expect(equilibrado.ramos).toEqual(emptyOrders().ramos);
    expect(equilibrado.doutrina).toEqual(emptyOrders().doutrina);
    const golpe = warRoomPreset('golpeRapido');
    expect(golpe.doutrina.mobilidade).toBeGreaterThanOrEqual(30);
    expect(golpe.ramos.fuzileiros).toBeGreaterThanOrEqual(30);
    expect(warRoomPreset('ocupacaoControlo').doutrina.ocupacao).toBeGreaterThanOrEqual(40);
    expect(warRoomPreset('accaoPsicologica').doutrina.psicossocial).toBeGreaterThanOrEqual(35);
  });

  it('applies a preset to both groups without touching the rest of the orders', () => {
    const base: Orders = { ...emptyOrders(), answers: { req_estrada: 'sim' }, contingente: 10, operacoes: ['op_norte'] };
    const out = applyWarRoomPreset(base, warRoomPreset('golpeRapido'));
    expect(out.ramos).toEqual({ exercito: 25, forcaAerea: 40, fuzileiros: 35 });
    expect(out.doutrina).toEqual({ mobilidade: 60, ocupacao: 25, psicossocial: 15 });
    expect(out.answers).toEqual({ req_estrada: 'sim' });
    expect(out.contingente).toBe(10);
    expect(out.operacoes).toEqual(['op_norte']);
    expect(base.ramos).toEqual(emptyOrders().ramos);
    expect(base.doutrina).toEqual(emptyOrders().doutrina);
    expect(out.ramos).not.toBe(warRoomPreset('golpeRapido').ramos);
    expect(out.doutrina).not.toBe(warRoomPreset('golpeRapido').doutrina);
  });

  it('detects the active preset and reports a custom state after manual changes', () => {
    for (const preset of WARROOM_PRESETS) {
      expect(matchWarRoomPreset(preset.ramos, preset.doutrina)).toBe(preset.id);
    }
    expect(matchWarRoomPreset(emptyOrders().ramos, emptyOrders().doutrina)).toBe('equilibrado');
    const shiftedRamos = rebalanceMix(emptyOrders().ramos, BRANCH_KEYS, 'exercito', 45);
    expect(matchWarRoomPreset(shiftedRamos, emptyOrders().doutrina)).toBeNull();
    const shiftedDoutrina = rebalanceMix(emptyOrders().doutrina, DOCTRINE_AXES, 'mobilidade', 55);
    expect(matchWarRoomPreset(emptyOrders().ramos, shiftedDoutrina)).toBeNull();
    expect(matchWarRoomPreset({ exercito: 34, forcaAerea: 33, fuzileiros: 33 }, emptyOrders().doutrina)).toBeNull();
  });

  it('produces mixes the engine accepts with sane coherence for every preset', () => {
    const state: GameState = { ...createInitialState(), phase: 'warroom', turn: 0 };
    for (const preset of WARROOM_PRESETS) {
      const orders = applyWarRoomPreset(emptyOrders(), preset);
      for (const req of requestsForTurn(0)) orders.answers[req.id] = req.options[0].id;
      expect(validateOrders(state, orders), preset.id).toEqual([]);
      expect(mixFit(orders.ramos, orders.doutrina), preset.id).toBeGreaterThanOrEqual(0.9);
    }
  });
});

describe('Theatre map zoom helpers', () => {
  it('steps through 100–200% in 25% increments without overshooting', () => {
    expect([...THEATRE_ZOOM_LEVELS]).toEqual([100, 125, 150, 175, 200]);
    expect(THEATRE_ZOOM_DEFAULT).toBe(100);
    expect(THEATRE_ZOOM_MAX).toBe(200);
    let up = THEATRE_ZOOM_DEFAULT;
    const seen = [up];
    for (let i = 0; i < 10 && !atMaxTheatreZoom(up); i++) {
      up = stepTheatreZoom(up, 1);
      seen.push(up);
    }
    expect(seen).toEqual([100, 125, 150, 175, 200]);
    expect(atMaxTheatreZoom(200)).toBe(true);
    expect(stepTheatreZoom(200, 1)).toBe(200);
    let down = 200;
    for (let i = 0; i < 10 && !atMinTheatreZoom(down); i++) down = stepTheatreZoom(down, -1);
    expect(down).toBe(100);
    expect(atMinTheatreZoom(100)).toBe(true);
    expect(stepTheatreZoom(100, -1)).toBe(100);
  });

  it('clamps invalid zoom values safely into 100–200%', () => {
    expect(clampTheatreZoom(Number.NaN)).toBe(100);
    expect(clampTheatreZoom(10)).toBe(100);
    expect(clampTheatreZoom(999)).toBe(200);
    expect(clampTheatreZoom(140)).toBe(150);
    expect(clampTheatreZoom(137)).toBe(125);
  });
});

describe('decisions journal data', () => {
  it('classifies meter bands and localizes theatre names and era-aware sentiments', () => {
    expect(meterBand(100)).toBe('high');
    expect(meterBand(70)).toBe('high');
    expect(meterBand(69)).toBe('mid');
    expect(meterBand(30)).toBe('mid');
    expect(meterBand(29)).toBe('low');
    expect(meterBand(0)).toBe('low');
    expect(journalTheatreName('angola', 'en', 12)).toBe('Angola');
    expect(journalTheatreName('guine', 'pt', 12)).toBe('Guiné');
    expect(journalTheatreName('guine', 'en', 12)).toBe('Guinea');
    expect(journalTheatreName('mocambique', 'pt', 12)).toBe('Moçambique');
    expect(journalTheatreName('mocambique', 'en', 12)).toBe('Mozambique');
    expect(JOURNAL_PANEL_ID).toBe('decision-journal');

    const legacy = createInitialState();
    const legacyRows = journalSentiments(legacy, 'pt');
    expect(legacyRows.map((r) => r.id)).toContain('nacionalistas');
    expect(legacyRows.map((r) => r.id)).not.toContain('comunistas');
    expect(legacyRows[0].value).toBe(legacy.sentiments.nacionalistas);
    expect(legacyRows[0].bandLabel.length).toBeGreaterThan(0);
    expect(journalSentiments(legacy, 'en')[0].name).toBe('Nationalists and regime base');

    const prec: GameState = {
      ...legacy,
      turn: 30,
      sentiments: { ...legacy.sentiments, monarquicos: 10, catolicos: 50, republicanos: 45, comunistas: 72, conservadores: 39, retornados: 63 },
    };
    const precRows = journalSentiments(prec, 'en');
    expect(precRows.map((r) => r.id)).toEqual(['monarquicos', 'catolicos', 'republicanos', 'comunistas', 'conservadores', 'retornados']);
    const comm = precRows.find((r) => r.id === 'comunistas')!;
    expect(comm.value).toBe(72);
    expect(comm.band).toBe('mobilised');
    expect(comm.bandLabel).toBe('Mobilised');
  });

  it('groups scene choices, answered requests and report impacts per turn, newest first', () => {
    const empty = createInitialState();
    expect(buildJournalTurns(empty, 'pt')).toEqual([]);

    const base = createInitialState();
    const req = requestById('req_estrada')!;
    const reqEn = requestInLang(req, 'en').request;
    const chosen = req.options.find((o) => o.id === 'sim')!;
    const beforeMeters = { ...base.meters };
    const afterMeters = { ...base.meters, economia: base.meters.economia + 3, opiniao: base.meters.opiniao - 2 };
    const state: GameState = {
      ...base,
      turn: 2,
      history: [
        { turn: 0, title: 'O paquete desaparecido', choiceLabel: 'Silêncio' },
        { turn: 1, title: 'Gente que vem de longe', choiceLabel: 'Um a um' },
        { turn: 2, title: 'Cena por resolver', choiceLabel: 'Ainda por decidir' },
      ],
      requests: { req_estrada: 'sim', req_inexistente: 'sim' },
      reports: [
        reportFor(0, beforeMeters, afterMeters, 2600, 2450, ['Aviso de teste'], {
          controloDelta: 2,
          guerrilhaDelta: -1,
          apoioDelta: 1,
        }),
        reportFor(1, beforeMeters, beforeMeters, 2450, 2450, []),
      ],
    };

    const turns = buildJournalTurns(state, 'pt');
    expect(turns.map((t) => t.turn)).toEqual([2, 1, 0]);
    const pending = turns[0];
    expect(pending.hasReport).toBe(false);
    expect(pending.periodLabel).toBe(periodInLang(TURN_INFO[2].period, 'pt'));
    expect(pending.scenes).toHaveLength(1);
    expect(pending.requests).toEqual([]);
    expect(pending.impact).toEqual({ meters: [], reservas: 0, angola: null });

    const second = turns[1];
    expect(second.hasReport).toBe(true);
    expect(second.periodLabel).toBe(periodInLang(TURN_INFO[1].period, 'pt'));
    expect(second.scenes.map((h) => h.title)).toEqual(['Gente que vem de longe']);
    expect(second.requests).toEqual([]);
    expect(second.impact).toEqual({ meters: [], reservas: 0, angola: null });

    const first = turns[2];
    expect(first.periodLabel).toBe('janeiro — abril de 1961');
    expect(first.scenes.map((h) => h.title)).toEqual(['O paquete desaparecido']);
    expect(first.requests).toHaveLength(1);
    expect(first.requests[0]).toMatchObject({
      requestId: 'req_estrada',
      optionId: 'sim',
      title: req.title,
      choiceLabel: chosen.label,
      cost: chosen.cost,
    });
    expect(first.impact.meters).toEqual([
      { key: 'economia', delta: 3 },
      { key: 'opiniao', delta: -2 },
    ]);
    expect(first.impact.reservas).toBe(-150);
    expect(first.impact.angola).toEqual({ controlo: 2, guerrilha: -1, apoio: 1 });
    expect(first.warnings).toEqual(['Aviso de teste']);

    const enTurns = buildJournalTurns(state, 'en');
    expect(enTurns[2].periodLabel).toBe(periodInLang(TURN_INFO[0].period, 'en'));
    expect(enTurns[2].requests[0].title).toBe(reqEn.title);
    expect(enTurns[2].requests[0].title).not.toBe(req.title);
    expect(enTurns[2].requests[0].choiceLabel).not.toBe(chosen.label);
  });
});

describe('UX feedback i18n keys', () => {
  it('provides distinct PT and EN copy for lightbox, fine-tune, theatre map zoom and journal', () => {
    const keys = [
      'tb.journal',
      'tb.journalAria',
      'lightbox.zoomPortrait',
      'lightbox.zoomIllustration',
      'lightbox.zoomPlace',
      'lightbox.hint',
      'lightbox.cue',
      'lightbox.close',
      'lightbox.photoKind',
      'lightbox.illustrationKind',
      'wr.defaultMixNote',
      'wr.finetuneToggle',
      'wr.finetuneLead',
      'wr.sliderSuffix',
      'wr.resetDefault',
      'wr.resetDoctrine',
      'wr.resetBranches',
      'wr.presetsLegend',
      'wr.preset.equilibrado',
      'wr.preset.golpeRapido',
      'wr.preset.ocupacaoControlo',
      'wr.preset.accaoPsicologica',
      'wr.presetDesc.equilibrado',
      'wr.presetDesc.golpeRapido',
      'wr.presetDesc.ocupacaoControlo',
      'wr.presetDesc.accaoPsicologica',
      'wr.presetCustom',
      'wr.readLetter',
      'wr.stepsAria',
      'wr.stepRequests',
      'wr.stepForces',
      'wr.nextStep',
      'wr.prevStep',
      'wr.summaryAria',
      'wr.resAfterShort',
      'wr.fitShort',
      'wr.mixSummaryAria',
      'th.mapControls',
      'th.mapRegion',
      'th.zoomOut',
      'th.zoomIn',
      'th.zoomReset',
      'th.zoomResetAria',
      'th.mapExpand',
      'th.mapExpandAria',
      'th.mapExpandedEyebrow',
      'th.mapClose',
      'th.mapScrollHint',
      'th.mapInspector',
      'th.mapInspectorList',
      'th.mapSelectionClose',
      'th.mapActive',
      'th.mapContext',
      'th.mapLegend',
      'th.mapLegendPoints',
      'th.mapLegendRoutes',
      'th.mapLegendNote',
      'th.pointKind.base',
      'th.pointKind.objectivo',
      'th.pointKind.ponto',
      'th.pointKind.desembarque',
      'th.routeKind.terra',
      'th.routeKind.rio',
      'th.routeKind.mar',
      'th.routeKind.ar',
      'th.routeKind.info',
      'jr.title',
      'jr.close',
      'jr.standings',
      'jr.meters',
      'jr.treasury',
      'jr.secretFunds',
      'jr.theatres',
      'jr.sentiments',
      'jr.history',
      'jr.empty',
      'jr.scene',
      'jr.request',
      'jr.impact',
      'jr.noImpact',
      'jr.warnings',
      'jr.turn',
      'jr.prologue',
      'jr.bandHigh',
      'jr.bandMid',
      'jr.bandLow',
    ];
    for (const key of keys) {
      const entry = dictionaryEntry(key);
      expect(entry, key).toBeDefined();
      expect(entry!.pt.trim().length, key).toBeGreaterThan(0);
      expect(entry!.en.trim().length, key).toBeGreaterThan(0);
      expect(entry!.pt, `${key} untranslated`).not.toBe(entry!.en);
    }
    expect(dictionaryEntry('tb.journal')).toEqual({ pt: 'Diário', en: 'Journal' });
    expect(dictionaryEntry('wr.finetuneToggle')).toEqual({ pt: 'Ajustar finamente', en: 'Fine-tune' });
    expect(dictionaryEntry('wr.resetDefault')).toEqual({ pt: 'Repor predefinição', en: 'Reset default' });
    expect(dictionaryEntry('wr.readLetter')).toEqual({ pt: 'Ler carta', en: 'Read letter' });
    expect(dictionaryEntry('wr.preset.golpeRapido')).toEqual({ pt: 'Golpe rápido', en: 'Rapid strike' });
    expect(dictionaryEntry('wr.preset.accaoPsicologica')).toEqual({ pt: 'Acção psicológica', en: 'Psychological action' });
    expect(dictionaryEntry('th.mapExpand')).toEqual({ pt: 'Ampliar', en: 'Enlarge' });
    expect(dictionaryEntry('th.zoomReset')).toEqual({ pt: 'Repor 100%', en: 'Reset 100%' });
    expect(dictionaryEntry('lightbox.zoomPortrait')).toEqual({ pt: 'Ampliar retrato', en: 'Enlarge portrait' });
    expect(dictionaryEntry('lightbox.zoomPlace')).toEqual({ pt: 'Ampliar fotografia', en: 'Enlarge photograph' });
    for (const key of keys) {
      expect(dictionaryEntry(key)!.pt, `${key} placeholder`).not.toMatch(/\{[a-z]+\}/);
      expect(dictionaryEntry(key)!.en, `${key} placeholder`).not.toMatch(/\{[a-z]+\}/);
    }
  });
});
