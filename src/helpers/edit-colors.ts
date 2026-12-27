import type { DrawingContext } from '../models/drawing-context';
import type { Rgb } from './color-to-rgb';
import type { Point } from '../models/point';
import { isSameColor } from './black-and-white';
import { chooseSecondaryColor } from './selection';

/**
 * The two groups of cells of Options > Edit Colors.
 */
export type CellGroup = 'basic' | 'custom';

/**
 * A cell of Options > Edit Colors: its group and its number in the group,
 * row by row from the top, each row from the left.
 */
export interface Cell {
  group: CellGroup;
  index: number;
}

/**
 * Measured in Windows 95 Paint: both groups have 8 columns; the basic
 * colors have 6 rows, the custom colors 2.
 */
export const CELL_COLUMNS = 8;

export const CELL_ROWS: Readonly<Record<CellGroup, number>> = {
  basic: 6,
  custom: 2,
};

/**
 * Returns where the sunken frame of a cell lies, in pixels from the frame
 * of the group's first cell.
 *
 * Measured in Windows 95 Paint: the frame of each cell is 20 by 17 pixels;
 * basic cell (column c, row r) at x 19 + 25 c, y 90 + 22 r of the screen,
 * custom cell at x 19 + 25 c, y 256 + 22 r, with the dialog at (7, 42).
 */
export function getCellOffset(index: number): Point {
  return {
    x: 25 * (index % CELL_COLUMNS),
    y: 22 * Math.floor(index / CELL_COLUMNS),
  };
}

/**
 * Returns whether the corner pixel of a cell's dotted focus frame is a dot.
 * The dots of the frame are every other pixel, so this decides all of
 * them.
 *
 * Measured in Windows 95 Paint, with the dialog at (7, 42) of the screen:
 * the dots lie where x + y of the screen is odd, around basic cells 1, 19
 * and 40 and custom cell 0 (8 readings). With the frames 25 pixels apart in
 * a row and 22 between the rows, the corner is a dot in the columns 0, 2,
 * 4 and 6. The dots keep their place in the dialog: dragged by (2, 0),
 * (3, 0) and (3, 1), the whole dialog, its dots included, was the first
 * picture shifted by as much (3 of 3).
 */
export function isFocusCornerDot(index: number): boolean {
  return (index % CELL_COLUMNS) % 2 === 0;
}

/**
 * Where Options > Edit Colors puts its marks as it opens: the cell with the
 * black frame, and in each group the cell that gets the dotted focus frame
 * when the group gets the focus.
 */
export interface StartCells {
  chosen: Cell;
  focus: Record<CellGroup, number>;
}

/**
 * Returns the marks of Options > Edit Colors for the color it starts with.
 *
 * Measured in Windows 95 Paint on a screen of True Color: the basic cell
 * that holds the color has the black frame and the dotted focus frame
 * (black: cell 40, red: cell 8, 008080: cell 19). A color that no basic
 * cell holds gives the custom cell that holds it the black frame, with the
 * focus on basic cell 0 (10,200,30 in custom cell 1); a color that no cell
 * holds gives basic cell 0 both (10,200,30 with the custom cells white).
 * Entering a group later puts the dotted frame on its chosen cell, or on
 * cell 0 if it has none (Tab from basic cell 40 to custom cell 0). Not
 * measured: a color that two cells hold (cells 38 and 46, or two custom
 * cells); here the first one counts.
 */
export function findStartCells(
  color: string,
  basicColors: readonly string[],
  customColors: readonly string[],
): StartCells {
  const basic = basicColors.findIndex((cell) => isSameColor(cell, color));
  if (basic !== -1) {
    return {
      chosen: { group: 'basic', index: basic },
      focus: { basic, custom: 0 },
    };
  }
  const custom = customColors.findIndex((cell) => isSameColor(cell, color));
  if (custom !== -1) {
    return {
      chosen: { group: 'custom', index: custom },
      focus: { basic: 0, custom },
    };
  }
  return {
    chosen: { group: 'basic', index: 0 },
    focus: { basic: 0, custom: 0 },
  };
}

/**
 * Returns the cell that a key moves the dotted focus frame to in a group of
 * cells, or undefined for a key that does not move it.
 *
 * Measured in Windows 95 Paint: the arrows move the frame by one cell and
 * stop at the edges of the group, without going on in the next row (from
 * basic cell 40, Right 7 times: 47, Right once more: 47, Left: 46, Down:
 * 46, Up: 38; custom cell 0, Right: 1, Down: 9, Down: 9, Up twice: 1, and
 * from 7 Right: 7); Home goes to cell 0 and End to the last cell (47);
 * Left and Up at cell 0 stay. Among the custom cells End goes to their
 * last cell (15) and Home back to 0, and the black frame stays where it was
 * (2 of 2).
 */
export function moveCellFocus(
  index: number,
  key: string,
  rows: number,
): number | undefined {
  const column = index % CELL_COLUMNS;
  const row = Math.floor(index / CELL_COLUMNS);
  switch (key) {
    case 'ArrowLeft':
      return column > 0 ? index - 1 : index;
    case 'ArrowRight':
      return column < CELL_COLUMNS - 1 ? index + 1 : index;
    case 'ArrowUp':
      return row > 0 ? index - CELL_COLUMNS : index;
    case 'ArrowDown':
      return row < rows - 1 ? index + CELL_COLUMNS : index;
    case 'Home':
      return 0;
    case 'End':
      return rows * CELL_COLUMNS - 1;
    default:
      return undefined;
  }
}

