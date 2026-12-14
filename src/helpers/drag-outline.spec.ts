import type { Point } from '../models/point';
import { parseRows, readFixture } from '../testing/fixtures';
import { drawDragOutline, getDragOutline } from './drag-outline';
import { setSolidFillStyle } from './pattern-fill';

jest.mock('./pattern-fill', () => {
  const actual =
    jest.requireActual<typeof import('./pattern-fill')>('./pattern-fill');
  return { ...actual, setSolidFillStyle: jest.fn(actual.setSolidFillStyle) };
});

/**
 * Returns a point given as "<x>,<y>".
 */
function parsePoint(text: string): Point {
  const [x, y] = text.split(',').map(Number);
  return { x, y };
}

/**
 * Outlines measured in Windows 95 Paint while a box for a text was dragged:
 * the press, the pointer, the first pixel of the rows, and the rows, two
 * pixels beyond the box on every side.
 */
const measured = readFixture('win95-drag-outline.txt').map(
  ([press, pointer, corner, rows]): [Point, Point, Point, string[]] => [
    parsePoint(press),
    parsePoint(pointer),
    parsePoint(corner),
    parseRows(rows),
  ],
);

/**
 * Draws the outline as rows of the given size, from the given pixel on.
 */
function draw(
  outline: Point[],
  { x: left, y: top }: Point,
  width: number,
  height: number,
): string[] {
  const rows = Array.from({ length: height }, () => [...'.'.repeat(width)]);
  for (const { x, y } of outline) {
    rows[y - top][x - left] = '#';
  }
  return rows.map((row) => row.join(''));
}

/**
 * Hides the pixels that were not seen in the measured rows.
 */
function maskUnseen(rows: string[], seen: string[]): string[] {
  return rows.map((row, y) =>
    [...row].map((pixel, x) => (seen[y][x] === '?' ? '?' : pixel)).join(''),
  );
}

describe('getDragOutline', () => {
  test.each(measured)(
    'inverts the pixels Windows 95 inverts for a drag from %o to %o',
    (press, pointer, corner, rows) => {
      const drawn = draw(
        getDragOutline(press, pointer),
        corner,
        rows[0].length,
        rows.length,
      );
      expect(maskUnseen(drawn, rows)).toEqual(rows);
    },
  );

  // Measured in Windows 95 Paint from (100, 100): a drag without height or
  // without width inverts a single pixel, the one below its upper left end,
  // and the smallest boxes invert these pixels.
  test.each<[string, Point, [number, number][]]>([
    ['without height', { x: 160, y: 100 }, [[100, 101]]],
    ['without width', { x: 100, y: 140 }, [[100, 101]]],
    [
      'of 2 by 2 pixels',
      { x: 101, y: 101 },
      [
        [100, 101],
        [101, 101],
      ],
    ],
    [
      'of 3 by 3 pixels',
      { x: 102, y: 102 },
      [
        [101, 100],
        [101, 102],
        [102, 101],
        [102, 102],
      ],
    ],
  ])(
    'inverts the pixels Windows 95 inverts for a drag %s',
    (_size, end, pixels) => {
      const start = { x: 100, y: 100 };
      const sort = (points: Point[]): [number, number][] =>
        points
          .map(({ x, y }): [number, number] => [x, y])
          .sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
      expect(sort(getDragOutline(start, end))).toEqual(pixels);
      expect(sort(getDragOutline(end, start))).toEqual(pixels);
    },
  );

  test('shows the same outline whichever corner the drag begins at', () => {
    const sort = (points: Point[]): string[] =>
      points.map(({ x, y }) => `${x},${y}`).sort((a, b) => a.localeCompare(b));
    expect(sort(getDragOutline({ x: 7, y: 30 }, { x: 40, y: 3 }))).toEqual(
      sort(getDragOutline({ x: 40, y: 3 }, { x: 7, y: 30 })),
    );
  });
});

