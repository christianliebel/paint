import type { BarPlace } from './floating-bars';
import { type BarHost, getShownBarPlace, startBarDrag } from './bar-drag';

jest.mock('./block-context-menu', () => ({ blockNextContextMenu: jest.fn() }));
jest.mock('./stored-bars', () => ({ storeBars: jest.fn() }));
jest.mock('./update-context', () => ({ updateContext: jest.fn() }));

/**
 * A pointer's event as far as the drag reads it.
 */
class FakePointerEvent {
  readonly pointerId = 1;
  constructor(
    readonly type: string,
    readonly clientX: number,
    readonly clientY: number,
    readonly button = 0,
    readonly buttons = 1,
  ) {}
  preventDefault(): void {}
  stopPropagation(): void {}
  stopImmediatePropagation(): void {}
}

/**
 * A box of the view, as an element returns it.
 */
function toRect([x, y, width, height]: number[]): DOMRect {
  return {
    x,
    y,
    left: x,
    top: y,
    width,
    height,
    right: x + width,
    bottom: y + height,
  } as DOMRect;
}

/**
 * The listeners of the fake page, by the type of their event.
 */
const listeners = new Map<string, Set<(event: unknown) => void>>();
const listen = (type: string, listener: (event: unknown) => void): void => {
  listeners.set(type, (listeners.get(type) ?? new Set()).add(listener));
};
const unlisten = (type: string, listener: (event: unknown) => void): void => {
  listeners.get(type)?.delete(listener);
};
const dispatch = (event: FakePointerEvent): void => {
  for (const listener of [...(listeners.get(event.type) ?? [])]) {
    listener(event);
  }
};

/**
 * The drag's outline, as the drag leaves it.
 */
let outline: { box?: DOMRect; remove: () => void };

beforeEach(() => {
  jest.useFakeTimers();
  listeners.clear();
  outline = { remove: () => undefined };
  Object.assign(globalThis, {
    PointerEvent: FakePointerEvent,
    innerWidth: 1024,
    innerHeight: 768,
    addEventListener: listen,
    removeEventListener: unlisten,
    getComputedStyle: () => ({
      position: 'relative',
      overflowX: 'visible',
      overflowY: 'visible',
    }),
    document: {
      createElement: () => outline,
      addEventListener: listen,
      removeEventListener: unlisten,
    },
  });
});

afterEach(() => {
  jest.useRealTimers();
});

/**
 * The application's own: an application that places its windows on itself,
 * as on a page that embeds it, with its box at the given place of the view,
 * `[x, y, width, height]`, shown at the given scale, the corner of its box
 * being the corner of the frame of its windows, see getWindowFrame(). Its
 * docks lie far from the bars, at the view's corner and far right of and
 * below it, so that no drag here docks a bar.
 */
function createHost(
  [x, y, width, height]: number[],
  scale: number,
  toolBoxPlace: BarPlace,
): BarHost {
  const far = toRect([0, 0, 2000, 3000]);
  return {
    localName: 'paint-app',
    isConnected: true,
    getBoundingClientRect: () => toRect([x, y, width * scale, height * scale]),
    getClientRects: () => [{}],
    getRootNode: () => ({}),
    ownerDocument: {
      createElement: () => ({
        style: {},
        getBoundingClientRect: () => toRect([x, y, 100 * scale, 0]),
        remove: () => undefined,
      }),
    },
    shadowRoot: {
      appendChild: () => undefined,
      append: () => undefined,
      querySelector: (selector: string) =>
        selector.startsWith('div')
          ? { getBoundingClientRect: () => far }
          : null,
    },
    setPointerCapture: () => undefined,
    hasPointerCapture: () => false,
    drawingContext: {
      view: {
        toolBoxPlace,
        colorBoxPlace: { docked: true, side: 'bottom', offset: 0 },
      },
    },
  } as unknown as BarHost;
}

/**
 * Drags the tool box from the given point of the view to the other and
 * returns where its outline showed before the release, in pixels of the
 * frame, and where the bar was put.
 */
function drag(
  host: BarHost,
  [fromX, fromY]: number[],
  [toX, toY]: number[],
): { outline: string; place: string } {
  startBarDrag(
    host,
    'toolBox',
    new FakePointerEvent('pointerdown', fromX, fromY) as never,
  );
  dispatch(new FakePointerEvent('pointermove', toX, toY, -1));
  const box = outline.box;
  dispatch(new FakePointerEvent('pointerup', toX, toY, 0, 0));
  const place = host.drawingContext.view.toolBoxPlace;
  return {
    outline: box ? `${+box.x.toFixed(2)} ${+box.y.toFixed(2)}` : 'none',
    place: place.docked ? 'docked' : `${place.x} ${place.y}`,
  };
}

/**
 * The application of 600 by 500 pixels at (150, 94) of the view, shown at
 * three quarters of its size.
 */
