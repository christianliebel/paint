import type { FlipRotateResult } from '../../elements/dialogs/flip-and-rotate';
import { getCurrentContext } from '../../helpers/current-context';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import {
  flipRotateMask,
  flipRotatePath,
  flipRotatePixels,
  getFlipRotatedBox,
  getCutArea,
  getTurnedAreaMask,
  turnsByQuarter,
} from '../../helpers/flip-rotate';
import { liftSelection } from '../../helpers/selection';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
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
   * rules for the picture, see flipRotatePixels(), and it stays selected and
   * floats until it is let go, see getFlipRotatedBox() for where it lies.
   * The box is lifted off the picture, so the part of its old place that the
   * new box does not cover shows the secondary color; a box that floats
   * already leaves nothing more there. With the transparent option, the
   * pixels of the secondary color are left out, as for any floating box.
   * Several commands on the same box add up.
   *
   * Measured in Windows 95 Paint: Undo takes back everything that was done
   * with the box. A box that was rotated by 90 or 270 degrees where it lay
   * uses two steps for that, the second of which changes nothing to be
   * seen, and a flipped one uses one. A box that was moved uses two steps in
   * Windows 95 Paint, but one in the app, also when it is rotated after the
   * move: the second Undo then takes back the step before.
   *
   * An area of the Free-Form Select tool follows other rules, see
   * changeAreaPicture() and turnArea().
   *
   * Not measured: a flip with the transparent option of a box that has not
   * been moved.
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
    if (selection.mask && !selection.pixels && !turns) {
      FlipRotateAction.changeAreaPicture(drawingContext, result);
      return;
    }

    if (!selection.pixels && turns) {
      // The step that the second Undo takes back: the picture as it is.
      history?.commit();
      if (selection.mask && canvas) {
        Object.assign(selection, getCutArea(selection, canvas));
      }
    }
    liftSelection(drawingContext, false);
    if (!selection.pixels) {
      return;
    }

    if (selection.mask && turns) {
      FlipRotateAction.turnArea(drawingContext, result);
      return;
    }

    // Measured in Windows 95 Paint: Flip horizontal of an area that has
    // been moved mirrors its pixels and the selected pixels together, and
    // outside of them the picture below shows. Not measured: Flip vertical
    // and 180 degrees of a moved area, which change it by the same rule,
    // and how the area is stretched afterwards: its path is mirrored with
    // it.
    if (selection.mask) {
      selection.mask = flipRotateMask(selection.mask, selection, result);
    }
    if (selection.path) {
      selection.path = flipRotatePath(selection.path, result);
    }
    selection.pixels = flipRotatePixels(context, selection.pixels, result);
    Object.assign(selection, getFlipRotatedBox(selection, result));
  }

  /**
   * Flips an area of the Free-Form Select tool that lies in the picture, or
   * turns it by 180 degrees, and records that as a step.
   *
   * Measured in Windows 95 Paint: the picture changes within the whole box
   * of the area, also outside of its path, and no secondary color shows.
   * The area stays selected as it was, with its path neither mirrored nor
   * turned, and still lies in the picture: a move afterwards lifts the
   * pixels of the changed picture within the path, and leaves the secondary
   * color exactly where the path is. Undo takes back the command as a step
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

    // The path of an area begins inside of the picture, so the box always
    // has a part there.
    const { x, y, width, height } = getCutArea(selection, canvas);
    const pixels = context.getImageData(x, y, width, height);
    context.putImageData(flipRotatePixels(context, pixels, result), x, y);
    history?.commit();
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
   * Not measured: 270 degrees of a box that is not square after a move, a
   * secondary color chosen between the move and the command, and how an
   * area that was turned is stretched afterwards. For that, its path is
   * kept at 90 degrees and turned by 180 degrees at 270, as the selected
   * pixels are.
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
    if (selection.path && result.action === 'rotate' && result.param === 270) {
      selection.path = flipRotatePath(selection.path, {
        action: 'rotate',
        param: 180,
      });
    }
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
