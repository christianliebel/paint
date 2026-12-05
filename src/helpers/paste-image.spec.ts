import type { DrawingContext } from '../models/drawing-context';
import { showMessageBox } from './message-box';
import { pasteImage } from './paste-image';

jest.mock('./message-box', () => ({ showMessageBox: jest.fn() }));

const showMessageBoxMock = jest.mocked(showMessageBox);

function createImage(width: number, height: number): ImageBitmap {
  return { width, height } as ImageBitmap;
}

describe('pasteImage', () => {
  let context: Record<string, jest.Mock | string>;
  let history: { commit: jest.Mock };
  let drawingContext: DrawingContext;

  beforeEach(() => {
    context = {
      fillStyle: '',
      fillRect: jest.fn(),
      getImageData: jest.fn(() => 'previous pixels'),
      putImageData: jest.fn(),
      drawImage: jest.fn(),
    };
    history = { commit: jest.fn() };
    drawingContext = {
      canvas: { width: 100, height: 80 },
      previewCanvas: { width: 100, height: 80 },
      context,
      history,
      colors: { secondary: '#ffffff' },
      tool: {},
    } as unknown as DrawingContext;

    showMessageBoxMock.mockReset();
  });

  function expectCanvasSize(width: number, height: number): void {
    expect(drawingContext.canvas?.width).toBe(width);
    expect(drawingContext.canvas?.height).toBe(height);
    expect(drawingContext.previewCanvas?.width).toBe(width);
    expect(drawingContext.previewCanvas?.height).toBe(height);
  }

  test('pastes an image that fits into the bitmap without asking', async () => {
    const image = createImage(100, 80);

    await pasteImage(image, drawingContext);

    expect(showMessageBoxMock).not.toHaveBeenCalled();
    expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0);
    expect(history.commit).toHaveBeenCalledTimes(1);
    expectCanvasSize(100, 80);
  });

  test('lets the tool finish its shape before the image is pasted', async () => {
    const calls: string[] = [];
    drawingContext.tool.instance = {
      onFinish: () => {
        calls.push('finish');
        return true;
      },
    };
    history.commit.mockImplementation(() => calls.push('commit'));
    (context.drawImage as jest.Mock).mockImplementation(() =>
      calls.push('paste'),
    );

    await pasteImage(createImage(100, 80), drawingContext);

    expect(calls).toEqual(['finish', 'commit', 'paste', 'commit']);
  });

  test('asks whether to enlarge the bitmap for a larger image', async () => {
    showMessageBoxMock.mockResolvedValue('no');

    await pasteImage(createImage(101, 80), drawingContext);

    expect(showMessageBoxMock).toHaveBeenCalledWith(
      expect.stringContaining('Would you like the bitmap enlarged?'),
      'question',
      'Paint',
      'yes-no-cancel',
    );
  });

  test('enlarges the bitmap and keeps its content on Yes', async () => {
    const image = createImage(300, 50);
    showMessageBoxMock.mockResolvedValue('yes');

    await pasteImage(image, drawingContext);

    expectCanvasSize(300, 80);
    expect(context.putImageData).toHaveBeenCalledWith('previous pixels', 0, 0);
    expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0);
    expect(history.commit).toHaveBeenCalledTimes(1);
  });

  test('pastes without enlarging the bitmap on No', async () => {
    const image = createImage(300, 200);
    showMessageBoxMock.mockResolvedValue('no');

    await pasteImage(image, drawingContext);

    expectCanvasSize(100, 80);
    expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0);
    expect(history.commit).toHaveBeenCalledTimes(1);
  });

  // The close event of the title bar button carries no result.
  test.each(['cancel', null, undefined])(
    'pastes nothing when the prompt is cancelled or closed (%s)',
    async (result) => {
      showMessageBoxMock.mockResolvedValue(result as undefined);

      await pasteImage(createImage(300, 200), drawingContext);

      expectCanvasSize(100, 80);
      expect(context.drawImage).not.toHaveBeenCalled();
      expect(history.commit).not.toHaveBeenCalled();
    },
  );
});
