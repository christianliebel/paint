import type { MenuEntry } from '../../models/menu';
import { ClearSelectionAction } from './clear-selection';
import { CopyAction } from './copy';
import { CopyToAction } from './copy-to';
import { CutAction } from './cut';
import { PasteAction } from './paste';
import { PasteFromAction } from './paste-from';
import { RedoAction } from './redo';
import { SelectAllAction } from './select-all';
import { UndoAction } from './undo';

// The entries that the menu of a selection or of a box for a text shows as
// well.
export const undoEntry: MenuEntry = {
  caption: 'Undo',
  mnemonic: 'U',
  shortcut: 'Ctrl+Z',
  helpText: 'Undoes the last action.',
  instance: new UndoAction(),
};

export const cutEntry: MenuEntry = {
  caption: 'Cut',
  mnemonic: 't',
  shortcut: 'Ctrl+X',
  helpText: 'Cuts the selection and puts it on the Clipboard.',
  instance: new CutAction(),
};

export const copyEntry: MenuEntry = {
  caption: 'Copy',
  mnemonic: 'C',
  shortcut: 'Ctrl+C',
  helpText: 'Copies the selection and puts it on the Clipboard.',
  instance: new CopyAction(),
};

export const pasteEntry: MenuEntry = {
  caption: 'Paste',
  mnemonic: 'P',
  shortcut: 'Ctrl+V',
  helpText: 'Inserts the contents of the Clipboard.',
  instance: new PasteAction(),
};

export const clearSelectionEntry: MenuEntry = {
  caption: 'Clear Selection',
  mnemonic: 'l',
  shortcut: 'Del',
  helpText: 'Deletes the selection.',
  instance: new ClearSelectionAction(),
};

export const selectAllEntry: MenuEntry = {
  caption: 'Select All',
  mnemonic: 'A',
  shortcut: 'Ctrl+L',
  helpText: 'Selects everything.',
  instance: new SelectAllAction(),
};

export const copyToEntry: MenuEntry = {
  caption: 'Copy To...',
  mnemonic: 'o',
  helpText: 'Copies the selection to a file.',
  instance: new CopyToAction(),
};

export const pasteFromEntry: MenuEntry = {
  caption: 'Paste From...',
  mnemonic: 'F',
  helpText: 'Pastes a file into the selection.',
  instance: new PasteFromAction(),
};

export const editMenu: MenuEntry = {
  caption: 'Edit',
  mnemonic: 'E',
  helpText: '',
  entries: [
    undoEntry,
    {
      caption: 'Repeat',
      mnemonic: 'R',
      shortcut: 'F4',
      helpText: 'Redoes the previously undone action.',
      instance: new RedoAction(),
    },
    {
      separator: true,
    },
    cutEntry,
    copyEntry,
    pasteEntry,
    clearSelectionEntry,
    selectAllEntry,
    {
      separator: true,
    },
    copyToEntry,
    pasteFromEntry,
  ],
};
