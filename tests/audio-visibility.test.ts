import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AudioDirector, cueArrangement } from '../src/audio/engine';
import { DEFAULT_AUDIO_SETTINGS } from '../src/audio/policy';

const SUSPEND_DELAY_MS = 150;

class FakeParam {
  value = 0;
  readonly calls: { method: string; args: number[] }[] = [];
  setValueAtTime(value: number, time: number): void {
    this.calls.push({ method: 'setValueAtTime', args: [value, time] });
    this.value = value;
  }
  linearRampToValueAtTime(value: number, time: number): void {
    this.calls.push({ method: 'linearRampToValueAtTime', args: [value, time] });
    this.value = value;
  }
  exponentialRampToValueAtTime(value: number, time: number): void {
    this.calls.push({ method: 'exponentialRampToValueAtTime', args: [value, time] });
    this.value = value;
  }
  setTargetAtTime(value: number, time: number, constant: number): void {
    this.calls.push({ method: 'setTargetAtTime', args: [value, time, constant] });
    this.value = value;
  }
  cancelScheduledValues(time: number): void {
    this.calls.push({ method: 'cancelScheduledValues', args: [time] });
  }
}

class FakeNode {
  readonly connections: unknown[] = [];
  connect(destination: unknown): unknown {
    this.connections.push(destination);
    return destination;
  }
  disconnect(): void {}
}

class FakeOscillator extends FakeNode {
  type = 'sine';
  readonly frequency = new FakeParam();
  readonly detune = new FakeParam();
  readonly starts: number[] = [];
  readonly stops: number[] = [];
  start(time: number): void {
    this.starts.push(time);
  }
  stop(time: number): void {
    this.stops.push(time);
  }
}

