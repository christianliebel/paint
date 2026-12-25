import type { DrawingContext } from '../models/drawing-context';
import { TextTool } from './text';

/**
 * A Text tool on a white picture of 300 by 200 pixels. Every character of
 * the font is eight pixels wide, and its lines lie 19 pixels apart, as with
 * Arial 12 in Windows 95 Paint. The preview records how many pixels it
 * shows.
 */
/**
 * Makes the stage. `probe` is where an element placed at (0, 0) of the
 * application's shadow root lies in the browser's view, and how wide it is
 * there, see getWindowFrame(); without it the application has no shadow
 * root, and the view's pixels are the window's. `own` is the size of the
 * application's box where it is the box that its windows are placed on, as
 * on a page that embeds it; without it the browser's view stands for the
 * screen, see getAppRoom().
 */
function createStage(
  probe?: { left: number; top: number; width: number },
  own?: { width: number; height: number },
): {
  tool: TextTool;
  drawingContext: DrawingContext;
  statusBar: Record<string, unknown>;
  preview: Map<string, string>;
  calls: string[];
} {
  const statusBar: Record<string, unknown> = {};
  const preview = new Map<string, string>();
  const calls: string[] = [];
  const canvas = {
    width: 300,
    height: 200,
    // The picture's first pixel lies at the browser window's (63, 25).
    getBoundingClientRect: () => ({ left: 63, top: 25 }),
  };
  const previewContext = {
    canvas,
    font: '',
    fillStyle: '',
    clearRect: () => preview.clear(),
    fillRect(x: number, y: number) {
      preview.set(`${x},${y}`, this.fillStyle);
    },
    // Measured at 1000 pixels, the font reaches 905 pixels above its
    // baseline and 212 below it, as Arial does.
    measureText: () => ({
      width: 8,
      fontBoundingBoxAscent: 905,
      fontBoundingBoxDescent: 212,
    }),
  };
  const context = {
    getImageData: (_x: number, _y: number, width: number, height: number) => ({
      data: new Uint8ClampedArray(4 * width * height).fill(255),
    }),
  };
  const drawingContext = {
    canvas,
    context,
    previewContext,
    text: {
      active: false,
      font: 'Arial',
      size: 12,
      bold: false,
      italic: false,
      underline: false,
      showToolbar: false,
    },
    view: { textToolbar: false },
    magnifierSize: 1,
    element: {
      // The canvas lies in an application whose corner lies at (300, 120),
      // away from the picture's first pixel.
      getRootNode: () => ({
        host: {
          localName: 'paint-app',
          isConnected: true,
          getBoundingClientRect: () => ({ left: 300, top: 120, ...own }),
          getClientRects: () => (own ? [own] : []),
          getRootNode: () => ({}),
          ...(probe && {
            shadowRoot: { appendChild: () => undefined },
            ownerDocument: {
              createElement: () => ({
                style: {},
                getBoundingClientRect: () => probe,
                remove: () => undefined,
              }),
            },
          }),
        },
      }),
      dispatchEvent: ({ type, detail }: CustomEvent) => {
        statusBar[type] = detail;
        return true;
      },
      endText: () => calls.push('endText'),
    },
  } as unknown as DrawingContext;
  return { tool: new TextTool(), drawingContext, statusBar, preview, calls };
}

