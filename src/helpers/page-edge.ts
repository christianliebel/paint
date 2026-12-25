import type { Point } from '../models/point';
import type { Size } from '../models/size';

/**
 * The part of the page that stands for the screen of Windows 95: the page,
 * from (0, 0), or on a page that embeds the application, from the given
 * first column and row, the part of the view that the application takes for
 * a drag, see getAppRoom(), and the application's whole box for keeping a
 * window where it can be reached, see getWindowRoom().
 */
export type PageRoom = Size & Partial<Point>;

/**
 * Returns where the pointer is taken to be while something is dragged: at
 * the given place, but never beyond the page's first and last pixel, or
 * those of the room that stands for it.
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
export function stopAtPageEdge({ x, y }: Point, page: PageRoom): Point {
  const left = page.x ?? 0;
  const top = page.y ?? 0;
  return {
    x: Math.min(Math.max(x, left), left + page.width - 1),
    y: Math.min(Math.max(y, top), top + page.height - 1),
  };
}
