import type { Point } from '../models/point';
import { parseRows, readFixture } from '../testing/fixtures';
import { getDragOutline } from './drag-outline';

/**
 * Returns a point given as "<x>,<y>".
 */
function parsePoint(text: string): Point {
  const [x, y] = text.split(',').map(Number);
  return { x, y };
}

/**
 * Outlines measured in Windows 95 Paint while a box for a text was dragged:
 * the press, the pointer, the first pixel of the rows, and the rows, two
 * pixels beyond the box on every side.
 */
const measured = readFixture('win95-drag-outline.txt').map(
  ([press, pointer, corner, rows]): [Point, Point, Point, string[]] => [
    parsePoint(press),
    parsePoint(pointer),
    parsePoint(corner),
    parseRows(rows),
  ],
);

/**
 * Draws the outline as rows of the given size, from the given pixel on.
 */
function draw(
  outline: Point[],
  { x: left, y: top }: Point,
  width: number,
  height: number,
): string[] {
  const rows = Array.from({ length: height }, () => [...'.'.repeat(width)]);
  for (const { x, y } of outline) {
    rows[y - top][x - left] = '#';
  }
  return rows.map((row) => row.join(''));
}

/**
 * Hides the pixels that were not seen in the measured rows.
 */
function maskUnseen(rows: string[], seen: string[]): string[] {
  return rows.map((row, y) =>
    [...row].map((pixel, x) => (seen[y][x] === '?' ? '?' : pixel)).join(''),
  );
}

describe('getDragOutline', () => {
  test.each(measured)(
    'inverts the pixels Windows 95 inverts for a drag from %o to %o',
    (press, pointer, corner, rows) => {
      const drawn = draw(
        getDragOutline(press, pointer),
        corner,
        rows[0].length,
        rows.length,
      );
      expect(maskUnseen(drawn, rows)).toEqual(rows);
    },
  );

  test('shows the same outline whichever corner the drag begins at', () => {
    const sort = (points: Point[]): string[] =>
      points.map(({ x, y }) => `${x},${y}`).sort((a, b) => a.localeCompare(b));
    expect(sort(getDragOutline({ x: 7, y: 30 }, { x: 40, y: 3 }))).toEqual(
      sort(getDragOutline({ x: 40, y: 3 }, { x: 7, y: 30 })),
    );
  });
});
