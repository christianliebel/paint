import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import { Picture } from '../testing/picture';
import { setSolidFillStyle } from './pattern-fill';
import {
  drawPathLine,
  getFreeFormSelection,
  getPathLine,
  getPathLineColor,
} from './free-form';

jest.mock('./pattern-fill', () => {
  const actual =
    jest.requireActual<typeof import('./pattern-fill')>('./pattern-fill');
  return { ...actual, setSolidFillStyle: jest.fn(actual.setSolidFillStyle) };
});

/**
 * Returns the selected pixels of the area of a path as rows of its box: "#"
 * for a selected pixel, "." for one that is not.
 */
function getAreaRows(corners: Point[]): string[] {
  const { width, height, mask } = getFreeFormSelection(corners);
  return Array.from({ length: height }, (_, row) =>
    [...(mask ?? []).slice(row * width, (row + 1) * width)]
      .map((isSelected) => (isSelected ? '#' : '.'))
      .join(''),
  );
}

function toPoints(...pairs: [number, number][]): Point[] {
  return pairs.map(([x, y]) => ({ x, y }));
}

describe('getFreeFormSelection', () => {
  // Measured in Windows 95: the box of the frame is the box of the corners
  // made one pixel larger on every side, and a path around one pixel
  // selects that pixel.
  test('selects one pixel with a path around it', () => {
    const corners = toPoints([3, 5], [4, 5], [4, 6], [3, 6]);

    expect(getFreeFormSelection(corners)).toMatchObject({
      x: 2,
      y: 4,
      width: 4,
      height: 4,
    });
    expect(getAreaRows(corners)).toEqual(['....', '.#..', '....', '....']);
  });

  // Measured in Windows 95: the pixels under the right and the lower sides
  // are not selected.
  test('selects 20 by 20 pixels with a square path from (0, 0) to (20, 20)', () => {
    const rows = getAreaRows(toPoints([0, 0], [20, 0], [20, 20], [0, 20]));

    expect(rows).toEqual([
      '.'.repeat(23),
      ...new Array<string>(20).fill(`.${'#'.repeat(20)}..`),
      '.'.repeat(23),
      '.'.repeat(23),
    ]);
  });

  // Measured in Windows 95: an area that the path encloses twice is not
  // selected.
  test.each<[string, Point[], string[]]>([
    [
      'twice around a square',
      toPoints([1, 1], [3, 1], [3, 3], [1, 3], [1, 1], [3, 1], [3, 3], [1, 3]),
      ['.....', '.....', '.....', '.....', '.....'],
    ],
    [
      'a square inside a square',
      toPoints(
        [1, 1],
        [5, 1],
        [5, 5],
        [1, 5],
        [1, 1],
        [2, 2],
        [4, 2],
        [4, 4],
        [2, 4],
        [2, 2],
      ),
      [
        '.......',
        '.####..',
        '.#..#..',
        '.#..#..',
        '.####..',
        '.......',
        '.......',
      ],
    ],
  ])('selects nothing that is enclosed twice: %s', (_path, corners, rows) => {
    expect(getAreaRows(corners)).toEqual(rows);
  });

  // Measured in Windows 95: such a path still gets a frame.
  test.each<[string, Point[]]>([
    ['a click', toPoints([4, 4])],
    ['two corners', toPoints([4, 4], [9, 7])],
    ['corners on one line, there and back', toPoints([4, 4], [9, 4], [6, 4])],
  ])('selects no pixel with %s', (_path, corners) => {
    const { mask } = getFreeFormSelection(corners);

    expect(mask?.every((isSelected) => !isSelected)).toBe(true);
  });

  // Measured in Windows 95: the corners enclose nothing, but every side is
  // rounded to whole pixels by itself. The two sides that meet at the
  // corner in the middle do not lie everywhere where the side lies that
  // closes the path, and the pixels between them are selected.
  test.each<[string, Point[], string[]]>([
    [
      'falls by 2 pixels over 6',
      toPoints([0, 0], [6, 2], [12, 4]),
      ['.......#.......'],
    ],
    [
      'falls by 1 pixel over 6',
      toPoints([0, 0], [6, 1], [12, 2]),
      ['.......##......'],
    ],
    [
      'falls by 2 pixels over 6 to the left',
      toPoints([0, 0], [-6, 2], [-12, 4]),
      ['......#........'],
    ],
  ])(
    'selects pixels with three corners on a line that %s',
    (_line, corners, rows) => {
      const selected = getAreaRows(corners).filter((row) => row.includes('#'));

      expect(selected).toEqual(rows);
    },
  );

  // Measured in Windows 95: here, the sides lie where the closing side lies.
  test.each<[string, Point[]]>([
    ['falls by 1 pixel over 2', toPoints([0, 0], [2, 1], [4, 2])],
    ['falls by 6 pixels over 8', toPoints([0, 0], [8, 6], [16, 12])],
    ['falls by 6 pixels over 2', toPoints([0, 0], [2, 6], [4, 12])],
  ])('selects no pixel with three corners on a line that %s', (_, corners) => {
    expect(getAreaRows(corners).join('')).not.toContain('#');
  });
});

