import type { Point } from '../models/point';
import type { PixelBlock } from './wide-line';

/**
 * Returns the box around the given points, the given number of pixels wider
 * on every side.
 *
 * Measured in Windows 95 Paint: the Undo of a line or a curve across the
 * sides of a polygon that Undo left on the screen gives back the part of
 * them in such a box, see LineTool and CurveTool.
 */
export function getPointsBox(points: Point[], margin = 1): PixelBlock {
  const columns = points.map(({ x }) => x);
  const rows = points.map(({ y }) => y);
  const left = Math.min(...columns) - margin;
  const top = Math.min(...rows) - margin;
  return {
    x: left,
    y: top,
    width: Math.max(...columns) + 1 + margin - left,
    height: Math.max(...rows) + 1 + margin - top,
  };
}
