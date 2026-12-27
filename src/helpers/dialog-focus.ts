import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import { getHeldButton } from './dialog-keys';

/**
 * The parts of an element that decide whether a press gives it the focus.
 */
type FocusCandidate = Partial<Pick<HTMLInputElement, 'tagName' | 'disabled'>>;

/**
 * Returns whether a press on the given part of a dialog gives a part the
 * focus: an enabled field or option button, or a button. `path` is the
 * event's composed path, from the part that was pressed outwards.
 */
export function takesFocus(path: readonly FocusCandidate[]): boolean {
  return path.some(
    ({ tagName, disabled }) =>
      tagName === 'PAINT-BUTTON' || (tagName === 'INPUT' && !disabled),
  );
}

/**
 * Leaves the focus where it is when a press in a dialog does not land on a
 * part that takes it.
 *
 * Measured in Windows 95 Paint: a press on a disabled option button, on the
 * disabled field of Stretch and Skew, or one pixel outside of an option
 * button on the dialog's face, left the focus on the option button that had
 * it. Disabled option buttons and fields let the press through to the
 * dialog for that, as the browser sends them none. A press on a group's
 * frame or caption, on the caption of a field or on the title bar left the
 * focus and the chosen option button as they were, and the fields kept
 * their text (one reading each, in Image > Attributes).
 */
export function keepFocus(event: MouseEvent): void {
  const root = (event.currentTarget as Partial<Node> | null)?.getRootNode?.();
  const held = getHeldButton(root as ShadowRoot | undefined);
  if (held) {
    // Measured in Windows 95 Paint: with the space bar held on Default of
    // Image > Attributes, a click into Width took no focus, and Default
    // showed at rest without being pressed; the release then did nothing.
    // A click on another push button (Default with Cancel held) did the
    // same and did not press that button either, see isPressRefused().
    // A click on the face, on the caption of an option button or on the
    // title bar meanwhile did the same: Default at rest and still focused,
    // nothing chosen, and the release pressed nothing (2 of 2 each).
    event.preventDefault();
    held.forgetSpace();
  } else if (!takesFocus(event.composedPath() as FocusCandidate[])) {
    event.preventDefault();
  }
}

/**
 * Gives a part of a dialog the focus once the dialog has rendered and its
 * window shows its content, which can take the focus only then.
 */
export function focusWhenShown(
  dialog: { updateComplete: Promise<unknown>; shadowRoot: ShadowRoot | null },
  selector: string,
): void {
  void dialog.updateComplete.then(() =>
    requestAnimationFrame(() =>
      dialog.shadowRoot?.querySelector<HTMLElement>(selector)?.focus(),
    ),
  );
}

/**
 * Gives a part of a dialog the focus once the dialog has rendered what
 * changed, for a key that chooses an option button.
 */
export function focusWhenUpdated(
  dialog: { updateComplete: Promise<unknown>; shadowRoot: ShadowRoot | null },
  selector: string,
): void {
  void dialog.updateComplete.then(() =>
    dialog.shadowRoot?.querySelector<HTMLElement>(selector)?.focus(),
  );
}

/**
 * The parts of a dialog that let a press through to the dialog's face, so
 * that it keeps the focus where it is (see keepFocus): disabled fields and
 * disabled option buttons. The browser leaves them out where it looks for
 * what lies under the pointer, so whoever needs them looks them up by their
 * boxes.
 */
export const PASSED_THROUGH = 'input:disabled';

/**
 * Returns the first of the given parts whose box holds the point: the part
 * that a press there would have landed on if it did not let the press
 * through.
 */
export function findPassedThrough<E>(
  parts: readonly E[],
  point: Point,
  getBox: (part: E) => Box,
): E | undefined {
  return parts.find((part) => {
    const { x, y, width, height } = getBox(part);
    return (
      point.x >= x &&
      point.x < x + width &&
      point.y >= y &&
      point.y < y + height
    );
  });
}
