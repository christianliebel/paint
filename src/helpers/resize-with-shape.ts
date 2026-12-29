import type { DrawingContext } from '../models/drawing-context';
import type { Size } from '../models/size';
import { resizePicture } from './resize-picture';
import type { PixelBlock } from './wide-line';

/**
 * Gives the picture another size by a handle of the picture, as one step
 * for Undo. An unfinished shape, an open polygon or a curve that is still
 * being drawn, lies on the preview canvas: it is drawn into the picture
 * before the change of size, also into the step that the picture is at and
 * into the steps before it where their Undo leaves it on the screen, see
 * History.keepShownPixels(), and stays unfinished. What of it
 * lies outside of the new size is cut off in the picture, but the shape
 * goes on from where it is.
 *
 * Measured in Windows 95 Paint (with the corner handle, the scenes of the
 * Undo chains twice each; the polygon also with the right and the bottom
 * handle, once each; the curve also with the right and the bottom handle,
 * four times each): the shape stays unfinished through the press, the
 * drag and the change of size (the curve with the corner handle three
 * times more), and the step that the picture was at holds it as it showed,
 * though the shape is no step of its own. The Undo of a step before
 * repaints only a box around what that step drew, see
 * History.keepShownPixels(): the Undo of a Pencil dot drawn before the
 * polygon leaves the sides (3 of 3 each, with Esc, Undo over and Undo off
 * the picture after the drag), and that of a dot before an unfinished
 * curve its line (2 of 2 each, with Esc, choosing the Line tool and Undo
 * over); the Undo of a dot, a line, the outline of a rectangle or of an
 * ellipse away from the sides leaves all of them, and that of a dot, a
 * line, the outline of a rectangle or a dab of the Brush across them takes
 * them only there (2 of 2 each); the Undo of Clear Image (2 of 2 each, off
 * and over the picture), of a Fill of the whole picture and of a filled
 * rectangle under the sides (2 of 2 each) takes all of them.
 * Not measured: strokes of the Pencil and of the Brush, the Eraser, the
 * Airbrush, a text, the other shape tools, Flip/Rotate, a selected box that was
 * moved and a Fill of a part of the picture, whose Undo takes the shape here
 * inside the box of the pixels that differ; the margin of a rectangle and of an
 * ellipse on their other sides; one step that changes two places far apart,
 * whose box here spans both, so that the shape between them goes as well; a
 * step that Repeat or the loss of a step records once more after Clear Image,
 * which takes the whole shape here as Clear Image does; a step that changed no
 * pixel, which leaves the shape here; other widths of the line and other
 * brushes, and how far the box of a line reaches along it.
 * The new size is a step that holds the shape as well. From then on, the
 * shape as it was is part of the picture, and the shape goes on above it: a
 * bend of the curve leaves the line it bends in the picture (a line of 60
 * pixels and its bend show 119, 3 of 3), a further side of the polygon
 * draws the whole polygon anew, also where the new size cut it, and a
 * polygon made smaller goes on from its last corner outside of the
 * picture (once more: the click draws the part of the new side within the
 * picture, 59 pixels). The shape is written into the picture only at a
 * release at a new size, see
 * Canvas.releasePictureHandle(): a release at the old size, without a move
 * or after a drag back to it, and Esc during the drag leave no step and
 * the polygon open (once each), and Undo then does what it does without a
 * drag of a handle (twice each with the pointer off the picture, once each
 * over it); so does the other button during the drag, which takes the
 * sides off the screen (once), the handle at the right and the one at the
 * bottom without a move (once each), and a curve without a move or after a
 * drag back (once each), which Undo drops together with the step before.
 * The middle of a handle lies one pixel outside of the picture, as here: a
 * drag back to it gives one pixel more in each direction, a new size
 * (once).
 *
 * Sides that an Undo with the pointer over the picture left on the screen,
 * see History.leavePixels(), and that the first press of a new polygon or
 * of a curve has taken off it go for good at the release at a new size:
 * Esc afterwards does not give them back, and no Undo does (the polygon 3
 * of 3 each with Esc, Undo over and Undo off the picture; the curve 2 of 2
 * each with Esc, choosing the Line tool and Undo over). The other button
 * during the drag gives them back, and they are part of the picture then,
 * see Canvas.cancelPictureDrag() (3 of 3, and 2 of 2 with the other button
 * pressed before any move). Esc during the drag leaves them off the
 * screen, and Esc after the release, which ends the polygon, gives them
 * back, and they are part of the picture then (2 of 2).
 *
 * Undo, Repeat and Esc then do what they do with any unfinished shape, see
 * PolygonTool.onUndo() and CurveTool.onUndo(). Measured in Windows 95 Paint:
 * with the pointer over the picture, Undo drops an open polygon and gives
 * back the old size with the sides drawn before the drag (with a side added
 * after the drag twice, without one once, and after a polygon made smaller
 * with both sides whole once); off the picture, also on a handle, it closes
 * the polygon as a step and takes that back: only sides added after the
 * drag go, and the size stays (twice; three times more after a click of
 * the other button); the closing step pushes the oldest of the steps out
 * (twice); Repeat then brings the polygon back closed (twice), and after
 * the next Undo it repeats the change of size (once). A new polygon after
 * that is an ordinary one (once). An unfinished curve goes with the first
 * Undo wherever the pointer is, which gives back the old size with the
 * curve as it was drawn into the picture (a bent curve with the pointer on
 * the handle twice, off the picture once; a curve of one line once each,
 * and with the right or the bottom handle, over or off the picture, eight
 * times); Repeat then repeats the change of size with the line, and the
 * next drag draws a new line (eight times). Esc after the drag ends an
 * open polygon without a step, and the sides stay in the picture (twice;
 * the Undo after it once). After a second drag of a handle, Undo goes back
 * one size after the other (once). Repeat after the Undos that follow the
 * drag gives back the pictures one after the other (2 of 2).
 *
 * Measured in Windows 95 Paint, and not done here: a click of the other
 * button after the drag sets a corner of the polygon, and all of its
 * sides, also those in the picture, show in the colour of that button
 * then (none black on a white picture, 3 of 3; on a red picture 200
 * pixels white, 2 of 2); the next click of the first button shows all of
 * them black again with both new sides (2 of 2 each). Repeat after an
 * Undo with the pointer over the picture then gives back the picture as
 * it showed, without black (2 of 2). Here the sides show black after a
 * click of the other button, also without a drag of a handle.
 *
 * Not measured: whether the polygon is still open after a second drag of a
 * handle, which keeps it open here; whether a curve is still unfinished
 * right after a release at the old size; Undo with the pointer over the
 * picture after the other button during the drag; a curve made smaller;
 * Repeat with the pointer over the picture; whether the curve is still
 * unfinished after Esc or the Line tool.
 */
