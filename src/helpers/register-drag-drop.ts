import type { DrawingContext } from '../models/drawing-context';
import { isDialogOpen } from './dialog';
import { openDocument } from './open-document';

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
    if (isDialogOpen(element)) {
      return;
    }

    const { drawingContext } = element;
    const files = [...(event.dataTransfer?.items ?? [])].filter(
      ({ kind }) => kind === 'file',
    );
    for (const file of files) {
      const handle = await file.getAsFileSystemHandle();
      if (!handle || !isFileHandle(handle)) {
        continue;
      }

      const blob = await handle.getFile();
      await openDocument(blob, handle, drawingContext);

      return;
    }
  });
}

function isFileHandle(
  handle: FileSystemHandle,
): handle is FileSystemFileHandle {
  return handle.kind === 'file';
}
