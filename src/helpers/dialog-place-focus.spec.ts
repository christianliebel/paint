import type { Box } from '../models/selection';
import {
  centreOnActiveWindow,
  centreOnApp,
  CUSTOM_ZOOM_PLACE,
  FLIP_AND_ROTATE_PLACE,
  placeBelowMenuBar,
} from './dialog-place';

/**
 * A part of a dialog that can take the focus.
 */
class Part {
  scrollIntoView = jest.fn();
  shadowRoot = null;
}

const rect = ({ x, y, width, height }: Box) =>
  ({ left: x, top: y, width, height }) as DOMRect;

/**
 * The page around a dialog, in pixels of the browser's view: the view, the
 * box that the dialog covers, the page's body with its padding and the
 * application with its margins (both in the elements' own pixels), and the
 * scale of the own pixels.
 */
interface Page {
  view: { width: number; height: number };
  scale: number;
  cover: Box;
  body: Box;
  padding: number;
  app: Box;
  margin: number;
}

let page: Page;
let resized: (() => void) | undefined;
/**
 * The frame of the application's thumbnail window, in pixels of the
 * browser's view, and whether it is the active window, or undefined while
 * it does not show.
 */
let thumbnail: { box: Box; active: boolean } | undefined;
/** The lower left corner of the application's menu bar. */
let menuBarCorner: { left: number; bottom: number } | undefined;

const px = (value: number) => `${value}px`;

/**
 * The application's own page, scrolled by `origin` and shown at `scale`:
 * the body is the box that the dialogs cover, and the application fills
 * the body inside its padding with its margins.
 */
function ownPage(
  view: { width: number; height: number },
  { origin = { x: 0, y: 0 }, scale = 1, padding = 0, margin = 0 } = {},
): Page {
  const body = {
    x: origin.x,
    y: origin.y,
    width: 267 * scale,
    height: 374 * scale,
  };
  const inset = (padding + margin) * scale;
  return {
    view,
    scale,
    cover: body,
    body,
    padding,
    app: {
      x: body.x + inset,
      y: body.y + inset,
      width: body.width - 2 * inset,
      height: body.height - 2 * inset,
    },
    margin,
  };
}

/**
 * A host page whose body, larger than the view, holds the application in a
 * box of 400 by 400 pixels; the dialogs cover the body.
 */
function hostPage(): Page {
  const body = { x: 0, y: 0, width: 1024, height: 1661 };
  return {
    view: { width: 1024, height: 768 },
    scale: 1,
    cover: body,
    body,
    padding: 0,
    app: { x: 60, y: 69, width: 400, height: 400 },
    margin: 0,
  };
}

/**
 * Finds the thumbnail and the menu bar in the root that a dialog lies in.
 */
function queryRoot(selector: string): unknown {
  if (selector === 'paint-menu-bar') {
    return menuBarCorner && { getBoundingClientRect: () => menuBarCorner };
  }
  if (selector !== 'paint-dialog-thumbnail' || !thumbnail) {
    return null;
  }
  const { box, active } = thumbnail;
  const window = {
    hasAttribute: (name: string) => name === 'inactive' && !active,
    getBoundingClientRect: () => rect(box),
  };
  return { shadowRoot: { querySelector: () => window } };
}

/**
 * Returns a dialog over its application, on the page, the listeners that
 * it was given for the focus, and a way to give a part of it the focus.
 */
