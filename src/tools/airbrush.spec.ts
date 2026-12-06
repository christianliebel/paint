import { getSprayArea } from './airbrush';

/**
 * Draws the pixels of the area as rows of "#" and ".".
 */
function draw(size: number): string[] {
  const area = getSprayArea(size);
  const reach = Math.max(...area.map(({ x }) => x));
  return Array.from({ length: 2 * reach + 1 }, (_row, y) =>
    Array.from({ length: 2 * reach + 1 }, (_pixel, x) =>
      area.some((point) => point.x === x - reach && point.y === y - reach)
        ? '#'
        : '.',
    ).join(''),
  );
}

describe('getSprayArea', () => {
  // These areas are what the airbrush of Windows 95 Paint fills when it sprays
  // on one spot for some seconds. The tool box offers the sizes 9, 17 and 25;
  // the others are set with the plus and the minus key of the numeric keypad.
  test.each<[number[], string[]]>([
    [
      [2, 3, 4, 5],
      ['..#..', '.###.', '#####', '.###.', '..#..'],
    ],
    [
      [6, 7],
      [
        '...#...',
        '.#####.',
        '.#####.',
        '#######',
        '.#####.',
        '.#####.',
        '...#...',
      ],
    ],
    [
      [8, 9],
      [
        '....#....',
        '..#####..',
        '.#######.',
        '.#######.',
        '#########',
        '.#######.',
        '.#######.',
        '..#####..',
        '....#....',
      ],
    ],
    [
      [10, 11],
      [
        '.....#.....',
        '..#######..',
        '.#########.',
        '.#########.',
        '.#########.',
        '###########',
        '.#########.',
        '.#########.',
        '.#########.',
        '..#######..',
        '.....#.....',
      ],
    ],
    [
      [17],
      [
        '........#........',
        '.....#######.....',
        '...###########...',
        '..#############..',
        '..#############..',
        '.###############.',
        '.###############.',
        '.###############.',
        '#################',
        '.###############.',
        '.###############.',
        '.###############.',
        '..#############..',
        '..#############..',
        '...###########...',
        '.....#######.....',
        '........#........',
      ],
    ],
  ])('sprays the area of Windows 95 for the sizes %j', (sizes, rows) => {
    for (const size of sizes) {
      expect(draw(size)).toEqual(rows);
    }
  });

  test('sprays up to half the size away from the pointer', () => {
    const area = getSprayArea(25);

    expect(Math.min(...area.map(({ x }) => x))).toBe(-12);
    expect(Math.max(...area.map(({ y }) => y))).toBe(12);
  });
});
