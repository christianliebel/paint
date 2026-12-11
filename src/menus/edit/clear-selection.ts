import { clearSelection } from '../../helpers/selection';
import { getTextEditing } from '../../helpers/text-editing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class ClearSelectionAction implements MenuAction {
  canExecute(drawingContext: DrawingContext): boolean {
    const editing = getTextEditing(drawingContext);
    return editing ? editing.hasSelection() : !!drawingContext.selection;
  }

  execute(drawingContext: DrawingContext): void {
    const editing = getTextEditing(drawingContext);
    if (editing) {
      editing.clearSelection();
      return;
    }

    if (drawingContext.selection && drawingContext.context) {
      // Measured in Windows 95 Paint: a box that has been moved just goes,
      // and what it left behind in the picture stays.
      clearSelection(drawingContext);
      // A step of its own: Undo takes it back, and a drag that is cancelled
      // afterwards does not bring the cleared pixels back.
      drawingContext.history?.commit();
    }
  }
}
