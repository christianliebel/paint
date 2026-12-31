import { join } from 'node:path';
import {
  color,
  drawPolygon,
  expectToDrawPolygonLikeWindows95,
  fillStyles,
  parseCorners,
  readPolygons,
  rightButtonColor,
  ToolStage,
} from '../testing/win95-shapes';
import { cancelDrag } from '../helpers/cancel-drag';
import { History } from '../helpers/history';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { DragCancelCause, ToolColor } from '../models/tool';
import { Picture } from '../testing/picture';
import { PolygonTool } from './polygon';

const polygons = readPolygons(join(__dirname, '__fixtures__'), [
  'win95-polygon.txt',
]);

// A triangle, drawn with an outline of one pixel and with a filling.
const triangle: [number, number][] = [
  [10, 5],
  [18, 5],
  [14, 9],
];
const outlinedTriangle = [
  '#########',
  '.#.....#.',
  '..#...#..',
  '...#.#...',
  '....#....',
];
const filledTriangle = [
  '#########',
  '.#ooooo#.',
  '..#ooo#..',
  '...#o#...',
  '....#....',
];
// The first two sides of the triangle.
const openTriangle = [
  '#########',
  '.......#.',
  '......#..',
  '.....#...',
  '....#....',
];

/**
 * The open triangle as it shows between two clicks and as Undo leaves its
 * sides: without the end pixel at the last corner.
 */
const leftTriangle = [...openTriangle.slice(0, 4), '.........'];

