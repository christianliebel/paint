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
 * whichever way it is dragged. The release is held in the part of the
 * picture that the window shows.
 *
 * A box that would be narrower or lower than the smallest box for the font
 * grows to that size to the right and downwards, each direction by itself.
 * So a click makes the smallest box at the place of the click, and a short
 * drag to the left or upwards makes one that begins at the release and
 * reaches beyond the press: a drag from (140, 200) to (130, 195) gave the
 * box at (130, 195), 20 by 14 pixels.
 *
 * The box does not grow beyond what the window shows of the picture. At the
 * right and the lower edge of the picture it is cut one column or row after
 * the picture: on a picture of 200 by 120 pixels, a click at (190, 60) gave
 * a box of 11 by 14 pixels and a click at (195, 115) one of 6 by 6.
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
  const end = holdInBox(release, shown);
  const [x, width] = getSpan(
    press.x,
    end.x,
    smallest.width,
    getLimit(shown.x + shown.width, picture.width),
  );
  const [y, height] = getSpan(
    press.y,
    end.y,
    smallest.height,
    getLimit(shown.y + shown.height, picture.height),
  );
  return { x, y, width, height };
}

/**
 * Returns the pixel of the given part of the picture that lies nearest to
 * the given one: a drag that leaves that part ends at its edge.
 */
export function holdInBox(point: Point, { x, y, width, height }: Box): Point {
  return {
    x: Math.max(x, Math.min(x + width - 1, point.x)),
    y: Math.max(y, Math.min(y + height - 1, point.y)),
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
