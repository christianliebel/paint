import { EraserTool } from './eraser';

describe('EraserTool', () => {
  // Measured in Windows 95 Paint with a click of the eraser. The sizes other
  // than 4, 6, 8 and 10 are set with the plus and the minus key of the numeric
  // keypad.
  test.each([
    [1, 0],
    [4, -2],
    [8, -4],
    [9, -4],
    [12, -6],
    [74, -37],
  ])(
    'covers a square of %i pixels that begins %i pixels from the pointer',
    (size, start) => {
      expect(new EraserTool().getFillRectArgs(20, 30, size)).toEqual([
        20 + start,
        30 + start,
        size,
        size,
      ]);
    },
  );
});
