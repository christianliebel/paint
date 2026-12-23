import { getFocusedElement } from './get-focused-element';
import { getOwnApp, hasFocusInApp } from './own-app';

/**
 * Which application of the page takes the keys. A page can hold more than
 * one application, beside content of its own, and a key that the page's
 * own content is meant to get must reach it as if no application were
 * there. The rule, the same for every page:
 *
 * - At most one application on the page is active. Only the active one acts
 *   on keys and keeps them from the page (prevents their default action);
 *   every other one leaves every key alone.
 * - An application becomes active when a pointer is pressed in it or the
 *   focus moves into it, its dialogs, menus and other windows included.
 * - It stops being active when a pointer is pressed on an element outside
 *   of it (of the page's own content, or of another application), when the
 *   focus moves to an element outside of it, and when it is taken off the
 *   page. A press on the bare page, whose target is the page's root or body
 *   element itself, changes nothing, nor does the focus that falls back to
 *   the body, as when the element with the focus is removed. So on a page
 *   with content of its own, a click on its bare background leaves the keys
 *   to the active application; a press on any of its elements, or a focus
 *   into one, takes them from it. A focus that leaves the application for
 *   an element beside it in the same shadow root, which the page does not
 *   hear, counts as well. In a closed shadow root that the page puts an
 *   application into, the page cannot tell where a press or a focus
 *   happened: there a press on content beside the application changes
 *   nothing, unless the focus moves from the application to an element
 *   there, and neither does a focus that moves there from anywhere else.
 *   A press on text beside it leaves the application active.
 * - When an application becomes active by a press while an element outside
 *   of it has the focus (a field of the page, or the box for a text of
 *   another application), that element loses the focus, so that what is
 *   typed no longer goes there. The focus of an element of its own stays.
 * - An application that stops being active other than by a press leaves
 *   what it was doing with the keys: its menu bar closes, the menu of a
 *   title bar, of a selection or of a dialog's help closes or no longer
 *   waits, without taking the focus back, a dialog no longer waits after
 *   Alt, its question mark ends and its help window goes away. What a press
 *   outside does to them is left to them, as before: it closes the menus,
 *   ends the question mark and takes a help window away, while a dialog
 *   keeps waiting after Alt.
 * - An application that is put on the page becomes active if no other one
 *   is, the focus is on the page's body and the page itself was not used
 *   last: since the last press or focus in an application, no pointer was
 *   pressed and no element focused outside of all of them. So on a page that
 *   holds nothing else, and on any page before its user has pressed or
 *   focused anything of it, the first application has the keys at once; on
 *   a page whose user works with its other content, an application that is
 *   added has them only once it is pressed or focused.
 */
export interface Activity<T> {
  readonly active?: T;
  /**
   * Whether the page itself was used last, see above.
   */
  readonly pageUsedLast: boolean;
}

/**
 * What can change which application is active: `app` is the application
 * that a press or a focus happened in, if any; `onBody` tells that the
 * press was on the bare page, or that the focus moved to the page's body
 * or to nothing.
 */
export type ActivityChange<T> =
  | {
      readonly kind: 'press' | 'focus';
      readonly app?: T;
      readonly onBody: boolean;
    }
  | { readonly kind: 'connect'; readonly app: T; readonly onBody: boolean }
  | { readonly kind: 'disconnect'; readonly app: T };

/**
 * How a page starts: nothing is active and nothing was used.
 */
export const NO_ACTIVITY: Activity<never> = { pageUsedLast: false };

/**
 * Returns which application is active after the given change, see Activity.
 */
export function getNextActivity<T>(
  activity: Activity<T>,
  change: ActivityChange<T>,
): Activity<T> {
  switch (change.kind) {
    case 'press':
    case 'focus':
      return !change.app && change.onBody
        ? activity
        : { active: change.app, pageUsedLast: !change.app };
    case 'connect':
      return !activity.active && !activity.pageUsedLast && change.onBody
        ? { active: change.app, pageUsedLast: false }
        : activity;
    case 'disconnect':
      return activity.active === change.app
        ? { ...activity, active: undefined }
        : activity;
  }
}

let activity: Activity<HTMLElement> = NO_ACTIVITY;
const apps = new Set<HTMLElement>();
const listeners = new Set<(kind: ActivityChange<never>['kind']) => void>();
/**
 * Elements that an application shows outside of itself, which count as its
 * own, see adoptIntoApp().
 */
const adopted = new WeakMap<object, HTMLElement>();

function change(next: ActivityChange<HTMLElement>): void {
  const before = activity.active;
  activity = getNextActivity(activity, next);
  if (activity.active !== before) {
    listeners.forEach((listener) => listener(next.kind));
  }
}

/**
 * Returns the application that an event happened in, as far as the page
 * sees it: an application inside a closed shadow root is hidden from it,
 * and hears of the event itself, see onOwnPress().
 */
function getEventApp(event: Event): HTMLElement | undefined {
  for (const target of event.composedPath()) {
    const app = apps.has(target as HTMLElement)
      ? (target as HTMLElement)
      : adopted.get(target);
    if (app) {
      return app;
    }
  }
  return undefined;
}

const isBody = (target: EventTarget | undefined): boolean =>
  !target ||
  target === window ||
  target === document ||
  target === document.body ||
  target === document.documentElement;

