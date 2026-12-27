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
  Partial<Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'shiftKey'>>;

/**
 * Returns what a key-down does while a dialog waits after Alt, see
 * getAltTapKeyDownStep().
 */
function getWaitingStep(event: AltTapKey): AltTapStep {
  if (isPassedOver(event)) {
    return { state: 'waiting', takes: true };
  }
  const { key, code } = event;
  if (TITLE_MENU_KEYS.has(key) || code === 'Space') {
    return { state: 'off', takes: true, opensMenu: true };
  }
  if (key === 'Escape' || key === 'Tab') {
    return { state: 'off', takes: true };
  }
  // A key that types a character (a letter, a digit, a punctuation mark;
  // the space bar left out), also with Ctrl or the Command key held.
  const types = key.length === 1;
  return { state: 'off', takes: types };
}

/**
 * The keys that open the menu of the dialog's title bar while it waits,
 * with Ctrl held too, and so does the space bar.
 */
const TITLE_MENU_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Enter']);

/**
 * The keys that a dialog that waits passes over alone, with Ctrl and with
 * Shift, see isPassedOver().
 */
const PASSED_OVER_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'F2']);

/**
 * The function keys that a dialog that waits passes over alone, see
 * isPassedOver().
 */
const PASSED_OVER_ALONE = new Set(['F3', 'F4', 'F5', 'F6']);

/**
 * Returns whether a dialog that waits passes a key over: it does nothing,
 * and the dialog still waits. The context-menu key, Shift+F1, Ctrl+F1,
 * Ctrl+Tab, Left, Right and F2 alone, with Ctrl or with Shift, and F3 to
 * F6 alone. Not measured: the Command key with any of them, which leaves
 * the context-menu key, Shift+F1, Ctrl+F1 and Ctrl+Tab passed over here and
 * ends the waiting with the others.
 */
function isPassedOver({ key, ctrlKey, shiftKey, metaKey }: AltTapKey): boolean {
  return (
    key === 'ContextMenu' ||
    (key === 'F1' && (!!shiftKey || !!ctrlKey)) ||
    (key === 'Tab' && !!ctrlKey) ||
    (!metaKey && PASSED_OVER_KEYS.has(key)) ||
    (!metaKey && !shiftKey && !ctrlKey && PASSED_OVER_ALONE.has(key))
  );
}

/**
 * Returns whether a tap key is pressed in a way that starts no mode: Alt
 * while Ctrl is held, and F10 with Shift, which opens a menu instead (see
 * getHelpStep()).
 */
function startsNoMode({ key, ctrlKey, shiftKey }: AltTapKey): boolean {
  return (key === 'Alt' && !!ctrlKey) || (key === 'F10' && !!shiftKey);
}

