import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { TextContext } from '../models/text-context';

/**
 * Returns the box for a text that a drag from the press to the release makes.
 *
 * Measured in Windows 95 Paint: of the two ends of the drag, the box covers
 * the upper and the left one but not the lower and the right one, so a drag
 * by 120 and 40 pixels gives a box of 120 by 40 pixels, and the same box
 * whichever way it is dragged.
 *
 * A box that would be narrower or lower than the smallest box for the font
 * grows to that size to the right and downwards, each direction by itself.
 * So a click makes the smallest box at the place of the click, and a short
 * drag to the left or upwards makes one that begins at the release and
 * reaches beyond the press: a drag from (140, 200) to (130, 195) gave the
 * box at (130, 195), 20 by 14 pixels.
 *
 * The box ends where the window stops showing the picture. At the right and
 * the lower edge of the picture it is cut one column or row after the
 * picture, whether it was dragged beyond the picture or grew to the
 * smallest size: on a picture of 200 by 120 pixels, a drag from (150, 80)
 * by 120 and 80 pixels gave a box of 51 by 41 pixels, a click at (190, 60)
 * one of 11 by 14 and a click at (195, 115) one of 6 by 6.
 */
export function getTextBox(
  press: Point,
  release: Point,
  smallest: Size,
  picture: Size,
  visible?: Box,
): Box {
  // All of the picture shows unless another part is given.
  const shown = visible ?? { x: 0, y: 0, ...picture };
  // A release before what shows counts as its first column or row. Further
  // right and further down, the box is cut where it must end.
  const [x, width] = getSpan(
    press.x,
    Math.max(shown.x, release.x),
    smallest.width,
    getLimit(shown.x + shown.width, picture.width),
  );
  const [y, height] = getSpan(
    press.y,
    Math.max(shown.y, release.y),
    smallest.height,
    getTextBoxBottom(picture, shown),
  );
  return { x, y, width, height };
}

/**
 * Returns the row before which a box for a text ends at the latest, see
 * getTextBox() and getGrownTextBoxHeight().
 */
export function getTextBoxBottom(picture: Size, visible?: Box): number {
  // All of the picture shows unless another part is given.
  const shown = visible ?? { x: 0, y: 0, ...picture };
  return getLimit(shown.y + shown.height, picture.height);
}

/**
 * How far the frame of a box reaches beyond it, in pixels: its handles.
 */
export const FRAME_REACH = 3;

/**
 * Returns the row before which a box for a text ends at the latest when it
 * grows by a line, see getGrownTextBoxHeight(): where the window cuts the
 * picture, its frame stays inside of what shows, otherwise as in
 * getTextBoxBottom().
 *
 * Measured in Windows 95 Paint, where the window showed the rows up to 430
 * of a larger picture: boxes of two lines of 14 pixels at the rows 380 and
 * 383 to 386 took a third line, which ended on the row 427, and boxes at
 * the rows 387 to 390 did not (one reading each). Not measured: a picture
 * whose end lies less than three rows below what shows.
 */
export function getTextBoxGrowthBottom(picture: Size, visible?: Box): number {
  const end = visible && visible.y + visible.height;
  return end !== undefined && end < picture.height
    ? end - FRAME_REACH
    : getTextBoxBottom(picture, visible);
}

/**
 * Returns how high the box for a text is after a key, given how many lines
 * its text had before the key and has after it, how far the lines lie apart
 * and the row before which the box ends at the latest, see
 * getTextBoxGrowthBottom(). Returns undefined if the key is refused.
 *
 * Measured in Windows 95 Paint: the box grows downwards by one line at the
 * very key that puts something on a line below its last one: a character
 * that no longer fits, a word that moves to the next line, a space at the
 * end of a full line, Enter on the last line. A box 60 pixels high grew to
 * 79, 98 and 136 pixels for 4, 5 and 7 lines of Arial at 12 points, one of
 * 45 pixels to 64, 83 and 102 for 3, 4 and 5 lines. A line that is filled
 * exactly does not make it grow, and it never shrinks.
 *
 * It does not grow beyond the picture or what the window shows of it: a key
 * that would need a line below that is refused, and the text stays as it
 * was before the key. A box of Abadi MT Condensed Light at 8 points, 28
 * pixels high at row 390, did not take a third line when the window showed
 * the rows up to 430. A key that adds no line is taken, also when the box
 * cannot grow as far as its text needs, as after a larger size was chosen.
 * The first line of a box is never refused either: a box of 10 rows at the
 * lower edge of the picture, see hasRoomForText(), showed its letter, cut.
 */
export function getGrownTextBoxHeight(
  { y, height }: Box,
  linesBefore: number,
  linesAfter: number,
  pitch: number,
  bottom: number,
): number | undefined {
  const needed = linesAfter * pitch;
  if (needed <= height) {
    return height;
  }

  const grown = height + Math.ceil((needed - height) / pitch) * pitch;
  if (y + grown <= bottom) {
    return grown;
  }

  return linesAfter > linesBefore && linesAfter > 1 ? undefined : height;
}

/**
 * Returns whether a paste fits into the box for a text, given how many
 * lines its text has before the paste and would have after it, how high
 * the box is and how far the lines lie apart: a paste does not make the
 * box grow, see getGrownTextBoxHeight().
 *
 * Measured in Windows 95 Paint: four lines and the line break after them,
 * pasted into a box of 60 x 14 that typing could make larger, were
 * refused with a message (2 of 2); into a box of 200 x 80 they were
 * pasted, and the caret stood on the fifth line. Not measured: a paste
 * that adds no line to a text that already needs more room than the box
 * has, which is taken here, as a key that adds no line is.
 */
