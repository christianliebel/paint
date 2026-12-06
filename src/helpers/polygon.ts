import type { Point } from '../models/point';
import { getLinePoints } from './line-points';
import type { PixelBlock } from './wide-line';
import { getWideOutline } from './wide-outline';

/**
 * The width of the outline that Windows 95 Paint uses internally to draw a
 * polygon without an outline.
 */
const SOLID_LINE_WIDTH = 2;

/**
 * Returns the outline of a polygon as Windows 95 Paint draws it: the lines
 * between the given corners, including the one that leads from the last
 * corner back to the first.
 *
 * An outline of one pixel consists of the same lines the Line tool draws.
 * Wider outlines are drawn with another pen than the round one of the Line
 * tool: a square up to five pixels, a pen with sixteen corners from six
 * pixels on. The result is checked against polygons measured in Windows 95.
 */
export function getPolygonOutline(
  corners: Point[],
  lineWidth: number,
): PixelBlock[] {
  return getSides(corners, lineWidth, true);
}

/**
 * Returns the sides of a polygon that is not closed yet: the lines from each
 * of the given corners to the next one.
 */
export function getPolygonSides(
  corners: Point[],
  lineWidth: number,
): PixelBlock[] {
  return getSides(corners, lineWidth, false);
}

function getSides(
  corners: Point[],
  lineWidth: number,
  isClosed: boolean,
): PixelBlock[] {
  if (lineWidth > 1) {
    return getWideOutline(corners, lineWidth, isClosed);
  }

  // A closed outline leads back to its first corner, if it has one.
  const path = isClosed ? [...corners, ...corners.slice(0, 1)] : corners;
  return path.slice(1).flatMap((to, index) =>
    getLinePoints(path[index], to).map((point) => ({
      ...point,
      width: 1,
      height: 1,
    })),
  );
}

/**
 * Returns the area enclosed by a polygon, which Windows 95 Paint fills if the
 * polygon is drawn with a filling: the pixels whose centers lie inside it.
 * Where the sides of the polygon cross each other, an area that is enclosed
 * twice is not part of the polygon.
 *
 * The pixels that the sides pass through are part of every outline. This
 * function leaves them out, except for those on a horizontal side, which it
 * may return as well.
 */
export function getPolygonInterior(corners: Point[]): PixelBlock[] {
  const rows = corners.map(({ y }) => y);
  const blocks: PixelBlock[] = [];
  for (let y = Math.min(...rows); y <= Math.max(...rows); y++) {
    const crossings = getCrossings(corners, y);
    for (let index = 0; index + 1 < crossings.length; index += 2) {
      const left = Math.floor(crossings[index]) + 1;
      const right = Math.ceil(crossings[index + 1]) - 1;
      if (left <= right) {
        blocks.push({ x: left, y, width: right - left + 1, height: 1 });
      }
    }
  }
  return blocks;
}

/**
 * Returns a polygon without an outline as Windows 95 Paint draws it: the
 * enclosed area together with an outline of two pixels, whatever the selected
 * line width is.
 */
export function getSolidPolygon(corners: Point[]): PixelBlock[] {
  return [
    ...getPolygonInterior(corners),
    ...getPolygonOutline(corners, SOLID_LINE_WIDTH),
  ];
}

/**
 * Returns where the sides of the polygon cross the given row, from left to
 * right. A side belongs to the rows from its upper corner down to the row
 * above its lower corner, so that a corner counts once where the polygon
 * passes through the row and twice or not at all where it only touches it.
 */
function getCrossings(corners: Point[], y: number): number[] {
  const crossings: number[] = [];
  corners.forEach((from, index) => {
    const to = corners[(index + 1) % corners.length];
    if (from.y <= y !== to.y <= y) {
      crossings.push(
        from.x + ((to.x - from.x) * (y - from.y)) / (to.y - from.y),
      );
    }
  });
  return crossings.sort((a, b) => a - b);
}
