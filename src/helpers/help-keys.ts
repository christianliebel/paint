/**
 * Returns whether a key or a press comes from a window of the help, by the
 * path that it goes, whose keys are its own: the application's menus and
 * shortcuts do not act on them, see HelpElement. For a key that the page
 * hears, that is the path that getOwnKeyPath() gives: in a closed shadow
 * root, the page sees only the root's host.
 */
export function isFromHelp(path: readonly EventTarget[]): boolean {
  return path.some(
    (target) => (target as Partial<Element>).localName === 'paint-help',
  );
}

/**
 * Returns whether a key is F1 alone, which opens Help Topics.
 */
export function isHelpKey(
  event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'altKey' | 'metaKey'> &
    Partial<Pick<KeyboardEvent, 'shiftKey'>>,
): boolean {
  return (
    event.key === 'F1' &&
    !event.shiftKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.metaKey
  );
}
