import type { MenuEntry, MenuSeparator } from '../models/menu';
import {
  clearSelectionEntry,
  copyEntry,
  cutEntry,
  pasteEntry,
  selectAllEntry,
  undoEntry,
} from './edit';
import { textToolbarEntry } from './view';

/**
 * Returns the entry without its mnemonic: the box's menu shows none.
 */
function withoutMnemonic(entry: MenuEntry): MenuEntry {
  return { ...entry, mnemonic: undefined };
}

/**
 * The entries of the menu of an open box for a text, with the commands,
 * the help texts and the grey entries of the Edit and the View menu.
 *
 * Measured in Windows 95 Paint: a right
 * click in the box opens a menu at the pointer with Undo; Cut, Copy, Paste,
 * Clear Selection, Select All; Text Toolbar, checked while it is on. It
 * shows no mnemonics: a letter that begins one entry chooses it, one that
 * begins several closes the menu, see getMenuKeyResult(). Cut, Copy and
 * Clear Selection are grey without selected text.
 */
export const TEXT_BOX_MENU_ENTRIES: (MenuEntry | MenuSeparator)[] = [
  withoutMnemonic(undoEntry),
  { separator: true },
  withoutMnemonic(cutEntry),
  withoutMnemonic(copyEntry),
  withoutMnemonic(pasteEntry),
  withoutMnemonic(clearSelectionEntry),
  withoutMnemonic(selectAllEntry),
  { separator: true },
  withoutMnemonic(textToolbarEntry),
];
