export interface ImageSize {
  width: number;
  height: number;
}

/** Number of bytes at the start of a PNG file that contain its size. */
export const PNG_SIZE_HEADER_LENGTH = 24;

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const IHDR_CHUNK_TYPE = [0x49, 0x48, 0x44, 0x52];

/**
 * Reads the size a PNG file declares in its header, so that it is known
 * before the image is decoded. Returns undefined if the bytes are not the
 * start of a PNG file or the declared size is empty.
 */
export function readPngSize(header: Uint8Array): ImageSize | undefined {
  if (
    header.length < PNG_SIZE_HEADER_LENGTH ||
    !startsWith(header, 0, PNG_SIGNATURE) ||
    !startsWith(header, 12, IHDR_CHUNK_TYPE)
  ) {
    return undefined;
  }

  const view = new DataView(header.buffer, header.byteOffset, header.length);
  const width = view.getUint32(16);
  const height = view.getUint32(20);
  return width > 0 && height > 0 ? { width, height } : undefined;
}

function startsWith(
  bytes: Uint8Array,
  offset: number,
  expected: number[],
): boolean {
  return expected.every((byte, index) => bytes[offset + index] === byte);
}
