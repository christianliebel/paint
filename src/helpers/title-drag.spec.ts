import { leavesTitleDragBox } from './title-drag';

describe('leavesTitleDragBox', () => {
  // Measured in Windows 95 Paint, pressed at (115, 65): "<pointer x y>
  // <moves>", single pixels and single moves of 2 or 3 pixels.
  test.each([
    ['116 65', false],
    ['117 65', true],
    ['115 66', false],
    ['115 67', true],
    ['116 66', false],
    ['117 67', true],
    ['114 65', false],
    ['113 65', false],
    ['112 65', true],
    ['115 64', false],
    ['115 63', false],
    ['115 62', true],
    ['114 64', false],
    ['113 63', false],
    ['112 62', true],
    ['115 65', false],
    ['113 66', false],
    ['116 63', false],
    ['117 62', true],
  ])('pointer at "%s" moves the window: %s', (pointer, moves) => {
    const [x, y] = pointer.split(' ').map(Number);
    expect(leavesTitleDragBox({ x: 115, y: 65 }, { x, y })).toBe(moves);
  });

  // The application's own, not measured: a browser's pointer can lie
  // between two pixels.
  test('counts fractions of a pixel as they come', () => {
    expect(leavesTitleDragBox({ x: 10, y: 10 }, { x: 11.5, y: 10 })).toBe(true);
    expect(leavesTitleDragBox({ x: 10, y: 10 }, { x: 8, y: 11 })).toBe(false);
  });
});