describe('TextTool', () => {
  // Measured in Windows 95 Paint: a drag from (100, 100) by (120, 40) makes
  // a box of 120 by 40 pixels, and the status bar keeps showing 121x41.
  test('opens a box for a drag and keeps its size in the status bar', () => {
    const { tool, drawingContext, statusBar } = createStage();
    tool.onPointerDown(100, 100, drawingContext);
    tool.onPointerMove(160, 120, drawingContext);
    tool.onPointerMove(220, 140, drawingContext);
    expect(statusBar).toMatchObject({
      coordinate: { x: 100, y: 100 },
      area: { width: 121, height: 41 },
    });

    tool.onPointerUp(220, 140, drawingContext);
    expect(drawingContext.text).toMatchObject({
      active: true,
      x: 100,
      y: 100,
      width: 120,
      height: 40,
      reach: { width: 120, height: 40 },
    });
    expect(statusBar.area).toEqual({ width: 121, height: 41 });
  });

  // The picture of the stage is 300 by 200 pixels: a drag beyond it reaches
  // its last pixel.
  test('keeps how far a drag reached within the picture', () => {
    const { tool, drawingContext } = createStage();
    tool.onPointerDown(290, 190, drawingContext);
    tool.onPointerUp(350, 260, drawingContext);
    expect(drawingContext.text.reach).toEqual({ width: 9, height: 9 });
  });

  test('keeps how far a drag reached within what the window shows', () => {
    const { tool, drawingContext } = createStage();
    Object.assign(drawingContext.element ?? {}, {
      viewSize: { width: 103, height: 83 },
      scrollPosition: { x: 0, y: 0 },
    });
    tool.onPointerDown(90, 70, drawingContext);
    tool.onPointerUp(150, 140, drawingContext);
    expect(drawingContext.text.reach).toEqual({ width: 9, height: 9 });
  });

  // Measured in Windows 95 Paint: a click with Arial 12 makes a box of 40
  // by 19 pixels, and the status bar shows 1x1.
  test('opens the smallest box for a click', () => {
    const { tool, drawingContext, statusBar } = createStage();
    tool.onPointerDown(50, 60, drawingContext);
    tool.onPointerUp(50, 60, drawingContext);
    expect(drawingContext.text).toMatchObject({
      active: true,
      x: 50,
      y: 60,
      width: 40,
      height: 19,
      reach: { width: 0, height: 0 },
    });
    expect(statusBar.area).toEqual({ width: 1, height: 1 });
  });

  test('shows a dashed outline while the box is dragged', () => {
    const { tool, drawingContext, preview } = createStage();
    tool.onPointerDown(100, 100, drawingContext);
    tool.onPointerMove(160, 120, drawingContext);
    // White inverted is black.
    expect(new Set(preview.values())).toEqual(new Set(['rgb(0 0 0)']));
    expect(preview.has('101,100')).toBe(true);
    expect(preview.has('105,100')).toBe(false);

    tool.onPointerUp(160, 120, drawingContext);
    expect(preview.size).toBe(0);
  });

  // Measured in Windows 95 Paint: Esc or the other button while the button
  // is held make no box.
  test('makes no box after the drag was cancelled', () => {
    const { tool, drawingContext, statusBar, preview } = createStage();
    tool.onPointerDown(100, 100, drawingContext);
    tool.onPointerMove(160, 120, drawingContext);
    expect(tool.onDragCancel(drawingContext)).toBe(true);
    expect(preview.size).toBe(0);
    expect(statusBar.area).toBeNull();

    tool.onPointerUp(160, 120, drawingContext);
    expect(drawingContext.text.active).toBe(false);
  });

  // Measured in Windows 95 Paint on a picture of 200 by 120: a drag that
  // leaves the picture ends at its edge while it is still held, and the
  // status bar shows the size up to the edge.
  test('holds a drag at the edge of the picture while it is dragged', () => {
    const { tool, drawingContext, statusBar, preview } = createStage();
    tool.onPointerDown(250, 160, drawingContext);
    tool.onPointerMove(370, 240, drawingContext);

    expect(statusBar.area).toEqual({ width: 50, height: 40 });
    const pixels = [...preview.keys()].map((key) => key.split(',').map(Number));
    expect(pixels.length).toBeGreaterThan(0);
    expect(Math.max(...pixels.map(([x]) => x))).toBe(299);
    expect(Math.max(...pixels.map(([, y]) => y))).toBe(199);
  });

  // Measured in Windows 95 Paint: the pointer counts only as far as the
  // window shows the picture, and the box of a click is cut there.
  test('keeps the box in the part of the picture that the window shows', () => {
    const { tool, drawingContext, statusBar } = createStage();
    // The window shows 200 by 100 pixels of the picture and the strip of
    // three pixels before it.
    Object.assign(drawingContext.element as object, {
      viewSize: { width: 203, height: 103 },
    });
    tool.onPointerDown(150, 60, drawingContext);
    tool.onPointerMove(290, 190, drawingContext);
    // The pointer stops one pixel after the last one that shows.
    expect(statusBar.area).toEqual({ width: 51, height: 41 });

    tool.onPointerUp(290, 190, drawingContext);
    expect(drawingContext.text).toMatchObject({
      x: 150,
      y: 60,
      width: 50,
      height: 40,
    });

    tool.onPointerDown(190, 95, drawingContext);
    tool.onPointerUp(190, 95, drawingContext);
    expect(drawingContext.text).toMatchObject({
      x: 190,
      y: 95,
      width: 10,
      height: 5,
    });
  });

  test('is done with a drag once the button is released', () => {
    const { tool, drawingContext, statusBar, preview } = createStage();
    tool.onPointerDown(100, 100, drawingContext);
    tool.onPointerMove(220, 140, drawingContext);
    tool.onPointerUp(220, 140, drawingContext);
    const box = { ...drawingContext.text };

    // The pointer moves on, and a release without a press follows.
    tool.onPointerMove(10, 10, drawingContext);
    tool.onPointerUp(10, 10, drawingContext);

    expect(preview.size).toBe(0);
    expect(statusBar.area).toEqual({ width: 121, height: 41 });
    expect(drawingContext.text).toEqual(box);
  });

  test('shows the Fonts window with the new box and tells the application', () => {
    const { tool, drawingContext, statusBar } = createStage();
    drawingContext.text.showToolbar = true;
    tool.onPointerDown(100, 100, drawingContext);
    expect(drawingContext.view.textToolbar).toBe(false);
    expect(statusBar['drawing-context-changed']).toBeUndefined();

    tool.onPointerUp(220, 140, drawingContext);

    expect(drawingContext.view.textToolbar).toBe(true);
    expect(statusBar['drawing-context-changed']).toBeDefined();
  });

  // Measured in Windows 95 Paint: the Fonts window first lies at (15, 15)
  // from the corner of Paint's window, the column 11 from the
  // application's; the application's own: the row of the application's
  // top edge.
  test('puts the Fonts window at its first place from the application', () => {
    const { tool, drawingContext } = createStage();
    tool.onPointerDown(100, 100, drawingContext);
    tool.onPointerUp(220, 140, drawingContext);

    expect(drawingContext.text.fontsWindow).toEqual({ x: 311, y: 120 });
  });

  // The application's own: the window is placed in the pixels of the box
  // it counts from, here one whose corner lies 60 rows above the view, as
  // on a page scrolled by 60 rows, and one shown at half its size from
  // (100, 20). The application's corner lies at (300, 120) of the view.
  test.each(['0 -60 100 311 180', '100 20 50 411 200'])(
    'puts the Fonts window at its first place in its own pixels as "%s"',
    (line) => {
      const [left, top, width, x, y] = line.split(' ').map(Number);
      const { tool, drawingContext } = createStage({ left, top, width });
      tool.onPointerDown(100, 100, drawingContext);
      tool.onPointerUp(220, 140, drawingContext);

      expect(drawingContext.text.fontsWindow).toEqual({ x, y });
    },
  );

  // The application's own: the visible part of the page is taken in the
  // window's pixels, too: "<frame's corner x y> <width of 100 there> <window
  // x y>", a view of 1024 by 500 pixels and a window kept where it lies in
  // the view, which stays there for a box that is not in its way. In a
  // frame whose corner lies 900 rows above the view, the window lies at
  // the frame's row 1000; in one shown at half its size, the view is 2048
  // by 1000 of the frame's pixels, and the window lies at its row 700.
  test.each(['0 -900 100 400 1000', '0 0 50 400 700'])(
    'keeps the Fonts window that lies in the view as "%s"',
    (line) => {
      const [left, top, width, x, y] = line.split(' ').map(Number);
      const view = {
        width: globalThis.innerWidth,
        height: globalThis.innerHeight,
      };
      Object.assign(globalThis, { innerWidth: 1024, innerHeight: 500 });
      try {
        const { tool, drawingContext } = createStage({ left, top, width });
        drawingContext.text.fontsWindow = { x, y };
        tool.onPointerDown(100, 100, drawingContext);
        tool.onPointerUp(220, 140, drawingContext);

        expect(drawingContext.text.fontsWindow).toEqual({ x, y });
      } finally {
        Object.assign(globalThis, {
          innerWidth: view.width,
          innerHeight: view.height,
        });
      }
    },
  );

  // The application's own: on a page that embeds the application, the
  // window is kept in the application's part of the view instead, see
  // getAppRoom(). A window at (650, 10) of the application of 600 by 500
  // pixels at (300, 120), whose frame it is, lies in the view of 1024 by
  // 500 pixels but right of the application: it goes back to its first
  // place.
  test("keeps the Fonts window in its application's part of the view", () => {
    const saved = {
      innerWidth: globalThis.innerWidth,
      innerHeight: globalThis.innerHeight,
      getComputedStyle: globalThis.getComputedStyle,
    };
    Object.assign(globalThis, {
      innerWidth: 1024,
      innerHeight: 500,
      getComputedStyle: () => ({
        position: 'relative',
        overflowX: 'visible',
        overflowY: 'visible',
      }),
    });
    try {
      const { tool, drawingContext } = createStage(
        { left: 300, top: 120, width: 100 },
        { width: 600, height: 500 },
      );
      drawingContext.text.fontsWindow = { x: 650, y: 10 };
      tool.onPointerDown(100, 100, drawingContext);
      tool.onPointerUp(220, 140, drawingContext);

      expect(drawingContext.text.fontsWindow).toEqual({ x: 11, y: 0 });
    } finally {
      Object.assign(globalThis, saved);
    }
  });

  // The application's own: the box is compared with the window in the
  // window's pixels, too. In a frame whose corner lies 60 rows above the
  // view, the window first lies at (311, 180) there; a box from the
  // picture's (260, 100), at (323, 185) there, covers it and moves it 55
  // rows above the box's first row.
  test('moves the Fonts window out of the way in its own pixels', () => {
    const { tool, drawingContext } = createStage({
      left: 0,
      top: -60,
      width: 100,
    });
    tool.onPointerDown(260, 100, drawingContext);
    tool.onPointerUp(300, 140, drawingContext);

    expect(drawingContext.text.y).toBe(100);
    expect(drawingContext.text.fontsWindow).toEqual({ x: 311, y: 130 });
  });

  // Measured in Windows 95 Paint: the window moves out of the way of a new
  // box also while Text Toolbar is off.
  test('moves the hidden Fonts window out of the way of the new box', () => {
    const { tool, drawingContext } = createStage();
    drawingContext.text.fontsWindow = { x: 142, y: 70 };
    tool.onPointerDown(100, 10, drawingContext);
    tool.onPointerUp(200, 50, drawingContext);

    expect(drawingContext.view.textToolbar).toBe(false);
    expect(drawingContext.text.fontsWindow).toEqual({ x: 142, y: -20 });
  });

  test('ends the text when it is told to finish', () => {
    const { tool, drawingContext, calls } = createStage();
    expect(tool.onFinish(drawingContext)).toBe(false);
    expect(calls).toEqual(['endText']);
  });
});

