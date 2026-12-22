import type { DrawingContext } from '../models/drawing-context';
import type { Box } from '../models/selection';
import {
  forgetLeftOutline,
  getOutlineStrokes,
  getShownOutlines,
} from './selection-outline';

describe('getOutlineStrokes()', () => {
  // Measured in Windows 95 Paint: the box (100, 100) to (145, 130) while
  // the right handle is held. The top row reaches x = 145, the bottom row
  // stops at x = 143: the lower right corner is covered twice.
  test('covers the upper left and the lower right corner twice', () => {
    expect(
      getOutlineStrokes({ x: 100, y: 100, width: 46, height: 31 }, 1),
    ).toEqual([
      { x: 100, y: 100, width: 46, height: 1 },
      { x: 100, y: 130, width: 46, height: 1 },
      { x: 100, y: 100, width: 1, height: 30 },
      { x: 145, y: 101, width: 1, height: 30 },
    ]);
  });

  test('lies on the outermost pixels of the screen at 400 %', () => {
    expect(getOutlineStrokes({ x: 4, y: 3, width: 16, height: 13 }, 4)).toEqual(
      [
        { x: 16, y: 12, width: 64, height: 1 },
        { x: 16, y: 63, width: 64, height: 1 },
        { x: 16, y: 12, width: 1, height: 51 },
        { x: 79, y: 13, width: 1, height: 51 },
      ],
    );
  });

  /**
   * Returns the pixels that the given strokes cover an odd number of times:
   * those that can show.
   */
  function getCoveredOnce(strokes: Box[]): string[] {
    const counts = new Map<string, number>();
    strokes.forEach(({ x, y, width, height }) => {
      for (let row = y; row < y + height; row++) {
        for (let column = x; column < x + width; column++) {
          const key = `${column},${row}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }
    });
    return [...counts].filter(([, count]) => count % 2).map(([key]) => key);
  }

  test.each([
    // Measured in Windows 95 Paint: a box of one column shows no outline.
    ['one column', 1, 31],
    // Not measured: a box of one row, which shows none either here.
    ['one row', 31, 1],
  ])('shows nothing of a box of %s', (_name, width, height) => {
    const strokes = getOutlineStrokes({ x: 100, y: 100, width, height }, 1);

    expect(strokes.length).toBeGreaterThan(0);
    expect(getCoveredOnce(strokes)).toEqual([]);
  });
});

describe('getShownOutlines()', () => {
  const outline = { x: 100, y: 100, width: 47, height: 31 };
  const lostOutline = { x: 100, y: 100, width: 46, height: 31 };

  test('shows nothing while no handle is dragged', () => {
    expect(getShownOutlines(null)).toEqual([]);
    expect(
      getShownOutlines({ x: 0, y: 0, width: 1, height: 1, lostOutline }),
    ).toEqual([]);
  });

  test('shows the outline of the key with the one of the box', () => {
    expect(getShownOutlines({ ...outline, outline, lostOutline })).toEqual([
      lostOutline,
      outline,
    ]);
  });

  test('shows the outline that Esc has left once the drag is over', () => {
    expect(
      getShownOutlines({
        ...outline,
        outline: undefined,
        leftOutline: outline,
      }),
    ).toEqual([outline]);
  });
});

describe('forgetLeftOutline()', () => {
  test('takes the outline that Esc has left away once', () => {
    const selection = {
      x: 0,
      y: 0,
      width: 1,
      height: 1,
      leftOutline: { x: 0, y: 0, width: 5, height: 5 },
    };
    const drawingContext = { selection } as unknown as DrawingContext;

    expect(forgetLeftOutline(drawingContext)).toBe(true);
    expect(selection.leftOutline).toBeUndefined();
    expect(forgetLeftOutline(drawingContext)).toBe(false);
  });
});
