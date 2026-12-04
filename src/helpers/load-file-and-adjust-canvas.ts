import type { DrawingContext } from '../models/drawing-context';
import { isSupportedCanvasSize, showCanvasSizeError } from './canvas-size';
import { getImageFromBlob } from './get-image-from-blob';
import { PNG_SIZE_HEADER_LENGTH, readPngSize } from './png-size';

export async function loadFileAndAdjustCanvas(
  file: File,
  { canvas, previewCanvas, context }: DrawingContext,
): Promise<void> {
  // A PNG file declares its size in the header. Checking it first rejects an
  // oversized image without decoding it, and also when the browser refuses to
  // decode an image of that size.
  const header = await file.slice(0, PNG_SIZE_HEADER_LENGTH).arrayBuffer();
  const declaredSize = readPngSize(new Uint8Array(header));
  if (
    declaredSize &&
    !isSupportedCanvasSize(declaredSize.width, declaredSize.height)
  ) {
    await rejectCanvasSize();
  }

  const image = await getImageFromBlob(file);
  if (!isSupportedCanvasSize(image.width, image.height)) {
    if ('close' in image) {
      image.close();
    }

    await rejectCanvasSize();
  }

  if (canvas && previewCanvas && context) {
    canvas.width = previewCanvas.width = image.width;
    canvas.height = previewCanvas.height = image.height;
    context.fillStyle = 'white';
    context.fillRect(0, 0, image.width, image.height);
    context.drawImage(image, 0, 0);
  }
}

async function rejectCanvasSize(): Promise<never> {
  await showCanvasSizeError();
  throw new Error('The image exceeds the supported bitmap size.');
}
