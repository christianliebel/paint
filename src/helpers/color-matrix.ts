import type { Point } from '../models/point';
import type { Field } from './edit-colors-fields';
import type { Hls } from './hls';

/**
 * The size of the color matrix of Options > Edit Colors inside its frame,
 * in pixels.
 *
 * Measured in Windows 95 Paint: the colors fill 175 by 187 pixels, (239,
 * 72) to (413, 258) of the screen, inside a frame of one pixel.
 */
export const MATRIX_SIZE = { width: 175, height: 187 } as const;

/**
 * The size of the luminosity bar inside its frame, in pixels.
 *
 * Measured in Windows 95 Paint: (431, 72) to (440, 258) of the screen, 10
 * by 187 pixels, every row one color.
 */
export const LUM_BAR_SIZE = { width: 10, height: 187 } as const;

/**
 * The number of blocks of the matrix across and down.
 */
export const MATRIX_BLOCKS = { columns: 60, rows: 30 } as const;

/**
 * A solid block of the color matrix: its place and size in pixels from the
 * upper left corner of the colors, and the color it shows.
 */
export interface MatrixBlock {
  x: number;
  y: number;
  width: number;
  height: number;
  color: Hls;
}

function getColumnStart(column: number): number {
  return Math.round((column * MATRIX_SIZE.width) / MATRIX_BLOCKS.columns);
}

function getRowStart(row: number): number {
  return Math.floor((row * MATRIX_SIZE.height) / MATRIX_BLOCKS.rows);
}

/**
 * Returns the blocks of the color matrix, row by row from the top.
 *
 * Measured in Windows 95 Paint at True Color: 60 columns by 30 rows of
 * solid blocks; column i begins at x round(i * 175 / 60) (0, 3, 6, 9, 12,
 * 15, 18, 20, ...: 3 or 2 pixels wide), row j at y floor(j * 187 / 30) (0,
 * 6, 12, 18, 24, 31, ...: 6 or 7 rows). Block (i, j) is Hue 4 i, Sat 240 -
 * 8 j and Lum 120, converted to red, green and blue exactly (the first row
 * 255,0,0; 255,26,0; 255,51,0 ...). The matrix does not change with the
 * luminosity or the color of the dialog; 32705 of its 32725 pixels were
 * these colors, the rest the cross.
 */
export function getMatrixBlocks(): MatrixBlock[] {
  const blocks: MatrixBlock[] = [];
  for (let row = 0; row < MATRIX_BLOCKS.rows; row++) {
    const y = getRowStart(row);
    const height = getRowStart(row + 1) - y;
    for (let column = 0; column < MATRIX_BLOCKS.columns; column++) {
      const x = getColumnStart(column);
      blocks.push({
        x,
        y,
        width: getColumnStart(column + 1) - x,
        height,
        color: { h: 4 * column, s: 240 - 8 * row, l: 120 },
      });
    }
  }
  return blocks;
}

/**
 * The rows at which the bands of the luminosity bar begin, from the top of
 * the bar's colors.
 *
 * Measured in Windows 95 Paint at True Color, with three colors: the first
 * and the last band are 4 rows high, the others 6 or 7. No formula of the
 * kind floor((a k + b) / c) gives all of them.
 */
const LUM_BAND_STARTS = [
  0, 4, 10, 16, 22, 28, 35, 41, 47, 53, 60, 66, 72, 78, 85, 91, 97, 103, 109,
  116, 122, 128, 134, 141, 147, 153, 159, 166, 172, 178, 183,
];

/**
 * A band of the luminosity bar: the row it begins at, how many rows it
 * has, and its luminosity.
 */
export interface LumBand {
  y: number;
  height: number;
  l: number;
}

/**
 * Returns the bands of the luminosity bar from the top.
 *
 * Measured in Windows 95 Paint at True Color: 31 bands, band k with Lum 240
 * - 8 k and the dialog's Hue and Sat, converted exactly; every row is one
 * color over the bar's width.
 */
export function getLumBands(): LumBand[] {
  return LUM_BAND_STARTS.map((y, index) => ({
    y,
    height: (LUM_BAND_STARTS[index + 1] ?? LUM_BAR_SIZE.height) - y,
    l: 240 - 8 * index,
  }));
}

/**
 * Divides a number that is not negative and rounds to the nearest integer,
 * a half down.
 */
function roundHalfDown(dividend: number, divisor: number): number {
  return Math.floor((2 * dividend + divisor - 1) / (2 * divisor));
}

/**
 * Returns the point that the cross of the matrix lies around, in pixels
 * from the upper left corner of the colors.
 *
 * Measured in Windows 95 Paint at True Color, on 18 screens: x is round(Hue
 * * 175 / 239), y round((240 - Sat) * 186 / 240) (120/120 at (88, 93),
 * 160/0 at (117, 186), 239/0 at (175, 186), one beyond the last column,
 * 0/240 at (0, 0)). A half of y is rounded up: Sat 100 typed put the cross
 * at y 109 (108.5), two readings; counted from the top, the arrow of the
 * luminosity bar rounds the same way.
 */
export function getCrossCenter({ h, s }: Pick<Hls, 'h' | 's'>): Point {
  return {
    x: Math.round((h * MATRIX_SIZE.width) / 239),
    y: Math.round(((240 - s) * 186) / 240),
  };
}

/**
 * Returns the row that the tip of the arrow beside the luminosity bar
 * points at, from the top of the bar's colors.
 *
 * Measured in Windows 95 Paint at True Color: 186 - round(Lum * 186 / 240)
 * with a half rounded down (Lum 0 at 186, 1 at 185, 2 at 184, 6 at 181, 60
 * at 140, 120 at 93, 121 at 92, 239 at 1, 240 at 0).
 */