/**
 * How Options > Edit Colors was opened: by the menu, by a double click of
 * the left button on a well of the color box, or by two clicks of the
 * right button on a well.
 */
export type EditColorsWay = 'menu' | 'left' | 'right';

/**
 * What Options > Edit Colors starts with and what its OK changes: a well of
 * the color box, and the primary or the secondary color.
 */
export interface EditColorsRequest {
  color: string;
  well: number;
  slot: 'primary' | 'secondary';
}

/**
 * Returns what Options > Edit Colors starts with and changes, for the way
 * it was opened; `well` is the well that was clicked for a double click.
 *
 * Measured in Windows 95 Paint: by the menu, the dialog starts with the
 * primary color (also one picked with Pick Color that no well holds), and
 * OK changes the well that was last clicked with the left button since
 * File > New (well 0 when none was), whatever the primary color is now,
 * and makes it the primary color: a right click on another well, two right
 * clicks with Esc, a line's color picked with Pick Color did not change
 * which well it was. The same with the color box floating or hidden. By a
 * double click of the left button, the dialog starts with that well's
 * color, and OK changes the well and makes it the primary color; by two
 * clicks of the right button, the same, and the well becomes the secondary
 * color, the primary stays.
 */
export function getEditColorsRequest(
  { colors, palette, selectedPaletteIndex }: DrawingContext,
  way: EditColorsWay,
  well = selectedPaletteIndex,
): EditColorsRequest {
  if (way === 'menu') {
    return {
      color: colors.primary,
      well: selectedPaletteIndex,
      slot: 'primary',
    };
  }
  return {
    color: palette[well],
    well,
    slot: way === 'left' ? 'primary' : 'secondary',
  };
}

/**
 * Gives the well and the color of a request the color that OK of Options >
 * Edit Colors closed with.
 *
 * Measured in Windows 95 Paint on a screen of True Color: the well shows
 * and draws exactly the color (0AC81E after 10,200,30, C89664 after
 * 200,150,100); what was drawn before keeps its color; Undo does not take
 * the change back, and the picture does not count as changed (File > New
 * asked nothing). OK without a change leaves the wells as they are and
 * makes the well the primary color. After Pick Color made the primary
 * another color than the well clicked last, the dialog opened with the
 * picked color, and OK without a change gave that color to the well
 * clicked last; the primary stayed it (2 of 2).
 */
export function applyEditedColor(
  drawingContext: DrawingContext,
  { well, slot }: EditColorsRequest,
  color: string,
): void {
  drawingContext.palette[well] = color;
  if (slot === 'primary') {
    drawingContext.colors.primary = color;
  } else {
    chooseSecondaryColor(drawingContext, color);
  }
}

/**
 * Returns a color of the dialog as the drawing context writes it,
 * "#RRGGBB".
 *
 * Measured in Windows 95 Paint at True Color: an edited color shows and
 * draws exactly as typed (10,200,30 as 0AC81E, 200,150,100 as C89664).
 */
export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b]
    .map((part) => part.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

/**
 * Returns the custom cell that Add to Custom Colors fills after the given
 * one: column by column, the upper cell first, and after the last one the
 * first again.
 *
 * Measured in Windows 95 Paint: 17 colors added in one opening went into
 * the cells 0, 8, 1, 9, 2, 10, ..., 7, 15 and 0 again; after a click on
 * cell 5 the next went into 5 and the one after into 13.
 */
export function getNextCustomCell(index: number): number {
  return index < CELL_COLUMNS
    ? index + CELL_COLUMNS
    : (index + 1) % CELL_COLUMNS;
}

/**
 * Returns whether a key press can choose an underlined letter of Options >
 * Edit Colors, where it could in another dialog (see isMnemonicPress()):
 * with Alt always, and alone only where the focus is not on the basic or
 * the custom colors (`onCells`).
 *
 * Measured in Windows 95 Paint, with the focus on the basic colors, two
 * rounds each: D and C alone in the small dialog, E and A alone in the
 * expanded one did nothing (no expansion, no focus moved, no color added).
 * With the focus on Define Custom Colors or on OK of the small dialog, D
 * alone expanded it, C gave the focus to the custom colors, O to the basic
 * colors, and A did nothing. Not measured: the letters alone on a push
 * button of the expanded dialog, which choose here as in the other
 * dialogs.
 */
export function choosesLetterHere(
  { altKey }: Pick<KeyboardEvent, 'altKey'>,
  onCells: boolean,
): boolean {
  return altKey || !onCells;
}

/**
 * Returns whether a box for a text that is open loses the keys until it is
 * clicked once Options > Edit Colors has closed (see
 * TextEditing.releaseKeys()), for the way the dialog was opened and
 * whether it closed with OK.
 *
 * Measured in Windows 95 Paint, two rounds: with a box open, a double
 * click on a well and OK without a change, the box stayed open, but a
 * letter typed then did not reach it; a click beside the box ended it.
 * Not measured: OK after the color was changed, which takes the keys
 * here as well; how the box gets the keys back, here by a click into it
 * as after a cancelled Custom Zoom; what the keys do meanwhile, here as
 * after that Custom Zoom (Ctrl+Z still takes back a character, Esc still
 * discards the box); Cancel, Esc and the close button, the dialog opened
 * by two right clicks or from the menu, after which the box takes the
 * keys again here.
 */
export function releasesTextKeys(way: EditColorsWay, ok: boolean): boolean {
  return ok && way === 'left';
}
