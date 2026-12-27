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
      // An open box for a text is ended before the question as well, as a
      // click next to it ends it: a text is drawn, and it stays in the
      // picture if the answer is Cancel. Measured in Windows 95 Paint, for
      // File > Exit, Alt+F4, the close button of the title bar and a double
      // click on the icon of the system menu: a box whose text was typed
      // and deleted again is a step that changes no pixel, so Paint asks
      // even about a picture that has just been saved, and the step stays
      // after Cancel. A box in which nothing was typed is nothing then,
      // although a click next to it marks the picture as changed: an
      // unchanged picture closes without a question. Other commands, such
      // as File > New, end such boxes without a step. Measured in Windows
      // 95 Paint (2 of 2): the close by Alt+Space and C asks as File > Exit
      // does. Not measured: the answer No with such a box and what the file
      // holds then.
      const { element } = drawingContext;
      const isStep = !!element?.holdsDeletedText;
      element?.endText?.();
      if (isStep) {
        drawingContext.history?.commit();
      }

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
