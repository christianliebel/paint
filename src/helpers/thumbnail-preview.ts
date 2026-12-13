import type { DrawingContext } from '../models/drawing-context';
import { FREE_FORM_SELECT, SELECT } from '../tools/all';
import { isPointerHeld } from './is-pointer-held';

/**
 * Returns whether the thumbnail shows what is drawn over the picture in the
 * main view: the outline of a shape being dragged, the shape of the Brush
 * that follows the pointer, a selected box being moved.
 *
 * Measured in Windows 95 Paint, at 400 %: the outline of a Rectangle shows
 * while the button is held; with the Brush chosen and no button held, the
 * brush's shape under the pointer shows (12 pixels for the round one of 4
 * pixels); a selected box shows at its new place while it is dragged, with
 * the hole it left. The dotted rectangle of a new box being dragged with the
 * Select tool does not show. Not measured: the line of a new box being drawn
 * with the Free-Form Select tool; it is left out as well.
 */
export function showsPreviewInThumbnail(
  drawingContext: DrawingContext,
): boolean {
  const { tool, selection } = drawingContext;
  const selects = tool === SELECT || tool === FREE_FORM_SELECT;
  return !(selects && isPointerHeld(drawingContext) && !selection);
}
