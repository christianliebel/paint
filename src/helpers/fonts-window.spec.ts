import type { Point } from '../models/point';
import type { TextContext } from '../models/text-context';
import {
  FONTS_WINDOW_SIZE,
  getFontsWindowPlace,
  moveFontsWindowForBox,
} from './fonts-window';

/**
 * Where the picture's first pixel lay on the screen of Windows 95 Paint in
 * the measurements: boxes are named by their place in the picture there.
 */
const PICTURE = { x: 66, y: 47 };

/**
 * Where the application's corner lay on that screen, inside the maximized
 * window's frame and below its title bar.
 */
const APP = { x: 4, y: 22 };

/**
 * The page of the measurements: the screen of 800 by 600 pixels.
 */
const PAGE = { x: 0, y: 0, width: 800, height: 600 };

/**
 * Returns where the window shows, given where it was ([x, y]) and the box
 * ([x, y, width, height] in the picture).
 */
const placeFor = (last: number[], box: number[]): Point => {
  const [x, y, width, height] = box;
  const screenBox = { x: PICTURE.x + x, y: PICTURE.y + y, width, height };
  return getFontsWindowPlace({ x: last[0], y: last[1] }, screenBox);
};

describe('getFontsWindowPlace', () => {
  it('is as large as measured', () => {
    expect(FONTS_WINDOW_SIZE).toEqual({ width: 343, height: 51 });
  });

  // Measured in Windows 95 Paint: the window's place before, the box (its
  // place in the picture and its size) and where the window showed.
  test.each<[string, number[], number[], number[]]>([
    ['the first box at (100, 100)', [145, 145], [100, 100, 200, 60], [145, 92]],
    ['a box at (300, 20)', [145, 70], [300, 20, 200, 60], [145, 12]],
    ['a box at (300, 30)', [145, 92], [300, 30, 100, 40], [145, 22]],
    ['a box at (100, 10)', [145, 22], [100, 10, 100, 40], [145, 2]],
    ['a box at the first row', [145, 12], [300, 0, 200, 60], [145, -8]],
    ['a box on the moved window', [400, 300], [400, 300, 100, 40], [400, 292]],
    ['a box on its last row', [145, 142], [300, 145, 200, 60], [145, 137]],
    ['a box on its last row, 2', [145, 137], [300, 140, 200, 60], [145, 132]],
    ['a box on its last column', [145, 132], [421, 100, 200, 60], [145, 92]],
  ])('moves out of the way of %s', (_case, last, box, place) => {
    expect(placeFor(last, box)).toEqual<Point>({ x: place[0], y: place[1] });
  });

  // Measured in Windows 95 Paint, except the last three cases: a box that
  // touches the window's first column or row from the left or from above,
  // or begins right after its last row, was not measured (only the column
  // after its last one was: a box there left it).
  test.each<[string, number[], number[]]>([
    ['below its last row', [145, 142], [300, 146, 100, 40]],
    ['further below', [145, 137], [300, 144, 200, 60]],
    ['after its last column', [145, 132], [422, 100, 200, 60]],
    ['to its right', [145, 92], [650, 20, 100, 40]],
    ['below it', [145, 2], [100, 300, 100, 40]],
    ['beside the moved window', [145, 200], [500, 150, 200, 60]],
    ['ending at its first column', [145, 300], [0, 280, 79, 40]],
    ['ending at its first row', [145, 300], [300, 213, 100, 40]],
    ['beginning after its last row', [145, 300], [300, 304, 100, 40]],
  ])('stays where it is for a box %s', (_case, last, box) => {
    expect(placeFor(last, box)).toEqual<Point>({ x: last[0], y: last[1] });
  });

  it('comes back onto the screen for the next box', () => {
    expect(placeFor([145, -8], [100, 200, 200, 60])).toEqual<Point>({
      x: 145,
      y: 0,
    });
  });
});

