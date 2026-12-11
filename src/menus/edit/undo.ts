import { getTextEditing } from '../../helpers/text-editing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class UndoAction implements MenuAction {
  canExecute(drawingContext?: DrawingContext): boolean {
    if (drawingContext && getTextEditing(drawingContext)) {
      return true;
    }

    // A shape that is still being drawn can be discarded even if the picture
    // itself has no step to undo.
    return (
      (drawingContext?.tool.instance?.isDrawing?.(drawingContext) ?? false) ||
      (drawingContext?.history?.canUndo() ?? false)
    );
  }

  execute(drawingContext?: DrawingContext): void {
    // Measured in Windows 95 Paint: with a box for a text open, Undo takes
    // back the last change of its text, see TextArea.undo().
    const editing = drawingContext && getTextEditing(drawingContext);
    if (editing) {
      editing.undo();
      return;
    }

    // As in Windows 95 Paint, a shape that is still being drawn is discarded.
    // An open polygon is discarded instead of the last step, an unfinished
    // curve together with it. The tool tells which of the two applies.
    if (drawingContext?.tool.instance?.onCancel?.(drawingContext)) {
      return;
    }

    drawingContext?.history?.undo();
  }
}
