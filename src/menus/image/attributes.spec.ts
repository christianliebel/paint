import { showDialog } from '../../helpers/dialog';
import { showMessageBox } from '../../helpers/message-box';
import { resizePicture } from '../../helpers/resize-picture';
import { storeCanvasSize } from '../../helpers/stored-canvas-size';
import type { DrawingContext } from '../../models/drawing-context';
import { AttributesAction } from './attributes';

jest.mock('../../helpers/canvas-size', () => ({
  isSupportedCanvasSize: jest.fn(() => true),
  showCanvasSizeError: jest.fn(),
}));
jest.mock('../../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../../helpers/finish-drawing', () => ({ finishDrawing: jest.fn() }));
jest.mock('../../helpers/message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('../../helpers/resize-picture', () => ({ resizePicture: jest.fn() }));
jest.mock('../../helpers/stored-canvas-size', () => ({
  storeCanvasSize: jest.fn(),
}));

const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;
const showMessageBoxMock = jest.mocked(showMessageBox);
const resizePictureMock = jest.mocked(resizePicture);
const storeCanvasSizeMock = jest.mocked(storeCanvasSize);

describe('AttributesAction', () => {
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
   * Lets the dialog be left with OK and the given numbers in its fields.
   */
  function answer(width: string, height: string): void {
    showDialogMock.mockResolvedValue({ width, height });
  }

  test('shows the size of the picture in the dialog', async () => {
    showDialogMock.mockResolvedValue(undefined);

    await new AttributesAction().execute(drawingContext);

    expect(showDialogMock).toHaveBeenCalledWith(
      'paint-dialog-attributes',
      expect.objectContaining({ width: '1024', height: '768' }),
    );
    expect(resizePictureMock).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: OK with the size the picture has records
  // no step, and the next new picture gets the size it would have got
  // before, not the size of the picture that is open.
  test('changes nothing if the size stays as it is', async () => {
    answer('1024', '768');

    await new AttributesAction().execute(drawingContext);

    expect(resizePictureMock).not.toHaveBeenCalled();
    expect(commit).not.toHaveBeenCalled();
    expect(storeCanvasSizeMock).not.toHaveBeenCalled();
  });

  test.each([
    ['300', '200', 300, 200],
    ['1024', '200', 1024, 200],
    ['300', '768', 300, 768],
  ])(
    'gives the picture the size %s by %s as a step and remembers it',
    async (typedWidth, typedHeight, width, height) => {
      answer(typedWidth, typedHeight);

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

  test.each(['0', '', 'a', '-5'])(
    'refuses the size "%s" with a message',
    async (typed) => {
      answer(typed, '768');

      await new AttributesAction().execute(drawingContext);

      expect(showMessageBoxMock).toHaveBeenCalledWith(
        'Bitmaps must be greater than one pixel on a side.',
        'warning',
        'Paint',
      );
      expect(resizePictureMock).not.toHaveBeenCalled();
      expect(storeCanvasSizeMock).not.toHaveBeenCalled();
    },
  );
});
