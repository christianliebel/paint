import { isSupportedCanvasSize, MAX_CANVAS_SIDE } from './canvas-size';
import {
  clampPictureSize,
  getHeldHandlePosition,
  getMiddleHandleOffset,
  getResizedPictureSize,
  hasLeftPressedPixel,
  PictureHandle,
  toPictureHandle,
} from './picture-handle';
import type { Point } from '../models/point';
import type { Size } from '../models/size';

const SIZE = { width: 30, height: 20 };

describe('getMiddleHandleOffset', () => {
  // Measured in Windows 95: next to pictures of 300 by 200 and of 251 by
  // 151 pixels, and of 100 by 60 pixels at 400 %.
  test.each([
    [300, 149],
    [200, 99],
    [251, 125],
    [151, 75],
    [400, 199],
    [240, 119],
    [1, 0],
  ])('puts the handle of a side of %i pixels at %i', (length, offset) => {
    expect(getMiddleHandleOffset(length)).toBe(offset);
  });
});

describe('getResizedPictureSize like Windows 95 Paint', () => {
  const size = { width: 300, height: 200 };

  // The pointer's position when the handle was released, and the size of
  // the picture afterwards.
  test.each<[PictureHandle, number, number, number, number]>([
    ['corner', 341, 231, 341, 231],
    ['corner', 302, 201, 302, 201],
    ['corner', 301, 202, 301, 202],
    ['corner', 300, 200, 300, 200],
    ['corner', 299, 199, 299, 199],
    ['corner', 251, 161, 251, 161],
    ['corner', 306, 196, 306, 196],
    ['right', 331, 120, 331, 200],
    ['right', 201, 70, 201, 200],
    ['right', -19, 100, 1, 200],
    ['bottom', 160, 226, 300, 226],
    ['bottom', 110, 141, 300, 141],
    ['bottom', 150, -29, 300, 1],
  ])(
    '%s handle released at (%i, %i): %i by %i',
    (handle, x, y, width, height) => {
      expect(getResizedPictureSize(handle, size, { x, y }, 1)).toEqual({
        width,
        height,
      });
    },
  );

  // A picture of 100 by 60 pixels at 400 %: positions on the screen.
  test.each([
    [441, 273, 110, 68],
    [402, 242, 100, 60],
    [403, 243, 100, 60],
  ])(
    'corner handle released at (%i, %i) at 400 %%: %i by %i',
    (x, y, width, height) => {
      const picture = { width: 100, height: 60 };

      expect(getResizedPictureSize('corner', picture, { x, y }, 4)).toEqual({
        width,
        height,
      });
    },
  );
});

describe('getHeldHandlePosition', () => {
  // Measured in Windows 95 Paint with a picture of 300 by 800 pixels: a
  // scroll while the handle is held does not count. The pointer moves by 80
  // pixels in all, with a scroll between the two halves of the way. The
  // results fit a press in the middle of the handle, at the second column
  // (row) after the picture.
  test.each<[PictureHandle, Point, Point, Size]>([
    [
      'bottom',
      { x: 150, y: 801 },
      { x: 0, y: -80 },
      { width: 300, height: 721 },
    ],
    ['right', { x: 301, y: 400 }, { x: 80, y: 0 }, { width: 381, height: 800 }],
    [
      'corner',
      { x: 301, y: 801 },
      { x: 60, y: -80 },
      { width: 361, height: 721 },
    ],
  ])(
    'counts the way of the pointer on the screen for the %s handle',
    (handle, pressedInPicture, way, size) => {
      const press = { x: 216, y: 492 };
      const pointer = { x: press.x + way.x, y: press.y + way.y };

      const position = getHeldHandlePosition(pressedInPicture, press, pointer);

      expect(
        getResizedPictureSize(handle, { width: 300, height: 800 }, position, 1),
      ).toEqual(size);
    },
  );
});