export function getArrowRow(l: number): number {
  return 186 - roundHalfDown(l * 186, 240);
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max);
}

/**
 * Returns whether a point lies on the colors of the matrix or of the bar,
 * of the given size, in pixels from their upper left corner.
 *
 * Measured in Windows 95 Paint: a click on the frames or beside them
 * changes nothing (x 237, 238, 414 and 416 beside the matrix, y 70, 71, 259
 * and 261; x 429, 442 and 445 beside the bar, y 70 and 260).
 */
export function isOnColors(
  { x, y }: Point,
  size: { width: number; height: number },
): boolean {
  return x >= 0 && y >= 0 && x < size.width && y < size.height;
}

/**
 * Returns the hue and the saturation that a press on the matrix, or a drag
 * that began there, chooses, from a point in pixels from the upper left
 * corner of the colors; a point beside the matrix counts as its nearest
 * edge.
 *
 * Measured in Windows 95 Paint: Hue round(x * 239 / 174) (x 0 is 0, 1 is 1,
 * 61 is 84, 173 is 238, 174 is 239; 30 clicks), Sat round((186 - y) * 240 /
 * 186) (y 0 is 240, 93 is 120, 186 is 0; 24 clicks); a drag that went on
 * to (261, 228) chose 239/0, to (-39, -52) 0/240; a half of the hue (x 87)
 * is rounded up to 120, with 118 at x 86 and 121 at x 88 (2 of 2).
 */
export function getMatrixColor({ x, y }: Point): Pick<Hls, 'h' | 's'> {
  return {
    h: Math.round((clamp(x, 174) * 239) / 174),
    s: Math.round(((186 - clamp(y, 186)) * 240) / 186),
  };
}

/**
 * Returns the luminosity that a press on the bar, or a drag that began
 * there, chooses, from a row in pixels from the top of the bar's colors; a
 * row above or below counts as the nearest edge.
 *
 * Measured in Windows 95 Paint: round((186 - y) * 240 / 186) (y 0 is 240,
 * 186 is 0; 22 clicks); a drag to row 28 chose 204, to 128 75, to 258 0,
 * to -32 240.
 */
export function getBarLum(y: number): number {
  return Math.round(((186 - clamp(y, 186)) * 240) / 186);
}

/**
 * The two areas of the expanded dialog that a press of the left button
 * chooses a color on.
 */
export type ColorsArea = 'matrix' | 'bar';

/**
 * Returns whether the matrix shows its cross while the left button is held
 * on the given area, or on none.
 *
 * Measured in Windows 95 Paint at True Color: while the left button was
 * held on the matrix, only the pointer was black inside it (47 pixels);
 * after the release the cross was back (60 more). During a drag on the
 * luminosity bar the cross stayed.
 */
export function showsCross(held: ColorsArea | undefined): boolean {
  return held !== 'matrix';
}

/**
 * What happened in the expanded dialog, as far as the place of the cross
 * goes: a press or a drag on the matrix that ended at a point (in pixels
 * from the upper left corner of the colors), a keystroke in a field (its
 * text afterwards, and whether it was refused, see inputField()), a chosen
 * cell, or anything else (Tab, a press on the luminosity bar, Add to Custom
 * Colors, a press on the dialog's face).
 */
export type CrossEvent =
  | { type: 'press'; point: Point }
  | { type: 'type'; field: Field; text: string; refused: boolean }
  | { type: 'cell' }
  | { type: 'other' };

/**
 * Returns where the cross lies after what happened, in pixels from the upper
 * left corner of the colors, from where it lay before and the hue and the
 * saturation before and after. When the dialog opens it lies at the place
 * of the numbers, see getCrossCenter().
 *
 * Measured in Windows 95 Paint at True Color, 68 readings right after a
 * press on the matrix, 10 of them predicted before, all at the point where the
 * button was released, kept inside the colors (88 of the 175 columns would
 * be one column further right by the numbers; a drag beyond an edge keeps
 * the pointer inside the colors), and these changes afterwards, one
 * coordinate at a time: a keystroke taken in Hue, also the same digits
 * again, puts x at the place of the numbers and leaves y; one in Sat puts
 * y there and leaves x; one in Red, Green or Blue, also the field's own
 * value again, puts both there; a click on a basic or custom cell puts
 * both there if its hue or saturation differs, and leaves the cross where
 * it is if both are the same (also with another luminosity); a keystroke
 * in Lum, a click or a drag on the luminosity bar, Tab through the fields,
 * Add to Custom Colors and a click on the dialog's face leave it. Rows of
 * the press and of the numbers never differ, so only x tells the press's
 * place from the numbers'.
 *
 * Measured as well (2 of 2 each): a refused letter in Hue, a field emptied
 * with Delete and Tab afterwards leave the cross; text pasted into a field
 * counts as typed (Lum's 90 pasted into Hue moved the cross at once to the
 * place of 90); a cell chosen with the arrows and the space bar puts the
 * cross where a click on it does.
 */
export function getNextCrossPlace(
  before: Point,
  event: CrossEvent,
  hlsBefore: Pick<Hls, 'h' | 's'>,
  hlsAfter: Pick<Hls, 'h' | 's'>,
): Point {
  const formula = getCrossCenter(hlsAfter);
  switch (event.type) {
    case 'press':
      return { x: clamp(event.point.x, 174), y: clamp(event.point.y, 186) };
    case 'type':
      if (event.refused || event.text === '' || event.field === 'l') {
        return before;
      }
      if (event.field === 'h') {
        return { x: formula.x, y: before.y };
      }
      return event.field === 's' ? { x: before.x, y: formula.y } : formula;
    case 'cell':
      return hlsBefore.h === hlsAfter.h && hlsBefore.s === hlsAfter.s
        ? before
        : formula;
    default:
      return before;
  }
}
