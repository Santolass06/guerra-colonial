import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIO_SETTINGS,
  EPILOGUE_CUE_BY_ENDING,
  MASTER_LIMITER_SETTINGS,
  MUSIC_MAKEUP_GAIN,
  SFX_MIN_INTERVAL_MS,
  cueAnchorForState,
  cueForPhase,
  cueForState,
  duckForState,
  mixForCue,
  musicBusGain,
  normalizeAudioSettings,
  outcomeTone,
  sfxAllowed,
  sfxSuppressedInReducedMode,
  tensionAppliesToCue,
  tensionTier,
  type CueId,
} from '../src/audio/policy';
import { createInitialState } from '../src/sim/engine';
import type { EndingId, LegacyEndingId } from '../src/content/era1961/endings';
import { PREC_ENDING_IDS } from '../src/content/era1974/endings';

describe('audio policy', () => {
  it('maps every phase to a cue, including each epilogue', () => {
    expect(cueForPhase('start', null)).toBe('title');
    expect(cueForPhase('prologue', null)).toBe('prologue');
    expect(cueForPhase('briefing', null)).toBe('briefing');
    expect(cueForPhase('scene', null)).toBe('scene');
    expect(cueForPhase('warroom', null)).toBe('warroom');
    expect(cueForPhase('theatre', null)).toBe('theatre');
    expect(cueForPhase('report', null)).toBe('report');
    expect(cueForPhase('epilogue', 'abertura')).toBe('epilogue-abertura');
    expect(cueForPhase('epilogue', 'guerra')).toBe('epilogue-guerra');
    expect(cueForPhase('epilogue', 'punho')).toBe('epilogue-punho');
    expect(cueForPhase('epilogue', 'golpe')).toBe('epilogue-golpe');
    expect(cueForPhase('epilogue', null)).toBe('epilogue-guerra');
    const s = createInitialState();
    expect(cueForState(s)).toBe('title');
  });

  it('derives tension tiers from coup risk and meters', () => {
    const calm = createInitialState();
    calm.meters = { economia: 60, autoridade: 65, exercito: 62, opiniao: 55, internacional: 45, ordem: 62 };
    expect(tensionTier(calm)).toBe(0);
    const tense = createInitialState();
    tense.meters = { ...calm.meters, exercito: 38, autoridade: 50 };
    expect(tensionTier(tense)).toBeGreaterThanOrEqual(1);
    const crisis = createInitialState();
    crisis.meters = { ...calm.meters, exercito: 25, autoridade: 30, opiniao: 25 };
    expect(tensionTier(crisis)).toBe(2);
  });

  it('ducks music under scenes and overlays', () => {
    const open = mixForCue('scene', false, 0);
    const ducked = mixForCue('scene', true, 0);
    expect(ducked.musicGain).toBeLessThan(open.musicGain);
    expect(ducked.musicGain).toBeCloseTo(open.musicGain * 0.35);
    expect(mixForCue('warroom', false, 0).musicGain).toBeGreaterThan(mixForCue('warroom', true, 0).musicGain);
  });

  it('gives theatre and PREC distinct routing and calibrated gains', () => {
    expect(mixForCue('theatre', false, 0).musicGain).toBe(1.85);
    expect(mixForCue('prec', false, 0).musicGain).toBe(1.7);
    expect(mixForCue('theatre', false, 0).musicGain).not.toBe(mixForCue('scene', false, 0).musicGain);
    expect(mixForCue('prec', false, 0).musicGain).not.toBe(mixForCue('warroom', false, 0).musicGain);
  });

  it('keeps tension timbral instead of raising the cue gain', () => {
    for (const cue of ['title', 'scene', 'warroom', 'theatre', 'prec', 'epilogue-golpe'] as const) {
      expect(mixForCue(cue, false, 2).musicGain).toBe(mixForCue(cue, false, 0).musicGain);
    }
  });

  it('applies music makeup and reduced-sound gain, including zero music', () => {
    expect(musicBusGain(DEFAULT_AUDIO_SETTINGS)).toBeCloseTo(DEFAULT_AUDIO_SETTINGS.music * MUSIC_MAKEUP_GAIN);
    expect(musicBusGain({ ...DEFAULT_AUDIO_SETTINGS, music: 0 })).toBe(0);
    expect(musicBusGain({ ...DEFAULT_AUDIO_SETTINGS, reduced: true })).toBeCloseTo(
      DEFAULT_AUDIO_SETTINGS.music * MUSIC_MAKEUP_GAIN * 0.4,
    );
    expect(MASTER_LIMITER_SETTINGS).toEqual({
      threshold: -6,
      knee: 0,
      ratio: 20,
      attack: 0.001,
      release: 0.25,
      outputTrim: 0.72,
    });
  });

  it('releases the scene duck for an outcome but keeps overlay ducking', () => {
    const state = createInitialState();
    state.phase = 'scene';
    state.chosenChoiceId = null;
    expect(duckForState(state, false)).toBe(true);
    state.chosenChoiceId = 'choice';
    expect(duckForState(state, false)).toBe(false);
    expect(duckForState(state, true)).toBe(true);
    state.phase = 'theatre';
    expect(duckForState(state, false)).toBe(true);
    state.phase = 'epilogue';
    expect(duckForState(state, false)).toBe(false);
  });

  it('maps choice meter effects to warm, tense and heavy outcome tones', () => {
    expect(outcomeTone({ meters: { opiniao: 4 } })).toBe('warm');
    expect(outcomeTone({ meters: { autoridade: -2 } })).toBe('tense');
    expect(outcomeTone({ meters: { exercito: -5 } })).toBe('heavy');
    expect(outcomeTone({ meters: { autoridade: -3, opiniao: 4 } })).toBe('tense');
    expect(outcomeTone({}, 2)).toBe('heavy');
    expect(outcomeTone({ meters: { opiniao: 2 } }, 2)).toBe('tense');
  });

  it('restricts the tension pad to play cues, never title, report or epilogues', () => {
    for (const cue of ['prologue', 'briefing', 'scene', 'warroom', 'theatre', 'prec'] as const) {
      expect(tensionAppliesToCue(cue)).toBe(true);
    }
    for (const cue of [
      'title',
      'report',
      'epilogue-abertura',
      'epilogue-guerra',
      'epilogue-punho',
      'epilogue-golpe',
    ] as const) {
      expect(tensionAppliesToCue(cue)).toBe(false);
    }
  });

  it('derives PREC tension from PREC legitimacy, flags and currents instead of legacy coup risk', () => {
    const base = createInitialState();
    const prec = createInitialState();
    prec.turn = 30;
    prec.phase = 'warroom';
    prec.meters = { economia: 55, autoridade: 58, exercito: 58, opiniao: 55, internacional: 45, ordem: 62 };
    prec.sentiments = { monarquicos: 18, catolicos: 50, republicanos: 50, comunistas: 44, conservadores: 38, retornados: 42 };
    prec.flags = { precAtivo: true, precLegitimidade: 80 };
    expect(tensionTier(prec)).toBe(0);
    expect(tensionTier(prec)).toBe(tensionTier({ ...prec }));

    const tense = { ...prec, flags: { precAtivo: true, precLegitimidade: 42 }, sentiments: { ...prec.sentiments } };
    expect(tensionTier(tense)).toBe(1);
    const tenseCurrents = { ...prec, sentiments: { ...prec.sentiments, comunistas: 56 } };
    expect(tensionTier(tenseCurrents)).toBe(1);

    const crisis = { ...prec, flags: { precAtivo: true, precLegitimidade: 20 } };
    expect(tensionTier(crisis)).toBe(2);
    const lostWar = { ...prec, flags: { precAtivo: true, precLegitimidade: 80, precGuerraPerdida: true } };
    expect(tensionTier(lostWar)).toBe(2);
    const brokenOrder = { ...prec, meters: { ...prec.meters, ordem: 30 } };
    expect(tensionTier(brokenOrder)).toBe(2);
    // A high legacy coup risk does not leak into the PREC score.
    const legacyLooking = { ...prec, meters: { ...prec.meters, exercito: 20 } };
    expect(tensionTier(legacyLooking)).toBe(0);
    expect(cueForState(base)).toBe('title');
    expect(cueForState(prec)).toBe('prec');
    expect(cueForState({ ...prec, turn: 29 })).toBe('warroom');
  });

  it('changes the cue anchor between scenes and theatre beats but keeps it stable within a beat', () => {
    const sceneA = { ...createInitialState(), phase: 'scene' as const, turn: 2, sceneQueue: ['s1', 's2'], sceneIndex: 0 };
    const sceneB = { ...sceneA, sceneIndex: 1 };
    expect(cueAnchorForState(sceneA)).not.toBe(cueAnchorForState(sceneB));
    expect(cueAnchorForState(sceneA)).toBe(
      cueAnchorForState({ ...sceneA, chosenChoiceId: 'choice-1' }),
    );

    const cue = { opId: 'op_sanzalas', sceneId: 'sanzalas_equipas', phaseIndex: 0 };
    const theatreA = { ...createInitialState(), phase: 'theatre' as const, turn: 2, theatreQueue: [cue] };
    const theatreB = { ...theatreA, theatreQueue: [{ ...cue, phaseIndex: 1, sceneId: 'sanzalas_escolas' }] };
    const theatreOther = { ...theatreA, theatreQueue: [{ ...cue, opId: 'op_comandos' }] };
    expect(cueAnchorForState(theatreA)).not.toBe(cueAnchorForState(theatreB));
    expect(cueAnchorForState(theatreA)).not.toBe(cueAnchorForState(theatreOther));
    expect(cueAnchorForState(theatreA)).toBe(cueAnchorForState({ ...theatreA }));
  });

  it('rate-limits SFX per id and documents reduced-mode suppression', () => {
    for (const id of Object.keys(SFX_MIN_INTERVAL_MS) as (keyof typeof SFX_MIN_INTERVAL_MS)[]) {
      expect(SFX_MIN_INTERVAL_MS[id]).toBeGreaterThan(0);
      expect(sfxAllowed(undefined, 0, id)).toBe(true);
      const t = 1000;
      expect(sfxAllowed(t, t + 1, id)).toBe(false);
      expect(sfxAllowed(t, t - 1, id)).toBe(false);
      expect(sfxAllowed(t, t + SFX_MIN_INTERVAL_MS[id], id)).toBe(true);
    }
    expect(SFX_MIN_INTERVAL_MS.tick).toBeLessThanOrEqual(100);
    for (const id of ['paper', 'page', 'stamp', 'choose'] as const) {
      expect(sfxSuppressedInReducedMode(id)).toBe(true);
    }
    for (const id of ['click', 'tick', 'modal', 'resolve', 'boom'] as const) {
      expect(sfxSuppressedInReducedMode(id)).toBe(false);
    }
  });

  it('normalises and migrates audio settings safely', () => {
    expect(normalizeAudioSettings(undefined)).toEqual(DEFAULT_AUDIO_SETTINGS);
    expect(normalizeAudioSettings({ master: 2, music: -1, sfx: 'x' as unknown as number, mute: true })).toEqual({
      master: 1,
      music: 0,
      sfx: DEFAULT_AUDIO_SETTINGS.sfx,
      mute: true,
      reduced: false,
    });
    const partial = normalizeAudioSettings({ music: 0.3 });
    expect(partial.music).toBe(0.3);
    expect(partial.master).toBe(DEFAULT_AUDIO_SETTINGS.master);
  });

  it('maps every real ending id to its intended epilogue cue, with aliases and fallbacks intact', () => {
    const EXPECTED: Record<EndingId, CueId> = {
      abril: 'epilogue-abertura',
      acordo: 'epilogue-abertura',
      democracia: 'epilogue-abertura',
      punho: 'epilogue-punho',
      junta: 'epilogue-golpe',
      democracia1976: 'epilogue-abertura',
      'republica-popular': 'epilogue-guerra',
      'ordem-conservadora': 'epilogue-punho',
      'guerra-civil': 'epilogue-guerra',
      'presidencialismo-spinolista': 'epilogue-golpe',
    };
    const LEGACY_ENDING_IDS = ['abril', 'acordo', 'democracia', 'punho', 'junta'] as const;
    type LegacyMissing = Exclude<LegacyEndingId, (typeof LEGACY_ENDING_IDS)[number]>;
    const legacyListExhaustive: LegacyMissing extends never ? true : never = true;
    expect(legacyListExhaustive).toBe(true);

    const EPILOGUE_CUES: readonly CueId[] = [
      'epilogue-abertura',
      'epilogue-guerra',
      'epilogue-punho',
      'epilogue-golpe',
    ];
    const allReal: EndingId[] = [...LEGACY_ENDING_IDS, ...PREC_ENDING_IDS];
    expect(LEGACY_ENDING_IDS).toHaveLength(5);
    expect(PREC_ENDING_IDS).toHaveLength(5);
    expect(new Set(allReal).size).toBe(10);

    expect(Object.keys(EPILOGUE_CUE_BY_ENDING).sort()).toEqual([...allReal].sort());
    for (const id of allReal) {
      expect(EPILOGUE_CUES).toContain(EXPECTED[id]);
      expect(EPILOGUE_CUE_BY_ENDING[id]).toBe(EXPECTED[id]);
      expect(cueForPhase('epilogue', id), `cueForPhase epilogue ${id}`).toBe(EXPECTED[id]);
      const state = { ...createInitialState(), phase: 'epilogue' as const, endingId: id };
      expect(cueForState(state), `cueForState epilogue ${id}`).toBe(EXPECTED[id]);
    }

    expect(cueForPhase('epilogue', 'abertura')).toBe('epilogue-abertura');
    expect(cueForPhase('epilogue', 'guerra')).toBe('epilogue-guerra');
    expect(cueForPhase('epilogue', 'golpe')).toBe('epilogue-golpe');
    expect(cueForPhase('epilogue', null)).toBe('epilogue-guerra');
    expect(cueForPhase('epilogue', 'unknown-legacy-id')).toBe('epilogue-guerra');
  });
});
