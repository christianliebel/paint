import type { Point } from '../models/point';
import type { PixelBlock } from './wide-line';

/**
 * The widest pen for outlines that is a square.
 */
const LARGEST_SQUARE_PEN = 5;

/**
 * The number of corners of a pen. A square pen has four of them, each listed
 * four times, so that both kinds of pens can be treated alike.
 */
const CORNER_COUNT = 16;

/**
 * The directions in which the four corners of a quarter of the many-cornered
 * pen lie, in degrees from the horizontal: a sixteenth of a turn apart.
 */
const CORNER_ANGLES = [11.25, 33.75, 56.25, 78.75];

/**
 * The corners of the pen that lie next to its left side and next to its top.
 */
const LEFT_CORNERS = [7, 8];
const TOP_CORNERS = [11, 12];

/**
 * Where the edge of a shape crosses a row of pixels, and whether it leads
 * down (1) or up (-1) there.
 */
interface Crossing {
  x: number;
  direction: number;
}

/**
 * Returns the pixels of an outline that is several pixels wide as Windows 95
 * Paint draws it for polygons and curves: straight pieces from each of the
 * given points to the next one and, if the outline is closed, from the last
 * point back to the first.
 *
 * Outlines are drawn with another pen than the lines of the Line tool: a
 * square up to five pixels, and from six pixels on a pen with sixteen corners
 * that comes close to a circle, see getPen().
 *
 * Windows 95 does not draw the pieces one by one. It fills a single shape
 * that follows the pen along all pieces, see getShape(), row by row, see
 * getRows(). That is why a corner of the outline can lack pixels that the end
 * of a line has, and why an outline can even have a dent of a pixel where two
 * pieces meet at a small angle.
 *
 * The result is checked against polygons, curves and straight pieces of
 * curves measured in Windows 95 with the line widths 2 to 18, 20 and 24, and
 * against the dots of pens of up to 150 pixels. It reproduces all of them
 * pixel by pixel.
 */
export function getWideOutline(
  points: Point[],
  lineWidth: number,
  isClosed = false,
): PixelBlock[] {
  // Windows 95 closes an outline by drawing on to its first point. There the
  // outline has two ends, not a corner.
  const path = isClosed ? [...points, ...points.slice(0, 1)] : points;
  const corners = path.filter(
    ({ x, y }, index) =>
      index === 0 || x !== path[index - 1].x || y !== path[index - 1].y,
  );
  if (corners.length === 0) {
    return [];
  }

  return getRows(getShape(corners, getPen(lineWidth)));
}

/**
 * Returns the sixteen corners of the pen around the point it rests on,
 * clockwise, starting to the right of that point, just below it.
 *
 * The corners of the pen for outlines of six pixels and more lie half the
 * line width away from the point and a sixteenth of a turn apart, each
 * rounded to whole pixels. That alone would not always make the pen as wide
 * as the line: a pen with an odd width cannot lie evenly around the point,
 * and the corners of a very wide pen are rounded inwards. So the corners next
 * to the left side and next to the top lie as much further out as it takes,
 * which is one pixel for the odd widths up to 53 pixels.
 *
 * The pen for thinner outlines is a square as wide as the outline. A pen with
 * an even width has no center pixel: it extends one pixel further to the top
 * and to the left.
 */
function getPen(lineWidth: number): Point[] {
  if (lineWidth <= LARGEST_SQUARE_PEN) {
    const before = lineWidth >> 1;
    const after = lineWidth - before;
    return [
      { x: after, y: after },
      { x: -before, y: after },
      { x: -before, y: -before },
      { x: after, y: -before },
    ].flatMap((corner) => new Array<Point>(CORNER_COUNT / 4).fill(corner));
  }

  const quarter = CORNER_ANGLES.map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return {
      x: Math.floor((lineWidth / 2) * Math.cos(angle) + 0.5),
      y: Math.floor((lineWidth / 2) * Math.sin(angle) + 0.5),
    };
  });
  const backwards = [...quarter].reverse();
  // The pen is always as wide and as high as the line. What the rounded
  // corners next to its right side and its bottom leave of that width, the
  // corners next to its left side and its top make up for.
  const shift = lineWidth - 2 * quarter[0].x;

  return [
    ...quarter,
    ...backwards.map(({ x, y }) => ({ x: -x, y })),
    ...quarter.map(({ x, y }) => ({ x: -x, y: -y })),
    ...backwards.map(({ x, y }) => ({ x, y: -y })),
  ].map(({ x, y }, corner) => ({
    x: LEFT_CORNERS.includes(corner) ? x - shift : x,
    y: TOP_CORNERS.includes(corner) ? y - shift : y,
  }));
}

/**
 * Returns the corners of the shape that Windows 95 fills for a pen that moves
 * along the given points, of which no two neighbors may be the same.
 *
 * The shape runs along the left side of the pieces from the first point to
 * the last, around the pen there, back along the right side and around the
 * pen at the first point. Each side of a piece leads from a corner of the pen
 * at its start to the same corner at its end, see getLeftCorner().
 *
 * Where two pieces meet, the shape follows the corners of the pen on the
 * outer side of the turn. On the inner side, it leads straight from one
 * piece's corner to that of the next piece. The two sides can cross there, so
 * the shape may overlap itself.
 */
