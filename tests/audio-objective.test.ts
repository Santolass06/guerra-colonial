import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AudioDirector } from '../src/audio/engine';
import { DEFAULT_AUDIO_SETTINGS } from '../src/audio/policy';


const engineModule = () => import('../src/audio/engine');
const policyModule = () => import('../src/audio/policy');
const measureModule = () => import('../src/audio/measure');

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
  currentTime = 0;
  readonly sampleRate = 48000;
  readonly state = 'running';
  readonly destination = new FakeNode();
  readonly oscillators: FakeOscillator[] = [];
  readonly bufferSources: FakeBufferSource[] = [];
  readonly buffers: Float32Array[] = [];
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
    this.buffers.push(data);
    return { getChannelData: () => data };
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
}

function unlockDirector(): { director: AudioDirector; ctx: FakeAudioContext } {
  vi.stubGlobal('window', {
    AudioContext: FakeAudioContext,
    setTimeout: (fn: () => void, ms?: number) => setTimeout(fn, ms),
  });
  const director = new AudioDirector();
  director.setSettings({ ...DEFAULT_AUDIO_SETTINGS });
  director.unlock();
  const ctx = FakeAudioContext.instances[FakeAudioContext.instances.length - 1];
  if (!ctx) throw new Error('fake audio context was not created');
  return { director, ctx };
}

function allStartTimes(ctx: FakeAudioContext): number[] {
  return [...ctx.oscillators.flatMap((o) => o.starts), ...ctx.bufferSources.flatMap((s) => s.starts)];
}

function countNodes(ctx: FakeAudioContext): number {
  return ctx.oscillators.length + ctx.bufferSources.length;
}

