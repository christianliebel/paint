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
 * Zoom, Paste From or View Bitmap, the message about a font size that is
 * not a number, and the Fonts window taking the keys.
 */
export type TextBoxKeysEvent =
  'click' | 'released' | 'sizeMessage' | 'fontsWindow';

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
 * Ctrl+X and Ctrl+V acted on the text. Measured in Windows 95 Paint after
 * a cancelled Paste From and after View Bitmap, left by a key or a click:
 * no caret, a letter typed did not arrive, Del deleted the selected text
 * and Ctrl+Z brought it back (one reading each); after View Bitmap left by
 * a key, Ctrl+C copied the selected text (2 of 2). The Edit menu there
 * (2 of 2 each after both): only Repeat and Copy To are grey; Cut, Copy,
 * Paste, Select All, Clear Selection and Undo chosen from it act on the
 * text (after Paste From 2 of 2, after View Bitmap 1 of 1), and the box
 * still keeps no keys.
 */
export const KEYS_RELEASED: TextBoxKeys = {
  isLost: true,
  blocksTextCommands: false,
  showsCaret: false,
  keepsShortcuts: false,
};

/**
 * The box has lost the keys until it is clicked, the commands of the Edit
 * menu that act on its text are kept from it, by key and from the menus,
 * the caret shows, and no shortcut of Paint acts. Measured in Windows 95
 * Paint after the message about a font size that is not a number: the
 * whole text selected with a caret at its start; Del, Ctrl+Z, Backspace,
 * Ctrl+A and Ctrl+T changed nothing, and Alt+E opened no menu.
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
 * Measured in Windows 95 Paint: a click on the window's grey area does not
 * take the keys from its field (2 of 2). Not measured: the window loses
 * the keys to nothing in another way. The state stays this one then, and
 * the box takes the keys and shows its caret again the next time it is
 * drawn.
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
