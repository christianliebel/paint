import type { DrawingContext } from '../models/drawing-context';
import { clearCanvas } from './clear-canvas';

/**
 * Gives the picture a new size, as Image > Attributes and the handles next to
 * the picture do. What lies beyond the new size is cut off, and new columns
 * and rows are filled with the secondary color. The preview canvas gets the
 * same size. No step is recorded: the caller does that.
 */
export function resizePicture(
  drawingContext: DrawingContext,
  width: number,
  height: number,
): void {
  const { canvas, previewCanvas, context } = drawingContext;
  if (!canvas || !previewCanvas || !context) {
    return;
  }

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

  canvas.width = previewCanvas.width = width;
  canvas.height = previewCanvas.height = height;

  clearCanvas(drawingContext, false);
  context.putImageData(imageData, 0, 0);
}
