import { cancelDrawing } from '../../helpers/finish-drawing';
import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class ExitAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    try {
      await handleUnsavedChanges(drawingContext);

      // suppress beforeunload handler: nothing is left to lose, neither
      // unsaved changes nor a shape that is still being drawn
      cancelDrawing(drawingContext);
      drawingContext.document.dirty = false;

      window.close();
    } catch {
      // Silently catch any errors
    }
  }
}
