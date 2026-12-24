import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AudioDirector, type AudioDiagnosticWindow } from '../src/audio/engine';
import { DEFAULT_AUDIO_SETTINGS } from '../src/audio/policy';

class FakeParam {
  value = 0;
  setValueAtTime(value: number, _time: number): void {
    this.value = value;
  }
  linearRampToValueAtTime(value: number, _time: number): void {
    this.value = value;
  }
  exponentialRampToValueAtTime(value: number, _time: number): void {
    this.value = value;
  }
  setTargetAtTime(value: number, _time: number, _constant: number): void {
    this.value = value;
  }
  cancelScheduledValues(_time: number): void {}
}

class FakeNode {
  connect(destination: unknown): unknown {
    return destination;
  }
  disconnect(): void {}
}

class FakeOscillator extends FakeNode {
  type = 'sine';
  readonly frequency = new FakeParam();
  readonly detune = new FakeParam();
  starts = 0;
  start(_time: number): void {
    this.starts += 1;
  }
  stop(_time: number): void {}
}

class FakeBufferSource extends FakeNode {
  buffer: unknown = null;
  loop = false;
  starts = 0;
  start(_time: number): void {
    this.starts += 1;
  }
  stop(_time: number): void {}
}

class FakeGain extends FakeNode {
  readonly gain = new FakeParam();
}

class FakeCompressor extends FakeNode {
  readonly threshold = new FakeParam();
  readonly knee = new FakeParam();
  readonly ratio = new FakeParam();
  readonly attack = new FakeParam();
  readonly release = new FakeParam();
}

class FakeBiquadFilter extends FakeNode {
  type = 'lowpass';
  readonly frequency = new FakeParam();
  readonly Q = new FakeParam();
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  currentTime = 0;
  readonly sampleRate = 48000;
  state = 'running';
  readonly destination = new FakeNode();
  readonly oscillators: FakeOscillator[] = [];
  readonly bufferSources: FakeBufferSource[] = [];
  constructor() {
    FakeAudioContext.instances.push(this);
  }
  createGain(): FakeGain {
    return new FakeGain();
  }
  createDynamicsCompressor(): FakeCompressor {
    return new FakeCompressor();
  }
  createBiquadFilter(): FakeBiquadFilter {
    return new FakeBiquadFilter();
  }
  createOscillator(): FakeOscillator {
    const osc = new FakeOscillator();
    this.oscillators.push(osc);
    return osc;
  }
  createBufferSource(): FakeBufferSource {
    const src = new FakeBufferSource();
    this.bufferSources.push(src);
    return src;
  }
  createBuffer(_channels: number, length: number, _sampleRate: number): { getChannelData: (channel: number) => Float32Array } {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  suspend(): Promise<void> {
    this.state = 'suspended';
    return Promise.resolve();
  }
  resume(): Promise<void> {
    this.state = 'running';
    return Promise.resolve();
  }
}

class FakeDocument {
  hidden = false;
  private readonly listeners = new Set<() => void>();
  addEventListener(type: string, listener: () => void): void {
    if (type === 'visibilitychange') this.listeners.add(listener);
  }
  removeEventListener(type: string, listener: () => void): void {
    if (type === 'visibilitychange') this.listeners.delete(listener);
  }
  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    for (const listener of [...this.listeners]) listener();
  }
}

function stubWindow(): void {
  vi.stubGlobal('window', {
    AudioContext: FakeAudioContext,
    setTimeout: (fn: () => void, ms?: number) => setTimeout(fn, ms),
    clearTimeout: (id: number) => clearTimeout(id),
  });
}

function unlockedDirector(): { director: AudioDirector; ctx: FakeAudioContext } {
  stubWindow();
  const director = new AudioDirector();
  director.setSettings({ ...DEFAULT_AUDIO_SETTINGS });
  director.unlock();
  const ctx = FakeAudioContext.instances[FakeAudioContext.instances.length - 1];
  if (!ctx) throw new Error('fake audio context was not created');
  return { director, ctx };
}

