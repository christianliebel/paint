import { fileSave, supported } from 'browser-fs-access';
import { finishDrawing } from '../../helpers/finish-drawing';
import {
  BITMAP_FORMAT,
  getFileType,
  PNG_FORMAT,
} from '../../helpers/image-formats';
import { getPngFileName } from '../../helpers/png-file-name';
import type { PictureFile } from '../../helpers/read-picture';
import { savePicture } from '../../helpers/save-picture';
import { updateDocumentContext } from '../../helpers/update-document-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class SaveAsAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    if (!drawingContext.canvas) {
      return;
    }

    // A shape that is still being drawn is saved with the picture.
    finishDrawing(drawingContext);

    // File > New or File > Open may put another picture in the document's
    // place while the file is being written: that picture is not the file.
    const { document } = drawingContext;
    const generation = document.generation;
    const fileName = getPngFileName(drawingContext.document.title);
    const file = await savePicture(
      drawingContext,
      drawingContext.canvas,
      (picture) => writePicture(picture, fileName),
    );

    if (file && document.generation === generation) {
      updateDocumentContext(file, file.name, drawingContext);
    }
  }
}

/**
 * The two types of the file dialog, named as the file dialogs that open a
 * picture name them, see IMAGE_FORMATS. No other format is written.
 */
const PNG_FILES = getFileType(PNG_FORMAT);
const BITMAP_FILES = getFileType(BITMAP_FORMAT);

/**
 * Asks for the file and writes the picture into it, of the type of the name
 * that was picked or typed, see readPicture(): the file dialog offers PNG,
 * the application's own type and the first, and the 24-bit bitmap. The
 * dialog does not tell which type was chosen, only the name.
 *
 * The application's own rule: without the File System Access API (or in a
 * frame of another origin, where the library does not use it) the file is
 * a download that the browser names, and it is always a PNG.
 */
export async function writePicture(
  picture: PictureFile,
  fileName: string,
): Promise<FileSystemFileHandle | null> {
  if (!supported) {
    return fileSave(await picture(fileName), { fileName, ...PNG_FILES });
  }

  // The library writes what this promise gives once the file is picked.
  // Its types allow no file here, which it never passes after a picker.
  let pick: ((file: Promise<Blob>) => void) | undefined;
  const file = new Promise<Blob>((resolve) => {
    pick = resolve;
  });
  return fileSave(
    file,
    [{ fileName, ...PNG_FILES }, BITMAP_FILES],
    null,
    false,
    (handle) => pick?.(picture(handle?.name ?? fileName)),
  );
}
