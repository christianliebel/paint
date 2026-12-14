import { getNextStop } from './get-next-stop';

/**
 * What a dialog does for the keys every dialog with fields shares.
 */
export interface DialogKeyActions {
  ok: () => void;
  cancel: () => void;
}

/**
 * The parts of an element that decide whether Tab stops at it.
 */
type TabStopCandidate = Pick<HTMLElement, 'tagName'> &
  Partial<Pick<HTMLInputElement, 'disabled' | 'type' | 'checked'>>;

/**
 * Returns whether Tab stops at a part of a dialog: at a button, at a field
 * that can be changed, and at the chosen radio button of a group, not at
 * the others.
 */
export function isTabStop(element: TabStopCandidate): boolean {
  if (element.tagName !== 'INPUT') {
    return true;
  }
  return !element.disabled && (element.type !== 'radio' || !!element.checked);
}

/**
 * Gives the focus to the next part of a dialog that Tab stops at, or to the
 * one before, and goes on at the other end: the focus stays in the dialog,
 * as nothing behind it can be reached. A field that Tab reaches has its
 * text selected.
 */
export function focusNextStop(root: ShadowRoot | null, step: 1 | -1): void {
  const stops = [
    ...(root?.querySelectorAll<HTMLElement>('input, paint-button') ?? []),
  ].filter(isTabStop);
  const stop = getNextStop(stops, root?.activeElement, step);
  stop?.focus();
  if (stop?.tagName === 'INPUT' && (stop as HTMLInputElement).type === 'text') {
    (stop as HTMLInputElement).select();
  }
}

/**
 * Handles the keys every dialog with fields shares, and returns whether it
 * did: Esc is Cancel, Enter is OK unless a button has the focus (it takes
 * Enter itself), and Tab and Shift+Tab go from part to part. Any other key
 * is left to the dialog.
 */
export function handleDialogKey(
  event: KeyboardEvent,
  root: ShadowRoot | null,
  { ok, cancel }: DialogKeyActions,
): boolean {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    cancel();
    return true;
  }
  if (event.key === 'Enter') {
    const target = event.composedPath()[0] as Partial<Element> | undefined;
    if (target?.tagName !== 'PAINT-BUTTON') {
      event.preventDefault();
      ok();
    }
    return true;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    focusNextStop(root, event.shiftKey ? -1 : 1);
    return true;
  }
  return false;
}
