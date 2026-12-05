import { fileSave } from 'browser-fs-access';
import { finishDrawing } from '../../helpers/finish-drawing';
import { toBlob } from '../../helpers/to-blob';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { SaveAsAction } from './save-as';

export class SaveAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    // A shape that is still being drawn is saved with the picture.
    finishDrawing(drawingContext);

    if (drawingContext.canvas && drawingContext.document.handle) {
      const blob = await toBlob(drawingContext.canvas);
      await fileSave(blob, undefined, drawingContext.document.handle);
    } else {
      await new SaveAsAction().execute(drawingContext);
    }
  }
}
