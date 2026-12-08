import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';

/**
 * What a selection tool asks for when it opens the menu of a selection: the
 * pixel of the picture whose upper left corner the menu's corner lies at, and
 * whether the button that opened it is still held.
 */
export interface SelectionMenuRequest {
  point: Point;
  onPress: boolean;
}

/**
 * Returns the pixel where the menu opens after the Free-Form Select tool has
 * selected an area with the right button: the last pixel of the box of its
 * frame.
 *
 * Measured in Windows 95 Paint: the menu opens at the pixel one right of and
 * below the largest x and y of the corners of the path, at 100 % and at
 * 400 %. The box of the frame reaches one pixel further than the corners on
 * every side, so that is its last pixel.
 */
export function getAreaMenuPoint({ x, y, width, height }: Box): Point {
  return { x: x + width - 1, y: y + height - 1 };
}

/**
 * Returns where the menu lies on the screen when its corner is meant to be
 * at the given place, so that it can be seen as a whole on a screen of the
 * given size.
 *
 * Measured in Windows 95 Paint: a menu that would reach beyond the right
 * edge of the screen opens to the left of that place instead, its right
 * border on the pixel before it. One that would reach beyond the lower edge
 * is pushed up until it ends at the last row of the screen.
 *
 * Not measured: a menu that fits neither way, which is pushed to the left
 * or the upper edge here, and a place beyond the edge of the screen. The
 * pointer cannot get there in Windows 95, but it can leave the window of a
 * browser while a button is held. The menu is pushed back then until it
 * shows as a whole.
 */
export function keepMenuOnScreen(
  { x, y }: Point,
  { width, height }: Size,
  screen: Size,
): Point {
  const left = x + width > screen.width ? x - width : x;
  const top = y + height > screen.height ? screen.height - height : y;
  return {
    x: Math.max(0, Math.min(left, screen.width - width)),
    y: Math.max(0, top),
  };
}
