import { PNG_SIZE_HEADER_LENGTH, readPngSize } from './png-size';

function createPngHeader(width: number, height: number): Uint8Array {
  const header = new Uint8Array(PNG_SIZE_HEADER_LENGTH);
  header.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  header.set([0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52], 8);

  const view = new DataView(header.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return header;
}

describe('readPngSize', () => {
  test.each([
    [1, 1],
    [640, 480],
    [100000, 100000],
    [0xffffffff, 2],
  ])('reads the declared size %i x %i', (width, height) => {
    expect(readPngSize(createPngHeader(width, height))).toEqual({
      width,
      height,
    });
  });

  test('reads a header that is a view into a larger buffer', () => {
    const file = new Uint8Array(64);
    file.set(createPngHeader(320, 200), 8);

    expect(readPngSize(file.subarray(8, 8 + PNG_SIZE_HEADER_LENGTH))).toEqual({
      width: 320,
      height: 200,
    });
  });

  test('ignores a file that is shorter than the header', () => {
    const header = createPngHeader(640, 480);

    expect(readPngSize(header.subarray(0, 23))).toBeUndefined();
    expect(readPngSize(new Uint8Array(0))).toBeUndefined();
  });

  test('ignores a file with another signature', () => {
    const header = createPngHeader(640, 480);
    // JPEG files start with FF D8.
    header.set([0xff, 0xd8]);

    expect(readPngSize(header)).toBeUndefined();
  });

  test('ignores a file that does not start with the header chunk', () => {
    const header = createPngHeader(640, 480);
    // IDAT instead of IHDR
    header.set([0x49, 0x44, 0x41, 0x54], 12);

    expect(readPngSize(header)).toBeUndefined();
  });

  test('ignores an empty size', () => {
    expect(readPngSize(createPngHeader(0, 480))).toBeUndefined();
    expect(readPngSize(createPngHeader(640, 0))).toBeUndefined();
  });
});
