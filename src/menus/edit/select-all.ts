import { chooseSelectTool } from '../../helpers/choose-select-tool';
import { finishDrawing } from '../../helpers/finish-drawing';
import { getTextEditing } from '../../helpers/text-editing';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Selects the whole picture.
 *
 * Measured in Windows 95 Paint: the command takes the Select tool, whatever
 * tool was chosen before, and puts the frame around the whole picture.
 */
export class SelectAllAction implements MenuAction {
  execute(drawingContext: DrawingContext): void {
    // Measured in Windows 95 Paint: with a box for a text open, Select All
    // selects its text, and the Text tool stays chosen.
    const editing = getTextEditing(drawingContext);
    if (editing) {
      editing.selectAll();
      return;
    }

    if (!drawingContext.canvas) {
      return;
    }

    // As when another tool is chosen in the tool box: the tool finishes what
    // it is drawing, and a text that is being typed ends.
    finishDrawing(drawingContext);
    chooseSelectTool(drawingContext);

    const { width, height } = drawingContext.canvas;
    drawingContext.selection = { x: 0, y: 0, width, height };
    updateContext(drawingContext.element);
  }
}
