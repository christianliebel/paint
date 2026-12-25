/**
 * Decodes the image of the blob. The promise is rejected if the blob is not
 * an image the browser can read.
 */
export function getImageFromBlob(
  blob: Blob,
): Promise<ImageBitmap | HTMLImageElement> {
  if ('createImageBitmap' in self) {
    return createImageBitmap(blob);
  }

  return new Promise((res, rej) => {
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(image.src);
      res(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(image.src);
      rej(new Error('The image cannot be decoded.'));
    };
    image.src = URL.createObjectURL(blob);
  });
}
