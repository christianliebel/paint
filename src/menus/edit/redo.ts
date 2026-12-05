import { finishDrawing, isDrawing } from '../../helpers/finish-drawing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class RedoAction implements MenuAction {
  canExecute(drawingContext?: DrawingContext): boolean {
    return drawingContext?.history?.canRedo() ?? false;
  }

  execute(drawingContext?: DrawingContext): void {
    // As in Windows 95 Paint, a shape that is still being drawn, like an open
    // polygon, is finished instead. Finishing it is a new step, so the step
    // that was undone cannot be repeated any more.
    if (drawingContext && isDrawing(drawingContext)) {
      finishDrawing(drawingContext);
      return;
    }

    drawingContext?.history?.redo();
  }
}
