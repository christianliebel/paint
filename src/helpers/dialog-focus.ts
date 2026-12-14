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
 * dialog for that, as the browser sends them none. Not measured: a press on
 * a group's frame or caption, on the caption of a field or on the title bar;
 * they are treated alike.
 */
export function keepFocus(event: MouseEvent): void {
  if (!takesFocus(event.composedPath() as FocusCandidate[])) {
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
