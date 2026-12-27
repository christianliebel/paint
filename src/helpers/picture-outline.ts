import type { Box } from '../models/selection';

/**
 * Returns the strokes that draw the dotted outline of the size the picture
 * gets while one of its handles is dragged, in pixels of the screen counted
 * from the corner of the picture. Each stroke inverts the pixels it covers
 * whose column and row add up to an odd number, and no pixel is covered
 * twice.
 *
 * Measured in Windows 95 Paint, at normal size, for the handle at the right,
 * the one at the bottom and the one at the corner, with widths and heights
 * of both parities: a pixel of the outermost columns and rows of the new
 * size is inverted exactly when its column and row of the picture add up to
 * an odd number, the pattern counted from the upper left corner of the
 * picture, EXCEPT the lower right corner, which is never inverted, also
 * where its column and row add up to an odd number. So the upper left
 * corner never shows, the upper right one shows when the width is even and
 * the lower left one when the height is even. The outline of a selected box
 * leaves out its upper left corner as well, see getOutlineStrokes(); this
 * one does not need to, as that corner never shows anyway.
 *
 * Measured as well: the outline does not show for a size of one column or
 * one row. Not measured: the lower right corner under the pointer of the
 * corner handle, which hides it there; and any size larger than normal.
 * There the outline lies on the outermost pixels of the screen of the new
 * size, also for one column or row, which is more than one pixel of the
 * screen wide then, and the lower right corner of the screen is left out:
 * its column and row add up to an even number at every size larger than
 * normal, so it would not show either way.
 */
export function getPictureOutlineStrokes(
  { width, height }: Pick<Box, 'width' | 'height'>,
  magnifierSize: number,
): Box[] {
  const right = width * magnifierSize - 1;
  const bottom = height * magnifierSize - 1;
  if (right === 0 || bottom === 0) {
    return [];
  }

  const strokes: Box[] = [
    // The top row, both of its corners included.
    { x: 0, y: 0, width: right + 1, height: 1 },
    // The bottom row, without the lower right corner.
    { x: 0, y: bottom, width: right, height: 1 },
    // The left and the right column between the two rows.
    { x: 0, y: 1, width: 1, height: bottom - 1 },
    { x: right, y: 1, width: 1, height: bottom - 1 },
  ];
  return strokes.filter((stroke) => stroke.width > 0 && stroke.height > 0);
}
