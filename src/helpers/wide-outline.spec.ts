import { drawBlocks } from '../testing/draw-blocks';
import type { PixelBlock } from './wide-line';
import { getWideOutline } from './wide-outline';

describe('getWideOutline', () => {
  test('picks the corners of the square pen exactly', () => {
    const blocks = getWideOutline(
      [
        { x: 0, y: 0 },
        { x: 1, y: 31 },
      ],
      5,
    );

    expect(drawBlocks(blocks, [-2, 13, 6, 5])).toEqual([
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

    expect(drawBlocks(blocks, [-1, -1, 9, 5])).toEqual([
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

    expect(drawBlocks(blocks, [3, 3, 2, 2])).toEqual(['##', '##']);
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
    [
      13,
      [-7, -7, 13, 13],
      [
        '......##.....',
        '....######...',
        '...########..',
        '..##########.',
        '.###########.',
        '.############',
        '#############',
        '#############',
        '#############',
        '.############',
        '.###########.',
        '..##########.',
        '...########..',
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

      expect(drawBlocks(blocks, area)).toEqual(dot);
      expect(
        drawBlocks(blocks, [-9, -9, 18, 18]).join('').split('#'),
      ).toHaveLength(dot.join('').split('#').length);
    },
  );

  // The numbers of pixels are those of the dots Windows 95 Paint draws. The
  // rounded corners of the widest pens alone would leave them two pixels
  // narrower.
  test.each([
    [15, 167],
    [17, 231],
    [50, 1970],
    [60, 2832],
    [75, 4359],
    [100, 7864],
    [150, 17540],
  ])(
    'returns a dot as wide and as high as the line: %i pixels',
    (lineWidth, pixels) => {
      const blocks = getWideOutline([{ x: 0, y: 0 }], lineWidth);
      const columns = blocks.flatMap(({ x, width }) => [x, x + width]);
      const rows = blocks.map(({ y }) => y);

      expect(Math.max(...columns) - Math.min(...columns)).toBe(lineWidth);
      expect(Math.max(...rows) - Math.min(...rows) + 1).toBe(lineWidth);
      expect(blocks.reduce((sum, { width }) => sum + width, 0)).toBe(pixels);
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

      expect(drawBlocks(blocks, area)).toEqual(rows);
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

      const painted = drawBlocks(blocks, [28, -10, 5, 60]).join('');

      expect(painted.split('#')).toHaveLength(pixels + 1);
    },
  );

  // Measured in Windows 95 with a pen of 9 pixels: the lower end of a line
  // from (0, 14) to (32, 38) has a pixel that the same corner of a triangle
  // lacks. At a free end, the outline leads around the whole pen; at a corner,
  // only on the outer side of the turn.
  test('does not lead around the whole pen where two pieces of an outline meet', () => {
    const [top, corner, left] = [
      { x: 20, y: 0 },
      { x: 32, y: 38 },
      { x: 0, y: 14 },
    ];
    const pixel = [35, 35, 1, 1];

    expect(drawBlocks(getWideOutline([left, corner], 9), pixel)).toEqual(['#']);
    expect(drawBlocks(getWideOutline([top, corner], 9), pixel)).toEqual(['.']);
    expect(
      drawBlocks(getWideOutline([top, corner, left], 9, true), pixel),
    ).toEqual(['.']);
  });

  // Measured in Windows 95 with a pen of 14 pixels, as a part of a polygon:
  // the two pieces take different corners of the pen, and their left sides
  // cross each other shortly before the point where they meet. In the fourth
  // row, that cuts a pixel out of the outline.
  test('has a dent where the inner sides of two pieces cross', () => {
    const blocks = getWideOutline(
      [
        { x: 0, y: 0 },
        { x: 9, y: 15 },
        { x: 17, y: 31 },
      ],
      14,
    );

    expect(drawBlocks(blocks, [-1, 14, 7, 7])).toEqual([
      '.######',
      '..#####',
      '..#####',
      '....###',
      '...####',
      '.....##',
      '.....##',
    ]);
  });

  test.each([2, 5, 6, 9])(
    'returns nothing for an outline without points: line width %i',
    (lineWidth) => {
      expect(getWideOutline([], lineWidth)).toEqual([]);
      expect(getWideOutline([], lineWidth, true)).toEqual([]);
    },
  );

  // Measured in Windows 95 with a pen of 14 pixels: the same triangle, begun
  // at each of its corners. Only where the outline begins and ends does it
  // lead around the whole pen, which adds a pixel in the sixth row.
  test.each<[string, number[][], string]>([
    [
      'the corner shown',
      [
        [30, 142],
        [0, 132],
        [78, 0],
      ],
      '.....####',
    ],
    [
      'the next corner',
      [
        [0, 132],
        [78, 0],
        [30, 142],
      ],
      '......###',
    ],
    [
      'the last corner',
      [
        [78, 0],
        [30, 142],
        [0, 132],
      ],
      '......###',
    ],
  ])(
    'has two ends where a closed outline begins: at %s',
    (_corner, corners, row) => {
      const blocks = getWideOutline(
        corners.map(([x, y]) => ({ x, y })),
        14,
        true,
      );

      expect(drawBlocks(blocks, [21, 143, 9, 8])).toEqual([
        '#########',
        '#########',
        '#########',
        '#########',
        '...######',
        row,
        '.........',
        '.........',
      ]);
    },
  );

  test('closes an outline with a piece from its last point to its first', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { x: 20, y: 20 },
    ];
    const area = [-4, -4, 30, 30];
    const count = (blocks: PixelBlock[]): number =>
      drawBlocks(blocks, area).join('').split('#').length - 1;

    expect(count(getWideOutline(points, 3, true))).toBeGreaterThan(
      count(getWideOutline(points, 3)),
    );
    expect(drawBlocks(getWideOutline(points, 3, true), area)).toEqual(
      drawBlocks(getWideOutline([...points, points[0]], 3), area),
    );
  });
});
