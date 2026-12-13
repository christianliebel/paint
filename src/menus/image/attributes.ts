import {
  getStoredAttributesUnit,
  showSize,
  storeAttributesUnit,
  type AttributesUnit,
} from '../../helpers/attributes-units';
import {
  isSupportedCanvasSize,
  showCanvasSizeError,
} from '../../helpers/canvas-size';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import { showMessageBox } from '../../helpers/message-box';
import { resizePicture } from '../../helpers/resize-picture';
import { storeCanvasSize } from '../../helpers/stored-canvas-size';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class AttributesAction implements MenuAction {
  /**
   * The unit the dialog was last left with by OK, once the dialog was
   * opened.
   */
  private unit?: AttributesUnit;

  async execute(drawingContext: DrawingContext): Promise<void> {
    finishDrawing(drawingContext);

    const { previewCanvas, context } = drawingContext;
    if (!previewCanvas || !context) {
      return;
    }

    const { canvas } = context;
    this.unit ??= getStoredAttributesUnit();
    const result = await showDialog('paint-dialog-attributes', {
      fields: showSize(
        { width: canvas.width, height: canvas.height },
        this.unit,
      ),
      color: 'colors',
      keepUnit: (unit) => this.keepUnit(unit),
    });

    if (!result) {
      return;
    }

    this.keepUnit(result.unit);

    const { width: newWidth, height: newHeight } = result;
    if (!this.isValidValue(newWidth) || !this.isValidValue(newHeight)) {
      await showMessageBox(
        'Bitmaps must be greater than one pixel on a side.',
        'warning',
        'Paint',
      );
      return;
    }

    if (!isSupportedCanvasSize(newWidth, newHeight)) {
      await showCanvasSizeError();
      return;
    }

    // Measured in Windows 95 Paint: OK with the size the picture has changes
    // nothing. No step is recorded, the picture does not count as changed,
    // and the size of the next new picture stays as it was: after a file was
    // opened, that is another size than the one of the picture.
    if (newWidth === canvas.width && newHeight === canvas.height) {
      return;
    }

    resizePicture(drawingContext, newWidth, newHeight);
    drawingContext.history?.commit();
    // The next visit starts with a picture of this size.
    storeCanvasSize({ width: newWidth, height: newHeight });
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

  private isValidValue(value: number) {
    return isFinite(value) && value > 0;
  }
}
