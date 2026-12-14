import type { Point } from '../models/point';
import type { Size } from '../models/size';

/**
 * Returns where the pointer is taken to be while something is dragged: at
 * the given place, but never beyond the page's first and last pixel.
 *
 * Measured in Windows 95 Paint: the pointer stops on the screen's last
 * pixel, column 799 of 800.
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