const APP = [150, 94, 600, 500];

describe('startBarDrag', () => {
  // The application's own rule: "<place x y> <press x y> <release x y>
  // <outline x y> <put x y>", the outline before the release and the place
  // the bar is put at in pixels of its frame. The tool box floats at
  // (100, 50) of its frame, (225, 131.5) of the view: a release at the press
  // leaves it there, as the outline and the place are taken from the view
  // into the frame. A move by one pixel of the view is a move by 4/3 of a
  // pixel of the frame, by two pixels one by 8/3: the outline shows there,
  // and the bar is put at the whole pixel nearest to it. The pointer stops
  // at the edge of the application's part of the view, at column 599, also
  // at the press: the tool box put at (560, 50) shows at (541, 50) of its
  // frame, from
  // (555.75, 131.5) to (604.5, 351.25) of the view; pressed at its part
  // right of the application and moved further right, it stays there.
  test.each([
    '100 50 240 140 240 140 100 50 100 50',
    '100 50 240 140 241 141 101.33 51.33 101 51',
    '100 50 240 140 242 142 102.67 52.67 103 53',
    '560 50 602 140 650 140 541 50 541 50',
  ])('follows the pointer in the frame of its window "%s"', (row) => {
    const n = row.split(' ').map(Number);
    const host = createHost(APP, 0.75, { docked: false, x: n[0], y: n[1] });
    expect(drag(host, n.slice(2, 4), n.slice(4, 6))).toEqual({
      outline: `${n[6]} ${n[7]}`,
      place: `${n[8]} ${n[9]}`,
    });
  });
});

describe('the pointer of a drag', () => {
  // The application's own rule: the pointer stops at the edge of the
  // application's part of the view, not of its whole box. The application
  // at (150, -206) has its first visible column at 150 of the view; the
  // tool box at (60, 220) of its frame, pressed at (215, 20) and moved to
  // (100, 20), moves by 65 columns, to (-5, 220).
  test("stops at the edge of the application's part of the view", () => {
    const host = createHost([150, -206, 600, 500], 1, {
      docked: false,
      x: 60,
      y: 220,
    });
    expect(drag(host, [215, 20], [100, 20])).toEqual({
      outline: '-5 220',
      place: '-5 220',
    });
  });
});

describe('getShownBarPlace', () => {
  // The application's own rule: a docked bar shows within its dock, see
  // fitDockedOffset(): the tool box, 271 pixels high, at the left of the
  // picture's area of 3000 rows, no further down than the row 2729.
  test('keeps a docked bar in its dock', () => {
    const host = createHost(APP, 1, {
      docked: true,
      side: 'left',
      offset: 5000,
    });
    expect(getShownBarPlace(host, 'toolBox')).toEqual({
      docked: true,
      side: 'left',
      offset: 2729,
    });
  });

  // The application's own rule: "<app x y> <scale> <place x y> <shown x
  // y>": a floating bar shows where it can be reached in the application's
  // whole box, in pixels of its frame: the tool box, 65 pixels wide, has
  // its close button in it up to the column 541. The application at
  // (150, -206) is scrolled 206 rows above the view: the bar shows at its
  // place all the same, also where that part does not show.
  test.each([
    '150 94 0.75 100 50 100 50',
    '150 94 0.75 2000 50 541 50',
    '150 94 0.75 100 -100 100 -4',
    '150 -206 1 100 300 100 300',
    '150 -206 1 100 10 100 10',
  ])('keeps a floating bar in its application "%s"', (row) => {
    const [x, y, scale, placeX, placeY, ...shown] = row.split(' ').map(Number);
    const host = createHost([x, y, 600, 500], scale, {
      docked: false,
      x: placeX,
      y: placeY,
    });
    const place = getShownBarPlace(host, 'toolBox');
    expect(place.docked ? 'docked' : `${place.x} ${place.y}`).toBe(
      shown.join(' '),
    );
  });
});

describe('the docks', () => {
  // Measured in Windows 95 Paint: the docked tool box's outline begins one
  // column left of its column and one row below its top, the top of the
  // row with the picture's area, which lies below the menu bar: here 20
  // rows below the application's top, while the application's grid of the
  // bars and the picture's area begins at its top.
  test("are found in the row of the picture's area", () => {
    const host = createHost([150, 94, 600, 500], 1, {
      docked: true,
      side: 'left',
      offset: 0,
    });
    const rects: Record<string, DOMRect> = {
      'div.layout': toRect([150, 94, 600, 480]),
      'div.work-area': toRect([150, 114, 600, 400]),
    };
    Object.assign(host, {
      shadowRoot: {
        ...host.shadowRoot,
        querySelector: (selector: string) =>
          rects[selector] && { getBoundingClientRect: () => rects[selector] },
      },
    });
    expect(drag(host, [160, 200], [160, 200])).toEqual({
      outline: '-1 21',
      place: 'docked',
    });
  });
});
