import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { assertCompletePng } from '../scripts/proof-png.mjs';
import { fixtureCrc32 } from './proof-evidence-helpers.mjs';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Chunk CRCs are recomputed here with the helpers' bit-wise fixtureCrc32,
// an implementation independent of the table-driven crc32 inside scripts/proof-png.mjs.
function chunkRaw(typeBytes, data = Buffer.alloc(0)) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  typeBytes.copy(out, 4);
  data.copy(out, 8);
  out.writeUInt32BE(fixtureCrc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function chunk(type, data = Buffer.alloc(0)) {
  return chunkRaw(Buffer.from(type, 'latin1'), data);
}

function ihdrChunk({ width, height, bitDepth = 8, colorType = 6, compression = 0, filterMethod = 0, interlace = 0 }) {
  const data = Buffer.alloc(13);
  data.writeUInt32BE(width, 0);
  data.writeUInt32BE(height, 4);
  data[8] = bitDepth;
  data[9] = colorType;
  data[10] = compression;
  data[11] = filterMethod;
  data[12] = interlace;
  return chunk('IHDR', data);
}

function buildPng({
  width = 2,
  height = 2,
  bitDepth = 8,
  colorType = 6,
  compression = 0,
  filterMethod = 0,
  interlace = 0,
  scanlines = Buffer.alloc(0),
  idat = null,
  splitIdat = false,
  prefixChunks = [],
  preIdatChunks = [],
  betweenIdatChunks = [],
  suffixChunks = [],
  includeIdat = true,
  iendData = Buffer.alloc(0),
  includeIend = true,
  trailing = Buffer.alloc(0),
} = {}) {
  const parts = [PNG_SIGNATURE, ...prefixChunks, ihdrChunk({ width, height, bitDepth, colorType, compression, filterMethod, interlace }), ...preIdatChunks];
  if (includeIdat) {
    const data = idat ?? deflateSync(scanlines);
    if (splitIdat) {
      const mid = Math.ceil(data.length / 2);
      parts.push(chunk('IDAT', data.subarray(0, mid)), ...betweenIdatChunks, chunk('IDAT', data.subarray(mid)));
    } else {
      parts.push(chunk('IDAT', data));
    }
  }
  parts.push(...suffixChunks);
  if (includeIend) parts.push(chunk('IEND', iendData));
  return Buffer.concat([...parts, trailing]);
}

// Default fixture: 2x2 RGBA8 -> rowStride 1 + 2*4 = 9, expected inflated 2*9 = 18 bytes.
const RGBA_2X2 = { width: 2, height: 2, bitDepth: 8, colorType: 6 };
function rgba2x2Scanlines(filter0 = 0, filter1 = 0) {
  return Buffer.concat([Buffer.from([filter0]), Buffer.alloc(8, 0x11), Buffer.from([filter1]), Buffer.alloc(8, 0x22)]);
}
const validPng = (overrides = {}) => buildPng({ ...RGBA_2X2, scanlines: rgba2x2Scanlines(0, 4), ...overrides });

// Palettes: 16 entries (the most bit depth 4 addresses) and 2 entries (black + white).
const PLTE_16_ENTRIES = Buffer.from(Array.from({ length: 48 }, (_, index) => index));
const PLTE_2_ENTRIES = Buffer.from([0x00, 0x00, 0x00, 0xff, 0xff, 0xff]);

describe('fixture CRC independence', () => {
  it('matches the standard CRC-32 vectors', () => {
    expect(fixtureCrc32(Buffer.from('123456789'))).toBe(0xcbf43926);
    expect(fixtureCrc32(Buffer.from('IEND'))).toBe(0xae426082);
  });
});

describe('assertCompletePng valid fixtures', () => {
  it('accepts a 2x2 RGBA8 PNG whose rows use filter types 0 and 4', () => {
    expect(() => assertCompletePng(validPng(), 'valid.png')).not.toThrow();
  });

  it.each([0, 1, 2, 3, 4])('accepts row filter type %i', (filter) => {
    expect(() => assertCompletePng(validPng({ scanlines: rgba2x2Scanlines(filter, 0) }), 'filter.png')).not.toThrow();
  });

  it('accepts image data split across consecutive IDAT chunks and tolerates ancillary chunks after them', () => {
    const png = validPng({ splitIdat: true, suffixChunks: [chunk('tEXt', Buffer.from('proof'))] });
    expect(() => assertCompletePng(png, 'split.png')).not.toThrow();
  });

  it.each([
    { name: 'grayscale 1-bit 8x1', width: 8, height: 1, bitDepth: 1, colorType: 0, scanlines: Buffer.from([0, 0xff]) },
    { name: 'grayscale 16-bit 3x2', width: 3, height: 2, bitDepth: 16, colorType: 0, scanlines: Buffer.concat([Buffer.from([0]), Buffer.alloc(6, 1), Buffer.from([2]), Buffer.alloc(6, 2)]) },
    { name: 'truecolor 8-bit 2x1 (proof capture variant)', width: 2, height: 1, bitDepth: 8, colorType: 2, scanlines: Buffer.concat([Buffer.from([0]), Buffer.alloc(6, 0x33)]) },
    { name: 'truecolor 8-bit 2x1 with an optional suggested PLTE', width: 2, height: 1, bitDepth: 8, colorType: 2, scanlines: Buffer.concat([Buffer.from([0]), Buffer.alloc(6, 0x33)]), preIdatChunks: [chunk('PLTE', PLTE_2_ENTRIES)] },
    { name: 'indexed 4-bit 3x1 with PLTE', width: 3, height: 1, bitDepth: 4, colorType: 3, scanlines: Buffer.from([0, 0x12, 0x34]), preIdatChunks: [chunk('PLTE', PLTE_16_ENTRIES)] },
    { name: 'indexed 8-bit 2x1 with a small 2-entry PLTE', width: 2, height: 1, bitDepth: 8, colorType: 3, scanlines: Buffer.from([0, 0x00, 0x01]), preIdatChunks: [chunk('PLTE', PLTE_2_ENTRIES)] },
    { name: 'grayscale+alpha 8-bit 1x1', width: 1, height: 1, bitDepth: 8, colorType: 4, scanlines: Buffer.from([0, 0x40, 0x80]) },
    { name: 'RGBA 16-bit 1x1', width: 1, height: 1, bitDepth: 16, colorType: 6, scanlines: Buffer.concat([Buffer.from([0]), Buffer.alloc(8, 0x55)]) },
  ])('accepts $name with exact scanline length', ({ name: _name, ...fixture }) => {
    expect(() => assertCompletePng(buildPng(fixture), 'colors.png')).not.toThrow();
  });

  it('accepts the real proof/01-start.png capture (1440x900 RGB8, 174 IDAT chunks)', () => {
    const real = readFileSync(new URL('../proof/01-start.png', import.meta.url));
    expect(real.length).toBeGreaterThan(700_000);
    expect(() => assertCompletePng(real, '01-start.png')).not.toThrow();
  });
});

describe('assertCompletePng chunk-type byte validation', () => {
  it('rejects a high-bit type byte that ascii decoding would disguise, with a valid recomputed CRC', () => {
    // 0xc9 is 'I' with the high bit set; Buffer 'ascii' decoding clears the high bit and would read "IDAT".
    const impostor = chunkRaw(Buffer.from([0xc9, 0x44, 0x41, 0x54]), deflateSync(rgba2x2Scanlines()));
    expect(impostor.readUInt32BE(impostor.length - 4)).toBe(fixtureCrc32(impostor.subarray(4, impostor.length - 4)));
    const png = Buffer.concat([PNG_SIGNATURE, ihdrChunk(RGBA_2X2), impostor, chunk('IEND')]);
    expect(() => assertCompletePng(png, 'high-bit.png')).toThrow(/high-bit\.png; invalid chunk type byte 0xc9 at offset 33/);
  });
});

describe('assertCompletePng PLTE semantics (recomputed CRCs)', () => {
  const indexed = { width: 3, height: 1, bitDepth: 4, colorType: 3, scanlines: Buffer.from([0, 0x12, 0x34]) };
  const truecolor = { width: 2, height: 1, bitDepth: 8, colorType: 2, scanlines: Buffer.concat([Buffer.from([0]), Buffer.alloc(6, 0x33)]) };
  it.each([
    ['missing PLTE for indexed color', buildPng(indexed), /missing PLTE for indexed color type 3/],
    ['PLTE after the first IDAT', buildPng({ ...indexed, suffixChunks: [chunk('PLTE', PLTE_16_ENTRIES)] }), /PLTE must precede the first IDAT/],
    ['duplicate PLTE', buildPng({ ...indexed, preIdatChunks: [chunk('PLTE', PLTE_16_ENTRIES), chunk('PLTE', PLTE_16_ENTRIES)] }), /duplicate PLTE/],
    ['empty PLTE', buildPng({ ...indexed, preIdatChunks: [chunk('PLTE')] }), /empty PLTE/],
    ['PLTE length not divisible by 3', buildPng({ ...indexed, preIdatChunks: [chunk('PLTE', Buffer.alloc(4))] }), /PLTE length 4 is not divisible by 3/],
    ['PLTE larger than 768 bytes', buildPng({ ...indexed, preIdatChunks: [chunk('PLTE', Buffer.alloc(771))] }), /PLTE length 771 exceeds the 768-byte maximum/],
    ['PLTE entries beyond the bit depth range', buildPng({ width: 3, height: 1, bitDepth: 1, colorType: 3, scanlines: Buffer.from([0, 0x40]), preIdatChunks: [chunk('PLTE', Buffer.alloc(9))] }), /PLTE has 3 entries but bit depth 1 addresses at most 2/],
    ['PLTE forbidden for grayscale', buildPng({ width: 8, height: 1, bitDepth: 1, colorType: 0, scanlines: Buffer.from([0, 0xff]), preIdatChunks: [chunk('PLTE', PLTE_2_ENTRIES)] }), /PLTE is forbidden for grayscale color type 0/],
    ['PLTE forbidden for grayscale+alpha', buildPng({ width: 1, height: 1, bitDepth: 8, colorType: 4, scanlines: Buffer.from([0, 0x40, 0x80]), preIdatChunks: [chunk('PLTE', PLTE_2_ENTRIES)] }), /PLTE is forbidden for grayscale color type 4/],
    ['optional PLTE after the first IDAT for truecolor', buildPng({ ...truecolor, suffixChunks: [chunk('PLTE', PLTE_2_ENTRIES)] }), /PLTE must precede the first IDAT/],
  ])('rejects %s', (_name, bytes, pattern) => {
    expect(() => assertCompletePng(bytes, 'plte.png')).toThrow(pattern);
  });
});

describe('assertCompletePng IDAT consecutiveness', () => {
  it('rejects IDAT chunks split by an ancillary chunk (recomputed CRCs)', () => {
    const png = validPng({ splitIdat: true, betweenIdatChunks: [chunk('tEXt', Buffer.from('split'))] });
    expect(() => assertCompletePng(png, 'split-idat.png')).toThrow(/split-idat\.png; IDAT chunks must be consecutive/);
  });
});

describe('assertCompletePng image-data rejection (valid chunk CRCs)', () => {
  it('rejects invalid zlib data', () => {
    expect(() => assertCompletePng(validPng({ idat: Buffer.from('definitely not zlib') }), 'bad-zlib.png')).toThrow(/bad-zlib\.png; invalid or truncated zlib image data/);
  });

  it('rejects a truncated zlib stream', () => {
    const stream = deflateSync(rgba2x2Scanlines());
    expect(() => assertCompletePng(validPng({ idat: stream.subarray(0, stream.length - 3) }), 'cut-zlib.png')).toThrow(/invalid or truncated zlib image data/);
  });

  it('rejects truncated scanlines', () => {
    const short = rgba2x2Scanlines().subarray(0, 9); // row 0 only; 18 bytes expected
    expect(() => assertCompletePng(validPng({ scanlines: short }), 'short.png')).toThrow(/truncated scanline data: expected 18 bytes, got 9/);
  });

  it('rejects excess scanline data', () => {
    const extra = Buffer.concat([rgba2x2Scanlines(), Buffer.from([0]), Buffer.alloc(8, 0x33)]); // 27 bytes; 18 expected
    expect(() => assertCompletePng(validPng({ scanlines: extra }), 'excess.png')).toThrow(/excess\.png; excess image data/);
  });

  it('rejects invalid row filter bytes', () => {
    expect(() => assertCompletePng(validPng({ scanlines: rgba2x2Scanlines(0, 5) }), 'filter5.png')).toThrow(/invalid filter byte 5 on row 1/);
    expect(() => assertCompletePng(validPng({ scanlines: rgba2x2Scanlines(255, 0) }), 'filter255.png')).toThrow(/invalid filter byte 255 on row 0/);
  });
});

describe('assertCompletePng structural rejection', () => {
  const badCrc = validPng();
  badCrc[41] ^= 0xff; // first IDAT data byte; chunk CRC no longer matches
  it.each([
    ['invalid signature', Buffer.from('this is not a png'), /invalid signature/],
    ['truncated chunk header', validPng().subarray(0, 10), /truncated chunk header/],
    ['truncated chunk data', validPng().subarray(0, validPng().length - 15), /truncated chunk data/],
    ['CRC mismatch', badCrc, /CRC mismatch in IDAT/],
    ['trailing bytes after IEND', validPng({ trailing: Buffer.from('junk') }), /trailing bytes after IEND/],
    ['missing IEND', validPng({ includeIend: false }), /missing IEND/],
    ['missing IDAT', validPng({ includeIdat: false }), /missing IDAT image data/],
    ['IHDR not first', buildPng({ ...RGBA_2X2, scanlines: rgba2x2Scanlines(), prefixChunks: [chunk('tEXt', Buffer.from('x'))] }), /IHDR must be the first 13-byte chunk/],
    ['duplicate IHDR', validPng({ suffixChunks: [ihdrChunk(RGBA_2X2)] }), /duplicate or misplaced IHDR/],
    ['non-empty IEND', validPng({ iendData: Buffer.from([0]) }), /non-empty IEND/],
  ])('rejects %s', (_name, bytes, pattern) => {
    expect(() => assertCompletePng(bytes, 'structural.png')).toThrow(pattern);
  });
});

describe('assertCompletePng IHDR field rejection', () => {
  it.each([
    ['zero width', { width: 0 }, /zero image dimension/],
    ['zero height', { height: 0 }, /zero image dimension/],
    ['unreasonable dimensions', { width: 100_001 }, /unreasonable image dimensions 100001x2/],
    ['unreasonable inflated size', { width: 100_000, height: 100_000, bitDepth: 16, colorType: 6 }, /unreasonable inflated size/],
    ['unsupported color type', { colorType: 1 }, /unsupported color type 1/],
    ['invalid bit depth for color type', { colorType: 2, bitDepth: 4 }, /invalid bit depth 4 for color type 2/],
    ['unsupported compression method', { compression: 1 }, /unsupported compression method 1/],
    ['unsupported filter method', { filterMethod: 1 }, /unsupported filter method 1/],
    ['unsupported Adam7 interlace', { interlace: 1 }, /unsupported interlace method 1 \(Adam7\)/],
    ['invalid interlace method', { interlace: 2 }, /invalid interlace method 2/],
  ])('rejects %s', (_name, overrides, pattern) => {
    expect(() => assertCompletePng(validPng(overrides), 'ihdr.png')).toThrow(pattern);
  });
});

describe('assertCompletePng error contract', () => {
  it('fails closed with a clear error naming the file', () => {
    expect(() => assertCompletePng(Buffer.from('nope'), 'proof/01-start.png')).toThrow(
      'proof artifact is not a complete PNG: proof/01-start.png; invalid signature',
    );
  });
});
