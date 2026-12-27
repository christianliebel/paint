import type { DrawingContext } from '../models/drawing-context';
import { getCurrentContext } from './current-context';
import { showDialog } from './dialog';
import {
  applyEditedColor,
  getEditColorsRequest,
  type EditColorsWay,
} from './edit-colors';
import { getTextEditing } from './text-editing';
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
 *
 * A box for a text that is open loses the keys until it is clicked,
 * however the dialog was opened and closed (see TextEditing.releaseKeys()).
 * Measured in Windows 95 Paint, with a box with "ab" open: opened by a
 * double click on a well and closed by OK, Cancel, Esc or the close
 * button, opened by two right clicks on a well and closed by Esc, and
 * opened by Options > Edit Colors and closed by OK or Cancel, the box kept
 * its frame and handles but showed no caret over more than a blink period
 * (three rounds each); a letter typed did not reach it, Left and Home did
 * nothing, and an Alt tap highlighted File. Typing twice, Tab and a click
 * on Paint's title bar did not give the keys back either; a click into
 * the box brought the caret back at once, blinking, and the next letter
 * was typed. A click on the picture beside the box ended it, and Esc still
 * ended it. Not measured: OK after the color was changed; the dialog
 * opened from the menu and closed by Esc or the close button; opened by
 * two right clicks and closed by OK, Cancel or the close button: the box
 * loses the keys here as well. What Paint's shortcuts do meanwhile is not
 * measured either: they act on the text as after a cancelled Custom Zoom.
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
  getTextEditing(getCurrentContext(drawingContext))?.releaseKeys();
}
