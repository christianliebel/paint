import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Selection } from '../models/selection';
import { colorToRgb } from './color-to-rgb';
import { setSolidFillStyle } from './pattern-fill';
import { getPolygonSides } from './polygon';
import { getShapeRows } from './shape-rows';
import type { PixelBlock } from './wide-line';

/**
 * The width of the line that follows the pointer while a path is dragged.
 */
const PATH_LINE_WIDTH = 2;

/**
 * The color of the line that follows the pointer, by the color of the
 * picture under it, both as six hexadecimal digits.
 *
 * Measured in Windows 95 Paint with the 28 colors of the color box: the line
 * does not invert the picture, and no arithmetic on the color values gives
 * these colors. The colors of the even columns of the color box give the 16
 * colors of the system in falling order; those of the odd columns all give
 * light grey.
 */
const PATH_LINE_COLORS: Record<string, string> = {
  '000000': 'ffffff',
  ffffff: '808080',
  '800000': '00ffff',
  '008000': 'ff00ff',
  '000080': '0000ff',
  '808040': 'ffff00',
  '0080ff': '00ff00',
  '4000ff': 'ff0000',
  ff0000: 'c0c0c0',
  '00ff00': '008080',
  '0000ff': '800080',
  ffff80: '000080',
  '80ffff': '808000',
  ff0080: '008000',
  ...Object.fromEntries(
    [
      '808080',
      '808000',
      '008080',
      '800080',
      '004040',
      '004080',
      '804000',
      'c0c0c0',
      'ffff00',
      '00ffff',
      'ff00ff',
      '00ff80',
      '8080ff',
      'ff8040',
    ].map((color) => [color, 'c0c0c0']),
  ),
};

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
 * given color, as a CSS color.
 *
 * Measured in Windows 95 Paint for the 28 colors of the color box, see
 * PATH_LINE_COLORS. Not measured: other colors. They get the color of the
 * nearest color of the table.
 *
 * Measured in Windows 95 Paint, in black and white: the line is black over
 * white and white over black, also over the pixels of a pattern. Not
 * measured: other colors in black and white, as in a file of one bit; they
 * get the colors they have in colors.
 */
export function getPathLineColor(
  r: number,
  g: number,
  b: number,
  blackAndWhite = false,
): string {
  if (blackAndWhite && r === g && g === b && (r === 0 || r === 255)) {
    return r === 0 ? '#ffffff' : '#000000';
  }
  const hex = [r, g, b]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('');
  const color =
    PATH_LINE_COLORS[hex] ?? PATH_LINE_COLORS[getNearestColor(r, g, b)];
  return `#${color}`;
}

/**
 * Draws the line that follows the pointer from one position to the next on
 * the preview. Its color depends on the picture under each of its pixels,
 * which is read once for the whole piece.
 */
export function drawPathLine(
  from: Point,
  to: Point,
  { canvas, context, previewContext, blackAndWhite }: DrawingContext,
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
        blackAndWhite,
      );
      setSolidFillStyle(previewContext, color);
      previewContext.fillRect(column, y, 1, 1);
    }
  });
}

/**
 * Returns the color of the table that is nearest to the given one.
 */
function getNearestColor(r: number, g: number, b: number): string {
  let nearest = '';
  let shortest = Infinity;
  Object.keys(PATH_LINE_COLORS).forEach((color) => {
    const { r: tableR, g: tableG, b: tableB } = colorToRgb(`#${color}`);
    const distance = (r - tableR) ** 2 + (g - tableG) ** 2 + (b - tableB) ** 2;
    if (distance < shortest) {
      nearest = color;
      shortest = distance;
    }
  });
  return nearest;
}
