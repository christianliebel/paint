import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import {
  type FrameHandle,
  getHandleCursor,
  getSelectionFrame,
  hitSelectionFrame,
  movesBox,
} from './selection-frame';

/**
 * Returns where the frame of an open box for a text is taken hold of at the
 * given pixel of the screen, counted from the upper left corner of the
 * picture: at one of its handles, or at its line, which moves the box
 * {@see movesBox}. Returns nothing inside the box, where the text is, and
 * outside of the frame.
 *
 * Measured in Windows 95 Paint, box (200, 200) of 200 by 80 pixels, frame
 * lines at the columns 198 and 401 and the rows 198 and 281: the arrow that
 * moves the box shows on the line and one pixel on each side of it, rows 197
 * to 199 along the top and columns 400 to 402 along the right side; further
 * out the pointer is the crosshair, inside the box from its first pixel on
 * the I-beam. The double arrows show on the handles as on the frame of a
 * selected box, see hitSelectionFrame(): on the two by two pixels 198 to 199
 * of the upper left handle, on 299 to 301 by 198 to 199 of the top one, and
 * on all three by three pixels of the lower right one.
 */
export function hitTextBoxFrame(
  box: Box,
  magnifierSize: number,
  point: Point,
): FrameHandle | undefined {
  const { x, y, width, height } = box;
  const column = Math.floor(point.x / magnifierSize);
  const row = Math.floor(point.y / magnifierSize);
  const isInside =
    column >= x && column < x + width && row >= y && row < y + height;
  return isInside
    ? undefined
    : hitSelectionFrame(getSelectionFrame(box, magnifierSize), point);
}

/**
 * Returns the pointer that shows over the frame of an open box for a text,
 * as a CSS cursor. Measured in Windows 95 Paint: the plain arrow on the line,
 * where the box is moved, and a double arrow on a handle, in the direction
 * the handle changes the box's size in.
 */
export function getTextBoxFrameCursor(handle: FrameHandle): string {
  return movesBox(handle) ? 'default' : getHandleCursor(handle);
}

/**
 * Returns where an open box for a text lies after its frame was dragged by
 * the given number of pixels of the picture, held inside the given part of
 * the picture.
 *
 * Measured in Windows 95 Paint: the box follows the pointer with its text.
 * It stops at the edges of the part of the picture that the window shows, and
 * of the picture itself, with its first or its last pixel on the edge's
 * pixel: a box of 200 by 80 pixels moved by (-400, -300) stopped at (0, 0),
 * moved by (600, 300) at (512, 351) where the window showed the columns up to
 * 711 and the rows up to 430; on a picture of 200 by 120 pixels a box of 60
 * by 30 stopped at the column 140 and at the row 90. A box never jumps back
 * against the move, also one that lies beyond such an edge already.
 */
export function moveTextBox(box: Box, by: Point, inside: Box): Box {
  return {
    ...box,
    x: moveSpan(box.x, box.width, by.x, inside.x, inside.x + inside.width),
    y: moveSpan(box.y, box.height, by.y, inside.y, inside.y + inside.height),
  };
}

/**
 * How far the frame of a box reaches beyond it, in pixels: its handles.
 */
const FRAME_REACH = 3;

/**
 * Returns the size and the place of an open box for a text after the given
 * handle of its frame was dragged by the given number of pixels of the
 * picture. The box cannot become smaller than the given size, the one it
 * was made with, and stays inside the given part of the picture that the
 * window shows. Where the window cuts the picture at the right or the lower
 * side, the frame of the box stays inside that part as well. At the left
 * and the upper side of a picture that is scrolled, the box stops with its
 * first pixel on the first column or row that shows, and its frame lies
 * outside: that side is not measured.
 *
 * Measured in Windows 95 Paint, box (200, 200) of 200 by 80 pixels: a handle
 * moves the sides it lies on and leaves the others where they are, so the
 * right handle moved by 60 gives a box of 260 by 80, the left one moved by
 * -60 one of 260 by 80 at (140, 200), the upper left one moved by (-30, -20)
 * one of 230 by 100 at (170, 180). Moved inwards, past the opposite side or
 * not, the box stops at the size it was made with, width and height each:
 * one made 120 by 40, enlarged to 200 by 80, went back to 150 by 60 and then
 * stopped at 120 by 40, and it never flips over. On a picture of 200 by 120
 * pixels a box at (60, 40) grew with its right handle up to the column 199,
 * with its bottom handle up to the row 119, and with its left and top
 * handles up to the column and the row 0. Where the window showed the
 * columns up to 711 and the rows up to 430 of a larger picture, a box grew
 * up to the column 708 and the row 427, so that its handles ended on the
 * last column and row that showed.
 */
export function resizeTextBox(
  box: Box,
  { horizontal, vertical }: FrameHandle,
  by: Point,
  smallest: Size,
  visible: Box,
  picture: Size,
): Box {
  const [x, width] = resizeSpan(
    box.x,
    box.width,
    horizontal,
    by.x,
    smallest.width,
    [visible.x, getResizeEnd(visible.x + visible.width, picture.width)],
  );
  const [y, height] = resizeSpan(
    box.y,
    box.height,
    vertical,
    by.y,
    smallest.height,
    [visible.y, getResizeEnd(visible.y + visible.height, picture.height)],
  );
  return { x, y, width, height };
}

/**
 * Returns the column or row before which a resized box ends at the latest:
 * the end of the picture, or, where the window cuts the picture, the end of
 * what shows less the reach of the frame.
 */
function getResizeEnd(visibleEnd: number, pictureEnd: number): number {
  return visibleEnd < pictureEnd ? visibleEnd - FRAME_REACH : pictureEnd;
}

/**
 * Returns where a box begins along one direction after it was moved by the
 * given number of pixels, held between the first pixel and the one before
 * the end.
 */
function moveSpan(
  start: number,
  length: number,
  by: number,
  first: number,
  end: number,
): number {
  const moved = start + by;
  if (by > 0) {
    return Math.min(moved, Math.max(start, end - length));
  }

  return by < 0 ? Math.max(moved, Math.min(start, first)) : start;
}

/**
 * Returns where a box begins along one direction and how long it is after
 * the given side of it was dragged by the given number of pixels: the side
 * at its start ('left' or 'top'), the one at its end, or neither ('middle').
 */
function resizeSpan(
  start: number,
  length: number,
  side: FrameHandle['horizontal'] | FrameHandle['vertical'],
  by: number,
  smallest: number,
  [first, end]: [number, number],
): [number, number] {
  if (side === 'left' || side === 'top') {
    const last = start + length;
    // The side moves outwards no further than the first pixel, and inwards
    // no further than the smallest length allows.
    const moved = Math.max(start + by, Math.min(start, first));
    const begin = Math.min(moved, last - smallest);
    return [begin, last - begin];
  }

  if (side === 'right' || side === 'bottom') {
    const grown = Math.min(length + by, Math.max(length, end - start));
    return [start, Math.max(grown, smallest)];
  }

  return [start, length];
}
