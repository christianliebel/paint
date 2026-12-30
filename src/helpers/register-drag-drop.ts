import type { DrawingContext } from '../models/drawing-context';
import { isDialogOpen } from './dialog';
import { openDocument } from './open-document';

/**
 * A file of a drop, taken from the drop's data before it is emptied: the
 * file itself and, where the browser gives one, its handle.
 */
interface DroppedFile {
  file: File | null;
  handle: Promise<FileSystemHandle | null>;
}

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
 * once (1 of 1); here the polygon is closed first, as for File > Open, and
 * the question comes. While Image > Attributes is open, the drag is
 * refused over the dialog, its title bar and the picture, and a drop on
 * the picture does nothing (2 of 2); here this holds for the whole
 * application. Not measured: the other dialogs and the message boxes,
 * refused here as well, and the help windows, which take the drop here as
 * the application does without a dialog. Of two files
 * dropped together, both are opened one after the other and the one that
 * had the focus in the folder shows at the end (3 of 3); here only the
 * first one is opened, as the browser does not tell which one had the
 * focus. Not measured: folders, shortcuts and a drop while a menu of the
 * application is open.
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
 * Opens the first of the dropped files that can be read. A folder, or a
 * file that cannot be read, is passed over without a message. Not
 * measured: a folder and a file that cannot be read dropped on Paint.
 */
async function openFirstFile(
  files: DroppedFile[],
  drawingContext: DrawingContext,
): Promise<void> {
  const readable = await Promise.all(
    files.map((dropped) => readDroppedFile(dropped)),
  );
  const found = readable.find((entry) => entry !== undefined);
  if (found) {
    await openDocument(found.file, found.handle, drawingContext);
  }
}

/**
 * Returns the file and its handle, or nothing for a folder and for a file
 * that cannot be read.
 */
async function readDroppedFile(
  dropped: DroppedFile,
): Promise<{ file: File; handle?: FileSystemFileHandle } | undefined> {
  try {
    const handle = await dropped.handle;
    if (handle && !isFileHandle(handle)) {
      return undefined;
    }
    const file = dropped.file ?? (await handle?.getFile());
    if (!file) {
      return undefined;
    }
    // Without handles, a folder comes as a file that cannot be read.
    await file.slice(0, 1).arrayBuffer();
    return { file, handle: handle ?? undefined };
  } catch {
    return undefined;
  }
}

function isFileHandle(
  handle: FileSystemHandle,
): handle is FileSystemFileHandle {
  return handle.kind === 'file';
}
