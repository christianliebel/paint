import { ATTRIBUTES_UNIT_KEY, showSize } from '../../helpers/attributes-units';
import { showCanvasSizeError } from '../../helpers/canvas-size';
import { showDialog } from '../../helpers/dialog';
import { showMessageBox } from '../../helpers/message-box';
import { resizePicture } from '../../helpers/resize-picture';
import { storeCanvasSize } from '../../helpers/stored-canvas-size';
import type { DrawingContext } from '../../models/drawing-context';
import { useOwnLocalStorage } from '../../testing/storage';
import { AttributesAction } from './attributes';

jest.mock('../../helpers/canvas-size', () => ({
  ...jest.requireActual('../../helpers/canvas-size'),
  showCanvasSizeError: jest.fn(),
}));
jest.mock('../../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../../helpers/finish-drawing', () => ({ finishDrawing: jest.fn() }));
jest.mock('../../helpers/message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('../../helpers/resize-picture', () => ({ resizePicture: jest.fn() }));
jest.mock('../../helpers/stored-canvas-size', () => ({
  ...jest.requireActual('../../helpers/stored-canvas-size'),
  storeCanvasSize: jest.fn(),
}));

const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;
const showMessageBoxMock = jest.mocked(showMessageBox);
const showCanvasSizeErrorMock = jest.mocked(showCanvasSizeError);
const resizePictureMock = jest.mocked(resizePicture);
const storeCanvasSizeMock = jest.mocked(storeCanvasSize);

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
    return (showDialogMock.mock.lastCall as [string, { fields: unknown }])[1]
      .fields;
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

    await new AttributesAction().execute(drawingContext);

    expect(showCanvasSizeErrorMock).toHaveBeenCalledTimes(1);
    expect(resizePictureMock).not.toHaveBeenCalled();
    expect(storage().getItem(ATTRIBUTES_UNIT_KEY)).toBe('cm');
  });

  // Measured in Windows 95 Paint: Inches chosen, "3.1250" typed, OK brought
  // the message about more than five characters, Esc; the dialog opened
  // again with Inches.
  test('keeps the unit the dialog hands over before it is cancelled', async () => {
    const action = new AttributesAction();
    showDialogMock.mockImplementation(
      async (_, { keepUnit }: { keepUnit: (unit: string) => void }) => {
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

  test.each([0, -5])('refuses the width %d with a message', async (width) => {
    answer(width, 768);

    await new AttributesAction().execute(drawingContext);

    expect(showMessageBoxMock).toHaveBeenCalledWith(
      'Bitmaps must be greater than one pixel on a side.',
      'warning',
      'Paint',
    );
    expect(resizePictureMock).not.toHaveBeenCalled();
    expect(storeCanvasSizeMock).not.toHaveBeenCalled();
  });
});
