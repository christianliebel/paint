import { fileSave } from 'browser-fs-access';
import { finishDrawing } from '../../helpers/finish-drawing';
import { savePicture } from '../../helpers/save-picture';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { SaveAsAction } from './save-as';

export class SaveAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    // A shape that is still being drawn is saved with the picture.
    finishDrawing(drawingContext);

    const { canvas, document } = drawingContext;
    const { handle } = document;
    if (canvas && handle) {
      await savePicture(drawingContext, canvas, (blob) =>
        fileSave(blob, undefined, handle),
      );
    } else {
      await new SaveAsAction().execute(drawingContext);
    }
  }
}