function hashFloats(data: Float32Array): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) {
    const v = Math.round(data[i] * 32767) | 0;
    h ^= v & 0xff;
    h = Math.imul(h, 0x01000193);
    h ^= (v >>> 8) & 0xff;
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function sineWave(freq: number, amp: number, seconds: number, sampleRate: number, phase = 0): Float32Array {
  const n = Math.floor(seconds * sampleRate);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = amp * Math.sin(2 * Math.PI * freq * (i / sampleRate) + phase);
  return out;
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

describe('scheduler catch-up (regression)', () => {
  it('drops missed bars after a throttled timer instead of scheduling them in the past', () => {
    const { ctx } = unlockDirector();
    const before = allStartTimes(ctx).length;
    expect(before).toBeGreaterThan(0);
    ctx.currentTime = 31.5;
    vi.advanceTimersByTime(220);
    const fresh = allStartTimes(ctx).slice(before);
    const past = fresh.filter((t) => t < ctx.currentTime - 1e-9);
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh.length).toBeLessThanOrEqual(40);
    expect(past.length).toBe(0);
    const afterStall = allStartTimes(ctx).length;
    ctx.currentTime = 34.5;
    vi.advanceTimersByTime(220);
    const recovered = allStartTimes(ctx).slice(afterStall);
    expect(recovered.length).toBeGreaterThan(0);
    expect(recovered.some((t) => t >= 34.5 - 1e-9)).toBe(true);
    expect(recovered.filter((t) => t < 34.5 - 1e-9).length).toBe(0);
  });

  it('ends a finite one-shot cleanly when a stall skips past its last bar', () => {
    const { director, ctx } = unlockDirector();
    director.setCue('report', 0, false);
    const before = allStartTimes(ctx).length;
    ctx.currentTime = 200;
    vi.advanceTimersByTime(220);
    const fresh = allStartTimes(ctx).slice(before);
    expect(fresh.filter((t) => t < ctx.currentTime - 1e-9).length).toBe(0);
    const afterStall = allStartTimes(ctx).length;
    vi.advanceTimersByTime(10000);
    expect(allStartTimes(ctx).length).toBe(afterStall);
  });

  it('planCueBars never returns past-dated bars across a simulated timeline', async () => {
    const { planCueBars, SCHEDULE_LOOKAHEAD_SECONDS } = await engineModule();
    const barDur = (60 / 62) * 3;
    let bar = 0;
    let next = 0.08;
    const seen = new Set<number>();
    let scheduled = 0;
    for (let now = 0; now < 120; now += 0.13) {
      const plan = planCueBars(bar, next, now, { barDurationSeconds: barDur });
      expect(plan.skippedBars).toBe(0);
      for (const b of plan.bars) {
        expect(b.time).toBeGreaterThanOrEqual(now - 1e-9);
        expect(b.time).toBeLessThan(now + SCHEDULE_LOOKAHEAD_SECONDS + 1e-9);
        expect(seen.has(b.time)).toBe(false);
        seen.add(b.time);
        scheduled++;
      }
      bar = plan.bar;
      next = plan.nextBarTime;
    }
    expect(scheduled).toBeGreaterThan(35);
  });

  it('planCueBars skips missed bars after a stall and respects onceBars', async () => {
    const { planCueBars } = await engineModule();
    const barDur = (60 / 62) * 3;
    const stalled = planCueBars(1, 0.08 + barDur, 30, { barDurationSeconds: barDur });
    expect(stalled.skippedBars).toBeGreaterThan(0);
    expect(stalled.bars.every((b) => b.time >= 30)).toBe(true);
    expect(stalled.bar).toBe(1 + stalled.skippedBars + stalled.bars.length);
    expect(stalled.nextBarTime).toBeGreaterThanOrEqual(30);

    const catchingUp = planCueBars(3, 9.9, 12.5, { barDurationSeconds: 3 });
    expect(catchingUp.skippedBars).toBe(1);
    expect(catchingUp.bars).toEqual([{ index: 4, time: 12.9 }]);

    const first = planCueBars(0, 0.08, 0, { barDurationSeconds: 3, onceBars: 19 });
    expect(first.bars).toHaveLength(1);
    expect(first.finished).toBe(false);
    const last = planCueBars(18, 54.08, 54, { barDurationSeconds: 3, onceBars: 19 });
    expect(last.bars.map((b) => b.index)).toEqual([18]);
    expect(last.finished).toBe(true);
    const pastEnd = planCueBars(1, 3.08, 200, { barDurationSeconds: 3, onceBars: 19 });
    expect(pastEnd.bars).toEqual([]);
    expect(pastEnd.finished).toBe(true);
  });
});

describe('deterministic variation and noise (regression)', () => {
  it('generates an identical noise buffer in every context', async () => {
    const first = unlockDirector();
    const second = unlockDirector();
    const a = first.ctx.buffers[0];
    const b = second.ctx.buffers[0];
    expect(a.length).toBe(48000);
    expect(a.some((v) => v !== 0)).toBe(true);
    expect(hashFloats(a)).toBe(hashFloats(b));
    const { deterministicNoise, NOISE_SEED } = await policyModule();
    expect(hashFloats(a)).toBe(hashFloats(deterministicNoise(48000, NOISE_SEED)));
  });

  it('deterministicNoise is reproducible and seed-sensitive', async () => {
    const { deterministicNoise, NOISE_SEED } = await policyModule();
    const a = deterministicNoise(1024, NOISE_SEED);
    const b = deterministicNoise(1024, NOISE_SEED);
    expect(hashFloats(a)).toBe(hashFloats(b));
    expect(hashFloats(a)).not.toBe(hashFloats(deterministicNoise(1024, NOISE_SEED + 1)));
    let min = 1;
    let max = -1;
    for (const v of a) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
    expect(min).toBeGreaterThanOrEqual(-1);
    expect(max).toBeLessThanOrEqual(1);
    expect(max - min).toBeGreaterThan(1.5);
  });

  it('sfxVariation is a deterministic three-step round-robin, neutral for resolve/boom', async () => {
    const { sfxVariation } = await policyModule();
    expect(sfxVariation('tick', 0)).toEqual({ detuneCents: 0, gainScale: 1 });
    expect(sfxVariation('tick', 1)).toEqual({ detuneCents: 30, gainScale: 0.9 });
    expect(sfxVariation('tick', 2)).toEqual({ detuneCents: -20, gainScale: 1.06 });
    expect(sfxVariation('tick', 3)).toEqual(sfxVariation('tick', 0));
    expect(sfxVariation('click', 5)).toEqual(sfxVariation('click', 2));
    expect(sfxVariation('resolve', 1)).toEqual({ detuneCents: 0, gainScale: 1 });
    expect(sfxVariation('boom', 2)).toEqual({ detuneCents: 0, gainScale: 1 });
  });

  it('applies the variation pattern to consecutive SFX triggers', () => {
    const { director, ctx } = unlockDirector();
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const mark = ctx.oscillators.length;
    director.sfx('tick');
    now += 100;
    director.sfx('tick');
    now += 100;
    director.sfx('tick');
    now += 100;
    director.sfx('tick');
    const detunes = ctx.oscillators.slice(mark).map((o) => o.detune.value);
    expect(detunes).toEqual([0, 30, -20, 0]);
  });

  it('does not advance the variation cycle for rate-limited SFX', () => {
    const { director, ctx } = unlockDirector();
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const mark = ctx.oscillators.length;
    director.sfx('tick');
    director.sfx('tick');
    now += 100;
    director.sfx('tick');
    const detunes = ctx.oscillators.slice(mark).map((o) => o.detune.value);
    expect(detunes).toEqual([0, 30]);
  });

  it('preserves mute and reduced-mode SFX behaviour', () => {
    const { director, ctx } = unlockDirector();
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: true });
    let mark = countNodes(ctx);
    director.sfx('click');
    director.sfx('tick');
    expect(countNodes(ctx)).toBe(mark);
    director.setSettings({ ...DEFAULT_AUDIO_SETTINGS, mute: false, reduced: true });
    mark = countNodes(ctx);
    director.sfx('paper');
    expect(countNodes(ctx)).toBe(mark);
    director.sfx('click');
    expect(countNodes(ctx)).toBeGreaterThan(mark);
  });
});

