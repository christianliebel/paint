import type { DIALOG_HELP_TEXTS } from '../data/dialog-help';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';

/**
 * The key of a help text, see DIALOG_HELP_TEXTS.
 */
export type DialogHelpKey = keyof typeof DIALOG_HELP_TEXTS;

/**
 * A part of a dialog that shows a help window, with the boxes of the
 * elements it is made of on the page.
 */
export interface HelpPartBoxes {
  key: DialogHelpKey;
  boxes: Box[];
}

/**
 * The widths of the help window's text, in pixels from where its lines
 * begin.
 *
 * Measured in Windows 95 Paint, in the ink of the 20 different help windows
 * of the four dialogs and three of Edit Colors: a text that fits in one line
 * of at most 250 pixels is one line (159, 220, 224 and 250 pixels wide). One
 * that would fit in one line of at most 296 pixels but not of 250 is broken
 * where a line would grow wider than 250 (texts of 261, 289 and 294 pixels
 * became lines of 204 and 53, 235 and 50, 236 and 54). A longer text is
 * broken where a line would grow wider than 296: two lines are 296 pixels
 * wide, none is wider, and once the next word would have made a line of
 * 297. These are the bounds that fit every reading; they were not tried
 * with texts of chosen widths.
 */
const SHORT_LINE = 250;
const LONG_LINE = 296;

/**
 * The parts of the help window around its text, in pixels.
 *
 * Measured in Windows 95 Paint: the window is 30 pixels wider than its
 * longest line (15 of 20 windows; 28 or 31 for three with one line, by the
 * shape of their last letter) and at least 244 pixels wide (a line of 159
 * pixels, and lines of 204 and 53); it is 15 pixels high and 15 more for
 * each line (30, 45, 60 and 75 pixels for one to four lines). The text
 * begins 20 pixels right of its left edge, the tops of the capitals lie 10
 * pixels below its upper edge, and the lines are 15 pixels apart.
 */
export const HELP_WINDOW = {
  minWidth: 244,
  sides: 30,
  lineHeight: 15,
  rest: 15,
  textLeft: 20,
} as const;

/**
 * How far the shadow of the help window lies right of and below it.
 *
 * Measured in Windows 95 Paint: 6 pixels.
 */
export const HELP_SHADOW = 6;

/**
 * How far a help window keeps from the edges of the screen, and from the
 * part it belongs to, in pixels.
 */
const EDGE = 2;
const GAP = 10;

/**
 * Returns the box that holds all the given boxes, or nothing for none.
 */
