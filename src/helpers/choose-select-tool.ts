import type { DrawingContext } from '../models/drawing-context';
import { isEditingTool, SELECT } from '../tools/all';
import { evaluateTextToolbarVisibility } from './evaluate-text-toolbar-visibility';

/**
 * Takes the Select tool, as the commands do that select a box themselves.
 * As when a tool is chosen in the tool box, a text that is being typed ends,
 * and a drawing tool is remembered as the tool that Pick Color and the
 * Magnifier go back to. The tool that was chosen must have finished what it
 * was drawing {@see finishDrawing}.
 */
export function chooseSelectTool(drawingContext: DrawingContext): void {
  if (isEditingTool(drawingContext.tool)) {
    drawingContext.previousEditingTool = drawingContext.tool;
  }
  drawingContext.text.active = false;
  evaluateTextToolbarVisibility(drawingContext);
  drawingContext.tool = SELECT;
}
