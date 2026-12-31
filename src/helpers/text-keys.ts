import type { CaretMove } from './text-caret';

/**
 * What a key does in an open box for a text:
 * - move: moves the caret, and with Shift the end of the selection;
 * - insert: puts the given text in place of the selection;
 * - deleteToLineEnd: deletes from the caret to the end of its line;
 * - undo, cut, copy, paste, selectAll: the commands of the box;
 * - native: what the field does itself with the key, and nothing else;
 * - ignore: nothing at all.
 */
export type TextKeyCommand =
  | { type: 'move'; move: CaretMove; extend: boolean }
  | { type: 'insert'; text: string }
  | {
      type:
        | 'deleteToLineEnd'
        | 'deleteBack'
        | 'undo'
        | 'cut'
        | 'copy'
        | 'paste'
        | 'selectAll'
        | 'native'
        | 'ignore';
    };

/**
 * The parts of a key press that decide what it does in a box for a text.
 */
export type TextKey = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'
>;

const MOVES: Record<string, [CaretMove, CaretMove | undefined]> = {
  ArrowLeft: ['left', 'wordLeft'],
  ArrowRight: ['right', 'wordRight'],
  ArrowUp: ['up', undefined],
  ArrowDown: ['down', undefined],
  Home: ['lineStart', 'textStart'],
  End: ['lineEnd', 'textEnd'],
};

const COMMANDS: Record<string, TextKeyCommand['type']> = {
  z: 'undo',
  x: 'cut',
  c: 'copy',
  v: 'paste',
  l: 'selectAll',
};

/**
 * Returns what a key does in an open box for a text, or undefined if it is
 * not the box's: the shortcuts of Paint's menus and the keys of the menu
 * bar. The Command key of a Mac counts as Ctrl, as for the shortcuts.
 *
 * Measured in Windows 95 Paint:
 * - The caret keys, see moveCaret(); with Shift they select. PgUp and PgDn
 *   do nothing, also with Shift.
 * - Enter, Ctrl+Enter and Shift+Enter begin a new line; Alt+Enter does
 *   nothing. Tab, Shift+Tab and Ctrl+Tab insert a tab (3 of 3; with the
 *   Fonts window showing 2 of 2, and none of them makes it active).
 *   Ctrl+Del deletes to the end of the line. Ctrl+Up and Ctrl+Down do nothing.
 *   Insert does nothing (there is no overwrite mode).
 * - Ctrl+Z and Alt+Backspace are Undo; Ctrl+X and Shift+Del cut, Ctrl+C and
 *   Ctrl+Insert copy, Ctrl+V and Shift+Insert paste; Ctrl+L selects all of
 *   the text. Del with nothing selected deletes the next character.
 * - Plus and Minus of the keypad do nothing; they are not typed.
 * - The other shortcuts are Paint's: Ctrl+A shows or hides the color box,
 *   Ctrl+T the tool box, Ctrl+I inverts the picture, and so on.
 *
 * - Ctrl+H acts as Backspace in every font (9 of 9) and never inserts a
 *   character, and so does Ctrl+Shift+H (2 of 2, Abadi MT Condensed Light
 *   8). Command+H of a Mac is left to the system.
 *
 * Ctrl+Backspace inserts a character that shows as an empty rectangle in
 * Windows 95 Paint, which is not done here: it does nothing.
 *
 * Keys that Windows 95 does not know and that are left to the browser here:
 * Option with Delete, Backspace or the caret keys and the Ctrl bindings of
 * a Mac. What they change in the text arrives as an input like a typed key,
 * so a change that the box cannot take is refused and Undo takes it back.
 * Option+Tab is kept from the browser: it would take the keys from the box.
 *
 * These keys are the box's only while it has the keys. Typed into the
 * Fonts window, Shift+Del and Shift+Insert do nothing to the box (not
 * measured; Paint's commands there are the Ctrl keys and Del).
 */
