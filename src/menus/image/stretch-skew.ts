import { getPixelColor } from '../../helpers/black-and-white';
import {
  isSupportedCanvasSize,
  showCanvasSizeError,
} from '../../helpers/canvas-size';
import { getCurrentContext } from '../../helpers/current-context';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import { resizePicture } from '../../helpers/resize-picture';
import { liftSelection, stretchSelection } from '../../helpers/selection';
import { storeCanvasSize } from '../../helpers/stored-canvas-size';
import { stretchPixels } from '../../helpers/stretch';
import {
  getSkewedBox,
  getSkewedSize,
  getSkewGrowth,
  getStretchedSize,
  skewMask,
  skewPixels,
  type StretchSkew,
} from '../../helpers/stretch-skew';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

/**
 * Image > Stretch/Skew: stretches and skews the picture, or the selected box
 * if there is one.
 *
 * Measured in Windows 95 Paint: the stretch comes first, then the skew; both
 * at once give the same picture as the two one after the other. For the
 * picture they are a step each, so Undo takes back the skew first and the
 * stretch with the next Undo. A stretch that leaves the size as it is (30
 * pixels at 97 or 103 %) changes nothing and is no step. A skew is a step
 * even if it moves no row: after 1 degree on a picture of 20 rows, the
 * first Undo changes nothing, and the next one takes back the step before.
 */
