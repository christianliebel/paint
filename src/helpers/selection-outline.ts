import type { DrawingContext } from '../models/drawing-context';
import type { Box, Selection } from '../models/selection';

/**
 * Returns the strokes that draw the dotted outline of the given box of the
 * picture while a handle of its frame is held, in pixels of the screen
 * counted from the corner of the picture. Each stroke inverts the pixels it
 * covers whose column and row add up to an odd number, so a pixel that two
 * strokes cover is not changed.
 *
 * Measured in Windows 95 Paint: the outline lies on the outermost pixels of
 * the screen of the box and is drawn as four strokes: the top and the
 * bottom row from the left to the right column, the left column from the
 * top row to the row before the bottom one, and the right column from the
 * row after the top one to the bottom row. So the upper left and the lower
 * right corner are covered twice and never show, while the other two show
 * where their column and row add up to an odd number. With the box
 * (100, 100) to (145, 130), the top row reaches x = 145 and the bottom row
 * stops at x = 143. A box of one column shows no outline at all: its
 * strokes cover each other. A box of one row shows none either, and one
 * of two rows shows both rows (2 of 2). Read at normal size, for the handles
 * at the sides and at the upper left and lower right corner. At 400 %, the
 * outline lies on the outermost pixels of the screen of the box as well,
 * and the two corners that are covered twice have an even sum there at
 * every size larger than normal, so they do not show either way.
 */
export function getOutlineStrokes(
  { x, y, width, height }: Box,
  magnifierSize: number,
): Box[] {
  const left = x * magnifierSize;
  const top = y * magnifierSize;
  const right = (x + width) * magnifierSize - 1;
  const bottom = (y + height) * magnifierSize - 1;
  const column = (from: number, to: number, at: number): Box => ({
    x: at,
    y: from,
    width: 1,
    height: to - from + 1,
  });
  const row = (at: number): Box => ({
    x: left,
    y: at,
    width: right - left + 1,
    height: 1,
  });
  return [
    row(top),
    row(bottom),
    column(top, bottom - 1, left),
    column(top + 1, bottom, right),
  ].filter((stroke) => stroke.width > 0 && stroke.height > 0);
}

/**
 * Returns the boxes whose outlines show: while a handle of the frame of the
 * given selection is held, the box as it will be, and the outline that
 * showed when a key scaled the box, see Selection.lostOutline; and the
 * outline that Esc has left after an earlier drag, see
 * Selection.leftOutline. Their strokes take each other away where they
 * meet, see getOutlineStrokes().
 *
 * Measured in Windows 95 Paint: the outline that Esc has left stays while
 * a handle of the box is pressed and moved by 1 and by 10 pixels, and the
 * outline of the box as it will be shows with it. Not measured: both with
 * the outline of a key, which all show here.
 */
export function getShownOutlines(selection: Selection | null): Box[] {
  const { outline, lostOutline, leftOutline } = selection ?? {};
  return [leftOutline, outline && lostOutline, outline].filter(
    (box): box is Box => !!box,
  );
}

/**
 * Takes away the outline that Esc has left, see Selection.leftOutline.
 * Returns whether there was one.
 *
 * Measured in Windows 95 Paint: it goes when the picture is scrolled, by one
 * click on an arrow of a scroll bar, though the outline would still lie in
 * view. Measured in Windows 95 Paint as well: a drag of the thumb of a bar
 * takes it away while the thumb is held (one reading). Not measured: a
 * scroll by the track or by the mouse wheel, which takes it away here as
 * well.
 */
export function forgetLeftOutline({ selection }: DrawingContext): boolean {
  if (!selection?.leftOutline) {
    return false;
  }

  selection.leftOutline = undefined;
  return true;
}