const isFocusOnBody = (): boolean =>
  isBody(document.activeElement ?? undefined);

/**
 * Takes the focus from an element outside of the given application that
 * has just become active by a press, see Activity. The page's body keeps
 * it; so do the application itself, which a page can make focusable, and
 * an element of its own, which its shadow root names.
 */
function releaseForeignFocus(app: HTMLElement): void {
  if (hasFocusInApp(app)) {
    return;
  }
  const focused = getFocusedElement();
  if (!isBody(focused ?? undefined)) {
    (focused as HTMLElement).blur?.();
  }
}

/**
 * Returns whether the given target of an event is an element that an
 * application lies in, through shadow roots: the host of a closed shadow
 * root, which is all the page sees of an event in it. Whether the event
 * happened in the application is left to the application itself then.
 */
function isAroundApp(target: EventTarget | undefined): boolean {
  return [...apps].some((app) => {
    let host = (app.getRootNode() as Partial<ShadowRoot>).host;
    while (host && host !== target) {
      host = (host.getRootNode() as Partial<ShadowRoot>).host;
    }
    return !!host;
  });
}

/**
 * Follows a press or a focus as the page sees it, see getEventApp().
 */
function onPageEvent(event: Event, kind: 'press' | 'focus'): void {
  const app = getEventApp(event);
  const target = event.composedPath()[0];
  if (!app && isAroundApp(target)) {
    return;
  }
  change({ kind, app, onBody: isBody(target) });
  if (app && kind === 'press') {
    releaseForeignFocus(app);
  }
}

const onPagePress = (event: Event): void => onPageEvent(event, 'press');
const onPageFocus = (event: Event): void => onPageEvent(event, 'focus');

// The application itself hears what happens in it after the page did, see
// getEventApp().
const onOwnPress = (event: Event): void => {
  const app = event.currentTarget as HTMLElement;
  change({ kind: 'press', app, onBody: false });
  releaseForeignFocus(app);
};

const onOwnFocus = (event: Event): void =>
  change({
    kind: 'focus',
    app: event.currentTarget as HTMLElement,
    onBody: false,
  });

/**
 * Follows the focus that leaves an application for an element beside it in
 * the same shadow root, whose focus the page does not hear: there the
 * event is retargeted to that shadow root's host. A focus that moves to
 * nothing, as when the window loses it, changes nothing, and so does one
 * that moves to an application, which hears that itself.
 *
 * The change is made once the focus arrived in the root of that element,
 * so that what closes then does not take it back: a move by the Tab key
 * runs pending work in between, while no element has the focus. It is left
 * out if the focus came back to the application or another one became
 * active meanwhile.
 */
const onOwnFocusOut = (event: Event): void => {
  const app = event.currentTarget as HTMLElement;
  const next = (event as FocusEvent).relatedTarget ?? undefined;
  if (isBody(next) || apps.has(next as HTMLElement) || adopted.has(next!)) {
    return;
  }
  (next as Node).getRootNode().addEventListener(
    'focusin',
    () => {
      if (activity.active === app && !hasFocusInApp(app)) {
        change({ kind: 'focus', app: undefined, onBody: false });
      }
    },
    { capture: true, once: true },
  );
};

/**
 * Tells that the given application was put on the page. The page's
 * listeners are there while an application is.
 */
export function connectApp(app: HTMLElement): void {
  if (apps.size === 0) {
    window.addEventListener('pointerdown', onPagePress, true);
    window.addEventListener('focusin', onPageFocus, true);
  }
  apps.add(app);
  app.addEventListener('pointerdown', onOwnPress, true);
  app.addEventListener('focusin', onOwnFocus, true);
  app.addEventListener('focusout', onOwnFocusOut, true);
  change({ kind: 'connect', app, onBody: isFocusOnBody() });
}

/**
 * Tells that the given application was taken off the page.
 */
export function disconnectApp(app: HTMLElement): void {
  app.removeEventListener('pointerdown', onOwnPress, true);
  app.removeEventListener('focusin', onOwnFocus, true);
  app.removeEventListener('focusout', onOwnFocusOut, true);
  apps.delete(app);
  if (apps.size === 0) {
    window.removeEventListener('pointerdown', onPagePress, true);
    window.removeEventListener('focusin', onPageFocus, true);
  }
  change({ kind: 'disconnect', app });
}

/**
 * Returns the active application of the page, if one is, see Activity.
 */
export function getActiveApp(): HTMLElement | undefined {
  return activity.active?.isConnected ? activity.active : undefined;
}

/**
 * Returns whether the application of the given node is the active one, see
 * Activity: only then does it act on keys.
 */
export function isActiveApp(node: Node | null | undefined): boolean {
  const app = getOwnApp(node);
  return !!app && app === activity.active;
}

/**
 * Lets an element that the application of the given node shows outside of
 * itself, as large as the screen for example, count as part of it.
 */
export function adoptIntoApp(element: Element, owner: Node): void {
  const app = getOwnApp(owner);
  if (app) {
    adopted.set(element, app);
  }
}

/**
 * Calls the given function whenever another application, or none, becomes
 * the active one, with what changed it, until the returned function is
 * called.
 */
export function onActiveAppChange(
  listener: (kind: ActivityChange<never>['kind']) => void,
): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
