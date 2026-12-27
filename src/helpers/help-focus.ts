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

/**
 * Returns whether a press of the given mouse button (0 the left one, 1 the
 * middle one, 2 the right one, as the browser counts them) chooses the row
 * of a list of the help it lands on, or takes the focus: only for the left
 * button (a touch and a pen press count as the left button).
 *
 * Measured in Windows 95 Paint's help: the middle button, which reached
 * the help there, on a row that was not selected in the tree view without
 * a scroll bar, a closed book's and a topic's, chose no row, moved no
 * focus, showed no highlight while held and opened nothing (2 of 2). A
 * press of the middle button on a row of the Index list, and on the tabs
 * and on a term of a topic, changed nothing on the screen (2 of 2 each),
 * read where nothing passed the middle button on to the help, so that
 * whether the press reached the help there cannot be proven; on such a row
 * of the Index list and Topics Found no change of the selection or the
 * focus was seen, but another program took the press there, and whether it
 * reached the help is not known. Measured in the same help program showing
 * Windows' own help: the right button on a row of the tree view, the Index
 * list and Topics Found chose no row and moved no focus (2 of 2 each), in
 * Topics Found also with the focus on Display. Not built: at the right
 * button's release a menu of one entry, "What's This?", opened at the
 * pointer (110 by 23 pixels), the help's own direct help; and in the tree
 * view the pressed row showed navy without a focus rectangle while the
 * button was held, the dotted rectangle staying on the selected row. Not
 * measured: the middle and the right button in the lists of the Find tab,
 * which do the same here; the middle button on a row already selected, or
 * while Display or the tab strip has the focus; the other buttons of a
 * mouse.
 */
export function choosesListRow(button: number): boolean {
  return button === 0;
}

/**
 * Keeps a press on a row of a list of the help that does not choose it,
 * see choosesListRow(), from doing anything the browser does for it, as
 * moving the focus.
 */
export function holdListRowPress(
  event: Pick<MouseEvent, 'button' | 'preventDefault'>,
): void {
  if (!choosesListRow(event.button)) {
    event.preventDefault();
  }
}