describe('moveFontsWindowForBox', () => {
  /**
   * Makes a box of 100 by 40 at the given place of the picture, with the
   * window where it was last, if given, and returns where the window lies.
   */
  const moveFor = (
    x: number,
    y: number,
    fontsWindow?: Point,
    places = { picture: PICTURE, app: APP },
    page = PAGE,
  ): Point => {
    const text: TextContext = {
      active: true,
      font: 'Arial',
      size: 12,
      showToolbar: false,
      bold: false,
      italic: false,
      underline: false,
      x,
      y,
      width: 100,
      height: 40,
      fontsWindow,
    };
    moveFontsWindowForBox(text, places, page);
    return text.fontsWindow ?? { x: NaN, y: NaN };
  };

  // Measured in Windows 95 Paint: "<window x y> <Fonts window x y>", where
  // the Fonts window showed first with Paint's window at the given place
  // (maximized at (0, 0)), not kept on the screen. The application's corner
  // lies at (4, 22) of the window, its picture's first pixel at (62, 25) of
  // the application; the box lies out of the way. The column is the
  // measured one; the row is the application's own: the application's top
  // edge, 7 rows below the measured row, as the window is kept from going
  // above it.
  test.each([
    '0 0 15 15',
    '300 150 315 165',
    '650 300 665 315',
    '200 100 215 115',
    '420 60 435 75',
    '-30 -18 -15 -3',
  ])('shows first at the window "%s"', (line) => {
    const [x, y, left, top] = line.split(' ').map(Number);
    const app = { x: x + 4, y: y + 22 };
    const picture = { x: app.x + 62, y: app.y + 25 };
    expect(moveFor(400, 400, undefined, { picture, app })).toEqual<Point>({
      x: left,
      y: top + 7,
    });
  });

  // Measured in Windows 95 Paint: with Paint's window at (100, 60) the
  // Fonts window showed first at (115, 75), with the picture's first pixel
  // at (166, 107) where the tool box was docked, at (109, 107) where it
  // was hidden, floating or docked at the right, at (166, 156) with the
  // colour box docked at the top and at (109, 156) with both. The row is
  // the application's own, as above.
  test.each(['166 107', '109 107', '166 156', '109 156'])(
    'shows first apart from the picture at "%s"',
    (line) => {
      const [x, y] = line.split(' ').map(Number);
      const places = { picture: { x, y }, app: { x: 104, y: 82 } };
      expect(moveFor(400, 400, undefined, places)).toEqual<Point>({
        x: 115,
        y: 82,
      });
    },
  );

  // The application's own: "<application's top> <row>", the first place at
  // the application's top edge, at the page's first row, below it, and
  // kept below it where the application begins above the page.
  test.each(['0 0', '60 60', '-40 0'])(
    'shows first at the top edge of the application "%s"',
    (line) => {
      const [top, row] = line.split(' ').map(Number);
      const app = { x: 150, y: top };
      const picture = { x: 213, y: top + 25 };
      expect(moveFor(400, 400, undefined, { picture, app })).toEqual<Point>({
        x: 161,
        y: row,
      });
    },
  );

  // Measured in Windows 95 Paint: the window at (145, 92) with the picture
  // at (66, 47), the place the reference installation had kept; a box at
  // (100, 10) moved it to row 2, one at (300, 200) left it there. Not
  // measured: the box at (10, 50), which reaches under the window only with
  // its width, follows the measured rule.
  test.each([
    [100, 10, 2],
    [300, 200, 92],
    [10, 50, 42],
  ])('moves from where the reference had it, box at (%d, %d)', (x, y, row) => {
    expect(moveFor(x, y, { x: 145, y: 92 })).toEqual<Point>({
      x: 145,
      y: row,
    });
  });

  // Measured in Windows 95 Paint: a box under the window at (100, 10) of the
  // picture moves it 55 rows above the box. Not measured: that box as the
  // first one, under the first place, here (15, 22) as the application keeps
  // it below its top edge.
  test('moves from its first place', () => {
    expect(moveFor(100, 10)).toEqual<Point>({ x: 15, y: 2 });
  });

  // Not measured: Windows 95 has the whole screen around Paint. A window
  // that lies completely off the page goes back to its first place; one
  // that shows a few pixels stays.
  test.each([
    ['out of the way', 400, 100, 400, 100],
    ['left of the page', -343, 100, 15, 22],
    ['right of the page', 800, 100, 15, 22],
    ['below the page', 145, 600, 15, 22],
    ['nearly off the page', -342, 599, -342, 599],
    ['right, within the page', 700, 100, 700, 100],
  ])('lies where it should when it was %s', (_case, x, y, x2, y2) => {
    expect(moveFor(300, 300, { x, y })).toEqual<Point>({ x: x2, y: y2 });
  });

  // The application's own: "<visible part x y> <window x y> <place x y>",
  // a page of 1024 by 500 pixels that shows the frame from the given place,
  // as a page that has scrolled down by more than its height or right by
  // more than its width, with the application's corner at (1100, 850), a
  // box at the picture's (300, 400) and the window where it was last.
  test.each([
    '0 900 400 1000 400 1000',
    '0 900 400 880 400 900',
    '0 900 400 800 400 900',
    '0 900 400 1399 400 1399',
    '0 900 400 1400 1111 900',
    '900 0 1200 100 1200 100',
    '900 0 557 100 1111 850',
    '900 0 1924 100 1111 850',
  ])('keeps the window in the visible part of the page "%s"', (line) => {
    const [left, top, x, y, placeX, placeY] = line.split(' ').map(Number);
    const app = { x: 1100, y: 850 };
    const picture = { x: app.x + 62, y: app.y + 25 };
    const page = { x: left, y: top, width: 1024, height: 500 };
    expect(moveFor(300, 400, { x, y }, { picture, app }, page)).toEqual({
      x: placeX,
      y: placeY,
    });
  });

  // The application's own: the first place at the visible part's first
  // row, where the application begins above it.
  test('shows first at the first row of the visible part of the page', () => {
    const app = { x: 1100, y: 850 };
    const picture = { x: app.x + 62, y: app.y + 25 };
    const page = { x: 900, y: 900, width: 1024, height: 500 };
    expect(moveFor(300, 400, undefined, { picture, app }, page)).toEqual({
      x: 1111,
      y: 900,
    });
  });
});
