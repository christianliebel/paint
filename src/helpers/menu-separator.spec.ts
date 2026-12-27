import { isOnSeparator } from './menu-separator';

describe('isOnSeparator', () => {
  // A separator of 2 rows at 76 and 77 with a room of 3 rows above and 4
  // below, from x 60 to 159.
  const box = {
    left: 60,
    right: 160,
    top: 76,
    bottom: 78,
    marginTop: 3,
    marginBottom: 4,
  };

  test.each([
    ['the line', 100, 76, true],
    ['the first row of the room above', 100, 73, true],
    ['the row above the room', 100, 72, false],
    ['the last row of the room below', 100, 81, true],
    ['the row below the room', 100, 82, false],
    ['the first column', 60, 77, true],
    ['the column left of it', 59, 77, false],
    ['the last column', 159, 77, true],
    ['the column right of it', 160, 77, false],
  ])('%s', (_, x, y, expected) => {
    expect(isOnSeparator(x, y, box)).toBe(expected);
  });
});
