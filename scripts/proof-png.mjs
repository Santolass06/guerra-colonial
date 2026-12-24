import { inflateSync } from 'node:zlib';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_DIMENSION = 100_000;
const MAX_INFLATED_BYTES = 256 * 1024 * 1024;
const MAX_PLTE_BYTES = 768;
// PNG color type -> channels per pixel and the bit depths the spec allows for it.
const COLOR_TYPES = new Map([
  [0, { channels: 1, bitDepths: [1, 2, 4, 8, 16] }], // grayscale
  [2, { channels: 3, bitDepths: [8, 16] }], // truecolor
  [3, { channels: 1, bitDepths: [1, 2, 4, 8] }], // indexed
  [4, { channels: 2, bitDepths: [8, 16] }], // grayscale + alpha
  [6, { channels: 4, bitDepths: [8, 16] }], // truecolor + alpha
]);

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  return crc >>> 0;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function isAsciiAlphabetic(byte) {
  return (byte >= 0x41 && byte <= 0x5a) || (byte >= 0x61 && byte <= 0x7a);
}

function parseIhdr(bytes, dataStart, fail) {
  const width = bytes.readUInt32BE(dataStart);
  const height = bytes.readUInt32BE(dataStart + 4);
  const bitDepth = bytes[dataStart + 8];
  const colorType = bytes[dataStart + 9];
  const compression = bytes[dataStart + 10];
  const filterMethod = bytes[dataStart + 11];
  const interlace = bytes[dataStart + 12];
  if (width === 0 || height === 0) fail('zero image dimension');
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) fail(`unreasonable image dimensions ${width}x${height}`);
  const color = COLOR_TYPES.get(colorType);
  if (!color) fail(`unsupported color type ${colorType}`);
  if (!color.bitDepths.includes(bitDepth)) fail(`invalid bit depth ${bitDepth} for color type ${colorType}`);
  if (compression !== 0) fail(`unsupported compression method ${compression}`);
  if (filterMethod !== 0) fail(`unsupported filter method ${filterMethod}`);
  if (interlace === 1) fail('unsupported interlace method 1 (Adam7)');
  if (interlace !== 0) fail(`invalid interlace method ${interlace}`);
  // Non-interlaced scanlines: one filter byte plus ceil(width * channels * bitDepth / 8) pixel bytes per row.
  const rowStride = Math.ceil((width * color.channels * bitDepth) / 8) + 1;
  const expected = height * rowStride;
  if (expected > MAX_INFLATED_BYTES) fail(`unreasonable inflated size ${expected} bytes for ${width}x${height}`);
  return { height, rowStride, expected, colorType, bitDepth };
}

export function assertCompletePng(bytes, file) {
  const fail = (reason) => {
    throw new Error(`proof artifact is not a complete PNG: ${file}; ${reason}`);
  };
  if (bytes.length < PNG_SIGNATURE.length || !bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) fail('invalid signature');
  let offset = PNG_SIGNATURE.length;
  let chunkIndex = 0;
  let header = null;
  let seenEnd = false;
  let seenIdat = false;
  let idatClosed = false;
  let plteSeen = false;
  const idatParts = [];
  while (offset < bytes.length) {
    if (seenEnd) fail('trailing bytes after IEND');
    if (offset + 12 > bytes.length) fail('truncated chunk header');
    const length = bytes.readUInt32BE(offset);
    const typeStart = offset + 4;
    const dataStart = offset + 8;
    const crcOffset = dataStart + length;
    const next = crcOffset + 4;
    if (next > bytes.length) fail('truncated chunk data');
    // Validate the raw type bytes before decoding: Buffer 'ascii' decoding clears the high bit,
    // so checking the decoded string would let bytes like 0xc9 impersonate 'I'.
    for (let index = typeStart; index < dataStart; index++) {
      if (!isAsciiAlphabetic(bytes[index])) fail(`invalid chunk type byte 0x${bytes[index].toString(16).padStart(2, '0')} at offset ${offset}`);
    }
    const type = bytes.toString('ascii', typeStart, dataStart);
    if (bytes.readUInt32BE(crcOffset) !== crc32(bytes.subarray(typeStart, crcOffset))) fail(`CRC mismatch in ${type}`);
    if (chunkIndex === 0 && (type !== 'IHDR' || length !== 13)) fail('IHDR must be the first 13-byte chunk');
    if (type === 'IHDR') {
      if (header !== null || length !== 13) fail('duplicate or misplaced IHDR');
      header = parseIhdr(bytes, dataStart, fail);
    } else if (type === 'PLTE') {
      if (seenIdat) fail('PLTE must precede the first IDAT');
      if (plteSeen) fail('duplicate PLTE');
      plteSeen = true;
      if (header.colorType === 0 || header.colorType === 4) fail(`PLTE is forbidden for grayscale color type ${header.colorType}`);
      if (length === 0) fail('empty PLTE');
      if (length % 3 !== 0) fail(`PLTE length ${length} is not divisible by 3`);
      if (length > MAX_PLTE_BYTES) fail(`PLTE length ${length} exceeds the ${MAX_PLTE_BYTES}-byte maximum`);
      if (header.colorType === 3) {
        // Spec: palette entries must not exceed the range the image bit depth can represent.
        const entries = length / 3;
        const maxEntries = 2 ** header.bitDepth;
        if (entries > maxEntries) fail(`PLTE has ${entries} entries but bit depth ${header.bitDepth} addresses at most ${maxEntries}`);
      }
    } else if (type === 'IDAT') {
      if (idatClosed) fail('IDAT chunks must be consecutive');
      seenIdat = true;
      idatParts.push(bytes.subarray(dataStart, crcOffset));
    } else {
      if (seenIdat) idatClosed = true;
      if (type === 'IEND') {
        if (length !== 0) fail('non-empty IEND');
        if (next !== bytes.length) fail('trailing bytes after IEND');
        seenEnd = true;
      }
    }
    offset = next;
    chunkIndex += 1;
  }
  if (header === null) fail('missing IHDR');
  if (idatParts.length === 0) fail('missing IDAT image data');
  if (!seenEnd) fail('missing IEND');
  if (header.colorType === 3 && !plteSeen) fail('missing PLTE for indexed color type 3');
  let inflated;
  try {
    // Strict cap: the inflated stream may never exceed the exact scanline bytes IHDR implies.
    inflated = inflateSync(Buffer.concat(idatParts), { maxOutputLength: header.expected });
  } catch (error) {
    if (error?.code === 'ERR_BUFFER_TOO_LARGE') fail(`excess image data: inflated scanlines exceed the expected ${header.expected} bytes`);
    fail(`invalid or truncated zlib image data: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (inflated.length !== header.expected) {
    fail(
      inflated.length < header.expected
        ? `truncated scanline data: expected ${header.expected} bytes, got ${inflated.length}`
        : `excess image data: expected ${header.expected} bytes, got ${inflated.length}`,
    );
  }
  for (let row = 0; row < header.height; row += 1) {
    const filter = inflated[row * header.rowStride];
    if (filter > 4) fail(`invalid filter byte ${filter} on row ${row}`);
  }
}
