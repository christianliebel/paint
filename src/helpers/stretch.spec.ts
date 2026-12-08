import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Picture } from '../testing/picture';
import { getStretchSources, stretchMask, stretchPixels } from './stretch';

/**
 * A stretch measured in Windows 95 Paint: the axis, the size of the box, the
 * size it is stretched to and the columns or rows of the box that the ones
 * of the stretched box show.
 */
type Win95Stretch = [
  axis: 'columns' | 'rows',
  size: number,
  target: number,
  sources: number[],
];

function readStretches(): Win95Stretch[] {
  return readFileSync(
    join(
      __dirname,
      '..',
      'tools',
      '__fixtures__',
      'win95-select-stretch-sources.txt',
    ),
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
        sources.split(',').map(Number),
      ];
    });
}

describe('getStretchSources', () => {
  test.each(readStretches())(
    'takes the %s like Windows 95: %i stretched to %i',
    (axis, size, target, sources) => {
      expect(getStretchSources(size, target, axis)).toEqual(sources);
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

describe('stretchMask', () => {
  test('selects the pixels that show selected pixels', () => {
    const mask = Uint8Array.from([1, 0, 0, 1]);

    expect(stretchMask(mask, 2, 4, 1)).toEqual(Uint8Array.from([1, 1, 0, 0]));
  });
});
