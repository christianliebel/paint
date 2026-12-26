import { getOwnApp } from './own-app';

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