/**
 * A picture of 200 by 150 pixels in which every pixel has another color,
 * (x, y, 7) as red, green and blue, and a preview that records the colors of
 * the pixels it shows.
 */
function createStage(): {
  context: CanvasRenderingContext2D;
  previewContext: CanvasRenderingContext2D;
  preview: Map<string, string>;
} {
  const preview = new Map<string, string>();
  const context = {
    getImageData: (
      left: number,
      top: number,
      width: number,
      height: number,
    ) => ({
      data: Uint8ClampedArray.from(
        Array.from({ length: width * height }, (_, index) => [
          left + (index % width),
          top + Math.floor(index / width),
          7,
          255,
        ]).flat(),
      ),
    }),
  };
  const previewContext = {
    canvas: { width: 200, height: 150 },
    fillStyle: '',
    clearRect: () => preview.clear(),
    fillRect(x: number, y: number) {
      preview.set(`${x},${y}`, this.fillStyle);
    },
  };
  return {
    context: context as unknown as CanvasRenderingContext2D,
    previewContext: previewContext as unknown as CanvasRenderingContext2D,
    preview,
  };
}

/**
 * Returns the pixels of the outline with the inverted colors of the stage's
 * picture.
 */
function getInverted(outline: Point[]): Map<string, string> {
  return new Map(
    outline.map(({ x, y }) => [`${x},${y}`, `rgb(${255 - x} ${255 - y} 248)`]),
  );
}

describe('drawDragOutline', () => {
  // Measured in Windows 95 Paint: the outline inverts the picture under it.
  test.each<[string, Point, Point]>([
    ['down and to the right', { x: 20, y: 30 }, { x: 81, y: 52 }],
    ['up and to the left', { x: 81, y: 52 }, { x: 20, y: 30 }],
  ])('inverts each pixel of the outline of a drag %s', (_way, start, end) => {
    const { context, previewContext, preview } = createStage();

    drawDragOutline(start, end, context, previewContext);

    expect(preview).toEqual(getInverted(getDragOutline(start, end)));
  });

  // Measured in Windows 95 Paint: a drag without height inverts the pixel
  // below its left end, which lies outside of the box.
  test.each<[string, Point, Point]>([
    ['to the right', { x: 100, y: 100 }, { x: 160, y: 100 }],
    ['to the left', { x: 160, y: 100 }, { x: 100, y: 100 }],
  ])('inverts the single pixel of a flat drag %s', (_way, start, end) => {
    const { context, previewContext, preview } = createStage();

    drawDragOutline(start, end, context, previewContext);

    expect(preview).toEqual(getInverted([{ x: 100, y: 101 }]));
  });

  // Measured in Windows 95 Paint, in black and white: the box is dotted in
  // black on white, as in colors: its colors take no patterns.
  test('keeps its own colors in black and white', () => {
    const { context, previewContext } = createStage();

    drawDragOutline(
      { x: 20, y: 30 },
      { x: 81, y: 52 },
      context,
      previewContext,
    );

    expect(setSolidFillStyle).toHaveBeenCalledWith(
      previewContext,
      expect.stringMatching(/^rgb\(/),
    );
  });

  test('shows only the outline of the last move', () => {
    const { context, previewContext, preview } = createStage();
    const start = { x: 20, y: 30 };

    drawDragOutline(start, { x: 81, y: 52 }, context, previewContext);
    drawDragOutline(start, { x: 40, y: 90 }, context, previewContext);

    expect(preview).toEqual(
      getInverted(getDragOutline(start, { x: 40, y: 90 })),
    );
  });

  test('leaves out what lies outside of the picture', () => {
    const { context, previewContext, preview } = createStage();
    const start = { x: 180, y: 140 };
    const end = { x: 220, y: 165 };

    drawDragOutline(start, end, context, previewContext);

    const inside = getDragOutline(start, end).filter(
      ({ x, y }) => x < 200 && y < 150,
    );
    expect(inside.length).toBeGreaterThan(0);
    expect(preview).toEqual(getInverted(inside));
  });
});
