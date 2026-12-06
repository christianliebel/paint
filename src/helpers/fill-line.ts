import type { Point } from '../models/point';
import { getLinePoints } from './line-points';
import type { PixelBlock } from './wide-line';
import { getWideLine } from './wide-line';

/**
 * Returns the line that the Line tool of Windows 95 Paint draws between the
 * two given points with the given line width. If both points are the same,
 * the line is the dot that a click leaves.
 */
export function getLine(
  from: Point,
  to: Point,
  lineWidth: number,
): PixelBlock[] {
  return lineWidth > 1
    ? getWideLine(from, to, lineWidth)
    : getLinePoints(from, to).map((point) => ({
        ...point,
        width: 1,
        height: 1,
      }));
}

/**
 * Fills the given blocks of pixels with the fill style of the context.
 */
export function fillBlocks(
  blocks: PixelBlock[],
  context: CanvasRenderingContext2D,
): void {
  for (const block of blocks) {
    context.fillRect(block.x, block.y, block.width, block.height);
  }
}

/**
 * Fills the line that the Line tool of Windows 95 Paint draws between the two
 * given points with the given line width, see getLine().
 */
export function fillLine(
  from: Point,
  to: Point,
  lineWidth: number,
  context: CanvasRenderingContext2D,
): void {
  fillBlocks(getLine(from, to, lineWidth), context);
}
