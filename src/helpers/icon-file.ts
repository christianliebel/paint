/**
 * The number of bytes isIconOrCursorFile() reads.
 */
export const ICON_HEADER_LENGTH = 4;

/**
 * Returns whether the first bytes of a file are those of an icon file
 * (.ico) or a cursor file (.cur): a reserved word of 0 and the type 1 (an
 * icon) or 2 (a cursor), which browsers decode as an image.
 */
export function isIconOrCursorFile(header: Uint8Array): boolean {
  return (
    header.length >= ICON_HEADER_LENGTH &&
    header[0] === 0 &&
    header[1] === 0 &&
    (header[2] === 1 || header[2] === 2) &&
    header[3] === 0
  );
}
