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
 * the question comes. While a dialog of Paint is open, the drag is refused
 * over the whole window and a drop does nothing (2 of 2). Of two files
 * dropped together, both are opened one after the other and the one that
 * had the focus in the folder shows at the end (3 of 3); here only the
 * first one is opened, as the browser does not tell which one had the
 * focus. Not measured: folders, shortcuts and a drop while a menu of the
 * application is open.
 *
 * The application's own rule, as Windows 95 Paint knows no such case: a
 * drag that carries no files, such as a text or a link, is neither taken
 * nor refused, so the browser does with it what it does elsewhere.
 */
export function registerDragDrop(
  element: HTMLElement & { drawingContext: DrawingContext },
): void {
  element.addEventListener('dragover', (event: DragEvent) => {
    const { dataTransfer } = event;
    if (!dataTransfer || !carriesFiles(dataTransfer)) {
      return;
    }

    // Cancelling the event keeps the browser from opening the file in place
    // of the page; a drop effect of none refuses the drag all the same.
    event.preventDefault();
    if (isDialogOpen(element)) {
      dataTransfer.dropEffect = 'none';
    }
  });

  element.addEventListener('drop', async (event: DragEvent) => {
    const { dataTransfer } = event;
    if (!dataTransfer || !carriesFiles(dataTransfer)) {
      return;
    }

    event.preventDefault();
    if (isDialogOpen(element)) {
      return;
    }

    // The data of the drop is emptied as soon as this listener waits for
    // anything: what it holds is taken before that.
    const files = takeFiles(dataTransfer);
    await openFirstFile(files, element.drawingContext);
  });
}

function carriesFiles(dataTransfer: DataTransfer): boolean {
  return [...dataTransfer.types].includes('Files');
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
 * Opens the first of the dropped files that is not a folder.
 */
async function openFirstFile(
  files: DroppedFile[],
  drawingContext: DrawingContext,
): Promise<void> {
  const handles = await Promise.all(files.map(({ handle }) => handle));
  const index = handles.findIndex((handle) =>
    handle ? isFileHandle(handle) : true,
  );
  const handle = handles[index] as FileSystemFileHandle | null | undefined;
  const file = files[index]?.file ?? (await handle?.getFile());
  if (file) {
    await openDocument(file, handle ?? undefined, drawingContext);
  }
}

function isFileHandle(
  handle: FileSystemHandle,
): handle is FileSystemFileHandle {
  return handle.kind === 'file';
}
