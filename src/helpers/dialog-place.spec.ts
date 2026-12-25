import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import {
  centreIn,
  CUSTOM_ZOOM_PLACE,
  FLIP_AND_ROTATE_PLACE,
  fillsBox,
  getDialogRoom,
  getPaintWindowBox,
  holdsView,
  isWholeBox,
  keepDialogOnPage,
  placeBelowMenuBar,
  scrollsInDialog,
  showsFocusOnPage,
} from './dialog-place';

/**
 * Returns a dialog at the given place of the page in a root that holds a
 * menu bar at the given place, or none.
 */
function createDialog(
  host: { left: number; top: number },
  bar?: { left: number; bottom: number },
) {
  const root = {
    querySelector: (selector: string) =>
      selector === 'paint-menu-bar' && bar
        ? { getBoundingClientRect: () => bar }
        : null,
  };
  return {
    getRootNode: () => root,
    getBoundingClientRect: () => host,
  } as unknown as HTMLElement;
}

function createWindow() {
  return { position: { x: 100, y: 50 }, moveWindow: jest.fn() };
}

describe('placeBelowMenuBar', () => {
  // Measured in Windows 95 Paint: Options > Edit Colors at (7, 42),
  // Stretch and Skew at (31, 120), Flip and Rotate at (52, 68) and Custom
  // Zoom at (28, 68) from the corner of Paint's window, below a menu bar
  // whose lower left corner, (4, 42) of the window, gives them the offsets
  // (3, 0), (27, 78), (48, 26) and (24, 26).
  test.each([
    [
      { x: 3, y: 0 },
      { x: 3, y: 20 },
    ],
    [
      { x: 27, y: 78 },
      { x: 27, y: 98 },
    ],
    [
      { x: 48, y: 26 },
      { x: 48, y: 46 },
    ],
    [
      { x: 24, y: 26 },
      { x: 24, y: 46 },
    ],
  ])('places the frame at %o from the bar', (place, position) => {
    const window = createWindow();

    placeBelowMenuBar(
      createDialog({ left: 0, top: 0 }, { left: 0, bottom: 20 }),
      window,
      place,
    );

    expect(window.position).toEqual(position);
    expect(window.moveWindow).toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: "<dialog> <x y>", Flip and Rotate and
  // Custom Zoom from the corner of Paint's window, whose menu bar has its
  // lower left corner at (4, 42).
  const PLACES: Record<string, Point> = {
    'Flip and Rotate': FLIP_AND_ROTATE_PLACE,
    'Custom Zoom': CUSTOM_ZOOM_PLACE,
  };
  test.each(['Flip and Rotate 52 68', 'Custom Zoom 28 68'])(
    'places "%s" as measured',
    (line) => {
      const [x, y] = line.split(' ').slice(-2).map(Number);
      const window = createWindow();

      placeBelowMenuBar(
        createDialog({ left: 0, top: 0 }, { left: 4, bottom: 42 }),
        window,
        PLACES[line.split(' ').slice(0, -2).join(' ')],
      );

      expect(window.position).toEqual({ x, y });
    },
  );

  test('counts from the dialog, which lies over its application', () => {
    const window = createWindow();

    placeBelowMenuBar(
      createDialog({ left: 60, top: 140 }, { left: 64, bottom: 160 }),
      window,
      { x: 3, y: 0 },
    );

    expect(window.position).toEqual({ x: 7, y: 20 });
  });

  test('leaves the window where it is without a menu bar', () => {
    const window = createWindow();

    placeBelowMenuBar(createDialog({ left: 0, top: 0 }), window, {
      x: 3,
      y: 0,
    });

    expect(window.position).toEqual({ x: 100, y: 50 });
    expect(window.moveWindow).not.toHaveBeenCalled();
  });

  test('does nothing without a window', () => {
    expect(() =>
      placeBelowMenuBar(
        createDialog({ left: 0, top: 0 }, { left: 0, bottom: 20 }),
        undefined,
        { x: 3, y: 0 },
      ),
    ).not.toThrow();
  });
});

/**
 * The screen of the readings, 800 by 600 pixels, without the task bar from
 * row 572 on: the room of Windows 95's dialogs.
 */
const SCREEN = { x: 0, y: 0, width: 800, height: 572 };

/**
 * The dialogs of Windows 95 Paint: their sizes, and where they open from
 * the corner of Paint's window of 275 by 400 pixels: centred on it, or at
 * a fixed offset. Edit Colors is kept as if it were as wide as expanded.
 */
const DIALOGS: Record<
  string,
  { width: number; height: number; offset?: Point; keptWidth?: number }
> = {
  Attributes: { width: 306, height: 179 },
  About: { width: 348, height: 283 },
  Flip: { width: 306, height: 201, offset: { x: 52, y: 68 } },
  Stretch: { width: 384, height: 270, offset: { x: 31, y: 120 } },
  Zoom: { width: 306, height: 163, offset: { x: 28, y: 68 } },
  Colors: { width: 225, height: 324, offset: { x: 7, y: 42 }, keptWidth: 453 },
};

/**
 * Reads a line of a table below: "<dialog> <wx> <wy> <x> <y>", the corner
 * of Paint's window and where the dialog lay.
 */
function readLine(line: string): {
  name: string;
  window: Point;
  kept: Point;
} {
  const [name, wx, wy, x, y] = line.split(' ');
  return {
    name,
    window: { x: Number(wx), y: Number(wy) },
    kept: { x: Number(x), y: Number(y) },
  };
}

describe('keepDialogOnPage', () => {
  // Measured in Windows 95 Paint: Paint's window low on the screen, at its
  // right and partly left of it.
  test.each([
    'Attributes 100 459 84 393',
    'About 100 459 63 289',
    'Flip 100 459 152 367',
    'Stretch 100 459 131 298',
    'Zoom 100 459 128 405',
    'Colors 100 459 107 244',
    'Attributes 525 459 494 393',
    'About 525 459 452 289',
    'Flip 525 459 494 367',
    'Stretch 525 459 416 298',
    'Zoom 525 459 494 405',
    'Colors 525 459 347 244',
    'Attributes -150 -18 0 93',
    'About -150 -18 0 41',
    'Flip -150 -18 0 50',
    'Stretch -150 -18 0 102',
    'Zoom -150 -18 0 50',
    'Colors -150 -18 0 24',
    'Flip -24 -18 28 50',
    'Stretch -24 -18 7 102',
    'Zoom -24 -18 4 50',
  ])('keeps the dialog of "%s"', (line) => {
    const { name, window, kept } = readLine(line);
    const { width, height, offset, keptWidth } = DIALOGS[name];
    const place = offset
      ? { x: window.x + offset.x, y: window.y + offset.y }
      : {
          x: window.x + 137 - Math.floor(width / 2),
          y: window.y + 200 - Math.floor(height / 2),
        };
    expect(
      keepDialogOnPage(
        place,
        { width: keptWidth ?? width, height },
        SCREEN,
        offset ? 'offset' : 'centred',
      ),
    ).toEqual(kept);
  });

  // Measured in Windows 95 Paint: the message boxes, centred on Paint's
  // window or on the Attributes dialog.
  test.each<[string, number, number, number, number, number, number]>([
    ['"5 characters", Attributes at (650, 500)', 671, 530, 264, 119, 536, 453],
    ['"Save changes", the window at (102, 459)', 106, 600, 266, 119, 106, 453],
    ['black and white, the window at (102, 99)', -9, 236, 497, 126, 0, 236],
  ])('keeps the message %s at (%i, %i)', (_, px, py, w, h, x, y) => {
    expect(
      keepDialogOnPage(
        { x: px, y: py },
        { width: w, height: h },
        SCREEN,
        'centred',
      ),
    ).toEqual({ x, y });
  });

  // Not measured: a dialog larger than the room keeps its upper left corner
  // in it.
  test.each<[string, number, number, number, number, number, number]>([
    ['wider', 306, 179, 100, 50, 0, 50],
    ['higher', 200, 400, 30, 300, 30, 0],
  ])(
    'keeps a dialog %s than the room at its left and top',
    (_, w, h, px, py, x, y) => {
      expect(
        keepDialogOnPage(
          { x: px, y: py },
          { width: w, height: h },
          { x: 0, y: 0, width: 267, height: 374 },
          'centred',
        ),
      ).toEqual({ x, y });
    },
  );

  test('keeps a dialog below the room’s top', () => {
    expect(
      keepDialogOnPage(
        { x: 10, y: -30 },
        { width: 100, height: 100 },
        { x: 0, y: 20, width: 267, height: 374 },
        'offset',
      ),
    ).toEqual({ x: 10, y: 20 });
  });
});

describe('keepDialogOnPage with the part of the page that shows', () => {
  // The application's own: a dialog larger than the room uses the part of
  // the page that shows.
  const room = { x: 624, y: 98, width: 400, height: 400 };
  const visible = { x: 0, y: 0, width: 1024, height: 768 };
  test.each([
    ['wider than the room', 497, 132, 300, 200, 527, 200],
    ['higher than the room', 300, 500, 700, 50, 700, 98],
    ['wider than what shows', 1100, 132, 300, 200, 0, 200],
  ])('moves a window %s back', (_, width, height, px, py, x, y) => {
    expect(
      keepDialogOnPage(
        { x: px, y: py },
        { width, height },
        room,
        'centred',
        visible,
      ),
    ).toEqual({ x, y });
  });

  test('keeps the gap of the offset dialogs also there', () => {
    expect(
      keepDialogOnPage(
        { x: 700, y: 300 },
        { width: 300, height: 700 },
        room,
        'offset',
        visible,
      ),
    ).toEqual({ x: 700, y: 64 });
  });
});

describe('centreIn', () => {
  // Measured in Windows 95 Paint: "<window x y w h> <dialog w h> <x y>",
  // dialogs and message boxes centred on Paint's window (maximized: the
  // work area of 800 by 572), on a dialog or on the thumbnail, read where
  // they were not kept off an edge ("-" where they were, in that
  // direction). The readings hold all four kinds of odd and even sizes in
  // both directions. Half of the difference, rounded, would miss 16 of
  // them by one: nine columns, where the window's width is odd and the
  // dialog's even, and seven rows, where the window's height is odd and
  // the dialog's even; rounded down, it would miss 28 by one, where the
  // window's size is even and the dialog's odd.
  test.each([
    '480 150 275 400 306 179 464 261',
    '464 261 306 179 264 119 485 291',
    '0 0 800 572 306 179 247 197',
    '0 0 800 572 348 283 226 145',
    '0 0 800 572 497 126 152 223',
    '0 0 800 572 239 126 281 223',
    '0 0 800 572 242 126 279 223',
    '0 0 800 572 266 119 267 227',
    '0 0 800 572 240 119 280 227',
    '480 150 275 400 348 283 443 209',
    '0 111 306 179 264 119 21 141',
    '494 283 306 179 264 119 515 313',
    '0 93 306 179 264 119 21 123',
    '0 0 275 400 348 283 - 59',
    '525 0 275 400 348 283 - 59',
    '0 172 275 400 348 283 - 231',
    '525 172 275 400 348 283 - 231',
    '262 86 275 400 348 283 225 145',
    '262 86 275 400 497 126 151 223',
    '262 86 276 401 497 126 152 223',
    '111 30 276 401 497 126 1 167',
    '150 50 276 401 497 126 40 187',
    '200 120 276 401 497 126 90 257',
    '300 20 276 401 497 126 190 157',
    '350 150 276 401 497 126 240 287',
    '400 100 276 401 497 126 290 237',
    '100 50 500 450 266 119 217 216',
    '0 50 275 400 266 119 4 191',
    '75 56 120 120 266 119 2 57',
    '102 99 275 400 266 119 106 240',
    '100 100 275 400 306 179 84 211',
    '300 50 275 400 306 179 284 161',
    '84 211 306 179 264 119 105 241',
    '284 161 306 179 264 119 305 191',
    '100 100 275 400 348 283 63 159',
    '300 50 275 400 348 283 263 109',
  ])('centres "%s"', (line) => {
    const [x, y, width, height, w, h, left, top] = line.split(' ');
    const place = centreIn(
      { x: +x, y: +y, width: +width, height: +height },
      { width: +w, height: +h },
    );
    expect(place).toEqual({
      x: left === '-' ? place.x : +left,
      y: +top,
    });
  });
});

describe('getPaintWindowBox', () => {
  // Measured in Windows 95 Paint: the smallest window, 275 by 400 pixels,
  // has 267 by 374 pixels inside its frame of 4 pixels and below its title
  // bar of 18 rows.
  test('is the window around the application', () => {
    expect(getPaintWindowBox({ x: 4, y: 22, width: 267, height: 374 })).toEqual(
      { x: 0, y: 0, width: 275, height: 400 },
    );
  });

  // Measured in Windows 95 Paint: "<window x y w h> <dialog w h> <x y>",
  // Attributes (306 by 179), About (348 by 283), the questions about black
  // and white (497 by 126), to save (266 by 119) and to enlarge the picture
  // (318 by 119) centred on Paint's window, read where they were not kept
  // off an edge. Here the box is the application's inside the window.
  test.each([
    '262 86 275 400 306 179 246 197',
    '262 86 275 400 348 283 225 145',
    '262 86 275 400 497 126 151 223',
    '262 86 275 400 266 119 266 227',
    '262 86 275 400 318 119 240 227',
    '262 86 276 401 306 179 247 197',
    '262 86 276 401 348 283 226 145',
    '262 86 276 401 497 126 152 223',
    '262 86 276 401 318 119 241 227',
    '0 172 275 400 266 119 4 313',
    '525 0 275 400 266 119 529 141',
    '300 20 276 401 266 119 305 161',
  ])('centres a dialog on the application as "%s"', (line) => {
    const [x, y, w, h, width, height, left, top] = line.split(' ').map(Number);
    const app = { x: x + 4, y: y + 22, width: w - 8, height: h - 26 };
    expect(centreIn(getPaintWindowBox(app), { width, height })).toEqual({
      x: left,
      y: top,
    });
  });
});

describe('getDialogRoom', () => {
  test('is the part of the application that the view shows', () => {
    expect(
      getDialogRoom(
        { x: 60, y: -1000, width: 400, height: 1300 },
        { width: 300, height: 600 },
      ),
    ).toEqual({ x: 60, y: 0, width: 240, height: 300 });
  });

  test.each([
    ['left of', { x: -50, y: 10, width: 400, height: 300 }, 0, 10, 350, 300],
    ['above', { x: 10, y: -50, width: 400, height: 300 }, 10, 0, 400, 250],
  ])(
    'is the part of an application that begins %s the view',
    (_, app, x, y, width, height) => {
      expect(getDialogRoom(app, { width: 800, height: 600 })).toEqual({
        x,
        y,
        width,
        height,
      });
    },
  );

  test.each([
    ['a column', { x: 799, y: 10, width: 400, height: 300 }, 1, 300],
    ['a row', { x: 10, y: 599, width: 400, height: 300 }, 400, 1],
  ])('is the one %s that shows', (_, app, width, height) => {
    expect(getDialogRoom(app, { width: 800, height: 600 })).toMatchObject({
      width,
      height,
    });
  });

  test.each([
    ['right of', { x: 800, y: 10, width: 400, height: 300 }],
    ['below', { x: 10, y: 600, width: 400, height: 300 }],
  ])('is the whole application %s the view', (_, app) => {
    expect(getDialogRoom(app, { width: 800, height: 600 })).toEqual(app);
  });

  test('is the whole application where the view shows none of it', () => {
    const app = { x: 60, y: 900, width: 400, height: 300 };
    expect(getDialogRoom(app, { width: 800, height: 600 })).toEqual(app);
  });
});

describe('scrollsInDialog', () => {
  const box = { width: 267, height: 374 };
  const whole = { x: 0, y: 0, ...box };
  const small = { x: 27, y: 54, width: 240, height: 320 };

  test.each<[string, number, number, boolean]>([
    ['wider', 306, 179, true],
    ['higher', 200, 400, true],
    ['as large', 267, 374, false],
  ])(
    'scrolls a window %s than the box that is the view',
    (_, width, height, scrolls) => {
      expect(scrollsInDialog({ width, height }, whole, box)).toBe(scrolls);
    },
  );

  test('scrolls a larger window over the body that holds the view', () => {
    expect(
      scrollsInDialog({ width: 306, height: 179 }, small, box, whole),
    ).toBe(true);
  });

  test.each([
    ['no body', undefined],
    ['another body', { x: 0, y: 0, width: 600, height: 374 }],
  ])(
    'leaves a larger window over a box that holds the view with %s',
    (_, body) => {
      expect(
        scrollsInDialog({ width: 306, height: 179 }, small, box, body),
      ).toBe(false);
    },
  );

  test('leaves a window that fits the body that holds the view', () => {
    expect(
      scrollsInDialog({ width: 260, height: 300 }, small, box, whole),
    ).toBe(false);
  });

  // A box that is not the view, nor a body that holds it: one that the
  // view shows in part, as where a host page was scrolled, one inside a
  // larger view, and one that holds a smaller view, as a box that a page
  // enlarges with a transform.
  test.each([
    [{ x: 10, y: 0, width: 267, height: 374 }],
    [{ x: 0, y: 10, width: 267, height: 374 }],
    [{ x: -10, y: 0, width: 257, height: 374 }],
    [{ x: 0, y: 0, width: 300, height: 374 }],
    [{ x: -100, y: -569, width: 800, height: 600 }],
    [small],
  ])('leaves a window where the view is %j of the box', (visible) => {
    expect(scrollsInDialog({ width: 306, height: 179 }, visible, box)).toBe(
      false,
    );
  });
});

describe('showsFocusOnPage', () => {
  const box = { width: 267, height: 374 };
  const whole = { x: 0, y: 0, ...box };

  test.each([
    [{ x: 0, y: 0, width: 240, height: 320 }],
    [{ x: 27, y: 54, width: 240, height: 320 }],
    [{ x: 0, y: 0, width: 267, height: 300 }],
  ])('shows the focus where the body holds the view %j', (view) => {
    expect(showsFocusOnPage(view, box, whole)).toBe(true);
  });

  test.each<[string, Box, Box | undefined]>([
    ['the body is the view', whole, whole],
    [
      'no body holds the box',
      { x: 0, y: 0, width: 240, height: 320 },
      undefined,
    ],
    [
      'the box is not the body',
      { x: 0, y: 0, width: 240, height: 320 },
      { x: -60, y: 0, width: 400, height: 374 },
    ],
    [
      'the box does not hold the view',
      { x: 30, y: 0, width: 240, height: 320 },
      whole,
    ],
  ])('leaves the focus where %s', (_, view, body) => {
    expect(showsFocusOnPage(view, box, body)).toBe(false);
  });
});

describe('isWholeBox', () => {
  const box = { width: 267, height: 374 };

  test.each([
    [{ x: 0.5, y: -0.5, width: 267.5, height: 373.5 }, true],
    [{ x: 0.6, y: 0, width: 267, height: 374 }, false],
    [{ x: -0.6, y: 0, width: 267, height: 374 }, false],
    [{ x: 0, y: 0, width: 266.4, height: 374 }, false],
    [{ x: 0, y: -0.6, width: 267, height: 374 }, false],
    [{ x: 0, y: 0, width: 267.6, height: 374 }, false],
    [{ x: 0, y: 0, width: 267, height: 373.4 }, false],
  ])('tells whether %j is the box, to half a pixel', (inner, whole) => {
    expect(isWholeBox(inner, box)).toBe(whole);
  });
});

describe('holdsView', () => {
  const box = { width: 267, height: 374 };

  test.each<[string, Box, boolean]>([
    ['the same', { x: 0, y: 0, width: 267, height: 374 }, true],
    ['a smaller, scrolled', { x: 27, y: 54, width: 240, height: 320 }, true],
    ['a larger', { x: -100, y: -50, width: 800, height: 600 }, false],
    ['a moved', { x: 10, y: 0, width: 267, height: 374 }, false],
    ['to half a pixel', { x: -0.5, y: -0.5, width: 268, height: 375 }, true],
    [
      'not past half a pixel left',
      { x: -0.6, y: 0, width: 200, height: 300 },
      false,
    ],
    [
      'not past half a pixel up',
      { x: 0, y: -0.6, width: 200, height: 300 },
      false,
    ],
    [
      'not past half a pixel right',
      { x: 67.6, y: 0, width: 200, height: 300 },
      false,
    ],
    [
      'not past half a pixel down',
      { x: 0, y: 74.6, width: 200, height: 300 },
      false,
    ],
  ])('tells whether a box holds %s view', (_, view, holds) => {
    expect(holdsView(view, box)).toBe(holds);
  });
});

describe('fillsBox', () => {
  const body = { x: 10, y: 20, width: 247, height: 354 };

  test.each<[string, Box, boolean]>([
    ['fills', { x: 10, y: 20, width: 247, height: 354 }, true],
    [
      'fills to half a pixel',
      { x: 10.5, y: 19.5, width: 246.5, height: 354.5 },
      true,
    ],
    ['lies in', { x: 60, y: 69, width: 100, height: 100 }, false],
    ['is moved', { x: 11, y: 20, width: 247, height: 354 }, false],
    ['is lower', { x: 10, y: 20, width: 247, height: 300 }, false],
  ])('tells whether an application that %s fills the body', (_, app, fills) => {
    expect(fillsBox(app, body)).toBe(fills);
  });
});
