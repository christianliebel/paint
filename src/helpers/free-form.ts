import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Selection } from '../models/selection';
import { setSolidFillStyle } from './pattern-fill';
import { getPolygonSides } from './polygon';
import { getShapeRows } from './shape-rows';
import type { PixelBlock } from './wide-line';

/**
 * The width of the line that follows the pointer while a path is dragged.
 */
const PATH_LINE_WIDTH = 2;

/**
 * Returns the area that a path of the Free-Form Select tool selects, as a
 * selection: the box of its frame and which pixels of it are selected. The
 * corners are points on the grid of pixel corners: (x, y) is the upper left
 * corner of pixel (x, y).
 *
 * Measured in Windows 95 Paint (every pixel of 1104 paths): the path is
 * closed with a straight side from the last corner back to the first and
 * filled row by row like the wide outlines of the Polygon tool, see
 * getShapeRows(), but an area that the path encloses twice is not selected.
 * So the pixels under the right and the lower sides of the path are not
 * selected: a square path from (0, 0) to (20, 20) selects the pixels from
 * (0, 0) to (19, 19). A path of one or two corners selects no pixel, and
 * neither do corners on one level, upright or diagonal line.
 *
 * Corners on one sloped line may select pixels, though the path encloses
 * nothing: every side is rounded to whole pixels by itself, and the sides
 * from corner to corner do not lie everywhere where the side lies that
 * closes the path. Windows 95 Paint does the same: the path through (0, 0),
 * (6, 2) and (12, 4) selects the pixel (6, 2) there as well, and Del fills
 * it.
 *
 * The frame is that of the Select tool around the box of the corners made
 * one pixel larger on every side, from the smallest x and y of the corners
 * minus 1 to the largest plus 1. It shows also when no pixel is selected.
 *
 * The selection keeps the corners as its path, for when it is stretched,
 * see stretchFreeFormPath().
 */
export function getFreeFormSelection(corners: Point[]): Selection {
  const xs = corners.map(({ x }) => x);
  const ys = corners.map(({ y }) => y);
  const x = Math.min(...xs) - 1;
  const y = Math.min(...ys) - 1;
  const width = Math.max(...xs) + 2 - x;
  const height = Math.max(...ys) + 2 - y;

  const mask = getPathMask(corners, width, height);
  return { x, y, width, height, mask, path: corners };
}

/**
 * Returns which pixels Copy takes from the picture for the box of a path of
 * one corner made with the right button: the box of 3 by 3 pixels around
 * the corner's pixel, see getFreeFormSelection(), whose mask selects none.
 *
 * Measured in Windows 95 Paint: the right button pressed and released
 * outside of an area, without a move, lets go of the area and selects that
 * box, and the menu of a selection opens. Del changes no pixel of it and is
 * a step. Copy gives its upper row and its left column in the secondary
 * color and the 2 by 2 pixels from the pressed pixel to the right and down
 * from the picture. The left button's click selects the same box, and Copy
 * gives it all in the secondary color, as its mask says.
 */
export function getPointCopyMask(): Uint8Array {
  return Uint8Array.from([0, 0, 0, 0, 1, 1, 0, 1, 1]);
}

/**
 * Returns which pixels of a box of the given size a path selects, one value
 * per pixel, row by row, 1 for a selected pixel. The path is laid into the
 * box with its smallest x and y one pixel inside, as in the box of a new
 * path, see getFreeFormSelection(); what lies outside of the box is left
 * out.
 */
export function getPathMask(
  path: Point[],
  width: number,
  height: number,
): Uint8Array {
  const left = Math.min(...path.map(({ x }) => x)) - 1;
  const top = Math.min(...path.map(({ y }) => y)) - 1;
  const mask = new Uint8Array(width * height);
  getShapeRows(path, 'evenodd').forEach((row) => {
    const y = row.y - top;
    const start = Math.max(row.x - left, 0);
    const end = Math.min(row.x - left + row.width, width);
    if (y >= 0 && y < height && end > start) {
      mask.fill(1, y * width + start, y * width + end);
    }
  });
  return mask;
}

/**
 * Returns the pixels of the line that follows the pointer between two
 * positions it has reported while a path is dragged.
 *
 * Measured in Windows 95 Paint: it is what the Polygon tool draws as a side
 * with a line width of two pixels, a square pen of two by two pixels whose
 * lower right pixel is the pointer's, whatever line width is chosen.
 */
export function getPathLine(from: Point, to: Point): PixelBlock[] {
  return getPolygonSides([from, to], PATH_LINE_WIDTH);
}

/**
 * Returns the color of the line that follows the pointer over a pixel of the
 * given color, as a CSS color: each part of the pixel's color inverted, 255
 * minus the part.
 *
 * Measured in Windows 95 Paint on a screen of True Color, over white, black,
 * FF0000, 00FF00, 0000FF, FFFF00, 00FFFF, FF00FF, 808080 and C89664: every
 * pixel of the line is the inverted color of the pixel under it (white
 * gives 000000, 808080 gives 7F7F7F, C89664 gives 37699B), as with the
 * other outlines that invert. Where the path crosses itself, the pixel is
 * inverted once. In black and white, the line was measured black over
 * white and white over black (on a screen of 256 colors). Not measured:
 * other colors in black and white, as in a file of one bit.
 */
export function getPathLineColor(r: number, g: number, b: number): string {
  const hex = [r, g, b]
    .map((value) => (255 - value).toString(16).padStart(2, '0'))
    .join('');
  return `#${hex}`;
}

/**
 * Draws the line that follows the pointer from one position to the next on
 * the preview. Its color depends on the picture under each of its pixels,
 * which is read once for the whole piece.
 */
export function drawPathLine(
  from: Point,
  to: Point,
  { canvas, context, previewContext }: DrawingContext,
): void {
  if (!canvas || !context || !previewContext) {
    return;
  }

  // Only the pixels inside of the picture.
  const blocks = getPathLine(from, to).flatMap((block) => {
    const left = Math.max(block.x, 0);
    const right = Math.min(block.x + block.width, canvas.width);
    const isInside = block.y >= 0 && block.y < canvas.height && left < right;
    return isInside ? [{ ...block, x: left, width: right - left }] : [];
  });
  if (blocks.length === 0) {
    return;
  }

  const left = Math.min(...blocks.map(({ x }) => x));
  const top = Math.min(...blocks.map(({ y }) => y));
  const right = Math.max(...blocks.map(({ x, width }) => x + width));
  const bottom = Math.max(...blocks.map(({ y }) => y + 1));
  const { data } = context.getImageData(left, top, right - left, bottom - top);
  blocks.forEach(({ x, y, width }) => {
    for (let column = x; column < x + width; column++) {
      const index = 4 * ((y - top) * (right - left) + column - left);
      const color = getPathLineColor(
        data[index],
        data[index + 1],
        data[index + 2],
      );
      setSolidFillStyle(previewContext, color);
      previewContext.fillRect(column, y, 1, 1);
    }
  });
}
