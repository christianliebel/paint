import { fileOpen } from 'browser-fs-access';
import { getImageFromBlob } from '../../helpers/get-image-from-blob';
import { initializeColoringLayers } from '../../helpers/initialize-coloring-layers';
import { updateDocumentContext } from '../../helpers/update-document-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class ImportColoringPageAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    const file = await fileOpen({
      extensions: ['.png', '.jpg', '.jpeg', '.webp'],
      description: 'Coloring Page Images',
    });
    const image = await getImageFromBlob(file);
    const documentName = file.name.replace(/\.[^.]+$/, '.png');

    updateDocumentContext(undefined, documentName, drawingContext);
    initializeColoringLayers(image, drawingContext);
  }
}
