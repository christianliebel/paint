import {
  AREA_RESIZE_EVENT,
  clipBox,
  getAppRoom,
  getViewSize,
  getWindowRoom,
  onAreaResize,
  placesOwnWindows,
} from './app-room';
import type { Box } from '../models/selection';

/**
 * An element of the fake page: its box in the view, the inside of its
 * borders without its scroll bars, its computed style and what lays it out.
 */
interface FakeElement {
  localName: string;
  isConnected: boolean;
  computed: { position: string; overflowX: string; overflowY: string };
  getBoundingClientRect: () => {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  getClientRects: () => unknown[];
  clientLeft: number;
  clientTop: number;
  clientWidth: number;
  clientHeight: number;
  assignedSlot?: FakeElement | null;
  parentElement?: FakeElement | null;
  getRootNode: () => { host?: FakeElement };
  ownerDocument: { documentElement?: FakeElement };
  shadowRoot?: unknown;
}

/**
 * The fake page's document: its root element, where one is given.
 */
const doc: { documentElement?: FakeElement } = {};

/**
 * Returns an element of the fake page with the given box, `[x, y, width,
 * height]`, and the given style; its inside is its box less `border` on
 * each side, and less `bar` at the right and the bottom, where a scroll bar
 * would be.
 */
function createElement(
  [x, y, width, height]: number[],
  style: Partial<FakeElement['computed']> = {},
  { border = 0, bar = 0 } = {},
): FakeElement {
  return {
    localName: 'div',
    isConnected: true,
    computed: {
      position: 'static',
      overflowX: 'visible',
      overflowY: 'visible',
      ...style,
    },
    getBoundingClientRect: () => ({ left: x, top: y, width, height }),
    getClientRects: () => [{}],
    clientLeft: border,
    clientTop: border,
    clientWidth: width - 2 * border - bar,
    clientHeight: height - 2 * border - bar,
    getRootNode: () => ({}),
    ownerDocument: doc,
  };
}

/**
 * Returns an application with the given box that places its windows on
 * itself, as on a page that embeds it, unless `position` says otherwise.
 */
function createApp(box: number[], position = 'relative'): FakeElement {
  return {
    ...createElement(box, { position }),
    localName: 'paint-app',
  };
}

/**
 * Returns a node in the shadow root of the given application.
 */
function inside(app: FakeElement): Node {
  return { localName: 'div', getRootNode: () => ({ host: app }) } as never;
}

beforeEach(() => {
  Object.assign(globalThis, {
    getComputedStyle: (element: FakeElement) => element.computed,
  });
  doc.documentElement = undefined;
});

afterEach(() => {
  Object.assign(globalThis, { getComputedStyle: undefined });
});

const VIEW = { width: 1024, height: 768 };

/**
 * Returns a node in an application of 964 by 728 pixels at (30, 20), as on
 * the application's own page with safe areas, of the given kind: one that
 * places its windows on itself, as on a page that embeds it ("position
 * relative"), one whose page places them on a box of its own ("position
 * static"), one that its page keeps from having a box ("display contents"),
 * or none.
 */
function createNode(kind: string): Node | null {
  const app = createApp(
    [30, 20, 964, 728],
    kind === 'position static' ? 'static' : 'relative',
  );
  if (kind === 'display contents') {
    app.getClientRects = () => [];
  }
  return kind === 'no application' ? null : inside(app);
}

function toRow({ x, y, width, height }: Box): string {
  return `${x} ${y} ${width} ${height}`;
}

describe('getAppRoom', () => {
  // The application's own rule: "<app x y w h> <view w h> <room x y w h>".
  test.each([
    '0 0 1024 768 1024 768 0 0 1024 768',
    '150 94 600 500 1024 768 150 94 600 500',
    '50 -56 600 500 1024 768 50 0 600 444',
    '150 94 1600 1100 1024 768 150 94 874 674',
    '150 900 600 500 1024 768 150 900 600 500',
  ])('is the part of the application that the view shows "%s"', (row) => {
    const n = row.split(' ').map(Number);
    const app = createApp(n.slice(0, 4));
    expect(toRow(getAppRoom(inside(app), { width: n[4], height: n[5] }))).toBe(
      n.slice(6).join(' '),
    );
  });

  // The application's own rule: where the application is not the box that
  // its windows are placed on, the view stands for the screen, as on the
  // application's own page, which places them on its body, and on a page
  // that keeps the application from having a box.
  test.each(['no application', 'position static', 'display contents'])(
    'is the whole view for "%s"',
    (kind) => {
      const node = createNode(kind);
      expect(toRow(getAppRoom(node, VIEW))).toBe('0 0 1024 768');
      expect(placesOwnWindows(node)).toBe(false);
    },
  );

  test('is the application where it places its windows on itself', () => {
    const node = createNode('position relative');
    expect(toRow(getAppRoom(node, VIEW))).toBe('30 20 964 728');
    expect(placesOwnWindows(node)).toBe(true);
  });

  test('takes the size of the browser window by default', () => {
    const saved = [globalThis.innerWidth, globalThis.innerHeight];
    Object.assign(globalThis, { innerWidth: 640, innerHeight: 480 });
    try {
      expect(getViewSize()).toEqual({ width: 640, height: 480 });
      expect(getAppRoom(null)).toEqual({ x: 0, y: 0, width: 640, height: 480 });
    } finally {
      Object.assign(globalThis, {
        innerWidth: saved[0],
        innerHeight: saved[1],
      });
    }
  });

  // The application's own rule: the application of 600 by 500 pixels at
  // (40, 30) in a box of 520 by 420 pixels at (62, 52) that scrolls, with
  // a border of 5 pixels and a scroll bar of 15: its inside begins at
  // (67, 57) and is 495 by 395 pixels, up to (562, 452).
  const app = (): FakeElement => createApp([40, 30, 600, 500]);
  const scroller = (
    style: Partial<FakeElement['computed']> = {
      overflowX: 'auto',
      overflowY: 'auto',
    },
  ): FakeElement =>
    createElement([62, 52, 520, 420], style, { border: 5, bar: 15 });

  test.each([
    'auto auto 67 57 495 395',
    'hidden visible 67 57 495 395',
    'visible clip 67 57 495 395',
    'visible visible 40 30 600 500',
  ])('keeps to the inside of a box around it that cuts it off "%s"', (row) => {
    const [overflowX, overflowY, ...room] = row.split(' ');
    const own = app();
    own.parentElement = scroller({ overflowX, overflowY });
    expect(toRow(getAppRoom(inside(own), VIEW))).toBe(room.join(' '));
  });

  // A box around a box around the application cuts it off as well, and
  // each of the ways that lay out an element reaches it: the slot that the
  // application is shown in, and the host of a shadow root that it lies in.
  test.each(['parent', 'slot', 'shadow host'])(
    'finds a box that cuts it off through its "%s"',
    (way) => {
      const own = app();
      const between = createElement([0, 0, 2000, 2000]);
      between.parentElement = scroller();
      if (way === 'parent') {
        own.parentElement = between;
      } else if (way === 'slot') {
        // The slot lies in a shadow root of the box; the application itself
        // is a child of an element that does not cut it off.
        own.assignedSlot = between;
        own.parentElement = createElement([0, 0, 2000, 2000]);
      } else {
        own.getRootNode = () => ({ host: between });
      }
      expect(toRow(getAppRoom(inside(own), VIEW))).toBe('67 57 495 395');
    },
  );

  // The page's root element is left out: the view itself cuts the page,
  // also where the root says that it scrolls.
  test('leaves out the root element', () => {
    const own = app();
    const root = createElement([0, 0, 100, 100], { overflowY: 'auto' });
    own.parentElement = root;
    doc.documentElement = root;
    expect(toRow(getAppRoom(inside(own), VIEW))).toBe('40 30 600 500');
  });
});

describe('getWindowRoom', () => {
  /**
   * Gives the application a shadow root whose element at (0, 0) lies at
   * the given place of the view, in the given scale, see getWindowFrame().
   */
  function withFrame(own: FakeElement, [x, y, scale]: number[]): FakeElement {
    own.shadowRoot = { appendChild: () => undefined };
    own.ownerDocument = {
      ...doc,
      createElement: () => ({
        style: {},
        getBoundingClientRect: () => ({ left: x, top: y, width: 100 * scale }),
        remove: () => undefined,
      }),
    } as never;
    return own;
  }

  // The application's own rule: "<app x y w h> <frame x y scale> <room x y
  // w h>": the application's whole box, in pixels of its frame, also where
  // the page has scrolled it partly out of the view, which keeps the room
  // where it is against the windows, and in a frame that a transform shows
  // at three quarters of its size.
  test.each([
    '150 94 600 500 150 94 1 0 0 600 500',
    '150 -206 600 500 150 -206 1 0 0 600 500',
    '150 94 1600 1100 150 94 1 0 0 1600 1100',
    '150 94 450 375 150 94 0.75 0 0 600 500',
  ])('is the application\'s whole box "%s"', (row) => {
    const n = row.split(' ').map(Number);
    const own = withFrame(createApp(n.slice(0, 4)), n.slice(4, 7));
    expect(toRow(getWindowRoom(inside(own), VIEW))).toBe(n.slice(7).join(' '));
  });

  // The application's own rule: the view, in pixels of the frame, where
  // the application is not the box that the windows are placed on, as on
  // its own page, whose body begins at the view's corner, or on a page that
  // has scrolled by 300 rows.
  test.each(['0 0 0 0 1024 768', '0 -300 0 300 1024 768'])(
    'is the view on a page that places the windows "%s"',
    (row) => {
      const [x, y, ...room] = row.split(' ').map(Number);
      const own = withFrame(createApp([30, 20, 964, 728], 'static'), [x, y, 1]);
      expect(toRow(getWindowRoom(inside(own), VIEW))).toBe(room.join(' '));
    },
  );

  test('is the view for a node without an application', () => {
    expect(toRow(getWindowRoom(null, VIEW))).toBe('0 0 1024 768');
  });
});

describe('clipBox', () => {
  // The application's own: the application of 600 by 500 pixels at
  // (92, 136) in a box of the page that scrolls. "<clip x y w h> <x y w h>",
  // or "none" where nothing is left, as for a box that only touches it.
  test.each([
    '62 52 520 420 92 136 490 336',
    '0 0 1024 768 92 136 600 500',
    '700 136 100 100 none',
    '692 136 100 100 none',
    '92 636 600 100 none',
    '100 150 50 50 100 150 50 50',
  ])('keeps what the box holds "%s"', (row) => {
    const parts = row.split(' ');
    const [x, y, width, height] = parts.slice(0, 4).map(Number);
    const kept = parts[4] === 'none' ? undefined : parts.slice(4).map(Number);
    const app = { x: 92, y: 136, width: 600, height: 500 };
    expect(clipBox(app, [{ x, y, width, height }])).toEqual(
      kept && { x: kept[0], y: kept[1], width: kept[2], height: kept[3] },
    );
  });

  test('keeps what every box holds', () => {
    expect(
      clipBox({ x: 0, y: 0, width: 100, height: 100 }, [
        { x: 10, y: 0, width: 100, height: 50 },
        { x: 0, y: 20, width: 60, height: 100 },
      ]),
    ).toEqual({ x: 10, y: 20, width: 50, height: 30 });
  });
});

describe('onAreaResize', () => {
  // The application's own: the separate windows hear the picture's area
  // change its size in the shadow root they lie in, every time, until they
  // stop.
  test('hears the event in the root of the element until it stops', () => {
    const root = new EventTarget();
    const element = { getRootNode: () => root } as unknown as Element;
    const heard: string[] = [];
    const stop = onAreaResize(element, () => heard.push('heard'));
    root.dispatchEvent(new Event(AREA_RESIZE_EVENT));
    root.dispatchEvent(new Event(AREA_RESIZE_EVENT));
    stop();
    root.dispatchEvent(new Event(AREA_RESIZE_EVENT));
    expect(heard).toEqual(['heard', 'heard']);
  });
});
