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