describe('getResizedPictureSize', () => {
  // The pointer's pixel is the first column (row) after the picture, at
  // every size of the picture on the screen. Fractions of a pixel of the
  // screen count for the pixel they are in. Dragged to or beyond the other
  // side, one column (row) is left.
  test.each<[number, number, number]>([
    [1, 40, 40],
    [1, 10, 10],
    [1, 30, 30],
    [1, 40.9, 40],
    [8, 240, 30],
    [8, 247, 30],
    [8, 248, 31],
    [1, 0, 1],
    [1, -25, 1],
  ])('right handle at %d00 %%, x = %d: width %d', (zoom, x, width) => {
    expect(getResizedPictureSize('right', SIZE, { x, y: 50 }, zoom)).toEqual({
      width,
      height: SIZE.height,
    });
  });

  test.each<[number, number, number]>([
    [1, 35, 35],
    [1, 3, 3],
    [8, 167, 20],
    [1, -1, 1],
  ])('bottom handle at %d00 %%, y = %d: height %d', (zoom, y, height) => {
    expect(getResizedPictureSize('bottom', SIZE, { x: 50, y }, zoom)).toEqual({
      width: SIZE.width,
      height,
    });
  });

  test.each<[string, number, Point, Size]>([
    ['larger', 1, { x: 45, y: 7 }, { width: 45, height: 7 }],
    ['at 400 %', 4, { x: 81, y: 43 }, { width: 20, height: 10 }],
    ['beyond both sides', 2, { x: -9, y: -9 }, { width: 1, height: 1 }],
    ['in the first pixel at 800 %', 8, { x: 7, y: 7 }, { width: 1, height: 1 }],
  ])('corner handle, %s', (_case, zoom, position, size) => {
    expect(getResizedPictureSize('corner', SIZE, position, zoom)).toEqual(size);
  });

  test('keeps a picture of one pixel at one pixel', () => {
    expect(
      getResizedPictureSize(
        'corner',
        { width: 1, height: 1 },
        { x: 1, y: 1 },
        1,
      ),
    ).toEqual({ width: 1, height: 1 });
  });
});

describe('clampPictureSize', () => {
  test.each<[string, PictureHandle, number, number, number, number]>([
    ['the largest area', 'corner', 8192, 8192, 8192, 8192],
    ['the longest side', 'right', MAX_CANVAS_SIDE, 1, MAX_CANVAS_SIDE, 1],
    ['a longer side', 'right', 20000, 1, MAX_CANVAS_SIDE, 1],
    ['a higher side', 'bottom', 1, 99999, 1, MAX_CANVAS_SIDE],
    ['too many columns', 'right', 9000, 8192, 8192, 8192],
    ['too many rows', 'bottom', 4096, 20000, 4096, MAX_CANVAS_SIDE],
    ['too many rows for the width', 'bottom', 8192, 9000, 8192, 8192],
    ['too many of both', 'corner', 10000, 10000, 8192, 8192],
    ['nothing', 'corner', 0, -5, 1, 1],
  ])('%s', (_case, handle, width, height, expectedWidth, expectedHeight) => {
    expect(clampPictureSize(handle, { width, height })).toEqual({
      width: expectedWidth,
      height: expectedHeight,
    });
  });

  test.each<[number, number]>([
    [MAX_CANVAS_SIDE, MAX_CANVAS_SIDE],
    [4097, MAX_CANVAS_SIDE],
    [MAX_CANVAS_SIDE, 4097],
    [12345, 6789],
    [99999, 99999],
  ])('gives a supported size at the corner for %d x %d', (width, height) => {
    const size = clampPictureSize('corner', { width, height });

    expect(isSupportedCanvasSize(size.width, size.height)).toBe(true);
    expect(size.width).toBeLessThanOrEqual(width);
    expect(size.height).toBeLessThanOrEqual(height);
  });
});

describe('hasLeftPressedPixel', () => {
  test.each<[string, number, number, boolean]>([
    ['the same pixel', 10.2, 5.9, false],
    ['the next column', 11, 5.5, true],
    ['the row before', 10.5, 4.99, true],
  ])('%s', (_case, x, y, expected) => {
    expect(hasLeftPressedPixel({ x: 10.5, y: 5.5 }, { x, y })).toBe(expected);
  });
});

describe('toPictureHandle', () => {
  test.each<[string | undefined, PictureHandle | undefined]>([
    ['right', 'right'],
    ['bottom', 'bottom'],
    ['corner', 'corner'],
    ['left', undefined],
    [undefined, undefined],
  ])('reads %s', (name, expected) => {
    expect(toPictureHandle(name)).toBe(expected);
  });
});
