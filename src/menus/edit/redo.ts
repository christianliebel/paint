import { finishDrawing } from '../../helpers/finish-drawing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class RedoAction implements MenuAction {
  canExecute(drawingContext?: DrawingContext): boolean {
    return drawingContext?.history?.canRedo() ?? false;
  }

  execute(drawingContext?: DrawingContext): void {
    if (!drawingContext) {
      return;
    }

    // As in Windows 95 Paint, the tool first finishes the shape it is still
    // drawing. An open polygon is closed: that is a new step, so the step
    // that was undone cannot be repeated any more. An unfinished curve is
    // discarded, and the step is repeated.
    finishDrawing(drawingContext);
    if (drawingContext.history?.canRedo()) {
      drawingContext.history.redo();
    }
  }
}
