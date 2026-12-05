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
 * The two points of the pen's outline between which the body of a line lies.
 */
interface Sides {
  left: Point;
  right: Point;
}

/**
 * A pen as the lines need it.
 */
interface Pen {
  /**
   * The width and the height of the box that holds the pen's outline.
   */
  size: number;
  /**
   * How many pixels the box starts above and to the left of the pixel the pen
   * rests on.
   */
  offset: number;
  /**
   * What the pen leaves where it rests, relative to the pixel it rests on.
   */
  tip: PixelBlock[];
  /**
   * Returns what the pen leaves at the upper and at the lower end of a line
   * that leads the given distance from its upper end, each relative to the
   * pixel the pen rests on there.
   */
  getTips(dx: number, dy: number): [upper: PixelBlock[], lower: PixelBlock[]];
  /**
   * Returns the two points of the outline, in the box of the pen, at which
   * the sides of the body begin for a line that leads the given distance to
   * its lower end.
   */
  getSides(dx: number, dy: number): Sides;
}

/**
 * Windows 95 compares the corners of the round pen in tenths of a pixel.
 */
const CORNER_PRECISION = 10;

/**
 * The widest pen for outlines that is a square.
 */
const LARGEST_SQUARE_PEN = 5;

/**
 * The directions in which the four corners of a quarter of the many-cornered
 * pen lie, in degrees from the horizontal: a sixteenth of a turn apart.
 */
const CORNER_ANGLES = [78.75, 56.25, 33.75, 11.25];

/**
 * Returns the pixels of a line that is several pixels wide as the Line tool
 * of Windows 95 Paint draws it between the two given points.
 *
 * Windows 95 draws such a line from its upper end to its lower end, so the
 * line consists of the same pixels whichever way it is dragged. Where the pen
 * rests, at both ends of the line, it leaves its dot. In between, the line is
 * the area between two parallels to it through two points of the pen's
 * outline.
 *
 * The pen of the Line tool is round: an octagon in a box that is as wide and
 * as high as the line width, a square whose corners are cut off by a third of
 * its width. The sides of the line begin at the points of the pen that lie
 * furthest to the left and furthest to the right of the line. Windows 95
 * picks them less exactly than for the square pen of outlines, see
 * getPosition(). That is why some lines that are almost vertical or almost
 * diagonal are a little thinner than their neighbors.
 *
 * The result reproduces the original pixel by pixel. It is checked against
 * lines measured in Windows 95 for the line widths 2 to 10 and 12. Wider
 * round pens have more corners in Windows 95, which this function does not
 * reproduce.
 */
export function getWideLine(
  from: Point,
  to: Point,
  lineWidth: number,
): PixelBlock[] {
  const { start, body, end } = getPiece(from, to, getRoundPen(lineWidth));
  return [...start, ...body, ...end];
}

/**
 * Returns the pixels of an outline that is several pixels wide as Windows 95
 * Paint draws it for polygons and curves: straight pieces from each of the
 * given points to the next one and, if the outline is closed, from the last
 * point back to the first.
 *
 * Outlines are drawn with another pen than the lines of the Line tool: a
 * square up to five pixels, and from six pixels on a pen with sixteen corners
 * that comes close to a circle, see getManyCorneredPen(). Each piece is drawn
 * like a line of the Line tool, between two points of that pen's outline.
 *
 * Where two pieces meet, the pen does not leave its whole dot: of what each of
 * the two pieces would leave there as a line of its own, only the pixels both
 * have in common are painted. For the square pen this makes no difference.
 * The many-cornered pen leaves only a part of its dot at the end of a line,
 * so a corner of an outline can lack pixels that the end of a line has.
 *
 * The result is checked against polygons, curves and straight pieces of
 * curves measured in Windows 95 with the line widths 2 to 12, 14 and 16. The
 * straight pieces and the polygons are reproduced pixel by pixel, and so are
 * the curves of most widths. Some curves of 9, 11 and 14 pixels differ from
 * the original by single pixels where two short pieces meet.
 */
