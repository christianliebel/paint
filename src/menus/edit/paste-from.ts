import { fileOpen } from 'browser-fs-access';
import { getOpenFileTypes } from '../../helpers/image-formats';
import { pasteImage } from '../../helpers/paste-image';
import { getTextEditing } from '../../helpers/text-editing';
import { readImageFile } from '../../helpers/unreadable-file';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Pastes the image of a file that is picked: it becomes a selected box that
 * floats above the picture {@see pasteImage}. A file that is not an image is
 * reported to the user and pastes nothing, see readImageFile(). Measured in
 * Windows 95 Paint: the same message as File > Open, at the same place
 * (4 readings). Measured as well: Paste From while a box for a text is
 * open puts the text into the picture first, see pasteImage() (one
 * reading).
 */
export class PasteFromAction implements MenuAction {
  async execute(context: DrawingContext): Promise<void> {
    let file: File;
    try {
      // The formats of the application's list, see IMAGE_FORMATS.
      file = await fileOpen(getOpenFileTypes());
    } catch (error) {
      // Measured in Windows 95 Paint: a box for a text that is open when
      // the dialog is cancelled loses the keys until it is clicked.
      getTextEditing(context)?.releaseKeys();
      throw error;
    }
    // Measured in Windows 95 Paint: a file of 0 bytes gives no message and
    // pastes nothing (2 readings).
    if (file.size === 0) {
      return;
    }
    // A file that is not an image has been reported: nothing is pasted.
    const image = await readImageFile(file, context.element).catch(
      () => undefined,
    );
    if (image) {
      await pasteImage(image, context);
    }
  }
}
