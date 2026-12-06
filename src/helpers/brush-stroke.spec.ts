import type { Brush, BrushType } from '../models/brush';
import { drawBlocks } from '../testing/draw-blocks';
import { getBrushStroke } from './brush-stroke';

/**
 * Draws what one click of the brush leaves around the pixel (0, 0) in a square
 * of the brush's size, which begins half the size (rounded down) to the top
 * left.
 */
function drawBrush(type: BrushType, size: number): string[] {
  const offset = size >> 1;
  return drawBlocks(
    getBrushStroke({ x: 0, y: 0 }, { x: 0, y: 0 }, { type, size }),
    [-offset, -offset, size, size],
  );
}

/**
 * Returns a square of the given size whose pixels are painted where the
 * callback says so.
 */
function getRows(
  size: number,
  isPainted: (x: number, y: number) => boolean,
): string[] {
  return Array.from({ length: size }, (_row, y) =>
    Array.from({ length: size }, (_pixel, x) =>
      isPainted(x, y) ? '#' : '.',
    ).join(''),
  );
}

// The strokes of the brushes are checked against Windows 95 in the spec of
// the Brush tool. These tests cover what one click leaves.
describe('getBrushStroke', () => {
  const sizes = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  // These dots are what one click of the round brush leaves in Windows 95
  // Paint. The sizes other than 7, 4 and 1 are set with the plus and the minus
  // key of the numeric keypad.
  test.each<[number, string[]]>([
    [1, ['#']],
    [2, ['##', '##']],
    [3, ['.#.', '###', '.#.']],
    [4, ['.##.', '####', '####', '.##.']],
    [5, ['.###.', '#####', '#####', '#####', '.###.']],
    [6, ['..##..', '.####.', '######', '######', '.####.', '..##..']],
    [
      7,
      [
        '..###..',
        '.#####.',
        '#######',
        '#######',
        '#######',
        '.#####.',
        '..###..',
      ],
    ],
    [
      8,
      [
        '..####..',
        '.######.',
        '########',
        '########',
        '########',
        '########',
        '.######.',
        '..####..',
      ],
    ],
    [
      9,
      [
        '...###...',
        '..#####..',
        '.#######.',
        '#########',
        '#########',
        '#########',
        '.#######.',
        '..#####..',
        '...###...',
      ],
    ],
    [
      10,
      [
        '...####...',
        '..######..',
        '.########.',
        '##########',
        '##########',
        '##########',
        '##########',
        '.########.',
        '..######..',
        '...####...',
      ],
    ],
    [
      11,
      [
        '...#####...',
        '..#######..',
        '.#########.',
        '###########',
        '###########',
        '###########',
        '###########',
        '###########',
        '.#########.',
        '..#######..',
        '...#####...',
      ],
    ],
    [
      12,
      [
        '...######...',
        '..########..',
        '.##########.',
        '############',
        '############',
        '############',
        '############',
        '############',
        '############',
        '.##########.',
        '..########..',
        '...######...',
      ],
    ],
  ])('leaves the dot of the round brush of %i pixels', (size, dot) => {
    expect(drawBrush('circle', size)).toEqual(dot);
  });

  // Measured in Windows 95 Paint with one click of each brush in the sizes 1
  // to 9: the square brush fills its square, the slanted brushes are a
  // diagonal of it.
  test.each(sizes)('leaves a square of %i pixels', (size) => {
    expect(drawBrush('square', size)).toEqual(getRows(size, () => true));
  });

  test.each(sizes)('leaves a line of %i pixels that rises', (size) => {
    expect(drawBrush('forward-diagonal', size)).toEqual(
      getRows(size, (x, y) => x + y === size - 1),
    );
  });

  test.each(sizes)('leaves a line of %i pixels that falls', (size) => {
    expect(drawBrush('backward-diagonal', size)).toEqual(
      getRows(size, (x, y) => x === y),
    );
  });

  test.each<BrushType>([
    'circle',
    'square',
    'forward-diagonal',
    'backward-diagonal',
  ])('leaves nothing outside the square of the %s brush', (type) => {
    const blocks = getBrushStroke(
      { x: 10, y: 20 },
      { x: 10, y: 20 },
      { type, size: 5 },
    );

    expect(drawBlocks(blocks, [7, 17, 7, 7])).toEqual([
      '.......',
      ...drawBrush(type, 5).map((row) => `.${row}.`),
      '.......',
    ]);
  });

  test('rejects a brush it does not know', () => {
    const brush = { type: 'star', size: 3 } as unknown as Brush;

    expect(() => getBrushStroke({ x: 0, y: 0 }, { x: 4, y: 0 }, brush)).toThrow(
      'Unknown brush type.',
    );
  });
});
