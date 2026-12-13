/**
 * Where the keys go while a box for a text is open, as far as the box is
 * concerned: whether it has lost them until it is clicked, whether the
 * commands of the Edit menu that act on its text (Undo, Cut, Copy, Paste,
 * Clear Selection, Select All) are kept from it, whether its caret shows
 * all the same, and whether no shortcut of Paint acts at all.
 */
export interface TextBoxKeys {
  readonly isLost: boolean;
  readonly blocksTextCommands: boolean;
  readonly showsCaret: boolean;
  readonly keepsShortcuts: boolean;
}

/**
 * What changes where the keys go: a click into the box, a cancelled Custom
 * Zoom, a cancelled Paste From or View Bitmap, the message about a font
 * size that is not a number, and the Fonts window taking the keys.
 */
export type TextBoxKeysEvent =
  'click' | 'released' | 'blocked' | 'sizeMessage' | 'fontsWindow';

/**
 * The box has the keys.
 */
export const KEYS_IN_BOX: TextBoxKeys = {
  isLost: false,
  blocksTextCommands: false,
  showsCaret: false,
  keepsShortcuts: false,
};

/**
 * The box has lost the keys until it is clicked; Paint's shortcuts still
 * act on its text. Measured in Windows 95 Paint after a cancelled Custom
 * Zoom: no caret, a letter typed did not arrive, Del, Ctrl+Z, Ctrl+L,
 * Ctrl+X and Ctrl+V acted on the text.
 */
export const KEYS_RELEASED: TextBoxKeys = {
  isLost: true,
  blocksTextCommands: false,
  showsCaret: false,
  keepsShortcuts: false,
};

/**
 * The box has lost the keys until it is clicked, and the commands of the
 * Edit menu that act on its text are kept from it, by key and from the
 * menus; Paint's other shortcuts act. Used after a cancelled Paste From
 * and after View Bitmap, where a letter typed did not arrive and no caret
 * showed in Windows 95 Paint; what the shortcuts do there was not measured.
 */
export const KEYS_BLOCKED: TextBoxKeys = {
  isLost: true,
  blocksTextCommands: true,
  showsCaret: false,
  keepsShortcuts: false,
};

/**
 * As KEYS_BLOCKED, with the caret showing, and no shortcut of Paint acts.
 * Measured in Windows 95 Paint after the message about a font size that is
 * not a number: the whole text selected with a caret at its start; Del,
 * Ctrl+Z, Backspace, Ctrl+A and Ctrl+T changed nothing, and Alt+E opened no
 * menu.
 */
export const KEYS_AFTER_SIZE_MESSAGE: TextBoxKeys = {
  isLost: true,
  blocksTextCommands: true,
  showsCaret: true,
  keepsShortcuts: true,
};

/**
 * The Fonts window has the keys: nothing of a state before it is left.
 * Measured in Windows 95 Paint with the keys in the size field: Paint's
 * Ctrl commands acted on the text of the box. The box takes the keys back
 * when it is clicked, as it always does.
 *
 * Not measured: the window loses the keys to nothing, by a click on the
 * grey area for example. The state stays this one then, and the box takes
 * the keys and shows its caret again the next time it is drawn.
 */
export const KEYS_IN_FONTS_WINDOW: TextBoxKeys = {
  isLost: false,
  blocksTextCommands: false,
  showsCaret: false,
  keepsShortcuts: false,
};

const STATES: Record<TextBoxKeysEvent, TextBoxKeys> = {
  click: KEYS_IN_BOX,
  released: KEYS_RELEASED,
  blocked: KEYS_BLOCKED,
  sizeMessage: KEYS_AFTER_SIZE_MESSAGE,
  fontsWindow: KEYS_IN_FONTS_WINDOW,
};

/**
 * Returns where the keys go after the given event. The later event wins:
 * the state depends on the event alone, not on the state before it, so
 * nothing of an earlier state can be left.
 */
export function getTextBoxKeys(event: TextBoxKeysEvent): TextBoxKeys {
  return STATES[event];
}
