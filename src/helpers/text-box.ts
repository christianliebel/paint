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
 * whichever way it is dragged. The release is held at the edge of the
 * picture, as for the Select tool. A box that would be narrower or
 * lower than the smallest box for the font is as wide or as high as that box
 * instead, each direction by itself, and begins at the press; so a click
 * makes the smallest box at the place of the click.
 */
export function getTextBox(
  press: Point,
  release: Point,
  smallest: Size,
  picture: Size,
): Box {
  const end = holdInPicture(release, picture);
  const [x, width] = getSpan(press.x, end.x, smallest.width);
  const [y, height] = getSpan(press.y, end.y, smallest.height);
  return { x, y, width, height };
}

/**
 * Returns the pixel of the picture that lies nearest to the given one: a
 * drag that leaves the picture ends at its edge.
 */
export function holdInPicture(point: Point, picture: Size): Point {
  return {
    x: Math.max(0, Math.min(picture.width - 1, point.x)),
    y: Math.max(0, Math.min(picture.height - 1, point.y)),
  };
}

/**
 * Returns the start and the length of a box along one direction.
 */
function getSpan(
  press: number,
  release: number,
  smallest: number,
): [number, number] {
  const length = Math.abs(release - press);
  return length < smallest
    ? [press, smallest]
    : [Math.min(press, release), length];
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
