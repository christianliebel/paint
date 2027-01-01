const PNG_EXTENSION = /\.png$/i;
const OTHER_IMAGE_EXTENSION =
  /\.(apng|avif|bmp|dib|gif|ico|jfif|jpe|jpe?g|svg|tiff?|webp)$/i;

export function isPngFileName(fileName: string): boolean {
  return PNG_EXTENSION.test(fileName);
}

/**
 * Returns the file name that Save As suggests: a PNG file name, as PNG is
 * the application's own type, replacing the extension of another image
 * format if there is one. Also an opened bitmap is offered as PNG; the
 * 24-bit bitmap is the second type of the file dialog.
 */
export function getPngFileName(fileName: string): string {
  if (isPngFileName(fileName)) {
    return fileName;
  }

  return `${fileName.replace(OTHER_IMAGE_EXTENSION, '')}.png`;
}
