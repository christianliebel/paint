import type { Box } from '../models/selection';

/**
 * Returns the strokes that draw the dotted outline of the size the picture
 * gets while one of its handles is dragged, in pixels of the screen counted
 * from the corner of the picture. Each stroke inverts every second pixel it
 * covers, see getPictureOutlinePhase(), and no pixel is covered twice.
 *
 * Measured in Windows 95 Paint, for the handle at the right, the one at the
 * bottom and the one at the corner, with widths and heights of both
 * parities: the outline is one pixel of the screen wide and lies on the
 * outermost pixels of the screen of the new size as it shows, at normal
 * size and at 200, 400 and 800 %. Of those, a pixel is inverted where its
 * column and row of the screen, counted from the upper left corner of the
 * view, add up to an odd number, EXCEPT the lower right corner, which is
 * never inverted, also where its sum is odd. So, in a view that is not
 * scrolled, the upper left corner never shows, the upper right one shows
 * when the width is even and the lower left one when the height is even.
 * The outline of a selected box leaves out its upper left corner as well,
 * see getOutlineStrokes(); this one does not need to.
 *
 * At normal size, the outline does not show for a size of one column or
 * one row; enlarged, it does, as a ring as wide or as tall as that column
 * or row shows. Not measured: the lower right corner when the picture is
 * enlarged, as its sum is even at every such size in a view scrolled by
 * whole pixels of the picture, so it would not show either way; and that
 * corner under the pointer of the corner handle, which hides it.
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

/**
 * Returns where the pattern of the outline of the picture begins for a
 * stroke that begins at the given column (or row) of the screen, counted
 * from the corner of the picture, while the view is scrolled by the given
 * number of pixels of the screen: 1 if the stroke's first pixel lies at an
 * odd column (row) of the view, counted from where the picture's corner
 * lies when the view is not scrolled, and 0 otherwise.
 *
 * Measured in Windows 95 Paint: the pattern is anchored at the upper left
 * corner of the view, not at the picture's. With a picture of 1024 x 768
 * scrolled to its end, 315 columns and 340 rows, every inverted pixel had
 * an odd sum of its column and row of the view, and so an even sum of its
 * column and row of the picture. Read at normal size; enlarged, the view
 * scrolls by whole pixels of the picture there, so the two anchors agree.
 */
export function getPictureOutlinePhase(start: number, scroll: number): number {
  return getPatternPhase(start - scroll);
}

/**
 * Returns whether a pattern of two by two pixels that begins at an even
 * column (or row) is at its odd phase at the given column (row): 1 or 0.
 */
export function getPatternPhase(position: number): number {
  return ((position % 2) + 2) % 2;
}
