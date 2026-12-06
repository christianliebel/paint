import type { Brush } from '../models/brush';
import type { Point } from '../models/point';
import { getLine } from './fill-line';
import { getShapeRows } from './shape-rows';
import type { PixelBlock } from './wide-line';

/**
 * Returns what the Brush of Windows 95 Paint draws when the pointer moves
 * from one point to another with the button held. If both points are the
 * same, that is what a click leaves.
 *
 * Measured in Windows 95: the round brush draws the line that the Line tool
 * draws between the two points with a line as wide as the brush. So does
 * every brush of one pixel. The other brushes fill a single shape, the
 * smallest one without dents that holds the brush at both points, row by row
 * like the wide outlines of polygons, see getShapeRows(). A stroke is
 * therefore not what stamping the brush on every pixel of the way leaves.
 *
 * The result is checked against strokes measured in Windows 95 with all four
 * brushes in sizes from 1 to 8 and 11 pixels. It reproduces all of them pixel
 * by pixel.
 */
export function getBrushStroke(
  from: Point,
  to: Point,
  { type, size }: Brush,
): PixelBlock[] {
  if (type === 'circle' || size === 1) {
    return getLine(from, to, size);
  }

  const corners = getCorners(type, size);
  return getShapeRows(
    getHull(
      [from, to].flatMap(({ x, y }) =>
        corners.map((corner) => ({ x: x + corner.x, y: y + corner.y })),
      ),
    ),
  );
}

/**
 * Returns the corners of a brush around the pointer, on the borders between
 * the pixels. Every brush lies in a square of its size that begins half the
 * size, rounded down, to the top left of the pointer.
 *
 * The square brush is that square. A slanted brush is a strip from one corner
 * of the square to the opposite one that is one pixel wide in every row, so
 * it has four corners as well.
 */
function getCorners(type: Brush['type'], size: number): Point[] {
  const start = -(size >> 1);
  const end = start + size;
  switch (type) {
    case 'square':
      return [
        { x: start, y: start },
        { x: end, y: start },
        { x: end, y: end },
        { x: start, y: end },
      ];
    case 'forward-diagonal':
      return [
        { x: end - 1, y: start },
        { x: end, y: start },
        { x: start, y: end },
        { x: start - 1, y: end },
      ];
    case 'backward-diagonal':
      return [
        { x: start, y: start },
        { x: start + 1, y: start },
        { x: end + 1, y: end },
        { x: end, y: end },
      ];
    default:
      throw new Error('Unknown brush type.');
  }
}

/**
 * Returns the corners of the smallest shape without dents that holds all the
 * given points, in the order they follow each other around it. Points that
 * lie on a straight side are no corners.
 */
function getHull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  return [...getHalfHull(sorted), ...getHalfHull([...sorted].reverse())];
}

/**
 * Follows the points, which are sorted from one end of the shape to the
 * other, along one side of the shape and drops every point at which the way
 * does not turn outwards. The last point belongs to the other side.
 */
function getHalfHull(points: Point[]): Point[] {
  const corners: Point[] = [];
  for (const point of points) {
    while (
      corners.length >= 2 &&
      !turnsOutwards(
        corners[corners.length - 2],
        corners[corners.length - 1],
        point,
      )
    ) {
      corners.pop();
    }
    corners.push(point);
  }
  return corners.slice(0, -1);
}

function turnsOutwards(from: Point, corner: Point, to: Point): boolean {
  return (
    (corner.x - from.x) * (to.y - from.y) -
      (corner.y - from.y) * (to.x - from.x) >
    0
  );
}