class FakeBufferSource extends FakeNode {
  buffer: unknown = null;
  loop = false;
  readonly starts: number[] = [];
  start(time: number): void {
    this.starts.push(time);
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
  static initialState = 'running';
  static failResume = false;
  static deferResume = false;
  currentTime = 0;
  readonly sampleRate = 48000;
  state = FakeAudioContext.initialState;
  readonly destination = new FakeNode();
  readonly oscillators: FakeOscillator[] = [];
  readonly bufferSources: FakeBufferSource[] = [];
  readonly gains: FakeGain[] = [];
  suspendCalls = 0;
  resumeCalls = 0;
  private resumeResolve: (() => void) | null = null;
  constructor() {
    FakeAudioContext.instances.push(this);
  }
  createGain(): FakeGain {
    const gain = new FakeGain();
    this.gains.push(gain);
    return gain;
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
    this.suspendCalls += 1;
    this.state = 'suspended';
    return Promise.resolve();
  }
  resume(): Promise<void> {
    this.resumeCalls += 1;
    if (FakeAudioContext.failResume) return Promise.reject(new Error('not allowed'));
    if (FakeAudioContext.deferResume) {
      return new Promise<void>((resolve) => {
        this.resumeResolve = () => {
          this.state = 'running';
          resolve();
        };
      });
    }
    this.state = 'running';
    return Promise.resolve();
  }
  resolveResume(): void {
    const resolve = this.resumeResolve;
    this.resumeResolve = null;
    if (resolve) resolve();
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
  listenerCount(): number {
    return this.listeners.size;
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

function unlockDirector(): { director: AudioDirector; ctx: FakeAudioContext } {
  stubWindow();
  const director = new AudioDirector();
  director.setSettings({ ...DEFAULT_AUDIO_SETTINGS });
  director.unlock();
  const ctx = FakeAudioContext.instances[FakeAudioContext.instances.length - 1];
  if (!ctx) throw new Error('fake audio context was not created');
  return { director, ctx };
}

function attach(director: AudioDirector): { doc: FakeDocument; detach: () => void } {
  const doc = new FakeDocument();
  const detach = director.attachVisibility(doc as unknown as Document);
  return { doc, detach };
}

function allStartTimes(ctx: FakeAudioContext): number[] {
  return [...ctx.oscillators.flatMap((o) => o.starts), ...ctx.bufferSources.flatMap((s) => s.starts)];
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeAudioContext.instances.length = 0;
  FakeAudioContext.initialState = 'running';
  FakeAudioContext.failResume = false;
  FakeAudioContext.deferResume = false;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('visibility suspend/resume', () => {
  it('ramps master down and suspends a running context when hidden, then resumes and restores when visible', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    const master = ctx.gains[0];
    expect(master.gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
    doc.setHidden(true);
    expect(master.gain.value).toBe(0);
    expect(ctx.suspendCalls).toBe(0);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.suspendCalls).toBe(1);
    expect(ctx.state).toBe('suspended');
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.state).toBe('running');
    expect(master.gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
  });

  it('continues the current cue without restarting or duplicating it across hide/show', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    ctx.currentTime = 2.5;
    vi.advanceTimersByTime(220);
    const beforeHide = allStartTimes(ctx);
    expect(beforeHide.length).toBeGreaterThan(0);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.state).toBe('suspended');
    const hiddenCount = allStartTimes(ctx).length;
    vi.advanceTimersByTime(5000);
    expect(allStartTimes(ctx).length).toBe(hiddenCount);
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(1);
    expect(allStartTimes(ctx).length).toBe(hiddenCount);
    expect(director.currentCue()).toBe('title');
    ctx.currentTime = 5.5;
    vi.advanceTimersByTime(220);
    const fresh = allStartTimes(ctx).slice(hiddenCount);
    expect(fresh.length).toBeGreaterThan(0);
    const barDur = cueArrangement('title').barDurationSeconds;
    const expectedBarTime = Math.min(...beforeHide) + 2 * barDur;
    expect(Math.min(...fresh)).toBeCloseTo(expectedBarTime, 9);
    expect(director.currentCue()).toBe('title');
  });

  it('keeps audio muted before hiding silent and recovers on a visible unmute', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: true });
    const count = allStartTimes(ctx).length;
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.gains[0].gain.value).toBe(0);
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(0);
    expect(ctx.gains[0].gain.value).toBe(0);
    expect(allStartTimes(ctx).length).toBe(count);
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: false });
    expect(ctx.state).toBe('running');
    expect(ctx.gains[0].gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
    expect(allStartTimes(ctx).length).toBeGreaterThan(count);
  });

  it('does not start a cue or restore gain when unmuted while still hidden', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: true });
    const count = allStartTimes(ctx).length;
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: false });
    expect(ctx.gains[0].gain.value).toBe(0);
    expect(allStartTimes(ctx).length).toBe(count);
    expect(ctx.resumeCalls).toBe(0);
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.state).toBe('running');
    expect(ctx.gains[0].gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
    expect(director.currentCue()).toBe('title');
    expect(allStartTimes(ctx).length).toBeGreaterThan(count);
  });

  it('resumes and starts on a visible unmute after the show happened while muted', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.state).toBe('suspended');
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: true });
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(0);
    expect(ctx.state).toBe('suspended');
    const count = allStartTimes(ctx).length;
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: false });
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.state).toBe('running');
    expect(ctx.gains[0].gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
    expect(director.currentCue()).toBe('title');
    expect(allStartTimes(ctx).length).toBeGreaterThan(count);
  });

  it('re-suspends after the fade when a pending unlock resume resolves while hidden', async () => {
    FakeAudioContext.initialState = 'suspended';
    FakeAudioContext.deferResume = true;
    stubWindow();
    const director = new AudioDirector();
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS });
    const { doc } = attach(director);
    director.unlock();
    const ctx = FakeAudioContext.instances[0];
    expect(ctx.resumeCalls).toBe(1);
    doc.setHidden(true);
    ctx.resolveResume();
    await vi.advanceTimersByTimeAsync(0);
    expect(ctx.state).toBe('running');
    expect(ctx.gains[0].gain.value).toBe(0);
    expect(allStartTimes(ctx).length).toBe(0);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.suspendCalls).toBe(1);
    expect(ctx.state).toBe('suspended');
    FakeAudioContext.deferResume = false;
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(2);
    expect(ctx.state).toBe('running');
    expect(director.currentCue()).toBe('title');
    expect(allStartTimes(ctx).length).toBeGreaterThan(0);
  });

  it('schedules no cue, SFX or sting while hidden and syncs a changed cue on resume', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.state).toBe('suspended');
    const count = allStartTimes(ctx).length;
    director.setCue('prologue', 0, false, 'prologue');
    director.sfx('click');
    director.sting('warm');
    expect(allStartTimes(ctx).length).toBe(count);
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(1);
    expect(director.currentCue()).toBe('prologue');
    const resumed = allStartTimes(ctx).length;
    expect(resumed).toBeGreaterThan(count);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    director.setCue('prologue', 0, false, 'prologue');
    director.sfx('tick');
    doc.setHidden(false);
    expect(allStartTimes(ctx).length).toBe(resumed);
    expect(director.currentCue()).toBe('prologue');
  });

  it('does not schedule timer bars while hidden during the fade', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    vi.advanceTimersByTime(100);
    doc.setHidden(true);
    const count = allStartTimes(ctx).length;
    ctx.currentTime = 29;
    vi.advanceTimersByTime(120);
    expect(ctx.state).toBe('running');
    expect(allStartTimes(ctx).length).toBe(count);
  });

  it('restarts a same-cue anchor change made while hidden exactly once on resume', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    director.setCue('scene', 0, false, 'scene:a');
    expect(director.currentCue()).toBe('scene');
    const started = allStartTimes(ctx).length;
    expect(started).toBeGreaterThan(0);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.state).toBe('suspended');
    director.setCue('scene', 0, false, 'scene:b');
    const hiddenCount = allStartTimes(ctx).length;
    expect(hiddenCount).toBe(started);
    doc.setHidden(false);
    expect(director.currentCue()).toBe('scene');
    const afterResume = allStartTimes(ctx).length;
    expect(afterResume).toBeGreaterThan(hiddenCount);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    director.setCue('scene', 0, false, 'scene:b');
    const beforeSecondResume = allStartTimes(ctx).length;
    doc.setHidden(false);
    expect(allStartTimes(ctx).length).toBe(beforeSecondResume);
    expect(director.currentCue()).toBe('scene');
  });

  it('cancels a pending suspend and restores gain when detached during the fade', () => {
    const { director, ctx } = unlockDirector();
    const { doc, detach } = attach(director);
    const master = ctx.gains[0];
    doc.setHidden(true);
    expect(master.gain.value).toBe(0);
    detach();
    expect(doc.listenerCount()).toBe(0);
    expect(master.gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS + 500);
    expect(ctx.suspendCalls).toBe(0);
    expect(ctx.state).toBe('running');
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.suspendCalls).toBe(0);
  });

  it('never creates a context for muted or never-started audio across hide/show', () => {
    stubWindow();
    const director = new AudioDirector();
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: true });
    const { doc } = attach(director);
    director.unlock();
    expect(FakeAudioContext.instances.length).toBe(0);
    doc.setHidden(true);
    vi.advanceTimersByTime(1000);
    doc.setHidden(false);
    expect(FakeAudioContext.instances.length).toBe(0);
  });

  it('does not resume an autoplay-locked context when the document becomes visible', () => {
    FakeAudioContext.initialState = 'suspended';
    FakeAudioContext.failResume = true;
    stubWindow();
    const director = new AudioDirector();
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS });
    const { doc } = attach(director);
    director.unlock();
    const ctx = FakeAudioContext.instances[0];
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.state).toBe('suspended');
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS + 500);
    expect(ctx.suspendCalls).toBe(0);
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.state).toBe('suspended');
  });

  it('handles repeated hide/show cycles and ignores duplicate visibility events', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    doc.setHidden(true);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    doc.setHidden(false);
    doc.setHidden(false);
    expect(ctx.suspendCalls).toBe(1);
    expect(ctx.resumeCalls).toBe(1);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    doc.setHidden(false);
    expect(ctx.suspendCalls).toBe(2);
    expect(ctx.resumeCalls).toBe(2);
    expect(director.currentCue()).toBe('title');
  });

  it('cancels the pending suspend when the document becomes visible again quickly', () => {
    const { director, ctx } = unlockDirector();
    const { doc } = attach(director);
    const master = ctx.gains[0];
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS - 50);
    doc.setHidden(false);
    expect(master.gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
    vi.advanceTimersByTime(1000);
    expect(ctx.suspendCalls).toBe(0);
    expect(ctx.resumeCalls).toBe(0);
    expect(ctx.state).toBe('running');
  });

  it('resumes on re-attach after a completed suspend when still hidden', () => {
    const { director, ctx } = unlockDirector();
    const { doc, detach } = attach(director);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.state).toBe('suspended');
    detach();
    const detachAgain = director.attachVisibility(doc as unknown as Document);
    expect(doc.listenerCount()).toBe(1);
    doc.setHidden(false);
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.state).toBe('running');
    expect(director.currentCue()).toBe('title');
    detachAgain();
  });

  it('resumes on re-attach after a completed suspend when already visible', () => {
    const { director, ctx } = unlockDirector();
    const { doc, detach } = attach(director);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS);
    expect(ctx.state).toBe('suspended');
    detach();
    doc.hidden = false;
    director.attachVisibility(doc as unknown as Document);
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.state).toBe('running');
    expect(ctx.gains[0].gain.value).toBe(DEFAULT_AUDIO_SETTINGS.master);
    expect(director.currentCue()).toBe('title');
  });

  it('removes the visibility listener on cleanup', () => {
    const { director, ctx } = unlockDirector();
    const { doc, detach } = attach(director);
    expect(doc.listenerCount()).toBe(1);
    detach();
    expect(doc.listenerCount()).toBe(0);
    doc.setHidden(true);
    vi.advanceTimersByTime(SUSPEND_DELAY_MS + 500);
    doc.setHidden(false);
    expect(ctx.suspendCalls).toBe(0);
    expect(ctx.resumeCalls).toBe(0);
  });
});
