import { drawBlocks } from '../testing/draw-blocks';
import { drawCircle } from './draw-circle';
import type { PixelBlock } from './wide-line';

/**
 * Draws what drawCircle fills around the pixel (0, 0) in a square of the given
 * size, which begins half the size (rounded down) to the top left.
 */
function drawBrush(size: number): string[] {
  const blocks: PixelBlock[] = [];
  const context = {
    fillRect: (x: number, y: number, width: number, height: number) =>
      blocks.push({ x, y, width, height }),
  } as unknown as CanvasRenderingContext2D;

  drawCircle(0, 0, size, context);

  const offset = size >> 1;
  return drawBlocks(blocks, [-offset, -offset, size, size]);
}

describe('drawCircle', () => {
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
  ])('fills the dot of the round brush of %i pixels', (size, dot) => {
    expect(drawBrush(size)).toEqual(dot);
  });

  test('fills the dot around the given pixel', () => {
    const calls: number[][] = [];
    const context = {
      fillRect: (...rect: number[]) => calls.push(rect),
    } as unknown as CanvasRenderingContext2D;

    drawCircle(10, 20, 3, context);

    expect(calls).toEqual([
      [10, 19, 1, 1],
      [9, 20, 3, 1],
      [10, 21, 1, 1],
    ]);
  });
});
