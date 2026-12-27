import { clearSelection } from '../../helpers/selection';
import { commitStaleHole } from '../../helpers/stale-before';
import { getTextEditing } from '../../helpers/text-editing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import type { Selection } from '../../models/selection';

/**
 * Returns whether clearing an emptied box, see SelectTool.emptyBox(),
 * records one step more, which changes nothing that shows.
 *
 * Measured in Windows 95 Paint: Del of an emptied box that is no paste, a
 * box stretched by a handle, records that step after the one of the
 * press that emptied it: after the click outside, the first and the second
 * Undo give back the picture with its hole. Del of an emptied paste
 * records none. Cut of an emptied paste takes its own pixels, leaves no
 * hole and records that step after the one of the press, which Del stands
 * for here. Cut of an emptied box that is no paste takes its own pixels,
 * changes nothing in the picture and records what Del records. Not
 * measured: Del of a Free-Form area emptied that way, which does here what
 * Del of the box does; the steps of Cut beyond the three that Undo keeps.
 */
export function recordsEmptiedStep(
  emptied: 'paste' | 'box' | undefined,
  cut: boolean,
): boolean {
  return emptied === 'box' || (cut && emptied === 'paste');
}

/**
 * Returns whether the selection is a box that the other mouse button has
 * left hidden after it took back its paste, see Selection.revertedPaste,
 * which Del drops like a paste.
 *
 * Measured in Windows 95 Paint: a pasted box whose handle is held, moved
 * and scaled by the plus key, then the other button: the box hides, and
 * Del of it records no step: after the click outside, the first Undo takes
 * back the step before the paste. Not measured: Cut of such a box, and the
 * box shown again by a move or a command, which record a step here as for
 * any other box.
 */
export function isRevertedPaste(
  { hidden, revertedPaste }: Selection,
  cut: boolean,
): boolean {
  return !cut && !!hidden && !!revertedPaste;
}

export class ClearSelectionAction implements MenuAction {
  canExecute(drawingContext: DrawingContext): boolean {
    const editing = getTextEditing(drawingContext);
    return editing ? editing.hasSelection() : !!drawingContext.selection;
  }

  /**
   * Clears the selection, as Del does, or as the second half of Cut.
   */
  execute(drawingContext: DrawingContext, cut = false): void {
    const editing = getTextEditing(drawingContext);
    if (editing) {
      editing.clearSelection();
      return;
    }

    const { history, selection } = drawingContext;
    if (selection && drawingContext.context) {
      // Measured in Windows 95 Paint: a box that has been moved just goes,
      // and what it left behind in the picture stays.
      const isPasted = !!selection.pasted || isRevertedPaste(selection, cut);
      const { emptied } = selection;
      // Measured in Windows 95 Paint, see keepStaleHole(): Del and Cut after
      // the trail of an emptied box record the hole as before the trail
      // first.
      commitStaleHole(drawingContext);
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
      // pasted box, that button takes the whole paste back, and Del of the
      // box it leaves hidden records no step, see isRevertedPaste(). Not
      // measured: a box scaled by the plus or the minus key, which floats
      // above the picture as it was as well, and is a step here.
      if (!isPasted) {
        history?.commit();
      } else if (history?.commitIfChanged()) {
        history.commit();
      }
      if (recordsEmptiedStep(emptied, cut)) {
        history?.commit();
      }
    }
  }
}
