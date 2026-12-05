import { isSupportedCanvasSize, showCanvasSizeError } from './canvas-size';
import { clearCanvas } from './clear-canvas';
import { finishDrawing } from './finish-drawing';
import { showMessageBox } from './message-box';
import type { DrawingContext } from '../models/drawing-context';

export async function pasteImage(
  image: HTMLImageElement | ImageBitmap,
  drawingContext: DrawingContext,
): Promise<void> {
  const { canvas, context, previewCanvas, history } = drawingContext;
  if (!canvas || !context || !previewCanvas) {
    return;
  }

  // A shape that is still being drawn, like an open polygon, becomes part of
  // the picture before the image is pasted over it.
  finishDrawing(drawingContext);

  if (image.width > canvas.width || image.height > canvas.height) {
    // TODO: Windows flag in title bar
    const result = await showMessageBox(
      'The image in the clipboard is larger than the bitmap.\nWould you like the bitmap enlarged?',
      'question',
      'Paint',
      'yes-no-cancel',
    );

    // Closing the prompt via its title bar yields no result. As in Windows 95,
    // this cancels the paste, like the Cancel button.
    if (result !== 'yes' && result !== 'no') {
      return;
    }

    if (result === 'yes') {
      const newWidth = Math.max(image.width, canvas.width);
      const newHeight = Math.max(image.height, canvas.height);
      if (!isSupportedCanvasSize(newWidth, newHeight)) {
        await showCanvasSizeError();
        return;
      }

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

      canvas.width = previewCanvas.width = newWidth;
      canvas.height = previewCanvas.height = newHeight;

      clearCanvas(drawingContext, false);
      context.putImageData(imageData, 0, 0);
    }
  }

  context.drawImage(image, 0, 0);
  history?.commit();
}
