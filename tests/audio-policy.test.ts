import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIO_SETTINGS,
  cueForPhase,
  cueForState,
  mixForCue,
  normalizeAudioSettings,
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
    expect(mixForCue('warroom', false, 0).musicGain).toBeGreaterThan(mixForCue('warroom', true, 0).musicGain);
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
