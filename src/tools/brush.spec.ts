import type { PixelBlock } from '../helpers/wide-line';
import type { BrushType } from '../models/brush';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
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

  // Measured in Windows 95 Paint with both slanted brushes of one pixel: a
  // stroke is a line of one pixel, whichever way it leads.
  test.each<[BrushType, string, number[], number]>([
    ['forward-diagonal', 'down', [0, 12], 13],
    ['forward-diagonal', 'to the right', [12, 0], 13],
    ['forward-diagonal', 'down to the right', [8, 8], 9],
    ['forward-diagonal', 'up to the right', [8, -8], 9],
    ['backward-diagonal', 'down', [0, 12], 13],
    ['backward-diagonal', 'down to the right', [8, 8], 9],
    ['backward-diagonal', 'up to the right', [8, -8], 9],
  ])(
    'draws a stroke of one pixel with the %s brush of one pixel: %s',
    (type, _direction, [dx, dy], pixels) => {
      const painted = new Set<string>();
      const context = {
        fillRect: (x: number, y: number, width: number, height: number) => {
          for (let column = x; column < x + width; column++) {
            for (let row = y; row < y + height; row++) {
              painted.add(`${column},${row}`);
            }
          }
        },
      } as unknown as CanvasRenderingContext2D;
      const drawingContext = {
        brush: { type, size: 1 },
        context,
      } as DrawingContext;
      const color = { stroke: { key: 'primary', value: '#000' } } as ToolColor;
      const tool = new BrushTool();

      tool.onPointerDown(0, 0, drawingContext, color);
      tool.onPointerMove(dx, dy, drawingContext);

      // One pixel per step of the stroke, from its start to its end.
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      const expected = Array.from(
        { length: steps + 1 },
        (_step, index) =>
          `${Math.round((dx * index) / steps)},${Math.round((dy * index) / steps)}`,
      );
      expect(expected).toHaveLength(pixels);
      expect(painted).toEqual(new Set(expected));
    },
  );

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
