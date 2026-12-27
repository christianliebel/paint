import { adoptIntoApp } from '../../helpers/active-app';
import type { DrawingContext } from '../../models/drawing-context';
import { palette, Picture } from '../../testing/picture';
import { ViewBitmapAction } from './view-bitmap';

jest.mock('../../helpers/active-app', () => ({ adoptIntoApp: jest.fn() }));

/**
 * A picture, white and of four by two pixels unless given, and a red box of
 * two by one pixels that has been moved to the end of its first row. The
 * copy of the picture that the view shows is empty at first; "drawImage"
 * fills it with the picture.
 * The listeners are those of the copy and of the page, by their event.
 */
function createFloatingStage(rows?: string[]): {
  calls: string[];
  copy: Picture;
  listeners: Record<string, (event?: object) => void>;
  page: { fullscreenElement: unknown };
  view: { requestFullscreen: jest.Mock };
  drawingContext: DrawingContext;
} {
  const picture = rows ?? ['....', '....'];
  const calls: string[] = [];
  const listeners: Record<string, (event?: object) => void> = {};
  const copy = new Picture(picture.map((row) => ' '.repeat(row.length)));
  Object.assign(copy, {
    drawImage: () => {
      picture.forEach((row, y) => {
        [...row].forEach((symbol, x) => {
          copy.fillStyle = palette[symbol];
          copy.fillRect(x, y, 1, 1);
        });
      });
    },
  });
  const view = {
    style: {},
    getContext: () => copy,
    addEventListener: (type: string, listener: () => void) => {
      listeners[type] = listener;
    },
    requestFullscreen: jest.fn(async () => {
      calls.push('fullscreen');
    }),
    remove: () => calls.push('remove'),
  };
  const page = {
    createElement: () => view,
    body: { append: () => calls.push('append') },
    fullscreenElement: null as unknown,
    addEventListener: (type: string, listener: () => void) => {
      listeners[type] = listener;
    },
    removeEventListener: (type: string) => {
      delete listeners[type];
    },
    exitFullscreen: async () => {
      calls.push('exit');
    },
  };
  const drawingContext = {
    canvas: {
      width: picture[0].length,
      height: picture.length,
      ownerDocument: page,
    },
    colors: { primary: palette['#'], secondary: palette['.'] },
    drawOpaque: true,
    selection: {
      x: 2,
      y: 0,
      width: 2,
      height: 1,
      pixels: new Picture(['rr']).getImageData(0, 0, 2, 1),
    },
  } as unknown as DrawingContext;
  return { calls, copy, listeners, page, view, drawingContext };
}

