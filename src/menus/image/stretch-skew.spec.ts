import type { StretchSkewResult } from '../../elements/dialogs/stretch-skew';
import {
  isSupportedCanvasSize,
  showCanvasSizeError,
} from '../../helpers/canvas-size';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import { isPatternBlack } from '../../helpers/black-and-white';
import { getFreeFormSelection } from '../../helpers/free-form';
import { resizePicture } from '../../helpers/resize-picture';
import { storeCanvasSize } from '../../helpers/stored-canvas-size';
import {
  chooseDrawOpaque,
  chooseSecondaryColor,
  letGoOfSelection,
  liftSelection,
  showSelection,
  stretchSelection,
} from '../../helpers/selection';
import type { DrawingContext } from '../../models/drawing-context';
import type { Selection } from '../../models/selection';
import { parseRows, readFixture } from '../../testing/fixtures';
import { palette, Picture } from '../../testing/picture';
import { StretchSkewAction } from './stretch-skew';

jest.mock('../../helpers/canvas-size', () => ({
  isSupportedCanvasSize: jest.fn(() => true),
  showCanvasSizeError: jest.fn(),
}));
jest.mock('../../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../../helpers/finish-drawing', () => ({ finishDrawing: jest.fn() }));
jest.mock('../../helpers/resize-picture', () => ({ resizePicture: jest.fn() }));
jest.mock('../../helpers/stored-canvas-size', () => ({
  storeCanvasSize: jest.fn(),
}));

const isSupportedCanvasSizeMock = jest.mocked(isSupportedCanvasSize);
const showCanvasSizeErrorMock = jest.mocked(showCanvasSizeError);
const showDialogMock = jest.mocked(showDialog);
const finishDrawingMock = jest.mocked(finishDrawing);
const resizePictureMock = jest.mocked(resizePicture);
const storeCanvasSizeMock = jest.mocked(storeCanvasSize);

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
    boxPress: { shift: false },
    lastLift: {},
  } as unknown as DrawingContext;
  return { drawingContext, picture, commit };
}

/**
 * Gives the drawing context the element of a canvas, in whose application
 * the message about the size shows, and returns it.
 */
function withCanvasElement(drawingContext: DrawingContext): object {
  const element = { dispatchEvent: () => true };
  Object.assign(drawingContext, { element });
  return element;
}

/**
 * The sizes that were remembered for the next new picture, in their order.
 */
function getRememberedSizes(): [number, number][] {
  return storeCanvasSizeMock.mock.calls.map(([{ width, height }]) => [
    width,
    height,
  ]);
}

