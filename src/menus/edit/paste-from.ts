import { fileOpen } from 'browser-fs-access';
import { getImageFromBlob } from '../../helpers/get-image-from-blob';
import { pasteImage } from '../../helpers/paste-image';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Pastes the image of a file that is picked: it becomes a selected box that
 * floats above the picture {@see pasteImage}.
 */
export class PasteFromAction implements MenuAction {
  async execute(context: DrawingContext): Promise<void> {
    const blob = await fileOpen();
    const image = await getImageFromBlob(blob);
    await pasteImage(image, context);
  }
}
