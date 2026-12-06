import type { Point } from '../models/point';
import { getCurve } from './curve';
import { getLinePoints } from './line-points';
import type { PixelBlock } from './wide-line';
import { getWideOutline } from './wide-outline';

const start: Point = { x: 3, y: 4 };
const end: Point = { x: 40, y: 27 };
const bend: Point = { x: 14, y: -15 };

/**
 * Returns the pixels the blocks cover as "<x>,<y>".
 */
function getPixels(blocks: PixelBlock[]): Set<string> {
  const pixels = new Set<string>();
  for (const { x, y, width, height } of blocks) {
    for (let column = x; column < x + width; column++) {
      for (let row = y; row < y + height; row++) {
        pixels.add(`${column},${row}`);
      }
    }
  }
  return pixels;
}

describe('getCurve', () => {
  test('is the line of the Line tool without its last pixel if it has no bend', () => {
    const line = new Set(
      getLinePoints(start, end).map(({ x, y }) => `${x},${y}`),
    );
    line.delete(`${end.x},${end.y}`);

    expect(getPixels(getCurve(start, end, [], 1))).toEqual(line);
  });

  test('draws nothing for a line of one pixel without a bend', () => {
    expect(getCurve(start, start, [], 1)).toEqual([]);
  });

  test('leaves the line when it is bent', () => {
    const line = getPixels(getCurve(start, end, [], 1));
    const curve = getPixels(getCurve(start, end, [bend], 1));

    expect(curve).not.toEqual(line);
    expect(curve.has(`${start.x},${start.y}`)).toBe(true);
    expect(curve.has(`${end.x},${end.y}`)).toBe(false);
  });

  test('sets both control points on a single bend', () => {
    expect(getCurve(start, end, [bend], 1)).toEqual(
      getCurve(start, end, [bend, bend], 1),
    );
  });

  test('moves the second control point to the second bend', () => {
    const other = { x: 30, y: 50 };

    expect(getPixels(getCurve(start, end, [bend, other], 1))).not.toEqual(
      getPixels(getCurve(start, end, [bend], 1)),
    );
  });

  test('starts and ends in the same place for a line of one pixel', () => {
    const loop = getPixels(getCurve(start, start, [bend, end], 1));

    expect(loop.size).toBeGreaterThan(20);
    expect(loop.has(`${start.x},${start.y}`)).toBe(true);
  });

  test.each([2, 3, 5, 8])(
    'draws a line that is %i pixels wide with the pen for outlines',
    (lineWidth) => {
      expect(getPixels(getCurve(start, end, [], lineWidth))).toEqual(
        getPixels(getWideOutline([start, end], lineWidth)),
      );
    },
  );

  test('covers both ends if it is wider than one pixel', () => {
    const curve = getPixels(getCurve(start, end, [bend], 3));

    expect(curve.has(`${start.x},${start.y}`)).toBe(true);
    expect(curve.has(`${end.x},${end.y}`)).toBe(true);
  });
});
