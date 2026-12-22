/**
 * Returns the application that the given node belongs to: the nearest
 * `paint-app` around it, looked for through the shadow roots it lies in.
 * A page can hold more than one application, and an application can lie in
 * the shadow root of another element, where the document does not find it.
 * An application that was taken off the page counts as none: its shadow
 * root still holds the node, but nothing there is shown.
 */
export function getOwnApp(node: Node | null | undefined): HTMLElement | null {
  let current: Node | undefined = node ?? undefined;
  while (current) {
    if ((current as Element).localName === 'paint-app') {
      return current.isConnected ? (current as HTMLElement) : null;
    }
    current = (current.getRootNode() as Partial<ShadowRoot>).host;
  }
  return null;
}
