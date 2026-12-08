import type { StretchSkewResult } from '../../elements/dialogs/stretch-skew';
import {
  isSupportedCanvasSize,
  showCanvasSizeError,
} from '../../helpers/canvas-size';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import { resizePicture } from '../../helpers/resize-picture';
import type { DrawingContext } from '../../models/drawing-context';
import { Picture } from '../../testing/picture';
import { StretchSkewAction } from './stretch-skew';

jest.mock('../../helpers/canvas-size', () => ({
  isSupportedCanvasSize: jest.fn(() => true),
  showCanvasSizeError: jest.fn(),
}));
jest.mock('../../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../../helpers/finish-drawing', () => ({ finishDrawing: jest.fn() }));
jest.mock('../../helpers/resize-picture', () => ({ resizePicture: jest.fn() }));

const isSupportedCanvasSizeMock = jest.mocked(isSupportedCanvasSize);
const showCanvasSizeErrorMock = jest.mocked(showCanvasSizeError);
const showDialogMock = jest.mocked(showDialog);
const finishDrawingMock = jest.mocked(finishDrawing);
const resizePictureMock = jest.mocked(resizePicture);

function blank(width: number, height: number): string[] {
  return Array.from({ length: height }, () => ' '.repeat(width));
}

/**
 * A picture for the tests that can get another size, as a canvas can. It
 * is its own canvas and context.
 */
class ResizablePicture {
  private picture: Picture;

  constructor(rows: string[]) {
    this.picture = new Picture(rows);
  }

  get canvas(): this {
    return this;
  }

  get width(): number {
    return this.picture.width;
  }

  get height(): number {
    return this.picture.height;
  }

  get rows(): string[] {
    return this.picture.rows;
  }

  set fillStyle(color: string) {
    this.picture.fillStyle = color;
  }

  resize(width: number, height: number): void {
    this.picture = new Picture(blank(width, height));
  }

  fillRect(...box: [number, number, number, number]): void {
    this.picture.fillRect(...box);
  }

  createImageData(
    ...size: [number, number]
  ): ReturnType<Picture['createImageData']> {
    return this.picture.createImageData(...size);
  }

  getImageData(
    ...box: [number, number, number, number]
  ): ReturnType<Picture['getImageData']> {
    return this.picture.getImageData(...box);
  }

  putImageData(...args: Parameters<Picture['putImageData']>): void {
    this.picture.putImageData(...args);
  }
}

const RESULT: StretchSkewResult = {
  stretchHorizontal: true,
  percent: 100,
  skewHorizontal: true,
  degrees: 0,
};

function createContext(rows: string[]) {
  const picture = new ResizablePicture(rows);
  const commit = jest.fn();
  const drawingContext = {
    canvas: picture,
    context: picture,
    previewContext: new Picture(blank(rows[0].length, rows.length)),
    colors: { primary: '#000000', secondary: '#ff0000' },
    drawOpaque: true,
    history: { commit },
    selection: null,
  } as unknown as DrawingContext;
  return { drawingContext, picture, commit };
}

