import { palette, Picture } from '../testing/picture';
import { colorToRgb } from './color-to-rgb';
import { floodFill } from './flood-fill';

describe('floodFill', () => {
  /**
   * Fills the area of the given pixel with red and returns the picture.
   */
  function fill(rows: string[], x: number, y: number): string[] {
    const picture = new Picture(rows);
    const pixels = picture.getImageData(0, 0, picture.width, picture.height);

    floodFill(pixels, x, y, colorToRgb(palette.r));

    picture.putImageData(pixels, 0, 0);
    return picture.rows;
  }

  test('fills a whole picture of one color', () => {
    expect(fill(['...', '...'], 1, 1)).toEqual(['rrr', 'rrr']);
  });

  test('stops at pixels of another color', () => {
    expect(fill(['.#..', '.#..', '.###'], 2, 0)).toEqual([
      '.#rr',
      '.#rr',
      '.###',
    ]);
  });

  test('only fills pixels of exactly the same color', () => {
    expect(fill(['.s.', 'sss'], 1, 0)).toEqual(['.r.', 'rrr']);
  });

  test('does not reach pixels that only touch at a corner', () => {
    expect(fill(['.#.', '#.#', '.#.'], 1, 1)).toEqual(['.#.', '#r#', '.#.']);
  });

  test('follows an area around corners, in every direction', () => {
    expect(
      fill(
        ['.......', '.#####.', '.#...#.', '.#.#.#.', '.#.###.', '.#.....'],
        3,
        2,
      ),
    ).toEqual([
      'rrrrrrr',
      'r#####r',
      'r#rrr#r',
      'r#r#r#r',
      'r#r###r',
      'r#rrrrr',
    ]);
  });

  test('fills several runs of a row that one run of the next row connects', () => {
    expect(fill(['.#.#.', '.....', '#.#.#'], 0, 0)).toEqual([
      'r#r#r',
      'rrrrr',
      '#r#r#',
    ]);
  });

  test('does not go on in the next row at the end of a row', () => {
    expect(fill(['#.', '.#'], 1, 0)).toEqual(['#r', '.#']);
    expect(fill(['#.', '.#'], 0, 1)).toEqual(['#.', 'r#']);
  });

  test('leaves an area that already has the color', () => {
    expect(fill(['rr.', 'r..'], 0, 0)).toEqual(['rr.', 'r..']);
  });

  test.each([
    [-1, 0],
    [0, -1],
    [3, 0],
    [0, 2],
  ])('fills nothing from the position %i, %i outside the picture', (x, y) => {
    expect(fill(['...', '...'], x, y)).toEqual(['...', '...']);
  });
});
