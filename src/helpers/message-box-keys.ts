import type {
  DialogLayout,
  MessageBoxResult,
} from '../elements/dialogs/message-box';
import { getNextStop } from './get-next-stop';
import { getKeyLetter } from './key-letter';
import { ARROW_KEY_STEPS } from './option-button';

/**
 * The answers of the buttons whose letters are underlined, by the letter.
 */
const LETTER_ANSWERS: Partial<Record<string, MessageBoxResult>> = {
  y: 'yes',
  n: 'no',
};

/**
 * Returns the answer that a key press gives in a message box of the given
 * layout: Y for Yes and N for No, by the letter the key types, see
 * getKeyLetter(), where the message box has these buttons. With Ctrl or the
 * Command key held, a key gives no answer.
 *
 * Measured in Windows 95 Paint: Y answered Yes and N No in the question
 * about black and white, and N answered No in the question to save. Not
 * measured: Y in the question to save, the letters in the question to
 * enlarge the picture for a paste, and Alt or Shift with Y or N, which
 * answer here as well.
 */
export function getAnswerByKey(
  event: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey'>,
  layout: DialogLayout,
): MessageBoxResult | undefined {
  if (layout === 'ok' || event.ctrlKey || event.metaKey) {
    return undefined;
  }
  const letter = getKeyLetter(event);
  return letter ? LETTER_ANSWERS[letter] : undefined;
}

/**
 * What an arrow key does in a message box: the push button that gets the
 * focus, and with it the default line, and the one that it presses.
 */
export interface ArrowKeyAction<T> {
  focus?: T;
  press?: T;
}

/**
 * Returns what an arrow key does in a message box with the given push
 * buttons, in their order, or undefined for any other key. Right and Down
 * give the focus to the next button, Left and Up to the one before, and
 * both go on at the other end; in a message box with one button the focus
 * stays on it. Shift and Ctrl change nothing for the move; with Alt an
 * arrow does nothing at all. While the space bar holds the focused button
 * down (`spaceHeld`), an arrow alone presses that button; with Shift, Ctrl
 * or the Command key it only moves the focus (and the hold goes with it,
 * see dropsHeldButton()).
 *
 * Measured in Windows 95 Paint, in the question to save with Yes, No and
 * Cancel: from Yes, Right four times gave No, Cancel, Yes, No, then Left
 * four times Yes, Cancel, No, Yes; Down three times No, Cancel, Yes; Up
 * three times Cancel, No, Yes; Left and Up from Yes gave Cancel. The
 * default line went with the focus every time. Shift+Right and Ctrl+Right
 * moved as Right, Shift+Left and Ctrl+Left as Left; Alt+Right and Alt+Left
 * left the focus where it was. In the question about black and white, with
 * Yes and No: Right three times No, Yes, No, Left three times Yes, No,
 * Yes, Down No, Up Yes. In the message with OK only, Right, Left, Down and
 * Up left the focus on OK. With the space bar held on Yes of the question
 * to save, Right pressed Yes before the space bar came up; held on No,
 * Left, Down and Up pressed No the same way, and its release did nothing.
 * Held on No, Shift+Up pressed nothing: the focus and the default line
 * went to Yes, and the release of the space bar pressed nothing; Ctrl+Left
 * and Ctrl+Down pressed nothing either and moved the focus to Yes and to
 * Cancel. Held on Cancel, Shift+Right moved the focus to Yes and pressed
 * nothing.
 *
 * Not measured: the arrows with the space bar held on the buttons of the
 * other message boxes, which press here as in the question to save; the
 * Command key with an arrow there, which presses nothing here, as Ctrl;
 * Shift held before the space bar went down, which presses nothing here
 * either; Alt+Up and Alt+Down (nothing here, as Alt+Right and
 * Alt+Left), the Command key with an arrow (moves here, as with Ctrl), the
 * question to enlarge the picture for a paste (treated the same), an arrow
 * held down (every repeat moves on here) and an arrow while the mouse holds
 * a button down (the focus moves and the release presses nothing here, as
 * with Tab).
 */
export function getArrowKeyAction<T>(
  event: Pick<KeyboardEvent, 'key' | 'altKey'> &
    Partial<Pick<KeyboardEvent, 'shiftKey' | 'ctrlKey' | 'metaKey'>>,
  buttons: T[],
  focused: unknown,
  spaceHeld: boolean,
): ArrowKeyAction<T> | undefined {
  const step = ARROW_KEY_STEPS[event.key];
  if (!step) {
    return undefined;
  }
  if (event.altKey) {
    return {};
  }
  const held =
    spaceHeld &&
    !event.shiftKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    buttons.includes(focused as T);
  return {
    focus: getNextStop(buttons, focused, step),
    press: held ? (focused as T) : undefined,
  };
}

/**
 * Returns whether a key-down lets go of the push button of a message box
 * that the space bar holds down: it shows at rest at once, and the release
 * of the space bar presses nothing. Shift does.
 *
 * Measured in Windows 95 Paint, in the question to save: with the space bar
 * held on No, Shift pressed and released alone showed No at rest at the
 * press, and the release of the space bar pressed nothing (one reading).
 * Not measured: Ctrl or the Command key pressed alone, which keep the hold
 * here; Shift with the space bar held on a push button of a dialog, which
 * keeps it there; Shift held down before the space bar and no arrow
 * pressed, where the release of the space bar presses the button here.
 */
export function dropsHeldButton({ key }: Pick<KeyboardEvent, 'key'>): boolean {
  return key === 'Shift';
}
