import type { Box } from '../models/selection';
import { centreOnApp } from './dialog-place';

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
    getRootNode: () => ({ host: app }),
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
