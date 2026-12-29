/**
 * What hears the events of the whole page.
 */
type Page = Pick<Window, 'addEventListener' | 'removeEventListener'>;

/**
 * The events that the application's own elements leave alone.
 */
const keptEvents = new WeakSet<Event>();

/**
 * Returns whether the application's own elements leave an event alone, see
 * keepNextFromApp().
 */
export function isKeptFromApp(event: Event): boolean {
  return keptEvents.has(event);
}

/**
 * Lets the application's own elements leave alone the next event of the
 * given type that follows the press going on, its click or its request for
 * the browser's menu. This stops nothing: the page around the application
 * still gets that event. Whether the page gets the other events of the
 * press is up to the caller: one that prevents the default of the
 * pointerdown keeps the mousedown and the mouseup from the page.
 *
 * Only the event of this press is marked: the next press ends the watch,
 * so that no later event is left alone.
 */
export function keepNextFromApp(
  type: 'click' | 'contextmenu',
  page: Page = window,
): void {
  // The events are heard on their way down, before anything below the page
  // can hear them.
  const options = { capture: true };
  const stop = (): void => {
    page.removeEventListener(type, mark, options);
    page.removeEventListener('pointerdown', stop, options);
  };
  const mark = (event: Event): void => {
    keptEvents.add(event);
    stop();
  };
  page.addEventListener(type, mark, options);
  page.addEventListener('pointerdown', stop, options);
}
