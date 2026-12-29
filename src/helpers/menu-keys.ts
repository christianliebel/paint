import type { DrawingContext } from '../models/drawing-context';
import type { MenuEntry, MenuSeparator } from '../models/menu';

/**
 * What a key does in an open menu: highlight an entry, choose one, close the
 * menu without choosing anything, or nothing at all.
 */
export type MenuKeyResult =
  | { type: 'highlight'; index: number }
  | { type: 'choose'; index: number }
  | { type: 'close' }
  | { type: 'none' };

/**
 * The parts of a key press that decide what it does in a menu.
 */
export type MenuKey = Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey'>;

/**
 * Returns whether an entry of a menu can be chosen: an entry that opens
 * another menu, or one whose command can be carried out. An entry without a
 * command is grey.
 */
export function isMenuEntryEnabled(
  { instance, entries }: MenuEntry,
  drawingContext: DrawingContext,
): boolean {
  return !!(
    entries ||
    (instance && (!instance.canExecute || instance.canExecute(drawingContext)))
  );
}

/**
 * Returns what the given key does in a menu with the given entries while the
 * entry with the given index is highlighted (-1 for none).
 *
 * Measured in Windows 95 Paint, in the menu of a selection: when the menu
 * opens, nothing is highlighted. Down highlights the first entry, then the
 * next one, and Up the last entry, then the one before; both pass over the
 * lines between the entries, highlight grey entries like the others and go
 * on at the other end of the menu. Enter chooses the highlighted entry and
 * closes the menu without choosing anything if none is highlighted or if
 * the highlighted entry is grey. The mnemonic of an entry chooses it at
 * once; the mnemonic of a grey entry closes the menu. Esc, Alt and F10 close
 * it. Every other key does nothing, letters that are no mnemonic, Left,
 * Right, Home and End as well as the shortcuts of the menus (Ctrl+L): the
 * menu stays open.
 *
 * Measured in Windows 95 Paint, in the menu of a box for a text, which
 * shows no mnemonics: a letter that begins one entry chooses it ("t", "s",
 * "u", "p"); one that begins several closes the menu ("c").
 */
export function getMenuKeyResult(
  entries: (MenuEntry | MenuSeparator)[],
  highlighted: number,
  { key, ctrlKey, metaKey }: MenuKey,
  isEnabled: (entry: MenuEntry) => boolean,
): MenuKeyResult {
  switch (key) {
    case 'ArrowDown':
      return highlightNext(entries, highlighted, 1);
    case 'ArrowUp':
      return highlightNext(entries, highlighted, -1);
    case 'Enter':
      return choose(entries[highlighted], highlighted, isEnabled);
    case 'Escape':
    case 'Alt':
    case 'F10':
      return { type: 'close' };
  }

  if (key.length !== 1 || ctrlKey || metaKey) {
    return { type: 'none' };
  }

  // A menu that shows no mnemonics takes the first letters of the captions.
  const hasMnemonics = entries.some(
    (entry) => !('separator' in entry) && entry.mnemonic,
  );
  const getLetter = hasMnemonics
    ? ({ mnemonic }: MenuEntry): string => mnemonic ?? ''
    : ({ caption }: MenuEntry): string => caption.charAt(0);
  const matches = entries.flatMap((entry, index) =>
    !('separator' in entry) &&
    getLetter(entry).toLowerCase() === key.toLowerCase()
      ? [index]
      : [],
  );
  // Measured in the menu of a box for a text:
  // "c", which begins Cut, Copy and Clear Selection, closed the menu and
  // chose none of them, with and without selected text.
  if (!hasMnemonics && matches.length > 1) {
    return { type: 'close' };
  }
  return matches.length === 0
    ? { type: 'none' }
    : choose(entries[matches[0]], matches[0], isEnabled);
}

/**
 * Returns whether the keys are kept from the menu of a selection: while the
 * right mouse button is held, given as the buttons of the pointer's last
 * event (2 for the right one). They change nothing then.
 *
 * Measured in Windows 95 Paint, with the Select and the Free-Form Select
 * tool: a right press inside the box opens its menu at the press; Esc while
 * the right button is still held leaves the menu open, the release of the
 * button leaves it open as well, and the next Esc closes it; the box stays
 * selected and unmoved (two runs each). Shift+Esc, Down then Up, Enter and
 * the mnemonic of Invert Colors (I) change nothing as well: nothing is
 * highlighted or chosen; after the release on the menu's corner, Esc closes
 * the menu with the box still selected (two runs each). After a right click,
 * with nothing highlighted, the keys act in the menu: Down highlights Cut,
 * Up Invert Colors, Enter closes it and chooses nothing, I chooses Invert
 * Colors, and Shift+Esc closes it as Esc does (two runs each). Not
 * measured: the other keys while the button is held, which are kept the
 * same way; a pen's button, whose keys are not kept here (only a mouse's
 * buttons count).
 */
export function isMenuKeyKeptByRightButton(buttons: number): boolean {
  return (buttons & 2) !== 0;
}

/**
 * Highlights the next entry in the given direction, skipping separators and
 * going on at the other end of the menu.
 */
function highlightNext(
  entries: (MenuEntry | MenuSeparator)[],
  highlighted: number,
  direction: 1 | -1,
): MenuKeyResult {
  const count = entries.length;
  let index = highlighted < 0 && direction < 0 ? count : highlighted;
  for (let step = 0; step < count; step++) {
    index = (index + direction + count) % count;
    if (!('separator' in entries[index])) {
      return { type: 'highlight', index };
    }
  }
  return { type: 'none' };
}

/**
 * Chooses the given entry if it can be chosen, and closes the menu if not.
 */
function choose(
  entry: MenuEntry | MenuSeparator | undefined,
  index: number,
  isEnabled: (entry: MenuEntry) => boolean,
): MenuKeyResult {
  return entry && !('separator' in entry) && isEnabled(entry)
    ? { type: 'choose', index }
    : { type: 'close' };
}
