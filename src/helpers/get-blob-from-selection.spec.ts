import type { Selection } from '../models/selection';
import { getCopiedMask, getCopiedPixels } from './get-blob-from-selection';

const BOX = { x: 4, y: 4, width: 3, height: 3 };
const MASK = Uint8Array.from([0, 1, 0, 1, 1, 1, 0, 1, 0]);
const COPY_MASK = Uint8Array.from([0, 0, 0, 0, 1, 1, 0, 1, 1]);
const PIXELS = { width: 3, height: 3 } as ImageData;

describe('getCopiedMask()', () => {
  // Measured in Windows 95 Paint: the box of a right click of the
  // Free-Form Select tool takes the pixels of its own list, an emptied box
  // its own pixels.
  test.each<[string, Partial<Selection>, Uint8Array | undefined]>([
    ['a box in the picture', {}, undefined],
    ['an area in the picture', { mask: MASK }, MASK],
    [
      'the box of a right click',
      { mask: new Uint8Array(9), copyMask: COPY_MASK },
      COPY_MASK,
    ],
    ['a floating area', { mask: MASK, pixels: PIXELS }, undefined],
    [
      'an emptied area',
      { mask: MASK, pixels: PIXELS, emptied: 'paste' },
      undefined,
    ],
  ])('copies %s', (_name, state, mask) => {
    const selection: Selection = { ...BOX, ...state };

    expect(getCopiedMask(selection)).toBe(mask);
  });
});

describe('getCopiedPixels()', () => {
  const PICTURE = { width: 3, height: 3 } as ImageData;
  const context = {
    getImageData: jest.fn(() => PICTURE),
  } as unknown as CanvasRenderingContext2D;

  // Measured in Windows 95 Paint: an emptied box, a paste and another box,
  // is copied with the pixels it carries along, not with the picture under
  // its frame.
  test.each<[string, Partial<Selection>, ImageData]>([
    ['a box in the picture', {}, PICTURE],
    ['a floating box', { pixels: PIXELS }, PIXELS],
    ['an emptied paste', { pixels: PIXELS, emptied: 'paste' }, PIXELS],
    ['an emptied box', { pixels: PIXELS, emptied: 'box' }, PIXELS],
  ])('copies %s', (_name, state, pixels) => {
    const selection: Selection = { ...BOX, ...state };

    expect(getCopiedPixels(context, selection)).toBe(pixels);
  });
});
