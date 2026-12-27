import type { Point } from '../models/point';
import type { Box } from '../models/selection';

/**
 * The colors of the line of the frame, as on the screen.
 */
const DARK = 'rgb(0 0 128)';
const LIGHT = '#ffffff';

/**
 * A pixel of the line of the frame: dark or light.
 */
export interface FramePixel extends Point {
  dark: boolean;
}

/**
 * Returns the pixels of the frame that View > View Bitmap shows around a
 * box whose pixels do not show, see Selection.hidden, in pixels of the
 * picture.
 *
 * Measured in Windows 95 Paint, with such a box of 80 by 60 pixels at
 * (80, 85): the view shows the picture as it is and a dashed frame, but not
 * the frame of the screen. Its line has no handles and lies on column 78
 * and 155 and on row 83 and 140: two pixels before the box at the left and
 * the top, but four pixels inside of it at the right and the bottom. Each
 * side leaves out the two pixels at either end, so the corners and the
 * pixels next to them are not drawn. The line shows squares of four by four
 * pixels, navy and white in turns like a chessboard, which lie still in
 * the picture: the square of the columns 1 to 4 and the rows 3 to 6 is
 * navy. Its white pixels cover the picture. Not measured: other sizes and places of
 * the box, whose frame lies the same way here.
 */
export function getHiddenBoxViewFrame({
  x,
  y,
  width,
  height,
}: Box): FramePixel[] {
  const left = x - 2;
  const top = y - 2;
  const right = x + width - 5;
  const bottom = y + height - 5;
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
 * Draws the frame of a box whose pixels do not show into a copy of the
 * picture, see getHiddenBoxViewFrame().
 */
export function drawHiddenBoxViewFrame(
  context: CanvasRenderingContext2D,
  box: Box,
): void {
  for (const { x, y, dark } of getHiddenBoxViewFrame(box)) {
    context.fillStyle = dark ? DARK : LIGHT;
    context.fillRect(x, y, 1, 1);
  }
}
