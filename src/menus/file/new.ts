import { DEFAULT_COLORS, DEFAULT_PALETTE } from '../../data/colors';
import { cancelDrawing, finishDrawing } from '../../helpers/finish-drawing';
import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import { resetMagnifierSize } from '../../helpers/magnifier';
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

      updateDocumentContext(undefined, 'untitled', drawingContext);
      drawingContext.palette = [...DEFAULT_PALETTE];
      drawingContext.colors = { ...DEFAULT_COLORS };
      resetMagnifierSize(drawingContext);
      drawingContext.history?.clear();
      new ClearImageAction().execute(drawingContext);
      drawingContext.document.dirty = false;
    } catch {
      // Silently catch any errors
    }
  }
}
