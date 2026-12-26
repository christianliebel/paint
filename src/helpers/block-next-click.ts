/**
 * What hears the events of the whole page.
 */
type Page = Pick<Window, 'addEventListener' | 'removeEventListener'>;

/**
 * How long a click may take to follow the release that already acted, in
 * milliseconds. The application's own: a browser sends the click of a
 * finger a moment after the finger is lifted.
 */
export const CLICK_FOLLOWS_WITHIN = 500;

/**
 * Returns whether the click that follows the release of the given kind of
 * pointer reaches what lies there once the menu under it has gone. The
 * application's own, as seen in the browser: the click of a finger is sent a
 * moment after the finger is lifted, to whatever lies there then; the click
 * of the mouse or the pen goes to the common parent of where the button was
 * pressed and released, never to what lay below the menu, so a watch for it
 * would only catch a later click that somebody means.
 */
export function followsReleaseWithClick(pointerType: string): boolean {
  return pointerType === 'touch';
}

/**
 * Keeps the click that follows a release of a button from the page: the
 * release has already done what the click would do, like choosing an entry
 * of a menu, and the menu that was under the pointer has gone, so the click
 * would reach what lay below it, a tool, for example.
 *
 * Only the click of this release is kept away: the next press, the next key
 * or the time running out (see CLICK_FOLLOWS_WITHIN) end the watch, so that
 * no later click is lost. A click that is not the browser's (see
 * isBrowserClick), like one a page sends by script, passes and leaves the
 * watch on.
 */
export function blockNextClick(
  page: Page = window,
  setTimer: (callback: () => void, ms: number) => unknown = setTimeout,
  isBrowserClick: (event: Event) => boolean = () => true,
): void {
  // The events are heard on their way down, before anything below the page
  // can hear them.
  const options = { capture: true };
  const stop = (): void => {
    page.removeEventListener('click', block, options);
    page.removeEventListener('pointerdown', stop, options);
    page.removeEventListener('keydown', stop, options);
  };
  const block = (event: Event): void => {
    if (!isBrowserClick(event)) {
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
  };
  page.addEventListener('click', block, options);
  page.addEventListener('pointerdown', stop, options);
  page.addEventListener('keydown', stop, options);
  setTimer(stop, CLICK_FOLLOWS_WITHIN);
}

/**
 * Keeps the browser's next click from the page, not one that a page sends
 * by script, see blockNextClick().
 */
export function blockBrowserClick(): void {
  blockNextClick(window, setTimeout, (click) => click.isTrusted);
}

/**
 * Keeps the click that follows the lift of the given finger from the page,
 * see blockNextClick() (called as block), for a finger that held a button
 * that went away meanwhile, as when Esc closes its dialog: the browser
 * sends that click when the finger is lifted, however late, to whatever
 * lies there then. Nothing happens without a finger (pointerId undefined).
 *
 * The application's own, seen in Chrome. The watch waits for the lift as
 * long as it takes. It ends at the lift, when the browser takes the finger
 * over (no click follows then), or at the next press of any pointer, so
 * that a lift that never comes leaves nothing behind.
 */
export function blockClickOfLift(
  pointerId: number | undefined,
  block: () => void,
  page: Page = window,
): void {
  if (pointerId === undefined) {
    return;
  }
  // Heard on their way down, as in blockNextClick().
  const options = { capture: true };
  const stop = (): void => {
    page.removeEventListener('pointerup', end, options);
    page.removeEventListener('pointercancel', end, options);
    page.removeEventListener('pointerdown', stop, options);
  };
  const end = (event: Event): void => {
    if ((event as PointerEvent).pointerId !== pointerId) {
      return;
    }
    stop();
    if (event.type === 'pointerup') {
      block();
    }
  };
  page.addEventListener('pointerup', end, options);
  page.addEventListener('pointercancel', end, options);
  page.addEventListener('pointerdown', stop, options);
}

/**
 * Keeps the rest of a press from the page: the release of the pointer that
 * pressed and the click that follows it, see blockNextClick(). For a press
 * that has already done all it does, such as one that took a window away,
 * so that its release and click do not act on what lies there once the
 * window has gone: the click of a finger goes to what lies under it at the
 * time of the click, see followsReleaseWithClick().
 *
 * The watch ends with the release (or its cancel) of that pointer, and
 * with its next press, so that no later release or click is lost; a press
 * of another pointer, a mouse while a finger holds, leaves it. The
 * returned function ends it as well: a listener of the page that hears the
 * next press first and stops it calls it, so that the end does not depend
 * on the order of the listeners. Only the browser's click is kept away,
 * see isBrowserClick: one that a page sends by script passes.
 */
export function blockRestOfPress(
  pointerId: number,
  page: Page = window,
  setTimer: (callback: () => void, ms: number) => unknown = setTimeout,
  isBrowserClick: (event: Event) => boolean = (click) => click.isTrusted,
): () => void {
  const options = { capture: true };
  const stop = (): void => {
    page.removeEventListener('pointerup', onRelease, options);
    page.removeEventListener('pointercancel', onRelease, options);
    page.removeEventListener('pointerdown', onPress, options);
  };
  const onPress = (event: Event): void => {
    if ((event as PointerEvent).pointerId === pointerId) {
      stop();
    }
  };
  const onRelease = (event: Event): void => {
    if ((event as PointerEvent).pointerId !== pointerId) {
      return;
    }
    stop();
    if (event.type === 'pointerup') {
      event.preventDefault();
      event.stopImmediatePropagation();
      blockNextClick(page, setTimer, isBrowserClick);
    }
  };
  page.addEventListener('pointerup', onRelease, options);
  page.addEventListener('pointercancel', onRelease, options);
  page.addEventListener('pointerdown', onPress, options);
  return stop;
}
