import type { MenuEntry, MenuSeparator } from '../models/menu';
import {
  clearSelectionEntry,
  copyEntry,
  copyToEntry,
  cutEntry,
  pasteEntry,
  pasteFromEntry,
  selectAllEntry,
} from './edit';
import { flipRotateEntry, invertColorsEntry, stretchSkewEntry } from './image';

/**
 * The entries of the menu of a selection. They are those of the Edit and the
 * Image menu, with their captions, help texts and commands, and they are grey
 * where those are.
 *
 * Measured in Windows 95 Paint: Cut, Copy, Paste, Clear Selection, Select
 * All; Copy To, Paste From; Flip/Rotate, Stretch/Skew, Invert Colors. The
 * menu shows no shortcuts. Its mnemonics are those of the menu bar, but for
 * Flip/Rotate, which has R here.
 */
export const SELECTION_MENU_ENTRIES: (MenuEntry | MenuSeparator)[] = [
  cutEntry,
  copyEntry,
  pasteEntry,
  clearSelectionEntry,
  selectAllEntry,
  { separator: true },
  copyToEntry,
  pasteFromEntry,
  { separator: true },
  { ...flipRotateEntry, mnemonic: 'R' },
  stretchSkewEntry,
  invertColorsEntry,
];