function createDialog() {
  const listeners: ((event: unknown) => void)[] = [];
  const app = {
    localName: 'paint-app',
    isConnected: true,
    getBoundingClientRect: () => rect(page.app),
    getRootNode: () => ({}),
  };
  const body = { getBoundingClientRect: () => rect(page.body) };
  const shadowRoot = {
    activeElement: null as Part | null,
    addEventListener: (_: string, listener: (event: unknown) => void) =>
      listeners.push(listener),
  };
  const dialog = {
    style: { overflow: '' },
    shadowRoot,
    ownerDocument: { body },
    getBoundingClientRect: () => rect(page.cover),
    getRootNode: () => ({ host: app, querySelector: queryRoot }),
    addController: (controller: { hostConnected(): void }) =>
      controller.hostConnected(),
  };
  Object.assign(globalThis, {
    getComputedStyle: (element: unknown) => {
      const margin = px(element === app ? page.margin : 0);
      const padding = px(element === body ? page.padding : 0);
      return {
        width: px(page.cover.width / page.scale),
        marginTop: margin,
        marginRight: margin,
        marginBottom: margin,
        marginLeft: margin,
        getPropertyValue: (name: string) =>
          name.startsWith('padding') ? padding : '0px',
      };
    },
  });
  const focus = (part: Part) => {
    shadowRoot.activeElement = part;
    listeners.forEach((listener) => listener({ composedPath: () => [part] }));
  };
  return {
    dialog: dialog as unknown as HTMLElement,
    shadowRoot,
    focus,
    listeners,
  };
}

function createWindow(width: number, height: number) {
  return {
    position: { x: 0, y: 0 },
    moveWindow: jest.fn(),
    getBoundingClientRect: () =>
      rect({
        x: 0,
        y: 0,
        width: width * page.scale,
        height: height * page.scale,
      }),
  };
}

