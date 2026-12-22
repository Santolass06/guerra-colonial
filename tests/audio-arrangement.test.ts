import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioDirector, arrangeCueBar, cueArrangement, cueBeatIndexes } from '../src/audio/engine';
import {
  DEFAULT_AUDIO_SETTINGS,
  MASTER_LIMITER_SETTINGS,
  MUSIC_MAKEUP_GAIN,
  mixForCue,
  musicBusGain,
  type CueId,
} from '../src/audio/policy';

afterEach(() => vi.unstubAllGlobals());

describe('cue arrangements', () => {
  it('keeps the report arrangement sounding well beyond the old 15-second cutoff', () => {
    const report = cueArrangement('report');
    expect(report.bars).toBe(19);
    expect(report.durationSeconds).toBeGreaterThan(15);
  });

  it('makes every epilogue a finite one-shot of roughly a minute', () => {
    const epilogues: CueId[] = [
      'epilogue-abertura',
      'epilogue-guerra',
      'epilogue-punho',
      'epilogue-golpe',
    ];
    for (const cue of epilogues) {
      const arrangement = cueArrangement(cue);
      expect(arrangement.bars).not.toBeNull();
      expect(arrangement.durationSeconds).toBeGreaterThanOrEqual(60);
      expect(arrangement.durationSeconds).toBeLessThanOrEqual(70);
    }
  });

  it('leaves ordinary phase cues looping', () => {
    for (const cue of ['title', 'prologue', 'briefing', 'scene', 'warroom', 'theatre', 'prec'] as const) {
      expect(cueArrangement(cue).bars).toBeNull();
      expect(cueArrangement(cue).durationSeconds).toBeNull();
    }
  });

  it('gives theatre and PREC distinct 4/4 arrangements without changing legacy 3/4 timing', () => {
    const theatre = cueArrangement('theatre');
    const prec = cueArrangement('prec');
    expect(theatre.bpm).toBe(72);
    expect(prec.bpm).toBe(80);
    expect(theatre.barDurationSeconds).toBeCloseTo((60 / 72) * 4);
    expect(prec.barDurationSeconds).toBeCloseTo((60 / 80) * 4);
    expect(theatre.barDurationSeconds).not.toBe(prec.barDurationSeconds);
    expect(cueBeatIndexes('theatre')).toEqual([0, 1, 2, 3]);
    expect(cueBeatIndexes('prec')).toEqual([0, 1, 2, 3]);
    expect(cueBeatIndexes('scene')).toEqual([0, 1, 2]);
    expect(arrangeCueBar('prec', 0).melody[3]).toBe(72);
    expect(arrangeCueBar('theatre', 1).melody[3]).toBe(71);
    expect(arrangeCueBar('theatre', 0)).not.toEqual(arrangeCueBar('prec', 0));
    expect(arrangeCueBar('theatre', 0).melody).toHaveLength(4);
    expect(arrangeCueBar('prec', 1).melody).toHaveLength(4);
    expect(arrangeCueBar('theatre', 6).melody).toEqual([null, null, null, null]);
    expect(arrangeCueBar('prec', 7).melody).toEqual([null, null, null, null]);
    expect(cueArrangement('scene').barDurationSeconds).toBeCloseTo((60 / 58) * 3);
    expect(cueArrangement('warroom').barDurationSeconds).toBeCloseTo((60 / 64) * 3);
    expect(arrangeCueBar('scene', 0).melody).toHaveLength(3);
  });

  it('uses context-specific transition fades', () => {
    expect(cueArrangement('briefing').fadeInSeconds).toBe(0.7);
    expect(cueArrangement('warroom').fadeInSeconds).toBe(0.7);
    expect(cueArrangement('epilogue-golpe').fadeInSeconds).toBe(0.9);
    expect(cueArrangement('report').fadeInSeconds).toBe(1.8);
    expect(cueArrangement('title').fadeInSeconds).toBe(1.2);
  });

  it('keeps cue gains finite and the analytic pre-limiter/output ceiling inside headroom', () => {
    const cues: CueId[] = [
      'title',
      'prologue',
      'briefing',
      'scene',
      'warroom',
      'theatre',
      'prec',
      'report',
      'epilogue-abertura',
      'epilogue-guerra',
      'epilogue-punho',
      'epilogue-golpe',
    ];
    let maxCueGain = 0;
    for (const cue of cues) {
      for (const ducked of [false, true]) {
        const gain = mixForCue(cue, ducked, 0).musicGain;
        expect(Number.isFinite(gain)).toBe(true);
        expect(gain).toBeGreaterThan(0.2);
        expect(gain).toBeLessThan(2.5);
      }
      maxCueGain = Math.max(maxCueGain, mixForCue(cue, false, 0).musicGain);
    }
    expect(MUSIC_MAKEUP_GAIN).toBeGreaterThanOrEqual(4);
    expect(MUSIC_MAKEUP_GAIN).toBeLessThanOrEqual(12);
    const bus = musicBusGain(DEFAULT_AUDIO_SETTINGS);
    const inputDb = 20 * Math.log10(maxCueGain * bus * DEFAULT_AUDIO_SETTINGS.master);
    const thresholdDb = MASTER_LIMITER_SETTINGS.threshold;
    const compressedDb =
      thresholdDb + (inputDb - thresholdDb) / MASTER_LIMITER_SETTINGS.ratio;
    const ceiling = MASTER_LIMITER_SETTINGS.outputTrim * 10 ** (compressedDb / 20);
    expect(ceiling).toBeGreaterThan(0.1);
    expect(ceiling).toBeLessThan(0.8);
    const report = cueArrangement('report');
    expect(report.durationSeconds).toBeGreaterThan(55);
    expect(report.durationSeconds).toBeLessThan(65);
  });

  it('keeps normal setCue calls safe with and without restart anchors', () => {
    const director = new AudioDirector();
    expect(() => {
      director.setCue('scene', 2, false, 'scene:0:0:a');
      director.setCue('scene', 2, false, 'scene:0:1:b');
      director.setCue('title', 2, false, 'title');
      director.setCue('report', 2, true);
    }).not.toThrow();
    expect(director.currentCue()).toBe('report');
  });

  it('does not create an audio context for a muted unlock', () => {
    const director = new AudioDirector();
    const AudioContextMock = vi.fn();
    vi.stubGlobal('window', { AudioContext: AudioContextMock });
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: true });
    director.unlock();
    expect(AudioContextMock).not.toHaveBeenCalled();
    expect(director.isRunning()).toBe(false);
  });
});

