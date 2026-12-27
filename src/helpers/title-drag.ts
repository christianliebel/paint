import type { Point } from '../models/point';

/**
 * How far the pointer may go from the press on the title of a window, in
 * each direction, before the window moves: from `before` pixels to the left
 * of and above the press to `after` pixels to the right of and below it.
 *
 * Measured in Windows 95 Paint, on the thumbnail's title and on the title of
 * Image > Attributes, with moves of single pixels: the window stays where it
 * is at +1 and at -1 and -2 on each axis, also at (1, 1); at +2 it jumps by
 * 2 and at -3 by 3, to the right, the left, up and down, and then follows
 * the pointer pixel by pixel. A single move of 2 pixels moves it at once.
 */
const TITLE_DRAG_BOX = { before: 2, after: 1 };

/**
 * Returns whether the pointer, held since it pressed the title of a window
 * at the given point, has left the box around the press within which the
 * window does not move yet, see TITLE_DRAG_BOX. The window then moves by
 * the whole distance from the press.
 */
export function leavesTitleDragBox(press: Point, pointer: Point): boolean {
  const leaves = (from: number, to: number): boolean =>
    to - from < -TITLE_DRAG_BOX.before || to - from > TITLE_DRAG_BOX.after;
  return leaves(press.x, pointer.x) || leaves(press.y, pointer.y);
}
