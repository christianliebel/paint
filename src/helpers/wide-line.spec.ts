import type { PixelBlock } from './wide-line';
import { getWideLine, getWideOutline } from './wide-line';

/**
 * Draws the part of the blocks that lies in the given area as rows of "#" and
 * ".".
 */
function draw(
  blocks: PixelBlock[],
  [left, top, width, height]: number[],
): string[] {
  const isPainted = (x: number, y: number): boolean =>
    blocks.some(
      (block) =>
        x >= block.x &&
        x < block.x + block.width &&
        y >= block.y &&
        y < block.y + block.height,
    );
  return Array.from({ length: height }, (_row, y) =>
    Array.from({ length: width }, (_pixel, x) =>
      isPainted(left + x, top + y) ? '#' : '.',
    ).join(''),
  );
}

function drawLine(
  from: number[],
  to: number[],
  lineWidth: number,
  area: number[],
): string[] {
  return draw(
    getWideLine({ x: from[0], y: from[1] }, { x: to[0], y: to[1] }, lineWidth),
    area,
  );
}

describe('getWideLine', () => {
  test.each<[number, number[], string[]]>([
    [2, [-1, -1, 2, 2], ['##', '##']],
    [3, [-1, -1, 3, 3], ['.#.', '###', '.#.']],
    [4, [-2, -2, 4, 4], ['.##.', '####', '####', '.##.']],
    [5, [-2, -2, 5, 5], ['.###.', '#####', '#####', '#####', '.###.']],
    [
      6,
      [-3, -3, 6, 6],
      ['..##..', '.####.', '######', '######', '.####.', '..##..'],
    ],
  ])(
    'returns the dot of the pen for a line without length: line width %i',
    (lineWidth, area, dot) => {
      expect(drawLine([0, 0], [0, 0], lineWidth, area)).toEqual(dot);
    },
  );

  // These drawings are what Windows 95 Paint draws for the same drags.
  test.each<[string, number[], number, number[], string[]]>([
    [
      'a horizontal line',
      [4, 0],
      3,
      [-1, -1, 7, 3],
      ['.#####.', '#######', '.#####.'],
    ],
    [
      'a vertical line',
      [0, 3],
      2,
      [-1, -1, 2, 5],
      ['##', '##', '##', '##', '##'],
    ],
    [
      'a flat line',
      [6, 2],
      3,
      [-1, -1, 9, 5],
      ['.#.......', '######...', '.#######.', '.########', '.....###.'],
    ],
    [
      'a flat line with an even line width',
      [5, 2],
      4,
      [-2, -2, 9, 6],
      [
        '.##......',
        '######...',
        '########.',
        '.########',
        '.########',
        '....####.',
      ],
    ],
    [
      'a steep line',
      [2, 6],
      3,
      [-1, -1, 5, 9],
      [
        '.#...',
        '###..',
        '###..',
        '####.',
        '.###.',
        '.###.',
        '.####',
        '..###',
        '...#.',
      ],
    ],
    [
      'a diagonal line',
      [3, 3],
      2,
      [-1, -1, 5, 5],
      ['##...', '##...', '.##..', '..###', '...##'],
    ],
    [
      'a line that leans to the left',
      [-2, 6],
      2,
      [-3, -1, 4, 8],
      ['..##', '..##', '..##', '.##.', '.##.', '.##.', '##..', '##..'],
    ],
  ])('returns %s', (_line, to, lineWidth, area, rows) => {
    expect(drawLine([0, 0], to, lineWidth, area)).toEqual(rows);
  });

  test.each<[string, number[], number[]]>([
    ['to the bottom right', [3, 2], [10, 6]],
    ['to the top left', [10, 6], [3, 2]],
    ['to the bottom left', [10, 2], [3, 6]],
    ['to the top right', [3, 6], [10, 2]],
  ])(
    'returns the same pixels for a line drawn %s as for its reverse',
    (_direction, start, end) => {
      const area = [0, 0, 14, 9];

      expect(drawLine(start, end, 4, area)).toEqual(
        drawLine(end, start, 4, area),
      );
    },
  );

  // What Windows 95 draws around the step of two lines that are almost
  // vertical and differ by one pixel in height. For the second one, it takes
  // the corner of the pen above the one that lies furthest out: the row in
  // which the line moves sideways stays as wide as the others.
  test.each<[number, string[]]>([
    [30, ['#####.', '#####.', '######', '.#####', '.#####']],
    [31, ['#####.', '#####.', '#####.', '.#####', '.#####']],
  ])(
    'picks the corners of the round pen like Windows 95: height %i',
    (height, rows) => {
      expect(drawLine([0, 0], [1, height], 5, [-2, 13, 6, 5])).toEqual(rows);
    },
  );

  test('picks the corners of the square pen exactly', () => {
    const blocks = getWideOutline(
      [
        { x: 0, y: 0 },
        { x: 1, y: 31 },
      ],
      5,
    );

    expect(draw(blocks, [-2, 13, 6, 5])).toEqual([
      '#####.',
      '######',
      '######',
      '######',
      '######',
    ]);
  });

  test('moves a square pen along the same staircase', () => {
    const blocks = getWideOutline(
      [
        { x: 0, y: 0 },
        { x: 6, y: 2 },
      ],
      3,
    );

    expect(draw(blocks, [-1, -1, 9, 5])).toEqual([
      '###......',
      '#######..',
      '#########',
      '#########',
      '....#####',
    ]);
  });

  test('returns the square pen itself for a line without length', () => {
    const blocks = getWideOutline(
      [
        { x: 4, y: 4 },
        { x: 4, y: 4 },
      ],
      2,
    );

    expect(draw(blocks, [3, 3, 2, 2])).toEqual(['##', '##']);
  });

  // These dots are what Windows 95 Paint draws for three clicks of the Curve
  // tool on one pixel.
  test.each<[number, number[], string[]]>([
    [
      6,
      [-3, -3, 6, 6],
      ['..##..', '.####.', '######', '######', '######', '.####.'],
    ],
    [
      7,
      [-4, -4, 7, 7],
      [
        '...##..',
        '..####.',
        '.######',
        '#######',
        '#######',
        '#######',
        '.######',
      ],
    ],
    [
      8,
      [-4, -4, 8, 8],
      [
        '...##...',
        '..####..',
        '.######.',
        '########',
        '########',
        '########',
        '.######.',
        '..####..',
      ],
    ],
    [
      10,
      [-5, -5, 10, 10],
      [
        '....##....',
        '..######..',
        '.########.',
        '.#########',
        '##########',
        '##########',
        '##########',
        '.#########',
        '.########.',
        '..######..',
      ],
    ],
  ])(
    'returns the dot of the pen for outlines of %i pixels',
    (lineWidth, area, dot) => {
      const blocks = getWideOutline(
        [
          { x: 0, y: 0 },
          { x: 0, y: 0 },
        ],
        lineWidth,
      );

      expect(draw(blocks, area)).toEqual(dot);
      expect(draw(blocks, [-9, -9, 18, 18]).join('').split('#')).toHaveLength(
        dot.join('').split('#').length,
      );
    },
  );

  // These drawings are what Windows 95 Paint draws for straight pieces of
  // curves with the same ends.
  test.each<[number, number[], number[], string[]]>([
    [
      6,
      [9, 3],
      [-3, -3, 15, 9],
      [
        '..##...........',
        '.#######.......',
        '###########....',
        '#############..',
        '##############.',
        '.##############',
        '..#############',
        '......#########',
        '.........#####.',
      ],
    ],
    [
      7,
      [3, 6],
      [-4, -4, 10, 13],
      [
        '...##.....',
        '..####....',
        '.######...',
        '#######...',
        '########..',
        '########..',
        '.########.',
        '.########.',
        '..########',
        '..########',
        '...#######',
        '...#######',
        '....######',
      ],
    ],
    [
      8,
      [9, -3],
      [-4, -7, 17, 11],
      [
        '............##...',
        '........#######..',
        '.....###########.',
        '...##############',
        '..###############',
        '.################',
        '################.',
        '###############..',
        '##############...',
        '.#########.......',
        '..#####..........',
      ],
    ],
    [
      10,
      [6, 3],
      [-5, -5, 16, 13],
      [
        '....##..........',
        '..######........',
        '.#########......',
        '.###########....',
        '##############..',
        '###############.',
        '################',
        '.###############',
        '.###############',
        '..##############',
        '....############',
        '......#########.',
        '........######..',
      ],
    ],
  ])(
    'draws an outline of %i pixels to %j like Windows 95',
    (lineWidth, [x, y], area, rows) => {
      const blocks = getWideOutline(
        [
          { x: 0, y: 0 },
          { x, y },
        ],
        lineWidth,
      );

      expect(draw(blocks, area)).toEqual(rows);
    },
  );

  // Measured in Windows 95: up to a line that is half as high as wide, the
  // sides of the line begin at the corners next to the top and the bottom of
  // the pen. A steeper line takes the next corners, which makes it thinner.
  // The numbers are the pixels Windows 95 paints in the columns 28 to 32.
  test.each([
    [27, 44],
    [30, 45],
    [33, 41],
  ])(
    'changes the corners of the many-cornered pen at the slope 1/2: 60 by %i',
    (dy, pixels) => {
      const blocks = getWideOutline(
        [
          { x: 0, y: 0 },
          { x: 60, y: dy },
        ],
        8,
      );

      const painted = draw(blocks, [28, -10, 5, 60]).join('');

      expect(painted.split('#')).toHaveLength(pixels + 1);
    },
  );

  // Measured in Windows 95 with a pen of 9 pixels: the lower end of a line
  // from (0, 14) to (32, 38) has a pixel that the same corner of a triangle
  // lacks, because the other side of the triangle would not paint it.
  test('paints only what both pieces leave where two pieces of an outline meet', () => {
    const [top, corner, left] = [
      { x: 20, y: 0 },
      { x: 32, y: 38 },
      { x: 0, y: 14 },
    ];
    const pixel = [35, 35, 1, 1];

    expect(draw(getWideOutline([left, corner], 9), pixel)).toEqual(['#']);
    expect(draw(getWideOutline([top, corner], 9), pixel)).toEqual(['.']);
    expect(draw(getWideOutline([top, corner, left], 9, true), pixel)).toEqual([
      '.',
    ]);
  });

  test('closes an outline with a piece from its last point to its first', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { x: 20, y: 20 },
    ];
    const area = [-4, -4, 30, 30];
    const count = (blocks: PixelBlock[]): number =>
      draw(blocks, area).join('').split('#').length - 1;

    expect(count(getWideOutline(points, 3, true))).toBeGreaterThan(
      count(getWideOutline(points, 3)),
    );
    expect(draw(getWideOutline(points, 3, true), area)).toEqual(
      draw(getWideOutline([...points, points[0]], 3), area),
    );
  });

  test('moves the line with its start', () => {
    expect(drawLine([10, 5], [14, 5], 3, [9, 4, 7, 3])).toEqual(
      drawLine([0, 0], [4, 0], 3, [-1, -1, 7, 3]),
    );
  });
});
