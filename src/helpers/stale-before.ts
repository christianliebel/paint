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

/**
 * Keeps the pixels of the picture at the last box lifted off the picture,
 * see DrawingContext.lastLift, when the drag with Shift of an emptied box
 * begins, see Selection.staleHole, one column and one row larger than that
 * box. They need not have anything to do with the emptied box.
 *
 * Measured in Windows 95 Paint, for the emptied box that is no paste, a box
 * stretched by its right handle: Del after its drag with Shift leaves the
 * trail and records one step more, whose Undo gives back the trail with
 * the hole's rectangle as it was before the trail, one column and one row
 * larger than the hole, though the trail covered it. The pixels stay kept
 * through a further drag without a key or with Ctrl and through the plus
 * key, and Cut records them as Del does. The rectangle is where the box
 * was lifted, also for a box that was moved, put down by a click with
 * Shift and emptied by a second one. For that box, its own lift and the
 * last lift are the same, as far as measured.
 *
 * Measured in Windows 95 Paint, for the emptied paste: with no box lifted
 * by a drag since the application started, Del and Cut after its drag
 * with Shift record nothing that shows, and the first Undo takes the whole
 * trail. After a box lifted anywhere before, also before File > New, they
 * record the rectangle of that box, one column and one row larger, as for
 * the box that is no paste, though it is not where the paste was. The
 * flag of the press before plays no part, and the drag with Shift of a
 * box only selected is no lift.
 *
 * Not measured: the drags without a key and with Ctrl of the emptied box,
 * which keep nothing here; a handle and the commands of the Image menu
 * after the trail, which forget the pixels kept here, but not the last
 * lift; a drag with Ctrl, which copies the box and is no lift here; a
 * box that is no paste with another box lifted after its own,
 * where the last one counts here; whether the plus and minus keys and the
 * commands count as a lift: here the commands of the Image menu do, the
 * keys do not, see liftSelection(); a box that is no paste emptied without
 * a hole of its own, such as one scaled by the plus key or copied with
 * Ctrl and then clicked twice with Shift, where Del after its trail gives
 * back the rectangle of a box lifted before, by the rule for the paste;
 * the right and the bottom edge of the rectangle for other boxes than one
 * of 40 by 30 pixels; a Free-Form area.
 */
export function keepStaleHole(
  { context, lastLift }: DrawingContext,
  selection: Selection,
): void {
  const hole = lastLift.box;
  if (!context || !hole) {
    return;
  }
  const { x, y, width, height } = hole;
  selection.staleHole = {
    x,
    y,
    pixels: context.getImageData(x, y, width + 1, height + 1),
  };
}

/**
 * Records the picture with the pixels kept at the hole of an emptied box,
 * see keepStaleHole(), as a step of its own, and shows the picture as it is
 * again. Returns whether there were such pixels.
 */
export function commitStaleHole({
  context,
  history,
  selection,
}: DrawingContext): boolean {
  const stale = selection?.staleHole;
  if (!context || !stale) {
    return false;
  }
  const { x, y, pixels } = stale;
  const now = context.getImageData(x, y, pixels.width, pixels.height);
  context.putImageData(pixels, x, y);
  history?.commit();
  context.putImageData(now, x, y);
  return true;
}
