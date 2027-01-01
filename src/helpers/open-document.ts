import { UNTITLED } from '../data/untitled';
import type { DrawingContext } from '../models/drawing-context';
import { enterBlackAndWhite, leaveBlackAndWhite } from './black-and-white-mode';
import { getCurrentContext } from './current-context';
import {
  cancelDrawing,
  endDrawingOnDropAnswer,
  endDrawingOnUnreadableDrop,
  finishDrawing,
  keepsDrawingOnDrop,
} from './finish-drawing';
import {
  handleUnsavedChanges,
  hasUnsavedChanges,
} from './handle-unsaved-changes';
import { loadFileAndAdjustCanvas } from './load-file-and-adjust-canvas';
import { resetView } from './magnifier';
import { showWarning } from './message-box';
import { isBitmapFileName } from './bitmap-file';
import { isPngFileName } from './png-file-name';
import { rememberRecentFile } from './recent-files';
import { UnreadableFileError } from './unreadable-file';
import { replaceDocument } from './update-document-context';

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
 * file handle is only kept for the types that Paint writes, PNG and the
 * bitmap (.bmp, .dib), which File > Save writes as a 24-bit bitmap whatever
 * the number of bits of the file was; files of other types are saved via
 * Save As. Measured in Windows 95 Paint: Save As of an opened file
 * preselects the type of the file's depth ("16 Color Bitmap" for a 4-bit
 * file, "256 Color Bitmap" for an 8-bit one, "24-bit Bitmap" for a 24-bit
 * one), and File > Save of an opened bitmap of 8, 4 or 1 bit keeps the
 * file's depth and its color table, with only the changed pixels changed
 * (2 of 2 each, for files Paint had written itself). Not built: here 24
 * bits are written, with the same pixels.
 *
 * A file that is not an image is reported to the user, after the question to
 * save, see readImageFile(). The picture keeps its pixels and its size, but
 * the document is given up before the message shows: the picture is
 * untitled, without a file to save to, Undo and Repeat have nothing to do,
 * and it counts as unchanged. Measured in Windows 95 Paint (File > Open of a
 * text file, every case twice): with unsaved changes the question "Save
 * changes to ...?" comes first; after No the message, then the marks are
 * kept, the title is "untitled" (also for a picture opened from a file,
 * already while the message shows), Undo and Repeat are grey and File > New
 * asks nothing. Without unsaved changes a named picture is "untitled" as
 * well, and Save As proposes "untitled". Cancel, and Yes followed by a
 * Save As that is cancelled, give no message and change nothing.
 *
 * Measured in Windows 95 Paint as well (2 of 2 each): a box that was moved
 * and still floats is put down before the question, its pixels kept; the
 * picture shown at 400 % keeps its zoom and its scroll position, and after
 * No its marks, with Undo cleared and the picture counted unchanged.
 *
 * Not measured: Yes on a named picture, which would save (here the picture
 * is saved, then the message shows and the picture is untitled without a
 * file to save to); a file opened with the application by the system and a
 * shared file, which take this way. A dropped file takes this way too, see
 * registerDragDrop(); measured in Windows 95 Paint for a drop as well: the
 * question and the message as for File > Open, a text box with text or a
 * floating box is put into the picture before the question and stays there
 * after Cancel. The fourth argument tells whether the file was dropped: an
 * open polygon is then left open over the question, see registerDragDrop() and
 * Tool.keepsDrawingOnDrop(); if the file cannot be read, the polygon is
 * ended into the given up picture, see giveUpDocument(), and if the
 * question is cancelled or answered Yes, it ends as well, before the
 * picture is saved, see Tool.onDropAnswer(). Returns whether the file was
 * opened.
 *
 * Measured in Windows 95 Paint (2 of 2 each): File > Open of a cursor file
 * or an icon file, and a dropped cursor file or icon file, on an untouched
 * picture, bring the message that the file cannot be read, as a text file
 * does; afterwards the picture is untitled and unchanged. Here they are not
 * of a format of the application's list, see readImageFile(), and take the
 * way of a text file on every path. Not measured: File > Open of such a
 * file on a changed picture, which asks first here as for a text file.
 */
