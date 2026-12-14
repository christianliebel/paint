import type { Point } from '../models/point';
import type { Size } from '../models/size';

/**
 * Returns where the pointer is taken to be while something is dragged: at
 * the given place, but never beyond the page's first and last pixel.
 *
 * Measured in Windows 95: the pointer stops on the screen's last pixel.
 * Moved from (600, 400) by (400, 300) and back by (-50, -50), it was at
 * (749, 549) of the screen of 800 by 600 pixels, so it had stopped at
 * (799, 599); moved past the upper left corner and back by (30, 40), it was
 * at (30, 40).
 *
 * The application's own rule, not measured: on the screen of Windows 95 the
 * pointer stops at the screen's edge, in a browser it can leave the page,
 * and a window dragged after it could not be reached again.
 */
export function stopAtPageEdge({ x, y }: Point, page: Size): Point {
  return {
    x: Math.min(Math.max(x, 0), page.width - 1),
    y: Math.min(Math.max(y, 0), page.height - 1),
  };
}
