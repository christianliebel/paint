/**
 * Returns whether the Fonts window has the focus.
 *
 * Measured in Windows 95 Paint: once the window was used (a click on B, a
 * font or a size chosen from its lists), the keys go to it and no longer
 * reach the text, until the box is clicked.
 */
export function hasFontsWindowFocus(
  root: DocumentOrShadowRoot = document,
): boolean {
  let element = root.activeElement;
  while (element) {
    if (element.localName === 'paint-dialog-text-toolbar') {
      return true;
    }
    element = element.shadowRoot?.activeElement ?? null;
  }
  return false;
}

/**
 * Returns whether the key that ended the active menu bar gives the keys to
 * the Fonts window's font name field, where the bar was made active from
 * the window's size field with a text typed into it, see
 * TextToolbarDialog.menuBarActive: Esc, and a letter that opens no menu
 * (the bar takes the letter, which goes nowhere).
 *
 * Measured in Windows 95 Paint with the size field emptied, after the
 * message about the size (3 of 3 each): Esc and Z end the bar, the Fonts
 * window becomes active with its font name field highlighted, and Z
 * changes no font. Measured with "14" typed, taken by Alt (3 of 3 each):
 * Z does the same, and after V opened the View menu, the first Esc closes
 * the menu with the bar still active, and the second does the same as Z.
 * Not measured: the other keys that end the bar, such as Alt, F10 or a
 * digit, which leave the keys where they are.
 */
export function givesKeysToFontField(key: string | undefined): boolean {
  return key === 'Escape' || (!!key && /^[a-z]$/i.test(key));
}
