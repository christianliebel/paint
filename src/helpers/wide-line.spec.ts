import type { PixelBlock } from './wide-line';
import { getWideLine } from './wide-line';

/**
 * Draws the blocks as rows of "#" and "." for the given area.
 */
function draw(
  blocks: PixelBlock[],
  [left, top, width, height]: number[],
): string[] {
  const rows = Array.from({ length: height }, () => new Array(width).fill('.'));
  for (const block of blocks) {
    for (let y = block.y; y < block.y + block.height; y++) {
      for (let x = block.x; x < block.x + block.width; x++) {
        rows[y - top][x - left] = '#';
      }
    }
  }
  return rows.map((row) => row.join(''));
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

  test('moves a square pen along the same staircase', () => {
    const blocks = getWideLine({ x: 0, y: 0 }, { x: 6, y: 2 }, 3, 'square');

    expect(draw(blocks, [-1, -1, 9, 5])).toEqual([
      '###......',
      '#######..',
      '#########',
      '#########',
      '....#####',
    ]);
  });

  test('returns the square pen itself for a line without length', () => {
    const blocks = getWideLine({ x: 4, y: 4 }, { x: 4, y: 4 }, 2, 'square');

    expect(draw(blocks, [3, 3, 2, 2])).toEqual(['##', '##']);
  });

  test('moves the line with its start', () => {
    expect(drawLine([10, 5], [14, 5], 3, [9, 4, 7, 3])).toEqual(
      drawLine([0, 0], [4, 0], 3, [-1, -1, 7, 3]),
    );
  });
});