function getShape(points: Point[], pen: Point[]): Point[] {
  if (points.length === 1) {
    return pen.map((corner) => move(points[0], corner));
  }

  const pieces = points.slice(1).map((to, index) => {
    const from = points[index];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return { from, to, dx, dy, corner: getLeftCorner(dx, dy) };
  });
  // The corners of the pen at a point, counted on from the given corner.
  const getCorners = (point: Point, corner: number, steps: number[]): Point[] =>
    steps.map((step) =>
      move(point, pen[(corner + step + CORNER_COUNT) % CORNER_COUNT]),
    );
  const getSide = (offset: number, isOuterIfClockwise: boolean): Point[] =>
    pieces.flatMap(({ from, to, dx, dy, corner }, index) => {
      const side = [
        ...getCorners(from, corner + offset, [0]),
        ...getCorners(to, corner + offset, [0]),
      ];
      const next = index + 1 < pieces.length ? pieces[index + 1] : undefined;
      // A piece that leads straight back counts as a turn to the right.
      const isClockwise = !next || dx * next.dy - dy * next.dx >= 0;
      if (!next || isClockwise !== isOuterIfClockwise) {
        return side;
      }

      const steps = (next.corner - corner + CORNER_COUNT) % CORNER_COUNT;
      const turn = isClockwise
        ? getSteps(steps - 1)
        : getSteps(steps && CORNER_COUNT - steps - 1).map((step) => -step);
      return [...side, ...getCorners(to, corner + offset, turn)];
    });

  const first = pieces[0];
  const last = pieces[pieces.length - 1];
  const opposite = CORNER_COUNT / 2;
  const around = getSteps(opposite - 1);
  return [
    ...getSide(0, true),
    ...getCorners(last.to, last.corner, around),
    ...getSide(opposite, false).reverse(),
    ...getCorners(first.from, first.corner + opposite, around),
  ];
}

function move(point: Point, by: Point): Point {
  return { x: point.x + by.x, y: point.y + by.y };
}

/**
 * Returns the whole numbers from 1 up to the given one.
 */
function getSteps(count: number): number[] {
  return Array.from({ length: Math.max(count, 0) }, (_, index) => index + 1);
}

/**
 * Returns which corner of the pen the left side of a piece begins at, as seen
 * in the direction the piece leads. Its right side begins at the opposite
 * corner.
 *
 * Measured in Windows 95: the corner changes where the piece is half as high
 * as wide, as high as wide, and twice as high as wide, whatever the size of
 * the pen. So the corner is not always the one that lies furthest to the left
 * of the piece, and the pen can reach beyond the side of a piece at its end.
 */
function getLeftCorner(dx: number, dy: number): number {
  if (dy < 0 || (dy === 0 && dx < 0)) {
    return (getLeftCorner(-dx, -dy) + CORNER_COUNT / 2) % CORNER_COUNT;
  }

  const width = Math.abs(dx);
  // How far the piece has turned away from the horizontal, in four steps. A
  // piece that is exactly half as high as wide still belongs to the flattest
  // step; one that is exactly as high or twice as high as wide already
  // belongs to the steeper one of its two steps.
  const steepness = [2 * dy > width, dy >= width, dy >= 2 * width].filter(
    Boolean,
  ).length;
  return dx >= 0 ? 12 + steepness : 3 - steepness;
}

/**
 * Returns the rows of pixels inside a shape with the given corners. The shape
 * may overlap itself; an area belongs to it however often it is enclosed,
 * unless the edges around it cancel each other out.
 *
 * In every row, the pixels from where an edge on the left crosses it up to,
 * but not including, where an edge on the right does are filled, see
 * getCrossings().
 */
function getRows(shape: Point[]): PixelBlock[] {
  const rows = new Map<number, Crossing[]>();
  shape.forEach((from, index) => {
    const to = shape[(index + 1) % shape.length];
    const direction = Math.sign(to.y - from.y);
    getCrossings(from, to).forEach((x, row) => {
      const y = Math.min(from.y, to.y) + row;
      const crossings = rows.get(y) ?? [];
      crossings.push({ x, direction });
      rows.set(y, crossings);
    });
  });

  return [...rows].flatMap(([y, crossings]) => {
    const sorted = [...crossings].sort((a, b) => a.x - b.x);
    let enclosed = 0;
    return sorted.flatMap(({ x, direction }, index) => {
      enclosed += direction;
      const next = index + 1 < sorted.length ? sorted[index + 1].x : x;
      const width = next - x;
      return enclosed !== 0 && width > 0 ? [{ x, y, width, height: 1 }] : [];
    });
  });
}

/**
 * Returns where the edge between two corners of a shape crosses the rows of
 * pixels, from the row of its upper corner down to the row above its lower
 * corner. A horizontal edge crosses no row.
 *
 * Windows 95 follows an edge that is at least as high as wide down its rows:
 * it crosses a row where it meets the row's upper edge, rounded to the nearest
 * pixel border (halfway between two borders: the right one).
 *
 * An edge that is wider than high passes several pixels in every row, like a
 * line of one pixel does. In the row of its upper corner, it counts as
 * crossing at that corner. In every other row, it counts as crossing at the
 * last of the pixels it passes there: the one in which it reaches the middle
 * of the row's height.
 */
function getCrossings(from: Point, to: Point): number[] {
  const [top, bottom] = from.y < to.y ? [from, to] : [to, from];
  const dx = bottom.x - top.x;
  const dy = bottom.y - top.y;
  const isSteep = Math.abs(dx) <= dy;

  return Array.from({ length: dy }, (_, row) => {
    if (isSteep) {
      return top.x + Math.floor((2 * row * dx + dy) / (2 * dy));
    }
    if (row === 0) {
      return top.x;
    }

    const reach = Math.ceil(((2 * row + 1) * Math.abs(dx)) / (2 * dy)) - 1;
    return top.x + Math.sign(dx) * reach;
  });
}
