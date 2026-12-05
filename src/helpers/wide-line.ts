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
 * The measures of the pen that decide how far a line reaches: the number of
 * pixels before and after the pen's center pixel, which is the same from left
 * to right and from top to bottom, and the first and the last pixel of one of
 * its straight edges, counted from the center pixel.
 */
interface Pen {
  before: number;
  after: number;
  firstOfEdge: number;
  lastOfEdge: number;
}

/**
 * The shape of the pen. The Line tool of Windows 95 Paint draws with a round
 * pen, which has eight corners; the Polygon tool draws with a square pen.
 */
export type PenShape = 'round' | 'square';

/**
 * Returns the pixels of a line that is several pixels wide as Windows 95 Paint
 * draws it between the two given points.
 *
 * Windows 95 draws such a line from its upper end to its lower end, so the
 * line consists of the same pixels whichever way it is dragged. The pen moves
 * along a staircase: wherever the line advances in both directions at once,
 * the pen first moves down and then sideways. With the round pen, both ends
 * also get the dot that a click with the pen leaves.
 *
 * The result is checked against lines measured in Windows 95 for the line
 * widths 2 to 10 and 12, and against polygons with the line widths 2 to 5. It
 * reproduces them pixel by pixel, with one known exception: long lines that
 * are almost vertical or almost diagonal can differ from the original by
 * single pixels. Wider round pens have more corners in Windows 95, which this
 * function does not reproduce.
 */
export function getWideLine(
  from: Point,
  to: Point,
  lineWidth: number,
  penShape: PenShape = 'round',
): PixelBlock[] {
  const isDownwards = from.y < to.y || (from.y === to.y && from.x <= to.x);
  const [top, bottom] = isDownwards ? [from, to] : [to, from];
  const pen = getPen(lineWidth, penShape);
  // The square pen covers its dot on its way.
  const dot = penShape === 'round' ? getDot(lineWidth) : [];

  return [
    ...moveBlocks(dot, top),
    ...moveBlocks(getBody(bottom.x - top.x, bottom.y - top.y, pen), top),
    ...moveBlocks(dot, bottom),
  ];
}

function moveBlocks(blocks: PixelBlock[], { x, y }: Point): PixelBlock[] {
  return blocks.map((block) => ({ ...block, x: block.x + x, y: block.y + y }));
}

/**
 * Returns the dot that a click with the pen leaves, relative to the clicked
 * pixel. It has the shape of an ellipse with an outline of one pixel that is
 * as wide and as high as the pen. The dot of six pixels is the measured
 * exception: Windows 95 cuts its corners straight.
 */
function getDot(lineWidth: number): PixelBlock[] {
  const offset = lineWidth >> 1;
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
function getBody(dx: number, dy: number, pen: Pen): PixelBlock[] {
  if (dx === 0 && dy === 0) {
    // The pen does not move, but it paints where it is.
    return getFlatBody(0, 0, pen);
  }
  return Math.abs(dx) > dy
    ? getFlatBody(dx, dy, pen)
    : getSteepBody(dx, dy, pen);
}

/**
 * Returns the body of a line that is wider than high, as one block per column.
 * The pen moves down before it moves on to the next column, and it moves down
 * for the first time as soon as it leaves the first column.
 */
function getFlatBody(dx: number, dy: number, pen: Pen): PixelBlock[] {
  const direction = dx < 0 ? -1 : 1;
  const length = Math.abs(dx);
  // The columns are counted in the direction of the line, the pen is not.
  const [firstOfEdge, lastOfEdge] =
    direction < 0
      ? [-pen.lastOfEdge, -pen.firstOfEdge]
      : [pen.firstOfEdge, pen.lastOfEdge];
  const getRow = (column: number): number => {
    const step = Math.max(0, Math.min(length, column));
    const row = length
      ? Math.floor((2 * dy * step + length) / (2 * length))
      : 0;
    return dy > 0 && step > 0 ? Math.max(row, 1) : row;
  };

  const blocks: PixelBlock[] = [];
  for (let column = firstOfEdge; column <= length + lastOfEdge; column++) {
    const top = getRow(column - lastOfEdge) - pen.before;
    const bottom = getRow(column + 1 - firstOfEdge) + pen.after;
    blocks.push({
      x: direction * column,
      y: top,
      width: 1,
      height: bottom - top + 1,
    });
  }
  return blocks;
}

/**
 * Returns the body of a line that is at least as high as wide, as one block
 * per row. The pen moves down to the next row before it moves sideways. Where
 * the line passes exactly between two columns, the pen is in the right one.
 */
function getSteepBody(dx: number, dy: number, pen: Pen): PixelBlock[] {
  const getColumn = (row: number): number => {
    const step = Math.max(0, Math.min(dy, row));
    return Math.floor((2 * dx * step + dy) / (2 * dy));
  };

  const blocks: PixelBlock[] = [];
  for (let row = pen.firstOfEdge; row <= dy + pen.lastOfEdge; row++) {
    const columns = [
      getColumn(row - 1 - pen.lastOfEdge),
      getColumn(row - pen.firstOfEdge),
    ];
    const left = Math.min(...columns) - pen.before;
    const right = Math.max(...columns) + pen.after;
    blocks.push({ x: left, y: row, width: right - left + 1, height: 1 });
  }
  return blocks;
}

/**
 * Returns the measures of the pen of the given width. The round pen is an
 * octagon: a square whose corners are cut off by a third of its width. A pen
 * with an even width has no center pixel: it extends one pixel further to the
 * top and to the left.
 */
function getPen(lineWidth: number, penShape: PenShape): Pen {
  const before = lineWidth >> 1;
  const after = lineWidth - 1 - before;
  const cut = penShape === 'round' ? Math.floor((lineWidth + 1) / 3) : 0;
  const edge = lineWidth - 2 * cut;
  const firstOfEdge = -Math.floor(edge / 2);

  return { before, after, firstOfEdge, lastOfEdge: firstOfEdge + edge - 1 };
}
