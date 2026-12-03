import type { DrawingContext } from '../models/drawing-context';
import { loadFileAndAdjustCanvas } from './load-file-and-adjust-canvas';
import { isPngFileName } from './png-file-name';
import { updateDocumentContext } from './update-document-context';

/**
 * Loads the file into the canvas and makes it the current document.
 *
 * The document context is only updated after the image has been loaded, so a
 * file that cannot be loaded never becomes the target of the Save action. The
 * file handle is only kept for PNG files, as this is the only format Paint
 * writes; other files are saved via Save As.
 */
export async function openDocument(
  file: File,
  handle: FileSystemFileHandle | undefined,
  drawingContext: DrawingContext,
): Promise<void> {
  await loadFileAndAdjustCanvas(file, drawingContext);

  // The history of the previous document must not be restored into this one.
  drawingContext.history?.clear();
  drawingContext.history?.commit();
  drawingContext.document.dirty = false;

  updateDocumentContext(
    isPngFileName(file.name) ? handle : undefined,
    file.name,
    drawingContext,
  );
}
