import { encodeBitmap, isBitmapFileName } from './bitmap-file';
import { toBlob } from './to-blob';

/**
 * Gives the file of a picture read before, of the type that the given file
 * name asks for, see isBitmapFileName().
 */
export type PictureFile = (fileName: string) => Promise<Blob>;

/**
 * Reads the picture of the canvas at once and returns the function that
 * makes its file later, when the name of the file is known: a 24-bit bitmap
 * for a name ending in .bmp or .dib, else a PNG. The canvas is copied, so
 * the file gets the picture of now, whatever is drawn afterwards.
 */
export function readPicture(canvas: HTMLCanvasElement): PictureFile {
  const copy = canvas.ownerDocument.createElement('canvas');
  copy.width = canvas.width;
  copy.height = canvas.height;
  const context = copy.getContext('2d');
  if (!context) {
    return () => Promise.reject(new Error('Canvas context not present.'));
  }
  context.drawImage(canvas, 0, 0);

  return async (fileName) => {
    if (!isBitmapFileName(fileName)) {
      return toBlob(copy);
    }

    const pixels = context.getImageData(0, 0, copy.width, copy.height);
    return new Blob([encodeBitmap(pixels)], { type: 'image/bmp' });
  };
}
