import type { Point } from '../models/point';

/**
 * The direction that a stroke is locked to: horizontal, vertical or one of
 * the two diagonals, which either falls or rises towards the right.
 */
export type StrokeLock = 'horizontal' | 'vertical' | 'falling' | 'rising';

/**
 * Returns the direction that a stroke is locked to when the pointer has moved
 * away from the point that the stroke has reached.
 *
 * Measured in Windows 95 Paint with the Pencil and the Shift key: the stroke
 * is horizontal if the pointer has only moved sideways, vertical if it has
 * only moved up or down, and diagonal otherwise, however flat or steep the
 * move is.
 */
export function getStrokeLock(reached: Point, pointer: Point): StrokeLock {
  const width = pointer.x - reached.x;
  const height = pointer.y - reached.y;
  if (height === 0) {
    return 'horizontal';
  }
  if (width === 0) {
    return 'vertical';
  }
  return width > 0 === height > 0 ? 'falling' : 'rising';
}

/**
 * Returns the point that a locked stroke goes to from the point it has
 * reached when the pointer is at the given position.
 *
 * Measured in Windows 95 Paint: a horizontal stroke follows the pointer
 * sideways, a vertical one up and down. A diagonal stroke advances by the
 * smaller of the two distances between the point it has reached and the
 * pointer. It goes towards the left end of its diagonal only if the pointer
 * lies in the quarter of that end: to the upper left of the point for a
 * falling diagonal, to the lower left for a rising one. From everywhere else,
 * it goes towards the right end.
 */
export function followStrokeLock(
  lock: StrokeLock,
  reached: Point,
  pointer: Point,
): Point {
  const width = pointer.x - reached.x;
  const height = pointer.y - reached.y;
  const step = Math.min(Math.abs(width), Math.abs(height));
  switch (lock) {
    case 'horizontal':
      return { x: pointer.x, y: reached.y };
    case 'vertical':
      return { x: reached.x, y: pointer.y };
    case 'falling':
      return width < 0 && height < 0
        ? { x: reached.x - step, y: reached.y - step }
        : { x: reached.x + step, y: reached.y + step };
    case 'rising':
      return width < 0 && height > 0
        ? { x: reached.x - step, y: reached.y + step }
        : { x: reached.x + step, y: reached.y - step };
  }
}
