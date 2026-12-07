import type { Point } from '../models/point';
import type { Selection } from '../models/selection';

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
 */
export function getSelectionFrame(
  { x, y, width, height }: Selection,
  magnifierSize: number,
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
    patternOffset: {
      x: modulo(left, FRAME_PATTERN_SIZE),
      y: modulo(top - 1, FRAME_PATTERN_SIZE),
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
 * The remainder of a division that is never negative, unlike the one of the
 * % operator.
 */
function modulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}
