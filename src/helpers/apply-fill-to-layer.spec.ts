import { applyFillToLayer } from './apply-fill-to-layer';

function imageData(pixels: number[]): ImageData {
  return {
    data: new Uint8ClampedArray(pixels),
    height: 1,
    width: pixels.length / 4,
    colorSpace: 'srgb',
  };
}

describe('applyFillToLayer', () => {
  test('applies only the flood-filled region to the active layer', () => {
    const original = imageData([
      255, 255, 255, 255,
      0, 0, 0, 255,
    ]);
    const filled = imageData([
      255, 0, 0, 255,
      0, 0, 0, 255,
    ]);
    const activeLayer = imageData([
      0, 0, 0, 0,
      0, 0, 0, 0,
    ]);

    expect(
      Array.from(applyFillToLayer(original, filled, activeLayer).data),
    ).toEqual([
      255, 0, 0, 255,
      0, 0, 0, 0,
    ]);
  });
});
