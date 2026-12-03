const PNG_EXTENSION = /\.png$/i;
const OTHER_IMAGE_EXTENSION =
  /\.(apng|avif|bmp|dib|gif|ico|jfif|jpe?g|svg|tiff?|webp)$/i;

export function isPngFileName(fileName: string): boolean {
  return PNG_EXTENSION.test(fileName);
}

/**
 * Paint only writes PNG files. Returns a file name that says so, replacing
 * the extension of another image format if there is one.
 */
export function getPngFileName(fileName: string): string {
  if (isPngFileName(fileName)) {
    return fileName;
  }

  return `${fileName.replace(OTHER_IMAGE_EXTENSION, '')}.png`;
}
