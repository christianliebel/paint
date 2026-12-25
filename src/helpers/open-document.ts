import type { DrawingContext } from '../models/drawing-context';
import { enterBlackAndWhite, leaveBlackAndWhite } from './black-and-white-mode';
import { getCurrentContext } from './current-context';
import { cancelDrawing, finishDrawing } from './finish-drawing';
import { handleUnsavedChanges } from './handle-unsaved-changes';
import { loadFileAndAdjustCanvas } from './load-file-and-adjust-canvas';
import { resetView } from './magnifier';
import { isPngFileName } from './png-file-name';
import { UnreadableFileError } from './unreadable-file';
import { updateDocumentContext } from './update-document-context';

/**
 * Loads the file into the canvas and makes it the current document.
 *
 * A shape that is still being drawn, like an open polygon, is finished first:
 * it belongs to the current document. If the current document has unsaved
 * changes, the user is asked whether to save them. The file is not opened if
 * they cancel or saving fails.
 *
 * The document context is only updated after the image has been loaded, so a
 * file that cannot be loaded never becomes the target of the Save action. The
 * file handle is only kept for PNG files, as this is the only format Paint
 * writes; other files are saved via Save As.
 *
 * A file that is not an image is reported to the user, after the question to
 * save, and leaves the picture, its title, its history and whether it has
 * unsaved changes as they were, see readImageFile(). Measured in Windows 95
 * Paint: with unsaved changes the question "Save changes to ...?" comes
 * first, then the message (File > Open of a text file, answered No); after
 * OK the pixels stay. Not measured: the picture after answering Yes or No
 * (the picture of that reading was empty), and a dropped file, a file
 * opened with the application by the system and a shared file, which take
 * this way. Not followed: in that one reading the next File > Open asked no
 * question, as if the answer No had dropped the changes.
 */
export async function openDocument(
  file: File,
  handle: FileSystemFileHandle | undefined,
  drawingContext: DrawingContext,
): Promise<void> {
  finishDrawing(drawingContext);

  try {
    await handleUnsavedChanges(drawingContext);
  } catch {
    // The current document stays as it is.
    return;
  }

  // Saving the previous document may have rewritten this very file. The given
  // file is a snapshot taken before that and can no longer be read then.
  const currentFile = handle ? await handle.getFile() : file;

  // A shape that was started while the file was loading belonged to the
  // previous document and is not drawn into this one. It is discarded before
  // the image takes the place of the picture: discarding a selected box
  // that has been moved puts the picture back to its last step, and that
  // must not happen to the picture of the new document.
  let oneBit: boolean;
  try {
    oneBit = await loadFileAndAdjustCanvas(currentFile, drawingContext, () =>
      cancelDrawing(drawingContext),
    );
  } catch (error) {
    if (error instanceof UnreadableFileError) {
      // The user has been told; the current document stays as it is.
      return;
    }
    throw error;
  }

  // The history of the previous document must not be restored into this one.
  drawingContext.history?.clear();
  drawingContext.history?.commit();
  drawingContext.document.dirty = false;

  // Measured in Windows 95 Paint: a picture that was opened shows at its
  // normal size and is not scrolled, like a new one. The file took a while
  // to load, so this goes to the drawing context of now.
  const current = getCurrentContext(drawingContext);
  resetView(current);
  // A bitmap of one bit opens in black and white, others in colors.
  if (oneBit) {
    enterBlackAndWhite(current);
  } else if (current.blackAndWhite) {
    leaveBlackAndWhite(current);
  }

  updateDocumentContext(
    isPngFileName(currentFile.name) ? handle : undefined,
    currentFile.name,
    drawingContext,
  );
}
