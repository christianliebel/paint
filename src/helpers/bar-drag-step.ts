/**
 * What a bar drag does with an event while it lasts, see getBarDragStep():
 * - `place`: the drag ends and the bar goes where the outline was;
 * - `cancel`: the outline goes away, the bar stays where it was, and the
 *   button that began the drag may still be held;
 * - `finish`: nothing of the drag is left (the bar stays where it was if it
 *   was not placed);
 * - `follow`: the outline follows the pointer;
 * - `swallow`: the rest of the application does not hear of the event;
 * - `pass`: the rest of the application hears of it as usual.
 */
export type BarDragStep =
  'place' | 'cancel' | 'finish' | 'follow' | 'swallow' | 'pass';

/**
 * An event while a bar drag lasts: its type, for a pointer event the button
 * whose state changed (-1 for none) and the buttons held, whether it is of
 * the pointer that began the drag, and whether the drag was cancelled
 * already, by Esc or another button.
 */
export interface BarDragEvent {
  type: string;
  button: number;
  buttons: number;
  own: boolean;
  cancelled: boolean;
}

/**
 * The events with which a tool or a control begins or ends an action: they
 * stay away from the application until the drag's buttons are up, also
 * after the drag was cancelled.
 */
const BEGIN_OR_END = new Set([
  'pointerdown',
  'pointerup',
  'mousedown',
  'mouseup',
  'click',
  'auxclick',
  'dblclick',
  'contextmenu',
]);

/**
 * The button that ends a bar drag when it is pressed during the drag.
 *
 * Measured in Windows 95 Paint: the right button ended it. The middle button
 * changed nothing (whether the mouse of that machine had one for Windows is
 * not settled), so the other buttons (the middle one, back and forward, a
 * pen's barrel button) change nothing here either.
 */
const CANCELLING_BUTTON = 2;

/**
 * Returns what a bar drag does with the given event.
 *
 * Measured in Windows 95 Paint:
 * - The release of the button that began the drag puts the bar where the
 *   outline was.
 * - The right button pressed during the drag ends it as Esc does: the bar
 *   stays where it was. The left button's release afterwards draws nothing
 *   and moves no bar. While it is still held, the picture hears the pointer
 *   as plain hover: the status bar shows its place and the pointer has the
 *   tool's shape, but the tool does not draw from that button.
 * - While the outline shows, the picture hears nothing of the pointer: the
 *   status bar shows no place.
 *
 * The application's own rules, not measured: the drag is modal, so no
 * other pointer reaches the application while it lasts (Windows 95 has one
 * pointer); and a move of the drag's pointer without a button held (its
 * release went elsewhere, to another tab for example), a cancel of the
 * pointer, a lost capture of it, the window losing the focus and the page
 * being hidden end the drag and leave the bar where it was.
 */
export function getBarDragStep(event: BarDragEvent): BarDragStep {
  if (['blur', 'visibilitychange'].includes(event.type)) {
    return 'finish';
  }

  const ownStep = event.own ? getOwnPointerStep(event) : undefined;
  if (ownStep) {
    return ownStep;
  }
  return event.cancelled && !BEGIN_OR_END.has(event.type) ? 'pass' : 'swallow';
}

/**
 * Returns what a bar drag does with an event of its own pointer that ends
 * it or moves its outline, or nothing for the other events.
 */
function getOwnPointerStep({
  type,
  button,
  buttons,
  cancelled,
}: BarDragEvent): BarDragStep | undefined {
  if (type === 'pointerup') {
    return cancelled ? 'finish' : 'place';
  }
  if (type === 'lostpointercapture') {
    // A cancel gives the capture up itself, see startBarDrag().
    return cancelled ? 'swallow' : 'finish';
  }
  const lost = type === 'pointermove' && buttons === 0;
  if (lost || type === 'pointercancel') {
    return 'finish';
  }
  if (type !== 'pointermove' || cancelled) {
    return button === CANCELLING_BUTTON && type === 'pointermove'
      ? 'swallow'
      : undefined;
  }
  return button === CANCELLING_BUTTON ? 'cancel' : 'follow';
}
