import type { Point } from '../models/point';

/**
 * A press next to an open box for a text, made by the pointer `pointerId`
 * at the pixel `at` of the picture: the box ends with its release, see
 * getTextEndRelease().
 */
export interface TextEnd {
  pointerId: number;
  at: Point;
}

/**
 * What the release of such a press does besides drawing the text of the
 * box: whether it records a step or only marks the picture as changed, and
 * whether a new box opens, made by the drag from the press to the release
 * as the Text tool makes one.
 */
export interface TextEndRelease {
  record?: 'step' | 'change';
  opensBox: boolean;
}

/**
 * The farthest a release may lie from the press, in pixels of the picture
 * and in either direction, to be a click next to an open box for a text,
 * see isTextEndClick().
 */
const CLICK_DISTANCE = 10;

/**
 * Returns whether the release at the given pixel of the picture of a press
 * next to an open box for a text is a click, which opens no new box: it
 * lies at most 10 pixels from the press across and at most 10 pixels up or
 * down, wherever the pointer was meanwhile.
 *
 * Measured in Windows 95 Paint, with a box with a text at two sizes of the
 * font and with an empty box: releases 10 pixels to the right, to the
 * left, up, down, and to the right and down are clicks. Releases 11 pixels
 * or more away across or up or down are not, also with 1 pixel the other
 * way. The release decides: after a drag of 40 pixels, releases back on
 * the press's pixel, 3 pixels to the right and down, 10 pixels to the
 * right, and 10 pixels to the right and down are clicks, and one 11
 * pixels to the right is not. With a box whose text was typed and deleted
 * again, releases on the press's pixel and 10 pixels to the right and
 * down are clicks, and one 11 pixels to the right and down is not. With
 * the right button, a click without a move is a click, and a drag of 25
 * pixels to the right and down is not. Next to the edge of the picture, the distance counts as
 * far as the pointer went, beyond the picture as well. Measured in Windows
 * 95 Paint (2 of 2): with the right button, a release 10 pixels to the
 * right is a click and one 11 pixels to the right is not; with a box whose
 * text was typed and deleted again, a drag of 40 pixels that comes back
 * onto the press's pixel is a click. Not measured: where the 10 pixels come
 * from, and with the right button a drag that comes back, taken as above.
 */
export function isTextEndClick({ at }: TextEnd, release: Point): boolean {
  return (
    Math.abs(release.x - at.x) <= CLICK_DISTANCE &&
    Math.abs(release.y - at.y) <= CLICK_DISTANCE
  );
}

/**
 * Returns what the release of the given press at the given pixel of the
 * picture does, see TextEndRelease. `isStep` is what ending the box has
 * returned, see TextArea.commitTextBox(): for a box without a text, whether
 * a text was typed in it and deleted again (true) or not (false); nothing
 * for a box with a text, which is a step of its own.
 *
 * Measured in Windows 95 Paint, with a click, see isTextEndClick(), and a
 * release 11 pixels or more away from the press (a drag): a box whose text
 * was typed and deleted again is a step either way. An empty box ended by a
 * click marks the picture as changed; ended by a drag it marks nothing, as
 * the drag begins the next box. A click opens no new box; a drag opens one,
 * of the size of the drag. So it is for a drag released over the tool box.
 * Measured in Windows 95 Paint for a drag beside an empty box released
 * outside of the window, over the desktop (2 of 2): the old box goes, and
 * the new box runs from the picture's first column to the press's column
 * and down from the press's row, as the release is held to the visible part
 * of the picture.
 */
export function getTextEndRelease(
  end: TextEnd,
  isStep: boolean | undefined,
  release: Point,
): TextEndRelease {
  const isClick = isTextEndClick(end, release);
  if (isStep) {
    return { record: 'step', opensBox: !isClick };
  }

  const isEmpty = isStep === false;
  return {
    record: isEmpty && isClick ? 'change' : undefined,
    opensBox: !isClick,
  };
}
