import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class ExitAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    try {
      await handleUnsavedChanges(drawingContext);

      // The user has answered the question about unsaved changes, so the
      // beforeunload handler must not ask again while the window closes.
      drawingContext.document.closing = true;
      window.close();

      // A browser may refuse to let a script close the window. Paint then
      // stays open and keeps everything as it is: the unsaved changes and a
      // shape that is still being drawn.
      drawingContext.document.closing = window.closed;
    } catch {
      // Silently catch any errors
    }
  }
}