describe('TextTool with an open box', () => {
  /**
   * A stage with a box of 120 by 40 pixels at (100, 100): frame lines at
   * the columns 98 and 221 and the rows 98 and 141, the handle in the
   * middle of the right side at (221, 120).
   */
  function openBox(): ReturnType<typeof createStage> {
    const stage = createStage();
    const { tool, drawingContext } = stage;
    tool.onPointerDown(100, 100, drawingContext);
    tool.onPointerUp(220, 140, drawingContext);
    return stage;
  }

  const placeOf = ({ text }: DrawingContext) => {
    const { x, y, width, height } = text;
    return { x, y, width, height };
  };

  // Measured in Windows 95 Paint: the box follows the pointer with its
  // text; the status bar does not change.
  test('moves the box by its frame', () => {
    const { tool, drawingContext, statusBar } = openBox();
    const area = statusBar.area;
    tool.onPointerDown(130, 98, drawingContext);
    tool.onPointerMove(160, 118, drawingContext);
    expect(placeOf(drawingContext)).toEqual({
      x: 130,
      y: 120,
      width: 120,
      height: 40,
    });

    expect(tool.onPointerUp(170, 128, drawingContext)).toBe(false);
    expect(drawingContext.text).toMatchObject({ active: true, x: 140, y: 130 });
    expect(statusBar.area).toBe(area);
  });

  // Measured in Windows 95 Paint: a handle changes the size at once, and
  // never below the size the box was made with.
  test('changes the size of the box by a handle', () => {
    const { tool, drawingContext } = openBox();
    tool.onPointerDown(221, 120, drawingContext);
    tool.onPointerMove(261, 120, drawingContext);
    expect(placeOf(drawingContext)).toEqual({
      x: 100,
      y: 100,
      width: 160,
      height: 40,
    });

    tool.onPointerUp(261, 120, drawingContext);
    tool.onPointerDown(261, 120, drawingContext);
    tool.onPointerUp(101, 120, drawingContext);
    expect(drawingContext.text.width).toBe(120);
  });

  test('keeps the size of the box while it is moved', () => {
    // Not measured: the box grew while its frame was held. The box takes
    // back what is typed then (Windows 95 Paint takes no letter), but its
    // size must not depend on that.
    const { tool, drawingContext } = openBox();
    tool.onPointerDown(130, 98, drawingContext);
    drawingContext.text.height = 57;
    tool.onPointerMove(140, 108, drawingContext);
    expect(placeOf(drawingContext)).toEqual({
      x: 110,
      y: 110,
      width: 120,
      height: 57,
    });
  });

  test('is done with the frame once the button is released', () => {
    const { tool, drawingContext } = openBox();
    tool.onPointerDown(130, 98, drawingContext);
    tool.onPointerUp(140, 108, drawingContext);
    // The text ends: the next drag is no longer one of the frame.
    drawingContext.text.active = false;
    tool.onPointerDown(20, 150, drawingContext);
    tool.onPointerMove(60, 180, drawingContext);
    expect(drawingContext.text).toMatchObject({ x: 110, y: 110 });
    expect(tool.keepsDragOnOtherButton()).toBe(false);
  });

  // Measured in Windows 95 Paint: where the window cuts the picture, a box
  // resized beyond the edge stops 3 pixels before the last pixel that shows.
  test('keeps the frame of a resized box inside what the window shows', () => {
    const { tool, drawingContext } = openBox();
    // The window shows 250 by 150 pixels of the picture of 300 by 200 and
    // the strip of three pixels before it.
    Object.assign(drawingContext.element as object, {
      viewSize: { width: 253, height: 153 },
    });
    tool.onPointerDown(221, 120, drawingContext);
    tool.onPointerUp(290, 120, drawingContext);
    expect(drawingContext.text.width).toBe(147);
  });

  // Measured in Windows 95 Paint: Esc puts the box back as it was before
  // the drag; the other button changes nothing.
  test('takes the drag back when it is cancelled', () => {
    const { tool, drawingContext } = openBox();
    expect(tool.keepsDragOnOtherButton()).toBe(false);
    tool.onPointerDown(221, 120, drawingContext);
    tool.onPointerMove(261, 150, drawingContext);
    expect(tool.keepsDragOnOtherButton()).toBe(true);

    expect(tool.onDragCancel(drawingContext)).toBe(true);
    expect(placeOf(drawingContext)).toEqual({
      x: 100,
      y: 100,
      width: 120,
      height: 40,
    });
    expect(drawingContext.text.active).toBe(true);
    expect(tool.keepsDragOnOtherButton()).toBe(false);
  });

  // Measured in Windows 95 Paint: the arrow on the frame's line, double
  // arrows on its handles, the crosshair elsewhere.
  test('shows what a press on the frame does', () => {
    const { tool, drawingContext } = openBox();
    expect(tool.getCursor(130, 98, drawingContext)).toBe('default');
    expect(tool.getCursor(221, 120, drawingContext)).toBe('ew-resize');
    expect(tool.getCursor(99, 99, drawingContext)).toBe('nwse-resize');
    expect(tool.getCursor(130, 120, drawingContext)).toBeUndefined();
    expect(tool.getCursor(130, 96, drawingContext)).toBeUndefined();

    // While a handle is held, its pointer shows wherever the pointer is.
    tool.onPointerDown(221, 120, drawingContext);
    expect(tool.getCursor(10, 10, drawingContext)).toBe('ew-resize');
  });
});
