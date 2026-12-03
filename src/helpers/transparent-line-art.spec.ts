import { makeLineArtTransparent } from './transparent-line-art';

describe('makeLineArtTransparent', () => {
  test('removes white paper and preserves line strength as alpha', () => {
    const data = new Uint8ClampedArray([
      255, 255, 255, 255,
      0, 0, 0, 255,
      128, 128, 128, 255,
    ]);

    makeLineArtTransparent(data);

    expect(Array.from(data)).toEqual([
      0, 0, 0, 0,
      0, 0, 0, 255,
      0, 0, 0, 127,
    ]);
  });
});
