export interface BiquadCoefficients {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

export interface KWeightingCoefficients {
  shelf: BiquadCoefficients;
  highPass: BiquadCoefficients;
}

const BS1770_48K_SHELF: BiquadCoefficients = {
  b0: 1.53512485958697,
  b1: -2.69169618940638,
  b2: 1.19839281085285,
  a1: -1.69065929318241,
  a2: 0.73248077421585,
};

const BS1770_48K_HIGH_PASS: BiquadCoefficients = {
  b0: 1.0,
  b1: -2.0,
  b2: 1.0,
  a1: -1.99004745483398,
  a2: 0.99007225036621,
};

function highShelfCoefficients(gainDb: number, q: number, fc: number, sampleRate: number): BiquadCoefficients {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * fc) / sampleRate;
  const alpha = Math.sin(w0) / (2 * q);
  const cosw0 = Math.cos(w0);
  const t = 2 * Math.sqrt(A) * alpha;
  const b0 = A * ((A + 1) + (A - 1) * cosw0 + t);
  const b1 = -2 * A * ((A - 1) + (A + 1) * cosw0);
  const b2 = A * ((A + 1) + (A - 1) * cosw0 - t);
  const a0 = (A + 1) - (A - 1) * cosw0 + t;
  const a1 = 2 * ((A - 1) - (A + 1) * cosw0);
  const a2 = (A + 1) - (A - 1) * cosw0 - t;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}

function highPassCoefficients(q: number, fc: number, sampleRate: number): BiquadCoefficients {
  const w0 = (2 * Math.PI * fc) / sampleRate;
  const alpha = Math.sin(w0) / (2 * q);
  const cosw0 = Math.cos(w0);
  const b0 = (1 + cosw0) / 2;
  const b1 = -(1 + cosw0);
  const b2 = (1 + cosw0) / 2;
  const a0 = 1 + alpha;
  const a1 = -2 * cosw0;
  const a2 = 1 - alpha;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}

export function kWeightingCoefficients(sampleRate: number): KWeightingCoefficients {
  if (sampleRate === 48000) {
    return { shelf: { ...BS1770_48K_SHELF }, highPass: { ...BS1770_48K_HIGH_PASS } };
  }
  return {
    shelf: highShelfCoefficients(3.999843853973347, 0.7071752369554196, 1681.974450955533, sampleRate),
    highPass: highPassCoefficients(0.5003270373238773, 38.13547087602444, sampleRate),
  };
}

export function applyBiquad(input: Float32Array, c: BiquadCoefficients): Float32Array {
  const out = new Float32Array(input.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x0 = input[i];
    const y0 = c.b0 * x0 + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    out[i] = y0;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
  }
  return out;
}

function loudnessFromPower(power: number): number {
  return power > 0 ? -0.691 + 10 * Math.log10(power) : -Infinity;
}

function blockPower(weighted: Float32Array[], start: number, end: number): number {
  let sum = 0;
  for (const channel of weighted) {
    let acc = 0;
    for (let i = start; i < end; i++) acc += channel[i] * channel[i];
    sum += acc / (end - start);
  }
  return sum;
}

export function integratedLoudness(channels: Float32Array[], sampleRate: number): number {
  if (channels.length === 0 || !(sampleRate > 0)) return -Infinity;
  const length = channels[0].length;
  if (length === 0) return -Infinity;
  const { shelf, highPass } = kWeightingCoefficients(sampleRate);
  const weighted = channels.map((channel) => applyBiquad(applyBiquad(channel, shelf), highPass));
  const blockSize = Math.round(0.4 * sampleRate);
  const step = Math.round(0.1 * sampleRate);
  const powers: number[] = [];
  if (length < blockSize) {
    powers.push(blockPower(weighted, 0, length));
  } else {
    for (let start = 0; start + blockSize <= length; start += step) {
      powers.push(blockPower(weighted, start, start + blockSize));
    }
  }
  const aboveAbsolute = powers.filter((p) => loudnessFromPower(p) > -70);
  if (aboveAbsolute.length === 0) return -Infinity;
  const absoluteMean = aboveAbsolute.reduce((a, b) => a + b, 0) / aboveAbsolute.length;
  const relativeGate = loudnessFromPower(absoluteMean) - 10;
  const gated = aboveAbsolute.filter((p) => loudnessFromPower(p) > relativeGate);
  if (gated.length === 0) return -Infinity;
  return loudnessFromPower(gated.reduce((a, b) => a + b, 0) / gated.length);
}

export function samplePeakDb(channels: Float32Array[]): number {
  let peak = 0;
  for (const channel of channels) {
    for (let i = 0; i < channel.length; i++) {
      const v = Math.abs(channel[i]);
      if (v > peak) peak = v;
    }
  }
  return peak > 0 ? 20 * Math.log10(peak) : -Infinity;
}

const TRUE_PEAK_TAPS = 65;
let interpolationFilterCache: Float32Array | null = null;

function interpolationFilter(): Float32Array {
  if (interpolationFilterCache) return interpolationFilterCache;
  const n = TRUE_PEAK_TAPS;
  const middle = (n - 1) / 2;
  const cutoff = 0.125;
  const h = new Float32Array(n);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const x = i - middle;
    const sinc = x === 0 ? 2 * cutoff : Math.sin(2 * Math.PI * cutoff * x) / (Math.PI * x);
    const window = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)) + 0.08 * Math.cos((4 * Math.PI * i) / (n - 1));
    h[i] = sinc * window;
    sum += h[i];
  }
  const gain = 4 / sum;
  for (let i = 0; i < n; i++) h[i] *= gain;
  interpolationFilterCache = h;
  return h;
}

export function oversampleFourTimes(input: Float32Array): Float32Array {
  const h = interpolationFilter();
  const taps = h.length;
  const out = new Float32Array(input.length * 4 + taps - 1);
  for (let m = 0; m < out.length; m++) {
    let acc = 0;
    const kStart = Math.max(0, Math.ceil((m - (taps - 1)) / 4));
    const kEnd = Math.min(input.length - 1, Math.floor(m / 4));
    for (let k = kStart; k <= kEnd; k++) acc += input[k] * h[m - 4 * k];
    out[m] = acc;
  }
  return out;
}

export function truePeakDb(channels: Float32Array[]): number {
  let peak = 0;
  for (const channel of channels) {
    const oversampled = oversampleFourTimes(channel);
    for (let i = 0; i < oversampled.length; i++) {
      const v = Math.abs(oversampled[i]);
      if (v > peak) peak = v;
    }
  }
  return peak > 0 ? 20 * Math.log10(peak) : -Infinity;
}
