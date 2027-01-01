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

/**
 * Returns whether the given application or an element of its own has the
 * focus, wherever the application lies: the root it lies in names it while
 * it has the focus itself, which a page can make focusable, and its shadow
 * root names an element of its own that has it. The document alone cannot
 * tell, as it names only the outermost host of a shadow root.
 */
export function hasFocusInApp(app: Element): boolean {
  const root = app.getRootNode() as Partial<DocumentOrShadowRoot>;
  return !!app.shadowRoot?.activeElement || root.activeElement === app;
}

/**
 * Returns whether the given element that has the focus lies outside of the
 * application of the given node: an element of the page or of another
 * application, which the page gave the focus and which keeps it then. The
 * body, which has the focus when nothing else has, does not count, and
 * neither does anything while the application has the focus, see
 * hasFocusInApp(): the document names only the host of a closed shadow root
 * that the application lies in.
 */
export function isFocusOutsideOwnApp(
  node: Node,
  focused: Element | null,
): boolean {
  const app = getOwnApp(node);
  return (
    !!focused &&
    !(app && hasFocusInApp(app)) &&
    focused.localName !== 'body' &&
    focused.localName !== 'html' &&
    getOwnApp(focused) !== app
  );
}

/**
 * Returns the root to look for the element that has the focus from, see
 * getFocusedElement(): the shadow root that the application of the given
 * node lies in while the focus lies in that root, as the document names
 * only the host of a closed shadow root around the application; else the
 * document.
 */
export function getFocusRoot(node: Node): DocumentOrShadowRoot {
  const root = getOwnApp(node)?.getRootNode() as
    (DocumentOrShadowRoot & Partial<ShadowRoot>) | undefined;
  return root?.host && root.activeElement ? root : document;
}
