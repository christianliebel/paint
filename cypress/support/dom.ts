/**
 * Returns the element a real pointer at the given point of the window hits:
 * the topmost one, followed down through the open shadow roots.
 */
export function elementAt(doc: Document, x: number, y: number): Element | null {
  let element = doc.elementFromPoint(x, y);
  let inner = element?.shadowRoot?.elementFromPoint(x, y);
  while (element && inner && inner !== element) {
    element = inner;
    inner = element.shadowRoot?.elementFromPoint(x, y);
  }
  return element;
}
