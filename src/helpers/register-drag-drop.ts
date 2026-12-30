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

// Drag & drop support for File System Access API
export function registerDragDrop(
  element: HTMLElement & { drawingContext: DrawingContext },
): void {
  element.addEventListener('dragover', (event: DragEvent) => {
    // TODO: Determine if Paint accepts the dragged content

    event.preventDefault();
    // Measured in Windows 95 Paint: while a dialog of Paint is open, the
    // drag is refused over the whole window (2 of 2). The cancelled event
    // keeps the browser from opening the file in place of the page.
    if (isDialogOpen(element) && event.dataTransfer) {
      event.dataTransfer.dropEffect = 'none';
    }
  });

  element.addEventListener('drop', async (event: DragEvent) => {
    event.preventDefault();
    // Measured in Windows 95 Paint: a drop does nothing then.
    const { dataTransfer } = event;
    if (!dataTransfer || isDialogOpen(element)) {
      return;
    }

    // The data of the drop is emptied as soon as this listener waits for
    // anything: what it holds is taken before that.
    const files = takeFiles(dataTransfer);
    await openFirstFile(files, element.drawingContext);
  });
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
