import type { DrawingContext } from '../models/drawing-context';
import type { Size } from '../models/size';
import { resizePicture } from './resize-picture';

/**
 * Gives the picture another size by a handle of the picture, as one step
 * for Undo. An unfinished shape, an open polygon or a curve that is still
 * being drawn, lies on the preview canvas: it is drawn into the picture
 * before the change of size, also into the step that the picture is at,
 * and stays unfinished. What of it lies outside of the new size is cut off
 * in the picture, but the shape goes on from where it is.
 *
 * Measured in Windows 95 Paint (with the corner handle, the scenes of the
 * Undo chains twice each; the polygon also with the right and the bottom
 * handle, once each; the curve with the corner handle only): the shape
 * stays unfinished through the press, the drag and the change of
 * size, and the step that the picture was at holds it as it showed, though
 * the shape is no step of its own; the new size is a step that holds it as
 * well. From then on, the shape as it was is part of the picture, and the
 * shape goes on above it: a bend of the curve leaves the line it bends in
 * the picture (a line of 60 pixels and its bend show 119), a further side
 * of the polygon draws the whole polygon anew, also where the new size cut
 * it, and a polygon made smaller goes on from its last corner outside of
 * the picture. The shape is written into the picture only at a release
 * at a new size, see Canvas.releasePictureHandle(): a release at the old
 * size, without a move or after a drag back to it, and Esc during the drag
 * leave no step and the polygon open (once each), and Undo then does what
 * it does without a drag of a handle (twice each with the pointer off the
 * picture, once each over it); so does the other button during the drag,
 * which takes the sides off the screen (once), the handle at the right and
 * the one at the bottom without a move (once each), and a curve without a
 * move or after a drag back (once each), which Undo drops together with
 * the step before. The middle of a
 * handle lies one pixel outside of the picture, as here: a drag back to
 * it gives one pixel more in each direction, a new size (once).
 *
 * Undo, Repeat and Esc then do what they do with any unfinished shape, see
 * PolygonTool.onUndo() and CurveTool.onUndo(). Measured in Windows 95 Paint:
 * with the pointer over the picture, Undo drops an open polygon and gives
 * back the old size with the sides drawn before the drag (with a side added
 * after the drag twice, without one once); off the picture, also on a
 * handle, it closes the polygon as a step and takes that back: only sides
 * added after the drag go, and the size stays (twice); Repeat then brings
 * the polygon back closed (twice), and after the next Undo it repeats the
 * change of size (once). A new polygon after that is an ordinary one
 * (once). An unfinished curve goes with the first Undo wherever the
 * pointer is, which gives back the old size with the curve as it was drawn
 * into the picture (a bent curve with the pointer on the handle twice, off
 * the picture once; a curve of one line once each). Esc after the drag ends
 * an open polygon without a step, and the sides stay in the picture
 * (twice; the Undo after it once). After a second drag of a handle, Undo
 * goes back one size after the other (once).
 *
 * Not measured: whether the polygon is still open after a second drag of a
 * handle, which keeps it open here; whether a curve is still unfinished
 * right after a release at the old size; Undo with the pointer over the
 * picture after the other button, with a curve, and with the handle at the
 * right or at the bottom; the curve with the handle at the right or at the
 * bottom; a curve made smaller; Repeat with the pointer over the picture;
 * sides that an earlier Undo with the pointer over the picture left on the
 * screen, see History.leavePixels(), while the press of a new polygon has
 * taken them off it and a handle is dragged: Esc afterwards gives them back
 * into every step here, also the one before the change of size (its Undo
 * shows them), and the other button during the drag leaves them off the
 * screen.
 */
export function resizeWithShape(
  drawingContext: DrawingContext,
  { width, height }: Size,
  hasShape: boolean,
): void {
  const { history } = drawingContext;
  if (hasShape) {
    drawShapeIntoPicture(drawingContext);
    history?.replaceLast();
  }
  resizePicture(drawingContext, width, height);
  history?.commit();
}

/**
 * Draws what the preview canvas shows into the picture.
 */
function drawShapeIntoPicture({
  canvas,
  context,
  previewContext,
}: DrawingContext): void {
  if (!canvas || !context || !previewContext) {
    return;
  }

  const { width, height } = canvas;
  const preview = previewContext.getImageData(0, 0, width, height);
  const shown = context.getImageData(0, 0, width, height);
  for (let index = 0; index < shown.data.length; index += 4) {
    if (preview.data[index + 3] > 0) {
      shown.data.set(preview.data.subarray(index, index + 3), index);
      shown.data[index + 3] = 255;
    }
  }
  context.putImageData(shown, 0, 0);
}
