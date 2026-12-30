import {
  getStoredAttributesUnit,
  showSize,
  storeAttributesUnit,
  type AttributesUnit,
} from '../../helpers/attributes-units';
import {
  turnBlackAndWhite,
  turnColors,
} from '../../helpers/black-and-white-mode';
import {
  isSupportedCanvasSize,
  showCanvasSizeError,
} from '../../helpers/canvas-size';
import { getCurrentContext } from '../../helpers/current-context';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import { showWarning } from '../../helpers/message-box';
import { resizePicture } from '../../helpers/resize-picture';
import { storeCanvasSize } from '../../helpers/stored-canvas-size';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import { MAGNIFIER } from '../../tools/all';
import type { MenuAction } from '../../models/menu-action';
import type { MessageBoxResult } from '../../elements/dialogs/message-box';

export class AttributesAction implements MenuAction {
  /**
   * The unit the dialog was last left with by OK, once the dialog was
   * opened.
   */
  private unit?: AttributesUnit;

  async execute(drawingContext: DrawingContext): Promise<void> {
    finishDrawing(drawingContext);

    const { previewCanvas, context, element } = drawingContext;
    if (!previewCanvas || !context) {
      return;
    }

    const { canvas } = context;
    this.unit ??= getStoredAttributesUnit();
    const result = await showDialog(element, 'paint-dialog-attributes', {
      fields: showSize(
        { width: canvas.width, height: canvas.height },
        this.unit,
      ),
      color: drawingContext.blackAndWhite ? 'black-and-white' : 'colors',
      keepUnit: (unit) => this.keepUnit(unit),
    });

    if (!result) {
      return;
    }

    this.keepUnit(result.unit);

    const { width: newWidth, height: newHeight } = result;
    const size = await checkSize(element, newWidth, newHeight);
    if (size === 'stop') {
      return;
    }

    const convert =
      result.color === 'black-and-white' && !drawingContext.blackAndWhite;
    const answer = convert ? await askToConvert(element) : undefined;

    // Measured in Windows 95 Paint: OK with the size the picture has changes
    // nothing. No step is recorded, the picture does not count as changed,
    // and the size of the next new picture stays as it was: after a file was
    // opened, that is another size than the one of the picture. A size typed
    // in the same OK as Black and white is applied also when the question is
    // answered with No.
    const hasNewSize = newWidth !== canvas.width || newHeight !== canvas.height;
    if (size === 'apply' && hasNewSize) {
      resizePicture(drawingContext, newWidth, newHeight);
      drawingContext.history?.commit();
      // The next visit starts with a picture of this size.
      storeCanvasSize({ width: newWidth, height: newHeight });
    }

    const current = getCurrentContext(drawingContext);
    // Measured in Windows 95 Paint: OK with a new size while the Magnifier
    // is chosen chooses the tool before it, and no frame of the Magnifier
    // shows (2 of 2, the Pencil came back). Not measured: OK with the size
    // the picture has, and Cancel, which keep the Magnifier here.
    if (size === 'apply' && hasNewSize && current.tool === MAGNIFIER) {
      current.tool = current.previousEditingTool;
    }
    if (answer === 'yes') {
      turnBlackAndWhite(current);
    } else if (result.color === 'colors' && current.blackAndWhite) {
      turnColors(current);
    }
    updateContext(current.element);
  }

  /**
   * Keeps the unit the dialog opens with the next time, also after a reload.
   *
   * Measured in Windows 95 Paint: the unit chosen when OK is pressed is the
   * one the dialog opens with the next time, also after File > New and after
   * a restart, and also when OK brought the message about the size (Inches,
   * width 0) or kept the dialog open with the message about more than five
   * characters. A unit chosen and then cancelled is not kept.
   */
  private keepUnit(unit: AttributesUnit): void {
    this.unit = unit;
    storeAttributesUnit(unit);
  }
}

/**
 * Checks the size of OK in pixels and shows the message about a size that
 * is refused. Returns whether the size is applied, refused while the rest
 * of OK goes on, or whether OK stops there.
 *
 * Measured in Windows 95 Paint: a width or a height of 0, also one read
 * from an empty field or from letters, brings the message "Bitmaps must be
 * greater than one pixel on a side." after the dialog is gone; the picture
 * keeps its size, and the size is remembered as it was read: the next new
 * picture has the size of the screen, which Default gives as well (9 of 9).
 * The colours chosen in the same OK still count: the question about black
 * and white follows the message (2 of 2): Yes converted (1 reading), No
 * converted nothing (1 reading); and Colors turns a picture in black and
 * white back to colours (1 reading).
 *
 * Windows 95 Paint also remembers a negative size, after which no new
 * picture can be made. That is left out: a negative size only brings the
 * message, and OK stops there.
 */
async function checkSize(
  owner: Node | null,
  width: number,
  height: number,
): Promise<'apply' | 'refused' | 'stop'> {
  if (width > 0 && height > 0) {
    if (isSupportedCanvasSize(width, height)) {
      return 'apply';
    }
    await showCanvasSizeError(owner);
    return 'stop';
  }

  await showWarning(owner, 'Bitmaps must be greater than one pixel on a side.');
  if (width < 0 || height < 0) {
    return 'stop';
  }
  // A side of 0 is no size: the next new picture gets the screen's size.
  storeCanvasSize({ width, height });
  return 'refused';
}

/**
 * The width of the question about black and white, in pixels.
 */
const QUESTION_WIDTH = 497;

/**
 * Asks whether the picture is to be converted to black and white, and
 * returns the answer.
 *
 * Measured in Windows 95 Paint: the question comes after OK, with the
 * exclamation icon, Yes (focused) and No, and the close button greyed; it
 * has to be answered, by a button or by Y or N. The frame is 497 pixels
 * wide (from 152 to 648 on a screen of 800 pixels). Where the lines of the
 * text break follows the browser's font, whose letters have other widths.
 * No converts nothing.
 */
function askToConvert(
  owner: Node | null,
): Promise<MessageBoxResult | undefined> {
  return showDialog(owner, 'paint-dialog-message-box', {
    prompt:
      'Converting to black and white cannot be undone.  This action affects ' +
      'the current file and may cause some loss of color information.\n' +
      'Do you want to continue?',
    icon: 'warning',
    title: 'Paint',
    layout: 'yes-no',
    closeDisabled: true,
    width: QUESTION_WIDTH,
  });
}