describe('StretchSkewAction', () => {
  const action = new StretchSkewAction();

  beforeEach(() => {
    isSupportedCanvasSizeMock.mockReset().mockReturnValue(true);
    showCanvasSizeErrorMock.mockReset();
    showDialogMock.mockReset();
    finishDrawingMock.mockReset();
    storeCanvasSizeMock.mockReset();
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
    expect(storeCanvasSizeMock).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: the next new picture gets the size of the
  // stretched picture, not what a skew adds to it, and a skew alone leaves
  // the size of the next new picture as it was.
  test.each<[string, Partial<StretchSkewResult>, [number, number][]]>([
    ['a stretch', { percent: 150 }, [[6, 3]]],
    ['a stretch and a skew', { percent: 150, degrees: 45 }, [[6, 3]]],
    ['a skew', { degrees: 45 }, []],
  ])(
    'remembers the size of the picture after %s',
    async (_case, values, sizes) => {
      const { drawingContext } = createContext(blank(4, 3));
      showDialogMock.mockResolvedValue({ ...RESULT, ...values });

      await action.execute(drawingContext);

      expect(getRememberedSizes()).toEqual(sizes);
    },
  );

  // A picture that would get too large for the browser stays as it is, and
  // so does the size of the next new picture. If only the skewed picture
  // is too large, the stretch has been done, and its size is remembered.
  test.each<[string, boolean[], [number, number][]]>([
    ['stretched', [false], []],
    ['skewed, but stretches it', [true, false], [[6, 3]]],
  ])(
    'leaves a picture as it is that would get too large %s',
    async (_case, fits, sizes) => {
      const { drawingContext, commit } = createContext(blank(4, 3));
      const element = withCanvasElement(drawingContext);
      fits.forEach((value) =>
        isSupportedCanvasSizeMock.mockReturnValueOnce(value),
      );
      showDialogMock.mockResolvedValue({
        ...RESULT,
        percent: 150,
        degrees: 45,
      });

      await action.execute(drawingContext);

      expect(showCanvasSizeErrorMock.mock.calls).toEqual([[element]]);
      expect(resizePictureMock.mock.calls.map(([, w, h]) => [w, h])).toEqual(
        sizes,
      );
      expect(commit).toHaveBeenCalledTimes(sizes.length);
      expect(getRememberedSizes()).toEqual(sizes);
    },
  );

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

  describe('in black and white', () => {
    /**
     * Returns where a skew of 45 degrees of a picture of 2 by 2 pixels, or
     * of a box of that size, puts the pattern of the secondary color: the
     * pixels of the skewed box (one value per pixel, 1 for black) where no
     * pixel of the box lies, as the pattern of the grey 212 has them at
     * these pixels, counted from the box's corner.
     */
    function getWedges(pixels: ImageData): string {
      return [0, 3, 6, 7]
        .map((pixel) => (pixels.data[4 * pixel] === 0 ? 1 : 0))
        .join('');
    }

    const wedges = [
      [0, 0],
      [3, 0],
      [2, 1],
      [3, 1],
    ]
      .map(([x, y]) => (isPatternBlack(53, x, y) ? 1 : 0))
      .join('');

    // Measured in Windows 95 Paint: a picture of 200 pixels stretched to
    // 300 columns in black and white took its columns with another offset.
    test.each([
      [false, '##.##.'],
      [true, '#..#..'],
    ])(
      'stretches the columns of a picture (black and white: %p)',
      async (blackAndWhite, row) => {
        const { drawingContext, picture } = createContext(['#.#.']);
        drawingContext.blackAndWhite = blackAndWhite;
        showDialogMock.mockResolvedValue({ ...RESULT, percent: 150 });

        await action.execute(drawingContext);

        expect(picture.rows).toEqual([row]);
      },
    );

    // Measured in Windows 95 Paint: the new parts of a skewed picture have
    // the secondary color's pattern from the picture's corner.
    test('fills the new parts of a skewed picture with the pattern', async () => {
      const { drawingContext, picture } = createContext(['##', '##']);
      Object.assign(drawingContext, {
        blackAndWhite: true,
        colors: { primary: '#000000', secondary: '#D4D4D4' },
      });
      showDialogMock.mockResolvedValue({ ...RESULT, degrees: 45 });

      await action.execute(drawingContext);

      expect(getWedges(picture.getImageData(0, 0, 4, 2) as ImageData)).toBe(
        wedges,
      );
    });

    // Measured in Windows 95 Paint: the wedges of a skewed selection have
    // the pattern from the corner of its skewed box.
    test('fills the wedges of a skewed box with the pattern', async () => {
      const { drawingContext } = createContext(['......', '.##...', '.##...']);
      Object.assign(drawingContext, {
        blackAndWhite: true,
        colors: { primary: '#000000', secondary: '#D4D4D4' },
        selection: { x: 1, y: 1, width: 2, height: 2 },
      });
      showDialogMock.mockResolvedValue({ ...RESULT, degrees: 45 });

      await action.execute(drawingContext);

      const pixels = drawingContext.selection?.pixels as ImageData;
      expect(getWedges(pixels)).toBe(wedges);
    });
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
    // is lifted, so the secondary color shows where it was. The picture as
    // it was is a step, as for a move.
    test('stretches the box where it lies and lifts it', async () => {
      const { drawingContext, picture, commit } = createSelection();
      showDialogMock.mockResolvedValue({ ...RESULT, percent: 50 });
      const before = picture.rows;
      commit.mockImplementation(() => expect(picture.rows).toEqual(before));

      await action.execute(drawingContext);

      expect(finishDrawingMock).not.toHaveBeenCalled();
      expect(commit).toHaveBeenCalledTimes(1);
      // The size of the next new picture stays as it was.
      expect(storeCanvasSizeMock).not.toHaveBeenCalled();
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

    // Measured in Windows 95 Paint at True Color: a box stretched by the
    // command leaves out its light pixels, horizontally and vertically.
    test.each([true, false])(
      'lets the stretched box leave out its light pixels, horizontally: %p',
      async (stretchHorizontal) => {
        const { drawingContext } = createSelection();
        showDialogMock.mockResolvedValue({
          ...RESULT,
          stretchHorizontal,
          percent: 200,
        });

        await action.execute(drawingContext);

        expect(drawingContext.selection?.leftOutLight).toMatchObject({
          light: true,
        });
      },
    );

    // A box that floats already has its step, see SelectTool.lift().
    test('records no step for a box that floats already', async () => {
      const { drawingContext, commit } = createSelection();
      liftSelection(drawingContext, false);
      showDialogMock.mockResolvedValue({ ...RESULT, percent: 50 });

      await action.execute(drawingContext);

      expect(commit).not.toHaveBeenCalled();
      expect(drawingContext.selection).toMatchObject({ width: 2 });
    });

    /**
     * The calls of the dialog that were read on a box only selected, under
     * both states of the Shift before.
     */
    const CALLS: [string, Partial<StretchSkewResult>][] = [
      ['stretched horizontally', { percent: 200 }],
      ['stretched vertically', { stretchHorizontal: false, percent: 200 }],
      ['skewed horizontally', { degrees: 30 }],
      ['skewed vertically', { skewHorizontal: false, degrees: 30 }],
      [
        'stretched horizontally and skewed vertically',
        { percent: 200, skewHorizontal: false, degrees: 30 },
      ],
      [
        'stretched vertically and skewed horizontally',
        { stretchHorizontal: false, percent: 200, degrees: 30 },
      ],
    ];

    // Measured in Windows 95 Paint: with the Shift before clear, every call
    // is two steps, the picture before it recorded now and the box let go of
    // later; with it set, every call is one step, recorded when the box is
    // let go of. A lift without a step marks the box, so that a later press
    // with Ctrl or Shift records one more step, see SelectTool.beginMove().
    test.each(
      CALLS.flatMap(([name, values]): [string, boolean, typeof values][] => [
        [name, false, values],
        [name, true, values],
      ]),
    )(
      'records the steps of a box %s, Shift before: %s',
      async (_name, shiftBefore, values) => {
        const { drawingContext, commit } = createSelection();
        drawingContext.boxPress.shift = shiftBefore;
        showDialogMock.mockResolvedValue({ ...RESULT, ...values });

        await action.execute(drawingContext);

        const { selection } = drawingContext;
        expect(commit).toHaveBeenCalledTimes(shiftBefore ? 0 : 1);
        expect(selection?.pixels).toBeDefined();
        expect(!!selection?.liftedWithoutStep).toBe(shiftBefore);
        expect(!!selection?.liftedWithStep).toBe(!shiftBefore);
      },
    );

    // Measured in Windows 95 Paint: OK with 100 % and 0 degrees changes
    // nothing and is no step, whatever the Shift before; the box is not
    // lifted.
    test.each([false, true])(
      'records nothing for the values the dialog opens with, Shift before: %s',
      async (shiftBefore) => {
        const { drawingContext, commit } = createSelection();
        drawingContext.boxPress.shift = shiftBefore;
        showDialogMock.mockResolvedValue(RESULT);

        await action.execute(drawingContext);

        expect(commit).not.toHaveBeenCalled();
        expect(drawingContext.selection?.pixels).toBeUndefined();
      },
    );

    // Measured in Windows 95 Paint: a box that floats after a move gets no
    // step of its own and is not marked.
    test('marks no box that floats already', async () => {
      const { drawingContext, commit } = createSelection();
      liftSelection(drawingContext, false);
      showDialogMock.mockResolvedValue({ ...RESULT, degrees: 20 });

      await action.execute(drawingContext);

      expect(commit).not.toHaveBeenCalled();
      expect(drawingContext.selection?.liftedWithoutStep).toBeFalsy();
      expect(drawingContext.selection?.liftedWithStep).toBeFalsy();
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
        const element = withCanvasElement(drawingContext);
        fits.forEach((value) =>
          isSupportedCanvasSizeMock.mockReturnValueOnce(value),
        );
        showDialogMock.mockResolvedValue({
          ...RESULT,
          percent: 200,
          degrees: 45,
        });

        await action.execute(drawingContext);

        expect(showCanvasSizeErrorMock.mock.calls).toEqual([[element]]);
        expect(drawingContext.selection).toMatchObject({ width, height: 2 });
        // Only a box that was stretched has been lifted.
        expect(picture.rows[1]).toBe(width === 4 ? '.#.##...' : '.rrrr...');
      },
    );

    // Measured in Windows 95 Paint: the pixels of the box of an area of the
    // Free-Form Select tool are skewed, the area is not, and an area that
    // was stretched before draws its white pixels again.
    test('leaves the selected pixels of a skewed area where they were', async () => {
      const { drawingContext } = createSelection();
      Object.assign(drawingContext.selection ?? {}, {
        mask: Uint8Array.from([1, 1, 1, 0, 1, 1, 0, 0]),
        leftOutLight: { secondary: '#ff0000', light: true },
      });
      showDialogMock.mockResolvedValue({ ...RESULT, degrees: 45 });

      await action.execute(drawingContext);

      const { selection } = drawingContext;
      expect(selection).toMatchObject({ width: 6, height: 2 });
      expect(selection?.leftOutLight).toBeUndefined();
      expect([...(selection?.mask ?? [])].join('')).toBe('111000110000');
    });
  });

  describe('with an area of the Free-Form Select tool', () => {
    /**
     * The picture of win95-stretch-skew-free-form.txt with its triangle
     * selected: two diagonals in the box of 30 by 30 pixels at (100, 100).
     */
    function createArea() {
      const rows = Array.from({ length: 190 }, (_row, y) =>
        Array.from({ length: 240 }, (_column, x) => {
          const isInBox = x >= 100 && x < 130 && y >= 100 && y < 130;
          return isInBox && (x === y || x + y === 229) ? '#' : '.';
        }).join(''),
      );
      const context = createContext(rows);
      context.drawingContext.selection = getFreeFormSelection([
        { x: 100, y: 100 },
        { x: 140, y: 100 },
        { x: 140, y: 140 },
      ]);
      return context;
    }

    /**
     * The values of the dialog as the fixture names them: sh and sv stretch
     * horizontally and vertically, kh and kv skew.
     */
    function toResult(values: string): StretchSkewResult {
      const result = { ...RESULT };
      values.split(',').forEach((pair) => {
        const [name, value] = pair.split('=');
        if (name.startsWith('s')) {
          result.stretchHorizontal = name === 'sh';
          result.percent = Number(value);
        } else {
          result.skewHorizontal = name === 'kh';
          result.degrees = Number(value);
        }
      });
      return result;
    }

    async function runStep(
      drawingContext: DrawingContext,
      step: string,
    ): Promise<void> {
      const selection = drawingContext.selection as Selection;
      const [kind, value] = step.split(':');
      const numbers = value.split(',').map(Number);
      if (kind === 'move') {
        liftSelection(drawingContext, false);
        selection.x += numbers[0];
        selection.y += numbers[1];
      } else if (kind === 'stretch') {
        const [x, y, width, height] = numbers;
        stretchSelection(drawingContext, { x, y, width, height });
      } else if (kind === 'dialog') {
        showDialogMock.mockResolvedValue(toResult(value));
        await action.execute(drawingContext);
      } else {
        // A secondary color or an option is chosen: the canvas shows the
        // floating area anew with every such change.
        if (kind === 'secondary') {
          chooseSecondaryColor(drawingContext, palette[value]);
        } else {
          chooseDrawOpaque(drawingContext, value === 'opaque');
        }
        showSelection(drawingContext);
      }
    }

    // Measured in Windows 95 Paint: stretched horizontally by 150 % or
    // skewed horizontally by 20 degrees with the Shift before set, the area
    // is lifted, with the secondary color where it was, and that is one
    // step, recorded when the area is let go of; stretched or skewed
    // vertically with the Shift before clear, it is two steps. Not
    // measured: the other combinations, which the Shift before decides
    // here as for a box.
    test.each<[string, Partial<StretchSkewResult>, boolean]>([
      ['stretched horizontally', { percent: 150 }, true],
      ['skewed horizontally', { degrees: 20 }, true],
      [
        'stretched vertically',
        { stretchHorizontal: false, percent: 150 },
        false,
      ],
      ['skewed vertically', { skewHorizontal: false, degrees: 20 }, false],
    ])(
      'records the steps of an area %s, Shift before: %s',
      async (_name, values, shiftBefore) => {
        const { drawingContext, picture, commit } = createArea();
        drawingContext.boxPress.shift = shiftBefore;
        showDialogMock.mockResolvedValue({ ...RESULT, ...values });

        await action.execute(drawingContext);

        expect(commit).toHaveBeenCalledTimes(shiftBefore ? 0 : 1);
        expect(!!drawingContext.selection?.liftedWithoutStep).toBe(shiftBefore);
        // The diagonal has gone from the place of the area.
        expect(picture.rows[101][101]).not.toBe('#');
      },
    );

    test.each(readFixture('win95-stretch-skew-free-form.txt'))(
      'changes it like Windows 95: %s',
      async (_name, steps, rows) => {
        const { drawingContext, picture } = createArea();

        await steps
          .split('|')
          .reduce(
            (done, step) => done.then(() => runStep(drawingContext, step)),
            Promise.resolve(),
          );
        letGoOfSelection(drawingContext);

        expect(
          picture.rows.slice(80, 190).map((row) => row.slice(80, 240)),
        ).toEqual(parseRows(rows));
      },
    );
  });
});
