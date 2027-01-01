import type { DrawingContext } from '../models/drawing-context';
import { createSaves } from '../data/document';
import { getCurrentContext } from './current-context';
import { type PictureFile, readPicture } from './read-picture';
import { rememberRecentFile } from './recent-files';

type Document = DrawingContext['document'];

/**
 * Writes the picture of the canvas with the given function and lets it count
 * as unchanged once that has succeeded. The function gets the picture as a
 * function that makes its file for a file name, see readPicture(): the type
 * of the file may be known only once the file dialog has closed. File > New
 * then asks nothing, as in Windows 95 Paint after Save and Save As; File >
 * Open follows the same flag.
 *
 * If the user cancels the file dialog or the file cannot be written, the
 * function rejects, and this save leaves the flag alone: the picture counts
 * as changed or unchanged as the other saves leave it.
 *
 * The rest are rules of this application, as the save of Windows 95 Paint is
 * modal:
 * - The picture is read at once, when the save is chosen, and so is what
 *   the save compares afterwards. The file gets that picture, whatever
 *   happens while the file dialog is open or the file is being written.
 * - A save lets the picture count as unchanged only if it ran alone: no
 *   other save of the picture was under way when it began, and none began
 *   before it ended. A save begun while another save of the picture is
 *   under way never marks the picture unchanged; saves of a picture that
 *   File > New or File > Open has replaced do not count. Besides, the picture must not have changed
 *   since it was read. Undo and Repeat do not count: they never touch the
 *   flag, as in Windows 95 Paint after a save.
 * - Saves do not wait for each other. A save that ends after a later save
 *   of the same picture has ended may have put the older picture into the
 *   file, so the picture counts as changed again.
 * - When File > New or File > Open has put another picture in the
 *   document's place, a save of the picture before leaves the flag alone,
 *   unless it has written the file that the document now has: that file no
 *   longer holds the picture, so the picture counts as changed. When the
 *   two files cannot be compared, it leaves the flag alone.
 * - Without the File System Access API, the file is offered as a download,
 *   and there is no way to know whether the user kept it: a download counts
 *   as saved.
 * - A box whose move is still held while the picture is saved, and that is
 *   cancelled afterwards, puts back the flag of before the move: when that
 *   was set, it is set again, and the application asks.
 */
export async function savePicture(
  drawingContext: DrawingContext,
  canvas: HTMLCanvasElement,
  write: (picture: PictureFile) => Promise<FileSystemFileHandle | null>,
): Promise<FileSystemFileHandle | null> {
  const { document } = getCurrentContext(drawingContext);
  const { changes, generation } = document;
  // The saves of this picture: File > New and File > Open give the next
  // picture counts of its own.
  document.saves ??= createSaves();
  const { saves } = document;
  saves.started++;
  const mine = saves.started;
  const othersUnderWay = saves.inFlight > 0;
  saves.inFlight++;
  let file: FileSystemFileHandle | null;
  try {
    // The canvas is read now; its file is made when its name is known.
    file = await write(readPicture(canvas));
  } finally {
    saves.inFlight--;
  }
  // Measured in Windows 95 Paint: Save As and Save put the file at the top
  // of the File menu's list of recent files, see rememberRecentFile().
  void rememberRecentFile(file);

  if (document.generation !== generation) {
    await markIfDocumentFile(document, file);
  } else if (mine < saves.finished) {
    document.dirty = true;
  } else {
    saves.finished = mine;
    const alone = !othersUnderWay && mine === saves.started;
    if (alone && document.changes === changes) {
      document.dirty = false;
    }
  }
  return file;
}

/**
 * Marks the picture changed if the given file, written for a picture that
 * has since been replaced, is the file of the document now.
 */
async function markIfDocumentFile(
  document: Document,
  file: FileSystemFileHandle | null,
): Promise<void> {
  const { generation, handle } = document;
  if (!file?.isSameEntry || !handle) {
    return;
  }
  let isDocumentFile: boolean;
  try {
    isDocumentFile = await file.isSameEntry(handle);
  } catch {
    return;
  }
  if (isDocumentFile && document.generation === generation) {
    document.dirty = true;
  }
}
