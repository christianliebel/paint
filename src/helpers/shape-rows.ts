import type { Point } from '../models/point';
import type { PixelBlock } from './wide-line';

/**
 * Where the edge of a shape crosses a row of pixels, and whether it leads
 * down (1) or up (-1) there.
 */
interface Crossing {
  x: number;
  direction: number;
}

/**
 * Which areas of a shape that overlaps itself belong to it: with "nonzero",
 * an area belongs to it however often it is enclosed, unless the edges
 * around it cancel each other out; with "evenodd", only an area that is
 * enclosed an odd number of times does.
 */
export type FillRule = 'nonzero' | 'evenodd';

/**
 * Returns the rows of pixels inside a shape with the given corners. The shape
 * may overlap itself, see FillRule.
 *
 * In every row, the pixels from where an edge on the left crosses it up to,
 * but not including, where an edge on the right does are filled, see
 * getCrossings().
 *
 * Windows 95 Paint fills the wide outlines of the Polygon and the Curve tool
 * with the nonzero rule, and the area of the Free-Form Select tool with the
 * evenodd rule.
 */
export function getShapeRows(
  shape: Point[],
  fillRule: FillRule = 'nonzero',
): PixelBlock[] {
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
      const isInside =
        fillRule === 'evenodd' ? enclosed % 2 !== 0 : enclosed !== 0;
      return isInside && width > 0 ? [{ x, y, width, height: 1 }] : [];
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
