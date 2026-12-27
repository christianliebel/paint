import type { DrawingContext } from '../models/drawing-context';
import type { Box, Selection, StaleBox } from '../models/selection';

/**
 * Returns the part that two boxes have in common, or nothing if they do not
 * overlap.
 */
export function getOverlap(first: Box, second: Box): Box | undefined {
  const x = Math.max(first.x, second.x);
  const y = Math.max(first.y, second.y);
  const right = Math.min(first.x + first.width, second.x + second.width);
  const bottom = Math.min(first.y + first.height, second.y + second.height);
  if (right <= x || bottom <= y) {
    return undefined;
  }
  return { x, y, width: right - x, height: bottom - y };
}

/**
 * Returns the given part of the pixels of a box that lies at the given
 * place, as pixels of their own.
 */
export function getPixelsPart(
  context: CanvasRenderingContext2D,
  { x, y, pixels }: StaleBox,
  part: Box,
): ImageData {
  const result = context.createImageData(part.width, part.height);
  for (let row = 0; row < part.height; row++) {
    const start = 4 * ((part.y - y + row) * pixels.width + part.x - x);
    result.data.set(
      pixels.data.subarray(start, start + 4 * part.width),
      4 * row * part.width,
    );
  }
  return result;
}

/**
 * Records the last step anew with the picture of the box before Image >
 * Flip/Rotate or Image > Invert Colors where the copy that Ctrl has left
 * lies now, see Selection.before. The picture shows what it showed before.
 *
 * Measured in Windows 95 Paint, for a box only selected, flipped either way,
 * turned by 180 degrees or inverted, then dragged with Ctrl and let go of:
 * the first Undo afterwards gives back the changed picture, but where the
 * copy lies, its rectangle shows the picture as it was before the command;
 * the second Undo gives back that picture, and Repeat gives the steps back
 * in turn, the first one with the same mixture. Read for copies 20 to the
 * right in one and in two moves, 20 down, and 60 and 100 to the right,
 * which do not overlap the box: they leave the changed picture as it was.
 * A trail of Shift does not do this. The transparent option does the same:
 * with white as the secondary color, the copy's rectangle shows the
 * picture before in every pixel, also where the copy's white had let the
 * box show through. A box dragged again before it is let go of, without
 * a key and then with Ctrl, or twice with Ctrl, shows none of those pixels
 * at the first Undo.
 *
 * Measured in Windows 95 Paint, not built: after two drags with Ctrl, the
 * second Undo shows the picture before the command over the whole box,
 * without the flip, and the third changes nothing that shows; the cause
 * is not known. Here the second Undo gives back the changed picture and
 * the third the picture before the command.
 *
 * Not measured: a command that changed the box before it was selected
 * anew, and an area of the Free-Form Select tool, for which the whole
 * rectangle of the copy takes back the pixels here.
 */
export function restoreStaleCopyPlace(
  drawingContext: DrawingContext,
  selection: Selection,
): void {
  const { context, history } = drawingContext;
  const { before } = selection;
  const part =
    before && getOverlap({ ...before, ...getSize(before) }, selection);
  if (!before || !part || !context || !history) {
    return;
  }

  const shown = context.getImageData(part.x, part.y, part.width, part.height);
  context.putImageData(getPixelsPart(context, before, part), part.x, part.y);
  history.replaceLast();
  context.putImageData(shown, part.x, part.y);
}

/**
 * Puts the pixels of the box before Image > Flip/Rotate or Image > Invert
 * Colors back where the box was, and records that in place of the last
 * step, see Selection.before.
 *
 * Measured in Windows 95 Paint: a drag with Ctrl of a box only selected
 * that was turned by 180 degrees, cancelled by Esc after Ctrl was released
 * or by the other button, leaves the picture with the box flipped
 * horizontally, not turned: the first Undo gives back the picture before
 * the turn, the second takes back the step before, and the third Repeat
 * gives back the flipped box. After a flip or an inversion, the picture
 * before the command comes back, as for any box only selected whose drag
 * with Ctrl is cancelled, see SelectTool.cancelCopy().
 */
export function restoreStaleBox(
  drawingContext: DrawingContext,
  { x, y, pixels }: StaleBox,
): void {
  const { context, history } = drawingContext;
  if (!context || !history) {
    return;
  }

  context.putImageData(pixels, x, y);
  history.replaceLast();
}

function getSize({ pixels }: StaleBox): { width: number; height: number } {
  return { width: pixels.width, height: pixels.height };
}
