import { createSaves } from '../data/document';
import type { DrawingContext } from '../models/drawing-context';
import { updateContext } from './update-context';

export function updateDocumentContext(
  handle: FileSystemFileHandle | undefined,
  filename: string,
  { document, element }: DrawingContext,
): void {
  document.handle = handle;
  document.title = filename;

  updateContext(element);
}

/**
 * Makes another picture the document: untitled or named after the given
 * file, and unchanged, with no saves of its own yet. A Save As of the
 * picture before that ends afterwards does not name this picture after its
 * file, see SaveAsAction.
 */
export function replaceDocument(
  handle: FileSystemFileHandle | undefined,
  filename: string,
  drawingContext: DrawingContext,
): void {
  const { document } = drawingContext;
  document.generation = (document.generation ?? 0) + 1;
  // Saves of the picture before do not count for this one.
  document.saves = createSaves();
  document.dirty = false;
  updateDocumentContext(handle, filename, drawingContext);
}
