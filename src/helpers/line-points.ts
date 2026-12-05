import type { Point } from '../models/point';

/**
 * Returns the pixels of a line that is one pixel wide as Windows 95 Paint
 * draws it between the two given points, both included.
 *
 * The line has one pixel per step along its longer side. The other coordinate
 * is rounded; an exact half goes towards the upper end of the line. The line
 * therefore consists of the same pixels whichever way it is dragged. The
 * result is checked against lines measured in Windows 95.
 */
export function getLinePoints(from: Point, to: Point): Point[] {
  const isDownwards = from.y < to.y || (from.y === to.y && from.x <= to.x);
  const [top, bottom] = isDownwards ? [from, to] : [to, from];
  const width = Math.abs(bottom.x - top.x);
  const height = bottom.y - top.y;
  const direction = Math.sign(bottom.x - top.x);
  const steps = Math.max(width, height);

  const points: Point[] = [];
  for (let step = 0; step <= steps; step++) {
    points.push(
      width >= height
        ? {
            x: top.x + direction * step,
            y: top.y + roundHalfDown(height * step, steps),
          }
        : {
            x: top.x + direction * roundHalfDown(width * step, steps),
            y: top.y + step,
          },
    );
  }
  return points;
}

/**
 * Divides two whole numbers and rounds the result to the nearest whole number.
 * An exact half is rounded down.
 */
function roundHalfDown(dividend: number, divisor: number): number {
  return divisor === 0
    ? 0
    : -Math.floor((divisor - 2 * dividend) / (2 * divisor));
}
