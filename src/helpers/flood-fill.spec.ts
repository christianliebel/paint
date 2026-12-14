import { palette, Picture } from '../testing/picture';
import { getPixelColor, isPatternBlack } from './black-and-white';
import { colorToRgb } from './color-to-rgb';
import { floodFill, floodFillWith } from './flood-fill';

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

describe('floodFillWith', () => {
  /**
   * Returns rows of the pattern of the given level, eight or more.
   */
  function pattern(level: number, size = 8): string[] {
    return [...Array(size).keys()].map((y) =>
      [...Array(size).keys()]
        .map((x) => (isPatternBlack(level, x, y) ? '#' : '.'))
        .join(''),
    );
  }

  /**
   * Fills the area of the given pixel of a picture of the pattern of the
   * level 20 (the grey 82), 16 pixels wide and high, and returns the
   * picture.
   */
  function fill(
    x: number,
    y: number,
    getColor: (x: number, y: number) => { r: number; g: number; b: number },
  ): string[] {
    const picture = new Picture(pattern(20, 16));
    const pixels = picture.getImageData(0, 0, picture.width, picture.height);

    floodFillWith(pixels, x, y, getColor);

    picture.putImageData(pixels, 0, 0);
    return picture.rows;
  }

  // Measured in Windows 95 Paint, in black and white: an area of the
  // pattern of the grey 82 clicked on a black pixel with the grey 212 became
  // the pattern of 212. (Here some black pixels of the first row and the
  // first column have no neighbour that joins them to the others, and stay
  // as they are.)
  test('fills the black pixels of a pattern with another pattern', () => {
    const grey = getPixelColor('#D4D4D4', { blackAndWhite: true });
    const inside = (rows: string[]) => rows.slice(1).map((row) => row.slice(1));
    const rows = fill(5, 3, grey);
    expect(inside(rows)).toEqual(inside(pattern(53, 16)));
  });

  // Measured in Windows 95 Paint: clicked on a white pixel, that pixel alone
  // was filled.
  test('fills a white pixel of a pattern alone', () => {
    const rows = fill(0, 0, () => colorToRgb(palette.r));
    expect(rows[0]).toBe('r#.#.#.#.#.#.#.#');
    expect(rows.slice(1)).toEqual(pattern(20, 16).slice(1));
  });

  test('does nothing outside of the picture', () => {
    expect(fill(16, 0, () => colorToRgb(palette.r))).toEqual(pattern(20, 16));
  });
});