export function getTextKeyCommand({
  key,
  code,
  ctrlKey,
  metaKey,
  shiftKey,
  altKey,
}: TextKey): TextKeyCommand | undefined {
  const isCtrl = ctrlKey || metaKey;
  if (altKey) {
    if (key === 'Backspace') {
      return { type: 'undo' };
    }
    // Option+Tab of a Mac would move the focus out of the box.
    return key === 'Enter' || key === 'Tab' ? { type: 'ignore' } : undefined;
  }

  if (key in MOVES) {
    return getMoveCommand(MOVES[key][isCtrl ? 1 : 0], shiftKey);
  }

  if (isCtrl) {
    return getCtrlKeyCommand(key, shiftKey, metaKey);
  }

  if (shiftKey && key === 'Delete') {
    return { type: 'cut' };
  }
  if (shiftKey && key === 'Insert') {
    return { type: 'paste' };
  }

  switch (key) {
    case 'Enter':
      return { type: 'insert', text: '\n' };
    case 'Tab':
      return { type: 'insert', text: '\t' };
    case 'Backspace':
    case 'Delete':
      return { type: 'native' };
    case 'Insert':
    case 'PageUp':
    case 'PageDown':
      return { type: 'ignore' };
  }

  return code === 'NumpadAdd' || code === 'NumpadSubtract'
    ? { type: 'ignore' }
    : undefined;
}

/**
 * Returns the command of a caret key: the given move, or nothing at all.
 */
function getMoveCommand(
  move: CaretMove | undefined,
  extend: boolean,
): TextKeyCommand {
  return move ? { type: 'move', move, extend } : { type: 'ignore' };
}

/**
 * Returns what a key with Ctrl does in an open box for a text, see
 * getTextKeyCommand().
 */
function getCtrlKeyCommand(
  key: string,
  shiftKey: boolean,
  metaKey: boolean,
): TextKeyCommand | undefined {
  // Command+H of a Mac hides the browser's window: only Ctrl deletes.
  if (!metaKey && key.toLowerCase() === 'h') {
    return { type: 'deleteBack' };
  }

  switch (key) {
    case 'Enter':
      return { type: 'insert', text: '\n' };
    // Not measured: Ctrl+Shift+Tab, which inserts a tab here as well. A
    // browser may keep Ctrl+Tab for its own tabs: then it does not arrive.
    case 'Tab':
      return { type: 'insert', text: '\t' };
    case 'Delete':
      return { type: 'deleteToLineEnd' };
    case 'Insert':
      return { type: 'copy' };
    case 'Backspace':
      return { type: 'ignore' };
  }

  // Caps Lock gives the letters in upper case. Measured in Windows 95
  // Paint (2 of 2 each): Ctrl+Shift+Z, Ctrl+Shift+X, Ctrl+Shift+C and
  // Ctrl+Shift+V act as they do without Shift, while Ctrl+Shift+L,
  // Ctrl+Shift+A, Ctrl+Shift+T and Ctrl+Shift+E do nothing (2 of 2 each):
  // the box leaves them, and the application has no shortcut for them.
  const command = COMMANDS[key.toLowerCase()];
  const isTaken = !!command && !(shiftKey && command === 'selectAll');
  return isTaken ? ({ type: command } as TextKeyCommand) : undefined;
}

/**
 * Returns whether the browser pastes by itself with the given key of the
 * paste command, see getTextKeyCommand(): with Command+V on a Mac, and with
 * Ctrl+V and Shift+Insert elsewhere. Its own paste needs no permission to
 * read the clipboard.
 */
export function isNativePasteKey(
  { key, ctrlKey, metaKey, shiftKey }: TextKey,
  isMac: boolean,
): boolean {
  if (isMac) {
    return metaKey && key.toLowerCase() === 'v';
  }
  return (
    (ctrlKey && key.toLowerCase() === 'v') || (shiftKey && key === 'Insert')
  );
}