describe('getPathLine', () => {
  // Measured in Windows 95: a pen of two by two pixels whose lower right
  // pixel is the pointer's.
  test('moves a pen of two by two pixels along the line', () => {
    expect(getPathLine({ x: 2, y: 2 }, { x: 5, y: 2 })).toEqual([
      { x: 1, y: 1, width: 5, height: 1 },
      { x: 1, y: 2, width: 5, height: 1 },
    ]);
  });
});

describe('getPathLineColor', () => {
  // Not measured: colors that the color box does not offer.
  test.each<[string, [number, number, number], string]>([
    ['almost white', [250, 250, 250], '#808080'],
    ['almost black', [10, 0, 5], '#ffffff'],
    ['dark red', [120, 0, 0], '#00ffff'],
  ])(
    'takes the color of the nearest color of the table for %s',
    (_name, [r, g, b], color) => {
      expect(getPathLineColor(r, g, b)).toBe(color);
    },
  );

  // Measured in Windows 95 Paint, in black and white: the line is black over
  // white and white over black.
  test.each<[[number, number, number], string]>([
    [[255, 255, 255], '#000000'],
    [[0, 0, 0], '#ffffff'],
  ])('in black and white, over %p is %s', ([r, g, b], color) => {
    expect(getPathLineColor(r, g, b, true)).toBe(color);
  });

  // Not measured: other colors in black and white, as in a file of one bit.
  test.each<[number, number, number]>([
    [0, 0, 255],
    [128, 128, 128],
  ])(
    'keeps the color of the table over %i, %i, %i in black and white',
    (r, g, b) => {
      expect(getPathLineColor(r, g, b, true)).toBe(getPathLineColor(r, g, b));
    },
  );
});

describe('drawPathLine', () => {
  test('leaves out what lies outside of the picture', () => {
    const picture = new Picture(['....', '....', '....']);
    const preview = new Picture(['    ', '    ', '    ']);
    const drawingContext = {
      canvas: picture,
      context: picture,
      previewContext: preview,
    } as unknown as DrawingContext;

    drawPathLine({ x: 0, y: 0 }, { x: 0, y: 2 }, drawingContext);

    // The column left of the picture is left out. Grey is not a color of
    // the palette of the specs.
    expect(preview.rows).toEqual(['?   ', '?   ', '?   ']);
  });

  test('draws the line in the color that the picture under it asks for', () => {
    const picture = new Picture(['##..', '##..']);
    const preview = new Picture(['    ', '    ']);
    const drawingContext = {
      canvas: picture,
      context: picture,
      previewContext: preview,
    } as unknown as DrawingContext;

    drawPathLine({ x: 1, y: 1 }, { x: 3, y: 1 }, drawingContext);

    // White over black, grey over white.
    expect(preview.rows).toEqual(['..??', '..??']);
  });

  // Measured in Windows 95 Paint, in black and white: white over black,
  // black over white. The line keeps its own colors: no patterns.
  test('draws the line in black and white in black and white', () => {
    const picture = new Picture(['##..', '##..']);
    const preview = new Picture(['    ', '    ']);
    const drawingContext = {
      canvas: picture,
      context: picture,
      previewContext: preview,
      blackAndWhite: true,
    } as unknown as DrawingContext;

    drawPathLine({ x: 1, y: 1 }, { x: 3, y: 1 }, drawingContext);

    expect(preview.rows).toEqual(['..##', '..##']);
    expect(setSolidFillStyle).toHaveBeenCalledWith(preview, '#000000');
  });
});
