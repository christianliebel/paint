import { ATTRIBUTES_UNIT_KEY, showSize } from '../../helpers/attributes-units';
import {
  turnBlackAndWhite,
  turnColors,
} from '../../helpers/black-and-white-mode';
import { showCanvasSizeError } from '../../helpers/canvas-size';
import { showDialog } from '../../helpers/dialog';
import { showWarning } from '../../helpers/message-box';
import { resizePicture } from '../../helpers/resize-picture';
import { storeCanvasSize } from '../../helpers/stored-canvas-size';
import type { DrawingContext } from '../../models/drawing-context';
import { useOwnLocalStorage } from '../../testing/storage';
import { LINE, MAGNIFIER, PENCIL } from '../../tools/all';
import { AttributesAction } from './attributes';

jest.mock('../../helpers/black-and-white-mode', () => ({
  turnBlackAndWhite: jest.fn(),
  turnColors: jest.fn(),
}));
jest.mock('../../helpers/canvas-size', () => ({
  ...jest.requireActual('../../helpers/canvas-size'),
  showCanvasSizeError: jest.fn(),
}));
jest.mock('../../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../../helpers/finish-drawing', () => ({ finishDrawing: jest.fn() }));
jest.mock('../../helpers/message-box', () => ({ showWarning: jest.fn() }));
jest.mock('../../helpers/resize-picture', () => ({ resizePicture: jest.fn() }));
jest.mock('../../helpers/stored-canvas-size', () => ({
  ...jest.requireActual('../../helpers/stored-canvas-size'),
  storeCanvasSize: jest.fn(),
}));

const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;
const showWarningMock = jest.mocked(showWarning);
const showCanvasSizeErrorMock = jest.mocked(showCanvasSizeError);
const resizePictureMock = jest.mocked(resizePicture);
const storeCanvasSizeMock = jest.mocked(storeCanvasSize);
const turnBlackAndWhiteMock = jest.mocked(turnBlackAndWhite);
const turnColorsMock = jest.mocked(turnColors);

