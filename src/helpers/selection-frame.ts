import type { Point } from '../models/point';
import type { Box } from '../models/selection';

/**
 * How far the frame lies outside of the selected box, in pixels of the
 * screen.
 */
const DISTANCE = 2;

/**
 * The width and the height of the pattern that shows in the line of the
 * frame, in pixels of the screen: two by two squares, dark and light in
 * turns like a chessboard.
 */
export const FRAME_PATTERN_SIZE = 8;

/**
 * The frame around a selected box. All positions are pixels of the screen,
 * counted from the upper left corner of the picture.
 */
export interface SelectionFrame {
  /**
   * The column of the line along the left side.
   */
  left: number;
  /**
   * The row of the line along the top.
   */
  top: number;
  /**
   * The column of the line along the right side.
   */
  right: number;
  /**
   * The row of the line along the bottom.
   */
  bottom: number;
  /**
   * The column of the handles in the middle of the top and of the bottom,
   * and the row of the handles in the middle of the sides.
   */
  middle: Point;
  /**
   * How far into the pattern the upper left corner of the frame lies,
   * horizontally and vertically.
   */
  patternOffset: Point;
  /**
   * The pixels in the middle of the eight handles: those on the corners
   * and those in the middle of the sides.
   */
  handles: Point[];
}

/** The view while it is not scrolled. */
const NOT_SCROLLED: Point = { x: 0, y: 0 };

/**
 * Returns the frame of a selected box in a picture that is shown magnified
 * by the given factor.
 *
 * Measured in Windows 95 Paint: the frame looks the same on the screen
 * however much the picture is enlarged. It is a line two pixels outside of
 * the box, with handles of three by three pixels on its corners and in the
 * middle of its sides. The middle of a side is the pixel after its first
 * half, rounded up: the second of two middle pixels, or the pixel after the
 * one in the middle.
 *
 * The line looks dashed, but its dashes do not move with the frame: the
 * line shows a pattern that lies still, squares of four by four pixels that
 * are dark and light in turns like a chessboard. Counted from the corner of
 * the picture, the pattern begins in the second row.
 *
 * Measured in Windows 95 Paint: the pattern lies still on the screen, not
 * on the picture: it stays where it is when the view is scrolled, so it is
 * counted from where the corner of the picture lies while the view is not
 * scrolled. The view is scrolled by the given pixels of the screen.
 * Read within one start of Paint for boxes at other places and of other
 * sizes, moved by one pixel, at (0, 0), pasted and moved, with the view
 * scrolled by 178 and 108 pixels, and at 400 % and back; in four more
 * starts, four boxes each came out as foreseen. The frames that View
 * Bitmap shows, also of areas of the Free-Form Select tool, lie still on
 * the screen as well. Not measured: the frame of an open box for a text in
 * a scrolled view, which follows the same rule here. Where the pattern
 * begins differs from one start of Paint to another, by two pixels; here
 * it is always where one of them has it. Not built: hiding the tool box,
 * which moves the picture by 57 pixels, leaves the pattern where it is on
 * the screen; here it moves with the view.
 */
export function getSelectionFrame(
  { x, y, width, height }: Box,
  magnifierSize: number,
  scrolled: Point = NOT_SCROLLED,
): SelectionFrame {
  const left = x * magnifierSize - DISTANCE;
  const top = y * magnifierSize - DISTANCE;
  const right = (x + width) * magnifierSize - 1 + DISTANCE;
  const bottom = (y + height) * magnifierSize - 1 + DISTANCE;
  const centerX = left + Math.ceil((right - left + 1) / 2);
  const centerY = top + Math.ceil((bottom - top + 1) / 2);

  return {
    left,
    top,
    right,
    bottom,
    middle: { x: centerX, y: centerY },
    patternOffset: {
      x: modulo(left - scrolled.x, FRAME_PATTERN_SIZE),
      y: modulo(top - 1 - scrolled.y, FRAME_PATTERN_SIZE),
    },
    handles: [
      { x: left, y: top },
      { x: centerX, y: top },
      { x: right, y: top },
      { x: left, y: centerY },
      { x: right, y: centerY },
      { x: left, y: bottom },
      { x: centerX, y: bottom },
      { x: right, y: bottom },
    ],
  };
}

/**
 * A place where the pointer takes hold of the frame, by where it lies along
 * the frame. A handle in the middle of a side lies in the middle of the
 * other direction. The middle of both directions is no handle: it stands for
 * the box, which a press there moves.
 */
export interface FrameHandle {
  horizontal: 'left' | 'middle' | 'right';
  vertical: 'top' | 'middle' | 'bottom';
}

/**
 * Returns whether a press at this place moves the box instead of stretching
 * it by a handle.
 */
export function movesBox({ horizontal, vertical }: FrameHandle): boolean {
  return horizontal === 'middle' && vertical === 'middle';
}

/**
 * Returns where the frame is taken hold of at the given pixel of the screen:
 * at one of its handles or at the box {@see movesBox}. Returns nothing if
 * the pixel lies outside.
 *
 * Measured in Windows 95 Paint, at normal size and at 400 %: a handle takes
 * hold in three pixels of the screen around its middle, but only in two at
 * the left and at the top, where its outermost pixel belongs to the box.
 * Everything else up to one pixel outside of the line moves the box: the
 * box itself, the line, and what lies between them.
 */
export function hitSelectionFrame(
  { left, top, right, bottom, middle }: SelectionFrame,
  point: Point,
): FrameHandle | undefined {
  const x = Math.floor(point.x);
  const y = Math.floor(point.y);
  if (x < left - 1 || x > right + 1 || y < top - 1 || y > bottom + 1) {
    return undefined;
  }

  // A handle takes hold where the columns of one meet the rows of one.
  const horizontal = getHandleZone(x, left, middle.x, right);
  const vertical = getHandleZone(y, top, middle.y, bottom);
  if (horizontal === undefined || vertical === undefined) {
    return { horizontal: 'middle', vertical: 'middle' };
  }

  return {
    horizontal: (['left', 'middle', 'right'] as const)[horizontal],
    vertical: (['top', 'middle', 'bottom'] as const)[vertical],
  };
}

/**
 * Returns the pointer that shows where the frame is taken hold of, as a CSS
 * cursor: a double arrow in the direction a handle stretches the box in, and
 * the arrow to all four sides where the box is moved.
 */
export function getHandleCursor(handle: FrameHandle): string {
  const { horizontal, vertical } = handle;
  if (movesBox(handle)) {
    return 'move';
  }

  if (vertical === 'middle') {
    return 'ew-resize';
  }

  if (horizontal === 'middle') {
    return 'ns-resize';
  }

  const isFallingDiagonal = (horizontal === 'left') === (vertical === 'top');
  return isFallingDiagonal ? 'nwse-resize' : 'nesw-resize';
}

/**
 * Returns which handles take hold at the given column or row: 0 for those
 * at the start of the line, 1 for those in its middle, 2 for those at its
 * end.
 */
function getHandleZone(
  position: number,
  start: number,
  middle: number,
  end: number,
): 0 | 1 | 2 | undefined {
  if (position === start || position === start + 1) {
    return 0;
  }

  if (Math.abs(position - end) <= 1) {
    return 2;
  }

  return Math.abs(position - middle) <= 1 ? 1 : undefined;
}

/**
 * The remainder of a division that is never negative, unlike the one of the
 * % operator.
 */
function modulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}
