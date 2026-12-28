import type { Point } from '../models/point';
import type { PixelBlock } from './wide-line';

/**
 * Returns the box around the given points, one pixel wider on every side.
 *
 * Measured in Windows 95 Paint: the Undo of a line or a curve across the
 * sides of a polygon that Undo left on the screen gives back the part of
 * them in that box, see LineTool and CurveTool.
 */
export function getPointsBox(points: Point[]): PixelBlock {
  const columns = points.map(({ x }) => x);
  const rows = points.map(({ y }) => y);
  const left = Math.min(...columns) - 1;
  const top = Math.min(...rows) - 1;
  return {
    x: left,
    y: top,
    width: Math.max(...columns) + 2 - left,
    height: Math.max(...rows) + 2 - top,
  };
}