describe('objective measurement DSP', () => {
  it('uses the published BS.1770-4 48 kHz K-weighting coefficients', async () => {
    const measure = await measureModule();
    const { shelf, highPass } = measure.kWeightingCoefficients(48000);
    expect(shelf.b0).toBeCloseTo(1.53512485958697, 10);
    expect(shelf.b1).toBeCloseTo(-2.69169618940638, 10);
    expect(shelf.b2).toBeCloseTo(1.19839281085285, 10);
    expect(shelf.a1).toBeCloseTo(-1.69065929318241, 10);
    expect(shelf.a2).toBeCloseTo(0.73248077421585, 10);
    expect(highPass.b0).toBeCloseTo(1.0, 10);
    expect(highPass.b1).toBeCloseTo(-2.0, 10);
    expect(highPass.b2).toBeCloseTo(1.0, 10);
    expect(highPass.a1).toBeCloseTo(-1.99004745483398, 10);
    expect(highPass.a2).toBeCloseTo(0.99007225036621, 10);
  });

  it('matches the reference loudness of a 1 kHz stereo sine (ffmpeg ebur128: -20.0 LUFS)', async () => {
    const measure = await measureModule();
    const sr = 48000;
    const sine = sineWave(1000, 0.1, 3, sr);
    const lufs = measure.integratedLoudness([sine, sine], sr);
    expect(lufs).toBeGreaterThan(-20.15);
    expect(lufs).toBeLessThan(-19.85);
    const mono = measure.integratedLoudness([sine], sr);
    expect(lufs - mono).toBeCloseTo(3.01, 1);
  });

  it('applies absolute and relative gating', async () => {
    const measure = await measureModule();
    const sr = 48000;
    const quiet = sineWave(1000, 0.0001, 3, sr);
    expect(measure.integratedLoudness([quiet, quiet], sr)).toBe(-Infinity);
    const loud = sineWave(1000, 0.1, 2, sr);
    const soft = sineWave(1000, 0.001, 2, sr);
    const mixed = [new Float32Array(4 * sr), new Float32Array(4 * sr)];
    mixed[0].set(loud, 0);
    mixed[0].set(soft, 2 * sr);
    mixed[1].set(loud, 0);
    mixed[1].set(soft, 2 * sr);
    const mixedLufs = measure.integratedLoudness(mixed, sr);
    const loudOnly = measure.integratedLoudness([loud, loud], sr);
    expect(mixedLufs).toBeGreaterThan(loudOnly - 0.5);
    expect(mixedLufs).toBeLessThan(loudOnly + 0.05);
  });

  it('measures true peak above sample peak for inter-sample overs', async () => {
    const measure = await measureModule();
    const sr = 48000;
    const inter = sineWave(12000, 1.0, 2, sr, Math.PI / 4);
    const sp = measure.samplePeakDb([inter, inter]);
    const tp = measure.truePeakDb([inter, inter]);
    expect(sp).toBeCloseTo(-3.01, 1);
    expect(tp).toBeGreaterThan(sp + 2);
    expect(tp).toBeGreaterThan(-0.3);
    expect(tp).toBeLessThan(0.3);
    const full = sineWave(1000, 1.0, 2, sr);
    expect(measure.truePeakDb([full, full])).toBeCloseTo(0, 1);
    expect(measure.truePeakDb([full, full])).toBeGreaterThanOrEqual(measure.samplePeakDb([full, full]) - 0.01);
  });

  it('flushes the interpolation tail so end-loaded peaks are not lost', async () => {
    const measure = await measureModule();
    const first = new Float32Array(64);
    const last = new Float32Array(64);
    first[0] = 1;
    last[last.length - 1] = 1;
    const firstPeak = measure.truePeakDb([first]);
    const lastPeak = measure.truePeakDb([last]);
    expect(lastPeak).toBeCloseTo(firstPeak, 4);
    expect(lastPeak).toBeGreaterThan(-0.01);
  });

  it('handles silence and sub-block signals without throwing', async () => {
    const measure = await measureModule();
    const sr = 48000;
    const silence = new Float32Array(sr);
    expect(measure.integratedLoudness([silence, silence], sr)).toBe(-Infinity);
    expect(measure.truePeakDb([silence, silence])).toBe(-Infinity);
    expect(measure.samplePeakDb([silence, silence])).toBe(-Infinity);
    const short = sineWave(1000, 0.1, 0.1, sr);
    expect(Number.isFinite(measure.integratedLoudness([short, short], sr))).toBe(true);
  });

  it('fails cleanly when OfflineAudioContext is unavailable (node)', async () => {
    const engine = await engineModule();
    await expect(engine.renderCueOffline('title')).rejects.toThrow(/OfflineAudioContext/);
  });
});
