import { finishDrawing } from '../../helpers/finish-drawing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class InvertColorsAction implements MenuAction {
  execute(drawingContext: DrawingContext): void {
    const { selection } = drawingContext;
    // The command works on the selected box if there is one, and the box
    // stays selected. Otherwise the tool first finishes what it is drawing.
    if (!selection) {
      finishDrawing(drawingContext);
    }

    const { canvas, context, history } = drawingContext;
    if (context && canvas) {
      const previousCompositeOperation = context.globalCompositeOperation;
      context.globalCompositeOperation = 'difference';
      context.fillStyle = 'white';

      if (selection) {
        context.fillRect(
          selection.x,
          selection.y,
          selection.width,
          selection.height,
        );
      } else {
        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      context.globalCompositeOperation = previousCompositeOperation;

      history?.commit();
    }
  }
}
