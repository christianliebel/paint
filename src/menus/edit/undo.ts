import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class UndoAction implements MenuAction {
  canExecute(drawingContext?: DrawingContext): boolean {
    // A shape that is still being drawn can be discarded even if the picture
    // itself has no step to undo.
    return (
      (drawingContext?.tool.instance?.isDrawing?.() ?? false) ||
      (drawingContext?.history?.canUndo() ?? false)
    );
  }

  execute(drawingContext?: DrawingContext): void {
    // As in Windows 95 Paint, a shape that is still being drawn, like an open
    // polygon, is discarded instead of the last step.
    if (drawingContext?.tool.instance?.onCancel?.(drawingContext)) {
      return;
    }

    drawingContext?.history?.undo();
  }
}
