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
 * no later click is lost.
 */
export function blockNextClick(
  page: Page = window,
  setTimer: (callback: () => void, ms: number) => unknown = setTimeout,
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
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
  };
  page.addEventListener('click', block, options);
  page.addEventListener('pointerdown', stop, options);
  page.addEventListener('keydown', stop, options);
  setTimer(stop, CLICK_FOLLOWS_WITHIN);
}
