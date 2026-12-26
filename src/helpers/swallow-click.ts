import { CLICK_FOLLOWS_WITHIN } from './block-next-click';

/**
 * The targets that a press is followed on: `clicks` hears the click that
 * is to be taken, `pointers` the presses, keys, releases and cancels,
 * wherever they happen (the document, for example).
 */
export interface SwallowTargets {
  clicks: EventTarget;
  pointers: EventTarget;
}

/**
 * Takes the click that follows the release of the given pointer, so that
 * it does nothing, and only that click. A browser sends the click of the
 * mouse or the pen right after the release, and that of a finger a moment
 * later; so the watch ends with the click it takes, with the next press or
 * key, with a cancelled press (a touch that pans, for example), or once
 * the time a click may take to follow the release has run out (see
 * CLICK_FOLLOWS_WITHIN), as after a press of the right button, which has
 * no click. A click that is not the browser's, like one a page sends by
 * script, passes and leaves the watch on.
 *
 * Returns a function that ends the watch at once.
 */
export function swallowClickOf(
  { clicks, pointers }: SwallowTargets,
  pointerId: number,
  setTimer: (callback: () => void, ms: number) => unknown = setTimeout,
): () => void {
  const options = { capture: true };
  let released = false;
  const isOwn = (event: Event): boolean =>
    (event as Partial<PointerEvent>).pointerId === pointerId;
  const onClick = (event: Event): void => {
    if (!released || !event.isTrusted) {
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
  };
  const onRelease = (event: Event): void => {
    if (isOwn(event) && !released) {
      released = true;
      setTimer(stop, CLICK_FOLLOWS_WITHIN);
    }
  };
  const onCancel = (event: Event): void => {
    if (isOwn(event)) {
      stop();
    }
  };
  function stop(): void {
    clicks.removeEventListener('click', onClick, options);
    pointers.removeEventListener('pointerup', onRelease, options);
    pointers.removeEventListener('pointercancel', onCancel, options);
    pointers.removeEventListener('pointerdown', stop, options);
    pointers.removeEventListener('keydown', stop, options);
  }
  clicks.addEventListener('click', onClick, options);
  pointers.addEventListener('pointerup', onRelease, options);
  pointers.addEventListener('pointercancel', onCancel, options);
  pointers.addEventListener('pointerdown', stop, options);
  pointers.addEventListener('keydown', stop, options);
  return stop;
}
