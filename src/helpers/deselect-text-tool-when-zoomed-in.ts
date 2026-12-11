import type { DrawingContext } from '../models/drawing-context';
import { PENCIL } from '../tools/all';
import { TextTool } from '../tools/text';
import { evaluateTextToolbarVisibility } from './evaluate-text-toolbar-visibility';

/**
 * Chooses another tool if the Text tool is chosen while the picture is
 * enlarged: a text can only be typed into a picture that shows in its own
 * size.
 *
 * Measured in Windows 95 Paint: Large Size and Custom Zoom to 200 % or to
 * 400 % with the Text tool chosen choose the Pencil, whichever tool was
 * chosen before the Text tool.
 */
export function deselectTextToolWhenZoomedIn(context: DrawingContext): void {
  if (
    context.magnifierSize !== 1 &&
    context.tool.instance instanceof TextTool
  ) {
    context.tool = PENCIL;
    context.text.active = false;
    evaluateTextToolbarVisibility(context);
  }
}
