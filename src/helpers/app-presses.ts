import { getFocusedElement } from './get-focused-element';
import { getOwnApp, hasFocusInApp } from './own-app';

/**
 * Returns whether the given target is the host of a shadow root that the
 * given application lies in, through shadow roots: all that the page sees
 * of an event in a closed shadow root.
 */
function isHostAround(app: Node, target: EventTarget | undefined): boolean {
  let host = (app.getRootNode() as Partial<ShadowRoot>).host;
  while (host && host !== target) {
    host = (host.getRootNode() as Partial<ShadowRoot>).host;
  }
  return !!host;
}

/**
 * Returns where a press that the page hears lies, by the path that the page
 * sees: in the application, outside of it, or perhaps beside it in a
 * closed shadow root around it, where the page sees no more than that
 * root's host.
 */
export function getPressPlace(
  app: Node,
  path: readonly EventTarget[],
): 'app' | 'outside' | 'around' {
  if (path.includes(app)) {
    return 'app';
  }
  return isHostAround(app, path[0]) ? 'around' : 'outside';
}

/**
 * Returns the path of a key that the page hears, by the path that the page
 * sees: where the application lies in a closed shadow root, the page sees
 * the key only on that root's host, though it goes to the element that has
 * the focus. Where the application has the focus then, given as the
 * element that has it, the path is led from that element up to the host.
 * Any other path is returned as it is.
 */
export function getKeyPath(
  app: Node,
  path: readonly EventTarget[],
  focused: Node | null,
): readonly EventTarget[] {
  if (getPressPlace(app, path) !== 'around') {
    return path;
  }
  const inner: EventTarget[] = [];
  let current: Node | null = focused;
  while (current && current !== path[0]) {
    inner.push(current);
    current =
      current.parentNode ?? (current as Partial<ShadowRoot>).host ?? null;
  }
  return current ? [...inner, ...path] : path;
}

/**
 * Returns the element of the given application that has the focus, or the
 * application itself where it has it, see hasFocusInApp(); none where the
 * application does not have the focus.
 */
export function getFocusInApp(app: Element): Element | null {
  if (!hasFocusInApp(app)) {
    return null;
  }
  return (app.shadowRoot && getFocusedElement(app.shadowRoot)) ?? app;
}

/**
 * Returns the path of a key that the page hears, see getKeyPath(), for the
 * application of the given node: where the application lies in a closed
 * shadow root and has the focus, the path leads from the element that has
 * it, which is where the key goes. Without an application the path is the
 * one that the page sees.
 */
export function getOwnKeyPath(
  node: Node | null | undefined,
  event: Pick<Event, 'composedPath'>,
): readonly EventTarget[] {
  const app = getOwnApp(node);
  const path = event.composedPath();
  return app ? getKeyPath(app, path, getFocusInApp(app)) : path;
}

/**
 * Hears every press of a pointer: one in the application of the given node
 * with `inApp`, heard by the application itself before the parts that it
 * lands on, so that the event's path holds the parts that were pressed
 * also where the application lies in a closed shadow root; one outside of
 * it without, heard by the page. The page sees a press in a closed shadow
 * root around the application only on that root's host: one that the
 * application did not hear lies beside it, and is heard once the press has
 * gone through the page.
 *
 * Returns a function that stops hearing them.
 */
export function listenToPresses(
  node: Node,
  listener: (event: PointerEvent, inApp: boolean) => void,
): () => void {
  const app = getOwnApp(node);
  if (!app) {
    return () => undefined;
  }
  const heard = new WeakSet<Event>();
  const onApp = (event: PointerEvent): void => {
    heard.add(event);
    listener(event, true);
  };
  const onPage = (event: PointerEvent): void => {
    const place = getPressPlace(app, event.composedPath());
    if (place === 'app') {
      return;
    }
    if (place === 'outside') {
      listener(event, false);
      return;
    }
    setTimeout(() => {
      if (!heard.has(event)) {
        listener(event, false);
      }
    }, 0);
  };
  app.addEventListener('pointerdown', onApp, true);
  document.addEventListener('pointerdown', onPage, true);
  return () => {
    app.removeEventListener('pointerdown', onApp, true);
    document.removeEventListener('pointerdown', onPage, true);
  };
}

/**
 * Hears every event of the given type that a pointer sends anywhere on the
 * page, before the rest of the page hears it. An event whose path the page
 * sees is heard at once, as the page hears it. An event in a closed shadow
 * root around the application of the given node is not: the page sees it
 * only on that root's host, with a path that ends there. It is heard from
 * the application itself instead when it happened there, before the parts
 * that it lands on, so that its path holds them; one that lay beside the
 * application is heard once it has gone through the page, too late to be
 * kept from anything: the listener is told so by `late`.
 *
 * Returns a function that stops hearing them.
 */
export function listenToPagePointer(
  node: Node,
  type: 'pointerdown' | 'pointerup',
  listener: (event: PointerEvent, late: boolean) => void,
  page: Pick<Window, 'addEventListener' | 'removeEventListener'> = window,
): () => void {
  const app = getOwnApp(node);
  const hidden = new WeakSet<Event>();
  const heard = new WeakSet<Event>();
  const onPage = (event: PointerEvent): void => {
    if (!app || getPressPlace(app, event.composedPath()) !== 'around') {
      listener(event, false);
      return;
    }
    hidden.add(event);
    setTimeout(() => {
      if (!heard.has(event)) {
        listener(event, true);
      }
    }, 0);
  };
  const onApp = (event: PointerEvent): void => {
    if (hidden.has(event)) {
      heard.add(event);
      listener(event, false);
    }
  };
  page.addEventListener(type, onPage, true);
  app?.addEventListener(type, onApp, true);
  return () => {
    page.removeEventListener(type, onPage, true);
    app?.removeEventListener(type, onApp, true);
  };
}