export function getWideOutline(
  points: Point[],
  lineWidth: number,
  isClosed = false,
): PixelBlock[] {
  const pen =
    lineWidth > LARGEST_SQUARE_PEN
      ? getManyCorneredPen(lineWidth)
      : getSquarePen(lineWidth);
  const ends = isClosed ? [...points.slice(1), points[0]] : points.slice(1);
  const pieces = ends.map((to, index) => getPiece(points[index], to, pen));

  return pieces.flatMap((piece, index) => {
    const next = pieces[index + 1] ?? (isClosed ? pieces[0] : undefined);
    return [
      ...(index === 0 && !isClosed ? piece.start : []),
      ...piece.body,
      ...(next ? getCommonBlocks(piece.end, next.start) : piece.end),
    ];
  });
}

/**
 * A straight piece of a line: its body, and what the pen leaves at its start
 * and at its end if the piece is a line of its own.
 */
interface Piece {
  start: PixelBlock[];
  body: PixelBlock[];
  end: PixelBlock[];
}

function getPiece(from: Point, to: Point, pen: Pen): Piece {
  const isDownwards = from.y < to.y || (from.y === to.y && from.x <= to.x);
  const [top, bottom] = isDownwards ? [from, to] : [to, from];
  const dx = bottom.x - top.x;
  const dy = bottom.y - top.y;
  const [upperTip, lowerTip] = pen.getTips(dx, dy);
  const upper = moveBlocks(upperTip, top);
  const lower = moveBlocks(lowerTip, bottom);

  return {
    start: isDownwards ? upper : lower,
    // A piece without length is the dot of the pen.
    body: dx === 0 && dy === 0 ? upper : moveBlocks(getBody(dx, dy, pen), top),
    end: isDownwards ? lower : upper,
  };
}

/**
 * Returns the pixels that both lists of blocks cover.
 */
function getCommonBlocks(
  blocks: PixelBlock[],
  others: PixelBlock[],
): PixelBlock[] {
  return blocks.flatMap((block) =>
    others.flatMap((other) => {
      const x = Math.max(block.x, other.x);
      const y = Math.max(block.y, other.y);
      const width = Math.min(block.x + block.width, other.x + other.width) - x;
      const height =
        Math.min(block.y + block.height, other.y + other.height) - y;
      return width > 0 && height > 0 ? [{ x, y, width, height }] : [];
    }),
  );
}

function moveBlocks(blocks: PixelBlock[], { x, y }: Point): PixelBlock[] {
  return blocks.map((block) => ({ ...block, x: block.x + x, y: block.y + y }));
}

/**
 * Returns the pen of the Line tool. A pen with an even width has no center
 * pixel: it extends one pixel further to the top and to the left.
 *
 * Where it rests, the pen leaves the dot of a click. It has the shape of an
 * ellipse with an outline of one pixel that is as wide and as high as the pen.
 * The dot of six pixels is the measured exception: Windows 95 cuts its corners
 * straight.
 */
function getRoundPen(lineWidth: number): Pen {
  const offset = lineWidth >> 1;
  const rows =
    lineWidth === 6
      ? [2, 1, 0, 0, 1, 2].map((left) => ({ left, right: 5 - left }))
      : getEllipseOutline(lineWidth, lineWidth, 1).map((runs) => ({
          left: runs[0].left,
          right: runs[runs.length - 1].right,
        }));
  const outline = getOutline(lineWidth, Math.floor((lineWidth + 1) / 3));

  const tip = rows.map(({ left, right }, y) => ({
    x: left - offset,
    y: y - offset,
    width: right - left + 1,
    height: 1,
  }));

  return {
    size: lineWidth,
    offset,
    tip,
    getTips: () => [tip, tip],
    getSides: (dx, dy) =>
      getFurthestPoints(outline, (point) =>
        getPosition(point, dx, dy, lineWidth, CORNER_PRECISION),
      ),
  };
}

/**
 * Returns the pen for outlines of up to five pixels: a square, which is also
 * what it leaves where it rests.
 */
function getSquarePen(lineWidth: number): Pen {
  const offset = lineWidth >> 1;
  const outline = getOutline(lineWidth, 0);

  const tip = [{ x: -offset, y: -offset, width: lineWidth, height: lineWidth }];

  return {
    size: lineWidth,
    offset,
    tip,
    getTips: () => [tip, tip],
    getSides: (dx, dy) =>
      getFurthestPoints(outline, (point) =>
        getPosition(point, dx, dy, lineWidth),
      ),
  };
}

