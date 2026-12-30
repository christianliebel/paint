/**
 * The number of bytes isCursorFile() reads.
 */
export const CURSOR_HEADER_LENGTH = 4;

/**
 * Returns whether the first bytes of a file are those of a cursor file
 * (.cur): a reserved word of 0 and the type 2, which browsers decode as an
 * image. An icon file has the type 1.
 */
export function isCursorFile(header: Uint8Array): boolean {
  return (
    header.length >= CURSOR_HEADER_LENGTH &&
    header[0] === 0 &&
    header[1] === 0 &&
    header[2] === 2 &&
    header[3] === 0
  );
}
