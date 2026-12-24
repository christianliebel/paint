import type { DrawingContext } from '../models/drawing-context';
import { getCurrentContext } from './current-context';
import { showDialog } from './dialog';
import {
  applyEditedColor,
  getEditColorsRequest,
  type EditColorsWay,
} from './edit-colors';
import { updateContext } from './update-context';

/**
 * Shows Options > Edit Colors for the way it was opened, see
 * getEditColorsRequest(), and gives the well and the color its color if the
 * dialog closes with OK. `well` is the well that was clicked for a double
 * click.
 *
 * Measured in Windows 95 Paint: Cancel, Esc and the close button change no
 * well and no color. The custom colors that Add to Custom Colors fills
 * stay, however the dialog closes.
 */
export async function showEditColors(
  drawingContext: DrawingContext,
  way: EditColorsWay,
  well?: number,
): Promise<void> {
  const request = getEditColorsRequest(
    getCurrentContext(drawingContext),
    way,
    well,
  );
  const result = await showDialog(
    drawingContext.element,
    'paint-dialog-edit-colors',
    {
      color: request.color,
      customColors: [...getCurrentContext(drawingContext).customColors],
      onCustomColorsChange: (colors) => {
        const current = getCurrentContext(drawingContext);
        current.customColors = colors;
        updateContext(current.element);
      },
    },
  );
  if (result) {
    // The dialog may have been open for a while: the color goes into the
    // drawing context of now.
    const current = getCurrentContext(drawingContext);
    applyEditedColor(current, request, result.color);
    updateContext(current.element);
  }
}
