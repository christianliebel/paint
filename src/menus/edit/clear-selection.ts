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
      const isPasted = !!selection.pasted;
      clearSelection(drawingContext);
      // A step of its own: Undo takes it back, and a drag that is cancelled
      // afterwards does not bring the cleared pixels back. Measured in
      // Windows 95 Paint: a pasted box, moved or flipped or not, also after
      // Cut or Paste From, is not yet a step while it floats: Del drops it
      // without a trace, the picture is as before the paste, and the list of
      // Undo is as it was before it, the oldest step included: Repeat stays
      // as it was, enabled after an Undo before the paste, and gives back
      // the step that was undone. So does Cut of a pasted box that was not
      // moved. A pasted box that the press of a drag with Ctrl has put down
      // is a step already, and Del drops the copy that floats without
      // another. A drag with Shift leaves a trail in the picture: that is
      // one step, and Del one more, which changes nothing that shows. A
      // moved box leaves its hole as a step, and so does the box that the
      // other button has left hidden, see SelectTool.onDragCancel(); with a
      // pasted box, that button takes the whole paste back. Not measured: a
      // box scaled by the plus or the minus key, which floats above the
      // picture as it was as well, and is a step here; Del of a pasted box
      // that the other button has left hidden, which is a step here as for
      // any hidden box.
      if (!isPasted) {
        history?.commit();
      } else if (history?.commitIfChanged()) {
        history.commit();
      }
    }
  }
}
