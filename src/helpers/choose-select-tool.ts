import type { DrawingContext } from '../models/drawing-context';
import { isEditingTool, SELECT } from '../tools/all';
import { evaluateTextToolbarVisibility } from './evaluate-text-toolbar-visibility';

/**
 * Takes the Select tool, as the commands do that select a box themselves.
 * As when a tool is chosen in the tool box, a text that is being typed ends,
 * and a drawing tool is remembered as the tool that Pick Color and the
 * Magnifier go back to. The tool that was chosen must have finished what it
 * was drawing {@see finishDrawing}.
 *
 * Measured in Windows 95 Paint: Select All and Paste take the Select tool
 * also while the Free-Form Select tool is chosen, and what they select stays
 * selected.
 */
export function chooseSelectTool(drawingContext: DrawingContext): void {
  if (isEditingTool(drawingContext.tool)) {
    drawingContext.previousEditingTool = drawingContext.tool;
  }
  drawingContext.text.active = false;
  evaluateTextToolbarVisibility(drawingContext);
  if (drawingContext.tool !== SELECT) {
    // The canvas tells the tool that was chosen to finish as soon as it
    // notices the new one. The Free-Form Select tool would let go of the box
    // that the command is about to select then.
    drawingContext.element?.forgetTool?.();
  }
  drawingContext.tool = SELECT;
}
