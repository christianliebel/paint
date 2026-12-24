import type { Point } from '../models/point';
import type { Size } from '../models/size';
import { MAX_CANVAS_PIXELS, MAX_CANVAS_SIDE } from './canvas-size';
import { POINTERS } from './pointers';

/**
 * The handles next to the picture that can be dragged to give it another
 * size: the one in the middle of the right side, the one in the middle of
 * the bottom, and the one at the lower right corner. The other five are
 * shown, but do nothing, as in Windows 95 Paint.
 */
export type PictureHandle = 'right' | 'bottom' | 'corner';

/**
 * The pointer over a handle of the picture and while it is dragged: a double
 * arrow in the direction the handle changes the size in. Measured in Windows
 * 95 Paint: the same double arrows as on the handles of a selected box.
 */
export const PICTURE_HANDLE_CURSORS: Record<PictureHandle, string> = {
  right: POINTERS.leftRight,
  bottom: POINTERS.upDown,
  corner: POINTERS.fallingDiagonal,
};

/**
 * Returns the handle that the given name stands for, if any.
 */
export function toPictureHandle(
  name: string | undefined,
): PictureHandle | undefined {
  return name === 'right' || name === 'bottom' || name === 'corner'
    ? name
    : undefined;
}

/**
 * Returns where a handle in the middle of a side begins, counted in pixels
 * of the screen from the start of a side of the given length.
 *
 * Measured in Windows 95 Paint: a handle is three pixels long, and the one
 * in the middle begins half a pixel or a whole pixel after the place that
 * would center it (at 149 of 300 pixels, at 125 of 251, at 99 of 200 and at
 * 75 of 151; at 199 and 119 next to a picture of 100 by 60 pixels at 400 %).
 */
export function getMiddleHandleOffset(length: number): number {
  return Math.floor((length - 1) / 2);
}

/**
 * Returns whether a drag of a handle has begun: the pointer has left the
 * pixel of the screen it was pressed in.
 *
 * Measured in Windows 95 Paint: a click on a handle without a move changes
 * nothing and is no step for Undo. Not measured for the handles of the
 * picture: that one pixel of the screen is enough, as it is for the handles
 * of a selected box.
 */
export function hasLeftPressedPixel(press: Point, position: Point): boolean {
  return (
    Math.floor(position.x) !== Math.floor(press.x) ||
    Math.floor(position.y) !== Math.floor(press.y)
  );
}

/**
 * Returns where a held handle of the picture is, counted in pixels of the
 * screen from the upper left corner of the picture, from where it was taken
 * hold of in the picture and how far the pointer has moved on the screen
 * since then (both given as places on the screen).
 *
 * Measured in Windows 95 Paint: a scroll of the picture while a handle is
 * held does not count, only the pointer's way on the screen. A picture of
 * 300 by 800 pixels, its bottom handle moved up by 40 pixels, scrolled up by
 * a notch of the wheel and moved up by 40 more, becomes 300 by 721 pixels,
 * as without the scroll; its right handle moved right by 40, scrolled down
 * and moved right by 40 more, 381 by 800; its corner handle moved by (30,
 * -40) twice with a scroll up between, 361 by 721. While the handle is held
 * after such a scroll, Windows 95 draws the outline of the new size at the
 * wrong place or not at all; here it shows where the size is.
 */
export function getHeldHandlePosition(
  pressedInPicture: Point,
  press: Point,
  pointer: Point,
): Point {
  return {
    x: pressedInPicture.x + pointer.x - press.x,
    y: pressedInPicture.y + pointer.y - press.y,
  };
}

/**
 * Returns the size the picture gets when the given handle is released at the
 * given position of the screen, counted in pixels of the screen from the
 * upper left corner of the picture.
 *
 * Measured in Windows 95 Paint, like the rule of the handles of a selected
 * box: the pointer's pixel of the picture is the first column (row) after
 * the picture, wherever the handle was taken hold of. The corner handle of a
 * picture of 300 by 200 pixels, pressed at any of its pixels and released
 * with the pointer at (341, 231), makes it 341 by 231; at (302, 201), one
 * pixel to the right of the press, 302 by 201. At 400 %, the pointer at
 * (441, 273) on the screen makes a picture 110 by 68. The handle at the
 * right ignores the height, the one at the bottom the width. A handle that
 * is dragged to or beyond the opposite side leaves one column (row). See
 * clampPictureSize() for the largest size.
 */
export function getResizedPictureSize(
  handle: PictureHandle,
  size: Size,
  position: Point,
  magnifierSize: number,
): Size {
  const column = Math.floor(position.x / magnifierSize);
  const row = Math.floor(position.y / magnifierSize);
  return clampPictureSize(handle, {
    width: handle === 'bottom' ? size.width : column,
    height: handle === 'right' ? size.height : row,
  });
}

/**
 * Returns the given size, made as small as needed to be a size that the
 * picture supports (see isSupportedCanvasSize()): at least one pixel, no side
 * longer than the longest side, and no more pixels than the largest area.
 * Too large an area is made smaller where the handle drags: the handle at
 * the right takes columns away, the one at the bottom rows, the one at the
 * corner both, in the proportion of the size.
 *
 * Own decision: the outline stops at the largest size while the handle is
 * dragged, instead of a message after the release.
 */
export function clampPictureSize(handle: PictureHandle, size: Size): Size {
  let width = clamp(size.width, 1, MAX_CANVAS_SIDE);
  let height = clamp(size.height, 1, MAX_CANVAS_SIDE);
  if (width * height <= MAX_CANVAS_PIXELS) {
    return { width, height };
  }

  if (handle === 'corner') {
    const factor = Math.sqrt(MAX_CANVAS_PIXELS / (width * height));
    width = Math.max(1, Math.floor(width * factor));
  }
  if (handle === 'bottom' || handle === 'corner') {
    height = Math.min(height, Math.floor(MAX_CANVAS_PIXELS / width));
  } else {
    width = Math.floor(MAX_CANVAS_PIXELS / height);
  }
  return { width, height };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
