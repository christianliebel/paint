import type { DrawingContext } from '../models/drawing-context';
import type { ToolDefinition } from '../models/tool-definition';
import { PENCIL, RECTANGLE, SELECT, TEXT } from '../tools/all';
import { getImagePixels } from './get-image-pixels';
import { showMessageBox } from './message-box';
import { pasteImage } from './paste-image';

jest.mock('./message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('./get-image-pixels', () => ({ getImagePixels: jest.fn() }));

const showMessageBoxMock = jest.mocked(showMessageBox);
const getImagePixelsMock = jest.mocked(getImagePixels);

function createImage(width: number, height: number): ImageBitmap {
  return { width, height } as ImageBitmap;
}

describe('pasteImage', () => {
  // What stands in for the pixels of the image that is pasted.
  const pixels = { data: 'pixels of the image' } as unknown as ImageData;
  let context: Record<string, jest.Mock | string>;
  let calls: string[];
  let drawingContext: DrawingContext;

  /**
   * A picture of 100 by 80 pixels with the given tool chosen. "commit" and
   * "update" are recorded when a step is recorded and when the application
   * hears of a change.
   */
  function createContext(tool: ToolDefinition = PENCIL): DrawingContext {
    return {
      canvas: { width: 100, height: 80 },
      previewCanvas: { width: 100, height: 80 },
      context,
      history: { commit: () => calls.push('commit') },
      colors: { secondary: '#ffffff' },
      tool,
      previousEditingTool: RECTANGLE,
      selection: null,
      text: { active: true, showToolbar: true },
      view: { textToolbar: true },
      element: {
        dispatchEvent: () => {
          calls.push('update');
          return true;
        },
      },
    } as unknown as DrawingContext;
  }

  beforeEach(() => {
    context = {
      fillStyle: '',
      fillRect: jest.fn(),
      getImageData: jest.fn(() => 'previous pixels'),
      putImageData: jest.fn(),
      drawImage: jest.fn(),
    };
    calls = [];
    drawingContext = createContext();

    showMessageBoxMock.mockReset();
    getImagePixelsMock.mockReset().mockReturnValue(pixels);
  });

  function expectCanvasSize(width: number, height: number): void {
    expect(drawingContext.canvas?.width).toBe(width);
    expect(drawingContext.canvas?.height).toBe(height);
    expect(drawingContext.previewCanvas?.width).toBe(width);
    expect(drawingContext.previewCanvas?.height).toBe(height);
  }

  // Measured in Windows 95 Paint: red, silver and blue pasted while the
  // picture is black and white arrived as black, white and black.
  test.each([
    [true, [0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 255]],
    [false, [255, 0, 0, 255, 192, 192, 192, 255, 0, 0, 255, 255]],
  ])(
    'pastes black and white into a picture in black and white: %p',
    async (blackAndWhite, data) => {
      const colored = {
        data: new Uint8ClampedArray([
          255, 0, 0, 255, 192, 192, 192, 255, 0, 0, 255, 255,
        ]),
      } as ImageData;
      getImagePixelsMock.mockReturnValue(colored);
      drawingContext.blackAndWhite = blackAndWhite;

      await pasteImage(createImage(3, 1), drawingContext);

      expect([...colored.data]).toEqual(data);
      expect(drawingContext.selection?.pixels).toBe(colored);
    },
  );

  test('pastes black and white by the drawing context of now', async () => {
    const colored = {
      data: new Uint8ClampedArray([255, 0, 0, 255]),
    } as ImageData;
    getImagePixelsMock.mockReturnValue(colored);
    const current = { ...drawingContext, blackAndWhite: true };
    Object.assign(drawingContext.element ?? {}, { drawingContext: current });

    await pasteImage(createImage(1, 1), drawingContext);

    expect([...colored.data]).toEqual([0, 0, 0, 255]);
  });

  test('pastes an image as a selected box that floats above the picture', async () => {
    await pasteImage(createImage(60, 40), drawingContext);

    expect(showMessageBoxMock).not.toHaveBeenCalled();
    expect(drawingContext.selection).toEqual({
      x: 0,
      y: 0,
      width: 60,
      height: 40,
      pixels,
      pasted: true,
    });
    // The picture itself stays as it is until the box is let go.
    expect(context.drawImage).not.toHaveBeenCalled();
    expect(context.putImageData).not.toHaveBeenCalled();
    expectCanvasSize(100, 80);
  });

  // Measured in Windows 95: scrolled by 315 and 324 pixels, the box begins
  // at (315, 324).
  test('puts the box as far into the picture as the picture is scrolled', async () => {
    Object.assign(drawingContext.element ?? {}, {
      scrollPosition: { x: 30, y: 12 },
    });

    await pasteImage(createImage(60, 40), drawingContext);

    expect(drawingContext.selection).toMatchObject({ x: 30, y: 12 });
  });

  // Undo takes back what was done since the last step: the paste, as long
  // as the box floats.
  test('records no step and tells the application', async () => {
    await pasteImage(createImage(60, 40), drawingContext);

    expect(calls).toEqual(['update']);
  });

  test.each<[string, ToolDefinition, ToolDefinition]>([
    ['remembers a drawing tool', PENCIL, PENCIL],
    ['does not remember the Text tool', TEXT, RECTANGLE],
  ])(
    'takes the Select tool and %s as the tool before',
    async (_case, tool, remembered) => {
      drawingContext = createContext(tool);

      await pasteImage(createImage(60, 40), drawingContext);

      expect(drawingContext.tool).toBe(SELECT);
      expect(drawingContext.previousEditingTool).toBe(remembered);
      // A text that is being typed ends.
      expect(drawingContext.text.active).toBe(false);
      expect(drawingContext.view.textToolbar).toBe(false);
    },
  );

  test('lets the tool finish its shape before the image is pasted', async () => {
    drawingContext = createContext({
      ...PENCIL,
      instance: {
        onFinish: () => {
          calls.push('finish');
          return true;
        },
      },
    } as unknown as ToolDefinition);
    getImagePixelsMock.mockImplementation(() => {
      calls.push('read');
      return pixels;
    });

    await pasteImage(createImage(60, 40), drawingContext);

    expect(calls).toEqual(['finish', 'commit', 'read', 'update']);
  });

  test('asks whether to enlarge the bitmap for a larger image', async () => {
    showMessageBoxMock.mockResolvedValue('no');

    await pasteImage(createImage(101, 80), drawingContext);

    expect(showMessageBoxMock).toHaveBeenCalledWith(
      drawingContext.element,
      expect.stringContaining('Would you like the bitmap enlarged?'),
      'question',
      'Paint',
      'yes-no-cancel',
    );
  });

  // Measured in Windows 95: the larger picture is a step of its own. Undo
  // takes back the paste and leaves the picture enlarged.
  test('enlarges the bitmap as a step of its own on Yes', async () => {
    showMessageBoxMock.mockResolvedValue('yes');

    await pasteImage(createImage(300, 50), drawingContext);

    expectCanvasSize(300, 80);
    expect(context.putImageData).toHaveBeenCalledWith('previous pixels', 0, 0);
    expect(drawingContext.selection).toMatchObject({ width: 300, height: 50 });
    expect(calls).toEqual(['commit', 'update']);
  });

  test('pastes the whole image without enlarging the bitmap on No', async () => {
    showMessageBoxMock.mockResolvedValue('no');

    await pasteImage(createImage(300, 200), drawingContext);

    expectCanvasSize(100, 80);
    expect(drawingContext.selection).toMatchObject({ width: 300, height: 200 });
    expect(calls).toEqual(['update']);
  });

  // The close event of the title bar button carries no result.
  test.each(['cancel', null, undefined])(
    'pastes nothing when the prompt is cancelled or closed (%s)',
    async (result) => {
      showMessageBoxMock.mockResolvedValue(result as undefined);

      await pasteImage(createImage(300, 200), drawingContext);

      expectCanvasSize(100, 80);
      expect(drawingContext.selection).toBeNull();
      expect(drawingContext.tool).toBe(PENCIL);
      expect(calls).toEqual([]);
    },
  );

  // The pixels of an image of 16384 by 16384 take a gigabyte.
  test.each([
    [16385, 10],
    [8193, 8192],
  ])(
    'does not read an image that is larger than a picture can be (%i by %i)',
    async (width, height) => {
      await pasteImage(createImage(width, height), drawingContext);

      expect(getImagePixelsMock).not.toHaveBeenCalled();
      expect(showMessageBoxMock).toHaveBeenCalledTimes(1);
      expect(showMessageBoxMock).toHaveBeenCalledWith(
        drawingContext.element,
        expect.stringContaining('not enough memory'),
        'error',
        'Paint',
      );
      expect(drawingContext.selection).toBeNull();
      expect(calls).toEqual([]);
    },
  );

  // The bitmap enlarged to the larger image would be larger than a picture
  // can be: the message shows in the application of the canvas.
  test('does not enlarge the bitmap beyond what a picture can be', async () => {
    showMessageBoxMock.mockResolvedValueOnce('yes');
    Object.assign(drawingContext, { canvas: { width: 100, height: 8193 } });

    await pasteImage(createImage(8193, 10), drawingContext);

    expect(showMessageBoxMock).toHaveBeenLastCalledWith(
      drawingContext.element,
      expect.stringContaining('not enough memory'),
      'error',
      'Paint',
    );
    expect(drawingContext.selection).toBeNull();
  });

  describe('while a text is being typed', () => {
    beforeEach(() => {
      Object.assign(drawingContext.element ?? {}, {
        endText: () => calls.push('text'),
      });
    });

    test('ends the text before the image is pasted', async () => {
      await pasteImage(createImage(60, 40), drawingContext);

      expect(calls).toEqual(['text', 'update']);
    });

    // Undo takes back the larger picture before the text.
    test('ends the text before the picture is enlarged', async () => {
      showMessageBoxMock.mockResolvedValue('yes');

      await pasteImage(createImage(300, 50), drawingContext);

      expect(calls).toEqual(['text', 'commit', 'update']);
    });

    test('goes on with the text if the paste is cancelled', async () => {
      showMessageBoxMock.mockResolvedValue('cancel');

      await pasteImage(createImage(300, 50), drawingContext);

      expect(calls).toEqual([]);
    });
  });

  test('pastes nothing if the pixels of the image cannot be read', async () => {
    getImagePixelsMock.mockReturnValue(undefined);

    await pasteImage(createImage(300, 200), drawingContext);

    expect(showMessageBoxMock).not.toHaveBeenCalled();
    expect(drawingContext.selection).toBeNull();
    expect(drawingContext.tool).toBe(PENCIL);
  });

  // Every change replaces the drawing context by a copy. The image was read
  // from the clipboard or from a file meanwhile, and the prompt has waited
  // for an answer.
  test.each([
    ['that fits', 60],
    ['that is larger than the picture', 300],
  ])(
    'selects the box of an image %s in the drawing context of the moment',
    async (_case, width) => {
      const current = createContext();
      Object.assign(drawingContext.element ?? {}, { drawingContext: current });
      showMessageBoxMock.mockResolvedValue('no');

      await pasteImage(createImage(width, 40), drawingContext);

      expect(current.selection).toMatchObject({ width, pixels });
      expect(current.tool).toBe(SELECT);
      expect(drawingContext.selection).toBeNull();
      expect(drawingContext.tool).toBe(PENCIL);
    },
  );
});
