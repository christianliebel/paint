import type { PixelBlock } from '../helpers/wide-line';
import type { BrushType } from '../models/brush';
import { drawBlocks } from '../testing/draw-blocks';
import { BrushTool } from './brush';

/**
 * Draws what one click of the brush leaves around the pixel (0, 0) in a square
 * of the brush's size, which begins half the size (rounded down) to the top
 * left.
 */
function drawBrush(type: BrushType, size: number): string[] {
  const blocks: PixelBlock[] = [];
  const context = {
    fillRect: (x: number, y: number, width: number, height: number) =>
      blocks.push({ x, y, width, height }),
  } as unknown as CanvasRenderingContext2D;

  new BrushTool().drawBrush(0, 0, { type, size }, context);

  const offset = size >> 1;
  return drawBlocks(blocks, [-offset, -offset, size, size]);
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

// Measured in Windows 95 Paint with one click of each brush in the sizes 1 to
// 9, which are set with the plus and the minus key of the numeric keypad: the
// square brush fills its square, the slanted brushes are a diagonal of it.
describe('BrushTool', () => {
  const sizes = [1, 2, 3, 4, 5, 6, 7, 8, 9];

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

  test('leaves the dot of the Line tool for the round brush', () => {
    expect(drawBrush('circle', 6)).toEqual([
      '..##..',
      '.####.',
      '######',
      '######',
      '.####.',
      '..##..',
    ]);
  });
});