describe('ViewBitmapAction', () => {
  let sut: ViewBitmapAction;

  beforeEach(() => {
    sut = new ViewBitmapAction();
  });

  describe('execute', () => {
    test('should show canvas element in fullscreen', async () => {
      const requestFullscreen = jest.fn();

      await sut.execute({
        canvas: { requestFullscreen },
      } as unknown as DrawingContext);

      expect(requestFullscreen).toHaveBeenCalledTimes(1);
    });

    // Measured in Windows 95: the view shows the box where it lies.
    test('shows a copy of the picture that holds a moved box', async () => {
      const { calls, copy, drawingContext } = createFloatingStage();

      await sut.execute(drawingContext);

      expect(copy.rows).toEqual(['..rr', '....']);
      expect(calls).toEqual(['append', 'fullscreen']);
      // A press on the copy, which closes it, is one in the application.
      expect(adoptIntoApp).toHaveBeenCalledWith(
        expect.anything(),
        drawingContext.canvas,
      );
      // The box goes on floating.
      expect(drawingContext.selection?.pixels).toBeTruthy();
    });

    // Measured in Windows 95 Paint: the view shows the picture as it is,
    // without the pixels of a box that do not show, and a frame around every
    // box. "?" stands for the navy of the frame.
    test.each<[string, object]>([
      ['whose pixels are hidden', { hidden: true }],
      ['emptied by a press with Shift', { hidden: true, emptied: 'paste' }],
      ['only selected', { pixels: undefined }],
    ])('shows a frame around a box %s', async (_, state) => {
      const { calls, copy, drawingContext } = createFloatingStage(
        Array.from({ length: 13 }, () => '##############'),
      );
      Object.assign(drawingContext.selection ?? {}, {
        x: 3,
        y: 3,
        width: 10,
        height: 9,
        pixels: new Picture(['r'.repeat(10)]).getImageData(0, 0, 10, 1),
        ...state,
      });

      await sut.execute(drawingContext);

      expect(copy.rows).toEqual([
        '##############',
        '###..??#######',
        '##############',
        '#?######.#####',
        '#?######.#####',
        '#?######.#####',
        '##############',
        '###..??#######',
        ...Array.from({ length: 5 }, () => '##############'),
      ]);
      expect(calls).toEqual(['append', 'fullscreen']);
    });

    // Measured in Windows 95 Paint: an area of the Free-Form Select tool
    // has the frame of a box on the box of its frame, and the pixels of an
    // emptied paste that a command has shown again show.
    test.each<[string, object]>([
      ['an area only selected', { pixels: undefined, path: [{ x: 3, y: 3 }] }],
      ['an emptied paste shown again', { emptied: 'paste' }],
    ])('shows %s as on the screen', async (_, state) => {
      const { copy, drawingContext } = createFloatingStage(
        Array.from({ length: 13 }, () => '##############'),
      );
      Object.assign(drawingContext.selection ?? {}, {
        x: 3,
        y: 3,
        width: 10,
        height: 9,
        pixels: new Picture(['r'.repeat(10)]).getImageData(0, 0, 10, 1),
        ...state,
      });

      await sut.execute(drawingContext);

      const pasted = 'pixels' in state ? '##########' : 'rrrrrrrrrr';
      expect(copy.rows[1]).toBe('###..??#######');
      expect(copy.rows[3]).toBe(`#?#${pasted.slice(0, 5)}.${pasted.slice(6)}#`);
    });

    test('removes the copy when the view is closed', async () => {
      const { calls, listeners, page, view, drawingContext } =
        createFloatingStage();
      await sut.execute(drawingContext);

      // The view opens.
      page.fullscreenElement = view;
      listeners.fullscreenchange();
      expect(calls).not.toContain('remove');

      // The view closes.
      page.fullscreenElement = null;
      listeners.fullscreenchange();
      expect(calls).toContain('remove');
    });

    // Measured in Windows 95: the key closes the view and does what it does
    // otherwise. The copy does not follow what happens to the picture.
    test.each(['keydown', 'pointerdown'])(
      'closes the view of a moved box on %s',
      async (type) => {
        const { calls, listeners, drawingContext } = createFloatingStage();
        await sut.execute(drawingContext);

        listeners[type]({});

        expect(calls).toEqual(['append', 'fullscreen', 'exit']);
      },
    );

    // The browser takes a while to open the view. What the key does may
    // have changed the picture by then.
    test('closes the view once it is open if a key was pressed before', async () => {
      const { calls, listeners, page, view, drawingContext } =
        createFloatingStage();
      await sut.execute(drawingContext);
      listeners.keydown({});
      calls.length = 0;

      page.fullscreenElement = view;
      listeners.fullscreenchange();

      expect(calls).toEqual(['exit']);
    });

    test('leaves the view open if no key was pressed', async () => {
      const { calls, listeners, page, view, drawingContext } =
        createFloatingStage();
      await sut.execute(drawingContext);

      page.fullscreenElement = view;
      listeners.fullscreenchange();

      expect(calls).toEqual(['append', 'fullscreen']);
    });

    test('does not close the view for a key that is held down', async () => {
      const { calls, listeners, drawingContext } = createFloatingStage();
      await sut.execute(drawingContext);

      listeners.keydown({ repeat: true });

      expect(calls).not.toContain('exit');
    });

    test('no longer listens to the page when the view is closed', async () => {
      const { listeners, drawingContext } = createFloatingStage();
      await sut.execute(drawingContext);
      expect(Object.keys(listeners)).toContain('keydown');

      listeners.fullscreenchange();

      expect(Object.keys(listeners)).toEqual(['fullscreenchange']);
    });

    test('removes the copy if the browser does not open the view', async () => {
      const { calls, view, drawingContext } = createFloatingStage();
      view.requestFullscreen.mockRejectedValue(new Error('not allowed'));

      await expect(sut.execute(drawingContext)).rejects.toThrow('not allowed');

      expect(calls).toEqual(['append', 'remove']);
    });
  });
});