export async function openDocument(
  file: File,
  handle: FileSystemFileHandle | undefined,
  drawingContext: DrawingContext,
  isDrop = false,
): Promise<boolean> {
  const asked = await askToSave(drawingContext, isDrop);
  if (!asked) {
    return false;
  }
  const { keepsDrawing } = asked;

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
    oneBit = await loadFileAndAdjustCanvas(
      currentFile,
      drawingContext,
      () => cancelDrawing(drawingContext),
      () => giveUpDocument(drawingContext, keepsDrawing),
    );
  } catch (error) {
    if (error instanceof UnreadableFileError) {
      // The user has been told, and the picture is an untitled one.
      return false;
    }
    throw error;
  }

  // The history of the previous document must not be restored into this one.
  drawingContext.history?.clear();
  drawingContext.history?.commit();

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

  replaceDocument(
    isPngFileName(currentFile.name) || isBitmapFileName(currentFile.name)
      ? handle
      : undefined,
    currentFile.name,
    drawingContext,
  );
  // Measured in Windows 95 Paint: a file that was opened, also a dropped one,
  // goes to the top of the File menu's list of recent files; one that cannot
  // be read does not enter it, see rememberRecentFile().
  void rememberRecentFile(handle);
  return true;
}

/**
 * Tells that a dropped folder cannot be read, with its name, after the
 * question to save a changed picture, see registerDragDrop().
 *
 * Measured in Windows 95 Paint: a folder dropped on a changed picture
 * brings the question to save first (4 of 4); after No the message, and
 * afterwards the picture keeps its marks and still counts as changed, so
 * that File > New asks (2 of 2); after Cancel no message, and the picture
 * stays changed (2 of 2). The picture keeps its name and its steps here.
 * Not measured: Yes, which saves the picture here, then shows the message;
 * a shape still being drawn, which is finished before the question here as
 * for a dropped file, and an open polygon, which is left open over the
 * question as for a dropped file: after No it is still open, after Cancel
 * it is ended with its sides kept in the picture, unclosed, and after Yes
 * it is ended so before the picture is saved, see Tool.onDropAnswer().
 * On a picture without unsaved changes the message comes at once, and a
 * shape still being drawn is left as it is.
 */
export async function refuseDroppedFolder(
  name: string,
  drawingContext: DrawingContext,
): Promise<void> {
  await warnAfterQuestion(
    `Unable to read from ${name}, it is opened by someone else.`,
    drawingContext,
    true,
  );
}

/**
 * Shows a message about a file that cannot be opened, after the question to
 * save a changed picture, whose unsaved changes it keeps after No, see
 * refuseDroppedFolder(). The third argument tells whether the file was
 * dropped, see askToSave(). Returns whether the message was shown: it is
 * not after Cancel, or a save that fails.
 */
export async function warnAfterQuestion(
  message: string,
  drawingContext: DrawingContext,
  isDrop = false,
): Promise<boolean> {
  if (
    hasUnsavedChanges(drawingContext) &&
    !(await askToSave(drawingContext, isDrop))
  ) {
    return false;
  }
  await showWarning(drawingContext.element, message);
  return true;
}

/**
 * Asks whether to save the unsaved changes before a file replaces the
 * picture, see openDocument(). A shape that is still being drawn is finished
 * first, unless the tool keeps drawing over the question of a drop. Returns
 * whether it does, or nothing if the question was cancelled or the save
 * failed: the current document then stays as it is.
 */
async function askToSave(
  drawingContext: DrawingContext,
  isDrop: boolean,
): Promise<{ keepsDrawing: boolean } | undefined> {
  const keepsDrawing = isDrop && keepsDrawingOnDrop(drawingContext);
  if (!keepsDrawing) {
    finishDrawing(drawingContext);
  }

  try {
    await handleUnsavedChanges(
      drawingContext,
      keepsDrawing ? () => endDrawingOnDropAnswer(drawingContext) : undefined,
    );
  } catch {
    if (keepsDrawing) {
      endDrawingOnDropAnswer(drawingContext);
    }
    return undefined;
  }
  return { keepsDrawing };
}

/**
 * Makes the picture an untitled one without steps to undo or repeat, that
 * counts as unchanged, keeping its pixels: what is left of the document when
 * the file that was to replace it cannot be read, see openDocument().
 *
 * The last argument tells whether the tool has kept what it draws over a
 * dropped file: that goes into the picture first, see
 * Tool.onDropUnreadable(). Measured in Windows 95 Paint (2 of 2 each): the
 * sides of an open polygon then count as a change if the question to save
 * did not come, so that File > New asks afterwards, but not after No to
 * the question, when File > New asks nothing.
 */
function giveUpDocument(
  drawingContext: DrawingContext,
  keepsDrawing: boolean,
): void {
  const hasAsked = hasUnsavedChanges(drawingContext);
  const hasDrawn = keepsDrawing && endDrawingOnUnreadableDrop(drawingContext);
  const current = getCurrentContext(drawingContext);
  current.history?.clear();
  current.history?.commit();
  replaceDocument(undefined, UNTITLED, current);
  if (hasDrawn && !hasAsked) {
    current.history?.markChanged();
  }
}
