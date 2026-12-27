import type { Point } from '../models/point';
import type { Box } from '../models/selection';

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
 * Returns the pixels of the frame that View > View Bitmap shows around the
 * selected box, in pixels of the picture.
 *
 * Measured in Windows 95 Paint, read once each but for the last case: every
 * box of the Select tool has a dashed frame in the view, a box only
 * selected and one whose pixels do not show, see Selection.hidden and
 * Selection.emptied, also at (0, 0). It is not the frame of the screen: it
 * has no handles, and with a picture larger than the screen its lines lie
 * on column x - 2 and x + w - 5 and on row y - 2 and y + h - 5 (box (x, y),
 * w by h pixels: 20 by 20, 40 by 30, 40 by 32, 150 by 40, 41 by 97 and 80
 * by 60 read): two pixels before the box at the left and the top, but four
 * pixels inside of it at the right and the bottom. Each side leaves out
 * the two pixels at either end, so the corners and the pixels next to them
 * are not drawn. With a picture that the view shows in the middle of the
 * screen, 400 by 300 pixels on a screen of 800 by 600 (read twice), all
 * lines lie three pixels further right and down: the frame keeps its place
 * on the screen as if the picture lay three pixels further in, where it
 * lies when it is larger than the screen. The line shows squares of four
 * by four pixels, navy and white in turns like a chessboard, which lie
 * still on the screen; their white pixels cover the picture. Where the
 * squares begin changed from one start of Windows 95 Paint to another.
 * Not measured: what sets them, so they lie still in the picture here, the
 * square of the columns 1 to 4 and the rows 3 to 6 navy; how large a
 * picture may be to be shown in the middle; a box at (1, 1) and one that
 * lies partly outside of the picture. Windows 95 Paint draws the lines
 * that lie outside of the picture on the margin of the view, which the
 * view here does not have, so they are left out.
 */
export function getViewFrame(
  { x, y, width, height }: Box,
  centered: boolean,
): FramePixel[] {
  const shift = centered ? CENTERED_SHIFT : 0;
  const left = x - 2 + shift;
  const top = y - 2 + shift;
  const right = x + width - 5 + shift;
  const bottom = y + height - 5 + shift;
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
 * Draws the frame of the selected box into a copy of the picture, see
 * getViewFrame().
 */
export function drawViewFrame(
  context: CanvasRenderingContext2D,
  box: Box,
  centered: boolean,
): void {
  for (const { x, y, dark } of getViewFrame(box, centered)) {
    context.fillStyle = dark ? DARK : LIGHT;
    context.fillRect(x, y, 1, 1);
  }
}
