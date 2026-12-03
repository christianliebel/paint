import { fileOpen } from 'browser-fs-access';
import { loadFileAndAdjustCanvas } from '../../helpers/load-file-and-adjust-canvas';
import { updateDocumentContext } from '../../helpers/update-document-context';
import type { MenuAction } from '../../models/menu-action';
import type { DrawingContext } from '../../models/drawing-context';

export class OpenAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    const file = await fileOpen({
      extensions: ['.png', '.jpg', '.jpeg', '.webp'],
      description: 'Image Files',
    });
    const isPng = /\.png$/i.test(file.name);
    const documentName = isPng
      ? file.name
      : file.name.replace(/\.[^.]+$/, '.png');
    updateDocumentContext(
      isPng ? file.handle : undefined,
      documentName,
      drawingContext,
    );

    await loadFileAndAdjustCanvas(file, drawingContext);
  }
}
