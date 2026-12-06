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
 * The two points of the pen between which the body of a line lies.
 */
interface Sides {
  left: Point;
  right: Point;
}

/**
 * The first and the last pixel, or point, of a row.
 */
interface Row {
  left: number;
  right: number;
}

/**
 * Windows 95 compares the points of the pen in tenths of a pixel.
 */
const CORNER_PRECISION = 10;

/**
 * Returns the pixels of a line that is several pixels wide as the Line tool
 * of Windows 95 Paint draws it between the two given points. The outlines of
 * polygons and curves are drawn in another way, see getWideOutline().
 *
 * Windows 95 draws such a line from its upper end to its lower end, so the
 * line consists of the same pixels whichever way it is dragged. Where the pen
 * rests, at both ends of the line, it leaves its dot. In between, the line is
 * the area between two parallels to it, each through a point of a round pen
 * that fills a box as wide and as high as the line width, see getPen().
 *
 * Windows 95 does not always pick the two points that lie furthest to the
 * left and to the right of the line, see getSides(). That is why some lines
 * are a little thinner than their neighbors.
 *
 * The result reproduces the original pixel by pixel. It is checked against
 * lines measured in Windows 95 for the line widths 2 to 20, 24 and 30.
 */
export function getWideLine(
  from: Point,
  to: Point,
  lineWidth: number,
): PixelBlock[] {
  const isDownwards = from.y < to.y || (from.y === to.y && from.x <= to.x);
  const [top, bottom] = isDownwards ? [from, to] : [to, from];
  const tip = getTip(lineWidth);

  return [
    ...moveBlocks(tip, top),
    ...moveBlocks(getBody(bottom.x - top.x, bottom.y - top.y, lineWidth), top),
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
 * The round brush of the Brush tool leaves the same dot.
 */
export function getTip(lineWidth: number): PixelBlock[] {
  const offset = lineWidth >> 1;
  return getDot(lineWidth).map(({ left, right }, y) => ({
    x: left - offset,
    y: y - offset,
    width: right - left + 1,
    height: 1,
  }));
}

/**
 * Returns the rows of the dot of a click with the given line width: the first
 * and the last pixel of every row.
 *
 * The dot has the shape of an ellipse with an outline of one pixel that is as
 * wide and as high as the line. The dot of six pixels is the measured
 * exception: Windows 95 cuts its corners straight. The dot of one pixel is
 * that pixel.
 */
function getDot(lineWidth: number): Row[] {
  if (lineWidth === 1) {
    return [{ left: 0, right: 0 }];
  }

  return lineWidth === 6
    ? [2, 1, 0, 0, 1, 2].map((left) => ({ left, right: 5 - left }))
    : getEllipseOutline(lineWidth, lineWidth, 1).map((runs) => ({
        left: runs[0].left,
        right: runs[runs.length - 1].right,
      }));
}

/**
 * Returns the pen that the sides of a line begin at: for every height in the
 * box of the pen, from its upper edge (0) to its lower edge (the line width),
 * the leftmost and the rightmost point of the pen.
 *
 * Measured in Windows 95: the pen is a circle of points on the corners of the
 * pixels, one point more across than the line is wide. These points lie like
 * the pixels of the dot of the next larger line width. Up to 12 pixels they
 * form an octagon: a square whose corners are cut off by a third of its
 * width. Wider pens have more corners, and dents between them.
 */
function getPen(lineWidth: number): Row[] {
  return getDot(lineWidth + 1);
}

/**
 * Returns what the pen paints on its way from the upper end of the line to
 * the lower end, which is the given distance away. The pixels are relative to
 * the upper end.
 */
function getBody(dx: number, dy: number, lineWidth: number): PixelBlock[] {
  if (dx === 0 && dy === 0) {
    return [];
  }

  const sides = getSides(dx, dy, lineWidth);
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
 * Returns the two points of the pen at which the sides of the body begin, in
 * the box of the pen: (0, 0) is its top-left corner.
 *
 * Windows 95 looks for each of them from the top of the pen downwards and
 * stops as soon as the pen's point of the next row no longer lies further
 * out, to the left for one side and to the right for the other. Rows whose
 * points lie equally far out do not end the search; of them, the upper one is
 * taken. How far out a point lies is compared in tenths of a pixel, see
 * getPosition().
 *
 * For a pen without dents, this finds the point furthest out. At a dent of a
 * wider pen the search ends early, so the line gets thinner than the pen.
 */
function getSides(dx: number, dy: number, lineWidth: number): Sides {
  const pen = getPen(lineWidth);
  if (dy === 0) {
    // A horizontal line moves sideways without end: the lowest point of the
    // pen lies furthest to the left, the highest furthest to the right.
    return {
      left: { x: pen[lineWidth].left, y: lineWidth },
      right: { x: pen[0].right, y: 0 },
    };
  }

  const find = (side: keyof Row, direction: number): Point => {
    const positions = pen.map(
      (row, y) => direction * getPosition({ x: row[side], y }, dx, dy),
    );
    // The first row whose successor lies less far out ends the search.
    const end = positions.findIndex(
      (position, y) => y + 1 < positions.length && positions[y + 1] < position,
    );
    const searched = end < 0 ? positions : positions.slice(0, end + 1);
    const y = searched.indexOf(Math.max(...searched));
    return { x: pen[y][side], y };
  };

  return { left: find('left', -1), right: find('right', 1) };
}

/**
 * Returns how far to the right a point of the pen lies as seen from a line
 * that leads downwards: its horizontal position, minus the distance the line
 * moves sideways from the top of the pen's box down to the height of the
 * point.
 *
 * Windows 95 cuts the sideways distance off to tenths of a pixel. Several
 * points of the pen can then lie equally far out for a line that runs almost
 * along a side of the pen.
 */
function getPosition(point: Point, dx: number, dy: number): number {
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
