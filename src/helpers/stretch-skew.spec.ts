import { parseRows, readFixture } from '../testing/fixtures';
import { Picture } from '../testing/picture';
import { stretchPixels } from './stretch';
import {
  getSkewedBox,
  getSkewGrowth,
  getSkewOffsets,
  getStretchedSize,
  skewPixels,
} from './stretch-skew';

const WHITE = { r: 255, g: 255, b: 255 };

// Measured in Windows 95 Paint: pictures of 30 by 30 pixels, as
// "<percent>:<size>".
test.each(
  (
    '1:1 3:1 10:3 33:10 49:15 50:15 51:16 52:16 55:17 67:21 97:30 99:30 ' +
    '101:30 103:30 105:31 133:39 150:45 155:46 333:99 500:150'
  )
    .split(' ')
    .map((pair) => pair.split(':').map(Number)),
)('stretches 30 pixels by %i %% to %i pixels', (percent, size) => {
  expect(getStretchedSize(30, percent)).toBe(size);
});

// Measured in Windows 95 Paint: a picture of 30 by 20 pixels.
test.each([
  [1, 0, 1],
  [5, 2, 3],
  [10, 4, 5],
  [20, 7, 11],
  [45, 20, 30],
  [70, 55, 82],
])(
  'skewed by %i degrees, 20 rows make it %i wider and 30 columns %i higher',
  (degrees, wider, higher) => {
    expect(getSkewGrowth(20, degrees)).toBe(wider);
    expect(getSkewGrowth(30, degrees)).toBe(higher);
  },
);

// Measured in Windows 95 Paint: a picture of 30 by 20 pixels skewed by 10
// degrees, the shift of every row, and of every column.
test('shifts the rows and the columns like Windows 95', () => {
  expect(getSkewOffsets(20, 10, true)).toEqual([
    3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 0, 0, 0,
  ]);
  expect(getSkewOffsets(30, 10, false)).toEqual([
    5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 1, 1,
    1, 1, 1, 1, 0,
  ]);
});

// Measured in Windows 95 Paint: boxes of 30 by 30 and 45 by 30 pixels at
// (100, 100) skewed by 30 and 20 degrees.
test.each([
  [30, 47, 30, 92, 100],
  [30, 30, 47, 100, 92],
  [45, 56, 30, 95, 100],
])(
  'a box %i pixels wide skewed to %i by %i keeps its middle',
  (width, newWidth, newHeight, x, y) => {
    expect(
      getSkewedBox({ x: 100, y: 100, width, height: 30 }, newWidth, newHeight),
    ).toEqual({ x, y, width: newWidth, height: newHeight });
  },
);

test.each(readFixture('win95-stretch-skew.txt'))(
  'changes the picture like Windows 95: %s',
  (_name, kind, axis, value, before, after) => {
    const source = new Picture(parseRows(before));
    const pixels = source.getImageData(0, 0, source.width, source.height);
    const expected = parseRows(after);
    const changed =
      kind === 'stretch'
        ? stretchPixels(
            source as unknown as CanvasRenderingContext2D,
            pixels as ImageData,
            expected[0].length,
            expected.length,
          )
        : skewPixels(
            source as unknown as CanvasRenderingContext2D,
            pixels as ImageData,
            axis === 'h',
            Number(value),
            WHITE,
          );
    const target = new Picture(
      Array.from({ length: changed.height }, () => ' '.repeat(changed.width)),
    );
    target.putImageData(changed, 0, 0);
    expect(target.rows).toEqual(expected);
    if (kind === 'stretch') {
      const size = axis === 'h' ? source.width : source.height;
      const stretched = axis === 'h' ? changed.width : changed.height;
      expect(getStretchedSize(size, Number(value))).toBe(stretched);
    }
  },
);

// Measured in Windows 95 Paint, in black and white: the new parts of a
// skewed picture have the pattern of the secondary color at their place.
test('fills the new parts with the color given for each pixel', () => {
  const source = new Picture(['##', '##']);
  const pixels = source.getImageData(0, 0, 2, 2);
  // Red only at the fourth pixel of the first row.
  const color = (x: number, y: number) =>
    x === 3 && y === 0 ? { r: 255, g: 0, b: 0 } : { r: 0, g: 0, b: 255 };

  const changed = skewPixels(
    source as unknown as CanvasRenderingContext2D,
    pixels as ImageData,
    true,
    45,
    color,
  );

  const target = new Picture(
    Array.from({ length: changed.height }, () => ' '.repeat(changed.width)),
  );
  target.putImageData(changed, 0, 0);
  expect(target.rows).toEqual(['b##r', '##bb']);
});
