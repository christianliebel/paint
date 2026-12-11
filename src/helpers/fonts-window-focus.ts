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
