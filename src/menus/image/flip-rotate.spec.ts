import type { FlipRotateResult } from '../../elements/dialogs/flip-and-rotate';
import { showDialog } from '../../helpers/dialog';
import { finishDrawing } from '../../helpers/finish-drawing';
import { getFreeFormSelection, getPathMask } from '../../helpers/free-form';
import { History } from '../../helpers/history';
import {
  discardSelection,
  chooseDrawOpaque,
  getCopiedSelection,
  getSelectionPixels,
  letGoOfSelection,
  liftSelection,
} from '../../helpers/selection';
import type { DrawingContext } from '../../models/drawing-context';
import type { Point } from '../../models/point';
import type { Selection } from '../../models/selection';
import { parseRows, readFixture } from '../../testing/fixtures';
import { palette, Picture } from '../../testing/picture';
import { FreeFormSelectTool } from '../../tools/free-form-select';
import { UndoAction } from '../edit/undo';
import { FlipRotateAction, getStalePixels } from './flip-rotate';

jest.mock('../../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../../helpers/finish-drawing', () => ({ finishDrawing: jest.fn() }));

const showDialogMock = jest.mocked(showDialog);
const finishDrawingMock = jest.mocked(finishDrawing);

const FLIP_HORIZONTAL: FlipRotateResult = {
  action: 'flip',
  param: 'horizontal',
};
const FLIP_VERTICAL: FlipRotateResult = { action: 'flip', param: 'vertical' };

function rotate(param: 90 | 180 | 270): FlipRotateResult {
  return { action: 'rotate', param };
}

/**
 * A picture of 300 by 200 pixels as in the readings: a box of 60 by 20 at
 * (100, 100) holds a red row (y 101), a blue last column (x 159) and a
 * black diagonal from its corner. The secondary color is grey ("s").
 */
function createContext(draw = drawBox) {
  return createContextFor(
    new Picture(
      Array.from({ length: 200 }, (_row, y) =>
        Array.from({ length: 300 }, (_column, x) => draw(x, y)).join(''),
      ),
    ),
  );
}

function createContextFor(picture: Picture) {
  const commit = jest.fn();
  const revert = jest.fn();
  const drawingContext = {
    canvas: picture,
    context: picture,
    previewContext: new Picture([' ']),
    colors: { primary: '#000000', secondary: palette.s },
    drawOpaque: true,
    history: { commit, revert, leaveOutPixels: jest.fn() },
    selection: { x: 100, y: 100, width: 60, height: 20 } as Selection,
    lastLift: {},
  } as unknown as DrawingContext;
  return { drawingContext, picture, commit, revert };
}

function drawBox(x: number, y: number): string {
  if (x === 159 && y >= 100 && y < 120) {
    return 'b';
  }
  if (y === 101 && x >= 100 && x < 160) {
    return 'r';
  }
  return x === y && x >= 100 && x < 120 ? '#' : '.';
}

/**
 * Returns how many pixels of the picture have the color of the symbol.
 */
function count(picture: Picture, symbol: string): number {
  return picture.rows.join('').split(symbol).length - 1;
}

async function run(
  drawingContext: DrawingContext,
  result: FlipRotateResult,
): Promise<void> {
  // The mock is typed for the last dialog that showDialog() knows.
  showDialogMock.mockResolvedValue(result as never);
  await new FlipRotateAction().execute(drawingContext);
}

