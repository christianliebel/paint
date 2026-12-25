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
    // An unfinished curve is discarded together with the last step, and an
    // open polygon depends on where the pointer is, see PolygonTool.onUndo().
    // A selected box that floats is put down as a step, which is then taken
    // back. The tool tells which applies.
    const tool = drawingContext?.tool.instance;
    const isDone =
      drawingContext &&
      (tool?.onUndo
        ? tool.onUndo(drawingContext)
        : tool?.onCancel?.(drawingContext));
    if (isDone) {
      return;
    }

    drawingContext?.history?.undo();
  }
}
