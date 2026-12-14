import { BITMAP_HEADER_LENGTH, isBlackAndWhiteBitmap } from './bitmap-file';

/**
 * Returns the start of a bitmap file with the given size of its picture
 * header and the given number of bits for every pixel.
 */
function header(infoSize: number, bitCount: number): Uint8Array {
  const bytes = new Uint8Array(BITMAP_HEADER_LENGTH);
  const view = new DataView(bytes.buffer);
  bytes.set([0x42, 0x4d]);
  view.setUint32(14, infoSize, true);
  view.setUint16(infoSize === 12 ? 24 : 28, bitCount, true);
  return bytes;
}

describe('isBlackAndWhiteBitmap', () => {
  // Measured in Windows 95 Paint: files of one bit (setup.bmp, circles.bmp)
  // opened in black and white, of 4 and 8 bits in colors.
  test.each([
    [40, 1, true],
    [40, 4, false],
    [40, 8, false],
    [40, 24, false],
    [12, 1, true],
    [12, 8, false],
    [40, 0, false],
  ])('reads a header of %i bytes with %i bits: %p', (size, bits, result) => {
    expect(isBlackAndWhiteBitmap(header(size, bits))).toBe(result);
  });

  test('reads a header that lies inside a larger buffer', () => {
    const buffer = new Uint8Array(BITMAP_HEADER_LENGTH + 5);
    buffer.set(header(40, 1), 5);
    expect(isBlackAndWhiteBitmap(buffer.subarray(5))).toBe(true);
  });

  test('takes other files and short ones for no bitmap of one bit', () => {
    const png = header(40, 1);
    png[0] = 0x89;
    expect(isBlackAndWhiteBitmap(png)).toBe(false);
    expect(isBlackAndWhiteBitmap(header(40, 1).slice(0, 20))).toBe(false);
  });
});