describe('AttributesAction', () => {
  const storage = useOwnLocalStorage();
  let commit: jest.Mock;
  let drawingContext: DrawingContext;

  beforeEach(() => {
    jest.clearAllMocks();
    commit = jest.fn();
    // The picture of a file that was opened: 1024 by 768 pixels.
    drawingContext = {
      previewCanvas: {},
      context: { canvas: { width: 1024, height: 768 } },
      history: { commit },
    } as unknown as DrawingContext;
  });

  /**
   * Lets the dialog be left with OK and the given size in pixels.
   */
  function answer(width: number, height: number, unit = 'pels'): void {
    showDialogMock.mockResolvedValue({ width, height, unit });
  }

  /**
   * Returns the fields the dialog was opened with the last time.
   */
  function shownFields(): unknown {
    return (
      showDialogMock.mock.lastCall as [Node, string, { fields: unknown }]
    )[2].fields;
  }

  test('shows the size of the picture in Pels at first', async () => {
    showDialogMock.mockResolvedValue(undefined);

    await new AttributesAction().execute(drawingContext);

    expect(shownFields()).toEqual(
      showSize({ width: 1024, height: 768 }, 'pels'),
    );
    expect(resizePictureMock).not.toHaveBeenCalled();
  });

  test('shows the size in the unit of the last visit', async () => {
    storage().setItem(ATTRIBUTES_UNIT_KEY, 'cm');
    showDialogMock.mockResolvedValue(undefined);

    await new AttributesAction().execute(drawingContext);

    expect(shownFields()).toEqual(showSize({ width: 1024, height: 768 }, 'cm'));
  });

  // Measured in Windows 95 Paint: the unit chosen when OK was pressed is the
  // one the dialog opens with the next time, also when the size did not
  // change or OK brought the message about the size; a unit chosen and then
  // cancelled is not kept.
  test.each([
    ['the size did not change', 1024, 768],
    ['the size was refused', 0, 768],
  ])(
    'keeps the unit of OK for the next opening if %s',
    async (_, width, height) => {
      const action = new AttributesAction();
      answer(width, height, 'inches');
      await action.execute(drawingContext);
      showDialogMock.mockResolvedValue(undefined);

      await action.execute(drawingContext);
      await action.execute(drawingContext);

      expect(shownFields()).toEqual(
        showSize({ width: 1024, height: 768 }, 'inches'),
      );
      expect(storage().getItem(ATTRIBUTES_UNIT_KEY)).toBe('inches');
    },
  );

  // Not measured: a size too large for the application (Windows 95 Paint
  // took 4000 by 4000 without a message). It keeps the unit as Windows 95
  // Paint does when OK brings its message about the size.
  test('keeps the unit of OK if the size is too large', async () => {
    answer(20000, 768, 'cm');
    // The dialog and the message show in the application of the canvas.
    const element = { localName: 'paint-canvas' };
    Object.assign(drawingContext, { element });

    await new AttributesAction().execute(drawingContext);

    expect(showDialogMock.mock.calls[0][0]).toBe(element);
    expect(showCanvasSizeErrorMock.mock.calls).toEqual([[element]]);
    expect(resizePictureMock).not.toHaveBeenCalled();
    expect(storage().getItem(ATTRIBUTES_UNIT_KEY)).toBe('cm');
  });

  // Measured in Windows 95 Paint: Inches chosen, "3.1250" typed, OK brought
  // the message about more than five characters, Esc; the dialog opened
  // again with Inches.
  test('keeps the unit the dialog hands over before it is cancelled', async () => {
    const action = new AttributesAction();
    showDialogMock.mockImplementation(
      async (
        _owner,
        _selector,
        { keepUnit }: { keepUnit: (unit: string) => void },
      ) => {
        keepUnit('inches');
        return undefined;
      },
    );
    await action.execute(drawingContext);
    showDialogMock.mockResolvedValue(undefined);

    await action.execute(drawingContext);

    expect(shownFields()).toEqual(
      showSize({ width: 1024, height: 768 }, 'inches'),
    );
    expect(storage().getItem(ATTRIBUTES_UNIT_KEY)).toBe('inches');
    expect(resizePictureMock).not.toHaveBeenCalled();
  });

  test('keeps the unit for the next visit only with OK', async () => {
    showDialogMock.mockResolvedValue(undefined);

    await new AttributesAction().execute(drawingContext);

    expect(storage().getItem(ATTRIBUTES_UNIT_KEY)).toBeNull();
  });

  // Measured in Windows 95 Paint: OK with the size the picture has records
  // no step, and the next new picture gets the size it would have got
  // before, not the size of the picture that is open.
  test('changes nothing if the size stays as it is', async () => {
    answer(1024, 768);

    await new AttributesAction().execute(drawingContext);

    expect(resizePictureMock).not.toHaveBeenCalled();
    expect(commit).not.toHaveBeenCalled();
    expect(storeCanvasSizeMock).not.toHaveBeenCalled();
  });

  test.each([
    [300, 200],
    [1024, 200],
    [300, 768],
    [1, 1],
  ])(
    'gives the picture the size %d by %d as a step and remembers it',
    async (width, height) => {
      answer(width, height);

      await new AttributesAction().execute(drawingContext);

      expect(resizePictureMock).toHaveBeenCalledWith(
        drawingContext,
        width,
        height,
      );
      expect(commit).toHaveBeenCalledTimes(1);
      expect(storeCanvasSizeMock).toHaveBeenCalledWith({ width, height });
    },
  );

  // Measured in Windows 95 Paint (2 of 2): OK with a new size while the
  // Magnifier is chosen brings back the tool before, the Pencil.
  test('chooses the tool before the Magnifier after a new size', async () => {
    drawingContext.tool = MAGNIFIER;
    drawingContext.previousEditingTool = PENCIL;
    answer(100, 80);

    await new AttributesAction().execute(drawingContext);

    expect(drawingContext.tool).toBe(PENCIL);
  });

  test.each([
    ['the size the picture has', { width: 1024, height: 768, unit: 'pels' }],
    ['Cancel', undefined],
  ])('keeps the Magnifier after %s', async (_case, result) => {
    drawingContext.tool = MAGNIFIER;
    drawingContext.previousEditingTool = PENCIL;
    showDialogMock.mockResolvedValue(result);

    await new AttributesAction().execute(drawingContext);

    expect(drawingContext.tool).toBe(MAGNIFIER);
  });

  test('keeps another tool after a new size', async () => {
    drawingContext.tool = LINE;
    drawingContext.previousEditingTool = PENCIL;
    answer(100, 80);

    await new AttributesAction().execute(drawingContext);

    expect(drawingContext.tool).toBe(LINE);
  });

  // Measured in Windows 95 Paint (9 of 9): a width or a height of 0, also
  // read from an empty field or from letters, brings the message; the
  // picture keeps its size, and the next new picture has the screen's size.
  // A negative size is not remembered here, unlike in Windows 95 Paint.
  test.each<[number, number, boolean]>([
    [0, 768, true],
    [1024, 0, true],
    [0, 0, true],
    [-5, 768, false],
    [1024, -500, false],
    [0, -1, false],
  ])(
    'refuses the size %d by %d with a message, remembered: %s',
    async (width, height, isRemembered) => {
      answer(width, height);

      await new AttributesAction().execute(drawingContext);

      expect(showWarningMock.mock.calls).toEqual([
        [
          drawingContext.element,
          'Bitmaps must be greater than one pixel on a side.',
        ],
      ]);
      expect(resizePictureMock).not.toHaveBeenCalled();
      expect(commit).not.toHaveBeenCalled();
      expect(storeCanvasSizeMock.mock.calls).toEqual(
        isRemembered ? [[{ width, height }]] : [],
      );
    },
  );

  // A remembered side of 0 is no size: the next new picture, also after a
  // reload, has the size of the screen, as Default gives it. The local
  // storage is the test's own, see useOwnLocalStorage().
  test('gives the next new picture the size of the screen after a width of 0', async () => {
    const screen = Object.getOwnPropertyDescriptor(globalThis, 'screen');
    const { storeCanvasSize: store, getNewPictureSize } = jest.requireActual<
      typeof import('../../helpers/stored-canvas-size')
    >('../../helpers/stored-canvas-size');
    storeCanvasSizeMock.mockImplementationOnce((size) => store(size));
    store({ width: 500, height: 400 });
    Object.defineProperty(globalThis, 'screen', {
      configurable: true,
      value: { width: 800, height: 600 },
    });
    answer(0, 768);

    try {
      await new AttributesAction().execute(drawingContext);

      expect(getNewPictureSize()).toEqual({ width: 800, height: 600 });
    } finally {
      if (screen) {
        Object.defineProperty(globalThis, 'screen', screen);
      } else {
        delete (globalThis as { screen?: Screen }).screen;
      }
    }
  });

  describe('black and white', () => {
    // Answers left over from a test that did not ask are not given to the
    // next one.
    beforeEach(() => showDialogMock.mockReset());

    /**
     * Lets the dialog be left with OK, the given size and colors, and the
     * question be answered as given.
     */
    function answerColor(
      color: 'black-and-white' | 'colors',
      question?: string,
      width = 1024,
      height = 768,
    ): void {
      showDialogMock
        .mockResolvedValueOnce({ width, height, unit: 'pels', color })
        .mockResolvedValueOnce(question);
    }

    function question(): unknown {
      return showDialogMock.mock.calls[1];
    }

    test('opens the dialog with the colors of the picture', async () => {
      showDialogMock.mockResolvedValue(undefined);
      drawingContext.blackAndWhite = true;

      await new AttributesAction().execute(drawingContext);

      expect(showDialogMock.mock.lastCall?.[2]).toEqual(
        expect.objectContaining({ color: 'black-and-white' }),
      );
    });

    // Measured in Windows 95 Paint: the question after OK, with Yes and No
    // and the close button greyed, in a box 497 pixels wide.
    test('asks first and converts the picture with Yes', async () => {
      answerColor('black-and-white', 'yes');

      await new AttributesAction().execute(drawingContext);

      expect(question()).toEqual([
        drawingContext.element,
        'paint-dialog-message-box',
        expect.objectContaining({
          prompt: expect.stringContaining(
            'Converting to black and white cannot be undone.  This action',
          ),
          icon: 'warning',
          title: 'Paint',
          layout: 'yes-no',
          closeDisabled: true,
          width: 497,
        }),
      ]);
      expect(turnBlackAndWhiteMock).toHaveBeenCalledWith(drawingContext);
      expect(resizePictureMock).not.toHaveBeenCalled();
    });

    // Measured in Windows 95 Paint: with No, a size typed in the same OK is
    // applied, and the picture stays in colors.
    test('applies a typed size with No and converts nothing', async () => {
      answerColor('black-and-white', 'no', 800, 600);

      await new AttributesAction().execute(drawingContext);

      expect(turnBlackAndWhiteMock).not.toHaveBeenCalled();
      expect(resizePictureMock).toHaveBeenCalledWith(drawingContext, 800, 600);
      expect(commit).toHaveBeenCalledTimes(1);
    });

    test('converts after the size with Yes', async () => {
      answerColor('black-and-white', 'yes', 800, 600);

      await new AttributesAction().execute(drawingContext);

      expect(resizePictureMock).toHaveBeenCalledWith(drawingContext, 800, 600);
      expect(turnBlackAndWhiteMock).toHaveBeenCalledTimes(1);
      expect(resizePictureMock.mock.invocationCallOrder[0]).toBeLessThan(
        turnBlackAndWhiteMock.mock.invocationCallOrder[0],
      );
    });

    // Measured in Windows 95 Paint: a width of 0 with Black and white
    // chosen in the same OK brings the message first, then the question
    // (2 of 2); Yes converted (1 reading), No converted nothing (1
    // reading). The picture keeps its size.
    test.each([
      ['yes', 1],
      ['no', 0],
    ])(
      'still asks after a refused size and converts with %s',
      async (reply, conversions) => {
        answerColor('black-and-white', reply, 0, 768);

        await new AttributesAction().execute(drawingContext);

        expect(showWarningMock).toHaveBeenCalledTimes(1);
        expect(showWarningMock.mock.invocationCallOrder[0]).toBeLessThan(
          showDialogMock.mock.invocationCallOrder[1],
        );
        expect(question()).toEqual([
          drawingContext.element,
          'paint-dialog-message-box',
          expect.objectContaining({ layout: 'yes-no' }),
        ]);
        expect(turnBlackAndWhiteMock).toHaveBeenCalledTimes(conversions);
        expect(resizePictureMock).not.toHaveBeenCalled();
      },
    );

    // Measured in Windows 95 Paint: a picture in black and white, a width of
    // 0 and Colors: the message, then the picture is in colours (1 reading).
    // Not measured: a negative size with other colours, which stops here.
    test.each([
      [0, 1],
      [-500, 0],
    ])(
      'gives the colors back after the refused width %d: %d times',
      async (width, conversions) => {
        drawingContext.blackAndWhite = true;
        answerColor('colors', undefined, width, 768);

        await new AttributesAction().execute(drawingContext);

        expect(showWarningMock).toHaveBeenCalledTimes(1);
        expect(turnColorsMock).toHaveBeenCalledTimes(conversions);
      },
    );

    // Measured in Windows 95 Paint: back to Colors asks nothing.
    test('gives the colors back without asking', async () => {
      drawingContext.blackAndWhite = true;
      answerColor('colors');

      await new AttributesAction().execute(drawingContext);

      expect(showDialogMock).toHaveBeenCalledTimes(1);
      expect(turnColorsMock).toHaveBeenCalledWith(drawingContext);
      expect(turnBlackAndWhiteMock).not.toHaveBeenCalled();
    });

    test.each([
      [true, 'black-and-white'],
      [false, 'colors'],
    ] as const)(
      'changes nothing when the colors stay (black and white: %p)',
      async (blackAndWhite, color) => {
        drawingContext.blackAndWhite = blackAndWhite;
        answerColor(color);

        await new AttributesAction().execute(drawingContext);

        expect(showDialogMock).toHaveBeenCalledTimes(1);
        expect(turnColorsMock).not.toHaveBeenCalled();
        expect(turnBlackAndWhiteMock).not.toHaveBeenCalled();
      },
    );
  });
});
