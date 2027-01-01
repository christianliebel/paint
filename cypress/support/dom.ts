/**
 * Returns the element a real pointer at the given point of the window hits:
 * the topmost one of the given document or shadow root, followed down
 * through the open shadow roots.
 */
export function elementAt(
  root: Document | ShadowRoot,
  x: number,
  y: number,
): Element | null {
  let element = root.elementFromPoint(x, y);
  let inner = element?.shadowRoot?.elementFromPoint(x, y);
  while (element && inner && inner !== element) {
    element = inner;
    inner = element.shadowRoot?.elementFromPoint(x, y);
  }
  return element;
}

/**
 * Returns whether the given element is the other one or lies inside it,
 * also inside its shadow root.
 */
export function isWithin(element: Node | null, container: Node): boolean {
  let node = element;
  while (node && node !== container) {
    node = node.parentNode ?? (node as ShadowRoot).host ?? null;
  }
  return node === container;
}