describe('PolygonTool', () => {
  let clock: { time: number };
  let stage: ToolStage;

  beforeEach(() => {
    clock = { time: 0 };
    stage = new ToolStage(new PolygonTool(() => clock.time));
  });

  const polygon = (): PolygonTool => stage.tool as PolygonTool;

  /**
   * Clicks at the given position after a pause that is longer than a double
   * click allows.
   */
  function click(position: [number, number]): void {
    clock.time += 1000;
    stage.drag(position, position);
  }

  test.each(polygons)(
    'draws like Windows 95: %s, line width %i, corners %s',
    (...polygon) => {
      expectToDrawPolygonLikeWindows95((now) => new PolygonTool(now), polygon);
    },
  );

  // Measured in Windows 95 Paint: each of these polygons, set with the Shift
  // key held, came out like the polygon after it without the key. Every side
  // runs in the nearest of eight directions from the corner before it.
  test.each([
    ['0,10;20,18;30,40', '0,10;20,10;20,40'],
    ['0,10;20,18', '0,10;20,10'],
    ['0,10;22,30;50,34;44,4', '0,10;21,31;50,31;50,4'],
  ])(
    'keeps every side straight while the Shift key is held: %s like %s',
    (corners, straightCorners) => {
      const straight = new ToolStage(new PolygonTool(() => clock.time));
      stage.drawingContext.shiftKey = true;

      drawPolygon(stage, parseCorners(corners), clock);
      drawPolygon(straight, parseCorners(straightCorners), clock);

      expect(stage.context.pixels).toEqual(straight.context.pixels);
      expect(stage.context.pixels.size).toBeGreaterThan(0);
    },
  );

  // Measured in Windows 95 Paint: with Shift held only for the clicks, the
  // dragged side stays as it is and the clicked corner moves.
  test('keeps the side to a clicked corner straight if the Shift key is held for the click', () => {
    const straight = new ToolStage(new PolygonTool(() => clock.time));

    stage.drag([0, 10], [20, 18]);
    stage.drawingContext.shiftKey = true;
    click([30, 40]);
    clock.time += 100;
    stage.drag([30, 40], [30, 40]);
    drawPolygon(straight, parseCorners('0,10;20,18;36,34'), clock);

    expect(stage.context.pixels).toEqual(straight.context.pixels);
    expect(stage.context.pixels.size).toBeGreaterThan(0);
  });

  test('shows the straight side while a corner is being set with the Shift key', () => {
    const straight = new ToolStage(new PolygonTool(() => clock.time));
    stage.drawingContext.shiftKey = true;

    stage.press([0, 10]);
    stage.moveTo([20, 18]);
    straight.press([0, 10]);
    straight.moveTo([20, 10]);

    expect(stage.previewContext.pixels).toEqual(straight.previewContext.pixels);
    expect(stage.previewContext.pixels.size).toBeGreaterThan(0);
  });

  test('draws the polygon when it is closed by a double click', () => {
    drawPolygon(stage, triangle, clock);

    expect(stage.context.draw(10, 5, 9, 5)).toEqual(outlinedTriangle);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('fills the polygon with the fill color', () => {
    stage.drawingContext.fillStyle = fillStyles.filled;

    drawPolygon(stage, triangle, clock);

    expect(stage.context.draw(10, 5, 9, 5)).toEqual(filledTriangle);
  });

  test('shows the sides as a preview until the polygon is closed', () => {
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);

    expect(stage.previewContext.draw(10, 5, 9, 5)).toEqual(leftTriangle);
    expect(stage.context.pixels.size).toBe(0);
  });

  // Measured in Windows 95 Paint (2 of 2 each), a side from (200, 100) to
  // (300, 100) after its release: width 1 without its end pixel, 100 of the
  // Line tool's 101; width 2 the Line tool's line, rows 99 and 100 from x
  // 199 to 300; width 3 a full block, rows 99 to 101 from x 199 to 301,
  // where the Line tool's line lacks its four corners. Not measured: wider.
  test.each([
    '1: 100 pixels in 1 rows from x 200 to 299',
    '2: 204 pixels in 2 rows from x 199 to 300',
    '3: 309 pixels in 3 rows from x 199 to 301',
  ])('shows the open side of width %s', (row) => {
    const lineWidth = Number(row.split(':')[0]);
    stage.drawingContext.lineWidth = lineWidth;
    stage.drag([200, 100], [300, 100]);

    const pixels = [...stage.previewContext.pixels.keys()].map((key) =>
      key.split(',').map(Number),
    );
    const rows = new Set(pixels.map(([, y]) => y)).size;
    const columns = pixels.map(([x]) => x);
    expect(
      `${lineWidth}: ${pixels.length} pixels in ${rows} rows from x ${Math.min(...columns)} to ${Math.max(...columns)}`,
    ).toBe(row);
  });

  // Measured in Windows 95 Paint (2 of 2 each): the second side, clicked to
  // (300, 180) after the first one, below the rows of the first side.
  test.each([
    '1: columns 300 to 300, rows 100 to 179',
    '2: columns 299 to 300, rows 99 to 180',
    '3: columns 299 to 301, rows 99 to 181',
  ])('shows the second open side of width %s', (row) => {
    const lineWidth = Number(row.split(':')[0]);
    stage.drawingContext.lineWidth = lineWidth;
    stage.drag([200, 100], [300, 100]);
    click([300, 180]);

    const pixels = [...stage.previewContext.pixels.keys()]
      .map((key) => key.split(',').map(Number))
      .filter(([x]) => x >= 299);
    const below = pixels.filter(([, y]) => y > 101);
    const columns = below.map(([x]) => x);
    const rows = pixels.filter(([x]) => x === 300).map(([, y]) => y);
    expect(
      `${lineWidth}: columns ${Math.min(...columns)} to ${Math.max(...columns)}, rows ${Math.min(...rows)} to ${Math.max(...rows)}`,
    ).toBe(row);
  });

  test('shows the first side without its end pixel while it is held', () => {
    stage.press([200, 100]);
    stage.moveTo([300, 100]);

    const columns = [...stage.previewContext.pixels.keys()].map((key) =>
      Number(key.split(',')[0]),
    );
    expect([
      columns.length,
      Math.min(...columns),
      Math.max(...columns),
    ]).toEqual([100, 200, 299]);
  });

  test('shows the side to the pointer while a corner is being set', () => {
    stage.drag(triangle[0], triangle[1]);
    clock.time += 1000;
    stage.press([30, 20]);
    stage.moveTo(triangle[2]);

    // Measured in Windows 95 Paint: without the pixel under the pointer, as
    // after the release.
    expect(stage.previewContext.draw(10, 5, 9, 5)).toEqual(leftTriangle);
  });

  test('sets a corner where a drag ends', () => {
    stage.drag(triangle[0], triangle[1]);
    clock.time += 1000;
    stage.drag([30, 20], triangle[2]);
    stage.tool.onFinish?.(stage.drawingContext);

    expect(stage.context.draw(10, 5, 9, 5)).toEqual(outlinedTriangle);
  });

  test.each<[string, number, [number, number], boolean]>([
    ['on the starting point', 1, [10, 5], true],
    ['two pixels beside the starting point', 1, [8, 7], true],
    ['three pixels beside the starting point', 1, [7, 5], false],
    ['three pixels below the starting point', 1, [10, 8], false],
    ['six pixels beside the starting point', 3, [4, 11], true],
    ['seven pixels beside the starting point', 3, [3, 5], false],
  ])(
    'a corner %s closes a polygon with the line width %i: %s',
    (_position, lineWidth, corner, isClosed) => {
      stage.drawingContext.lineWidth = lineWidth;
      stage.drag(triangle[0], [30, 5]);
      click([20, 25]);
      click(corner);

      expect(stage.context.pixels.size > 0).toBe(isClosed);
      expect(stage.previewContext.pixels.size === 0).toBe(isClosed);
    },
  );

  test('draws nothing if the first side is too short for the line width', () => {
    stage.drawingContext.lineWidth = 4;

    drawPolygon(
      stage,
      [
        [10, 5],
        [18, 5],
        [18, 13],
        [10, 13],
      ],
      clock,
    );

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test.each<[string, number, [number, number], boolean]>([
    ['a second click at once on the same spot', 100, [14, 9], true],
    ['a second click at once two pixels away', 100, [16, 11], true],
    ['a second click at once three pixels away', 100, [17, 9], false],
    ['a second click after a pause', 600, [14, 9], false],
  ])('%s closes the polygon: %s', (_click, pause, position, isClosed) => {
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);
    clock.time += pause;
    stage.drag(position, position);

    expect(stage.context.pixels.size > 0).toBe(isClosed);
  });

  // Measured in Windows 95 with the picture at four times its size: the two
  // clicks of a double click may be two pixels of the screen apart, which is
  // less than one pixel of the picture. A corner still closes the polygon two
  // pixels of the picture beside the starting point.
  test.each<[number, number, boolean]>([
    [2, 1, true],
    [2, 2, false],
    [4, 0, true],
    [4, 1, false],
    [4, 2, false],
    [8, 1, false],
  ])(
    'magnified %i times, a second click at once %i pixel(s) away closes the polygon: %s',
    (magnifierSize, distance, isClosed) => {
      stage.drawingContext.magnifierSize = magnifierSize;
      stage.drag(triangle[0], triangle[1]);
      click(triangle[2]);
      clock.time += 100;
      const [x, y] = triangle[2];
      stage.drag([x + distance, y], [x + distance, y]);

      expect(stage.context.pixels.size > 0).toBe(isClosed);
    },
  );

  // The pixel of the picture does not tell how far two clicks are apart on
  // the screen. Measured in Windows 95 at four times the size: two clicks on
  // the same pixel of the picture, three pixels of the screen apart, are no
  // double click.
  test.each<[string, number, [number, number], [number, number], boolean]>([
    ['on one pixel, 3 screen pixels apart', 4, [14, 9], [59, 36], false],
    ['on one pixel, 7 screen pixels apart', 8, [14, 9], [119, 72], false],
    ['on one pixel, 2 screen pixels apart', 8, [14, 9], [114, 72], true],
    ['on two pixels, 2 screen pixels apart', 4, [13, 9], [54, 36], true],
    ['on two pixels, 3 screen pixels apart', 4, [13, 9], [53, 36], false],
  ])(
    'two clicks at once %s, magnified %i times, close the polygon: %s',
    (_clicks, magnifierSize, pixel, screenPosition, isClosed) => {
      stage.drawingContext.magnifierSize = magnifierSize;
      stage.drag(triangle[0], triangle[1]);
      clock.time += 1000;
      // The first click hits the pixel (14, 9) at its left edge.
      const edge = 14 * magnifierSize;
      stage.press(triangle[2], undefined, [edge, 9 * magnifierSize]);
      stage.release(triangle[2]);
      clock.time += 100;
      stage.press(pixel, undefined, screenPosition);
      stage.release(pixel);

      expect(stage.context.pixels.size > 0).toBe(isClosed);
    },
  );

  test('closes a magnified polygon with a corner next to the starting point', () => {
    stage.drawingContext.magnifierSize = 4;
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);
    click([12, 5]);

    expect(stage.context.pixels.size).toBeGreaterThan(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  // In Windows, a double click consists of two clicks with the same button.
  test('does not take clicks with different buttons for a double click', () => {
    const secondaryButton: ToolColor = {
      stroke: { key: 'secondary', value: 'fill' },
      fill: { key: 'primary', value: 'stroke' },
    };
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);
    clock.time += 100;
    stage.press(triangle[2], secondaryButton);
    stage.release(triangle[2]);

    expect(stage.context.pixels.size).toBe(0);
    // The sides show in the colour of the latest press.
    expect(stage.previewContext.draw(10, 5, 9, 5)).toEqual(
      openTriangle.map((row) => row.replaceAll('#', 'o')),
    );
    expect(polygon().isOpen()).toBe(true);
  });

  // Measured in Windows 95 Paint: the button of the latest press decides
  // the colours of the whole polygon, of the open sides (2 of 2 on a red
  // picture) and of the closed polygon with outline and filling.
  describe('takes the colours of the latest press', () => {
    test('shows every open side in the secondary colour after a right click, in the primary one after a left click', () => {
      stage.drag(triangle[0], triangle[1]);
      clock.time += 1000;
      stage.press(triangle[2], rightButtonColor);
      stage.release(triangle[2]);

      expect(stage.previewContext.draw(10, 5, 9, 5)).toEqual(
        leftTriangle.map((row) => row.replaceAll('#', 'o')),
      );

      click([10, 9]);

      expect(stage.previewContext.draw(10, 5, 9, 5)).toEqual([
        '#########',
        '.......#.',
        '......#..',
        '.....#...',
        // Without the end pixel at the last corner, see getOpenSides().
        '.####....',
      ]);
    });

    test.each([
      ['a left double click', color, '#'],
      ['a right double click', rightButtonColor, 'o'],
      ['another tool', undefined, 'o'],
    ])(
      'draws all sides of a polygon closed by %s after a right click in its colour',
      (_, close, side) => {
        stage.drag(triangle[0], triangle[1]);
        clock.time += 1000;
        stage.press(triangle[2], rightButtonColor);
        stage.release(triangle[2]);
        if (close) {
          clock.time += 1000;
          stage.press(triangle[2], close);
          stage.release(triangle[2]);
          clock.time += 100;
          stage.press(triangle[2], close);
          stage.release(triangle[2]);
        } else {
          stage.tool.onFinish?.(stage.drawingContext);
        }

        expect(stage.context.draw(10, 5, 9, 5)).toEqual(
          outlinedTriangle.map((row) => row.replaceAll('#', side)),
        );
      },
    );

    test.each([
      [
        'a left drag, a right corner and a right close',
        color,
        rightButtonColor,
        rightButtonColor,
        'o',
        '#',
      ],
      [
        'a left drag, a left corner and a right close',
        color,
        color,
        rightButtonColor,
        'o',
        '#',
      ],
      [
        'a right drag, a left corner and a left close',
        rightButtonColor,
        color,
        color,
        '#',
        'o',
      ],
      [
        'a left drag, a right corner and a left close',
        color,
        rightButtonColor,
        color,
        '#',
        'o',
      ],
    ])(
      'draws the outline and the filling after %s',
      (_, drag, corner, close, outline, filling) => {
        stage.drawingContext.fillStyle = fillStyles.filled;
        stage.press(triangle[0], drag);
        stage.release(triangle[1]);
        clock.time += 1000;
        stage.press(triangle[2], corner);
        stage.release(triangle[2]);
        clock.time += 1000;
        stage.press(triangle[0], close);
        stage.release(triangle[0]);

        const expected = filledTriangle.map((row) =>
          row
            .replaceAll('#', 'S')
            .replaceAll('o', filling)
            .replaceAll('S', outline),
        );
        expect(stage.context.draw(10, 5, 9, 5)).toEqual(expected);
      },
    );
  });

  // Measured in Windows 95 Paint (one reading): in fill style 2, another
  // tool after a right click closes the polygon with the colours swapped.
  test('draws the outline and the filling of a right click for another tool', () => {
    stage.drawingContext.fillStyle = fillStyles.filled;
    stage.drag(triangle[0], triangle[1]);
    clock.time += 1000;
    stage.press(triangle[2], rightButtonColor);
    stage.release(triangle[2]);
    stage.tool.onFinish?.(stage.drawingContext);

    expect(stage.context.draw(10, 5, 9, 5)).toEqual(
      filledTriangle.map((row) =>
        row.replaceAll('#', 'S').replaceAll('o', '#').replaceAll('S', 'o'),
      ),
    );
  });

  describe('in fill style 3', () => {
    beforeEach(() => {
      stage.drawingContext.fillStyle = fillStyles.solid;
    });

    // Measured in Windows 95 Paint (2 of 2 each).
    test.each([
      ['a left drag and a right click', color, rightButtonColor],
      ['a right drag and a left click', rightButtonColor, color],
      ['a right drag and a right click', rightButtonColor, rightButtonColor],
    ])(
      'shows the open sides in the primary colour after %s',
      (_, drag, corner) => {
        stage.press(triangle[0], drag);
        stage.release(triangle[1]);
        clock.time += 1000;
        stage.press(triangle[2], corner);
        stage.release(triangle[2]);

        expect(stage.previewContext.draw(10, 5, 9, 5)).toEqual(leftTriangle);
      },
    );

    // Measured in Windows 95 Paint (2 of 2 each): the last press alone
    // decides, the earlier ones do not count.
    test.each([
      [
        'a left drag, a right click and a right double click',
        color,
        rightButtonColor,
        rightButtonColor,
        'stroke',
      ],
      [
        'a left drag, a right click and a left double click',
        color,
        rightButtonColor,
        color,
        'fill',
      ],
      [
        'a right drag, a left click and a left double click',
        rightButtonColor,
        color,
        color,
        'fill',
      ],
      [
        'a right drag, a right click and a right double click',
        rightButtonColor,
        rightButtonColor,
        rightButtonColor,
        'stroke',
      ],
      [
        'a left drag, a right click and another tool',
        color,
        rightButtonColor,
        undefined,
        'stroke',
      ],
    ])(
      'fills it with one colour after %s',
      (_, drag, corner, close, filling) => {
        stage.press(triangle[0], drag);
        stage.release(triangle[1]);
        clock.time += 1000;
        stage.press(triangle[2], corner);
        stage.release(triangle[2]);
        if (close) {
          clock.time += 1000;
          stage.press([10, 9], close);
          stage.release([10, 9]);
          clock.time += 100;
          stage.press([10, 9], close);
          stage.release([10, 9]);
        } else {
          stage.tool.onFinish?.(stage.drawingContext);
        }

        expect(new Set(stage.context.pixels.values())).toEqual(
          new Set([filling]),
        );
      },
    );

    // Measured in Windows 95 Paint after Cancel for a dropped file (2 of
    // 2): the colour they showed in while open. Not measured for Undo.
    test.each([
      ['Cancel to the question for a dropped file', 'onDropAnswer'],
      ['Undo with the pointer over the picture', 'onUndo'],
    ] as const)(
      'leaves the open sides in the primary colour after a right press for %s',
      (_, command) => {
        stage.drawingContext.history = {
          canUndo: () => true,
          leavePixels: (blocks: PixelBlock[], fillStyle: string) => {
            stage.context.fillStyle = fillStyle;
            blocks.forEach(({ x, y, width, height }) =>
              stage.context.fillRect(x, y, width, height),
            );
          },
          hideHeldPixels: () => false,
          hideLeftPixels: () => false,
        } as unknown as typeof stage.drawingContext.history;
        Object.assign(stage.drawingContext.element as object, {
          isPointerOverPicture: true,
        });
        stage.press(triangle[0], rightButtonColor);
        stage.release(triangle[1]);
        clock.time += 1000;
        stage.press(triangle[2], rightButtonColor);
        stage.release(triangle[2]);

        polygon()[command](stage.drawingContext);

        expect(stage.context.draw(10, 5, 9, 5)).toEqual(leftTriangle);
        expect(stage.previewContext.pixels.size).toBe(0);
      },
    );
  });

  test('does not add a corner with the second click of a double click', () => {
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);
    clock.time += 100;
    stage.drag([16, 11], [16, 11]);

    expect(stage.context.draw(10, 5, 9, 7)).toEqual([
      ...outlinedTriangle,
      '.........',
      '.........',
    ]);
  });

  // Measured in Windows 95 Paint with the plus key of the numeric keypad: an
  // open polygon stays on the screen as it is when the line width changes.
  // The next press draws all of its sides with the new width.
  test('draws an open polygon with a new line width at the next press', () => {
    const wide = new ToolStage(new PolygonTool());
    wide.drawingContext.lineWidth = 3;
    wide.drag(triangle[0], triangle[1]);
    wide.press(triangle[2]);

    stage.drag(triangle[0], triangle[1]);
    const thin = stage.previewContext.pixels.size;
    stage.drawingContext.lineWidth = 3;
    clock.time += 1000;
    stage.press(triangle[2]);

    expect(stage.previewContext.pixels).toEqual(wide.previewContext.pixels);
    expect(stage.previewContext.pixels.size).toBeGreaterThan(3 * thin);
  });

  test('closes the polygon when another tool is chosen', () => {
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);

    expect(stage.tool.onFinish?.(stage.drawingContext)).toBe(true);

    expect(stage.context.draw(10, 5, 9, 5)).toEqual(outlinedTriangle);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('is open from the first press until the polygon is closed', () => {
    expect(polygon().isOpen()).toBe(false);

    stage.press(triangle[0]);
    expect(polygon().isOpen()).toBe(true);

    stage.moveTo(triangle[1]);
    stage.release(triangle[1]);
    click(triangle[2]);
    expect(polygon().isOpen()).toBe(true);

    stage.tool.onFinish?.(stage.drawingContext);
    expect(polygon().isOpen()).toBe(false);
  });

  // Measured in Windows 95 Paint: a bitmap dropped on an untouched picture
  // with an open polygon opens without the question to save.
  test('keeps an open polygon over a dropped file', () => {
    expect(polygon().keepsDrawingOnDrop()).toBe(false);

    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);
    expect(polygon().keepsDrawingOnDrop()).toBe(true);

    stage.tool.onFinish?.(stage.drawingContext);
    expect(polygon().keepsDrawingOnDrop()).toBe(false);
  });

  // Measured in Windows 95 Paint: with a dropped file that cannot be read,
  // the open sides stay in the picture, not closed, and a click afterwards
  // adds no side to them.
  test('puts the open sides into the picture for a dropped file that cannot be read', () => {
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);

    expect(polygon().onDropUnreadable(stage.drawingContext)).toBe(true);

    expect(stage.context.draw(10, 5, 9, 5)).toEqual(leftTriangle);
    expect(stage.previewContext.pixels.size).toBe(0);
    expect(polygon().isOpen()).toBe(false);
    click([14, 12]);
    expect(stage.previewContext.pixels.size).toBe(0);
    expect(polygon().isOpen()).toBe(false);
  });

  test('has nothing to put into the picture without an open polygon', () => {
    expect(polygon().onDropUnreadable(stage.drawingContext)).toBe(false);

    expect(stage.context.pixels.size).toBe(0);
  });

  test('puts a polygon of one side into the picture for a dropped file that cannot be read', () => {
    stage.drag(triangle[0], triangle[1]);

    expect(polygon().onDropUnreadable(stage.drawingContext)).toBe(true);

    expect(stage.context.draw(10, 5, 9, 1)).toEqual(['########.']);
  });

  test('has nothing to put into the picture before the first side', () => {
    stage.press(triangle[0]);

    expect(polygon().onDropUnreadable(stage.drawingContext)).toBe(false);

    expect(stage.context.pixels.size).toBe(0);
    expect(polygon().isOpen()).toBe(false);
  });

  // Measured in Windows 95 Paint: an open polygon does not make Undo
  // available, see UndoAction.
  test('does not tell the menus that something is being drawn', () => {
    stage.drag(triangle[0], triangle[1]);

    expect(stage.tool.isDrawing).toBeUndefined();
  });

  test('tells the application when a polygon is discarded', () => {
    const changed = 'drawing-context-changed';
    stage.drag(triangle[0], triangle[1]);
    delete stage.statusBar[changed];

    stage.tool.onCancel?.(stage.drawingContext);

    expect(changed in stage.statusBar).toBe(true);
  });

  test('discards an open polygon when it is cancelled', () => {
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);

    expect(stage.tool.onCancel?.(stage.drawingContext)).toBe(true);

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
    expect(stage.statusBar.area).toBeFalsy();
    // The next drag starts a new polygon.
    expect(stage.tool.onFinish?.(stage.drawingContext)).toBe(false);
  });

  test('has nothing to cancel when no polygon is being drawn', () => {
    expect(stage.tool.onCancel?.(stage.drawingContext)).toBe(false);
  });

  // Measured in Windows 95 Paint (every scene twice): with the entry of the
  // Edit menu grey, Undo and Repeat do nothing to an open polygon; with the
  // pointer off the picture, they close it as a step first; with the
  // pointer over the picture, its sides stay shown and the next click with
  // the Polygon tool wipes them and draws nothing.
  describe('for Undo and Repeat', () => {
    let commit: jest.Mock;
    let canStep: boolean;
    let isLeft: boolean;

    beforeEach(() => {
      commit = jest.fn();
      canStep = true;
      isLeft = false;
      stage.drawingContext.history = {
        commit,
        canUndo: () => canStep,
        canRedo: () => canStep,
        leavePixels: (blocks: PixelBlock[], fillStyle: string) => {
          isLeft = true;
          stage.context.fillStyle = fillStyle;
          blocks.forEach(({ x, y, width, height }) =>
            stage.context.fillRect(x, y, width, height),
          );
        },
        hideHeldPixels: () => false,
        hideLeftPixels: () => isLeft,
        wipeLeftPixels: () => {
          const wasLeft = isLeft;
          isLeft = false;
          return wasLeft;
        },
      } as unknown as typeof stage.drawingContext.history;
      stage.drag(triangle[0], triangle[1]);
      click(triangle[2]);
    });

    function pointOverPicture(): void {
      Object.assign(stage.drawingContext.element as object, {
        isPointerOverPicture: true,
      });
    }

    test('closes an open polygon as a step for Undo with the pointer off the picture', () => {
      expect(stage.tool.onUndo?.(stage.drawingContext)).toBe(false);

      expect(stage.context.draw(10, 5, 9, 5)).toEqual(outlinedTriangle);
      expect(commit).toHaveBeenCalledTimes(1);
      expect(polygon().isOpen()).toBe(false);
    });

    test('leaves the closing to Repeat with the pointer off the picture', () => {
      expect(stage.tool.onRepeat?.(stage.drawingContext)).toBe(false);

      expect(polygon().isOpen()).toBe(true);
    });

    test.each(['onUndo', 'onRepeat'] as const)(
      'leaves the sides in the picture for %s with the pointer over the picture',
      (command) => {
        pointOverPicture();

        stage.tool[command]?.(stage.drawingContext);

        expect(stage.context.draw(10, 5, 9, 5)).toEqual(leftTriangle);
        expect(stage.previewContext.pixels.size).toBe(0);
        expect(isLeft).toBe(true);
        expect(commit).not.toHaveBeenCalled();
        expect(polygon().isOpen()).toBe(false);
      },
    );

    // Measured in Windows 95 Paint: the next press wipes the sides, with
    // either button, and draws nothing; the press is a step.
    test.each(['left', 'right'])(
      'wipes the sides with the next press of the %s button as a step',
      (button) => {
        pointOverPicture();
        stage.tool.onUndo?.(stage.drawingContext);
        const pixels = stage.context.pixels.size;
        clock.time += 1000;

        stage.press(triangle[2], {
          stroke: {
            key: button === 'left' ? 'primary' : 'secondary',
            value: '#000000',
          },
          fill: { key: 'primary', value: '#000000' },
        });
        expect(stage.release(triangle[2])).toBe(true);

        expect(isLeft).toBe(false);
        expect(stage.context.pixels.size).toBe(pixels);
        expect(stage.previewContext.pixels.size).toBe(0);
        expect(polygon().isOpen()).toBe(false);
      },
    );

    // Measured in Windows 95 Paint: after Cancel to the question to save
    // for a dropped file, the sides still show, not closed; a click then
    // takes them off the screen and draws nothing, and a second click
    // changes nothing.
    test('leaves the sides on the screen when the question for a dropped file is cancelled', () => {
      polygon().onDropAnswer(stage.drawingContext);

      expect(stage.context.draw(10, 5, 9, 5)).toEqual(leftTriangle);
      expect(stage.previewContext.pixels.size).toBe(0);
      expect(isLeft).toBe(true);
      expect(commit).not.toHaveBeenCalled();
      expect(polygon().isOpen()).toBe(false);

      click(triangle[2]);
      expect(isLeft).toBe(false);
      click(triangle[2]);
      expect(stage.previewContext.pixels.size).toBe(0);
      expect(polygon().isOpen()).toBe(false);
    });

    // Measured in Windows 95 Paint: a double click wipes them as one click,
    // and its second click starts no polygon.
    test('wipes the sides with a double click and draws nothing', () => {
      pointOverPicture();
      stage.tool.onUndo?.(stage.drawingContext);
      clock.time += 1000;

      expect(stage.drag(triangle[2], triangle[2])).toBe(true);
      clock.time += 100;
      expect(stage.drag(triangle[2], triangle[2])).toBe(false);

      expect(stage.previewContext.pixels.size).toBe(0);
      expect(polygon().isOpen()).toBe(false);
    });

    // Not measured: the second click of that double click dragged; it
    // draws nothing either.
    test('starts no polygon with the second click of that double click', () => {
      pointOverPicture();
      stage.tool.onUndo?.(stage.drawingContext);
      clock.time += 1000;
      stage.drag(triangle[2], triangle[2]);
      clock.time += 100;

      expect(stage.drag(triangle[2], triangle[0])).toBe(false);

      expect(stage.previewContext.pixels.size).toBe(0);
      expect(polygon().isOpen()).toBe(false);
    });

    test.each(['onUndo', 'onRepeat'] as const)(
      'leaves the polygon open for %s while the entry is grey',
      (command) => {
        canStep = false;

        expect(stage.tool[command]?.(stage.drawingContext)).toBe(true);

        expect(polygon().isOpen()).toBe(true);
        expect(stage.previewContext.draw(10, 5, 9, 5)).toEqual(leftTriangle);
        expect(commit).not.toHaveBeenCalled();
      },
    );

    // Measured in Windows 95 Paint: choosing another tool leaves them.
    test('leaves the sides when another tool is chosen', () => {
      pointOverPicture();
      stage.tool.onUndo?.(stage.drawingContext);

      expect(stage.tool.onFinish?.(stage.drawingContext)).toBe(false);

      expect(isLeft).toBe(true);
      expect(stage.context.draw(10, 5, 9, 5)).toEqual(leftTriangle);
    });
  });

  // Measured in Windows 95 Paint (every scene twice): marks A, B and C as
  // steps, two open sides, Undo with the pointer over the picture (C goes,
  // the sides stay), a Pencil dot, then a press of the Polygon tool.
  describe('on sides that a step has been recorded over', () => {
    const black: ToolColor = {
      stroke: { key: 'primary', value: '#000000' },
      fill: { key: 'secondary', value: '#ffffff' },
    };
    // The two open sides as Undo leaves them, the dot below them, and the
    // marks A, B and C in the bottom row.
    const sides = [
      '...........',
      '...######..',
      '........#..',
      '........#..',
      '...........',
      '...........',
    ];
    let picture: Picture;
    let history: History;
    let drawingContext: DrawingContext;

    /**
     * The picture: with the sides or without them, with the dot or without
     * it, and with the given number of marks.
     */
    function rows(
      withSides: boolean,
      withDot: boolean,
      marks: number,
    ): string[] {
      return [
        ...(withSides ? sides : sides.map((row) => row.replaceAll('#', '.'))),
        withDot ? '.....g.....' : '...........',
        '#'.repeat(marks).padEnd(11, '.'),
      ];
    }

    /**
     * Draws a dot as the Pencil does, as a step of the dot's box two pixels
     * wider on every side.
     */
    function paint(x: number, y: number, fillStyle: string): void {
      picture.fillStyle = fillStyle;
      picture.fillRect(x, y, 1, 1);
      history.commit({ x: x - 2, y: y - 2, width: 5, height: 5 });
    }

    function press(x: number, y: number): void {
      clock.time += 1000;
      polygon().onPointerDown(x, y, drawingContext, black);
    }

    function cancel(cause: DragCancelCause): void {
      cancelDrag(polygon(), drawingContext, cause);
    }

    beforeEach(() => {
      picture = new Picture(Array<string>(8).fill('...........'));
      drawingContext = {
        ...stage.drawingContext,
        canvas: picture,
        context: picture,
        previewCanvas: {},
        document: { dirty: false },
        element: {
          ...stage.drawingContext.element,
          isPointerOverPicture: true,
        },
      } as unknown as DrawingContext;
      history = new History(drawingContext);
      drawingContext.history = history;
      history.commit();
      [0, 1, 2].forEach((x) => paint(x, 7, '#000000'));
      press(3, 1);
      polygon().onPointerUp(8, 1, drawingContext);
      press(8, 4);
      polygon().onPointerUp(8, 4, drawingContext);
      expect(polygon().onUndo(drawingContext)).toBe(false);
      history.undo();
      paint(5, 6, '#00ff00');
      expect(picture.rows).toEqual(rows(true, true, 2));
    });

    // Not measured: here they stay off the screen, as when the polygon is
    // closed.
    test('leaves them off the screen when a polygon on them goes into the picture for a dropped file that cannot be read', () => {
      press(2, 5);
      polygon().onPointerMove(6, 5, drawingContext);
      polygon().onPointerUp(6, 5, drawingContext);

      expect(polygon().onDropUnreadable(drawingContext)).toBe(true);

      expect(picture.rows[1]).toBe('...........');
      expect(picture.rows[5]).toBe('..####.....');
    });

    describe('when no step holds them', () => {
      const side = '...######..';

      beforeEach(() => {
        history.wipeLeftPixels();
        history.leavePixels([{ x: 3, y: 1, width: 6, height: 1 }], '#000000');
      });

      // Measured in Windows 95 Paint (2 of 2 each); part of the picture
      // afterwards (1 of 1).
      test.each<DragCancelCause>(['escape', 'other-button'])(
        'gives them back into the picture at a cancel of the press by %s, which is no step',
        (cause) => {
          press(2, 5);
          expect(picture.rows[1]).toBe('...........');
          cancel(cause);

          expect(picture.rows[1]).toBe(side);
          expect(polygon().isOpen()).toBe(false);
          expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(false);
          expect(history.hideLeftPixels()).toBe(false);
          history.undo();
          expect(picture.rows[6]).toBe('...........');
          expect(picture.rows[1]).toBe(side);
        },
      );

      test('lets Esc cancel the press that has taken them off the screen', () => {
        press(2, 5);

        expect(polygon().keepsDragOnEscape()).toBe(false);
      });

      test('wipes them at the release of the press, and Esc afterwards leaves them off', () => {
        press(2, 5);
        expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(true);
        polygon().onCancel(drawingContext);
        history.showLeftPixels();

        expect(picture.rows[1]).toBe('...........');
      });
    });

    describe('when a press on a new open polygon is cancelled', () => {
      beforeEach(() => {
        history.wipeLeftPixels();
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext);
        press(8, 4);
        polygon().onPointerUp(8, 4, drawingContext);
        press(2, 5);
      });

      // Measured in Windows 95 Paint (2 of 2 each): a click 0.1 s after the
      // release is no step after Esc, and a step that draws nothing after
      // the other button; one 2 s after the release is such a step after
      // either.
      test.each<[DragCancelCause, number, boolean]>([
        ['escape', 150, false],
        ['escape', 2000, true],
        ['other-button', 150, true],
        ['other-button', 2000, true],
      ])(
        'takes the whole polygon off at a cancel by %s, and a click %i ms later at the same place sets no corner; a step: %s',
        (cause, gap, isStep) => {
          cancel(cause);
          expect(picture.rows).toEqual(rows(false, true, 2));
          polygon().onPointerUp(2, 5, drawingContext);

          clock.time += gap;
          polygon().onPointerDown(2, 5, drawingContext, black);

          expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(isStep);
          expect(polygon().isOpen()).toBe(false);
          expect(picture.rows).toEqual(rows(false, true, 2));
        },
      );

      // Not measured: a third click within the double-click time.
      test('counts a click within the double-click time after Esc only once', () => {
        cancel('escape');
        polygon().onPointerUp(2, 5, drawingContext);
        clock.time += 150;
        polygon().onPointerDown(2, 5, drawingContext, black);
        polygon().onPointerUp(2, 5, drawingContext);

        clock.time += 150;
        polygon().onPointerDown(2, 5, drawingContext, black);

        expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(true);
      });
    });

    describe('when a polygon is cancelled otherwise', () => {
      beforeEach(() => {
        history.wipeLeftPixels();
      });

      /**
       * Clicks at the given place 150 ms after the last press and returns
       * whether the click is a step.
       */
      function clickSoon(x: number, y: number): boolean {
        clock.time += 150;
        polygon().onPointerDown(x, y, drawingContext, black);
        return polygon().onPointerUp(x, y, drawingContext);
      }

      // Measured in Windows 95 Paint (2 of 2 each): Esc with no button held
      // takes the open polygon away, and of the next two clicks one is a
      // step: the second one, as the first records none, as a single click
      // after Esc shows, see below.
      test.each([100, 2000])(
        'takes the polygon away at Esc after the release, and of two clicks %i ms later only the second is a step',
        (gap) => {
          // An Esc during a press before counts no more.
          press(2, 5);
          cancel('escape');
          polygon().onPointerUp(2, 5, drawingContext);
          press(3, 1);
          polygon().onPointerUp(8, 1, drawingContext);

          polygon().onCancel(drawingContext);
          expect(polygon().isOpen()).toBe(false);
          expect(picture.rows).toEqual(rows(false, true, 2));
          clock.time += gap;
          polygon().onPointerDown(8, 1, drawingContext, black);
          expect(polygon().onPointerUp(8, 1, drawingContext)).toBe(false);
          press(2, 5);

          expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(true);
          expect(polygon().isOpen()).toBe(false);
          expect(picture.rows).toEqual(rows(false, true, 2));
        },
      );

      /**
       * Opens a polygon with its first side and discards it by Esc with no
       * button held.
       */
      function discardOpenPolygon(): void {
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext);
        polygon().onCancel(drawingContext);
      }

      // Measured in Windows 95 Paint (3 of 3 each): the press after Esc
      // with no button held, where the pointer stayed, is swallowed as a
      // whole, whatever the pointer does while it is held: no corner and no
      // side while it is held, no step, nothing drawn, and no polygon open
      // after its release.
      test.each<[string, [number, number][]]>([
        ['held without a move', []],
        ['moved by 1 pixel', [[9, 1]]],
        [
          'moved by 1 pixel and back',
          [
            [9, 1],
            [8, 1],
          ],
        ],
        [
          'moved by 30 pixels',
          [
            [9, 1],
            [38, 1],
          ],
        ],
      ])('swallows the press after Esc with no button held %s', (_, moves) => {
        discardOpenPolygon();
        const before = picture.rows;
        clock.time += 1000;
        polygon().onPointerDown(8, 1, drawingContext, black);
        moves.forEach(([x, y]) =>
          polygon().onPointerMove(x, y, drawingContext),
        );
        const [x, y] = moves.at(-1) ?? [8, 1];
        expect(polygon().isOpen()).toBe(false);
        expect(stage.previewContext.pixels.size).toBe(0);

        expect(polygon().onPointerUp(x, y, drawingContext)).toBe(false);
        expect(polygon().isOpen()).toBe(false);
        expect(polygon().onFinish(drawingContext)).toBe(false);
        expect(picture.rows).toEqual(before);
      });

      // Not measured, by the rule here: a first side that ends next to its
      // start but not on it, in x only or in y only, is no step.
      test.each<[string, [number, number]]>([
        ['in x only', [3, 5]],
        ['in y only', [2, 6]],
      ])(
        'takes a first side that ends 1 pixel from its start %s as no step',
        (_, [x, y]) => {
          press(2, 5);
          polygon().onPointerMove(x, y, drawingContext);

          expect(polygon().onPointerUp(x, y, drawingContext)).toBe(false);
          expect(polygon().isOpen()).toBe(false);
        },
      );

      // Measured in Windows 95 Paint (3 of 3): only one press is swallowed.
      test('takes a second unmoved click after Esc with no button held as a step', () => {
        discardOpenPolygon();
        clock.time += 1000;
        polygon().onPointerDown(8, 1, drawingContext, black);
        polygon().onPointerUp(8, 1, drawingContext);
        clock.time += 1000;
        polygon().onPointerDown(8, 1, drawingContext, black);

        expect(polygon().onPointerUp(8, 1, drawingContext)).toBe(true);
      });

      // Measured in Windows 95 Paint (2 of 2): the pointer moved to the
      // press 60 pixels away.
      test('draws the side of a drag after Esc with no button held and a move as no step yet', () => {
        discardOpenPolygon();
        polygon().onPointerHover(2, 4);
        press(2, 4);
        polygon().onPointerMove(6, 4, drawingContext);

        expect(polygon().onPointerUp(6, 4, drawingContext)).toBe(false);
        expect(polygon().isOpen()).toBe(true);
        expect(polygon().onFinish(drawingContext)).toBe(true);
        expect(picture.rows[4]).toBe('..#####....');
      });

      // Measured in Windows 95 Paint (2 of 2 each).
      test.each<[string, () => void]>([
        ['a second Esc', () => polygon().onCancel(drawingContext)],
        ['Ctrl+Z', () => polygon().onUndo(drawingContext)],
      ])(
        'takes no click as a step after Esc with no button held and %s',
        (_, act) => {
          discardOpenPolygon();
          act();
          press(2, 5);

          expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(false);
        },
      );

      // Measured in Windows 95 Paint (2 of 2 each).
      test.each<[string, () => void]>([
        [
          'a move by one pixel and back',
          () => {
            polygon().onPointerHover(9, 1);
            polygon().onPointerHover(8, 1);
          },
        ],
        [
          'a move by one pixel down and back',
          () => {
            polygon().onPointerHover(8, 2);
            polygon().onPointerHover(8, 1);
          },
        ],
        ['a change of the window', () => polygon().onWindowChange()],
      ])(
        'takes a click after Esc with no button held and %s as a step',
        (_, act) => {
          discardOpenPolygon();
          polygon().onPointerHover(8, 1);
          act();
          clock.time += 1000;
          polygon().onPointerDown(8, 1, drawingContext, black);

          expect(polygon().onPointerUp(8, 1, drawingContext)).toBe(true);
        },
      );

      /**
       * Tells the tool of the pointer at that place on the screen, at 400 %.
       */
      function hoverAt(position: Point): void {
        polygon().onPointerHover(
          Math.floor(position.x / 4),
          Math.floor(position.y / 4),
          drawingContext,
          black,
          position,
        );
      }

      /**
       * Opens a polygon at 400 % whose last corner the pointer releases at
       * that place on the screen, and discards it by Esc with no button
       * held, with or without a move to that place after the release.
       */
      function discardAt400(corner: Point, isHovered = true): void {
        drawingContext.magnifierSize = 4;
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext, black, corner);
        if (isHovered) {
          hoverAt(corner);
        }
        polygon().onCancel(drawingContext);
      }

      /**
       * Clicks at that place on the screen at 400 % and returns whether the
       * click is a step.
       */
      function clickAt400(position: Point): boolean {
        const x = Math.floor(position.x / 4);
        const y = Math.floor(position.y / 4);
        clock.time += 1000;
        polygon().onPointerDown(x, y, drawingContext, black, position);
        return polygon().onPointerUp(x, y, drawingContext, black, position);
      }

      // Measured in Windows 95 Paint at 400 % (3 of 3 each): the pointer
      // 1 pixel of the screen to the right, within the same pixel of the
      // picture, makes the click a step, with or without the move back.
      test.each<[string, Point[], boolean]>([
        ['no move', [], false],
        [
          'a move by one pixel of the screen within the same pixel of the picture',
          [{ x: 34, y: 6 }],
          true,
        ],
        [
          'a move by one pixel of the screen and back',
          [
            { x: 34, y: 6 },
            { x: 33, y: 6 },
          ],
          true,
        ],
        [
          'a move into the next pixel of the picture and back',
          [
            { x: 36, y: 6 },
            { x: 33, y: 6 },
          ],
          true,
        ],
      ])(
        'at 400 %%, after Esc with no button held and %s, takes the click as a step: %s',
        (_, moves, isStep) => {
          const corner = { x: 33, y: 6 };
          discardAt400(corner);
          moves.forEach((move) => hoverAt(move));

          expect(clickAt400(corner)).toBe(isStep);
        },
      );

      // Not measured, by the rule here: every move of the pointer on the
      // screen ends the state, also one to the left or up; a hover that
      // tells of no other place keeps it.
      test.each<[string, boolean, () => void, boolean]>([
        [
          'a move by one pixel of the screen to the left',
          true,
          () => hoverAt({ x: 32, y: 6 }),
          true,
        ],
        [
          'a move by one pixel of the screen up',
          true,
          () => hoverAt({ x: 33, y: 5 }),
          true,
        ],
        [
          'a hover at the same place',
          true,
          () => hoverAt({ x: 33, y: 6 }),
          false,
        ],
        [
          'a hover at the place of the release',
          false,
          () => hoverAt({ x: 33, y: 6 }),
          false,
        ],
        [
          'a hover that tells no pixel',
          true,
          () => polygon().onPointerHover(),
          false,
        ],
      ])(
        'at 400 %%, after Esc with no button held and %s (moved there after the release: %s), takes the click as a step: %s',
        (_, isHovered, act, isStep) => {
          const corner = { x: 33, y: 6 };
          discardAt400(corner, isHovered);
          act();

          expect(clickAt400(corner)).toBe(isStep);
        },
      );

      // Not measured, by the rule here: without a place on the screen, the
      // upper left corner of the pixel of the picture stands in.
      test('at 400 %, takes no click after Esc with no button held as a step after a hover without a place on the screen at the corner of the same pixel', () => {
        const corner = { x: 32, y: 4 };
        discardAt400(corner, false);
        polygon().onPointerHover(8, 1, drawingContext);

        expect(clickAt400(corner)).toBe(false);
      });

      // Not measured, by the rule here: the place of a press counts as
      // where the pointer is on the screen.
      test('at 400 %, takes no click after Esc with no button held as a step where a press was during which the polygon was discarded', () => {
        const place = { x: 25, y: 6 };
        drawingContext.magnifierSize = 4;
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext, black, { x: 33, y: 6 });
        clock.time += 1000;
        polygon().onPointerDown(6, 1, drawingContext, black, place);
        polygon().onCancel(drawingContext);
        hoverAt(place);

        expect(clickAt400(place)).toBe(false);
      });

      // Measured in Windows 95 Paint (2 of 2).
      test('takes no unmoved click after Esc with no button held as a step', () => {
        discardOpenPolygon();
        polygon().onPointerHover(8, 1);
        clock.time += 1000;
        polygon().onPointerDown(8, 1, drawingContext, black);

        expect(polygon().onPointerUp(8, 1, drawingContext)).toBe(false);
      });

      // Measured in Windows 95 Paint (2 of 2): a move before the Esc does
      // not count.
      test('takes no click after Esc with no button held as a step where the pointer stayed after a move before the Esc', () => {
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext);
        polygon().onPointerHover(9, 1);
        polygon().onCancel(drawingContext);
        polygon().onPointerHover(9, 1);
        clock.time += 1000;
        polygon().onPointerDown(9, 1, drawingContext, black);

        expect(polygon().onPointerUp(9, 1, drawingContext)).toBe(false);
      });

      // The place of a press is where the pointer is, also when no move has
      // told of it: a command that discards the polygon during the press
      // leaves the next click there no step.
      test('takes no click after Esc with no button held as a step where a press was during which the polygon was discarded', () => {
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext);
        press(6, 1);
        polygon().onCancel(drawingContext);
        polygon().onPointerHover(6, 1);
        polygon().onPointerUp(6, 1, drawingContext);
        clock.time += 1000;
        polygon().onPointerDown(6, 1, drawingContext, black);

        expect(polygon().onPointerUp(6, 1, drawingContext)).toBe(false);
      });

      // Measured in Windows 95 Paint (2 of 2).
      test('takes a click after a right click after Esc with no button held as a step', () => {
        discardOpenPolygon();
        clock.time += 1000;
        polygon().onPointerDown(2, 5, drawingContext, {
          stroke: { key: 'secondary', value: '#ffffff' },
          fill: { key: 'primary', value: '#000000' },
        });

        expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(false);
        press(2, 5);
        expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(true);
      });

      test('takes the next click as a step after Esc with no polygon open', () => {
        polygon().onCancel(drawingContext);
        press(2, 5);

        expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(true);
      });

      test('takes the next click as a step after Esc with no button held and another tool', () => {
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext);
        polygon().onCancel(drawingContext);
        polygon().onFinish(drawingContext);
        press(2, 5);

        expect(polygon().onPointerUp(2, 5, drawingContext)).toBe(true);
      });

      // Measured in Windows 95 Paint (2 of 2).
      test('swallows a click at the same place soon after Esc during the first press of a polygon', () => {
        press(2, 5);
        cancel('escape');
        polygon().onPointerUp(2, 5, drawingContext);

        expect(clickSoon(2, 5)).toBe(false);
        expect(polygon().isOpen()).toBe(false);
      });

      // Measured in Windows 95 Paint (2 of 2 each).
      test.each<[string, number, [number, number]]>([
        ['at the same place 2 s', 2000, [2, 5]],
        ['away 0.6 s', 600, [8, 5]],
      ])(
        'takes a click %s after Esc during the first press as a step that starts no polygon',
        (_, gap, [x, y]) => {
          press(2, 5);
          cancel('escape');
          polygon().onPointerUp(2, 5, drawingContext);
          clock.time += gap;
          polygon().onPointerDown(x, y, drawingContext, black);

          expect(polygon().onPointerUp(x, y, drawingContext)).toBe(true);
          expect(polygon().isOpen()).toBe(false);
        },
      );

      // Measured in Windows 95 Paint (2 of 2).
      test('keeps the press that closes a polygon by a double click at Esc', () => {
        press(3, 1);
        polygon().onPointerUp(8, 1, drawingContext);
        expect(polygon().keepsDragOnEscape()).toBe(false);
        press(8, 4);
        polygon().onPointerUp(8, 4, drawingContext);
        clock.time += 150;
        polygon().onPointerDown(8, 4, drawingContext, black);

        expect(polygon().keepsDragOnEscape()).toBe(true);
        expect(polygon().onPointerUp(8, 4, drawingContext)).toBe(true);
        expect(polygon().isOpen()).toBe(false);
      });
    });

    test('takes them out at the press, leaves the dot and starts a polygon', () => {
      press(2, 5);

      expect(picture.rows).toEqual(rows(false, true, 2));
      expect(polygon().isOpen()).toBe(true);
    });

    /**
     * Expects the sides through Undo of the dot, B and A, and through
     * Repeat of all three again.
     */
    function expectSidesThroughUndoAndRepeat(): void {
      expect(picture.rows).toEqual(rows(true, true, 2));
      history.undo();
      expect(picture.rows).toEqual(rows(true, false, 2));
      history.undo();
      expect(picture.rows).toEqual(rows(true, false, 1));
      history.undo();
      expect(picture.rows).toEqual(rows(true, false, 0));
      history.redo();
      history.redo();
      history.redo();
      expect(picture.rows).toEqual(rows(true, true, 2));
    }

    test('gives them back into the picture for the other button during the press, and Undo keeps them', () => {
      press(2, 5);
      polygon().onPointerMove(4, 5, drawingContext);
      cancel('other-button');
      polygon().onPointerUp(4, 5, drawingContext);
      polygon().onCancel(drawingContext);

      expect(history.hideLeftPixels()).toBe(false);
      expectSidesThroughUndoAndRepeat();
    });

    test('gives them back into the picture for Esc during the press', () => {
      press(2, 5);
      polygon().onPointerMove(4, 5, drawingContext);
      cancel('escape');
      polygon().onPointerUp(4, 5, drawingContext);

      expect(history.hideLeftPixels()).toBe(false);
      expectSidesThroughUndoAndRepeat();
    });

    test('keeps them out after the release, and gives them back at Esc', () => {
      press(1, 5);
      polygon().onPointerMove(6, 5, drawingContext);
      polygon().onPointerUp(6, 5, drawingContext);
      expect(picture.rows).toEqual(rows(false, true, 2));

      expect(polygon().onCancel(drawingContext)).toBe(true);

      expectSidesThroughUndoAndRepeat();
    });

    test('keeps them out while further corners are set', () => {
      press(2, 4);
      polygon().onPointerUp(5, 4, drawingContext);
      press(5, 5);
      polygon().onPointerUp(5, 5, drawingContext);

      expect(picture.rows).toEqual(rows(false, true, 2));
      polygon().onCancel(drawingContext);
      expect(picture.rows).toEqual(rows(true, true, 2));
    });

    test('never gives them back once the polygon is closed', () => {
      press(2, 4);
      polygon().onPointerUp(5, 4, drawingContext);
      press(5, 5);
      polygon().onPointerUp(5, 5, drawingContext);
      clock.time += 100;
      polygon().onPointerDown(5, 5, drawingContext, black);
      expect(polygon().onPointerUp(5, 5, drawingContext)).toBe(true);
      history.commit();
      expect(picture.rows).toEqual([
        ...rows(false, true, 2).slice(0, 4),
        '..####.....',
        '....##.....',
        ...rows(false, true, 2).slice(6),
      ]);

      history.undo();
      expect(picture.rows).toEqual(rows(false, true, 2));
      history.undo();
      expect(picture.rows).toEqual(rows(false, false, 2));
      history.undo();
      expect(picture.rows).toEqual(rows(false, false, 1));
    });

    const other: ToolColor = {
      stroke: { key: 'secondary', value: '#ffffff' },
      fill: { key: 'primary', value: '#000000' },
    };

    /**
     * Draws the first side of a new polygon and presses the other button:
     * on sides that are not off the screen, that sets a corner.
     */
    function expectCornerForOtherButton(): void {
      press(1, 2);
      polygon().onPointerUp(4, 2, drawingContext);
      clock.time += 1000;
      polygon().onPointerDown(4, 3, drawingContext, other);

      expect(polygon().isOpen()).toBe(true);
    }

    test('starts afresh once the polygon is closed', () => {
      press(2, 4);
      polygon().onPointerUp(5, 4, drawingContext);
      press(5, 5);
      polygon().onPointerUp(5, 5, drawingContext);
      clock.time += 100;
      polygon().onPointerDown(5, 5, drawingContext, black);
      polygon().onPointerUp(5, 5, drawingContext);

      expectCornerForOtherButton();
    });

    test('starts afresh once Esc has given them back', () => {
      press(1, 5);
      polygon().onPointerUp(6, 5, drawingContext);
      polygon().onCancel(drawingContext);
      history.wipeLeftPixels();

      expectCornerForOtherButton();
    });

    test('sets a corner for the other button once the polygon has more sides', () => {
      press(2, 4);
      polygon().onPointerUp(5, 4, drawingContext);
      press(5, 5);
      polygon().onPointerUp(5, 5, drawingContext);
      clock.time += 1000;
      polygon().onPointerDown(4, 5, drawingContext, other);

      expect(polygon().isOpen()).toBe(true);
      expect(picture.rows).toEqual(rows(false, true, 2));
    });

    test('leaves only its own side at Undo, which the next press wipes', () => {
      press(1, 5);
      polygon().onPointerUp(6, 5, drawingContext);
      expect(polygon().onUndo(drawingContext)).toBe(false);
      expect(picture.rows).toEqual([
        ...rows(false, true, 2).slice(0, 5),
        '.#####.....',
        ...rows(false, true, 2).slice(6),
      ]);
      history.undo();
      expect(picture.rows).toEqual([
        ...rows(false, false, 2).slice(0, 5),
        '.#####.....',
        ...rows(false, false, 2).slice(6),
      ]);

      press(2, 3);

      expect(polygon().isOpen()).toBe(false);
      expect(picture.rows).toEqual(rows(false, false, 2));
    });
  });

  test('leaves the last step to Undo and Repeat, with nothing to finish, when no polygon is open', () => {
    expect(stage.tool.onUndo?.(stage.drawingContext)).toBe(false);
    expect(stage.tool.onRepeat?.(stage.drawingContext)).toBe(true);
  });

  test('only discards a polygon for Undo whose first side is still dragged', () => {
    stage.drawingContext.history = {
      commit: jest.fn(),
      canUndo: () => true,
      hideHeldPixels: () => false,
      hideLeftPixels: () => false,
      wipeLeftPixels: () => false,
    } as unknown as typeof stage.drawingContext.history;
    stage.press(triangle[0]);
    stage.moveTo(triangle[1]);

    expect(stage.tool.onUndo?.(stage.drawingContext)).toBe(true);

    expect(stage.context.pixels.size).toBe(0);
    expect(polygon().isOpen()).toBe(false);
  });

  // The canvas records a step that can be undone unless the tool says that a
  // release has not changed the picture.
  test('reports that only the click that closes the polygon changes the picture', () => {
    expect(stage.drag(triangle[0], triangle[1])).toBe(false);
    clock.time += 1000;
    expect(stage.drag(triangle[2], triangle[2])).toBe(false);
    clock.time += 100;
    expect(stage.drag(triangle[2], triangle[2])).toBe(true);
  });

  // Measured in Windows 95 Paint, on a picture that never had sides: a
  // click without a move draws nothing and is a step (3 of 3).
  test('reports a step for a click without a move', () => {
    expect(stage.drag(triangle[0], triangle[0])).toBe(true);
    expect(stage.context.pixels.size).toBe(0);
    expect(polygon().isOpen()).toBe(false);
  });

  // Measured in Windows 95 Paint: two such clicks, at the same place or at
  // two places, are two steps, and the second draws no side (2 of 2 each).
  test.each([
    ['at the same place', triangle[0]],
    ['at another place', triangle[1]],
  ])('starts anew for a second click without a move %s', (_, second) => {
    stage.drag(triangle[0], triangle[0]);
    clock.time += 1000;

    expect(stage.drag(second, second)).toBe(true);
    expect(stage.context.pixels.size).toBe(0);
    expect(polygon().isOpen()).toBe(false);
  });

  test('reports no step for a first side that ends next to its start', () => {
    expect(stage.drag(triangle[0], [11, 6])).toBe(false);
    expect(polygon().isOpen()).toBe(false);
  });

  test('reports a change when a corner next to the start closes the polygon', () => {
    stage.drag(triangle[0], triangle[1]);
    click(triangle[2]);
    clock.time += 1000;

    expect(stage.drag(triangle[0], triangle[0])).toBe(true);
  });

  test('reports no change for a polygon that is discarded', () => {
    clock.time += 1000;

    expect(stage.drag([10, 5], [11, 6])).toBe(false);
    expect(stage.context.pixels.size).toBe(0);
  });

  test('has nothing to close when no polygon is being drawn', () => {
    expect(stage.tool.onFinish?.(stage.drawingContext)).toBe(false);

    expect(stage.context.pixels.size).toBe(0);
  });

  // Measured in Windows 95: a polygon that is closed with only its first
  // side is drawn as a line, also by the fill style without an outline.
  test('draws a polygon with only its first side as a line', () => {
    stage.drag(triangle[0], triangle[1]);

    expect(stage.tool.onFinish?.(stage.drawingContext)).toBe(true);

    expect(stage.context.draw(10, 5, 9, 1)).toEqual(['#########']);
    expect(stage.context.pixels.size).toBe(9);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('discards a polygon while its first side is still being dragged', () => {
    stage.press(triangle[0]);
    stage.moveTo(triangle[1]);

    expect(stage.tool.onFinish?.(stage.drawingContext)).toBe(false);

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('draws nothing for a click without a drag', () => {
    click([10, 5]);
    click([20, 5]);
    click([15, 12]);

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('starts a new polygon after the previous one was closed', () => {
    drawPolygon(stage, triangle, clock);
    clock.time += 1000;
    stage.drag([10, 15], [18, 15]);

    expect(stage.previewContext.draw(10, 15, 9, 1)).toEqual(['########.']);
    expect(stage.context.draw(10, 5, 9, 5)).toEqual(outlinedTriangle);
  });

  // Measured in Windows 95: a side of 31 by 21 pixels is shown as "32x22" with
  // a line width of one pixel and as "36x26" with a line width of three.
  test.each([
    [1, 2, 32, 22],
    [3, 6, 36, 26],
  ])(
    'reports the size of the polygon, extended by the line width %i',
    (lineWidth, pressed, width, height) => {
      stage.drawingContext.lineWidth = lineWidth;

      stage.press([100, 100]);
      expect(stage.statusBar.area).toEqual({ width: pressed, height: pressed });

      stage.moveTo([130, 120]);
      expect(stage.statusBar.area).toEqual({ width, height });

      // Unlike the other shape tools, it leaves the position to the pointer.
      expect(stage.statusBar.coordinate).toBeUndefined();
    },
  );

  test('reports the size of the box around all corners', () => {
    stage.drag([100, 100], [130, 120]);
    clock.time += 1000;
    stage.press([150, 160]);
    expect(stage.statusBar.area).toEqual({ width: 52, height: 62 });

    stage.moveTo([110, 150]);
    stage.release([110, 150]);
    expect(stage.statusBar.area).toEqual({ width: 32, height: 52 });
  });

  test('removes the size from the status bar when the polygon is closed', () => {
    drawPolygon(stage, triangle, clock);

    expect(stage.statusBar.area).toBeFalsy();
  });

  test('draws nothing without a canvas', () => {
    stage.drawingContext.canvas = null;

    drawPolygon(stage, triangle, clock);

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });
});