describe('deterministic composition', () => {
  it('develops repeated phrases with answers, omissions and reading rests', () => {
    const statement = arrangeCueBar('title', 2);
    const answer = arrangeCueBar('title', 10);
    const varied = arrangeCueBar('title', 18);
    expect(answer).toEqual(arrangeCueBar('title', 10));
    expect(answer.melody).not.toEqual(statement.melody);
    expect(answer.melody[0]).toBe(statement.melody[0]);
    expect(varied.melody).not.toEqual(answer.melody);
    expect(arrangeCueBar('title', 6).melody).toEqual([null, null, null]);
  });

  it('thins finite cues into a pad-only coda', () => {
    const foreground = arrangeCueBar('report', 0);
    const coda = arrangeCueBar('report', 18);
    expect(foreground.coda).toBe(false);
    expect(coda.coda).toBe(true);
    expect(coda.feltGain).toBe(0);
    expect(coda.pluckGain).toBe(0);
    expect(coda.pulse).toBe(false);
    expect(coda.drone).toBe(false);
    expect(coda.melody).toEqual([null, null, null]);
    expect(coda.padGain).toBeLessThan(foreground.padGain);
  });

  it('gives the ending families distinct registers, textures and harmony', () => {
    const opening = arrangeCueBar('epilogue-abertura', 0);
    const elegy = arrangeCueBar('epilogue-guerra', 0);
    const closed = arrangeCueBar('epilogue-punho', 0);
    const fracture = arrangeCueBar('epilogue-golpe', 0);
    expect(opening.melody[0]).toBe(69);
    expect(elegy.melody[0]).toBe(57);
    expect(closed.melody[0]).toBe(45);
    expect(opening.pluckGain).toBeGreaterThan(0);
    expect(elegy.pluckGain).toBe(0);
    expect(arrangeCueBar('epilogue-guerra', 1).melody).toEqual([null, null, null]);
    expect(arrangeCueBar('epilogue-punho', 4).melody).toEqual([null, null, null]);
    expect(fracture.chord).toHaveLength(5);
    expect(fracture.melody[2]).toBe(71);
  });
});
