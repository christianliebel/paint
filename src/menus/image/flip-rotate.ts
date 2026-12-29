import type { FlipRotateResult } from '../../elements/dialogs/flip-and-rotate';
import { getCurrentContext } from '../../helpers/current-context';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import {
  flipRotateMask,
  flipRotatePixels,
  getFlipRotatedBox,
  getCutArea,
  getTurnedAreaMask,
  turnsByQuarter,
} from '../../helpers/flip-rotate';
import { liftSelection } from '../../helpers/selection';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { Box, Selection } from '../../models/selection';
import type { MenuAction } from '../../models/menu-action';

/**
 * Image > Flip/Rotate: flips or rotates the picture, or the selected box if
 * there is one.
 */
export class FlipRotateAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    // The command works on the selected box if there is one, which stays
    // selected. Otherwise the tool first finishes what it is drawing.
    // Measured in Windows 95 Paint: a text that is being typed is ended, an
    // open polygon becomes part of the picture and an unfinished curve is
    // dropped, as soon as the command is chosen, also if the dialog is
    // cancelled.
    if (!drawingContext.selection) {
      finishDrawing(drawingContext);
    }

    const result = await showDialog(
      drawingContext.element,
      'paint-dialog-flip-and-rotate',
    );
    if (!result) {
      return;
    }

    // Every change replaces the drawing context by a copy: the one of now
    // counts after the dialog.
    const current = getCurrentContext(drawingContext);
    if (current.selection) {
      FlipRotateAction.changeSelection(current, result);
      updateContext(current.element);
      return;
    }

    FlipRotateAction.changePicture(current, result);
  }

  /**
   * Measured in Windows 95 Paint: only the box is flipped or rotated, by the
   * rules for the picture, see flipRotatePixels(), and it stays selected,
   * see getFlipRotatedBox() for where it lies. Flip horizontal, Flip
   * vertical and a rotation by 180 degrees of a box that does not float
   * change the picture within the box at once, see changeAreaPicture():
   * nothing is lifted, and the box acts as one that was only selected. A
   * rotation by 90 or 270 degrees lifts the box off the picture, so the
   * part of its old place that the new box does not cover shows the
   * secondary color, and the box floats until it is let go; a box that
   * floats already leaves nothing more there. With the transparent option,
   * the pixels of the secondary color of a floating box are left out, as
   * for any floating box. Several commands on the same box add up.
   *
   * Measured in Windows 95 Paint: a flip or a rotation by 180 degrees of a
   * box that does not float is one step, and two commands are two. Undo
   * right after it gives back the picture before it and ends the selection;
   * Esc ends the selection and changes nothing. Del afterwards is one more
   * step, a move two more, the lift and the box let go of, as for any box,
   * see SelectTool. Undo takes back everything that was done with a box
   * that floats: rotated by 90 or 270 degrees where it lay, it uses two
   * steps, the second of which changes nothing to be seen, as does a box
   * that was moved; Del right after the rotation leaves the secondary color
   * in the whole old place, and that is two steps as well. A flip of a box
   * that floats already, moved or pasted, adds no step. Flip horizontal and
   * a rotation by 90 degrees show the box that the other button has left
   * hidden, changed, see SelectTool.onDragCancel(), and so do Flip
   * vertical and 180 degrees: let go of afterwards, the first and the
   * second Undo change nothing that shows (2 of 2 each).
   * A flip or a rotation by 180 degrees that the box had before the plus
   * key while a handle of it was held and the other button stays on the
   * screen, and the first Undo after the box is let go of gives it back.
   *
   * Measured in Windows 95 Paint, not built: the box keeps its own copy of
   * the pixels it held when it was selected, and a flip in place does not
   * change that copy. Choosing the transparent option afterwards, with any
   * secondary color, draws the box again from the copy: the pixels before
   * the flip show, also after opaque is chosen again, and they are what is
   * let go of or moved. Here the box is the flipped picture: the
   * transparent option shows the flipped pixels.
   *
   * Ctrl at the press of a move after the flip leaves the flipped pixels
   * and takes a flipped copy along; where the copy lies when it is let go
   * of, the step before shows the pixels from before the flip, see
   * restoreStaleCopyPlace(). The number of steps is the same: the flip one,
   * the Ctrl drag one.
   *
   * An area of the Free-Form Select tool follows other rules, see
   * changeAreaPicture() and turnArea().
   *
   * Measured in Windows 95 Paint: a rotation by 90 or 270 degrees of a box
   * that floats after a move turns it where it floats and adds no step:
   * the hole stays, Del afterwards leaves it, and Undo then gives back the
   * picture before the move, the second changes nothing that shows, the
   * third takes back the step before. Moved again and let go of, by 90 or
   * by 270 degrees, it adds no step either, and so does Esc, which puts it
   * down where it floats; the third Repeat gives back the turned box over
   * the hole.
   */
  private static changeSelection(
    drawingContext: DrawingContext,
    result: FlipRotateResult,
  ): void {
    const { canvas, context, history, selection } = drawingContext;
    if (!selection || !context) {
      return;
    }

    const turns = turnsByQuarter(result);
    if (!selection.pixels && !turns) {
      FlipRotateAction.changeAreaPicture(drawingContext, result);
      return;
    }

    const liftsNow = !selection.pixels;
    if (liftsNow) {
      // The step that the second Undo takes back: the picture as it is.
      // Not measured: the sides of a polygon that Undo left on the screen
      // under the box, which become part of the picture in its box here,
      // as for a box that is lifted by a move.
      history?.commit(getBox(selection));
      if (selection.mask && canvas) {
        Object.assign(selection, getCutArea(selection, canvas));
      }
    }
    liftSelection(drawingContext, false);
    if (!selection.pixels) {
      return;
    }
    selection.hidden = undefined;
    // Not measured: the command after the trail of an emptied box, which
    // forgets the hole kept, see keepStaleHole().
    selection.staleHole = undefined;
    // Measured in Windows 95 Paint at True Color: a stretched box turned by
    // 90 degrees (read three times) or by 270 degrees (read twice) draws its
    // light pixels, see stretchSelection(); one turned by 180 degrees keeps
    // them hidden, as after a flip (read twice). An area turned by 90 or
    // 180 degrees keeps them hidden (read twice each). Not measured: the
    // light pixels of an area turned by 270 degrees, which stay hidden
    // here.
    if (turns && !selection.mask) {
      selection.leftOutLight = undefined;
    }
    // Measured in Windows 95 Paint: a press with Shift on the turned box
    // that does not put it down records the picture with the box lifted,
    // as after a stretch, see SelectTool.beginMove(), for a box and for an
    // area turned by 90 degrees and a box turned by 270 degrees.
    selection.liftedWithStep ||= liftsNow;

    if (selection.mask && turns) {
      FlipRotateAction.turnArea(drawingContext, result);
      return;
    }

    // Measured in Windows 95 Paint: a flip or a rotation by 180 degrees of
    // an area that has been moved mirrors its pixels and the selected
    // pixels together, and outside of them the picture below shows. Its
    // path is not mirrored: a stretch afterwards draws the mirrored pixels
    // where the path as it was before selects them in the new box, see
    // stretchSelection(), so a part of the area that was mirrored away is
    // lost (Flip horizontal, Flip vertical and 180 degrees, each of one
    // shape).
    if (selection.mask) {
      selection.mask = flipRotateMask(selection.mask, selection, result);
    }
    selection.pixels = flipRotatePixels(context, selection.pixels, result);
    Object.assign(selection, getFlipRotatedBox(selection, result));
  }

  /**
   * Flips a box or an area of the Free-Form Select tool that lies in the
   * picture, or turns it by 180 degrees, and records that as a step.
   *
   * Measured in Windows 95 Paint: the picture changes within the whole box
   * of the area, also outside of its path, and no secondary color shows.
   * The area stays selected as it was, with its path neither mirrored nor
   * turned, and still lies in the picture: a move afterwards lifts the
   * pixels of the changed picture within the path, and leaves the secondary
   * color exactly where the path is; Del clears exactly that as well, as a
   * step of its own. A box that does not float acts the same, see
   * changeSelection(). Undo takes back the command as a step
   * of its own; right after it, Undo also ends the selection. A box that
   * reaches beyond the picture's edge, read at all four edges, is cut
   * there: only the part inside of the picture is mirrored or turned.
   */
  private static changeAreaPicture(
    drawingContext: DrawingContext,
    result: FlipRotateResult,
  ): void {
    const { canvas, context, history, selection } = drawingContext;
    if (!canvas || !context || !selection) {
      return;
    }

    // Measured in Windows 95 Paint, over the sides of a polygon that Undo
    // left on the screen and a step holds (2 of 2): Flip horizontal of a box
    // takes them off the screen for good in its box and one more column
    // and row, as when a box ends, see endSelection(), so the flipped part
    // holds none of them, and makes none of the others part of the
    // picture; so does a box away from them (1 of 1). Not measured: the
    // other flips and turns, and an area of the Free-Form Select tool,
    // which do the same here.
    history?.leaveOutPixels({
      ...getBox(selection),
      width: selection.width + 1,
      height: selection.height + 1,
    });

    // A box that does not float and the path of an area begin inside of
    // the picture, so the box has a part there.
    const { x, y, width, height } = getCutArea(selection, canvas);
    const pixels = context.getImageData(x, y, width, height);
    context.putImageData(flipRotatePixels(context, pixels, result), x, y);
    selection.before = {
      x,
      y,
      pixels: getStalePixels(context, pixels, result),
    };
    history?.commit(getBox(selection));
  }

  /**
   * Rotates a lifted area of the Free-Form Select tool by 90 or 270
   * degrees.
   *
   * Measured in Windows 95 Paint, also after a move: the whole box is
   * turned, with the secondary color in every pixel outside of the area,
   * and lies where getFlipRotatedBox() puts it. The selected pixels are not
   * turned with it, see getTurnedAreaMask(): where they are, the turned
   * pixels show, elsewhere the picture below. An area that lies in the
   * picture is lifted first, and its box is cut at the picture's edge, read
   * at the left and the upper edge. The pixels outside of the area have the
   * secondary color of the moment the area was lifted, see liftSelection().
   *
   * Measured in Windows 95 Paint: the path is not turned. A stretch of the
   * turned area draws its turned pixels where the path as it was before
   * selects them in the new box, see stretchSelection(), also for areas
   * that are not square and were moved, at 90 and at 270 degrees. Measured
   * as well at 270 degrees: a secondary color chosen between the move and
   * the command leaves the pixels outside the path in the color of the lift
   * (2 of 2).
   */
  private static turnArea(
    drawingContext: DrawingContext,
    result: FlipRotateResult,
  ): void {
    const { context, selection } = drawingContext;
    if (!context || !selection?.pixels || !selection.mask) {
      return;
    }

    selection.mask = getTurnedAreaMask(selection.mask, selection, result);
    selection.pixels = flipRotatePixels(context, selection.pixels, result);
    Object.assign(selection, getFlipRotatedBox(selection, result));
  }

  /**
   * Flips or rotates the whole picture and records that as a step.
   */
  private static changePicture(
    drawingContext: DrawingContext,
    result: FlipRotateResult,
  ): void {
    const { canvas, context, history, previewCanvas } = drawingContext;
    if (!canvas || !context || !previewCanvas || !history) {
      return;
    }

    const pixels = flipRotatePixels(
      context,
      context.getImageData(0, 0, canvas.width, canvas.height),
      result,
    );
    if (turnsByQuarter(result)) {
      canvas.width = previewCanvas.width = pixels.width;
      canvas.height = previewCanvas.height = pixels.height;
    }
    context.putImageData(pixels, 0, 0);
    history.commit();
  }
}

/**
 * Returns the pixels that a box only selected keeps from before Image >
 * Flip/Rotate, see Selection.before: those before the command, and after a
 * turn by 180 degrees those of the box flipped horizontally.
 */
export function getStalePixels(
  context: CanvasRenderingContext2D,
  pixels: ImageData,
  result: FlipRotateResult,
): ImageData {
  return result.action === 'rotate' && result.param === 180
    ? flipRotatePixels(context, pixels, { action: 'flip', param: 'horizontal' })
    : pixels;
}

/**
 * Returns the box of the given selection.
 */
function getBox({ x, y, width, height }: Selection): Box {
  return { x, y, width, height };
}