/**
 * Returns the pen for outlines of six pixels and more.
 *
 * Its sixteen corners lie around the point the pen rests on, as far away as
 * half the line width (rounded up) and a sixteenth of a turn apart, each
 * rounded to whole pixels. Where it rests, the pen leaves the rows of pixels
 * between its edges, see getRows(). A pen with an odd width is the next wider
 * one without its last column and its last row.
 *
 * The sides of a line begin at two opposite corners. Which ones only depends
 * on the direction of the line, see getCornerIndex().
 *
 * At the ends of a line, Windows 95 does not paint the whole pen. Counted in
 * columns for a line that is wider than high, and in rows for other lines, it
 * paints the pen at the upper end only before the corner where the second
 * side of the line begins, and at the lower end only from the corner on where
 * the first side arrives. What lies between the corners is left to the body
 * of the line. The body reaches nearly all of it: it misses one pixel of the
 * pen of nine pixels and, for lines half or twice as high as wide, up to two
 * of the pen of fourteen pixels.
 */
function getManyCorneredPen(lineWidth: number): Pen {
  const radius = (lineWidth + 1) >> 1;
  // The pen of an odd width ends one pixel earlier to the right and below.
  const limit = radius - (lineWidth % 2);
  const quarter = CORNER_ANGLES.map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return {
      x: Math.floor(radius * Math.cos(angle) + 0.5),
      y: Math.floor(radius * Math.sin(angle) + 0.5),
    };
  });
  // The corners clockwise, from the one to the right of the top.
  const backwards = [...quarter].reverse();
  const corners: Point[] = [
    ...quarter.map(({ x, y }) => ({ x, y: -y })),
    ...backwards.map(({ x, y }) => ({ x, y })),
    ...quarter.map(({ x, y }) => ({ x: -x, y })),
    ...backwards.map(({ x, y }) => ({ x: -x, y: -y })),
  ];
  const toBox = ({ x, y }: Point): Point => ({
    x: Math.min(x, limit) + radius,
    y: Math.min(y, limit) + radius,
  });
  const getSides = (dx: number, dy: number): Sides => {
    const { x, y } = quarter[getCornerIndex(dx, dy)];
    // The upper corner lies on the side the line leads away from.
    const [left, right] =
      dx >= 0
        ? [
            { x: -x, y },
            { x, y: -y },
          ]
        : [
            { x: -x, y: -y },
            { x, y },
          ];
    return { left: toBox(left), right: toBox(right) };
  };
  const tip = clipRows(
    getRows(corners).filter(({ y }) => y < limit),
    -radius,
    limit,
  );

  return {
    size: 2 * radius,
    offset: radius,
    tip,
    getTips: (dx, dy) => {
      if (dx === 0 && dy === 0) {
        return [tip, tip];
      }

      const { left, right } = getSides(dx, dy);
      if (Math.abs(dx) <= dy) {
        const upperCorner = Math.min(left.y, right.y) - radius;
        const lowerCorner = Math.max(left.y, right.y) - radius;
        return [
          tip.filter(({ y }) => y < lowerCorner),
          tip.filter(({ y }) => y >= upperCorner),
        ];
      }

      const before = clipRows(tip, -radius, right.x - radius);
      const after = clipRows(tip, left.x - radius, limit);
      return dx > 0 ? [before, after] : [after, before];
    },
    getSides,
  };
}

/**
 * Returns the part of the given rows that lies in the columns from the first
 * one given up to, but not including, the second one.
 */
function clipRows(rows: PixelBlock[], from: number, to: number): PixelBlock[] {
  return rows.flatMap((row) => {
    const x = Math.max(row.x, from);
    const width = Math.min(row.x + row.width, to) - x;
    return width > 0 ? [{ ...row, x, width }] : [];
  });
}

/**
 * Returns which corner of a quarter of the many-cornered pen the side of a
 * line begins at: 0 for the corner next to the top of the pen, 3 for the one
 * next to its side.
 *
 * Measured in Windows 95: the corner changes where the line is half as high
 * as wide, as high as wide, and twice as high as wide, whatever the size of
 * the pen. A line with exactly one of the first two slopes still takes the
 * corner nearer to the top.
 */
function getCornerIndex(dx: number, dy: number): number {
  const width = Math.abs(dx);
  if (2 * dy <= width) {
    return 0;
  }
  if (dy <= width) {
    return 1;
  }
  return dy < 2 * width ? 2 : 3;
}

