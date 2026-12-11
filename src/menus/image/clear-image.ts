import { clearCanvas } from '../../helpers/clear-canvas';
import { finishDrawing } from '../../helpers/finish-drawing';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class ClearImageAction implements MenuAction {
  // Measured in Windows 95 Paint: grey while a box for a text is open.
  canExecute({ selection, text }: DrawingContext): boolean {
    return !selection && !text?.active;
  }

  execute(drawingContext: DrawingContext): void {
    finishDrawing(drawingContext);
    clearCanvas(drawingContext);
  }
}
