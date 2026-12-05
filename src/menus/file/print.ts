import { finishDrawing } from '../../helpers/finish-drawing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class PrintAction implements MenuAction {
  execute(drawingContext: DrawingContext): void {
    // As in Windows 95 Paint, a shape that is still being drawn, like an open
    // polygon, is finished first and printed with the picture.
    finishDrawing(drawingContext);

    window.print();
  }
}
