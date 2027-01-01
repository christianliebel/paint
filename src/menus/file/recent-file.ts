import { openDocument } from '../../helpers/open-document';
import {
  getRecentFileCaption,
  getRecentFiles,
} from '../../helpers/recent-files';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuEntry } from '../../models/menu';
import type { MenuAction } from '../../models/menu-action';

/**
 * Measured in Windows 95 Paint: the status bar shows this text for each
 * entry of the list of recent files.
 */
const HELP_TEXT = 'Opens this document.';

/**
 * The entry that shows while the list is empty, grey. Windows 95 Paint's
 * menu holds it; with no recent file its File menu is three entries shorter
 * than with four (255 rows high instead of 306), so one entry stays. Not
 * measured: its look, as the list could not be emptied.
 */
const PLACEHOLDER: MenuEntry = {
  caption: 'Recent File',
  instance: null,
  helpText: HELP_TEXT,
};

/**
 * Opens a file of the list of recent files.
 */
export class RecentFileAction implements MenuAction {
  constructor(readonly handle: FileSystemFileHandle) {}

  async execute(drawingContext: DrawingContext): Promise<void> {
    const { handle } = this;
    await openDocument(await handle.getFile(), handle, drawingContext);
  }
}

let cache:
  { files: readonly FileSystemFileHandle[]; entries: MenuEntry[] } | undefined;

/**
 * Returns the entries of the File menu for the list of recent files as it
 * is now, or the grey placeholder while it is empty. The entries stay the
 * same objects until the list changes.
 *
 * Measured in Windows 95 Paint: up to four entries between "Set As
 * Wallpaper (Centered)" and "Exit", each "<digit> <name>" with the digit
 * underlined as its access key, see getRecentFileCaption(); the menu is as
 * wide as its longest entry.
 */
export function getRecentFileEntries(): MenuEntry[] {
  const files = getRecentFiles();
  if (cache?.files !== files) {
    cache = {
      files,
      entries: files.length
        ? files.map((handle, index) => ({
            caption: getRecentFileCaption(index, handle.name),
            mnemonic: String(index + 1),
            helpText: HELP_TEXT,
            instance: new RecentFileAction(handle),
          }))
        : [PLACEHOLDER],
    };
  }
  return cache.entries;
}