export function hasRoomToPaste(
  height: number,
  linesBefore: number,
  linesAfter: number,
  pitch: number,
): boolean {
  return linesAfter * pitch <= height || linesAfter <= linesBefore;
}

/**
 * Returns the pixel that counts as the other end of a box while it is
 * dragged, for its outline and for the size in the status bar.
 *
 * Measured in Windows 95 Paint: the pointer cannot leave the part of the
 * picture that the window shows. It stops one column or row after the last
 * one that shows, and the status bar counts that one too. Beyond the edge of
 * the picture, the last column or row of the picture counts: a drag from
 * (150, 80) by 120 and 80 pixels on a picture of 200 by 120 showed 50x40.
 */
export function holdPointer(point: Point, picture: Size, visible?: Box): Point {
  const shown = visible ?? { x: 0, y: 0, ...picture };
  const hold = (value: number, start: number, end: number, last: number) =>
    Math.max(start, Math.min(end, last, value));
  return {
    x: hold(point.x, shown.x, shown.x + shown.width, picture.width - 1),
    y: hold(point.y, shown.y, shown.y + shown.height, picture.height - 1),
  };
}

/**
 * Returns the column or row before which a box ends at the latest: where the
 * part of the picture ends that the window shows, and one column or row
 * later if that is the edge of the picture.
 */
function getLimit(visibleEnd: number, pictureEnd: number): number {
  return visibleEnd >= pictureEnd ? pictureEnd + 1 : visibleEnd;
}

/**
 * Returns the start and the length of a box along one direction.
 */
function getSpan(
  press: number,
  release: number,
  smallest: number,
  limit: number,
): [number, number] {
  const start = Math.min(press, release);
  const length = Math.max(Math.abs(release - press), smallest);
  return [start, Math.min(length, limit - start)];
}

/**
 * Returns the box of the text that is being typed, if a box is open.
 */
export function getOpenTextBox(text: TextContext): Box | undefined {
  const { active, x, y, width, height } = text;
  if (
    !active ||
    x === undefined ||
    y === undefined ||
    width === undefined ||
    height === undefined
  ) {
    return undefined;
  }

  return { x, y, width, height };
}

/**
 * Returns whether a box of the given width is too narrow for text whose
 * characters are on average the given number of pixels wide, see
 * hasRoomForText().
 */
export function isTooNarrowForText(width: number, average: number): boolean {
  return width < average + 3;
}

/**
 * Returns whether a box that is made with the given size has room for text
 * whose characters are on average the given number of pixels wide and whose
 * lines lie the given pitch apart.
 *
 * Measured in Windows 95 Paint, with boxes that the edge of the picture
 * cut: a box narrower than an average character and three pixels, or lower
 * than one line, shows no text and draws none, whatever is typed. With
 * Abadi MT Condensed Light at 8 points (characters of 4 pixels, lines of
 * 14) boxes of 5 and 6 pixels showed nothing and boxes from 7 pixels on
 * showed their text; with Arial at 12 points (8 pixels, lines of 19) boxes
 * up to 10 pixels showed nothing, boxes from 11 pixels on did, and so did
 * a box of 19 rows, while boxes of 18 and 17 rows did not. A box that has
 * room shows also a letter that is wider than its lines, cut at its end.
 *
 * A box that small shows its text all the same if the drag that made it
 * reached far enough, see getDragReach(): at least one column and eight
 * rows. Drags by 30 columns and 3 to 7 rows at the right edge of the
 * picture gave a box of 5 columns that showed nothing, drags by 8 rows and
 * more one that showed its letter, with both fonts. A drag pressed on the
 * column before the picture's last one showed the letter, one pressed on
 * the last column did not, and neither did a drag straight down for 9
 * rows. At the lower edge of the picture and of what the window shows, a
 * drag pressed 8 rows before the last row showed the letter, one pressed 7
 * rows before it did not. What Windows 95 Paint does with more text than
 * the first line of such a box holds is not rebuilt: here it is a box like
 * any other.
 */
export function hasRoomForText(
  { width, height }: Size,
  average: number,
  pitch: number,
  reach?: Size,
): boolean {
  const isLargeEnough = !isTooNarrowForText(width, average) && height >= pitch;
  const isDraggedFar =
    reach !== undefined && reach.width >= 1 && reach.height >= 8;
  return isLargeEnough || isDraggedFar;
}

/**
 * Returns how many columns and rows a drag reached from its press: up to
 * the last pixel of the picture that the window shows, although the box
 * may end one column and row after it.
 */
export function getDragReach(
  press: Point,
  release: Point,
  picture: Size,
  visible?: Box,
): Size {
  // All of the picture shows unless another part is given.
  const shown = visible ?? { x: 0, y: 0, ...picture };
  const reach = (from: number, to: number, start: number, size: number) =>
    Math.abs(Math.max(start, Math.min(start + size - 1, to)) - from);
  return {
    width: reach(press.x, release.x, shown.x, shown.width),
    height: reach(press.y, release.y, shown.y, shown.height),
  };
}

/**
 * Returns how high a box without room for text is after a key, see
 * hasRoomForText(), given how far the lines lie apart and the row before
 * which the box ends at the latest, see getTextBoxGrowthBottom().
 *
 * Measured in Windows 95 Paint: no key is refused, and the first one lets
 * the box grow by as many whole lines as fit before that row. A box at row
 * 5 of a picture of 120 rows grew to 112 rows with lines of 14 pixels and
 * to 114 rows with lines of 19, a box at row 200 to 224 rows where the
 * window showed the rows up to 430. A box lower than one line stays as it
 * is: it ends where no further line fits.
 */
export function getTextBoxHeightWithoutRoom(
  { y, height }: Box,
  pitch: number,
  bottom: number,
): number {
  return Math.max(height, Math.floor((bottom - y) / pitch) * pitch);
}
