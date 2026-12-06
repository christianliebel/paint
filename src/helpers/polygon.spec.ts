import {
  getPolygonInterior,
  getPolygonOutline,
  getSolidPolygon,
} from './polygon';
import type { PixelBlock } from './wide-line';

/**
 * Draws the blocks as rows of "#" and "." for the given area.
 */
function draw(
  blocks: PixelBlock[],
  [left, top, width, height]: number[],
): string[] {
  const rows = Array.from({ length: height }, () =>
    new Array<string>(width).fill('.'),
  );
  for (const block of blocks) {
    for (let y = block.y; y < block.y + block.height; y++) {
      for (let x = block.x; x < block.x + block.width; x++) {
        rows[y - top][x - left] = '#';
      }
    }
  }
  return rows.map((row) => row.join(''));
}

const triangle = [
  { x: 0, y: 0 },
  { x: 8, y: 0 },
  { x: 4, y: 4 },
];
// Two triangles that meet in the middle, drawn as one polygon whose sides
// cross each other.
const bowTie = [
  { x: 0, y: 0 },
  { x: 8, y: 4 },
  { x: 8, y: 0 },
  { x: 0, y: 4 },
];

describe('getPolygonOutline', () => {
  test('connects the corners and closes the polygon', () => {
    expect(draw(getPolygonOutline(triangle, 1), [0, 0, 9, 5])).toEqual([
      '#########',
      '.#.....#.',
      '..#...#..',
      '...#.#...',
      '....#....',
    ]);
  });

  test('draws a wider outline with a square pen', () => {
    const square = [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 5, y: 5 },
      { x: 0, y: 5 },
    ];

    expect(draw(getPolygonOutline(square, 3), [-1, -1, 8, 8])).toEqual([
      '########',
      '########',
      '########',
      '###..###',
      '###..###',
      '########',
      '########',
      '########',
    ]);
  });

  test.each([1, 3, 7])(
    'returns nothing for a polygon without corners: line width %i',
    (lineWidth) => {
      expect(getPolygonOutline([], lineWidth)).toEqual([]);
    },
  );
});

describe('getPolygonInterior', () => {
  test('returns the pixels between the sides', () => {
    const diamond = [
      { x: 4, y: 0 },
      { x: 8, y: 4 },
      { x: 4, y: 8 },
      { x: 0, y: 4 },
    ];

    expect(draw(getPolygonInterior(diamond), [0, 0, 9, 9])).toEqual([
      '.........',
      '....#....',
      '...###...',
      '..#####..',
      '.#######.',
      '..#####..',
      '...###...',
      '....#....',
      '.........',
    ]);
  });

  test('leaves out an area that the polygon encloses twice', () => {
    const star = [
      { x: 10, y: 0 },
      { x: 16, y: 19 },
      { x: 0, y: 7 },
      { x: 20, y: 7 },
      { x: 4, y: 19 },
    ];
    const rows = draw(getPolygonInterior(star), [0, 0, 21, 20]);

    // The points of the star are filled, its center is not.
    expect(rows[4][10]).toBe('#');
    expect(rows[8][3]).toBe('#');
    expect(rows[10][10]).toBe('.');
  });

  test('fills both halves of a polygon whose sides cross', () => {
    expect(draw(getPolygonInterior(bowTie), [0, 0, 9, 5])).toEqual([
      '.........',
      '.#.....#.',
      '.###.###.',
      '.#.....#.',
      '.........',
    ]);
  });
});

describe('getSolidPolygon', () => {
  test('surrounds the enclosed area with an outline of two pixels', () => {
    expect(draw(getSolidPolygon(triangle), [-1, -1, 10, 6])).toEqual([
      '##########',
      '##########',
      '##########',
      '.########.',
      '..######..',
      '...####...',
    ]);
  });
});