describe('FlipRotateAction', () => {
  beforeEach(() => {
    showDialogMock.mockReset();
    finishDrawingMock.mockReset();
  });

  // Measured in Windows 95 Paint: a text is ended, an open polygon becomes
  // part of the picture and a curve is dropped, also if the dialog is
  // cancelled. A selected box stays selected.
  test.each([
    ['without', null, 1],
    ['with', { x: 0, y: 0, width: 1, height: 1 }, 0],
  ])(
    'lets the tool finish its shape %s a selection',
    async (_name, selection, calls) => {
      const { drawingContext } = createContext();
      drawingContext.selection = selection;
      showDialogMock.mockResolvedValue(undefined);

      await new FlipRotateAction().execute(drawingContext);

      expect(finishDrawingMock).toHaveBeenCalledTimes(calls);
      expect(drawingContext.selection).toBe(selection);
    },
  );

  describe('without a selection', () => {
    /**
     * A picture that can get another size: setting the size of its canvas
     * replaces it by one without paint, as a canvas does.
     */
    function createPicture(rows: string[]) {
      let picture = new Picture(rows);
      const size = { width: picture.width, height: picture.height };
      const canvas = {
        get width() {
          return size.width;
        },
        set width(value: number) {
          size.width = value;
          picture = new Picture(blankRows(size));
        },
        get height() {
          return size.height;
        },
        set height(value: number) {
          size.height = value;
          picture = new Picture(blankRows(size));
        },
      };
      const context = {
        canvas,
        getImageData: (...box: [number, number, number, number]) =>
          picture.getImageData(...box),
        createImageData: (width: number, height: number) =>
          picture.createImageData(width, height),
        putImageData: (...args: Parameters<Picture['putImageData']>) =>
          picture.putImageData(...args),
      };
      return { canvas, context, rows: () => picture.rows };
    }

    function blankRows({ width, height }: { width: number; height: number }) {
      return Array.from({ length: height }, () => ' '.repeat(width));
    }

    // Measured in Windows 95 Paint, also at odd sizes: 90 degrees turn the
    // picture clockwise and make it h by w, and each command is a step.
    test.each<[string, FlipRotateResult, string[]]>([
      ['Flip horizontal', FLIP_HORIZONTAL, ['gr#', 'sb.']],
      ['Flip vertical', FLIP_VERTICAL, ['.bs', '#rg']],
      ['90 degrees', rotate(90), ['.#', 'br', 'sg']],
      ['180 degrees', rotate(180), ['sb.', 'gr#']],
      ['270 degrees', rotate(270), ['gs', 'rb', '#.']],
    ])('changes the whole picture by %s', async (_name, result, expected) => {
      const { canvas, context, rows } = createPicture(['#rg', '.bs']);
      const previewCanvas = { width: 3, height: 2 };
      const commit = jest.fn();
      const drawingContext = {
        canvas,
        context,
        previewCanvas,
        history: { commit, leaveOutPixels: jest.fn() },
        selection: null,
        lastLift: {},
      } as unknown as DrawingContext;

      await run(drawingContext, result);

      expect(rows()).toEqual(expected);
      expect(previewCanvas).toEqual({
        width: expected[0].length,
        height: expected.length,
      });
      expect(commit).toHaveBeenCalledTimes(1);
    });
  });

  describe('with a selected box', () => {
    // Measured in Windows 95 Paint (2 of 2).
    test('takes the sides of a polygon left by Undo in the box and one more column and row off the screen first, and records a step of the box', async () => {
      const { drawingContext, commit } = createContext();
      const leaveOutPixels = jest.fn(() =>
        expect(commit).not.toHaveBeenCalled(),
      );
      Object.assign(drawingContext.history ?? {}, { leaveOutPixels });

      await run(drawingContext, FLIP_HORIZONTAL);

      expect(leaveOutPixels).toHaveBeenCalledWith({
        x: 100,
        y: 100,
        width: 61,
        height: 21,
      });
      expect(commit).toHaveBeenCalledWith({
        x: 100,
        y: 100,
        width: 60,
        height: 20,
      });
    });

    // Measured in Windows 95 Paint: the box keeps the pixels it held when it
    // was selected, which the commands do not change; the transparent
    // option, with a secondary color that the box does not hold, shows them
    // over the changed picture, and Copy takes them (each read once, Flip
    // horizontal three times). The option is no step.
    test.each<[string, FlipRotateResult[]]>([
      ['Flip horizontal', [FLIP_HORIZONTAL]],
      ['Flip horizontal twice', [FLIP_HORIZONTAL, FLIP_HORIZONTAL]],
      ['Flip horizontal and Flip vertical', [FLIP_HORIZONTAL, FLIP_VERTICAL]],
      ['Flip vertical', [FLIP_VERTICAL]],
      ['a rotation by 180 degrees', [rotate(180)]],
    ])(
      'shows the pixels from the selection after %s with the transparent option',
      async (_name, results) => {
        const { drawingContext, picture, commit } = createContext();
        const selected = [...picture.getImageData(100, 100, 60, 20).data];

        for (const result of results) {
          await run(drawingContext, result);
        }
        const changed = picture.rows;
        chooseDrawOpaque(drawingContext, false);

        const shown = getCopiedSelection(drawingContext)?.pixels;
        expect([...(shown?.data ?? [])]).toEqual(selected);
        expect(picture.rows).toEqual(changed);
        expect(commit).toHaveBeenCalledTimes(results.length);
      },
    );

    // Measured in Windows 95 Paint: a flip while the copy shows changes the
    // picture as a step of its own, not the copy, and the changed picture
    // shows (twice for Flip vertical, once for Flip horizontal).
    test('flips the picture while the copy shows', async () => {
      const { drawingContext, picture, commit } = createContext();
      await run(drawingContext, FLIP_HORIZONTAL);
      chooseDrawOpaque(drawingContext, false);
      const { copy } = drawingContext.selection as Selection;
      const before = picture.rows;

      await run(drawingContext, FLIP_VERTICAL);

      const selection = drawingContext.selection as Selection;
      expect(selection.showsCopy).toBeUndefined();
      expect(selection.copy).toBe(copy);
      expect(picture.rows).not.toEqual(before);
      expect(commit).toHaveBeenCalledTimes(2);
    });

    // A box that reaches beyond the picture's edge is flipped where it is
    // cut, see changeAreaPicture(), and keeps the pixels of that part.
    test('keeps the pixels of a box cut at the edge where they lie', async () => {
      const { drawingContext, picture } = createContext();
      Object.assign(drawingContext.selection ?? {}, { x: -10, width: 200 });
      const selected = [...picture.getImageData(0, 100, 190, 20).data];

      await run(drawingContext, FLIP_HORIZONTAL);

      const { copy } = drawingContext.selection as Selection;
      expect(copy).toMatchObject({ x: 0, y: 100 });
      expect(copy?.pixels).toMatchObject({ width: 190, height: 20 });
      expect([...(copy?.pixels.data ?? [])]).toEqual(selected);
      chooseDrawOpaque(drawingContext, false);
      expect(drawingContext.selection?.showsCopy).toBe(true);
    });

    // Measured in Windows 95 Paint: only the box changes, and it stays
    // selected where it was. The flip changes the picture as a step.
    test('flips the box where it lies', async () => {
      const { drawingContext, picture, commit } = createContext();

      await run(drawingContext, FLIP_HORIZONTAL);

      expect(drawingContext.selection).toMatchObject({
        x: 100,
        y: 100,
        width: 60,
        height: 20,
      });
      expect(drawingContext.selection?.pixels).toBeUndefined();
      expect(commit).toHaveBeenCalledTimes(1);
      letGoOfSelection(drawingContext);
      expect(picture.rows[100].slice(98, 162)).toBe(`..b${'.'.repeat(58)}#..`);
      expect(picture.rows[101].slice(100, 160)).toBe(`b${'r'.repeat(59)}`);
      // Nothing outside of the box has changed.
      expect(count(picture, 's')).toBe(0);
      expect(count(picture, '#')).toBe(19);
    });

    // Measured in Windows 95 Paint at True Color: a stretched box turned by
    // 90 or 270 degrees draws its light pixels; a flip and a turn by 180
    // degrees keep them hidden.
    test.each<[string, FlipRotateResult, boolean]>([
      ['90 degrees', rotate(90), false],
      ['270 degrees', rotate(270), false],
      ['180 degrees', rotate(180), true],
      ['Flip horizontal', FLIP_HORIZONTAL, true],
    ])(
      'hides the light pixels of a stretched box after %s: %p',
      async (_name, result, hidden) => {
        const { drawingContext } = createContext();
        liftSelection(drawingContext, false);
        const leftOutLight = {
          secondary: '#ffffff',
          light: true,
        };
        Object.assign(drawingContext.selection ?? {}, { leftOutLight });

        await run(drawingContext, result);

        expect(drawingContext.selection?.leftOutLight).toEqual(
          hidden ? leftOutLight : undefined,
        );
      },
    );

    // Measured in Windows 95 Paint: 60 by 20 pixels at (100, 100) become 20
    // by 60 at (120, 80), and 800 pixels of the old place get the secondary
    // color, the 1200 of the box but the 400 that the new box covers.
    test.each<[number, 90 | 270, number, number]>([
      [60, 90, 120, 80],
      [60, 270, 120, 80],
      [61, 90, 120, 80],
    ])(
      'rotates a box of %p by 20 pixels by %p degrees around its middle',
      async (width, degrees, x, y) => {
        const { drawingContext, picture } = createContext();
        Object.assign(drawingContext.selection ?? {}, { width });

        await run(drawingContext, rotate(degrees));

        expect(drawingContext.selection).toMatchObject({
          x,
          y,
          width: 20,
          height: width,
        });
        letGoOfSelection(drawingContext);
        expect(count(picture, 's')).toBe(20 * width - 400);
      },
    );

    test('turns the pixels of the box clockwise by 90 degrees', async () => {
      const { drawingContext, picture } = createContext();

      await run(drawingContext, rotate(90));
      letGoOfSelection(drawingContext);

      // The red row became the column x 138, the blue column the row y 139,
      // and the diagonal runs from the box's upper right corner.
      expect(picture.rows.slice(80, 140).map((row) => row[138])).toEqual([
        ...'r'.repeat(59),
        'b',
      ]);
      expect(picture.rows[139].slice(120, 140)).toBe('b'.repeat(20));
      expect(picture.rows[80][139]).toBe('#');
      expect(picture.rows[99][120]).toBe('#');
    });

    // Measured in Windows 95 Paint: a box moved down by 40 and rotated
    // leaves only the hole of the move, 1200 pixels, and lies at (120, 120).
    test('leaves nothing more where a moved box floated', async () => {
      const { drawingContext, picture, commit } = createContext();
      liftSelection(drawingContext, false);
      (drawingContext.selection as Selection).y += 40;

      await run(drawingContext, rotate(90));

      expect(commit).not.toHaveBeenCalled();
      expect(drawingContext.selection).toMatchObject({ x: 120, y: 120 });
      letGoOfSelection(drawingContext);
      expect(count(picture, 's')).toBe(1200);
    });

    // Measured in Windows 95 Paint: several commands on the same box add
    // up, each from the box as it was: Flip vertical, 180 and 270 degrees.
    test('changes the box as it is', async () => {
      const { drawingContext, picture } = createContext();

      await run(drawingContext, FLIP_VERTICAL);
      await run(drawingContext, rotate(180));
      await run(drawingContext, rotate(270));

      expect(drawingContext.selection).toMatchObject({
        x: 120,
        y: 80,
        width: 20,
        height: 60,
      });
      letGoOfSelection(drawingContext);
      // Flip vertical and 180 degrees make Flip horizontal: the blue column
      // went to x 100 and becomes the last row, the red row the column
      // x 121.
      expect(picture.rows[139].slice(120, 140)).toBe('b'.repeat(20));
      expect(picture.rows.slice(80, 139).map((row) => row[121])).toEqual([
        ...'r'.repeat(59),
      ]);
      expect(count(picture, 's')).toBe(800);
    });

    // The drawing context that the command was given is a copy from
    // before the dialog; the canvas holds the one of now.
    test('changes the box of the drawing context of now', async () => {
      const { drawingContext } = createContext();
      const before = { ...drawingContext, selection: null };
      before.element = {
        dispatchEvent: jest.fn(),
        drawingContext,
      } as unknown as DrawingContext['element'];

      await run(before, rotate(90));

      expect(drawingContext.selection).toMatchObject({ x: 120, y: 80 });
    });

    test('tells the canvas about the changed box', async () => {
      const { drawingContext } = createContext();
      const dispatchEvent = jest.fn();
      drawingContext.element = {
        dispatchEvent,
        drawingContext,
      } as unknown as DrawingContext['element'];

      await run(drawingContext, rotate(90));

      expect(dispatchEvent).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'drawing-context-changed' }),
      );
    });

    // Measured in Windows 95 Paint: Undo takes back everything that was
    // done with the box. A rotated box uses two steps for it, the second of
    // which changes nothing to be seen.
    test('records a step that changes nothing for a box rotated in the picture', async () => {
      const { drawingContext, picture, commit, revert } = createContext();
      const before = picture.rows;
      commit.mockImplementation(() => expect(picture.rows).toEqual(before));

      await run(drawingContext, rotate(90));

      expect(commit).toHaveBeenCalledTimes(1);
      // A step of the box, see History.commit().
      expect(commit).toHaveBeenCalledWith({
        x: 100,
        y: 100,
        width: 60,
        height: 20,
      });
      expect(discardSelection(drawingContext)).toBe(true);
      expect(revert).toHaveBeenCalled();
    });

    // Measured in Windows 95 Paint: a flipped box uses one step, which holds
    // the flipped picture. Not measured: 180 degrees, which does the same
    // here.
    test.each<[string, FlipRotateResult]>([
      ['flipped', FLIP_HORIZONTAL],
      ['turned by 180 degrees', rotate(180)],
    ])(
      'records the changed picture as the step of a box %s in the picture',
      async (_name, result) => {
        const { drawingContext, picture, commit, revert } = createContext();
        const before = picture.rows;
        commit.mockImplementation(() =>
          expect(picture.rows).not.toEqual(before),
        );

        await run(drawingContext, result);

        expect(commit).toHaveBeenCalledTimes(1);
        expect(discardSelection(drawingContext)).toBe(false);
        expect(revert).not.toHaveBeenCalled();
      },
    );

    // Measured in Windows 95 Paint: with the transparent option, the box
    // moved over a green bar and flipped leaves out its pixels of the
    // secondary color, while it floats and when it is let go.
    test('leaves out the secondary color with the transparent option', async () => {
      const { drawingContext, picture } = createContext((x, y) => {
        if (y >= 150 && y < 170) {
          return 'g';
        }
        return x === 100 && y === 100 ? '#' : '.';
      });
      Object.assign(drawingContext, {
        colors: { primary: '#000000', secondary: palette['.'] },
        drawOpaque: false,
      });
      liftSelection(drawingContext, false);
      (drawingContext.selection as Selection).y += 50;

      await run(drawingContext, FLIP_HORIZONTAL);
      letGoOfSelection(drawingContext);

      expect(picture.rows[150].slice(100, 160)).toBe(`${'g'.repeat(59)}#`);
      expect(count(picture, 'g')).toBe(300 * 20 - 1);
    });
  });

  describe('with an area of the Free-Form Select tool', () => {
    const TRIANGLE: Point[] = [
      { x: 100, y: 100 },
      { x: 140, y: 100 },
      { x: 140, y: 140 },
    ];
    const RESULTS: Record<string, FlipRotateResult> = {
      fh: FLIP_HORIZONTAL,
      fv: FLIP_VERTICAL,
      r90: rotate(90),
      r180: rotate(180),
      r270: rotate(270),
    };

    /**
     * Returns the area that the fixture names, see its header.
     */
    function toArea(area: string): Selection {
      if (area === 'triangle') {
        return getFreeFormSelection(TRIANGLE);
      }
      const [kind, value, rows] = area.split(':');
      if (kind === 'path') {
        return getFreeFormSelection(
          value.split(';').map((corner) => {
            const [x, y] = corner.split(',').map(Number);
            return { x, y };
          }),
        );
      }
      const [x, y, width, height] = value.split(',').map(Number);
      const mask = Uint8Array.from(
        parseRows(rows).flatMap((row) => [...row].map((c) => +(c === '#'))),
      );
      return { x, y, width, height, mask };
    }

    /**
     * The rows of a picture of the fixture, with the secondary color, yellow
     * there, as the grey of the palette.
     */
    function toRows(rows: string): string[] {
      return parseRows(rows).map((row) => row.replace(/y/g, 's'));
    }

    async function runStep(
      drawingContext: DrawingContext,
      step: string,
    ): Promise<void> {
      const [kind, value] = step.split(':');
      if (kind === 'move') {
        const [dx, dy] = value.split(',').map(Number);
        liftSelection(drawingContext, false);
        const selection = drawingContext.selection as Selection;
        selection.x += dx;
        selection.y += dy;
      } else {
        await run(drawingContext, RESULTS[kind]);
      }
    }

    test.each(readFixture('win95-flip-rotate-free-form.txt'))(
      'changes it like Windows 95: %s',
      async (_name, steps, area, before, after) => {
        const picture = new Picture(toRows(before));
        const { drawingContext } = createContextFor(picture);
        drawingContext.selection = toArea(area);

        await steps
          .split('|')
          .reduce(
            (done, step) => done.then(() => runStep(drawingContext, step)),
            Promise.resolve(),
          );
        letGoOfSelection(drawingContext);

        // A pixel without paint would show as a blank.
        expect(picture.rows).toEqual(toRows(after));
      },
    );

    function createArea() {
      const context = createContext();
      context.drawingContext.selection = getFreeFormSelection(TRIANGLE);
      return context;
    }

    // Measured in Windows 95 Paint: the command changes the picture, which
    // is a step, and the area stays as it was, with its path's area neither
    // mirrored nor turned, and is not lifted.
    test.each([
      ['Flip horizontal', FLIP_HORIZONTAL],
      ['Flip vertical', FLIP_VERTICAL],
      ['180 degrees', rotate(180)],
    ])('keeps the area as it was at %s', async (_name, result) => {
      const { drawingContext, picture, commit } = createArea();
      const area = { ...(drawingContext.selection as Selection) };
      const before = picture.rows;
      commit.mockImplementation(() => expect(picture.rows).not.toEqual(before));

      await run(drawingContext, result);

      // The pixels before are kept, see Selection.before and
      // Selection.copy.
      const {
        before: kept,
        copy,
        ...rest
      } = drawingContext.selection as Selection;
      expect(rest).toEqual(area);
      expect(kept).toMatchObject({ x: area.x, y: area.y });
      expect(copy).toMatchObject({ x: area.x, y: area.y });
      expect(commit).toHaveBeenCalledTimes(1);
    });

    // Measured in Windows 95 Paint: Copy after the flip gives the whole box
    // with the changed pixels within the path's area, 820 pixels, and the
    // secondary color in the other 1029.
    test('copies the changed pixels within the area after a flip', async () => {
      const { drawingContext } = createArea();

      await run(drawingContext, FLIP_HORIZONTAL);

      const pixels = getSelectionPixels(drawingContext) as ImageData;
      const copy = new Picture(
        Array.from({ length: 43 }, () => ' '.repeat(43)),
      );
      copy.putImageData(pixels, 0, 0);
      expect(count(copy, 's')).toBe(1029);
      // The red row's pixel at x 139 came from x 101.
      expect(copy.rows[2][40]).toBe('r');
    });

    // Measured in Windows 95 Paint: at 90 degrees the selected pixels are
    // not turned, and at 270 degrees they are turned by 180 degrees within
    // the new box. The path is not turned at all: a stretch afterwards
    // selects the pixels of the new box with the path as it was.
    test.each([90, 270] as const)(
      'keeps the path of an area at %p degrees',
      async (degrees) => {
        const { drawingContext } = createArea();

        await run(drawingContext, rotate(degrees));

        const selection = drawingContext.selection as Selection;
        expect(selection.path).toEqual(TRIANGLE);
        if (degrees === 90) {
          expect(selection.mask).toEqual(getPathMask(TRIANGLE, 43, 43));
        }
      },
    );

    // Measured in Windows 95 Paint: Flip horizontal after a move mirrors the
    // selected pixels, but not the path that a stretch afterwards follows.
    test('mirrors the mask of a moved area but not its path', async () => {
      const { drawingContext } = createArea();
      liftSelection(drawingContext, false);
      const mask = drawingContext.selection?.mask;

      await run(drawingContext, FLIP_HORIZONTAL);

      const selection = drawingContext.selection as Selection;
      expect(selection.path).toEqual(TRIANGLE);
      expect(selection.mask).not.toEqual(mask);
    });

    /**
     * The picture of the readings with the history of the canvas: the
     * white picture is a step, and so is the diagonal drawn afterwards.
     */
    function createUndoStage() {
      const picture = new Picture(
        Array.from({ length: 200 }, (_row, y) =>
          Array.from({ length: 300 }, (_column, x) =>
            drawBox(x, y) === '#' ? '.' : drawBox(x, y),
          ).join(''),
        ),
      );
      const drawingContext = {
        canvas: picture,
        context: picture,
        previewCanvas: new Picture([' ']),
        previewContext: new Picture([' ']),
        colors: { primary: '#000000', secondary: palette.s },
        drawOpaque: true,
        document: { dirty: false },
        tool: { instance: new FreeFormSelectTool() },
        selection: null,
        lastLift: {},
      } as unknown as DrawingContext;
      const history = new History(drawingContext);
      drawingContext.history = history;
      history.commit();
      picture.fillStyle = palette['#'];
      for (let t = 100; t < 120; t++) {
        picture.fillRect(t, t, 1, 1);
      }
      history.commit();
      const withDiagonal = picture.rows;
      drawingContext.selection = getFreeFormSelection(TRIANGLE);
      const undo = () => new UndoAction().execute(drawingContext);
      return { drawingContext, picture, withDiagonal, undo };
    }

    // Measured in Windows 95 Paint: after 90 degrees the 1st Undo gives the
    // picture before the selection, without the area, the 2nd changes
    // nothing, and the 3rd takes back the diagonal drawn before: two steps,
    // as for a rectangular box.
    test('takes back a rotated area in two steps', async () => {
      const { drawingContext, picture, withDiagonal, undo } = createUndoStage();

      await run(drawingContext, rotate(90));
      expect(picture.rows).not.toEqual(withDiagonal);
      undo();

      expect(drawingContext.selection).toBeNull();
      expect(picture.rows).toEqual(withDiagonal);
      undo();
      expect(picture.rows).toEqual(withDiagonal);
      undo();
      expect(count(picture, '#')).toBe(0);
    });

    // Measured in Windows 95 Paint: after Flip horizontal the 1st Undo gives
    // the picture before and the area is no longer selected; the 2nd takes
    // back the diagonal drawn before: one step.
    test('takes back a flipped area in one step', async () => {
      const { drawingContext, picture, withDiagonal, undo } = createUndoStage();

      await run(drawingContext, FLIP_HORIZONTAL);
      expect(picture.rows).not.toEqual(withDiagonal);
      undo();

      expect(drawingContext.selection).toBeNull();
      expect(picture.rows).toEqual(withDiagonal);
      undo();
      expect(count(picture, '#')).toBe(0);
    });
  });
});

describe('getStalePixels()', () => {
  // Measured in Windows 95 Paint, see restoreStaleBox(): the picture that a
  // box only selected keeps from before the command is that before a flip,
  // and the box flipped horizontally before a turn by 180 degrees.
  test.each<[string, FlipRotateResult, string[]]>([
    ['Flip horizontal', FLIP_HORIZONTAL, ['#..', 'r..']],
    ['Flip vertical', FLIP_VERTICAL, ['#..', 'r..']],
    ['Rotate 180 degrees', rotate(180), ['..#', '..r']],
  ])('keeps the pixels for %s', (_name, result, rows) => {
    const picture = new Picture(['#..', 'r..']);
    const pixels = picture.getImageData(0, 0, 3, 2) as unknown as ImageData;
    const kept = getStalePixels(
      picture as unknown as CanvasRenderingContext2D,
      pixels,
      result,
    );

    const shown = new Picture(['   ', '   ']);
    shown.putImageData(kept, 0, 0);
    expect(shown.rows).toEqual(rows);
  });
});
