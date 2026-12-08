/**
 * Returns the element that has the focus. If it lies inside of a custom
 * element, the document only names that element, and the element itself
 * names the one inside of it.
 */
export function getFocusedElement(
  root: DocumentOrShadowRoot = document,
): Element | null {
  let focused = root.activeElement;
  while (focused?.shadowRoot?.activeElement) {
    focused = focused.shadowRoot.activeElement;
  }
  return focused;
}