/**
 * Returns the rows of pixels inside the outline with the given corners, which
 * must not have dents. Windows 95 looks at the upper edge of every row: the
 * row reaches from where the outline's left edge crosses it up to, but not
 * including, where its right edge does. A crossing between two pixels counts
 * for the nearer pixel border. The lowest corners get no row.
 */
function getRows(corners: Point[]): PixelBlock[] {
  const rows = corners.map(({ y }) => y);
  const blocks: PixelBlock[] = [];
  for (let y = Math.min(...rows); y < Math.max(...rows); y++) {
    const columns = corners.flatMap((corner, index) =>
      getColumnsFrom(corner, corners[(index + 1) % corners.length], y),
    );
    const first = Math.min(...columns);
    blocks.push({
      x: first,
      y,
      width: Math.max(...columns) - first,
      height: 1,
    });
  }
  return blocks;
}

/**
 * Returns the pixel border nearest to where the edge between two corners
 * crosses the given height; halfway between two borders it is the right one.
 * A horizontal edge at that height yields the borders of both its ends; an
 * edge that does not reach the height yields nothing.
 */
function getColumnsFrom(from: Point, to: Point, y: number): number[] {
  if (y < Math.min(from.y, to.y) || y > Math.max(from.y, to.y)) {
    return [];
  }
  if (from.y === to.y) {
    return [from.x, to.x];
  }

  // The edge crosses the height at from.x + numerator / denominator.
  const sign = Math.sign(to.y - from.y);
  const numerator = sign * (to.x - from.x) * (y - from.y);
  const denominator = sign * (to.y - from.y);
  return [
    from.x + Math.floor((2 * numerator + denominator) / (2 * denominator)),
  ];
}

/**
 * Returns what the pen paints on its way from the upper end of the line to
 * the lower end, which is the given distance away. The pixels are relative to
 * the upper end.
 */
function getBody(dx: number, dy: number, pen: Pen): PixelBlock[] {
  if (dx === 0 && dy === 0) {
    return [];
  }

  const sides = pen.getSides(dx, dy);
  const blocks =
    Math.abs(dx) > dy
      ? getFlatBody(dx, dy, pen.size, sides)
      : getSteepBody(dx, dy, sides);
  return moveBlocks(blocks, { x: -pen.offset, y: -pen.offset });
}

/**
 * Returns the whole-numbered points on the outline of a pen with eight
 * corners, in the box of the pen: (0, 0) is its top-left corner. The outline
 * is a square of the given size whose corners are cut off by the given
 * number of pixels.
 */
function getOutline(size: number, cut: number): Point[] {
  const far = size - cut;
  const corners: Point[] = [
    { x: cut, y: 0 },
    { x: far, y: 0 },
    { x: size, y: cut },
    { x: size, y: far },
    { x: far, y: size },
    { x: cut, y: size },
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
 * Returns the two points of an outline at which the sides of the body begin:
 * the one that lies furthest to the left of the line and the one that lies
 * furthest to the right, by the given measure. Among points that lie equally
 * far out, the upper one is taken.
 */
function getFurthestPoints(
  outline: Point[],
  getPositionOf: (point: Point) => number,
): Sides {
  const candidates = outline.map((point) => ({
    point,
    position: getPositionOf(point),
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
 * Without a precision, the positions are exact (in units that depend on the
 * line); this is how Windows 95 treats the square pen. For the round pen, it
 * cuts the sideways distance off to tenths of a pixel, the given precision.
 * Several neighboring points of the pen can then lie equally far out for a
 * line that runs almost along a side of the pen.
 */
function getPosition(
  point: Point,
  dx: number,
  dy: number,
  size: number,
  precision?: number,
): number {
  if (dy === 0) {
    // A horizontal line moves sideways without end: the lowest point of the
    // pen lies furthest to the left, the highest furthest to the right.
    return point.x - point.y * (2 * size + 1);
  }
  if (precision === undefined) {
    return point.x * dy - point.y * dx;
  }

  const distance = Math.floor((precision * point.y * Math.abs(dx)) / dy);
  return precision * point.x - Math.sign(dx) * distance;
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
  size: number,
  sides: Sides,
): PixelBlock[] {
  const length = Math.abs(dx);
  const isMirrored = dx < 0;
  // The columns are counted in the direction of the line.
  const mirror = ({ x, y }: Point): Point =>
    isMirrored ? { x: size - x, y } : { x, y };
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
      x: isMirrored ? size - edge : edge - 1,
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
