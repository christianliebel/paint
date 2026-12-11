import { fileOpen } from 'browser-fs-access';
import { getImageFromBlob } from '../../helpers/get-image-from-blob';
import { pasteImage } from '../../helpers/paste-image';
import { getTextEditing } from '../../helpers/text-editing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Pastes the image of a file that is picked: it becomes a selected box that
 * floats above the picture {@see pasteImage}.
 */
export class PasteFromAction implements MenuAction {
  async execute(context: DrawingContext): Promise<void> {
    let blob: Blob;
    try {
      blob = await fileOpen();
    } catch (error) {
      // Measured in Windows 95 Paint: a box for a text that is open when
      // the dialog is cancelled loses the keys until it is clicked.
      getTextEditing(context)?.releaseKeys();
      throw error;
    }
    const image = await getImageFromBlob(blob);
    await pasteImage(image, context);
  }
}