export function joinBoxes(boxes: Box[]): Box | undefined {
  if (!boxes.length) {
    return undefined;
  }

  const left = Math.min(...boxes.map(({ x }) => x));
  const top = Math.min(...boxes.map(({ y }) => y));
  const right = Math.max(...boxes.map(({ x, width }) => x + width));
  const bottom = Math.max(...boxes.map(({ y, height }) => y + height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * Returns the part of a dialog that a point lies on: the first of the given
 * parts with a box that holds it, or nothing for the face of the dialog.
 *
 * Measured in Windows 95 Paint: every control is a part of its own, an
 * option button with its circle and its caption alike, and a group box is
 * one part with its caption, its frame and the space inside it that its
 * option buttons leave free. So the parts inside a group come before it.
 * The face of a dialog has no help window.
 */
export function findHelpPart(
  { x, y }: Point,
  parts: HelpPartBoxes[],
): HelpPartBoxes | undefined {
  return parts.find(({ boxes }) =>
    boxes.some(
      (box) =>
        x >= box.x &&
        x < box.x + box.width &&
        y >= box.y &&
        y < box.y + box.height,
    ),
  );
}

/**
 * Breaks a text into lines whose width the given function measures, where
 * a line would grow wider than the given width.
 */
function breakAt(
  words: string[],
  measure: (text: string) => number,
  width: number,
): string[] {
  const lines: string[] = [];
  let line = '';
  words.forEach((word) => {
    const longer = line ? `${line} ${word}` : word;
    if (line && measure(longer) > width) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  });
  lines.push(line);
  return lines;
}

/**
 * Breaks the text of a help window into its lines, see SHORT_LINE and
 * LONG_LINE.
 */
export function breakHelpText(
  text: string,
  measure: (text: string) => number,
): string[] {
  const whole = text.split(/\s+/).filter(Boolean).join(' ');
  const width = measure(whole);
  if (width <= SHORT_LINE) {
    return [whole];
  }

  return breakAt(
    whole.split(' '),
    measure,
    width <= LONG_LINE ? SHORT_LINE : LONG_LINE,
  );
}

/**
 * Returns the size of the help window for lines of the given widths, see
 * HELP_WINDOW.
 */
export function getHelpWindowSize(lineWidths: number[]): Size {
  const longest = Math.ceil(Math.max(0, ...lineWidths));
  return {
    width: Math.max(HELP_WINDOW.minWidth, longest + HELP_WINDOW.sides),
    height: HELP_WINDOW.rest + HELP_WINDOW.lineHeight * lineWidths.length,
  };
}

/**
 * Returns where the help window of a part lies on the screen: the upper left
 * corner of its frame.
 *
 * Measured in Windows 95 Paint, for all 20 parts of the four dialogs that
 * have a window of their own: the window and its shadow are centred on the
 * left edge of the part, not on the place that was clicked (three clicks on
 * the Width field, in its middle and near two corners, gave one place), and
 * its top lies 10 pixels below the top of the part. Near the left edge of
 * the screen it is pushed to x 2, near the right edge until its shadow ends
 * 2 pixels before the edge (an OK button of a dialog dragged to the lower
 * right, window from 526 to 791 with its shadow to 797 on a screen of 800).
 * Where it would reach below the screen it lies above the part instead, the
 * last row of its shadow 10 pixels above the part's top (one reading: a
 * window that would have ended at 615 on a screen of 600 lay from 493 to
 * 537 above a part at 554).
 *
 * Not measured: the lower edge exactly, a part near the upper edge too, and
 * a window wider than the screen, which is pushed to the left edge here.
 */
export function placeHelpWindow(
  part: Box,
  { width, height }: Size,
  screen: Size,
): Point {
  const outerWidth = width + HELP_SHADOW;
  const outerHeight = height + HELP_SHADOW;
  const centred = part.x - Math.floor(outerWidth / 2);
  const x = Math.max(EDGE, Math.min(centred, screen.width - EDGE - outerWidth));
  const below = part.y + GAP;
  const y =
    below + outerHeight > screen.height - EDGE
      ? part.y - GAP - outerHeight
      : below;
  return { x, y };
}

/**
 * What the question mark of a dialog does at the moment: nothing, the button
 * is held, or the pointer has the question mark.
 */
export type HelpState = 'idle' | 'held' | 'question';

/**
 * Where a press or a release of a mouse button lies.
 */
export type HelpTarget =
  'help-button' | 'close-button' | 'title-bar' | 'part' | 'face' | 'outside';

/**
 * Something the user does while a dialog with a question-mark button is
 * open.
 */
export type HelpInput =
  | {
      type: 'press' | 'release';
      button: 'left' | 'right';
      target: HelpTarget;
    }
  | { type: 'key'; key: string; shiftKey: boolean };

/**
 * What follows from a HelpInput.
 */
export interface HelpStep {
  state: HelpState;
  /**
   * Shows the help window of the part that was pressed, or of the one that
   * has the focus.
   */
  show?: 'pressed' | 'focused';
  /**
   * Opens the menu "What's This?" of the part that was released on.
   */
  menu?: true;
  /**
   * Closes the dialog as Cancel does.
   */
  close?: true;
  /**
   * Keeps the input from the dialog and from the application.
   */
  swallow: boolean;
}

/**
 * Returns what an input does to the question mark of a dialog.
 *
 * Measured in Windows 95 Paint:
 * - Pressing the button pushes it; released on it, the pointer has the
 *   question mark over the dialog and the button stays pushed; released
 *   elsewhere, nothing happens.
 * - With the question mark, a press on a part with help shows its help
 *   window and does not act on the part. A press on the dialog's face, its
 *   title bar or outside of the dialog ends it, nothing else; one on the
 *   button again keeps it, one on the close button closes the dialog. Esc
 *   ends it and leaves the dialog open, F1 shows the help window of the part
 *   that has the focus, every other key that was tried (Tab, Alt+I, the
 *   space bar, a letter) does nothing. The right button on a part opens its
 *   menu "What's This?" and keeps the question mark, on the face it does
 *   nothing.
 * - Without the question mark, the right button released on a part opens
 *   its menu, and Shift+F1 shows the help window of the part that has the
 *   focus.
 *
 * Not measured: whether a press or the release of the left button acts
 * with the question mark (the press here), the right button on the title
 * bar, its buttons or outside of the dialog (nothing here), Shift+F1 with
 * the question mark (as F1 here). F1 alone opens Paint's own help besides,
 * which the application does not have; it does nothing here.
 */
export function getHelpStep(state: HelpState, input: HelpInput): HelpStep {
  if (input.type === 'key') {
    return getKeyStep(state, input.key, input.shiftKey);
  }

  const { type, button, target } = input;
  if (state === 'held') {
    const released = type === 'release' && button === 'left';
    if (!released) {
      return { state, swallow: false };
    }
    return {
      state: target === 'help-button' ? 'question' : 'idle',
      swallow: false,
    };
  }

  if (button === 'right') {
    const opens = type === 'release' && target === 'part';
    return {
      state,
      ...(opens ? { menu: true } : {}),
      swallow: state === 'question' || opens,
    };
  }

  if (state === 'idle') {
    return {
      state: type === 'press' && target === 'help-button' ? 'held' : 'idle',
      swallow: false,
    };
  }

  return getQuestionPressStep(type, target);
}

/**
 * Returns what a press or release of the left button does while the
 * pointer has the question mark.
 */
function getQuestionPressStep(
  type: 'press' | 'release',
  target: HelpTarget,
): HelpStep {
  if (type === 'release' || target === 'help-button') {
    return { state: 'question', swallow: true };
  }
  if (target === 'close-button') {
    return { state: 'idle', close: true, swallow: true };
  }
  if (target === 'part') {
    return { state: 'idle', show: 'pressed', swallow: true };
  }
  return { state: 'idle', swallow: true };
}

/**
 * Returns what a key does to the question mark of a dialog.
 */
function getKeyStep(
  state: HelpState,
  key: string,
  shiftKey: boolean,
): HelpStep {
  if (state === 'question') {
    if (key === 'F1') {
      return { state: 'idle', show: 'focused', swallow: true };
    }
    return { state: key === 'Escape' ? 'idle' : 'question', swallow: true };
  }
  if (key === 'F1' && shiftKey) {
    return { state, show: 'focused', swallow: true };
  }
  return { state, swallow: false };
}

/**
 * The keys that do not take a help window away.
 */
const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta']);

/**
 * Returns whether a key takes a shown help window away. Measured in Windows
 * 95 Paint: a letter and Esc do, and neither acts on the dialog besides;
 * Ctrl alone does not. Not measured: Shift, Alt and the Windows key alone,
 * which do not either here.
 */
export function hidesHelpWindow(key: string): boolean {
  return !MODIFIER_KEYS.has(key);
}
