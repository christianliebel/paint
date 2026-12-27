import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import type { History } from '../../helpers/history';
import { resizePicture } from '../../helpers/resize-picture';
import { CANVAS_SIZE_KEY } from '../../helpers/stored-canvas-size';
import { DEFAULT_PALETTE } from '../../data/colors';
import type { DrawingContext } from '../../models/drawing-context';
import type { Point } from '../../models/point';
import { NewAction } from './new';

jest.mock('../../helpers/handle-unsaved-changes', () => ({
  handleUnsavedChanges: jest.fn(),
}));

jest.mock('../../helpers/resize-picture', () => ({ resizePicture: jest.fn() }));

const handleUnsavedChangesMock = jest.mocked(handleUnsavedChanges);
const resizePictureMock = jest.mocked(resizePicture);

describe('NewAction', () => {
  let calls: string[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    calls = [];
    drawingContext = {
      document: { title: 'previous.png', dirty: true },
      history: {
        clear: () => calls.push('clear'),
        commit: () => calls.push('commit'),
      } as unknown as History,
      element: null,
      tool: {
        instance: {
          onFinish: () => {
            calls.push('finish');
            return true;
          },
          onCancel: () => {
            calls.push('cancel');
            return false;
          },
        },
      },
      view: { thumbnail: false },
      colors: { primary: '#000000', secondary: '#FFFFFF' },
      lastLift: { box: { x: 60, y: 30, width: 30, height: 20 } },
    } as unknown as DrawingContext;

    resizePictureMock.mockReset();
    Object.defineProperty(globalThis, 'screen', {
      configurable: true,
      value: { width: 800, height: 600 },
    });
    handleUnsavedChangesMock.mockReset();
    handleUnsavedChangesMock.mockImplementation(async () => {
      calls.push('unsaved changes');
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'screen');
  });

  // Measured in Windows 95 Paint: the rectangle of the last box lifted
  // counts for a later picture as well, see keepStaleHole().
  test('keeps the last lift', async () => {
    await new NewAction().execute(drawingContext);

    expect(drawingContext.lastLift.box).toEqual({
      x: 60,
      y: 30,
      width: 30,
      height: 20,
    });
  });

  // Measured in Windows 95: File > New closes an open polygon in the current
  // picture and only then asks whether to save it.
  test('lets the tool finish its shape before the picture is replaced', async () => {
    await new NewAction().execute(drawingContext);

    // A shape that was started while the question was open is discarded.
    expect(calls.slice(0, 5)).toEqual([
      'finish',
      'commit',
      'unsaved changes',
      'cancel',
      'clear',
    ]);
  });

  // Measured in Windows 95 Paint: after black and white, the new picture is
  // filled with the secondary color of before, in colors, and the colors
  // are black and white again.
  test('fills a new picture after black and white with the secondary color', async () => {
    const filled: string[] = [];
    const context = {
      fillStyle: '',
      fillRect() {
        filled.push(String(this.fillStyle));
      },
    };
    Object.assign(drawingContext, {
      canvas: { width: 10, height: 10 },
      context,
      blackAndWhite: true,
      palette: [],
      colors: { primary: '#2E2E2E', secondary: '#D4D4D4' },
    });

    await new NewAction().execute(drawingContext);

    expect(filled).toEqual(['#D4D4D4']);
    expect(drawingContext.blackAndWhite).toBe(false);
    expect(drawingContext.palette).toEqual(DEFAULT_PALETTE);
    expect(drawingContext.colors).toEqual({
      primary: '#000000',
      secondary: '#FFFFFF',
    });
  });

  // Measured in Windows 95 Paint on a screen of True Color: the new picture
  // is filled with the secondary color of before, red or 0AC81E, and the
  // colors are black and white again.
  test.each(['#FF0000', '#0AC81E'])(
    'fills a new picture in colors with the secondary color %s',
    async (secondary) => {
      const filled: string[] = [];
      Object.assign(drawingContext, {
        canvas: { width: 10, height: 10 },
        context: {
          fillStyle: '',
          fillRect() {
            filled.push(String(this.fillStyle));
          },
        },
        blackAndWhite: false,
        colors: { primary: '#000000', secondary },
      });

      await new NewAction().execute(drawingContext);

      expect(filled).toEqual([secondary]);
      expect(drawingContext.colors).toEqual({
        primary: '#000000',
        secondary: '#FFFFFF',
      });
    },
  );

  // Measured in Windows 95 Paint: File > New keeps the Shift of the last
  // press inside a box, see SelectTool.beginMove().
  test('keeps the Shift of the last press inside a box', async () => {
    drawingContext.boxPress = { shift: true };

    await new NewAction().execute(drawingContext);

    expect(drawingContext.boxPress.shift).toBe(true);
  });

  test('starts an untitled document without unsaved changes', async () => {
    await new NewAction().execute(drawingContext);

    expect(drawingContext.document.title).toBe('untitled');
    expect(drawingContext.document.dirty).toBe(false);
    // A Save As of the picture before no longer names the document.
    expect(drawingContext.document.generation).toBe(1);
  });

  // Measured in Windows 95 Paint: after File > New with well 16 clicked
  // before, Options > Edit Colors by the menu changed well 0.
  test('forgets the well that was clicked last', async () => {
    drawingContext.selectedPaletteIndex = 16;

    await new NewAction().execute(drawingContext);

    expect(drawingContext.selectedPaletteIndex).toBe(0);
  });

  // Measured in Windows 95 Paint: the custom colors of Options > Edit Colors
  // survived File > New.
  test('keeps the custom colors', async () => {
    drawingContext.customColors = ['#0AC81E', ...Array(15).fill('#FFFFFF')];

    await new NewAction().execute(drawingContext);

    expect(drawingContext.customColors[0]).toBe('#0AC81E');
  });

  // Measured in Windows 95 Paint: after File > New, the picture shows at its
  // normal size, and the frame of the Magnifier has the size of 400 % again.
  test('shows the new picture at its normal size', async () => {
    drawingContext.magnifierSize = 8;
    drawingContext.previousMagnifierSize = 2;

    await new NewAction().execute(drawingContext);

    expect(drawingContext.magnifierSize).toBe(1);
    expect(drawingContext.previousMagnifierSize).toBe(4);
  });

  // Every change replaces the drawing context by a copy. The one the command
  // was given may be out of date once the question has been answered.
  test('replaces the picture in the drawing context of now', async () => {
    const current = {
      ...drawingContext,
      magnifierSize: 8,
      colors: { primary: '#ff0000', secondary: '#0000ff' },
    } as DrawingContext;
    const dispatchEvent = jest.fn();
    const element = { drawingContext: current, dispatchEvent };
    drawingContext.element = current.element =
      element as unknown as DrawingContext['element'];

    await new NewAction().execute(drawingContext);

    expect(current.magnifierSize).toBe(1);
    expect(current.colors.secondary).toBe('#FFFFFF');
    expect(current.palette).toEqual(DEFAULT_PALETTE);
    expect(resizePictureMock).toHaveBeenCalledWith(current, 800, 600);
    // The picture is not scrolled.
    const scroll = dispatchEvent.mock.calls
      .map(([event]) => event as CustomEvent<Point>)
      .find(({ type }) => type === 'scroll-picture');
    expect(scroll?.detail).toEqual({ x: 0, y: 0 });
    // The application is told at the end, with everything changed.
    const events = dispatchEvent.mock.calls.map(
      ([event]) => event as CustomEvent<DrawingContext>,
    );
    const last = events[events.length - 1];
    expect(last.type).toBe('drawing-context-changed');
    expect(last.detail.magnifierSize).toBe(1);
  });

  test('keeps the document when the user cancels', async () => {
    handleUnsavedChangesMock.mockRejectedValue(
      new Error('User cancelled operation.'),
    );

    await new NewAction().execute(drawingContext);

    expect(drawingContext.document.title).toBe('previous.png');
    // The picture keeps its size as well.
    expect(resizePictureMock).not.toHaveBeenCalled();
    // The shape was finished nevertheless, as in Windows 95.
    expect(calls).toEqual(['finish', 'commit']);
  });

  describe('the size of the new picture', () => {
    let fillRect: jest.Mock;

    beforeEach(() => {
      // The picture of a file that was opened: 1024 by 768 pixels.
      const canvas = { width: 1024, height: 768 };
      fillRect = jest.fn();
      drawingContext.canvas = canvas as HTMLCanvasElement;
      drawingContext.context = {
        fillRect,
      } as unknown as CanvasRenderingContext2D;
      resizePictureMock.mockImplementation((_context, width, height) =>
        Object.assign(canvas, { width, height }),
      );
    });

    afterEach(() => {
      Reflect.deleteProperty(globalThis, 'localStorage');
    });

    /**
     * Lets the browser hold the given values in its local storage.
     */
    function useLocalStorage(values: Record<string, string>): void {
      const storage = {
        getItem: (key: string) => values[key] ?? null,
      } as unknown as Storage;
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: storage,
      });
    }

    // Measured in Windows 95 Paint: File > New gives the size that was
    // remembered last, not the size of the picture that was opened, and the
    // size of the screen if no size was remembered.
    test.each<[string, Record<string, string>, number, number]>([
      [
        'the remembered size, not the one of the opened picture',
        { [CANVAS_SIZE_KEY]: '{"width":300,"height":200}' },
        300,
        200,
      ],
      ['the size of the screen if none was remembered', {}, 800, 600],
    ])('is %s', async (_case, values, width, height) => {
      useLocalStorage(values);

      await new NewAction().execute(drawingContext);

      expect(resizePictureMock).toHaveBeenCalledWith(
        drawingContext,
        width,
        height,
      );
      // The whole picture is filled with the secondary color, white.
      expect(fillRect).toHaveBeenLastCalledWith(0, 0, width, height);
      expect(drawingContext.context?.fillStyle).toBe('#FFFFFF');
    });
  });
});
