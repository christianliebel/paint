import { finishDrawing } from '../../helpers/finish-drawing';
import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class ExitAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    try {
      // Measured in Windows 95 Paint: a selected box that has been moved is
      // let go before the question is asked, and it stays part of the
      // picture if the answer is Cancel. A shape that is still being drawn,
      // like an open polygon, is left as it is.
      if (drawingContext.selection?.pixels) {
        finishDrawing(drawingContext);
      }
      // A text that is being typed is drawn before the question as well,
      // and it stays in the picture if the answer is Cancel.
      drawingContext.element?.endText?.();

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
