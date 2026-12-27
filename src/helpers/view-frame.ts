import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';

/**
 * The colors of the line of the frame, as on the screen.
 */
const DARK = 'rgb(0 0 128)';
const LIGHT = '#ffffff';

/**
 * How much further right and down the frame lies around a picture that the
 * view shows in the middle of the screen, see getViewFrame().
 */
const CENTERED_SHIFT = 3;

/**
 * A pixel of the line of the frame: dark or light.
 */
export interface FramePixel extends Point {
  dark: boolean;
}

/**
 * Along which axes the view shows the picture in the middle of the screen,
 * see getViewFrame().
 */
export interface Centering {
  x: boolean;
  y: boolean;
}

/**
 * Returns along which axes Windows 95 Paint would show the picture in the
 * middle of the screen, see getViewFrame().
 *
 * Measured in Windows 95 Paint on a screen of 800 by 600 pixels, axis by
 * axis: a picture of up to 800 pixels in width lies in the middle (400,
 * 790, 796 and 800 read), one of 810 and 1024 does not; the same holds
 * for the height with 600 (300, 590, 596 and 600 read; 610 and 768 not).
 * Here the screen of the browser counts, of whatever size, and a picture
 * larger than it by a pixel or more does not lie in the middle. Not
 * measured: sizes from 801 to 809 pixels, which do not lie in the middle
 * here; sizes whose difference to the screen is odd. A picture larger
 * than the screen shows in Windows 95 Paint as far as the window has
 * scrolled it, but here the view shows the whole picture enlarged to the
 * screen. Not measured either: Undo around the view.
 */
export function getCentering(picture: Size, screen?: Size): Centering {
  return {
    x: !!screen && picture.width <= screen.width,
    y: !!screen && picture.height <= screen.height,
  };
}

/**
 * Returns the pixels of the frame that View > View Bitmap shows around the
 * selection, in pixels of the picture.
 *
 * Measured in Windows 95 Paint: every box of the Select tool has a dashed
 * frame in the view, a box only selected, a moved, a pasted one and one
 * whose pixels do not show, see Selection.hidden and Selection.emptied, and
 * so has an area of the Free-Form Select tool, selected, moved or hidden:
 * a rectangle on the box of its frame, not its outline. It is not the
 * frame of the screen: it has no handles, and with a picture larger than
 * the screen its lines lie on column x - 2 and x + w - 5 and on row y - 2
 * and y + h - 5 (box (x, y), w by h pixels: 20 by 20, 30 by 20, 40 by 29,
 * 40 by 30, 40 by 32, 150 by 40, 41 by 97, 80 by 60 and areas of 63 by 43
 * and 32 by 22 read, at (0, 0), at (1, 1), half beyond the upper left
 * corner and at the lower right corner of a scrolled picture; the box
 * at (1, 1), the one of 80 by 60, the areas, the box half beyond the
 * corner and the one at the lower right corner twice, the rest once): two pixels before the
 * box at the left and the top, but four pixels inside of it at the right
 * and the bottom. Each side leaves out the two pixels at either end, so
 * the corners and the pixels next to them are not drawn. Along an axis on
 * which the view shows the picture in the middle of the screen, see
 * getCentering(), the lines lie three pixels further
 * right or down: the frame keeps its place on the screen as if the picture
 * lay where it lies when it is larger than the screen. The line shows
 * squares of four by four pixels, navy and white in turns like a
 * chessboard, which lie still on the screen; their white pixels cover the
 * picture and the margin. Where the squares begin changed from one start
 * of Windows 95 Paint to another. Not measured: what sets them. The view
 * here shows the picture enlarged to the screen, so they lie still in the
 * picture, where one of the starts read put them with a picture larger
 * than the screen: the square of the columns 1 to 4 and the rows 3 to 6
 * navy. Windows 95 Paint draws the lines that lie outside of the picture
 * on the margin of the view, which the view here does not have, so they
 * are left out.
 */
export function getViewFrame(
  { x, y, width, height }: Box,
  centered: Centering,
): FramePixel[] {
  const left = x - 2 + (centered.x ? CENTERED_SHIFT : 0);
  const top = y - 2 + (centered.y ? CENTERED_SHIFT : 0);
  const right = left + width - 3;
  const bottom = top + height - 3;
  const pixel = (column: number, row: number): FramePixel => ({
    x: column,
    y: row,
    dark: (Math.floor((column + 3) / 4) + Math.floor((row + 5) / 4)) % 2 === 1,
  });

  const pixels: FramePixel[] = [];
  for (let column = left + 2; column <= right - 2; column++) {
    pixels.push(pixel(column, top), pixel(column, bottom));
  }
  for (let row = top + 2; row <= bottom - 2; row++) {
    pixels.push(pixel(left, row), pixel(right, row));
  }
  return pixels;
}

/**
 * Draws the frame of the selection into a copy of the picture, see
 * getViewFrame().
 */
export function drawViewFrame(
  context: CanvasRenderingContext2D,
  box: Box,
  centered: Centering,
): void {
  for (const { x, y, dark } of getViewFrame(box, centered)) {
    context.fillStyle = dark ? DARK : LIGHT;
    context.fillRect(x, y, 1, 1);
  }
}
