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
 * stays on it. Shift and Ctrl change nothing; with Alt an arrow does
 * nothing at all. While the space bar holds the focused button down
 * (`spaceHeld`), an arrow presses that button. Shift or Ctrl pressed while
 * the space bar is held let go of the button first, see
 * dropsHeldButton(): an arrow with them then only moves the focus.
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
 * nothing. With Shift held down before the space bar, Right with Shift
 * still down pressed No. Right held down moved on at every repeat (8 and 5
 * key-downs from Yes ended on Cancel). With the left button held on Yes,
 * Right moved the focus and the default line to No, and the release
 * pressed nothing. Both 2 of 2, as here.
 *
 * Not measured: the arrows with the space bar held on the buttons of the
 * other message boxes, which press here as in the question to save; Ctrl
 * held down before the space bar, which presses with an arrow here as
 * Shift does; the Command key with an arrow (moves here, as with Ctrl), the
 * question to enlarge the picture for a paste (treated the same).
 */
export function getArrowKeyAction<T>(
  event: Pick<KeyboardEvent, 'key' | 'altKey'>,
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
  const held = spaceHeld && buttons.includes(focused as T);
  return {
    focus: getNextStop(buttons, focused, step),
    press: held ? (focused as T) : undefined,
  };
}
