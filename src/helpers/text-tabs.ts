import type { Measure } from './text-caret';

/**
 * The letters whose average width sets the distance of the tab stops.
 */
const TAB_STEP_LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * How many average letters lie between two tab stops.
 */
const LETTERS_PER_TAB_STEP = 8;

/**
 * Returns how far the tab stops of a line lie apart, in pixels, given how
 * wide a part of a line is in the font of the text.
 *
 * Measured in Windows 95 Paint with Arial, Times New Roman and Courier New
 * at two sizes each (the stops and the widths of a to z 2 of 2, those of A
 * to Z 1 of 1): the stops lie eight times the average width of the letters
 * a to z and A to Z apart, rounded to the nearest whole
 * pixel: 72 pixels with Arial 12, 136 with Arial 24, 72 with Times New
 * Roman 12, 112 with Times New Roman 20, 64 with Courier New 10 and 104
 * with Courier New 16.
 *
 * Known difference: the letters are measured as the browser draws them,
 * whose widths are not those of the fonts of Windows 95. A browser drew the
 * 52 letters of Arial 12 516 pixels wide instead of 488, so that the stops
 * of Arial and Times New Roman lay one step of eight pixels further apart
 * there (80 instead of 72 with Arial 12), those of Courier New as measured.
 *
 * Not measured: bold and italic, whose letters are measured here as they
 * are drawn.
 */
export function getTabStep(measure: Measure): number {
  let sum = 0;
  for (const letter of TAB_STEP_LETTERS) {
    sum += measure(letter);
  }
  return LETTERS_PER_TAB_STEP * Math.round(sum / TAB_STEP_LETTERS.length);
}

/**
 * A part of a line between its tabs, and how far from the line's start it
 * begins.
 */
export interface TabbedRun {
  text: string;
  left: number;
}

/**
 * Returns the parts of a line between its tabs with the places where they
 * begin, and how wide the line is, given how wide a part without tabs is
 * and how far the tab stops lie apart, see getTabStep().
 *
 * Measured in Windows 95 Paint: a tab goes on to the next stop strictly
 * right of the text before it, counted from the line's start. In Courier
 * New, "abcdefgh" ended exactly on the first stop, and the tab after it
 * went on to the second (2 of 2). A line that the box breaks counts its
 * stops from its own start: tabs that no longer fit on a line of Arial 12
 * began the next ones, and the "c" after the last of them stood 72 pixels
 * into its line (1 of 1).
 */
export function getTabbedRuns(
  line: string,
  measure: Measure,
  step: number,
): { runs: TabbedRun[]; width: number } {
  const runs: TabbedRun[] = [];
  let width = 0;
  line.split('\t').forEach((text, index) => {
    if (index > 0) {
      width = getNextTabStop(width, step);
    }
    if (text) {
      runs.push({ text, left: width });
      width += measure(text);
    }
  });
  return { runs, width };
}

/**
 * Returns the place of the tab stop right of the given place. A font
 * without width has no stops, and a tab then takes no room.
 */
function getNextTabStop(place: number, step: number): number {
  return step > 0 ? (Math.floor(place / step) + 1) * step : place;
}

/**
 * Draws a line of a text with its tabs, see getTabbedRuns(), in the font
 * of the context, and returns how wide it is.
 */
export function fillTabbedText(
  context: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
): number {
  const measure: Measure = (part) => context.measureText(part).width;
  const { runs, width } = getTabbedRuns(line, measure, getTabStep(measure));
  for (const { text, left } of runs) {
    context.fillText(text, x + left, y);
  }
  return width;
}

/**
 * Returns a measure that takes the tabs of a part of a line into account,
 * see getTabbedRuns(), from one that does not.
 */
export function getTabbedMeasure(measure: Measure): Measure {
  const step = getTabStep(measure);
  return (part) => getTabbedRuns(part, measure, step).width;
}
