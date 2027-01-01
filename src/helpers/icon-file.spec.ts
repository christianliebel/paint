import { isIconOrCursorFile } from './icon-file';

describe('isIconOrCursorFile', () => {
  test.each<[string, number[], boolean]>([
    ['a cursor file', [0, 0, 2, 0, 1, 0], true],
    ['an icon file', [0, 0, 1, 0, 1, 0], true],
    ['a file of the type 0', [0, 0, 0, 0, 1, 0], false],
    ['a file of the type 3', [0, 0, 3, 0, 1, 0], false],
    ['a bitmap', [0x42, 0x4d, 0, 0], false],
    ['a PNG file', [0x89, 0x50, 0x4e, 0x47], false],
    ['a file of three bytes', [0, 0, 2], false],
    ['a first byte other than 0', [1, 0, 2, 0], false],
    ['a second byte other than 0', [0, 1, 1, 0], false],
    ['a fourth byte other than 0', [0, 0, 1, 1], false],
  ])('tells %s', (_kind, bytes, expected) => {
    expect(isIconOrCursorFile(new Uint8Array(bytes))).toBe(expected);
  });
});
