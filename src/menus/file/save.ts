import { fileSave } from 'browser-fs-access';
import { finishDrawing } from '../../helpers/finish-drawing';
import { getPngFileName } from '../../helpers/png-file-name';
import { savePicture } from '../../helpers/save-picture';
import { updateDocumentContext } from '../../helpers/update-document-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { SaveAsAction, writePicture } from './save-as';

export class SaveAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    // A shape that is still being drawn is saved with the picture.
    finishDrawing(drawingContext);

    const { canvas, document } = drawingContext;
    const { generation, handle, title } = document;
    if (!canvas || !handle) {
      await new SaveAsAction().execute(drawingContext);
      return;
    }

    // The file gets the type of its name: a bitmap for .bmp and .dib, else
    // a PNG, see readPicture(). The application's own rule: a file that can
    // no longer be read (deleted, moved) is asked for as by Save As, its
    // type follows the name picked then, and it becomes the document's file.
    let asked = false;
    const file = await savePicture(drawingContext, canvas, async (picture) => {
      if (await isReadable(handle)) {
        return fileSave(await picture(handle.name), undefined, handle, true);
      }
      asked = true;
      return writePicture(picture, getPngFileName(title));
    });

    if (asked && file && document.generation === generation) {
      updateDocumentContext(file, file.name, drawingContext);
    }
  }
}

/**
 * Whether the file can still be read, as the library checks before it
 * writes into a file it was given.
 */
function isReadable(handle: FileSystemFileHandle): Promise<boolean> {
  return handle.getFile().then(
    () => true,
    () => false,
  );
}
