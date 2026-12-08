import type { Point } from '../models/point';
import { getShapeRows } from './shape-rows';

/**
 * Two squares that overlap, drawn the same way round: the corners of the
 * first one from (0, 0) to (4, 4), then those of the second one from (2, 2)
 * to (6, 6).
 */
const SQUARES: Point[] = [
  [0, 0],
  [4, 0],
  [4, 4],
  [0, 4],
  [0, 0],
  [2, 2],
  [6, 2],
  [6, 6],
  [2, 6],
  [2, 2],
].map(([x, y]) => ({ x, y }));

describe('getShapeRows', () => {
  test.each<[string, 'nonzero' | 'evenodd' | undefined, number[]]>([
    ['the nonzero rule by default', undefined, [4, 4, 6, 6, 4, 4]],
    ['the nonzero rule', 'nonzero', [4, 4, 6, 6, 4, 4]],
    // What both squares share is enclosed twice.
    ['the evenodd rule', 'evenodd', [4, 4, 4, 4, 4, 4]],
  ])('fills the rows with %s', (_rule, fillRule, widths) => {
    const rows = getShapeRows(SQUARES, fillRule);

    const widthByRow = new Map<number, number>();
    rows.forEach(({ y, width }) =>
      widthByRow.set(y, (widthByRow.get(y) ?? 0) + width),
    );
    expect([...widthByRow.keys()].sort((a, b) => a - b)).toEqual([
      0, 1, 2, 3, 4, 5,
    ]);
    expect([0, 1, 2, 3, 4, 5].map((y) => widthByRow.get(y))).toEqual(widths);
  });
});
