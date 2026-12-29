/**
 * The number of bytes at the start of a file that isBlackAndWhiteBitmap()
 * reads.
 */
export const BITMAP_HEADER_LENGTH = 30;

/**
 * Returns whether the bytes are the start of a bitmap (BMP) file with one
 * bit for every pixel: a picture that opens in black and white.
 *
 * Measured in Windows 95 Paint: opening a file of one bit (setup.bmp,
 * circles.bmp) turns black and white on; opening one of 4 bits
 * (bubbles.bmp) or 8 bits (ct1.bmp) turns it off.
 */
export function isBlackAndWhiteBitmap(header: Uint8Array): boolean {
  if (
    header.length < BITMAP_HEADER_LENGTH ||
    header[0] !== 0x42 ||
    header[1] !== 0x4d
  ) {
    return false;
  }

  const view = new DataView(header.buffer, header.byteOffset, header.length);
  // The header of the picture starts at byte 14 with its own size; the
  // size of the old header of OS/2 keeps the number of bits elsewhere.
  const infoSize = view.getUint32(14, true);
  const bitCount =
    infoSize === 12 ? view.getUint16(24, true) : view.getUint16(28, true);
  return bitCount === 1;
}

const BITMAP_FILE_NAME = /\.(bmp|dib)$/i;

/**
 * Returns whether a file of the given name is written as a bitmap (BMP)
 * file: one whose name ends in .bmp or .dib, in any case. The application
 * writes every other name as PNG, its own type: also a name of another
 * image type typed into the file dialog, such as x.jpg or x.gif, gets the
 * bytes of a PNG, as before (the application's own rule). Only the last
 * extension counts: "a.png.bmp" is a bitmap, "a.bmp.png" is not.
 */
export function isBitmapFileName(fileName: string): boolean {
  return BITMAP_FILE_NAME.test(fileName);
}

/** The pixels of a picture, four bytes each: red, green, blue, alpha. */
export interface BitmapPixels {
  readonly width: number;
  readonly height: number;
  readonly data: ArrayLike<number>;
}

const FILE_HEADER_LENGTH = 14;
const INFO_HEADER_LENGTH = 40;

/**
 * Returns a 24-bit bitmap (BMP) file of the pixels.
 *
 * Measured in Windows 95 Paint (Save As "24-bit Bitmap" of a picture of 64
 * colours, two files): a file header of 14 bytes, a BITMAPINFOHEADER of 40
 * bytes, no colour table, the pixels right after it, the bottom row first,
 * each pixel blue, green, red, every row padded with zeros to 4 bytes, no
 * compression. Planes 1, compression 0, the image size is the number of the
 * pixel bytes, 3790 pixels per metre horizontally and 3800 vertically,
 * colours used 0, colours important 0, reserved 0. Every pixel is kept
 * exactly as on the screen.
 *
 * The alpha byte is left out: the pixels of the picture are opaque.
 */
export function encodeBitmap({
  width,
  height,
  data,
}: BitmapPixels): Uint8Array<ArrayBuffer> {
  const rowLength = Math.ceil((width * 3) / 4) * 4;
  const imageSize = rowLength * height;
  const offset = FILE_HEADER_LENGTH + INFO_HEADER_LENGTH;
  const bytes = new Uint8Array(offset + imageSize);
  const view = new DataView(bytes.buffer);

  bytes.set([0x42, 0x4d]);
  view.setUint32(2, bytes.length, true);
  // Bytes 6 to 9 are reserved and stay 0.
  view.setUint32(10, offset, true);

  view.setUint32(14, INFO_HEADER_LENGTH, true);
  view.setInt32(18, width, true);
  // A positive height: the bottom row comes first.
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  // Compression (30) stays 0.
  view.setUint32(34, imageSize, true);
  view.setInt32(38, 3790, true);
  view.setInt32(42, 3800, true);
  // Colours used (46) and colours important (50) stay 0.

  for (let y = 0; y < height; y++) {
    const row = offset + (height - 1 - y) * rowLength;
    for (let x = 0; x < width; x++) {
      const source = (y * width + x) * 4;
      const target = row + x * 3;
      bytes[target] = data[source + 2];
      bytes[target + 1] = data[source + 1];
      bytes[target + 2] = data[source];
    }
  }
  return bytes;
}
