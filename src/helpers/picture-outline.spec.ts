import type { Box } from '../models/selection';
import { getPictureOutlineStrokes } from './picture-outline';
import { getCoveredOnce } from '../testing/strokes';

/**
 * Returns the pixels of the screen, as "column,row", that the given strokes
 * invert: those covered an odd number of times whose column and row add up
 * to an odd number.
 */
function getInverted(strokes: Box[]): Set<string> {
  return new Set(
    getCoveredOnce(strokes).filter((key) => {
      const [column, row] = key.split(',').map((value) => Number(value));
      return (column + row) % 2 === 1;
    }),
  );
}

/**
 * Returns the pixels of the outermost columns and rows of the given size.
 */
function getRing(width: number, height: number): string[] {
  const ring = new Set<string>();
  for (let column = 0; column < width; column++) {
    ring.add(`${column},0`).add(`${column},${height - 1}`);
  }
  for (let row = 0; row < height; row++) {
    ring.add(`0,${row}`).add(`${width - 1},${row}`);
  }
  return [...ring];
}

describe('getPictureOutlineStrokes()', () => {
  // Measured in Windows 95 Paint at normal size: the size the picture gets
  // with the handle at the right and the one at the bottom (each from
  // 300 x 200 and from 301 x 201) and the one at the corner (from
  // 300 x 200), and
  // whether the upper right, the lower left and the lower right corner of
  // its outline are inverted. The lower right corner never is; under the
  // corner handle it lies under the pointer and was not seen.
  test.each([
    ['right', 201, 200, false, true, false],
    ['right', 202, 200, true, true, false],
    ['right', 201, 201, false, false, false],
    ['right', 202, 201, true, false, false],
    ['bottom', 300, 121, true, false, false],
    ['bottom', 300, 122, true, true, false],
    ['bottom', 301, 121, false, false, false],
    ['bottom', 301, 122, false, true, false],
    ['corner', 201, 121, false, false, false],
    ['corner', 202, 122, true, true, false],
    ['corner', 201, 122, false, true, false],
    ['corner', 202, 121, true, false, false],
  ])(
    'outlines %s %i x %i as measured',
    (_handle, width, height, upperRight, lowerLeft, lowerRight) => {
      const inverted = getInverted(
        getPictureOutlineStrokes({ width, height }, 1),
      );

      expect(inverted.has('0,0')).toBe(false);
      expect(inverted.has(`${width - 1},0`)).toBe(upperRight);
      expect(inverted.has(`0,${height - 1}`)).toBe(lowerLeft);
      expect(inverted.has(`${width - 1},${height - 1}`)).toBe(lowerRight);
      // Every other pixel of the outline is inverted where its column and
      // row add up to an odd number, and nothing else is.
      const expected = getRing(width, height).filter((key) => {
        const [column, row] = key.split(',').map((value) => Number(value));
        const isLowerRight = column === width - 1 && row === height - 1;
        return (column + row) % 2 === 1 && !isLowerRight;
      });
      expect(inverted).toEqual(new Set(expected));
    },
  );

  // Measured in Windows 95 Paint: the neighbours of the lower right corner
  // are inverted when the corner itself, with an odd sum, is not.
  test('inverts the neighbours of the lower right corner', () => {
    const inverted = getInverted(
      getPictureOutlineStrokes({ width: 201, height: 200 }, 1),
    );

    expect(inverted.has('200,199')).toBe(false);
    expect(inverted.has('198,199')).toBe(true);
    expect(inverted.has('200,197')).toBe(true);
  });

  // Measured in Windows 95 Paint: the outline does not show for a size of
  // one column or one row.
  test.each([
    [1, 30],
    [30, 1],
    [1, 1],
  ])('shows nothing of %i x %i', (width, height) => {
    expect(getPictureOutlineStrokes({ width, height }, 1)).toEqual([]);
  });

  test('draws two rows for a size of two rows', () => {
    expect(getPictureOutlineStrokes({ width: 5, height: 2 }, 1)).toEqual([
      { x: 0, y: 0, width: 5, height: 1 },
      { x: 0, y: 1, width: 4, height: 1 },
    ]);
  });

  // Not measured: sizes larger than normal. The outline lies on the
  // outermost pixels of the screen of the new size.
  test('lies on the outermost pixels of the screen at 400 %', () => {
    expect(getPictureOutlineStrokes({ width: 5, height: 3 }, 4)).toEqual([
      { x: 0, y: 0, width: 20, height: 1 },
      { x: 0, y: 11, width: 19, height: 1 },
      { x: 0, y: 1, width: 1, height: 10 },
      { x: 19, y: 1, width: 1, height: 10 },
    ]);
  });
});
