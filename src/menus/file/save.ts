import { fileSave } from 'browser-fs-access';
import { toBlob } from '../../helpers/to-blob';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { SaveAsAction } from './save-as';

export class SaveAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    if (drawingContext.canvas && drawingContext.document.handle) {
      const blob = await toBlob(drawingContext.canvas);
      const file = await fileSave(blob, undefined, drawingContext.document.handle);
      if (file) {
        drawingContext.document.dirty = false;
        updateContext(drawingContext.element, drawingContext);
      }
    } else {
      await new SaveAsAction().execute(drawingContext);
    }
  }
}