beforeEach(() => {
  resized = undefined;
  thumbnail = undefined;
  menuBarCorner = undefined;
  Object.assign(globalThis, {
    Element: Part,
    document: {
      get documentElement() {
        return { clientWidth: page.view.width, clientHeight: page.view.height };
      },
    },
    ResizeObserver: class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe = jest.fn();
      disconnect = jest.fn();
    },
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
});

/**
 * Places a window of the given size on the page, gives a part of it the
 * focus and returns that part and the dialog.
 */
function focusIn(width: number, height: number) {
  const { dialog, focus } = createDialog();
  centreOnApp(dialog, createWindow(width, height));
  const part = new Part();
  focus(part);
  return { dialog, part };
}

describe('centreOnApp and the focus', () => {
  test('brings a focused part into view on a page below the least size', () => {
    page = ownPage({ width: 200, height: 300 });

    const { dialog, part } = focusIn(265, 119);

    expect(dialog.style.overflow).toBe('');
    expect(part.scrollIntoView).toHaveBeenCalledWith({
      block: 'nearest',
      inline: 'nearest',
    });
  });

  test.each([
    ['scrolled', { origin: { x: -27, y: -54 } }],
    ['scrolled and enlarged', { origin: { x: -27, y: -54 }, scale: 2 }],
    ['with safe areas', { padding: 10, margin: 0 }],
    ['with margins of the application', { padding: 4, margin: 6 }],
    ['enlarged, with padding and margins', { scale: 2, padding: 4, margin: 6 }],
  ])(
    'brings a focused part into view on a page below the least size, %s',
    (_, options) => {
      page = ownPage({ width: 200, height: 300 }, options);

      expect(focusIn(265, 119).part.scrollIntoView).toHaveBeenCalled();
    },
  );

  test('leaves a focused part of a window that fits the view', () => {
    page = ownPage({ width: 267, height: 374 });

    expect(focusIn(265, 119).part.scrollIntoView).not.toHaveBeenCalled();
  });

  test('brings a focused part of a larger window into view in the dialog', () => {
    page = ownPage({ width: 267, height: 374 });

    const { dialog, part } = focusIn(348, 283);

    expect(dialog.style.overflow).toBe('auto');
    expect(part.scrollIntoView).toHaveBeenCalled();
  });

  test('leaves a focused part where the application does not fill the body', () => {
    page = hostPage();

    expect(focusIn(306, 179).part.scrollIntoView).not.toHaveBeenCalled();
  });

  test('leaves a focused part where the body is not the box', () => {
    page = ownPage({ width: 200, height: 300 });
    page.body = { x: 0, y: 0, width: 300, height: 374 };
    page.app = page.body;

    expect(focusIn(265, 119).part.scrollIntoView).not.toHaveBeenCalled();
  });

  test('scrolls a larger window inside the body that holds the view', () => {
    page = ownPage({ width: 240, height: 320 });

    expect(focusIn(348, 283).dialog.style.overflow).toBe('auto');
  });

  test('decides at the focus, also after a first place that did not need it', () => {
    page = ownPage({ width: 267, height: 374 });
    const { dialog, focus } = createDialog();
    centreOnApp(dialog, createWindow(265, 119));
    page = ownPage({ width: 200, height: 300 });
    const part = new Part();

    focus(part);

    expect(part.scrollIntoView).toHaveBeenCalled();
  });

  test('listens to the focus once, however often the window is kept', () => {
    page = ownPage({ width: 267, height: 374 });
    const { dialog, listeners } = createDialog();
    centreOnApp(dialog, createWindow(265, 119));

    resized?.();
    resized?.();

    expect(listeners).toHaveLength(1);
  });

  test('brings the focused part into view again after the page shrinks', () => {
    page = ownPage({ width: 1024, height: 768 });
    page.cover =
      page.body =
      page.app =
        { x: 0, y: 0, width: 1024, height: 768 };
    const { dialog, shadowRoot } = createDialog();
    centreOnApp(dialog, createWindow(348, 283));
    const part = new Part();
    shadowRoot.activeElement = part;
    page = ownPage({ width: 200, height: 300 });

    resized?.();

    expect(dialog.style.overflow).toBe('auto');
    expect(part.scrollIntoView).toHaveBeenCalled();
  });
});

describe('centreOnApp and the place', () => {
  /**
   * A host page of 1024 by 768 pixels whose body is the box that the
   * dialogs cover, with the application in the given box.
   */
  const pageWith = (app: Box): Page => {
    const body = { x: 0, y: 0, width: 1024, height: 768 };
    const view = { width: 1024, height: 768 };
    return { view, scale: 1, cover: body, body, padding: 0, app, margin: 0 };
  };

  // Measured in Windows 95 Paint: a dialog of w x h centred on Paint's
  // window of W x H at (x, y) lies at x + floor(W / 2) - floor(w / 2),
  // y + floor(H / 2) - floor(h / 2). Paint's window reaches 4 pixels past
  // the application's box at the sides and the bottom and 22 rows above
  // it: "<application x y w h> <window w h> <place x y>", the Attributes
  // dialog, a message box and a window of odd width, on applications of
  // even and odd sizes.
  test.each([
    '0 0 1024 768 306 179 359 286',
    '0 0 1024 768 265 99 380 326',
    '0 0 1024 768 305 179 360 286',
    '0 0 1023 767 306 179 358 285',
    '60 69 400 400 306 179 107 171',
  ])('places the window as "%s"', (line) => {
    const [x, y, width, height, w, h, left, top] = line.split(' ').map(Number);
    page = pageWith({ x, y, width, height });
    const { dialog } = createDialog();
    const window = createWindow(w, h);

    centreOnApp(dialog, window);

    expect(window.position).toEqual({ x: left, y: top });
  });
});

describe('centreOnApp and a dialog that stays open', () => {
  /**
   * Returns where a message of the given width, 119 high, shows when it is
   * centred on Stretch and Skew (384 by 270) at the given place, with the
   * application filling a page of 800 pixels by the given height.
   */
  const placeOverDialog = (
    { x, y }: { x: number; y: number },
    width: number,
    height: number,
  ): unknown => {
    const body = { x: 0, y: 0, width: 800, height };
    page = {
      view: { width: 800, height },
      scale: 1,
      cover: body,
      body,
      padding: 0,
      app: body,
      margin: 0,
    };
    const { dialog } = createDialog();
    const window = createWindow(width, 119);
    const over = {
      getBoundingClientRect: () => rect({ x, y, width: 384, height: 270 }),
    } as unknown as Element;

    centreOnApp(dialog, window, over);
    return window.position;
  };

  // Measured in Windows 95 Paint: the messages of Stretch and Skew (384 by
  // 270) about its numbers, 282, 188 and 276 by 119, centred on the dialog
  // at its first place and dragged by (150, 90), with Paint's window at
  // (100, 60) and at (40, 30): "<dialog x y> <message w> <place x y>", 11
  // readings (the first row twice: 999 and 0 bring the same message). The
  // application stands for the screen of 800 by 600 pixels.
  test.each([
    '131 180 282 182 256',
    '131 180 188 229 256',
    '131 180 276 185 256',
    '281 270 282 332 346',
    '281 270 276 335 346',
    '71 150 282 122 226',
    '71 150 188 169 226',
    '71 150 276 125 226',
    '221 240 282 272 316',
    '221 240 276 275 316',
  ])('places the message as "%s"', (line) => {
    const [x, y, width, left, top] = line.split(' ').map(Number);
    expect(placeOverDialog({ x, y }, width, 600)).toEqual({ x: left, y: top });
  });

  // Measured in Windows 95 Paint: the message about a number out of range
  // in Stretch (282 by 119) with Stretch and Skew dragged to the screen's
  // edges: "<dialog x y> <place x y>", 10 readings. It ends at the
  // screen's last column, 799, and at row 571 above the task bar, and
  // begins at column 0 at the earliest. The application stands for the
  // screen above the task bar, 800 by 572 pixels.
  test.each([
    '601 180 518 256',
    '468 180 518 256',
    '467 180 518 256',
    '464 180 515 256',
    '167 480 218 453',
    '167 376 218 452',
    '167 380 218 453',
    '-150 380 0 453',
    '-55 380 0 453',
    '-47 380 4 453',
  ])('keeps the message on the page as "%s"', (line) => {
    const [x, y, left, top] = line.split(' ').map(Number);
    expect(placeOverDialog({ x, y }, 282, 572)).toEqual({ x: left, y: top });
  });
});

describe('the dialogs while the thumbnail is the active window', () => {
  /**
   * The screen of the readings above the task bar, 800 by 572 pixels, for
   * which the application stands, with Paint's window of 275 by 400
   * pixels at (400, 150) around it: its client area begins at (404, 192),
   * below the menu bar, whose lower left corner lies there.
   */
  const usePaintAt400150 = (): void => {
    const body = { x: 0, y: 0, width: 800, height: 572 };
    page = {
      view: { width: 800, height: 572 },
      scale: 1,
      cover: body,
      body,
      padding: 0,
      app: { x: 404, y: 172, width: 267, height: 374 },
      margin: 0,
    };
    menuBarCorner = { left: 404, bottom: 192 };
  };
  const show = (x: number, y: number, active = true): void => {
    usePaintAt400150();
    thumbnail = { box: { x, y, width: 120, height: 120 }, active };
  };
  /** Covers the screen with the application, as Windows 95 does. */
  const coverScreen = (): void => {
    page = { ...page, app: page.body };
  };
  const centre = (width: number, height: number): unknown => {
    const { dialog } = createDialog();
    const window = createWindow(width, height);
    centreOnActiveWindow(dialog, window);
    return window.position;
  };

  // Measured in Windows 95 Paint: the question whether to save the
  // changes (266 by 119) after File > New and File > Exit with the
  // thumbnail (120 by 120) active: "<thumbnail x y> <place x y>", 4 of 4
  // readings each. Centred on it, it is kept at column and row 0 at the
  // earliest and ends at the screen's last column and above the task bar.
  test.each([
    '75 56 2 57',
    '-25 56 0 57',
    '75 -9 2 0',
    '750 291 534 292',
    '300 531 227 453',
    '-85 -6 0 0',
  ])('centres the question on it as "%s"', (line) => {
    const [x, y, left, top] = line.split(' ').map(Number);
    show(x, y);
    coverScreen();
    expect(centre(266, 119)).toEqual({ x: left, y: top });
  });

  // Measured in Windows 95 Paint: Image > Attributes (306 by 179) with the
  // thumbnail at (75, 56) and at (-85, -6).
  test.each(['75 56 0 27', '-85 -6 0 0'])(
    'centres Attributes on it as "%s"',
    (line) => {
      const [x, y, left, top] = line.split(' ').map(Number);
      show(x, y);
      coverScreen();
      expect(centre(306, 179)).toEqual({ x: left, y: top });
    },
  );

  // Measured in Windows 95 Paint: with Paint's window active instead, the
  // question lies on Paint's window, the thumbnail at (-25, 56) or at
  // (-85, -6).
  test.each(['-25 56', '-85 -6'])(
    'centres the question on Paint with the thumbnail at %s inactive',
    (line) => {
      const [x, y] = line.split(' ').map(Number);
      show(x, y, false);
      expect(centre(266, 119)).toEqual({ x: 404, y: 291 });
    },
  );

  test('centres a message of a dialog that stays open on that dialog', () => {
    show(75, 56);
    coverScreen();
    const { dialog } = createDialog();
    const window = createWindow(282, 119);
    const over = {
      getBoundingClientRect: () =>
        rect({ x: 131, y: 180, width: 384, height: 270 }),
    } as unknown as Element;

    centreOnActiveWindow(dialog, window, over);

    expect(window.position).toEqual({ x: 182, y: 256 });
  });

  test('leaves About Paint centred on Paint', () => {
    show(75, 56);
    const { dialog } = createDialog();
    const window = createWindow(266, 119);

    centreOnApp(dialog, window);

    expect(window.position).toEqual({ x: 404, y: 291 });
  });

  // Measured in Windows 95 Paint: the dialogs at a fixed offset count from
  // the thumbnail's client area, 6 pixels right of its frame and 22 rows
  // below it, with the offsets that they have from Paint's client area:
  // "<thumbnail x y> <dialog> <w h> <place x y>". At (-85, -6) they are
  // kept at column 0.
  const PLACES: Record<string, { x: number; y: number }> = {
    'Flip and Rotate': FLIP_AND_ROTATE_PLACE,
    'Stretch and Skew': { x: 27, y: 78 },
    'Custom Zoom': CUSTOM_ZOOM_PLACE,
    'Edit Colors': { x: 3, y: 0 },
  };
  test.each([
    '75 56 Flip and Rotate 306 201 129 104',
    '75 56 Stretch and Skew 384 270 108 156',
    '75 56 Custom Zoom 306 163 105 104',
    '75 56 Edit Colors 225 324 84 78',
    '-85 -6 Flip and Rotate 306 201 0 42',
    '-85 -6 Stretch and Skew 384 270 0 94',
  ])('places "%s" from it', (line) => {
    const words = line.split(' ');
    const [x, y] = words.slice(0, 2).map(Number);
    const [width, height, left, top] = words.slice(-4).map(Number);
    show(x, y);
    coverScreen();
    const { dialog } = createDialog();
    const window = createWindow(width, height);

    placeBelowMenuBar(dialog, window, PLACES[words.slice(2, -4).join(' ')]);

    expect(window.position).toEqual({ x: left, y: top });
  });

  // Measured in Windows 95 Paint: Flip and Rotate at (52, 68) from the
  // corner of Paint's window at (400, 150) while Paint's window is active.
  test('places a dialog from the menu bar with the thumbnail inactive', () => {
    show(75, 56, false);
    coverScreen();
    const { dialog } = createDialog();
    const window = createWindow(306, 201);

    placeBelowMenuBar(dialog, window, FLIP_AND_ROTATE_PLACE);

    expect(window.position).toEqual({ x: 452, y: 218 });
  });
});
