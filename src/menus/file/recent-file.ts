import { showWarning } from '../../helpers/message-box';
import { openDocument, warnAfterQuestion } from '../../helpers/open-document';
import {
  forgetRecentFile,
  getNameWithoutExtension,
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
 * measured: its look, as the list could not be emptied. Seen once, not
 * built: when Cancel at the question removed the last entry, the menu kept
 * that entry's text as a grey line in its place; here the placeholder
 * shows.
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
 * file that cannot be read is removed after its message. Yes on an
 * untitled picture followed by a Save As that is cancelled opens nothing
 * either and removes the chosen entry as well; the picture and its title
 * stay (2 of 2). Yes on an opened file saves it without a dialog, then the
 * chosen entry opens: it is first on the list and the saved file second
 * (2 of 2). Not measured: a save that fails, which removes the entry here as
 * a cancelled one does.
 *
 * Measured as well (2 of 2 each): an open box for a text is put into the
 * picture before the question, as File > Open does; an open polygon on an
 * otherwise unchanged picture is closed, which is a change, so the
 * question comes, although File > Open itself closes the polygon and asks
 * nothing before its dialog; after Cancel the polygon stays closed (1), No
 * opens the file (1). Both take the way of openDocument(), which finishes
 * the shape before the question. Not measured: other shapes still being
 * drawn, such as a curve, which take the same way here.
 *
 * The application's own: the browser may ask whether the application may
 * read the file again. It asks only in answer to the click or the key that
 * chose the entry, and that moment has passed once the question to save is
 * answered: a file that may not be read yet is asked for first, before the
 * question to save; a file that may be read keeps Windows 95 Paint's order.
 * Where the user does not allow it, or closes the browser's prompt, or
 * asking or reading fails for another reason than a file that is gone,
 * nothing shows: the entry stays on the list and the picture as it is.
 * Windows 95 has no such prompt.
 */
export class RecentFileAction implements MenuAction {
  constructor(readonly handle: FileSystemFileHandle) {}

  async execute(drawingContext: DrawingContext): Promise<void> {
    const { handle } = this;
    let file: File;
    try {
      if (!(await mayRead(handle))) {
        return;
      }
      file = await handle.getFile();
    } catch (error) {
      // The application's own: any other failure of asking the browser or of
      // reading the file shows nothing, as a refused permission does.
      if (isGone(error)) {
        await this.refuseVanishedFile(drawingContext, true);
      }
      return;
    }
    let opened: boolean;
    try {
      opened = await openDocument(file, handle, drawingContext);
    } catch (error) {
      // The file was there before the question to save, and is gone now.
      // Other failures are passed on, as for File > Open.
      if (!isGone(error)) {
        throw error;
      }
      await this.refuseVanishedFile(drawingContext, false);
      return;
    }
    if (!opened) {
      await forgetRecentFile(handle);
    }
  }

  /**
   * Tells that the file is gone, after the question to save a changed
   * picture unless that has been asked, and takes it off the list.
   *
   * Measured in Windows 95 Paint, with a file renamed after it entered the
   * list: a message box titled "Paint" with the warning icon, one OK button
   * and three lines: the entry's text, "Cannot find this file." and "Please
   * verify that the correct path and file name are given." (2 readings).
   * After OK the entry is removed and the others move up (2); the picture,
   * its title and its unsaved changes stay (2). On a changed picture the
   * question to save comes first, then after No the message (1); after Yes
   * the picture is saved, then the message comes and the entry is removed
   * (2 of 2); after Cancel no message comes and the entry is removed (1,
   * a second reading ended the same). Not measured: a shape still being
   * drawn on an unchanged picture, which is left as it is here.
   */
  private async refuseVanishedFile(
    drawingContext: DrawingContext,
    ask: boolean,
  ): Promise<void> {
    const message = getVanishedFileMessage(this.handle.name);
    if (ask) {
      await warnAfterQuestion(message, drawingContext);
    } else {
      await showWarning(drawingContext.element, message);
    }
    await forgetRecentFile(this.handle);
  }
}

/**
 * Returns the message about a file of the list that is gone, by its lines,
 * see RecentFileAction.refuseVanishedFile(). Its first line is the entry's
 * text without its number: the name without its extension.
 */
export function getVanishedFileMessage(name: string): string {
  return `${getNameWithoutExtension(name)}\nCannot find this file.\nPlease verify that the correct path and file name are given.`;
}

/**
 * Whether a failure tells that the file is gone.
 */
function isGone(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'NotFoundError';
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
