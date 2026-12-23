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

    const { history, selection } = drawingContext;
    if (selection && drawingContext.context) {
      // Measured in Windows 95 Paint: a box that has been moved just goes,
      // and what it left behind in the picture stays.
      const isPasted = !!selection.pasted && !selection.hidden;
      clearSelection(drawingContext);
      // A step of its own: Undo takes it back, and a drag that is cancelled
      // afterwards does not bring the cleared pixels back. Measured in
      // Windows 95 Paint: a pasted box, moved or flipped or not, also after
      // Cut or Paste From, is not yet a step while it floats: Del drops it
      // without a trace, the picture is as before the paste, Repeat is
      // grey, and Undo takes back the steps before it, the oldest one
      // included. A moved box leaves its hole as a step, and so does the box
      // that the other button has left hidden, see SelectTool.onDragCancel().
      // Here a pasted box is a step if the picture has changed since the
      // last one. Not measured: a box scaled by the plus or the minus key,
      // which floats above the picture as it was as well, and is a step
      // here.
      if (isPasted) {
        history?.commitIfChanged();
      } else {
        history?.commit();
      }
    }
  }
}
