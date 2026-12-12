/**
 * Where the keys go while a box for a text is open, as far as the box is
 * concerned: whether it has lost them until it is clicked, whether the
 * commands that change its text leave it alone, whether its caret shows
 * all the same, and whether no shortcut of Paint acts at all. Every state
 * names all four, so that a state that follows another one replaces it as
 * a whole.
 */
export interface TextBoxKeys {
  readonly isLost: boolean;
  readonly isWithNobody: boolean;
  readonly showsCaret: boolean;
  readonly keepsShortcuts: boolean;
}

/**
 * The box has the keys.
 */
export const KEYS_IN_BOX: TextBoxKeys = {
  isLost: false,
  isWithNobody: false,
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
  isWithNobody: false,
  showsCaret: false,
  keepsShortcuts: false,
};

/**
 * The box has lost the keys until it is clicked, and the commands that
 * change its text leave it alone (Undo, Cut, Copy, Paste, Clear Selection
 * and Select All, by key and from the menus); the other shortcuts act. Used
 * after a cancelled Paste From and after View Bitmap, where a letter typed
 * did not arrive and no caret showed in Windows 95 Paint; what the
 * shortcuts do there was not measured.
 */
export const KEYS_BLOCKED: TextBoxKeys = {
  isLost: true,
  isWithNobody: true,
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
  isWithNobody: true,
  showsCaret: true,
  keepsShortcuts: true,
};
