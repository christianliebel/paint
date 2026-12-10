/**
 * What hears the events of the whole page.
 */
type Page = Pick<Document, 'addEventListener' | 'removeEventListener'>;

/**
 * Keeps the browser from showing its own menu for a press of the right mouse
 * button that has just begun, wherever the pointer is when the browser asks
 * for the menu. Some browsers ask with the press, others with the release,
 * and by then something else may lie under the pointer than what was
 * pressed: the box for a text that the press has made, for example.
 *
 * Only the menu of this press is kept away. If the next press begins before
 * the browser has asked, it never will, and that press gets its menu.
 */
export function blockNextContextMenu(page: Page = document): void {
  // The events are heard on their way down, before anything below the page
  // can stop them.
  const options = { capture: true };
  const stop = (): void => {
    page.removeEventListener('contextmenu', block, options);
    page.removeEventListener('pointerdown', stop, options);
  };
  const block = (event: Event): void => {
    event.preventDefault();
    stop();
  };
  page.addEventListener('contextmenu', block, options);
  page.addEventListener('pointerdown', stop, options);
}
