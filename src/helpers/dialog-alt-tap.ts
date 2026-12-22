import { isAltKey } from './dialog-keys';

/**
 * Where a dialog stands with the mode that Alt pressed and released alone
 * puts it into: off; `armed` while Alt (or F10) is down and no other key
 * went down since; `waiting` once it came up again, until a key or a press
 * of the mouse ends the mode.
 */
export type AltTapState = 'off' | 'armed' | 'waiting';

/**
 * What a key-down does to the mode, see getAltTapKeyDownStep(): the state
 * after it, whether the key is taken (it does nothing else), and whether it
 * opens the menu of the dialog's title bar.
 */
export interface AltTapStep {
  state: AltTapState;
  takes: boolean;
  opensMenu?: boolean;
}

const MODIFIERS = new Set(['Shift', 'Control', 'Meta']);

/**
 * Returns whether a key starts the mode when it is pressed and released
 * alone: either Alt key (see isAltKey()) or F10.
 */
function isTapKey(key: string): boolean {
  return isAltKey(key) || key === 'F10';
}

/**
 * The parts of a key-down that the mode needs.
 */
export type AltTapKey = Pick<KeyboardEvent, 'key' | 'code' | 'repeat'> &
  Partial<Pick<KeyboardEvent, 'ctrlKey' | 'metaKey'>>;

/**
 * Returns what a key-down does while a dialog waits after Alt, see
 * getAltTapKeyDownStep().
 */
function getWaitingStep({
  key,
  code,
  ctrlKey,
  metaKey,
}: AltTapKey): AltTapStep {
  if (key === 'Escape' || key === 'Tab') {
    return { state: 'off', takes: true };
  }
  if (key === 'ArrowDown') {
    return { state: 'off', takes: true, opensMenu: true };
  }
  // A key that types a character (a letter, a digit, a punctuation mark;
  // the space bar left out) and is no shortcut with Ctrl or the Command
  // key.
  const types = key.length === 1 && code !== 'Space' && !ctrlKey && !metaKey;
  return { state: 'off', takes: types };
}

/**
 * Returns what a key-down does to the mode of a dialog that Alt pressed
 * and released alone puts it into. Alt (or F10) arms it, see
 * getAltTapKeyUpState(); any other key than Shift, Ctrl or the Command key
 * disarms it, as Alt with a letter is no tap. A held Alt or F10 counts as
 * one press: its repeats change nothing.
 *
 * While the dialog waits, the next key ends the mode: Esc, Tab and a key
 * that types a character do nothing else; Down opens the menu of the
 * dialog's title bar; a second Alt or F10 ends it at its press, and its
 * release does not start it again. Every other key ends the mode and does
 * what it does anyway.
 *
 * Measured in Windows 95 Paint, in Image > Attributes: after Alt pressed
 * and released, nothing showed, the first Esc did not close the dialog and
 * the second did; the same after F10. The mode was ended, without anything
 * else, by Tab (the focus stayed in Width, its text selected), by a second
 * Alt, and by the letter I (not typed into the focused Width, and Inches
 * not chosen); after each, one Esc closed the dialog. Alt and then Down
 * opened the dialog's menu with Move highlighted, and three Esc closed the
 * dialog. With the space bar held on a push button (Default of Image >
 * Attributes, OK of Flip and Rotate), the right Alt key pressed and
 * released did the same as Alt (one Esc eaten).
 *
 * Not measured: the other dialogs and the message boxes; the right Alt
 * key without the space bar held; Ctrl+Alt, Shift+Alt and Shift+F10
 * pressed and released, which start the mode here; F10 at its press or
 * its release (here at the release, as Alt). While waiting: Shift+Tab,
 * taken here as Tab; digits and punctuation marks, taken here as the
 * letter; Ctrl or the Command key with a key, which end the mode here and
 * act anyway (in the menu bar, Ctrl with a letter did nothing but end the
 * active bar; in a dialog it was not tried); Enter, the space bar, the
 * other arrow keys and every other key, which end the mode here and act
 * anyway.
 */
export function getAltTapKeyDownStep(
  state: AltTapState,
  event: AltTapKey,
): AltTapStep {
  if (isTapKey(event.key)) {
    if (event.repeat) {
      return { state, takes: event.key === 'F10' };
    }
    return {
      state: state === 'waiting' ? 'off' : 'armed',
      takes: state === 'waiting' || event.key === 'F10',
    };
  }
  if (MODIFIERS.has(event.key)) {
    return { state, takes: false };
  }
  return state === 'waiting'
    ? getWaitingStep(event)
    : { state: 'off', takes: false };
}

/**
 * Returns the mode of a dialog after a key-up, see getAltTapKeyDownStep():
 * Alt or F10 released while armed makes the dialog wait, unless the menu
 * of the dialog's title bar is open (`menuOpen`). The release of another
 * key than Shift, Ctrl or the Command key disarms it: that key went down
 * while Alt was held, also where something before the dialog took its
 * key-down (Alt+Space, which opens the title bar's menu).
 *
 * Measured in Windows 95 Paint: in the menu bar, Alt alone and F10 act at
 * the release; in a dialog, Alt pressed and released made the next Esc do
 * nothing. Alt+Space and then three Esc closed the dialog, the menu's own
 * waiting included, and Alt+Shift+Space the same: no Esc more.
 */
export function getAltTapKeyUpState(
  state: AltTapState,
  { key }: Pick<KeyboardEvent, 'key'>,
  menuOpen = false,
): AltTapState {
  if (state !== 'armed' || MODIFIERS.has(key)) {
    return state;
  }
  return isTapKey(key) && !menuOpen ? 'waiting' : 'off';
}
