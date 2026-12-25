import type { DrawingContext } from '../models/drawing-context';
import { BITMAP_HEADER_LENGTH, isBlackAndWhiteBitmap } from './bitmap-file';
import { isSupportedCanvasSize, showCanvasSizeError } from './canvas-size';
import { PNG_SIZE_HEADER_LENGTH, readPngSize } from './png-size';
import { readImageFile } from './unreadable-file';

/**
 * Reads the image of the file and replaces the picture by it. The given
 * function is called when the image has been read, right before it takes the
 * place of the picture: whatever is still to be done with the picture as it
 * was has to be done then. Returns whether the file is a bitmap of one bit,
 * see isBlackAndWhiteBitmap(). A file that is not an image is reported to
 * the user and rejected, see readImageFile().
 */
export async function loadFileAndAdjustCanvas(
  file: File,
  { canvas, previewCanvas, context, element }: DrawingContext,
  onBeforeAdjust?: () => void,
): Promise<boolean> {
  // A PNG file declares its size in the header. Checking it first rejects an
  // oversized image without decoding it, and also when the browser refuses to
  // decode an image of that size.
  const header = new Uint8Array(
    await file
      .slice(0, Math.max(PNG_SIZE_HEADER_LENGTH, BITMAP_HEADER_LENGTH))
      .arrayBuffer(),
  );
  const declaredSize = readPngSize(header.subarray(0, PNG_SIZE_HEADER_LENGTH));
  if (
    declaredSize &&
    !isSupportedCanvasSize(declaredSize.width, declaredSize.height)
  ) {
    await rejectCanvasSize(element);
  }

  const image = await readImageFile(file, element);
  if (!isSupportedCanvasSize(image.width, image.height)) {
    if ('close' in image) {
      image.close();
    }

    await rejectCanvasSize(element);
  }

  if (canvas && previewCanvas && context) {
    onBeforeAdjust?.();
    canvas.width = previewCanvas.width = image.width;
    canvas.height = previewCanvas.height = image.height;
    context.fillStyle = 'white';
    context.fillRect(0, 0, image.width, image.height);
    context.drawImage(image, 0, 0);
  }
  return isBlackAndWhiteBitmap(header);
}

async function rejectCanvasSize(owner: Node | null): Promise<never> {
  await showCanvasSizeError(owner);
  throw new Error('The image exceeds the supported bitmap size.');
}
