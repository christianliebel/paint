import type { DIALOG_HELP_TEXTS } from '../data/dialog-help';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';

/**
 * The key of a help text, see DIALOG_HELP_TEXTS.
 */
export type DialogHelpKey = keyof typeof DIALOG_HELP_TEXTS;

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
 * A part of a dialog with the elements it is made of.
 */
export interface HelpPartElements<E> {
  key: DialogHelpKey;
  elements: E[];
}

/**
 * Returns the part of a dialog that what lies under the pointer belongs to:
 * the first of the given parts with an element that holds it, or nothing
 * for the face of the dialog and for nothing at all. In the application,
 * what lies under the pointer is the element there, so that a window in
 * front of the dialog covers its parts.
 *
 * Measured in Windows 95 Paint: every control is a part of its own, an
 * option button with its circle and its caption alike, and a group box is
 * one part with its caption, its frame and the space inside it that its
 * option buttons leave free. So the parts inside a group come before it.
 * The face of a dialog has no help window.
 */
export function findHelpPart<E, H>(
  hit: H | undefined,
  parts: HelpPartElements<E>[],
  holds: (element: E, hit: H) => boolean,
): HelpPartElements<E> | undefined {
  return hit === undefined
    ? undefined
    : parts.find(({ elements }) =>
        elements.some((element) => holds(element, hit)),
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
 * Returns the words of a text joined by single spaces.
 */
function joinWords(text: string): string {
  return text.split(/\s+/).filter(Boolean).join(' ');
}

/**
 * Breaks the text of a help window into its lines, see SHORT_LINE and
 * LONG_LINE.
 */
export function breakHelpText(
  text: string,
  measure: (text: string) => number,
): string[] {
  const whole = joinWords(text);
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
 * Breaks a text into lines where a line would grow wider than the given
 * width, from the first word on: as the pop-ups of the topic window do,
 * see getPopupLineWidth().
 */
export function breakHelpTextAt(
  text: string,
  measure: (text: string) => number,
  width: number,
): string[] {
  return breakAt(joinWords(text).split(' '), measure, width);
}

/**
 * Returns how far apart the lines of a help window lie, in pixels, for a
 * font of the given size in pixels, see HELP_WINDOW. The measured 15
 * pixels hold for fonts up to 12 pixels; a larger font gets lines 3 pixels
 * further apart than its size, rounded up, so that they do not run into
 * each other (the app's own: only the original's face was measured).
 */
export function getHelpLineHeight(fontSize: number): number {
  return Math.max(HELP_WINDOW.lineHeight, Math.ceil(fontSize) + 3);
}

/**
 * Returns the size of the help window for lines of the given widths that
 * lie the given distance apart, see HELP_WINDOW and getHelpLineHeight().
 */
export function getHelpWindowSize(
  lineWidths: number[],
  lineHeight: number,
): Size {
  const longest = Math.ceil(Math.max(0, ...lineWidths));
  return {
    width: Math.max(HELP_WINDOW.minWidth, longest + HELP_WINDOW.sides),
    height: HELP_WINDOW.rest + lineHeight * lineWidths.length,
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
 * Where its shadow would reach below the screen it lies above the part
 * instead, the last row of its shadow 10 pixels above the part's top (a
 * window that would have ended at 615 on a screen of 600 lay from 493 to
 * 537 above a part at 554). Where its shadow fits, it stays below and is
 * pushed up until its shadow ends 2 pixels before the edge: with a dialog
 * dragged down, Width's window, 30 pixels high, lay at 562 for a field at
 * 552, 553 and 554, and above at 509 for one at 555; Pels' window, 45 high,
 * lay at 547 for Pels at 537, 538 and 539, and above at 479 for 540.
 *
 * Not measured: a part near the upper edge (out of reach on that screen),
 * and a window wider than the screen, which is pushed to the left edge
 * here.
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
    below + outerHeight > screen.height
      ? part.y - GAP - outerHeight
      : Math.min(below, screen.height - EDGE - outerHeight);
  return { x, y };
}

/**
 * What the help of a dialog does at the moment: nothing, the question-mark
 * button is held, the pointer has the question mark, or a help window
 * shows; and, with the left mouse button held after a press with the
 * question mark or on a help window, see HELD_STATES: the question-mark
 * button pressed again (`held-again`), and after Esc (`held-ending`), the
 * close button (`closing`), the title bar (`title-held`), the help window
 * (`window-held`); and the close button held without the question mark
 * (`close-held`).
 */
export type HelpState =
  | 'idle'
  | 'held'
  | 'close-held'
  | 'question'
  | 'shown'
  | 'held-again'
  | 'held-ending'
  | 'closing'
  | 'title-held'
  | 'window-held';

/**
 * The states in which the left mouse button is held, see getHeldStep().
 */
const HELD_STATES = new Set<HelpState>([
  'held',
  'close-held',
  'held-again',
  'held-ending',
  'closing',
  'title-held',
  'window-held',
]);

/**
 * Where a press or a release of a mouse button lies: on a button of the
 * title bar, on the title bar, on a part with help that is a field that can
 * be typed into or another one, on the dialog's face, outside of the
 * dialog (also where a window lies in front of it), or, for the press of
 * the left button, on the help window that shows.
 */
export type HelpTarget =
  | 'help-window'
  | 'help-button'
  | 'close-button'
  | 'title-bar'
  | 'field'
  | 'part'
  | 'face'
  | 'outside';

/**
 * Something the user does while a dialog with a question-mark button is
 * open and in front.
 */
export type HelpInput =
  | {
      type: 'press' | 'release';
      button: 'left' | 'right' | 'middle';
      target: HelpTarget;
    }
  | {
      type: 'key';
      key: string;
      /**
       * The key's place on the keyboard, as KeyboardEvent.code.
       */
      code?: string;
      shiftKey: boolean;
      ctrlKey?: boolean;
      altKey?: boolean;
      metaKey?: boolean;
      /**
       * Whether the focus is in a field that can be typed into.
       */
      inField?: boolean;
      /**
       * Whether the focus is on a push button or an option button.
       */
      onButton?: boolean;
      /**
       * Whether the focus is on a list of cells, the colours of Edit Colors.
       */
      inCells?: boolean;
      /**
       * Whether the key is part of what an input method composes.
       */
      isComposing?: boolean;
    };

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
   * Takes the help window away.
   */
  hide?: true;
  /**
   * Opens the menu "What's This?" of the part that was released on, or of
   * the one that has the focus, at the pointer (`focused`).
   */
  menu?: true | 'focused';
  /**
   * Closes the dialog as Cancel does.
   */
  close?: true;
  /**
   * Keeps the focus where it is, against the press of a mouse button.
   */
  keepFocus?: true;
  /**
   * Opens the menu of the title bar at the pointer, as the release of the
   * right button on the title bar does.
   */
  titleMenu?: true;
  /**
   * Keeps the key until the left button is released, see getHeldKeyStep().
   */
  keep?: true;
  /**
   * Lets the keys kept meanwhile act now, one after the other, by the rules
   * of the question mark, see getQuestionKeyStep().
   */
  replay?: true;
  /**
   * Lets the option button whose press a help window interrupted act late,
   * see DEFERRED_CLICK.
   */
  lateClick?: true;
  /**
   * Keeps the input from the dialog and from the application.
   */
  swallow: boolean;
}

const isPart = (target: HelpTarget): boolean =>
  target === 'part' || target === 'field';

/**
 * Returns what an input does to the help of a dialog.
 *
 * Measured in Windows 95 Paint:
 * - Pressing the question-mark button pushes it; released on it, the
 *   pointer has the question mark over the dialog and the button stays
 *   pushed; released elsewhere, nothing happens.
 * - With the question mark, a press on a part with help shows its help
 *   window and does not act on the part, and its release does nothing. A
 *   press on the dialog's face, its title bar or outside of the dialog ends
 *   it, nothing else. A press on the button again keeps the button pushed
 *   and the question mark, and so does its release on it; released off it,
 *   the question mark ends. A press on the close
 *   button ends the question mark and pushes the close button, and its
 *   release there closes the dialog. While the button is held the pointer
 *   is the arrow, see getHeldStep(). The right button on a part, a field
 *   for text too, opens its menu "What's This?" and keeps the question
 *   mark; on the face it does nothing.
 * - Without the question mark, the right button released on a part opens
 *   its menu, but on a field that can be typed into the field's own menu
 *   opens (a disabled field is a part as any other); while it is held on a
 *   part, the focus stays where it was (the Width field kept its selected
 *   text while the button was held on Pels).
 * - A press of either button takes a help window away and acts as it would
 *   without it; but a press of the left button on the help window itself
 *   does nothing more, wherever the window lies: over the face, over
 *   Height's field (which got no focus, an x typed afterwards went into
 *   Width) and over an option button of Stretch and Skew (not chosen), and
 *   over Paint's picture off the dialog (no dot drawn). The window stays
 *   while the button is held and goes at its release.
 * - With the question mark, the right button pressed on the title bar
 *   changes nothing (the question-mark button stays pushed, the pointer
 *   keeps the question mark); its release there ends the question mark and
 *   opens the menu of the title bar at the pointer. So does its release on
 *   the title bar after a press on the dialog's face, which changed
 *   nothing either.
 * - The middle button, which Windows 95 hears (an inactive dialog became
 *   active at a middle press on its face), presses and chooses nothing,
 *   with the question mark and without it: on OK, Cancel, Default, an
 *   option button, a field, the face, the title bar, Close and the
 *   question-mark button the focus and a field's selection stay, and the
 *   question mark stays. A help window goes at a middle press on the
 *   dialog anywhere but on the help window itself, where it stays (read
 *   on the push buttons, an option button, the face, the title bar, Close
 *   and the question-mark button); nothing is pressed or chosen then
 *   either. The same in Stretch and Skew and Edit Colors, and in the
 *   message box and About without a help window. A middle press on
 *   Width's field while OK's help window showed took the window away and
 *   left the focus on OK (2 of 2), as here.
 *
 * With the question mark, the right button pressed on Width's field, on
 * Inches or outside of the dialog and released on the title bar does the
 * same: the press does nothing, the release ends the question mark and
 * opens the menu of the title bar at the pointer.
 */
export function getHelpStep(state: HelpState, input: HelpInput): HelpStep {
  if (input.type === 'key') {
    return getKeyStep(state, input);
  }

  const { type, button, target } = input;
  if (button === 'middle') {
    return getMiddleButtonStep(state, type, target);
  }
  if (state === 'shown') {
    return getShownStep(input);
  }
  if (HELD_STATES.has(state)) {
    return getHeldStep(state, input);
  }
  if (button === 'right') {
    return getRightButtonStep(state, input);
  }
  if (state === 'idle') {
    return {
      state: (type === 'press' && IDLE_PRESSES[target]) || 'idle',
      swallow: false,
    };
  }

  return getQuestionPressStep(type, target);
}

/**
 * Returns whether the help follows a press of the left button that is
 * held, see HELD_STATES and getHeldStep().
 */
export function holdsPress(state: HelpState): boolean {
  return HELD_STATES.has(state);
}

/**
 * Returns whether a press keeps the focus where it is while the menu
 * "What's This?" of a part is open without the question mark. The press
 * closes the menu and does what it does anyway; a press of the right button
 * on a part then keeps the focus as it does without the menu, see
 * getHelpStep().
 *
 * Measured in Windows 95 Paint, in Image > Attributes: with "What's This?"
 * open on Pels, the right button pressed on Inches closed the menu at the
 * press, and its release opened "What's This?" at Inches; Width kept the
 * focus with its text selected, and Pels stayed chosen. A click on Cancel
 * closed the menu and the dialog. Measured as well, with the focus on
 * Pels after Shift+F10: the right button pressed and released on OK or
 * Default closed the menu and opened "What's This?" there, and after Esc
 * the focus was still on Pels; on Width it opened the field's own menu,
 * and Width had the focus with its text selected (2 of 2 each).
 */
export function keepsFocusFromMenu(input: HelpInput): boolean {
  return !!getHelpStep('idle', input).keepFocus;
}

type ButtonInput = Extract<HelpInput, { type: 'press' | 'release' }>;

/**
 * Follows a button while a help window shows, see getHelpStep().
 */
function getShownStep(input: ButtonInput): HelpStep {
  if (input.type === 'release') {
    return { state: 'shown', swallow: false };
  }
  return input.target === 'help-window'
    ? { state: 'window-held', swallow: true }
    : { ...getHelpStep('idle', input), hide: true };
}

/**
 * Follows a button while the left button is held in one of HELD_STATES,
 * see getHelpStep(): what its release does. The question-mark button held
 * without the question mark is the button's own, the others are kept from
 * the dialog.
 *
 * Measured in Windows 95 Paint, in Image > Attributes: the question-mark
 * button pressed again with the question mark and released on it keeps the
 * question mark, after Esc its release ends it; moved off onto the title
 * bar, it comes up, and its release there ends the question mark (a click
 * on Inches afterwards chose Inches); moved off and back on, it is pushed
 * again, and its release keeps the question mark. The keys typed
 * meanwhile act at the release, wherever it is, see getKeyStep(). The
 * close button pressed
 * with the question mark closes the dialog at its release on it (as Cancel
 * does, as without the question mark: the size typed was not taken;
 * nothing under it acted, with Close over a tool, a colour and the
 * picture). The release after a press on the
 * title bar does nothing. The help window held goes at the release.
 *
 * Without the question mark, measured the same way: Esc and Enter while the
 * close button is held do nothing, and nor does its release elsewhere;
 * moved off, Esc, moved back and released there, it closes the dialog.
 * The press and the release are the button's own.
 *
 * With the question mark, measured twice each: the close button pressed,
 * the question mark ended at the press; slid onto the dialog's face or
 * out of the dialog over the picture and released there, nothing more
 * happened: the dialog stayed, nothing was drawn.
 *
 * Measured, but not built: the help window held with the left button,
 * moved onto OK and the right button pressed there: with the left button
 * released first the help window went and the right release opened "What's
 * This?" at the pointer; with the right one released first the help
 * window's own menu opened. Here the right button does nothing while the
 * left one is held, and OK acts at the left release. Without the question
 * mark, the left button held on OK and a right click on another part
 * opened "What's This?", whose entry showed OK's help, and OK did not act
 * at its release; here the right press moves the focus and opens no menu.
 */
function getHeldStep(
  state: HelpState,
  { type, button, target }: ButtonInput,
): HelpStep {
  const own = state === 'held' || state === 'close-held';
  if (type !== 'release' || button !== 'left') {
    return { state, swallow: !own };
  }
  switch (state) {
    case 'held':
      return {
        state: target === 'help-button' ? 'question' : 'idle',
        swallow: false,
      };
    case 'close-held':
      return { state: 'idle', swallow: false };
    case 'held-again':
      return {
        state: target === 'help-button' ? 'question' : 'idle',
        replay: true,
        swallow: true,
      };
    case 'closing':
      return target === 'close-button'
        ? { state: 'idle', close: true, swallow: true }
        : { state: 'idle', swallow: true };
    case 'window-held':
      return { state: 'idle', hide: true, lateClick: true, swallow: true };
    default:
      return { state: 'idle', swallow: true };
  }
}

/**
 * Follows the middle button, see getHelpStep().
 */
function getMiddleButtonStep(
  state: HelpState,
  type: 'press' | 'release',
  target: HelpTarget,
): HelpStep {
  if (type !== 'press' || target === 'outside') {
    return { state, swallow: false };
  }
  return state === 'shown' && target !== 'help-window'
    ? { state: 'idle', hide: true, keepFocus: true, swallow: false }
    : { state, keepFocus: true, swallow: false };
}

/**
 * Returns what the right button does without the question mark or with it.
 */
function getRightButtonStep(
  state: HelpState,
  { type, target }: ButtonInput,
): HelpStep {
  const question = state === 'question';
  if (type === 'release' && question && target === 'title-bar') {
    return { state: 'idle', titleMenu: true, swallow: true };
  }
  if (type === 'press') {
    return target === 'part' && !question
      ? { state, keepFocus: true, swallow: false }
      : { state, swallow: question };
  }

  const opens = target === 'part' || (question && target === 'field');
  return opens
    ? { state, menu: true, swallow: true }
    : { state, swallow: question };
}

/**
 * Returns what a press or release of the left button does while the
 * pointer has the question mark.
 */
function getQuestionPressStep(
  type: 'press' | 'release',
  target: HelpTarget,
): HelpStep {
  if (type === 'release') {
    return { state: 'question', swallow: true };
  }
  const held = QUESTION_PRESSES[target];
  if (held) {
    return { state: held, swallow: true };
  }
  if (isPart(target)) {
    return { state: 'shown', show: 'pressed', swallow: true };
  }
  return { state: 'idle', swallow: true };
}

/**
 * The buttons of the title bar whose press without the question mark holds
 * the left button in a state of its own, see getHeldStep(). They are the
 * buttons' own, the help only follows them.
 */
const IDLE_PRESSES: Partial<Record<HelpTarget, HelpState>> = {
  'help-button': 'held',
  'close-button': 'close-held',
};

/**
 * The parts whose press with the question mark holds the left button in a
 * state of its own, see getHeldStep().
 */
const QUESTION_PRESSES: Partial<Record<HelpTarget, HelpState>> = {
  'help-button': 'held-again',
  'close-button': 'closing',
  'title-bar': 'title-held',
};

/**
 * A key that the help of a dialog hears, see HelpInput.
 */
export type KeyInput = Extract<HelpInput, { type: 'key' }>;

/**
 * Returns whether a key is left to the field that has the focus while the
 * pointer has the question mark: a key that the field handles itself.
 *
 * Measured in Windows 95 Paint, in Image > Attributes with the focus in
 * Width and its text selected: a letter, a digit and the space bar were
 * typed into the field, Backspace and Delete deleted its text, the left
 * arrow moved the caret, Ctrl+C copied the text and Ctrl+V pasted, and
 * Shift+F10 opened the field's own menu; the question mark stayed each
 * time. The same with a
 * letter in the Horizontal field of Stretch and Skew. The rule that these
 * readings show is that the field gets what it handles itself, so every
 * key a field handles is left to it here, though these were not read one
 * by one: every character typed (punctuation marks too, with AltGr too, and
 * what a dead key or an input method composes), the arrows, Home and End
 * (with Shift or Ctrl as well), Ctrl with A, C, V, X, Y and Z, and Shift
 * or Ctrl with Insert. The Command key stands for Ctrl, as the browser copies
 * and pastes with it. Alt with a key is the dialog's, and so are the keys
 * not named here.
 */
function reachesField({
  key,
  shiftKey,
  ctrlKey,
  altKey,
  metaKey,
  isComposing,
}: KeyInput): boolean {
  if (isComposing || key === 'Dead' || key === 'Process') {
    return true;
  }
  const typed = key.length === 1;
  if (altKey) {
    // AltGr, which the browser reports as Ctrl and Alt together.
    return typed && !!ctrlKey && !metaKey;
  }
  if (ctrlKey || metaKey) {
    return FIELD_CTRL_KEYS.has(typed ? key.toLowerCase() : key);
  }
  return (
    typed ||
    FIELD_KEYS.has(key) ||
    (shiftKey && (key === 'F10' || key === 'Insert'))
  );
}

const FIELD_KEYS = new Set([
  'Backspace',
  'Delete',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

const FIELD_CTRL_KEYS = new Set([
  'a',
  'c',
  'v',
  'x',
  'y',
  'z',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'Insert',
]);

/**
 * The keys that a list of cells gets with the question mark, see
 * getQuestionKeyStep().
 */
const CELL_KEYS = new Set([
  ' ',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

/**
 * Returns what a key does while the pointer has the question mark.
 *
 * Measured in Windows 95 Paint, in the four dialogs and in Options > Edit
 * Colors: the keys reach the part that has the focus, but not the keys of
 * the dialog. So a field gets the keys it handles itself and the question
 * mark stays, see reachesField(). Tab, Shift+Tab, Enter, Alt with a letter
 * and the arrows between option buttons do nothing (the focus stayed,
 * Inches was not chosen, OK did not act), and so does a letter on an
 * option button. The space bar on an option button (Pels, and the first
 * option button of Stretch and Skew, Flip and Rotate and Custom Zoom) or a
 * push button (OK) ends the question mark at the press, and its release
 * acts as it does without it: OK closed the dialog. With the focus on OK or
 * on an option button, the arrows, Home, End, Page Up, Page Down, F2, a
 * letter that is no mnemonic, a digit, Backspace, Delete, Shift alone, Alt
 * alone and F10 do nothing and the question mark stays. The colour cells
 * of Edit Colors get the arrows, Home, End and the space bar as a field
 * gets its keys: the choice moves (at the edge nothing happens; Home to the
 * first cell, End to the last basic one), the space bar chooses the cell
 * that has the focus, and the question mark stays. Esc ends the
 * question mark and leaves the dialog open; F1 and Shift+F1 show the help
 * window of the part that has the focus at once, and F1 opens no help of
 * Paint then.
 *
 * Measured as well: x, Tab, Enter, Page Up and Page Down on the colour
 * cells do nothing. Shift+F10 on a push button (OK, Default) or an option
 * button (Pels) opens the menu "What's This?" at the pointer, as without
 * the question mark, and the question-mark button stays pushed; Esc then
 * closes the menu and ends the question mark. So does Shift+F10 on the
 * basic colours of Edit Colors (the black one chosen and focused).
 *
 * The context-menu key with the focus on OK did what Shift+F10 does (2 of
 * 2), as here. Not measured: the context-menu key and the custom colours,
 * which do what Shift+F10 does on the basic colours here; the keys not
 * named, which do nothing here.
 */
function getQuestionKeyStep(input: KeyInput): HelpStep {
  const { key, inField, onButton, inCells, altKey, ctrlKey, metaKey } = input;
  const plain = !altKey && !ctrlKey && !metaKey;
  if (key === 'F1') {
    return { state: 'shown', show: 'focused', swallow: true };
  }
  if (key === 'Escape') {
    return { state: 'idle', swallow: true };
  }
  if (inField && reachesField(input)) {
    return { state: 'question', swallow: false };
  }
  if (inCells && plain && CELL_KEYS.has(key)) {
    return { state: 'question', swallow: false };
  }
  if (isMenuKey(key, input.shiftKey) && !inField) {
    return { state: 'question', menu: 'focused', swallow: true };
  }
  if (onButton && plain && key === ' ') {
    return { state: 'idle', swallow: false };
  }
  return { state: 'question', swallow: true };
}

/**
 * The keys that do not take a help window away and are left to the page.
 */
const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Meta']);

/**
 * Returns whether a key leaves a help window where it is and does nothing.
 *
 * Measured in Windows 95 Paint, in Image > Attributes and Tab in Stretch
 * and Skew as well: Tab, Alt+I, F1, Shift+F10 and Ctrl pressed and released
 * left the help window, and the dialog was as before once Esc had taken it
 * away: the focus had not moved, Inches was not chosen, no help of Paint
 * opened. So did Shift and Alt pressed and released alone, and after Alt
 * the second Esc closed the dialog: Alt left no waiting, so it is kept from
 * the dialog here; Shift and Ctrl alone, see MODIFIER_KEYS, do nothing in a
 * dialog anyway. That Alt with any other letter does what Alt+I does is
 * inferred from Alt+I, not read.
 */
function keepsHelpWindow({
  key,
  shiftKey,
  ctrlKey,
  altKey,
}: KeyInput): boolean {
  if (key === 'Alt') {
    return true;
  }
  if (altKey) {
    return /^\p{L}$/u.test(key);
  }
  if (ctrlKey) {
    return false;
  }
  return (
    (!shiftKey && (key === 'Tab' || key === 'F1')) ||
    (shiftKey && key === 'F10')
  );
}

/**
 * Returns what a key does to the help of a dialog.
 *
 * Measured in Windows 95 Paint: a letter, a digit, Backspace, Down, the
 * space bar, Enter, Esc and Shift+F1 take a help window away, and none of
 * them acts on the dialog besides (Enter did not press OK, Shift+F1 showed
 * no other help window); the keys of keepsHelpWindow() leave it. With the
 * question mark, see getQuestionKeyStep(). Without it, Shift+F1 shows the
 * help window of the part that has the focus, and so does Ctrl+F1 (one
 * reading, in Image > Attributes), and Shift+F10 and the context-menu key
 * open its menu "What's This?", see isMenuKey().
 *
 * F1 alone opens Paint's own Help Topics in Windows 95, in front of the
 * dialog (and about every second time the help window of the focused part
 * as well). The application's Help Topics lies behind its dialogs, so F1
 * opens it only without a dialog, and is left to the browser here, which
 * shows its own help.
 *
 * With the left button held, measured in Image > Attributes: on the help
 * window, Esc, Enter, the space bar and x take it away as without the
 * button (OK was not pressed, nothing was typed), and the release then
 * does nothing; Tab and F1 leave it, and the release takes it away. On the
 * question-mark button pressed again with the question mark, Esc does
 * nothing at once and is kept like any key, see below; on the close
 * button pressed with the question mark, and on the title bar pressed with
 * it, Esc does nothing, and the dialog stays open.
 *
 * On the question-mark button held without the question mark, measured the
 * same way, a key does nothing at once and is kept until the release,
 * which brings the question mark, and then acts by its rules, see
 * getQuestionKeyStep(): after Esc the release brought no question mark,
 * Enter and Tab did nothing, x and the space bar were typed into Width,
 * Shift+F1 showed the help window of Width. Here as well, after Esc the
 * release brings no question mark, and Enter, Tab and the other keys do
 * nothing; but a key that a field takes reaches it at once, and Shift+F1
 * shows the help window at once.
 *
 * On the close button held, with the question mark and without it, a key
 * does nothing at once and is kept until the release: after the close it
 * acted on Paint's main window (Alt+I opened its Image menu, F1 its Help
 * Topics, Alt+F4 closed Paint). Here the keys do nothing.
 *
 * On the question-mark button pressed again with the question mark,
 * measured the same way, a key does nothing at once and is kept until the
 * release; then the keys act one after the other, released on the button
 * by the rules of the question mark, see getQuestionKeyStep(), released
 * off it, which ends the question mark first, by those without it.
 * Released on the button: x was typed into Width, 1 and 2 typed as "12",
 * Tab and Enter did nothing, Backspace and Delete emptied the selected
 * field, Left, Right, Home and End moved the caret and Shift+Home selected
 * to the start (see getKeptFieldEdit()); the space bar on OK or Default
 * pressed it, on Inches or Black and white chose it, and ended the
 * question mark; Esc ended it and left the dialog open; Down on Inches
 * did nothing; F1 and Shift+F1 showed the
 * help window of Width and ended the question mark, Shift+F10 opened the
 * field's own menu and kept it, Esc ended it. Released off it: 1 and 2
 * were typed, Shift+F1 showed Width's help window, Shift+F10 opened the
 * field's own menu at the field, F1 opened Help Topics, Esc and Enter
 * closed the dialog, Tab moved the focus to Height. The page cannot send a
 * key as the user's, so the application sends it again and does what the
 * browser would do with it itself, see getKeptText() and
 * getKeptFieldEdit(). Known differences: the field's own menu is the
 * browser's, which a page cannot open, so Shift+F10 in a field does
 * nothing here; F1 in a dialog is left to the browser, so Help Topics does
 * not open here (not built). Not measured: whether Esc and Enter released
 * off close the dialog as Cancel or as OK (here as they do as keys); the
 * other keys (Ctrl with a letter, the keys of the colour cells), which act
 * by the same rules here; a dead key, which is kept as such and does
 * nothing here, while the letter after it is kept and typed as the browser
 * reports it (the base letter when nothing was composed), and what an
 * input method composes.
 *
 * Measured as well: with the left button held on Width's help window,
 * Backspace, Down and Delete took the window away and typed nothing, as
 * Delete did without the button; the release did nothing (2 of 2 each).
 * With the question mark, a press on the title bar ended it, and Enter,
 * Tab and x then did what they do on the title held without it (2 of 2
 * each). Both as here.
 */
function getKeyStep(state: HelpState, input: KeyInput): HelpStep {
  const { key, shiftKey, ctrlKey, inField } = input;
  if (state === 'shown' || state === 'window-held') {
    if (MODIFIER_KEYS.has(key)) {
      return { state, swallow: false };
    }
    if (keepsHelpWindow(input)) {
      return { state, swallow: true };
    }
    return key === 'Escape'
      ? { state: 'idle', hide: true, lateClick: true, swallow: true }
      : { state: 'idle', hide: true, swallow: true };
  }
  if (state === 'question') {
    return getQuestionKeyStep(input);
  }
  const held = getHeldKeyStep(state, input);
  if (held) {
    return held;
  }
  if (key === 'F1' && (shiftKey || !!ctrlKey)) {
    return { state: 'shown', show: 'focused', swallow: true };
  }
  if (isMenuKey(key, shiftKey) && !inField) {
    return { state, menu: 'focused', swallow: true };
  }
  return { state, swallow: false };
}

/**
 * Returns what a key does while the left button is held after a press with
 * the question mark, see getKeyStep(), or nothing for a key that acts as
 * without the button.
 */
function getHeldKeyStep(
  state: HelpState,
  input: KeyInput,
): HelpStep | undefined {
  const { key, shiftKey, ctrlKey, inField } = input;
  if (state === 'held' && key === 'Escape') {
    return { state: 'held-ending', swallow: true };
  }
  if (state === 'title-held') {
    return key === 'Escape' ? { state, swallow: true } : undefined;
  }
  if (state === 'held') {
    const passes =
      (inField && reachesField(input)) ||
      (key === 'F1' && (shiftKey || !!ctrlKey));
    return passes ? undefined : { state, swallow: true };
  }
  // Measured: while the close button is held, with the question mark and
  // without it, a key does nothing at once; it acts on Paint's main window
  // after the close, which is not built: here it does nothing, see
  // getKeyStep().
  if (state === 'held-again') {
    return { state, keep: true, swallow: true };
  }
  return HELD_STATES.has(state) ? { state, swallow: true } : undefined;
}

/**
 * Returns the character that a key kept until a release types into a field,
 * see getKeyStep(), or nothing for a key that types none: a key of one
 * character, with Shift or AltGr (Ctrl and Alt together) too, but not with
 * Ctrl, Alt or the Command key alone, nor one that an input method
 * composes.
 */
export function getKeptText({
  key,
  ctrlKey,
  altKey,
  metaKey,
  isComposing,
}: KeyInput): string | undefined {
  const altGr = !!ctrlKey && !!altKey && !metaKey;
  const plain = !ctrlKey && !altKey && !metaKey;
  return [...key].length === 1 && !isComposing && (plain || altGr)
    ? key
    : undefined;
}

/**
 * A press or a release of a key kept while the question-mark button is
 * pressed again, see getKeyStep().
 */
export interface KeptKey {
  type: 'keydown' | 'keyup';
  input: KeyInput;
}

/**
 * Lets the keys kept until a release act one after another, in the order
 * they came, see add(). Each one is sent once what the one before did has
 * settled, so that it goes to what has the focus then, as a key pressed at
 * that moment does; the keys of a later release wait for those of an
 * earlier one. A send that fails drops the keys that wait, and the queue
 * takes the next ones again.
 *
 * Measured in Windows 95 Paint, in Image > Attributes, with the button
 * pressed again and released off it, each twice: the keys acted as pressed
 * directly, in order. A key that closed the dialog sent the keys after it
 * to the main window, where its shortcuts acted: Esc then Ctrl+E, and Esc,
 * Esc, then Ctrl+E, showed a new Attributes dialog as at its start; x, Esc,
 * then Ctrl+E the same, the x gone; Esc, Ctrl+E, x, then Tab typed "x"
 * into the new dialog's Width and moved the focus to Height. Esc then
 * Ctrl+W, and Enter then Ctrl+W, opened Stretch and Skew; Esc then Ctrl+I
 * inverted the picture, Esc then Ctrl+A hid the color box, Esc then Ctrl+N
 * closed the dialog and asked to save a changed picture. Esc then i, e,
 * Ctrl alone, Ctrl+Shift+E or Ctrl+Z with nothing to undo closed the
 * dialog and nothing else. In the dialog, Ctrl+E or Ctrl+W alone did
 * nothing; Ctrl+E then Esc closed it, Ctrl+E then i typed "i"; six digits
 * then Enter, with or without Ctrl+E after it, brought the message about
 * five characters, as pressed directly; 1 then Ctrl+Z gave "1024" back,
 * selected. Released on the button, only the dialog took them: Esc ended
 * the question mark, and nothing acted on the main window. Read again,
 * twice each: Esc then Ctrl+Z undid a dot drawn before, and Esc, Ctrl+Z,
 * Ctrl+Z two; Esc then Ctrl+N made a new picture without a question when
 * the picture was unchanged, and asked to save a changed one; Esc, Ctrl+N
 * then n answered that question with No; six digits then Enter, kept or
 * pressed directly, brought the message twice, each closed by one Esc.
 * Not measured: keys after a closing one released on the button; keys
 * pressed while the kept ones act; kept keys that wait when the focus
 * leaves the application; the page hidden at the release.
 *
 * Known differences: a key or a click of the user's that comes while the
 * kept keys are still being sent (two frames a key, see SETTLE_FRAMES) is
 * not held back: it can act before the rest of them, and it can change
 * what they do. With Esc, Ctrl+E, x and Tab kept, a key, Enter, Alt or a
 * click on the picture that comes while the kept Ctrl+E is sent leaves
 * that Ctrl+E without effect: the dialog stays closed, x and Tab go to the
 * main window, and the click draws. Typing right after the release goes
 * in between the kept keys. Kept keys that wait when the focus leaves the
 * application, as for a click into a field of the page around it right
 * after the release, are not sent to that field, and those not sent yet
 * are lost: with 1234 kept, Width shows "12". With the page hidden at the
 * release, the kept keys land differently.
 */
export class KeyQueue<T> {
  private readonly items: T[] = [];
  private running = false;

  /**
   * Takes what sends one key and returns once what it did has settled, and
   * what reports a send that failed (as the page reports an error that no
   * one caught).
   */
  constructor(
    private readonly send: (item: T) => Promise<void>,
    private readonly report: (error: unknown) => void = (error) =>
      reportError(error),
  ) {}

  /**
   * Sends keys after those that wait: the first one at once when none
   * waits.
   */
  add(items: readonly T[]): void {
    this.items.push(...items);
    if (!this.running) {
      this.running = true;
      void this.next();
    }
  }

  private async next(): Promise<void> {
    const item = this.items.shift();
    if (item === undefined) {
      this.running = false;
      return;
    }
    try {
      await this.send(item);
    } catch (error) {
      this.items.length = 0;
      this.running = false;
      this.report(error);
      return;
    }
    return this.next();
  }
}

/**
 * What sendKeptKey() looks at: the dialogs that are open, a frame of the
 * browser, and the rendering of a dialog.
 */
export interface SettleView<D> {
  dialogs(): Set<D>;
  frame(): Promise<void>;
  rendered(dialog: D): Promise<unknown>;
}

/**
 * The most frames to wait after a key, see sendKeptKey(): one in which a
 * dialog that it opened, also after a promise, is seen, and the one after
 * its rendering, in which it gives the focus to its first control. The
 * keys read need only the first: the release of each key gives the next
 * one a frame. A key kept while the one before it was still down, as 9
 * pressed before the release of the Enter that brought the message about
 * five characters, needs both to go to the message box, where it does
 * nothing. Measured in Windows 95 Paint, twice each, kept and pressed
 * directly: such a 9 reached neither the message box nor Width.
 *
 * Known difference: pressed directly, that 9 is typed into Width here, as
 * the message box takes the focus only in a later frame.
 */
export const SETTLE_FRAMES = 2;

/**
 * Sends a kept key and returns once what it did has settled: once the
 * dialogs that it opened have given the focus to their first control,
 * which they do in the frame after they rendered, so that the next key
 * goes there. A dialog can open after a promise, as a message box after
 * another one closed: a frame passes first, and another one once a new
 * dialog has rendered, see SETTLE_FRAMES.
 */
export function sendKeptKey<D>(
  view: SettleView<D>,
  send: () => void,
): Promise<void> {
  const before = view.dialogs();
  send();
  return settleDialogs(view, before, SETTLE_FRAMES);
}

async function settleDialogs<D>(
  view: SettleView<D>,
  before: Set<D>,
  frames: number,
): Promise<void> {
  await view.frame();
  const opened = [...view.dialogs()].filter((dialog) => !before.has(dialog));
  if (opened.length === 0 || frames <= 1) {
    return;
  }
  await Promise.all(opened.map((dialog) => view.rendered(dialog)));
  return settleDialogs(view, new Set([...before, ...opened]), frames - 1);
}

/**
 * The letters of the shortcuts with Ctrl whose commands the browser lets
 * the page do only right after the user's own input: Open, Save and View
 * Bitmap (the page shown full screen).
 */
const ACTIVATION_KEYS = new Set(['o', 's', 'f']);

/**
 * Returns whether a kept key is not sent again, see ACTIVATION_KEYS: the
 * press of a shortcut whose command the browser lets the page do only
 * right after the user's own input, when that is over (`active` false; a
 * browser that does not tell gets the key). Its release is sent.
 */
export function waitsForActivation(
  type: 'keydown' | 'keyup',
  { key, ctrlKey, altKey, metaKey }: KeyInput,
  active: boolean | undefined,
): boolean {
  return (
    type === 'keydown' &&
    active === false &&
    !!ctrlKey &&
    !altKey &&
    !metaKey &&
    ACTIVATION_KEYS.has(key.toLowerCase())
  );
}

/**
 * The text of a field with its selection, from `start` to `end`; `backward`
 * when the caret lies at its start.
 */
export interface FieldText {
  value: string;
  start: number;
  end: number;
  backward: boolean;
}

/**
 * Returns the field after a key kept until a release, see getKeyStep(), or
 * nothing for a key that is not applied here.
 *
 * Measured in Windows 95 Paint, in Width with "1024" selected: Backspace and
 * Delete emptied it; Left put the caret between 2 and 4, one left of the
 * caret at the end of the selection; after End, Shift+Home selected
 * "1024". With the caret between 2 and 4 of "1024", Right moved it one to
 * the right, Home to the start and End to the end. Backspace and Delete
 * without a selection delete the character before and after the caret,
 * and Right with a selection moves one right of the caret, as a field does
 * (not read this way).
 */
export function getKeptFieldEdit(
  field: FieldText,
  { key, shiftKey, ctrlKey, altKey, metaKey }: KeyInput,
): FieldText | undefined {
  if (ctrlKey || altKey || metaKey) {
    return undefined;
  }
  const { value, start, end, backward } = field;
  const caret = backward ? start : end;
  const anchor = backward ? end : start;
  const at = (position: number, text = value): FieldText => ({
    value: text,
    start: position,
    end: position,
    backward: false,
  });
  if (shiftKey) {
    return key === 'Home'
      ? { value, start: 0, end: anchor, backward: true }
      : undefined;
  }
  switch (key) {
    case 'Backspace':
    case 'Delete': {
      const from = start < end || key === 'Delete' ? start : start - 1;
      const to = start < end || key === 'Backspace' ? end : end + 1;
      const [cut, upTo] = [Math.max(0, from), Math.min(value.length, to)];
      return at(cut, value.slice(0, cut) + value.slice(upTo));
    }
    case 'ArrowLeft':
      return at(Math.max(0, caret - 1));
    case 'ArrowRight':
      return at(Math.min(value.length, caret + 1));
    case 'Home':
      return at(0);
    case 'End':
      return at(value.length);
    default:
      return undefined;
  }
}

/**
 * The event that the help sends to an option button whose press the help
 * window of Shift+F1 interrupted, at the Esc that takes the window away.
 *
 * Measured in Windows 95 Paint, in Image > Attributes: with the left button
 * held on Inches (which took the focus at the press), Shift+F1 showed
 * Inches' help window and the release did nothing; at the Esc that took the
 * window away the fields turned to Inches ("10.67" by "8" for 1024 by 768)
 * while the dot stayed on Pels, and the next Esc closed the dialog as
 * Cancel does (opened again, it showed Pels and 1024 by 768). This is
 * Windows 95 Paint's own result: the dialog hears the click of the option
 * button late, and the button itself does not take it. Held on Cancel and
 * Default the same way, nothing happened at that Esc. The same with the
 * press released off Inches, with Esc before the release (the fields
 * changed at the Esc, the release changed nothing), and with the help
 * window taken away by a click on it. Held on Cm, the fields turned to Cm
 * with the dot on Pels; held on Black and white, nothing changed. Not
 * measured: the option buttons of the other dialogs (nothing listens to
 * it there), and the help window taken away otherwise (nothing happens
 * then here).
 */
export const DEFERRED_CLICK = 'paint-deferred-click';

/**
 * Returns whether a key asks for the menu of what has the focus: the
 * context-menu key, or Shift+F10.
 *
 * Measured in Windows 95 Paint, both keys alike: with the focus on Pels,
 * Colors, OK, Cancel or Default of Image > Attributes, on the first option
 * button or OK of Flip and Rotate, on the first option button of Stretch
 * and Skew and of View > Zoom > Custom, and on the first colour of
 * Options > Edit Colors, the menu "What's This?" opened with its upper
 * left corner at the pointer, also with the pointer outside of the dialog
 * or over another part; its entry showed the help window of the FOCUSED
 * part, at that part's place. The first Esc closed the menu, the second
 * the dialog. With the focus in Width, both opened the field's own menu at
 * the caret instead: the browser's menu of the field is left to come here.
 */
export function isMenuKey(key: string, shiftKey: boolean): boolean {
  return key === 'ContextMenu' || (key === 'F10' && shiftKey);
}

/**
 * What a key does while the menu "What's This?" is open, see
 * getOpenMenuKeyStep(): what the menu does with it (`menu`), nothing,
 * closing the menu (`closes`), or closing it and leaving the dialog waiting
 * as after Alt pressed and released alone (`waits`).
 */
export type OpenMenuKeyStep = 'menu' | 'nothing' | 'closes' | 'waits';

/**
 * Returns what a key does while the menu "What's This?" is open; whether
 * its entry is highlighted is told by `highlighted`, whether the right
 * button opened it by `byPointer`.
 *
 * Measured in Windows 95 Paint, in Image > Attributes with the menu opened
 * by Shift+F10 on OK: Enter with the entry not highlighted did nothing and
 * the menu stayed (three rounds, and two with the menu opened by the right
 * button); Down highlighted the entry and Enter then showed OK's help
 * window. A second Shift+F10 closed the menu and nothing else, and the
 * dialog then waited as after the Alt tap: the first Esc did not close it,
 * and the letter I after it chose nothing (three rounds). The context-menu
 * key did nothing, the menu stayed. In the menu opened by the right button
 * on OK, Shift+F10 closed the menu and the first Esc then closed the
 * dialog, with no waiting; the context-menu key did nothing there either.
 */
export function getOpenMenuKeyStep(
  key: string,
  shiftKey: boolean,
  highlighted: boolean,
  byPointer = false,
): OpenMenuKeyStep {
  if (key === 'F10' && shiftKey) {
    return byPointer ? 'closes' : 'waits';
  }
  return key === 'ContextMenu' || (key === 'Enter' && !highlighted)
    ? 'nothing'
    : 'menu';
}

/**
 * Returns whether the browser may show its own menu for a press of the
 * right button on a part of a window: on a field that can be typed into,
 * whose own menu Windows 95 opens there, and on a link of the
 * application's own About dialog. Everywhere else in a window it shows
 * none: in every dialog and message box, and in the Fonts window, whose
 * field keeps the browser's menu. The floating tool box and colour box and
 * the thumbnail are windows as well; there the browser's menu stayed away
 * already before, and the right button on their tools and colours keeps
 * its own meaning.
 *
 * Measured in Windows 95 Paint, without the question mark and without a
 * waiting after the Alt tap: the right button on the empty face of Image >
 * Attributes, Flip and Rotate, Stretch and Skew, View > Zoom > Custom,
 * About Paint and the question to save did nothing; on the text and the
 * buttons of About Paint and of the question it did nothing either. The
 * same on the face of the Fonts window, on its font name box, the box's
 * arrow and the buttons B, I and U. On Width's field it opened the field's
 * own menu (Undo, Cut, Copy, Paste, Delete, Select All), and on a field
 * without the focus the field took the focus first; so did the size box of
 * the Fonts window. On the face of Image > Attributes it did nothing also
 * with the question mark and in the waiting. The parts with help open the
 * menu "What's This?", see getHelpStep(), and the title bar its own menu.
 * In Options > Edit Colors the empty face opened "What's This?" too; the
 * application has help for the parts of that dialog but none for its
 * face, so nothing opens there. Not
 * measured: the faces of the other message boxes; that no browser's menu
 * shows on them is the application's own choice.
 */
export function leavesMenuToBrowser(
  target: Partial<Pick<HTMLInputElement, 'tagName' | 'type' | 'disabled'>>,
): boolean {
  if (target.tagName === 'A') {
    return true;
  }
  return (
    target.tagName === 'INPUT' && target.type === 'text' && !target.disabled
  );
}