function countStarts(ctx: FakeAudioContext): number {
  return (
    ctx.oscillators.reduce((n, o) => n + o.starts, 0) + ctx.bufferSources.reduce((n, s) => n + s.starts, 0)
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeAudioContext.instances.length = 0;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('audio diagnostics', () => {
  it('exposes a read-only snapshot of desired and playing audio state', () => {
    const director = new AudioDirector();
    const win = {} as AudioDiagnosticWindow;
    const detach = director.attachDiagnostics(win);
    const read = win.__gcAudio;
    expect(read).toBeTypeOf('function');
    expect(read?.()).toEqual({
      cue: 'title',
      activeCue: null,
      cueAnchor: null,
      activeCueAnchor: null,
      cueStarts: 0,
      lastSfx: null,
      sfxStarts: 0,
      sfxStartsById: {},
      contextState: 'uninitialised',
      settings: { ...DEFAULT_AUDIO_SETTINGS },
      documentHidden: false,
      visibilitySuspended: false,
    });
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, music: 0.33, reduced: true });
    expect(read?.().settings).toEqual({ ...DEFAULT_AUDIO_SETTINGS, music: 0.33, reduced: true });
    expect(read?.().activeCue).toBeNull();
    detach();
  });

  it('removes only its own reader on cleanup', () => {
    const director = new AudioDirector();
    const win = {} as AudioDiagnosticWindow;
    const detach = director.attachDiagnostics(win);
    detach();
    expect(win.__gcAudio).toBeUndefined();
    const secondDetach = director.attachDiagnostics(win);
    const other = () => director.snapshot();
    win.__gcAudio = other;
    secondDetach();
    expect(win.__gcAudio).toBe(other);
  });

  it('counts only real SFX starts and records the last started id', () => {
    let now = 10_000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    const cold = new AudioDirector();
    cold.sfx('click');
    expect(cold.snapshot().sfxStarts).toBe(0);
    expect(cold.snapshot().lastSfx).toBeNull();
    expect(cold.snapshot().sfxStartsById).toEqual({});

    const { director, ctx } = unlockedDirector();

    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: true });
    director.sfx('click');
    expect(director.snapshot().sfxStarts).toBe(0);
    expect(director.snapshot().lastSfx).toBeNull();
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS });

    const beforeClick = countStarts(ctx);
    director.sfx('click');
    let snap = director.snapshot();
    expect(snap.sfxStarts).toBe(1);
    expect(snap.lastSfx).toBe('click');
    expect(snap.sfxStartsById).toEqual({ click: 1 });
    expect(countStarts(ctx)).toBeGreaterThan(beforeClick);

    now += 1;
    const beforeLimited = countStarts(ctx);
    director.sfx('click');
    snap = director.snapshot();
    expect(snap.sfxStarts).toBe(1);
    expect(snap.lastSfx).toBe('click');
    expect(snap.sfxStartsById).toEqual({ click: 1 });
    expect(countStarts(ctx)).toBe(beforeLimited);

    now += 100;
    director.sfx('click');
    director.sfx('boom');
    snap = director.snapshot();
    expect(snap.sfxStarts).toBe(3);
    expect(snap.lastSfx).toBe('boom');
    expect(snap.sfxStartsById).toEqual({ click: 2, boom: 1 });

    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, reduced: true });
    now += 1000;
    director.sfx('paper');
    snap = director.snapshot();
    expect(snap.sfxStarts).toBe(3);
    expect(snap.lastSfx).toBe('boom');
    expect(snap.sfxStartsById.paper).toBeUndefined();
    director.sfx('tick');
    snap = director.snapshot();
    expect(snap.sfxStarts).toBe(4);
    expect(snap.lastSfx).toBe('tick');
    expect(snap.sfxStartsById).toEqual({ click: 2, boom: 1, tick: 1 });
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS });

    const doc = new FakeDocument();
    const detach = director.attachVisibility(doc as unknown as Document);
    doc.setHidden(true);
    now += 1000;
    director.sfx('click');
    snap = director.snapshot();
    expect(snap.sfxStarts).toBe(4);
    expect(snap.lastSfx).toBe('tick');
    expect(snap.sfxStartsById).toEqual({ click: 2, boom: 1, tick: 1 });
    doc.setHidden(false);
    detach();
  });

  it('returns SFX diagnostics as read-only copies', () => {
    const { director } = unlockedDirector();
    director.sfx('click');
    const snap = director.snapshot();
    expect(snap.sfxStarts).toBe(1);
    snap.sfxStartsById.click = 999;
    expect(director.snapshot().sfxStartsById).toEqual({ click: 1 });
    expect(director.snapshot().sfxStarts).toBe(1);
    expect(director.snapshot().lastSfx).toBe('click');
  });
});
