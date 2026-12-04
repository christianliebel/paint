import {
  getEllipseInterior,
  getEllipseOutline,
  getSolidEllipse,
} from './ellipse-spans';
import type { Span } from './ellipse-spans';

/**
 * Draws the given rows into a box of the given width: one string per row,
 * "#" for a pixel that is part of a span and "." for any other pixel.
 */
function draw(rows: Span[][], width: number): string[] {
  return rows.map((spans) => {
    const row = new Array<string>(width).fill('.');
    for (const { left, right } of spans) {
      row.fill('#', left, right + 1);
    }
    return row.join('');
  });
}

describe('getEllipseOutline', () => {
  test.each<[number, number, number, string[]]>([
    [6, 4, 1, ['.####.', '#....#', '#....#', '.####.']],
    [3, 3, 1, ['.#.', '#.#', '.#.']],
    [2, 2, 1, ['##', '##']],
    [
      7,
      6,
      2,
      ['.#####.', '#######', '##...##', '##...##', '#######', '.#####.'],
    ],
    [3, 3, 2, ['...', '###', '...']],
    [5, 5, 3, ['.###.', '#####', '#####', '#####', '.##..']],
  ])(
    'returns the outline of a %i by %i ellipse with line width %i',
    (width, height, lineWidth, expected) => {
      expect(draw(getEllipseOutline(width, height, lineWidth), width)).toEqual(
        expected,
      );
    },
  );

  test('returns the runs of each row from left to right', () => {
    expect(getEllipseOutline(6, 4, 1)).toEqual([
      [{ left: 1, right: 4 }],
      [
        { left: 0, right: 0 },
        { left: 5, right: 5 },
      ],
      [
        { left: 0, right: 0 },
        { left: 5, right: 5 },
      ],
      [{ left: 1, right: 4 }],
    ]);
  });

  test.each<[number, number, number]>([
    [1, 9, 1],
    [9, 1, 1],
    [0, 0, 1],
    [1, 9, 3],
    [9, 1, 3],
  ])(
    'returns nothing for a box of %i by %i with line width %i',
    (width, height, lineWidth) => {
      expect(getEllipseOutline(width, height, lineWidth)).toEqual([]);
    },
  );
});

describe('getEllipseInterior', () => {
  test.each<[number, number, number, string[]]>([
    [6, 4, 1, ['......', '.####.', '.####.', '......']],
    [3, 3, 1, ['...', '.#.', '...']],
    [2, 2, 1, ['..', '..']],
    [
      7,
      6,
      2,
      ['.......', '.......', '..###..', '..###..', '.......', '.......'],
    ],
    [5, 5, 3, ['.....', '.....', '.....', '.....', '.....']],
  ])(
    'returns the area inside a %i by %i ellipse with line width %i',
    (width, height, lineWidth, expected) => {
      expect(draw(getEllipseInterior(width, height, lineWidth), width)).toEqual(
        expected,
      );
    },
  );

  test('returns nothing for a box that is too small', () => {
    expect(getEllipseInterior(1, 9, 1)).toEqual([]);
    expect(getEllipseInterior(1, 9, 3)).toEqual([]);
  });
});

describe('getSolidEllipse', () => {
  test.each<[number, number, string[]]>([
    [6, 4, ['.####.', '######', '######', '.####.']],
    [3, 3, ['...', '###', '...']],
    [4, 3, ['.##.', '####', '....']],
    [5, 5, ['.###.', '#####', '#####', '#####', '.##..']],
    [3, 6, ['...', '###', '###', '###', '##.', '...']],
    [2, 3, ['##', '##', '##']],
  ])('returns a %i by %i ellipse', (width, height, expected) => {
    expect(draw(getSolidEllipse(width, height), width)).toEqual(expected);
  });

  test('mirrors the upper half and the left side of a large ellipse', () => {
    const rows = getSolidEllipse(1234, 778);

    expect(rows).toHaveLength(778);
    expect(rows[388]).toEqual([{ left: 0, right: 1233 }]);
    rows.forEach(([{ left, right }], y) => {
      expect(right).toBe(1233 - left);
      expect(rows[777 - y]).toEqual([{ left, right }]);
    });
  });

  test('returns nothing for a box that is too small', () => {
    expect(getSolidEllipse(1, 9)).toEqual([]);
    expect(getSolidEllipse(9, 1)).toEqual([]);
  });
});
