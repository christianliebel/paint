import type { DrawingContext } from '../models/drawing-context';
import { isSupportedCanvasSize, showCanvasSizeError } from './canvas-size';
import { getImageFromBlob } from './get-image-from-blob';

export async function loadFileAndAdjustCanvas(
  file: File,
  { canvas, previewCanvas, context }: DrawingContext,
): Promise<void> {
  const image = await getImageFromBlob(file);
  if (!isSupportedCanvasSize(image.width, image.height)) {
    if ('close' in image) {
      image.close();
    }

    await showCanvasSizeError();
    throw new Error('The image exceeds the supported bitmap size.');
  }

  if (canvas && previewCanvas && context) {
    canvas.width = previewCanvas.width = image.width;
    canvas.height = previewCanvas.height = image.height;
    context.fillStyle = 'white';
    context.fillRect(0, 0, image.width, image.height);
    context.drawImage(image, 0, 0);
  }
}
