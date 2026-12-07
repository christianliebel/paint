import { getSquareEnd, getStraightEnd } from './constrain-drag';

type Size = [width: number, height: number];

/**
 * Returns where a drag by the given size ends according to the given
 * function, relative to its start.
 */
function constrain(getEnd: typeof getStraightEnd, [width, height]: Size): Size {
  const end = getEnd({ x: 10, y: 5 }, { x: 10 + width, y: 5 + height });
  return [end.x - 10, end.y - 5];
}

// The drags are some of those measured in Windows 95 Paint with the Shift key
// held. The specs of the tools go through all of them.
describe('getStraightEnd', () => {
  test.each<[string, Size, Size]>([
    ['keeps a drag that is horizontal', [12, 0], [12, 0]],
    ['keeps a drag that is diagonal', [-33, -33], [-33, -33]],
    ['drops the shorter side below 22.5 degrees', [29, 12], [29, 0]],
    ['drops the shorter side of a steep drag', [-7, 17], [0, 17]],
    ['makes a diagonal above 22.5 degrees', [70, 29], [49, 49]],
    ['rounds the half of both sides down', [12, 5], [8, 8]],
    ['keeps the directions of the drag', [-25, 40], [-32, 32]],
    ['leaves a drag without a length where it is', [0, 0], [0, 0]],
  ])('%s', (_rule, drag, end) => {
    expect(constrain(getStraightEnd, drag)).toEqual(end);
  });
});

describe('getSquareEnd', () => {
  test.each<[string, Size, Size]>([
    ['keeps a drag that is as wide as high', [7, 7], [7, 7]],
    ['shortens the width to the height', [8, 3], [3, 3]],
    ['shortens the height to the width', [2, -8], [2, -2]],
    ['keeps the directions of the drag', [-8, 7], [-7, 7]],
    ['leaves nothing of a drag without a height', [5, 0], [0, 0]],
  ])('%s', (_rule, drag, end) => {
    expect(constrain(getSquareEnd, drag)).toEqual(end);
  });
});
