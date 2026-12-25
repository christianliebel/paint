import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Point } from '../models/point';
import type { Size } from '../models/size';
import { Picture } from '../testing/picture';
import {
  getStretchSources,
  stretchFreeFormPath,
  stretchPixels,
} from './stretch';

/**
 * A stretch measured in Windows 95 Paint: the axis, the size of the box, the
 * size it is stretched to and the columns or rows of the box that the ones
 * of the stretched box show. A column or row that is the same in several
 * columns or rows of the box was read as any of them.
 */
type Win95Stretch = [
  axis: 'columns' | 'rows',
  size: number,
  target: number,
  sources: number[][],
];

function readStretches(fileName: string): Win95Stretch[] {
  return readFileSync(
    join(__dirname, '..', 'tools', '__fixtures__', fileName),
    'utf8',
  )
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [axis, size, target, sources] = line.split(' ');
      return [
        axis as 'columns' | 'rows',
        Number(size),
        Number(target),
        sources.split(',').map((choices) => choices.split('|').map(Number)),
      ];
    });
}

/**
 * Expects the sources to be those that were read, each one of the choices
 * of its column or row.
 */
function expectSources(sources: number[], choices: number[][]): void {
  expect(
    sources.map((source, index) =>
      choices[index]?.includes(source) ? choices[index] : [source],
    ),
  ).toEqual(choices);
}

describe('getStretchSources', () => {
  test.each(readStretches('win95-select-stretch-sources.txt'))(
    'takes the %s like Windows 95: %i stretched to %i',
    (axis, size, target, sources) => {
      expectSources(getStretchSources(size, target, axis), sources);
    },
  );

  test.each(readStretches('win95-stretch-sources-true-color.txt'))(
    'takes the %s like Windows 95 at True Color: %i stretched to %i',
    (axis, size, target, sources) => {
      expectSources(getStretchSources(size, target, axis), sources);
    },
  );

  test.each(readStretches('win95-stretch-sources-black-and-white.txt'))(
    'takes the %s like Windows 95 in black and white: %i stretched to %i',
    (axis, size, target, sources) => {
      expectSources(getStretchSources(size, target, axis, true), sources);
    },
  );

  // Measured in Windows 95: a box of one column that is made 30 columns
  // wide shows that column 30 times.
  test.each<['columns' | 'rows']>([['columns'], ['rows']])(
    'repeats the only one of the %s',
    (axis) => {
      expect(getStretchSources(1, 4, axis)).toEqual([0, 0, 0, 0]);
    },
  );

  test.each<['columns' | 'rows']>([['columns'], ['rows']])(
    'leaves %s as they are if the size stays the same',
    (axis) => {
      expect(getStretchSources(4, 4, axis)).toEqual([0, 1, 2, 3]);
    },
  );
});

describe('stretchPixels', () => {
  test.each<[string, number, number, string[]]>([
    ['wider', 6, 2, ['rrggbb', '##....']],
    ['narrower and higher', 2, 4, ['rg', 'rg', '#.', '#.']],
    ['to a single pixel', 1, 1, ['b']],
  ])(
    'stretches columns and rows on their own: %s',
    (_size, width, height, rows) => {
      const picture = new Picture(['rgb', '#..']);
      const stretched = new Picture(Array(height).fill(' '.repeat(width)));

      stretched.putImageData(
        stretchPixels(
          picture as unknown as CanvasRenderingContext2D,
          picture.getImageData(0, 0, 3, 2) as ImageData,
          width,
          height,
        ),
        0,
        0,
      );

      expect(stretched.rows).toEqual(rows);
    },
  );
});

/**
 * The corners of a path as "<x>,<y>" joined by ";".
 */
function toPath(text: string): Point[] {
  return text.split(';').map((pair) => {
    const [x, y] = pair.split(',').map(Number);
    return { x, y };
  });
}

// Measured in Windows 95: paths of the measured scenes, in pixels of the
// picture where they were drawn.
const TRIANGLE = '54,10;80,10;54,36';
const QUAD = '574,114;596,108;604,130;580,136';

/**
 * The size of a box as "<width>x<height>".
 */
function toSize(text: string): Size {
  const [width, height] = text.split('x').map(Number);
  return { width, height };
}

describe('stretchFreeFormPath', () => {
  // The path, the size of the box after the stretch, the path after it.
  test.each<[string, string, string, string]>([
    [
      'rounds the factor down to tenths for a larger box',
      TRIANGLE,
      '40x29',
      '70,10;104,10;70,36',
    ],
    [
      'rounds the factor up to tenths for a smaller box',
      TRIANGLE,
      '26x29',
      '49,10;72,10;49,36',
    ],
    [
      'leaves the path as it is for a box one pixel wider',
      TRIANGLE,
      '30x29',
      TRIANGLE,
    ],
    [
      'multiplies every corner from the corner of the picture',
      QUAD,
      '39x31',
      '631,114;656,108;664,130;638,136',
    ],
    ['rounds a half pixel upward', '5,0;25,0;5,20', '30x23', '7,0;33,0;7,20'],
    [
      'scales a side whose size stays if the box of the path lags',
      '355,210;376,210;355,236',
      '21x37',
      '320,252;338,252;320,283',
    ],
  ])('%s', (_description, path, size, expected) => {
    expect(stretchFreeFormPath(toPath(path), toSize(size))).toEqual(
      toPath(expected),
    );
  });
});

// The rules measured in colors and in black and white, for a size that was
// not measured: columns 0, 0, 1, 2, 2, 3 and rows 0, 1, 1, 2, 3, 3 in
// colors, columns 0, 1, 1, 2, 3, 3 and rows 0, 0, 1, 2, 2, 3 in black and
// white.
test.each([
  [false, '##.##./....../....../##.##./....../......'],
  [true, '#..#../#..#../....../#..#../#..#../......'],
])(
  'stretches the columns and rows of a picture (black and white: %p)',
  (blackAndWhite, rows) => {
    const picture = new Picture(['#.#.', '....', '#.#.', '....']);
    const stretched = new Picture(Array(6).fill(' '.repeat(6)));

    stretched.putImageData(
      stretchPixels(
        picture as unknown as CanvasRenderingContext2D,
        picture.getImageData(0, 0, 4, 4) as ImageData,
        6,
        6,
        blackAndWhite,
      ),
      0,
      0,
    );

    expect(stretched.rows).toEqual(rows.split('/'));
  },
);
