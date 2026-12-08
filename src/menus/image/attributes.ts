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
  async execute(drawingContext: DrawingContext): Promise<void> {
    finishDrawing(drawingContext);

    const { previewCanvas, context } = drawingContext;
    if (!previewCanvas || !context) {
      return;
    }

    const { canvas } = context;
    const result = await showDialog('paint-dialog-attributes', {
      width: canvas.width.toString(),
      height: canvas.height.toString(),
      unit: 'pels',
      color: 'colors',
    });

    if (!result) {
      return;
    }

    const newWidth = parseInt(result.width, 10);
    const newHeight = parseInt(result.height, 10);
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

    resizePicture(drawingContext, newWidth, newHeight);
    drawingContext.history?.commit();
    // The next visit starts with a picture of this size.
    storeCanvasSize({ width: newWidth, height: newHeight });
  }

  private isValidValue(value: number) {
    return isFinite(value) && value > 0;
  }
}