/**
 * Returns what a key-down does to the mode of a dialog that Alt pressed
 * and released alone puts it into. Alt (or F10) arms it, see
 * getAltTapKeyUpState(); any other key than Shift, Ctrl or the Command key
 * disarms it, as Alt with a letter is no tap, and so does Ctrl pressed
 * while Alt is down. Alt pressed while Ctrl is held does not arm it, nor
 * does Shift+F10. A held Alt or F10 counts as one press: its repeats
 * change nothing.
 *
 * While the dialog waits, the next key ends the mode: Esc, Tab (Shift+Tab
 * too) and a key that types a character, also with Ctrl or the Command key
 * held, do nothing else; Down, Up, Enter and the space bar, also with
 * Ctrl, open the menu of the dialog's title bar with its first entry
 * highlighted; a second Alt or F10, also Shift+F10, ends it at its press,
 * and its release does not start it again. The context-menu key, Shift+F1,
 * Ctrl+F1, Ctrl+Tab, Left, Right and F2 (alone, with Ctrl or with Shift)
 * and F3 to F6 are passed over: they do nothing, and the dialog still
 * waits. Every other
 * key ends the mode and does what it does anyway
 * (F1, which opens Paint's Help Topics in Windows 95, does here what it
 * does in a dialog without the waiting, as the help of the dialogs
 * describes).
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
 * Measured in Windows 95 Paint, in Image > Attributes, two rounds each:
 * Shift with Alt, the right Alt key alone, F10 and Ctrl+F10 pressed and
 * released made the dialog wait; Ctrl down, Alt down, Alt up, Ctrl up did
 * not, nor did Alt down, Ctrl down, Ctrl up, Alt up; Shift+F10 opened the
 * menu of the focused field and no waiting followed. While waiting,
 * Shift+Tab, the digit 5, the full stop, the minus and the comma did
 * nothing and ended it (nothing typed, the focus kept), and so did Ctrl+V,
 * Ctrl+Z and Ctrl+A (nothing pasted, nothing undone); Shift+F10 opened
 * nothing and ended it, with the focus on OK, Cancel, Pels or Width. One
 * round each: Shift+F10 the same in Flip and Rotate, Stretch and Skew and
 * Options > Edit Colors. The
 * context-menu key opened nothing and the dialog closed at the second Esc,
 * as after the tap alone; the letter I after it was not chosen, and one
 * Esc closed the dialog: in Image > Attributes with the focus on OK,
 * Cancel, Pels or Width, and in Flip and Rotate, Stretch and Skew, View >
 * Zoom > Custom and Options > Edit Colors (one or two rounds).
 *
 * Measured in Windows 95 Paint, in Image > Attributes, two rounds each
 * unless told: while waiting, Ctrl+Down, Ctrl+Up, Ctrl+Enter, Ctrl+Space
 * and the space bar alone (three rounds) opened the menu of the title bar
 * with Move highlighted; three Esc then closed the dialog. Shift+F1 (three
 * rounds), Ctrl+F1 and Ctrl+Tab showed nothing, and the dialog still
 * waited: the second Esc closed it, and the letter I after them was not
 * typed. Ctrl+C copied nothing. Down alone opened the menu as above, and
 * so did Up and Enter alone: Move highlighted, and three Esc closed the
 * dialog. F10 held down showed nothing, and Esc while it was held closed
 * the dialog: the press of F10 starts no waiting, its release does.
 *
 * Measured in Windows 95 Paint, in Image > Attributes, two rounds each:
 * while waiting with the focus on Pels, Left, Right, Ctrl+Left and
 * Ctrl+Right did nothing (Pels stayed chosen), and the second Esc closed
 * the dialog; the same Right without the tap chose the next option button
 * and one Esc closed it. Right with the focus in Width left its selection
 * as it was, and the second Esc closed the dialog. F2 and Ctrl+F2 did
 * nothing, and the letter I after them was not typed and ended the
 * waiting: one Esc closed the dialog then. Shift+Left and Shift+Right on
 * Pels, Shift+F2, F3, F4, F5 and F6 in Width did nothing, and the second
 * Esc closed the dialog; F10 ended the waiting, and one Esc closed it.
 *
 * The message boxes wait the same way, see MessageBox.keys.
 *
 * Not measured: the right Alt key of a layout where it is AltGr, which the
 * browser names AltGraph and may send with Ctrl (it starts the mode here);
 * the Command key, which is treated here as Ctrl with a key that types a
 * character, and which pressed while Alt is down leaves the tap a tap;
 * Ctrl with Esc or a function key other than F1 and F2, Shift with F3 to
 * F6, and the Command key with a key that types nothing, which act here as
 * without it; Ctrl+Esc (which opens the Start menu in Windows 95); F7, F8,
 * F9, F11, F12 and every other key, which end the mode here and act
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
    if (state === 'waiting') {
      return { state: 'off', takes: true };
    }
    return startsNoMode(event)
      ? { state: 'off', takes: false }
      : { state: 'armed', takes: event.key === 'F10' };
  }
  if (event.key === 'Control' && state === 'armed') {
    return { state: 'off', takes: false };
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
