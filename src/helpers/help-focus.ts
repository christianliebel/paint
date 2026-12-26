/**
 * The parts of an element that decide whether a press on it gives it the
 * focus.
 */
export interface HelpFocusCandidate {
  localName?: string;
  tabIndex?: number;
  disabled?: boolean;
  hasAttribute?: (name: string) => boolean;
}

/**
 * Returns whether a press inside a window of the help lands on a part that
 * takes the focus: a field, a push button or another part that the focus
 * stops at, none of them grey. `path` is the event's composed path, from
 * the part that was pressed outwards; only the parts before `window`
 * count.
 *
 * A press on the window's title bar or on its face gives no part the focus
 * by itself; the window keeps the keys then, see the help's windows.
 */
export function takesHelpFocus(
  path: readonly HelpFocusCandidate[],
  window: HelpFocusCandidate,
): boolean {
  const end = path.indexOf(window);
  return path
    .slice(0, end < 0 ? path.length : end)
    .some(
      (part) =>
        !part.disabled &&
        !part.hasAttribute?.('aria-disabled') &&
        (part.localName === 'input' ||
          part.localName === 'paint-button' ||
          (part.tabIndex ?? -1) >= 0),
    );
}
