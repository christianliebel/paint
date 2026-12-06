import type { Point } from '../models/point';
import { getLinePoints } from './line-points';
import { getWideLine } from './wide-line';

/**
 * Fills the line that the Line tool of Windows 95 Paint draws between the two
 * given points with the given line width. If both points are the same, the
 * line is the dot that a click leaves.
 */
export function fillLine(
  from: Point,
  to: Point,
  lineWidth: number,
  context: CanvasRenderingContext2D,
): void {
  const blocks =
    lineWidth > 1
      ? getWideLine(from, to, lineWidth)
      : getLinePoints(from, to).map((point) => ({
          ...point,
          width: 1,
          height: 1,
        }));
  for (const block of blocks) {
    context.fillRect(block.x, block.y, block.width, block.height);
  }
}