export class StretchSkewAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    // The command works on the selected box if there is one, which stays
    // selected. Otherwise the tool first finishes what it is drawing.
    // Measured in Windows 95 Paint: an open polygon becomes part of the
    // picture as it is, and a text that is being typed as a step of its own,
    // as soon as the command is chosen, also if the dialog is cancelled.
    if (!drawingContext.selection) {
      drawingContext.element?.endText?.();
      finishDrawing(drawingContext);
    }

    const result = await showDialog(
      drawingContext.element,
      'paint-dialog-stretch-skew',
    );
    if (!result) {
      return;
    }

    // Every change replaces the drawing context by a copy: the one of now
    // counts after the dialog.
    const current = getCurrentContext(drawingContext);
    if (current.selection) {
      await StretchSkewAction.changeSelection(current, result);
    } else {
      await StretchSkewAction.changePicture(current, result);
    }
    updateContext(current.element);
  }

  /**
   * Measured in Windows 95 Paint: the box is stretched and skewed by the
   * rules for the picture, with the secondary color where no row (column)
   * of a skewed box lies. The stretched box keeps its upper left corner, as
   * when its handles are dragged; the skewed box keeps its middle, as with
   * the plus and the minus key: each side moves by half of what the size
   * changes by, rounded towards 0. The box is lifted off the picture, which
   * shows the secondary color where it was, and it floats like a box that has
   * been moved: Undo takes back everything that was done with it.
   *
   * Measured in Windows 95 Paint: how many steps the call is for a box that
   * did not float depends on the press inside a box before it, the Shift
   * before, see SelectTool.beginMove(), not on what the call does. While it
   * is clear, every call is two steps, as for a move, see lift(): the first
   * Undo gives back the picture before it, the second changes nothing that
   * shows, and the third Repeat gives back the changed box as part of the
   * picture. While it is set, every call is one step: the first Undo gives
   * back the picture before it, the second takes back the step before. Both
   * held for a stretch and a skew in either direction and for a stretch and
   * a skew in one call. A box that floats already, after a move, gets no
   * step of its own; OK with 100 % and 0 degrees changes nothing and is no
   * step.
   *
   * Measured in Windows 95 Paint: an area of the Free-Form Select tool is
   * stretched as its handles stretch it, see stretchSelection(). Skewed, the
   * pixels of its box are skewed, but the area is drawn where it was, see
   * skewMask(). The stretched area draws its white pixels at once when it
   * was stretched vertically, unlike after a horizontal stretch, which
   * leaves out its light pixels. Not measured: a box, which is stretched
   * here as a moved box is drawn, in either direction. An area
   * only selected follows the rule of the box: two steps while the Shift
   * before is clear, one while it is set, read for a horizontal stretch to
   * 200 % and a horizontal skew by 30 degrees. Older readings, a horizontal
   * call of one step and a vertical one of two, fit it; the state of the
   * Shift before in them is inferred from the order in which they ran.
   *
   * Measured in Windows 95 Paint, not built: with the Shift before set,
   * Repeat after the box was let go of and undone gives back the picture
   * with the secondary color where the box was, without the changed pixels:
   * the step holds the picture with the box lifted. Here Repeat gives back
   * the changed box as part of the picture.
   *
   * A box that would get larger than a picture can be stays as it is, with
   * the message that a picture of that size brings up: a browser cannot
   * hold its pixels.
   */
  private static async changeSelection(
    drawingContext: DrawingContext,
    values: StretchSkew,
  ): Promise<void> {
    const { colors, context, selection } = drawingContext;
    if (!selection || !context) {
      return;
    }

    const width = values.stretchHorizontal
      ? getStretchedSize(selection.width, values.percent)
      : selection.width;
    const height = values.stretchHorizontal
      ? selection.height
      : getStretchedSize(selection.height, values.percent);
    if (width !== selection.width || height !== selection.height) {
      if (!(await StretchSkewAction.fits(drawingContext, width, height))) {
        return;
      }
      StretchSkewAction.lift(drawingContext);
      stretchSelection(
        drawingContext,
        { ...selection, width, height },
        { area: values.stretchHorizontal, box: false },
      );
    }

    const { skewHorizontal, degrees } = values;
    const growth = getSkewGrowth(
      skewHorizontal ? selection.height : selection.width,
      degrees,
    );
    const fitsSkewed =
      degrees > 0 &&
      (await StretchSkewAction.fits(
        drawingContext,
        selection.width + (skewHorizontal ? growth : 0),
        selection.height + (skewHorizontal ? 0 : growth),
      ));
    if (!fitsSkewed) {
      return;
    }

    StretchSkewAction.lift(drawingContext);
    if (!selection.pixels) {
      return;
    }

    if (selection.mask) {
      selection.mask = skewMask(
        selection.mask,
        selection,
        skewHorizontal,
        degrees,
      );
    }
    const skewedSize = getSkewedSize(selection.pixels, skewHorizontal, degrees);
    const box = getSkewedBox(selection, skewedSize.width, skewedSize.height);
    // Measured in Windows 95 Paint, in black and white: the wedges of a
    // skewed selection have the pattern from the corner of its skewed box.
    selection.pixels = skewPixels(
      context,
      selection.pixels,
      skewHorizontal,
      degrees,
      getPixelColor(colors.secondary, drawingContext),
    );
    // Measured in Windows 95 Paint: an area that was stretched before draws
    // its white pixels again once it is skewed. Not measured: its other
    // light pixels, and a box, which are drawn again too.
    selection.leftOutLight = undefined;
    Object.assign(selection, box);
  }

  /**
   * Lifts the selected box off the picture, unless it floats already. While
   * the Shift before is clear, see changeSelection(), the picture as it was
   * before is recorded as a step of its own first, so that letting go of the
   * box later is a second one; while it is set, the box is lifted without a
   * step, see Selection.liftedWithoutStep. A stretch and a skew in one call
   * lift the box once.
   *
   * Measured in Windows 95 Paint: a box that lay in the picture, stretched
   * and let go of, leaves two steps: the first Undo gives back the picture
   * before the stretch, the second changes nothing that shows, the third
   * takes back the step before; Repeat gives back that step, then nothing
   * that shows, then the stretched box. The box that the other button has
   * left hidden shows, skewed or stretched, see SelectTool.onDragCancel().
   *
   * Measured in Windows 95 Paint: a second stretch or skew of a box that
   * the first one lifted adds no step: with the Shift before clear, both
   * calls are two steps together, and the third Repeat gives back the box
   * stretched and skewed; with it set, they are one. A stretch of a pasted
   * box adds no step either: the first Undo takes back the paste and the
   * stretch together. See SelectTool.beginMove() for what a lift without a
   * step changes at a press with Ctrl or Shift.
   */
  private static lift(drawingContext: DrawingContext): void {
    const { boxPress, history, selection } = drawingContext;
    const recordsStep = !boxPress.shift;
    const liftsNow = !selection?.pixels;
    if (recordsStep && liftsNow) {
      history?.commit();
    }
    liftSelection(drawingContext, false);
    if (selection) {
      selection.hidden = undefined;
      // Not measured: the command after the trail of an emptied box, which
      // forgets the hole kept, see keepStaleHole().
      selection.staleHole = undefined;
      selection.liftedWithoutStep ||= liftsNow && !recordsStep;
      selection.liftedWithStep ||= liftsNow && recordsStep;
    }
  }

  /**
   * Measured in Windows 95 Paint: the size of the stretched picture is
   * remembered for the next new picture, as a size given with Image >
   * Attributes is. A skew is not: with a stretch and a skew at once, the
   * size after the stretch is remembered (300 by 200 pixels, stretched to
   * 150 % and skewed by 20 degrees, become 523 by 200, and the next new
   * picture has 450 by 200).
   */
  private static async changePicture(
    drawingContext: DrawingContext,
    values: StretchSkew,
  ): Promise<void> {
    const { canvas, colors, context } = drawingContext;
    if (!canvas || !context) {
      return;
    }

    const width = values.stretchHorizontal
      ? getStretchedSize(canvas.width, values.percent)
      : canvas.width;
    const height = values.stretchHorizontal
      ? canvas.height
      : getStretchedSize(canvas.height, values.percent);
    if (width !== canvas.width || height !== canvas.height) {
      if (
        !(await StretchSkewAction.replacePicture(
          drawingContext,
          width,
          height,
          (pixels) =>
            stretchPixels(
              context,
              pixels,
              width,
              height,
              drawingContext.blackAndWhite,
            ),
        ))
      ) {
        return;
      }
      storeCanvasSize({ width, height });
    }

    if (values.degrees > 0) {
      const { skewHorizontal, degrees } = values;
      const background = getPixelColor(colors.secondary, drawingContext);
      const growth = getSkewGrowth(
        skewHorizontal ? canvas.height : canvas.width,
        degrees,
      );
      await StretchSkewAction.replacePicture(
        drawingContext,
        canvas.width + (skewHorizontal ? growth : 0),
        canvas.height + (skewHorizontal ? 0 : growth),
        (pixels) =>
          skewPixels(context, pixels, skewHorizontal, degrees, background),
      );
    }
  }

  /**
   * Returns whether a picture or a box can get the given size, and brings
   * up the message for a picture that is too large if not.
   */
  private static async fits(
    { element }: DrawingContext,
    width: number,
    height: number,
  ): Promise<boolean> {
    if (isSupportedCanvasSize(width, height)) {
      return true;
    }

    await showCanvasSizeError(element);
    return false;
  }

  /**
   * Replaces the picture by what the given function makes of its pixels, a
   * picture of the given size, and records that as a step. Returns whether
   * the picture could get that size: a browser cannot hold every size that
   * Windows 95 can.
   */
  private static async replacePicture(
    drawingContext: DrawingContext,
    width: number,
    height: number,
    change: (pixels: ImageData) => ImageData,
  ): Promise<boolean> {
    const { canvas, context, history } = drawingContext;
    if (!canvas || !context) {
      return false;
    }

    if (!(await StretchSkewAction.fits(drawingContext, width, height))) {
      return false;
    }

    const pixels = change(
      context.getImageData(0, 0, canvas.width, canvas.height),
    );
    resizePicture(drawingContext, pixels.width, pixels.height);
    context.putImageData(pixels, 0, 0);
    history?.commit();
    return true;
  }
}
