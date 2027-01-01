import type { DrawingContext } from '../models/drawing-context';
import { getCurrentContext } from './current-context';
import { isDialogOpen } from './dialog';
import { hasUnsavedChanges } from './handle-unsaved-changes';
import { openDocument, refuseDroppedFolder } from './open-document';

/**
 * A file of a drop, taken from the drop's data before it is emptied: the
 * file itself and, where the browser gives one, its handle.
 */
interface DroppedFile {
  file: File | null;
  handle: Promise<FileSystemHandle | null>;
  /**
   * The name of the folder, if the item is one.
   */
  folder?: string;
}

/**
 * What a dropped item gives: a file to open, the name of a folder, or
 * nothing.
 */
type DropEntry =
  | { file: File; handle?: FileSystemFileHandle }
  | { folder: string }
  | undefined;

/**
 * Opens a file dropped on the application, see openDocument().
 *
 * Measured in Windows 95 Paint: a file dragged over any part of the window
 * (the picture, the grey area, the tool box, the colour box, the menu bar,
 * the title bar, the status bar) is accepted, whatever its type, and a drop
 * opens it wherever it lands (2 of 2 per place), as File > Open does: the
 * question to save a changed picture comes after the release, and a file
 * that is no picture gives the message that it cannot be read. On an
 * untouched picture an open polygon asks nothing there, the file opens at
 * once (2 of 2), see PolygonTool.keepsDrawingOnDrop(). While Image >
 * Attributes is open, the drag is
 * refused over the dialog, its title bar and the picture, and a drop on
 * the picture does nothing (2 of 2); here this holds for the whole
 * application. Not measured: the other dialogs and the message boxes,
 * refused here as well, and the help windows, which take the drop here as
 * the application does without a dialog. Of two files
 * dropped together, both are opened one after the other and the one that
 * had the focus in the folder shows at the end (3 of 3); here only the
 * first one is opened, as the browser does not tell which one had the
 * focus. A folder brings a message, see openFirstFile(). Not measured: a
 * drop while a menu of the application is open.
 *
 * Measured in Windows 95 Paint (2 of 2 each): a dropped cursor file (.cur)
 * or icon file (.ico), on an untouched picture, brings the message that the
 * file cannot be read, with its path, as a text file does; here neither
 * is of a format of the application's list, see readImageFile(), although
 * the browser would decode them. Windows 95 Paint's own behaviour, copied here: a
 * cursor file dropped on a changed picture brings the question to save
 * first, and after No the message; the picture then keeps its marks, but
 * counts as unchanged, so that File > New asks nothing, and Undo takes
 * nothing away (2 of 2, Undo 1), as for a text file, while a folder leaves
 * the picture changed, see refuseDroppedFolder(). Not measured: an icon
 * file dropped on a changed picture, which does the same here.
 *
 * The application's own rule, without a reading (Windows 95 Paint was not
 * read with a dragged text): a drag that carries no files, such as a text,
 * a link or a picture of a page, is refused over the whole application, so
 * that nothing gets into its edit controls past their key filters.
 */
export function registerDragDrop(
  element: HTMLElement & { drawingContext: DrawingContext },
): void {
  element.addEventListener('dragover', (event: DragEvent) => {
    // Cancelling the event keeps the browser from opening a file in place of
    // the page or putting a text into a field; a drop effect of none refuses
    // the drag all the same.
    event.preventDefault();
    if (!isTaken(event, element) && event.dataTransfer) {
      event.dataTransfer.dropEffect = 'none';
    }
  });

  element.addEventListener('drop', async (event: DragEvent) => {
    event.preventDefault();
    const { dataTransfer } = event;
    if (!dataTransfer || !isTaken(event, element)) {
      return;
    }

    // The data of the drop is emptied as soon as this listener waits for
    // anything: what it holds is taken before that.
    const files = takeFiles(dataTransfer);
    await openFirstFile(files, element.drawingContext);
  });
}

/**
 * Returns whether the application takes the drag: one of files, while no
 * dialog of it is open.
 */
function isTaken(event: DragEvent, element: HTMLElement): boolean {
  const types = [...(event.dataTransfer?.types ?? [])];
  return types.includes('Files') && !isDialogOpen(element);
}

function takeFiles(dataTransfer: DataTransfer): DroppedFile[] {
  return [...dataTransfer.items]
    .filter(({ kind }) => kind === 'file')
    .map((item) => ({
      // All three browsers tell a folder by its entry, also without handles,
      // where it would come as a file that cannot be read.
      folder: getFolderName(item),
      file: item.getAsFile(),
      // Firefox and Safari have no handles: the file opens without one, as
      // after File > Open in those browsers, and File > Save works as Save As.
      handle:
        'getAsFileSystemHandle' in item
          ? item.getAsFileSystemHandle().catch(() => null)
          : Promise.resolve(null),
    }));
}

/**
 * Opens the first of the dropped files that can be read. A file that cannot
 * be read is passed over without a message.
 *
 * Measured in Windows 95 Paint (2 of 2): a dropped folder, on an untouched
 * picture, brings the message "Unable to read from <folder>, it is opened
 * by someone else." titled "Paint", with the warning icon and OK and the
 * grey close button; the folder is named as the folder window showed it,
 * here the name is the one the browser gives. Afterwards the picture is
 * unchanged; on a changed picture the question to save comes first, see
 * refuseDroppedFolder(). Not measured: the window menu of that message.
 *
 * Measured in Windows 95 Paint (2 of 2): a folder dropped together with a
 * bitmap on an untouched picture, the bitmap opens, and the folder's
 * message comes after it, over the opened picture, which stays. Not
 * measured: such a drop on a changed picture, and with a file that cannot
 * be read, which give no message about the folder here.
 */
async function openFirstFile(
  files: DroppedFile[],
  drawingContext: DrawingContext,
): Promise<void> {
  const entries = await Promise.all(
    files.map((dropped) => readDroppedFile(dropped)),
  );
  const found = entries.find((entry) => entry && 'file' in entry);
  const folder = entries.find((entry) => entry && 'folder' in entry);
  if (found && 'file' in found) {
    const wasChanged = hasUnsavedChanges(drawingContext);
    const opened = await openDocument(
      found.file,
      found.handle,
      drawingContext,
      true,
    );
    if (opened && !wasChanged && folder && 'folder' in folder) {
      await refuseDroppedFolder(
        folder.folder,
        getCurrentContext(drawingContext),
      );
    }
  } else if (folder && 'folder' in folder) {
    await refuseDroppedFolder(folder.folder, drawingContext);
  }
}

/**
 * Returns the file and its handle, the name of a folder, or nothing for a
 * file that cannot be read.
 */
async function readDroppedFile(dropped: DroppedFile): Promise<DropEntry> {
  if (dropped.folder !== undefined) {
    return { folder: dropped.folder };
  }
  try {
    const handle = await dropped.handle;
    if (handle && !isFileHandle(handle)) {
      return { folder: handle.name };
    }
    const file = dropped.file ?? (await handle?.getFile());
    if (!file) {
      return undefined;
    }
    // A file that is gone or not allowed cannot be read.
    await file.slice(0, 1).arrayBuffer();
    return { file, handle: handle ?? undefined };
  } catch {
    return undefined;
  }
}

/**
 * Returns the name of a dropped folder, or undefined for anything else.
 */
function getFolderName(item: DataTransferItem): string | undefined {
  const entry = item.webkitGetAsEntry?.();
  return entry?.isDirectory ? entry.name : undefined;
}

function isFileHandle(
  handle: FileSystemHandle,
): handle is FileSystemFileHandle {
  return handle.kind === 'file';
}
