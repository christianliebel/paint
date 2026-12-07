import type { DrawingContext } from '../models/drawing-context';

/**
 * Returns the pixels of an image, the way a selected box holds them that
 * floats above the picture. The picture knows no transparency: where the
 * image is transparent, the pixels are white, like those of a new picture.
 * Returns nothing if the pixels cannot be read.
 */
export function getImagePixels(
  image: HTMLImageElement | ImageBitmap,
  { canvas }: DrawingContext,
): ImageData | undefined {
  // The image is drawn on a canvas of its own size to be read: it may be
  // larger than the picture.
  const scratch = canvas?.ownerDocument.createElement('canvas');
  if (!scratch) {
    return undefined;
  }

  const { width, height } = image;
  scratch.width = width;
  scratch.height = height;
  const context = scratch.getContext('2d');
  if (!context) {
    return undefined;
  }

  context.fillStyle = 'white';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, width, height);
}
