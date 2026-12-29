import {
  BITMAP_HEADER_LENGTH,
  encodeBitmap,
  isBitmapFileName,
  isBlackAndWhiteBitmap,
} from './bitmap-file';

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

describe('isBitmapFileName', () => {
  test.each([
    'image.bmp',
    'IMAGE.BMP',
    'Image.Bmp',
    'scan.dib',
    'SCAN.DIB',
    'a.png.bmp',
    'my.holiday.bmp',
  ])('writes %s as a bitmap', (fileName) => {
    expect(isBitmapFileName(fileName)).toBe(true);
  });

  test.each([
    'image.png',
    'untitled',
    'bmp',
    'a.bmp.png',
    'photo.jpg',
    'anim.gif',
    'image.bmp ',
    'image.bmpx',
  ])('writes %s as no bitmap', (fileName) => {
    expect(isBitmapFileName(fileName)).toBe(false);
  });
});

/**
 * Returns the pixels of the given size whose bytes are 1, 2, 3, ... in the
 * order red, green, blue, with an alpha of 255.
 */
function countingPixels(width: number, height: number) {
  const data: number[] = [];
  for (let i = 0; i < width * height; i++) {
    data.push(i * 3 + 1, i * 3 + 2, i * 3 + 3, 255);
  }
  return { width, height, data };
}

/**
 * The 54 bytes of the headers of a 24-bit file, written out by hand, of a
 * picture whose pixels take the given number of bytes in the file.
 */
function headers(width: number, height: number, imageSize: number): number[] {
  const u32 = (value: number) => [
    value & 0xff,
    (value >> 8) & 0xff,
    (value >> 16) & 0xff,
    (value >> 24) & 0xff,
  ];
  return [
    [0x42, 0x4d],
    u32(54 + imageSize),
    [0, 0, 0, 0],
    [0x36, 0, 0, 0],
    [0x28, 0, 0, 0],
    u32(width),
    u32(height),
    [1, 0],
    [0x18, 0],
    [0, 0, 0, 0],
    u32(imageSize),
    [0xce, 0x0e, 0, 0],
    [0xd8, 0x0e, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ].flat();
}

/**
 * Reads a bitmap file of 24 bits without compression by its own fields, as
 * a decoder does: the pixels in the order red, green, blue, alpha.
 */
function decodeBitmap(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const offset = view.getUint32(10, true);
  const width = view.getInt32(18, true);
  const height = view.getInt32(22, true);
  expect(view.getUint16(28, true)).toBe(24);
  expect(view.getUint32(30, true)).toBe(0);
  const rowLength = Math.floor((width * 24 + 31) / 32) * 4;
  const data: number[] = [];
  for (let y = 0; y < height; y++) {
    const row = offset + (height - 1 - y) * rowLength;
    for (let x = 0; x < width; x++) {
      const pixel = row + x * 3;
      data.push(bytes[pixel + 2], bytes[pixel + 1], bytes[pixel], 255);
    }
  }
  return { width, height, data };
}

describe('encodeBitmap', () => {
  test('writes a picture of one red pixel', () => {
    const file = encodeBitmap({ width: 1, height: 1, data: [255, 0, 0, 255] });

    expect(Array.from(file)).toEqual(
      [
        [0x42, 0x4d, 0x3a, 0, 0, 0, 0, 0, 0, 0, 0x36, 0, 0, 0],
        [0x28, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0x18, 0],
        [0, 0, 0, 0, 4, 0, 0, 0, 0xce, 0x0e, 0, 0, 0xd8, 0x0e, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0xff, 0],
      ].flat(),
    );
  });

  test('writes the bottom row first, each row padded to 4 bytes', () => {
    const file = encodeBitmap(countingPixels(3, 2));

    expect(Array.from(file)).toEqual(
      [
        headers(3, 2, 24),
        [12, 11, 10, 15, 14, 13, 18, 17, 16, 0, 0, 0],
        [3, 2, 1, 6, 5, 4, 9, 8, 7, 0, 0, 0],
      ].flat(),
    );
  });

  test('pads no row whose pixels fill 4 bytes', () => {
    const file = encodeBitmap(countingPixels(4, 1));

    expect(Array.from(file)).toEqual(
      [headers(4, 1, 12), [3, 2, 1, 6, 5, 4, 9, 8, 7, 12, 11, 10]].flat(),
    );
  });

  test.each([
    [1, 2, 8],
    [2, 1, 8],
    [5, 3, 48],
  ])(
    'gives a picture of %i x %i an image size of %i bytes',
    (width, height, imageSize) => {
      const file = encodeBitmap(countingPixels(width, height));
      const view = new DataView(file.buffer);

      expect(view.getUint32(34, true)).toBe(imageSize);
      expect(view.getUint32(2, true)).toBe(54 + imageSize);
      expect(file).toHaveLength(54 + imageSize);
    },
  );

  test('gives the pixels back to a decoder', () => {
    const pixels = countingPixels(7, 5);
    // Colors that differ by 1 are kept apart.
    pixels.data.splice(0, 8, 0x81, 0x80, 0x80, 255, 0x80, 0x80, 0x7f, 255);

    expect(decodeBitmap(encodeBitmap(pixels))).toEqual(pixels);
  });
});