describe('StretchSkewAction', () => {
  const action = new StretchSkewAction();

  beforeEach(() => {
    isSupportedCanvasSizeMock.mockReset().mockReturnValue(true);
    showCanvasSizeErrorMock.mockReset();
    showDialogMock.mockReset();
    finishDrawingMock.mockReset();
    resizePictureMock
      .mockReset()
      .mockImplementation((drawingContext, width, height) =>
        (drawingContext.context as unknown as ResizablePicture).resize(
          width,
          height,
        ),
      );
  });

  // Measured in Windows 95 Paint: both at once give the picture that a
  // stretch and a skew one after the other give, and Undo takes them back
  // one by one. The parts of the skewed picture where no row lies get the
  // secondary color.
  test('stretches first and skews afterwards, each a step', async () => {
    const { drawingContext, picture, commit } = createContext([
      '#...',
      '.#..',
      '..#.',
    ]);
    showDialogMock.mockResolvedValue({ ...RESULT, percent: 150, degrees: 45 });

    await action.execute(drawingContext);

    expect(resizePictureMock.mock.calls.map(([, w, h]) => [w, h])).toEqual([
      [6, 3],
      [9, 3],
    ]);
    expect(commit).toHaveBeenCalledTimes(2);
    expect(picture.rows).toEqual(['rr##....r', 'r..#...rr', '...##.rrr']);
  });

  // Measured in Windows 95 Paint: 30 pixels at 97 % stay 30 pixels, and
  // Undo afterwards takes back the step before.
  test('records no step for a stretch that leaves the size as it is', async () => {
    const { drawingContext, commit } = createContext(blank(30, 2));
    showDialogMock.mockResolvedValue({ ...RESULT, percent: 97 });

    await action.execute(drawingContext);

    expect(resizePictureMock).not.toHaveBeenCalled();
    expect(commit).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: 1 degree moves no row of a picture of 20
  // rows, and yet the first Undo afterwards changes nothing.
  test('records a step for a skew that moves no row', async () => {
    const { drawingContext, picture, commit } = createContext(blank(4, 20));
    showDialogMock.mockResolvedValue({ ...RESULT, degrees: 1 });

    await action.execute(drawingContext);

    expect(picture.rows).toEqual(blank(4, 20));
    expect(commit).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint: an open polygon becomes part of the
  // picture although the dialog is cancelled.
  test('lets the tool finish its shape, also if the dialog is cancelled', async () => {
    const { drawingContext, commit } = createContext(['.']);
    showDialogMock.mockResolvedValue(undefined);

    await action.execute(drawingContext);

    expect(finishDrawingMock).toHaveBeenCalledWith(drawingContext);
    expect(resizePictureMock).not.toHaveBeenCalled();
    expect(commit).not.toHaveBeenCalled();
  });

  describe('with a selected box', () => {
    function createSelection() {
      const context = createContext([
        '........',
        '.#.##...',
        '.##.#...',
        '........',
      ]);
      context.drawingContext.selection = { x: 1, y: 1, width: 4, height: 2 };
      return context;
    }

    // Measured in Windows 95 Paint: the box keeps its upper left corner and
    // is lifted, so the secondary color shows where it was.
    test('stretches the box where it lies and lifts it', async () => {
      const { drawingContext, picture, commit } = createSelection();
      showDialogMock.mockResolvedValue({ ...RESULT, percent: 50 });

      await action.execute(drawingContext);

      expect(finishDrawingMock).not.toHaveBeenCalled();
      expect(commit).not.toHaveBeenCalled();
      const { selection } = drawingContext;
      expect(selection).toMatchObject({ x: 1, y: 1, width: 2, height: 2 });
      expect(selection?.pixels?.width).toBe(2);
      expect(picture.rows).toEqual([
        '........',
        '.rrrr...',
        '.rrrr...',
        '........',
      ]);
    });

    // Measured in Windows 95 Paint: the skewed box keeps its middle.
    test('skews the box around its middle', async () => {
      const { drawingContext } = createSelection();
      showDialogMock.mockResolvedValue({
        ...RESULT,
        skewHorizontal: false,
        degrees: 45,
      });

      await action.execute(drawingContext);

      expect(drawingContext.selection).toMatchObject({
        x: 1,
        y: -1,
        width: 4,
        height: 6,
      });
    });

    // A browser cannot hold the pixels of every box: 89 degrees make a box
    // of 8192 by 8192 pixels larger than any picture can be.
    test.each<[string, boolean[], number]>([
      ['stretched', [false], 4],
      ['skewed, but stretches it', [true, false], 8],
    ])(
      'leaves a box as it is that would get too large %s',
      async (_case, fits, width) => {
        const { drawingContext, picture } = createSelection();
        fits.forEach((value) =>
          isSupportedCanvasSizeMock.mockReturnValueOnce(value),
        );
        showDialogMock.mockResolvedValue({
          ...RESULT,
          percent: 200,
          degrees: 45,
        });

        await action.execute(drawingContext);

        expect(showCanvasSizeErrorMock).toHaveBeenCalledTimes(1);
        expect(drawingContext.selection).toMatchObject({ width, height: 2 });
        // Only a box that was stretched has been lifted.
        expect(picture.rows[1]).toBe(width === 4 ? '.#.##...' : '.rrrr...');
      },
    );

    // The rows of a skewed area are shifted against each other. Where none
    // of them lies, nothing is selected, and nothing must show.
    test('shows nothing where no row of a skewed area lies', async () => {
      const { drawingContext } = createSelection();
      Object.assign(drawingContext.selection ?? {}, {
        mask: new Uint8Array(8).fill(1),
      });
      showDialogMock.mockResolvedValue({ ...RESULT, degrees: 45 });

      await action.execute(drawingContext);

      const { selection } = drawingContext;
      expect(selection).toMatchObject({ width: 6, height: 2 });
      expect([...(selection?.mask ?? [])].join('')).toBe('011110111100');
      const opaque = [...(selection?.pixels?.data ?? [])]
        .filter((_value, index) => index % 4 === 3)
        .map((alpha) => (alpha ? 1 : 0));
      expect(opaque.join('')).toBe('011110111100');
    });
  });
});
