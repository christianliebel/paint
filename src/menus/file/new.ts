import { DEFAULT_COLORS, DEFAULT_PALETTE } from '../../data/colors';
import { getCurrentContext } from '../../helpers/current-context';
import { cancelDrawing, finishDrawing } from '../../helpers/finish-drawing';
import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import { resetView } from '../../helpers/magnifier';
import { updateDocumentContext } from '../../helpers/update-document-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { ClearImageAction } from '../image/clear-image';

export class NewAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    try {
      // An open polygon belongs to the current picture, not to the new one.
      finishDrawing(drawingContext);
      await handleUnsavedChanges(drawingContext);
      // A shape that was started while the question was open is not kept.
      cancelDrawing(drawingContext);

      // The question may have been open for a while: the picture is
      // replaced in the drawing context of now, and the application hears
      // of all of it at the end.
      const current = getCurrentContext(drawingContext);
      current.palette = [...DEFAULT_PALETTE];
      current.colors = { ...DEFAULT_COLORS };
      resetView(current);
      current.history?.clear();
      new ClearImageAction().execute(current);
      current.document.dirty = false;
      updateDocumentContext(undefined, 'untitled', current);
    } catch {
      // Silently catch any errors
    }
  }
}
