import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIO_SETTINGS,
  MASTER_LIMITER_SETTINGS,
  MUSIC_MAKEUP_GAIN,
  cueForPhase,
  cueForState,
  duckForState,
  mixForCue,
  musicBusGain,
  normalizeAudioSettings,
  outcomeTone,
  tensionTier,
} from '../src/audio/policy';
import { createInitialState } from '../src/sim/engine';

describe('audio policy', () => {
  it('maps every phase to a cue, including each epilogue', () => {
    expect(cueForPhase('start', null)).toBe('title');
    expect(cueForPhase('prologue', null)).toBe('prologue');
    expect(cueForPhase('briefing', null)).toBe('briefing');
    expect(cueForPhase('scene', null)).toBe('scene');
    expect(cueForPhase('warroom', null)).toBe('warroom');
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

  it('keeps tension timbral instead of raising the cue gain', () => {
    for (const cue of ['title', 'scene', 'warroom', 'epilogue-golpe'] as const) {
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
});
