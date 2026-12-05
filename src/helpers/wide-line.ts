import type { Point } from '../models/point';
import { getEllipseOutline } from './ellipse-spans';

/**
 * A rectangle of pixels to paint.
 */
export interface PixelBlock {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The shape of the pen. The Line tool of Windows 95 Paint draws with a round
 * pen, which has eight corners; the Polygon tool draws with a square pen.
 */
export type PenShape = 'round' | 'square';

/**
 * The two points of the pen's outline between which the body of a line lies.
 */
interface Sides {
  left: Point;
  right: Point;
}

/**
 * Windows 95 compares the corners of the round pen in tenths of a pixel.
 */
const CORNER_PRECISION = 10;

/**
 * Returns the pixels of a line that is several pixels wide as Windows 95 Paint
 * draws it between the two given points.
 *
 * Windows 95 draws such a line from its upper end to its lower end, so the
 * line consists of the same pixels whichever way it is dragged. The pen fills
 * a box that is as wide and as high as the line width. The round pen is an
 * octagon in that box: a square whose corners are cut off by a third of its
 * width. Where the pen rests, at both ends of the line, the round pen leaves
 * its dot and the square pen itself. In between, the line is the area between
 * two parallels to it: one through the point of the pen that lies furthest to
 * the left of the line, one through the point furthest to the right.
 *
 * Windows 95 picks these two points less exactly for the round pen than for
 * the square one, see getPosition(). That is why some lines that are almost
 * vertical or almost diagonal are a little thinner than their neighbors.
 *
 * The result reproduces the original pixel by pixel. It is checked against
 * lines measured in Windows 95 for the line widths 2 to 10 and 12, and
 * against polygons with the line widths 2 to 5. Wider round pens have more
 * corners in Windows 95, which this function does not reproduce.
 */
export function getWideLine(
  from: Point,
  to: Point,
  lineWidth: number,
  penShape: PenShape = 'round',
): PixelBlock[] {
  const isDownwards = from.y < to.y || (from.y === to.y && from.x <= to.x);
  const [top, bottom] = isDownwards ? [from, to] : [to, from];
  const tip = getTip(lineWidth, penShape);

  return [
    ...moveBlocks(tip, top),
    ...moveBlocks(
      getBody(bottom.x - top.x, bottom.y - top.y, lineWidth, penShape),
      top,
    ),
    ...moveBlocks(tip, bottom),
  ];
}

function moveBlocks(blocks: PixelBlock[], { x, y }: Point): PixelBlock[] {
  return blocks.map((block) => ({ ...block, x: block.x + x, y: block.y + y }));
}

/**
 * Returns what the pen leaves where it rests, relative to the pixel it rests
 * on. A pen with an even width has no center pixel: it extends one pixel
 * further to the top and to the left.
 *
 * The round pen leaves the dot of a click. It has the shape of an ellipse with
 * an outline of one pixel that is as wide and as high as the pen. The dot of
 * six pixels is the measured exception: Windows 95 cuts its corners straight.
 */
function getTip(lineWidth: number, penShape: PenShape): PixelBlock[] {
  const offset = lineWidth >> 1;
  if (penShape === 'square') {
    return [{ x: -offset, y: -offset, width: lineWidth, height: lineWidth }];
  }

  const rows =
    lineWidth === 6
      ? [2, 1, 0, 0, 1, 2].map((left) => ({ left, right: 5 - left }))
      : getEllipseOutline(lineWidth, lineWidth, 1).map((runs) => ({
          left: runs[0].left,
          right: runs[runs.length - 1].right,
        }));

  return rows.map(({ left, right }, y) => ({
    x: left - offset,
    y: y - offset,
    width: right - left + 1,
    height: 1,
  }));
}

/**
 * Returns what the pen paints on its way from the upper end of the line to
 * the lower end, which is the given distance away. The pixels are relative to
 * the upper end.
 */
function getBody(
  dx: number,
  dy: number,
  lineWidth: number,
  penShape: PenShape,
): PixelBlock[] {
  if (dx === 0 && dy === 0) {
    return [];
  }

  const sides = getSides(dx, dy, lineWidth, penShape);
  // The pen's box starts this many pixels above and to the left of the pixel
  // the pen rests on.
  const offset = lineWidth >> 1;
  const blocks =
    Math.abs(dx) > dy
      ? getFlatBody(dx, dy, lineWidth, sides)
      : getSteepBody(dx, dy, sides);
  return moveBlocks(blocks, { x: -offset, y: -offset });
}

/**
 * Returns the whole-numbered points on the outline of the pen, in the box of
 * the pen: (0, 0) is its top-left corner.
 */
function getOutline(lineWidth: number, penShape: PenShape): Point[] {
  const cut = penShape === 'round' ? Math.floor((lineWidth + 1) / 3) : 0;
  const far = lineWidth - cut;
  const corners: Point[] = [
    { x: cut, y: 0 },
    { x: far, y: 0 },
    { x: lineWidth, y: cut },
    { x: lineWidth, y: far },
    { x: far, y: lineWidth },
    { x: cut, y: lineWidth },
    { x: 0, y: far },
    { x: 0, y: cut },
  ];

  // The sides are horizontal, vertical or diagonal, so every step along a
  // side leads to a whole-numbered point.
  return corners.flatMap((corner, index) => {
    const next = corners[(index + 1) % corners.length];
    const steps = Math.max(
      Math.abs(next.x - corner.x),
      Math.abs(next.y - corner.y),
    );
    return Array.from({ length: steps }, (_point, step) => ({
      x: corner.x + ((next.x - corner.x) / steps) * step,
      y: corner.y + ((next.y - corner.y) / steps) * step,
    }));
  });
}

/**
 * Returns the two points of the pen's outline at which the sides of the body
 * begin: the one that lies furthest to the left of the line and the one that
 * lies furthest to the right. Among points that lie equally far out, the
 * upper one is taken.
 */
function getSides(
  dx: number,
  dy: number,
  lineWidth: number,
  penShape: PenShape,
): Sides {
  const candidates = getOutline(lineWidth, penShape).map((point) => ({
    point,
    position: getPosition(point, dx, dy, lineWidth, penShape),
  }));

  const left = candidates.reduce(
    (best, candidate) =>
      candidate.position < best.position ||
      (candidate.position === best.position && candidate.point.y < best.point.y)
        ? candidate
        : best,
    candidates[0],
  );
  const right = candidates.reduce(
    (best, candidate) =>
      candidate.position > best.position ||
      (candidate.position === best.position && candidate.point.y < best.point.y)
        ? candidate
        : best,
    candidates[0],
  );
  return { left: left.point, right: right.point };
}

/**
 * Returns how far to the right a point of the pen lies as seen from the line:
 * its horizontal position, minus the distance the line moves sideways from the
 * top of the pen's box down to the height of the point.
 *
 * For the square pen, the positions are exact (in units that depend on the
 * line). For the round pen, Windows 95 cuts the sideways distance off to
 * tenths of a pixel. Several neighboring points of the pen can then lie
 * equally far out for a line that runs almost along a side of the pen.
 */
function getPosition(
  point: Point,
  dx: number,
  dy: number,
  lineWidth: number,
  penShape: PenShape,
): number {
  if (dy === 0) {
    // A horizontal line moves sideways without end: the lowest point of the
    // pen lies furthest to the left, the highest furthest to the right.
    return point.x - point.y * (2 * lineWidth + 1);
  }
  if (penShape === 'square') {
    return point.x * dy - point.y * dx;
  }

  const distance = Math.floor((CORNER_PRECISION * point.y * Math.abs(dx)) / dy);
  return CORNER_PRECISION * point.x - Math.sign(dx) * distance;
}

/**
 * Returns the body of a line that is at least as high as wide, as one block
 * per row, in the box of the pen at the upper end of the line.
 *
 * The body is the parallelogram between the two sides. A pixel belongs to it
 * if its center lies between the sides at the height of the pixel's upper
 * edge: to the right of the left side, and not to the right of the right side.
 */
function getSteepBody(
  dx: number,
  dy: number,
  { left, right }: Sides,
): PixelBlock[] {
  const corners: Point[] = [
    right,
    { x: right.x + dx, y: right.y + dy },
    { x: left.x + dx, y: left.y + dy },
    left,
  ];
  const top = Math.min(left.y, right.y);
  const bottom = Math.max(left.y, right.y) + dy;

  const blocks: PixelBlock[] = [];
  for (let y = top; y < bottom; y++) {
    const columns = corners.flatMap((corner, index) =>
      getColumnsBefore(corner, corners[(index + 1) % corners.length], y),
    );
    // The centers of the pixels lie half a pixel to the right of the columns.
    const first = Math.min(...columns) + 1;
    const last = Math.max(...columns);
    if (first <= last) {
      blocks.push({ x: first, y, width: last - first + 1, height: 1 });
    }
  }
  return blocks;
}

/**
 * Returns the last pixel column whose center lies to the left of the edge
 * between two corners at the given height, or on the edge. A horizontal edge
 * at that height yields the columns of both its ends; an edge that does not
 * reach the height yields nothing.
 */
function getColumnsBefore(from: Point, to: Point, y: number): number[] {
  if (y < Math.min(from.y, to.y) || y > Math.max(from.y, to.y)) {
    return [];
  }
  if (from.y === to.y) {
    return [from.x - 1, to.x - 1];
  }

  // The edge crosses the height at from.x + numerator / denominator.
  const sign = Math.sign(to.y - from.y);
  const numerator = sign * (to.x - from.x) * (y - from.y);
  const denominator = sign * (to.y - from.y);
  return [
    from.x + Math.floor((2 * numerator - denominator) / (2 * denominator)),
  ];
}

/**
 * Returns the body of a line that is wider than high, as one block per
 * column, in the box of the pen at the upper end of the line.
 *
 * Here Windows 95 follows the line column by column: a pixel belongs to the
 * body if its center lies between the two sides at the far edge of its
 * column. The line moves down for the first time as soon as it has left its
 * first column. Before the upper side begins, the body ends at the line
 * between the two points where the sides begin.
 */
function getFlatBody(
  dx: number,
  dy: number,
  lineWidth: number,
  sides: Sides,
): PixelBlock[] {
  const length = Math.abs(dx);
  const isMirrored = dx < 0;
  // The columns are counted in the direction of the line.
  const mirror = ({ x, y }: Point): Point =>
    isMirrored ? { x: lineWidth - x, y } : { x, y };
  const [upper, lower] = isMirrored
    ? [mirror(sides.left), mirror(sides.right)]
    : [sides.right, sides.left];
  const getRow = (column: number): number => {
    const step = Math.max(0, Math.min(length, column));
    const row = Math.floor((2 * dy * step + length) / (2 * length));
    return dy > 0 && step > 0 ? Math.max(row, 1) : row;
  };

  const blocks: PixelBlock[] = [];
  for (let edge = lower.x + 1; edge <= length + upper.x; edge++) {
    const top =
      edge > upper.x
        ? upper.y + getRow(edge - upper.x)
        : getRowBelow(upper, lower, edge);
    const bottom = lower.y - 1 + getRow(edge - lower.x);
    blocks.push({
      x: isMirrored ? lineWidth - edge : edge - 1,
      y: top,
      width: 1,
      height: bottom - top + 1,
    });
  }
  return blocks;
}

/**
 * Returns the first pixel row whose center lies below the line between two
 * points at the given horizontal position.
 */
function getRowBelow(from: Point, to: Point, x: number): number {
  // The line crosses the position at from.y + numerator / denominator.
  const sign = Math.sign(to.x - from.x);
  const numerator = sign * (x - from.x) * (to.y - from.y);
  const denominator = sign * (to.x - from.x);
  return (
    from.y + Math.floor((2 * numerator - denominator) / (2 * denominator)) + 1
  );
}