export function resizeWithShape(
  drawingContext: DrawingContext,
  { width, height }: Size,
  hasShape: boolean,
): void {
  const { history } = drawingContext;
  if (hasShape) {
    const blocks = drawShapeIntoPicture(drawingContext);
    history?.keepShownPixels(blocks, true);
  }
  resizePicture(drawingContext, width, height);
  history?.commit();
  if (hasShape) {
    // Sides left over the picture that the first press of the shape took
    // off the screen go for good, see PolygonTool.onPointerDown().
    history?.wipeLeftPixels();
  }
}

/**
 * Draws what the preview canvas shows into the picture. Returns where it
 * has drawn, row by row.
 */
function drawShapeIntoPicture({
  canvas,
  context,
  previewContext,
}: DrawingContext): PixelBlock[] {
  if (!canvas || !context || !previewContext) {
    return [];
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
  return getPaintedBlocks(preview);
}

/**
 * Returns the runs of pixels with paint in the given picture, row by row.
 */
export function getPaintedBlocks({
  data,
  width,
  height,
}: ImageData): PixelBlock[] {
  const blocks: PixelBlock[] = [];
  for (let y = 0; y < height; y++) {
    let start = -1;
    for (let x = 0; x <= width; x++) {
      const isPainted = x < width && data[4 * (y * width + x) + 3] > 0;
      if (isPainted && start < 0) {
        start = x;
      } else if (!isPainted && start >= 0) {
        blocks.push({ x: start, y, width: x - start, height: 1 });
        start = -1;
      }
    }
  }
  return blocks;
}
