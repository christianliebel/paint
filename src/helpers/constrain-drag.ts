import type { Point } from '../models/point';

/**
 * Returns where a drag from the first point to the second one ends for a
 * line that the Shift key keeps straight.
 *
 * Measured in Windows 95 Paint: the line runs in the nearest of the eight
 * directions that are 45 degrees apart. Up to 22.5 degrees away from the
 * horizontal or the vertical, it keeps the longer side of the drag and
 * drops the shorter one. Otherwise it is a diagonal, and both sides become
 * half of their sum, rounded down.
 */
export function getStraightEnd(from: Point, to: Point): Point {
  const width = to.x - from.x;
  const height = to.y - from.y;
  const short = Math.min(Math.abs(width), Math.abs(height));
  const long = Math.max(Math.abs(width), Math.abs(height));

  // The tangent of 22.5 degrees is the square root of 2 minus 1, so the drag
  // is less steep than that if short / long + 1 is less than that root.
  if ((short + long) * (short + long) < 2 * long * long) {
    return Math.abs(width) > Math.abs(height)
      ? { x: to.x, y: from.y }
      : { x: from.x, y: to.y };
  }

  const side = Math.floor((short + long) / 2);
  return {
    x: from.x + Math.sign(width) * side,
    y: from.y + Math.sign(height) * side,
  };
}

/**
 * Returns where a drag from the first point to the second one ends for a
 * shape that the Shift key keeps as wide as high.
 *
 * Measured in Windows 95 Paint: the rectangle, the ellipse and the rounded
 * rectangle are drawn into a square with the shorter side of the drag, which
 * begins at the start of the drag.
 */
export function getSquareEnd(from: Point, to: Point): Point {
  const width = to.x - from.x;
  const height = to.y - from.y;
  const side = Math.min(Math.abs(width), Math.abs(height));
  return {
    x: from.x + Math.sign(width) * side,
    y: from.y + Math.sign(height) * side,
  };
}
