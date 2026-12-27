import type { Box } from '../models/selection';
import {
  getPatternPhase,
  getPictureOutlinePhase,
  getPictureOutlineStrokes,
} from './picture-outline';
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

  test.each([
    [
      5,
      2,
      [
        { x: 0, y: 0, width: 5, height: 1 },
        { x: 0, y: 1, width: 4, height: 1 },
      ],
    ],
    [
      2,
      5,
      [
        { x: 0, y: 0, width: 2, height: 1 },
        { x: 0, y: 4, width: 1, height: 1 },
        { x: 0, y: 1, width: 1, height: 3 },
        { x: 1, y: 1, width: 1, height: 3 },
      ],
    ],
  ])(
    'draws the two outer rows or columns of %i x %i',
    (width, height, strokes) => {
      expect(getPictureOutlineStrokes({ width, height }, 1)).toEqual(strokes);
    },
  );

  // Measured in Windows 95 Paint at 200, 400 and 800 %: the outline is one
  // pixel of the screen wide, on the outermost pixels of the screen of the
  // new size; at 400 %, 63 x 40 lies on the screen columns 0 to 251 and
  // rows 0 to 159.
  test('lies on the outermost pixels of the screen at 400 %', () => {
    expect(getPictureOutlineStrokes({ width: 63, height: 40 }, 4)).toEqual([
      { x: 0, y: 0, width: 252, height: 1 },
      { x: 0, y: 159, width: 251, height: 1 },
      { x: 0, y: 1, width: 1, height: 158 },
      { x: 251, y: 1, width: 1, height: 158 },
    ]);
  });

  // Measured in Windows 95 Paint: enlarged, one column or one row shows
  // its outline, a ring as wide or as tall as it shows.
  test.each([
    [1, 40],
    [60, 1],
  ])('outlines %i x %i at 400 %', (width, height) => {
    const ring = getRing(width * 4, height * 4);
    const covered = getCoveredOnce(
      getPictureOutlineStrokes({ width, height }, 4),
    );

    expect(new Set(covered)).toEqual(
      new Set(
        ring.filter((key) => key !== `${width * 4 - 1},${height * 4 - 1}`),
      ),
    );
  });
});

/**
 * Returns the pixels of the screen, as "column,row", counted from the
 * corner of the picture, that the outline of the given size inverts in a
 * view scrolled by the given number of pixels of the screen.
 */
function getInvertedInView(
  width: number,
  height: number,
  scroll: { x: number; y: number },
): Set<string> {
  const inverted = new Set<string>();
  getPictureOutlineStrokes({ width, height }, 1).forEach((stroke) => {
    const phase = {
      x: getPictureOutlinePhase(stroke.x, scroll.x),
      y: getPictureOutlinePhase(stroke.y, scroll.y),
    };
    for (let row = 0; row < stroke.height; row++) {
      for (let column = 0; column < stroke.width; column++) {
        if ((column + phase.x + row + phase.y) % 2 === 1) {
          inverted.add(`${stroke.x + column},${stroke.y + row}`);
        }
      }
    }
  });
  return inverted;
}

describe('getPictureOutlinePhase()', () => {
  // Measured in Windows 95 Paint: a picture of 1024 x 768 scrolled to its
  // end, by 315 columns and 340 rows. Every inverted pixel has an even sum
  // of its column and row of the picture; the lower right corner, with an
  // odd sum in the view, is not inverted.
  test.each([
    [1004, 768],
    [1003, 768],
    [1004, 748],
    [1003, 747],
  ])('anchors the pattern at the view for %i x %i', (width, height) => {
    const inverted = getInvertedInView(width, height, { x: 315, y: 340 });
    const ring = getRing(width, height);
    const expected = ring.filter((key) => {
      const [column, row] = key.split(',').map((value) => Number(value));
      const isLowerRight = column === width - 1 && row === height - 1;
      return (column + row) % 2 === 0 && !isLowerRight;
    });

    expect(inverted).toEqual(new Set(expected));
  });

  test('gives the pattern of the picture in a view that is not scrolled', () => {
    expect(getInvertedInView(201, 200, { x: 0, y: 0 })).toEqual(
      getInverted(getPictureOutlineStrokes({ width: 201, height: 200 }, 1)),
    );
  });

  test.each([
    [0, 0, 0],
    [7, 0, 1],
    [0, 315, 1],
    [400, 315, 1],
    [401, 315, 0],
  ])(
    'begins a stroke at %i scrolled by %i at phase %i',
    (start, scroll, phase) => {
      expect(getPictureOutlinePhase(start, scroll)).toBe(phase);
    },
  );
});

describe('getPatternPhase()', () => {
  test.each([
    [0, 0],
    [1, 1],
    [-1, 1],
    [-4, 0],
    [255, 1],
  ])('gives %i the phase %i', (position, phase) => {
    expect(getPatternPhase(position)).toBe(phase);
  });
});
