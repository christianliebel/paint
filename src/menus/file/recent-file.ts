import { openDocument } from '../../helpers/open-document';
import {
  forgetRecentFile,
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
 * Opens a file of the list of recent files, as File > Open does, see
 * openDocument(): a changed picture brings the question to save first.
 *
 * Measured in Windows 95 Paint: the entry chosen by its digit or by a
 * click opens its file at once on an unchanged picture (4 readings), and
 * the file goes to the top of the list. On a changed picture the question
 * to save comes first (4); No opens the file (1). Windows 95 Paint's own
 * behaviour, copied here: Cancel opens nothing and REMOVES the chosen entry
 * from the list, also when it is the entry of the file that is open (3). A
 * file that cannot be read is removed after its message. Not measured: Yes
 * followed by a save that fails or is cancelled, which removes the entry
 * here as Cancel does.
 *
 * The application's own: the browser may ask whether the application may
 * read the file again. It asks only in answer to the click or the key that
 * chose the entry, and that moment has passed once the question to save is
 * answered: a file that may not be read yet is asked for first, before the
 * question to save; a file that may be read keeps Windows 95 Paint's order.
 */
export class RecentFileAction implements MenuAction {
  constructor(readonly handle: FileSystemFileHandle) {}

  async execute(drawingContext: DrawingContext): Promise<void> {
    const { handle } = this;
    if (!(await mayRead(handle))) {
      return;
    }
    const opened = await openDocument(
      await handle.getFile(),
      handle,
      drawingContext,
    );
    if (!opened) {
      await forgetRecentFile(handle);
    }
  }
}

/**
 * Returns whether the file may be read, after the browser has asked the
 * user where it has to.
 */
async function mayRead(handle: FileSystemFileHandle): Promise<boolean> {
  const descriptor = { mode: 'read' } as const;
  if ((await handle.queryPermission(descriptor)) === 'granted') {
    return true;
  }
  return (await handle.requestPermission(descriptor)) === 'granted';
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
