import { getCurrentContext } from '../../helpers/current-context';
import { finishDrawing } from '../../helpers/finish-drawing';
import { getTextEditing } from '../../helpers/text-editing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class RedoAction implements MenuAction {
  canExecute(drawingContext?: DrawingContext): boolean {
    // Measured in Windows 95 Paint: Repeat is grey while a box for a text
    // is open, and F4 does nothing then.
    if (drawingContext && getTextEditing(drawingContext)) {
      return false;
    }

    return drawingContext?.history?.canRedo() ?? false;
  }

  execute(drawingContext?: DrawingContext): void {
    // Measured in Windows 95 Paint: with nothing to repeat, Repeat does
    // nothing, also to an open polygon. The menu and the key ask
    // canExecute() first; this holds for a call that does not.
    if (!drawingContext?.history?.canRedo()) {
      return;
    }

    // As in Windows 95 Paint, the tool first finishes the shape it is still
    // drawing, unless it deals with it itself, see Tool.onRepeat(). An
    // unfinished curve is discarded, and the step is repeated. An open
    // polygon depends on where the pointer is: closed, it is a new step, so
    // the step that was undone cannot be repeated any more.
    const current = getCurrentContext(drawingContext);
    if (!current.tool.instance?.onRepeat?.(current)) {
      finishDrawing(drawingContext);
    }
    if (drawingContext.history.canRedo()) {
      drawingContext.history.redo();
    }
  }
}
