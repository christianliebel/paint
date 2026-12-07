import type { StrokeLock } from './stroke-lock';
import { followStrokeLock, getStrokeLock } from './stroke-lock';

type Position = [x: number, y: number];

// The moves are some of those measured in Windows 95 Paint with the Pencil
// and the Shift key held. The spec of the Pencil goes through all of them.
describe('getStrokeLock', () => {
  test.each<[StrokeLock, string, Position]>([
    ['horizontal', 'has only moved sideways', [6, 0]],
    ['vertical', 'has only moved down', [0, 10]],
    ['falling', 'has moved to the lower right, however flat', [10, 1]],
    ['falling', 'has moved to the upper left', [-10, -1]],
    ['rising', 'has moved to the upper right', [8, -8]],
    ['rising', 'has moved to the lower left, however steep', [-1, 10]],
  ])('is %s if the pointer %s', (lock, _move, [x, y]) => {
    expect(getStrokeLock({ x: 20, y: 30 }, { x: 20 + x, y: 30 + y })).toBe(
      lock,
    );
  });
});

describe('followStrokeLock', () => {
  test.each<[StrokeLock, string, Position, Position, Position]>([
    ['horizontal', 'follows the pointer sideways', [6, 0], [-4, 2], [-4, 0]],
    ['vertical', 'follows the pointer up and down', [0, 6], [2, -4], [0, -4]],
    ['falling', 'advances by the smaller distance', [2, 2], [10, 12], [10, 10]],
    ['falling', 'goes right for a pointer above', [1, 1], [9, -5], [7, 7]],
    ['falling', 'goes right for a pointer below', [1, 1], [-9, 3], [3, 3]],
    ['falling', 'goes left for the upper left', [1, 1], [-5, -9], [-5, -5]],
    ['falling', 'stays for a pointer beside it', [1, 1], [-1, 1], [1, 1]],
    ['rising', 'goes right for a pointer below', [1, -1], [9, 9], [9, -9]],
    ['rising', 'goes right for a pointer above', [1, -1], [-9, -3], [3, -3]],
    ['rising', 'goes left for the lower left', [1, -1], [-9, 9], [-9, 9]],
  ])('%s: %s', (lock, _rule, reached, pointer, target) => {
    expect(
      followStrokeLock(
        lock,
        { x: reached[0], y: reached[1] },
        { x: pointer[0], y: pointer[1] },
      ),
    ).toEqual({ x: target[0], y: target[1] });
  });
});
