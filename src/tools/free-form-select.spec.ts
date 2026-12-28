import { cancelDrag } from '../helpers/cancel-drag';
import { History } from '../helpers/history';
import { scaleSelection } from '../helpers/scale-selection';
import {
  chooseDrawOpaque,
  clearSelection,
  stampSelection,
} from '../helpers/selection';
import { POINTERS } from '../helpers/pointers';
import { getSelectionFrame } from '../helpers/selection-frame';
import { ClearSelectionAction } from '../menus/edit/clear-selection';
import { UndoAction } from '../menus/edit/undo';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { DragCancelCause, ToolColor } from '../models/tool';
import { parseRows, readFixture } from '../testing/fixtures';
import { palette, Picture } from '../testing/picture';
import { rightButtonColor } from '../testing/win95-shapes';
import { FREE_FORM_SELECT } from './all';
import { FreeFormSelectTool } from './free-form-select';

/**
 * A Free-Form Select tool on a picture whose pixels can be read, the preview
 * above the picture, and the details of the latest events the tool has sent
 * to the canvas, by their type. The history records the picture as the
 * canvas does.
 */
interface Stage {
  tool: FreeFormSelectTool;
  picture: Picture;
  preview: Picture;
  events: Record<string, unknown>;
  drawingContext: DrawingContext;
}

function createStage(rows: string[], secondary = palette['.']): Stage {
  const picture = new Picture(rows);
  const preview = new Picture(rows.map((row) => ' '.repeat(row.length)));
  const tool = new FreeFormSelectTool();
  const events: Record<string, unknown> = {};
  const drawingContext = {
    canvas: picture,
    context: picture,
    previewCanvas: preview,
    previewContext: preview,
    colors: { primary: palette['#'], secondary },
    drawOpaque: true,
    magnifierSize: 1,
    selection: null,
    ctrlKey: false,
    shiftKey: false,
    boxPress: { shift: false },
    lastLift: {},
    document: { dirty: false },
    tool: { instance: tool },
    element: {
      dispatchEvent: ({ type, detail }: CustomEvent) => {
        events[type] = detail;
        return true;
      },
    },
  } as unknown as DrawingContext;
  drawingContext.history = new History(drawingContext);
  drawingContext.history.commit();
  return { tool, picture, preview, events, drawingContext };
}

/**
 * Returns a white picture of the given size.
 */
function createWhiteRows(width: number, height: number): string[] {
  return new Array<string>(height).fill('.'.repeat(width));
}

/**
 * Presses the button at the first position and moves the pointer to the
 * others one by one. With the secondary color, the right button is used.
 */
function pressAndMove(
  { tool, drawingContext }: Stage,
  [first, ...others]: Point[],
  color?: ToolColor,
): void {
  tool.onPointerDown(first.x, first.y, drawingContext, color);
  others.forEach(({ x, y }) => tool.onPointerMove(x, y, drawingContext, color));
}

/**
 * Releases the button and records a step as the canvas does.
 */
function release({ tool, drawingContext }: Stage, { x, y }: Point): void {
  const hasChanged = tool.onPointerUp(x, y, drawingContext);
  if (hasChanged) {
    drawingContext.history?.commit();
  } else if (hasChanged !== false) {
    drawingContext.history?.commitIfChanged();
  }
}

/**
 * Presses the button at the first position, moves the pointer to the others
 * and releases the button at the last one.
 */
function dragAlong(stage: Stage, positions: Point[]): void {
  pressAndMove(stage, positions);
  release(stage, positions[positions.length - 1]);
}

/**
 * Cancels a drag with the other button or Esc as the canvas does.
 */
function cancel(
  { tool, drawingContext }: Stage,
  cause: DragCancelCause = 'escape',
): void {
  cancelDrag(tool, drawingContext, cause);
}

/**
 * Lets go of the selected area as the canvas does when another tool is
 * chosen.
 */
function finish({ tool, drawingContext }: Stage): void {
  if (tool.onFinish(drawingContext)) {
    drawingContext.history?.commit();
  }
}

/**
 * Esc without a button held, as the canvas handles it.
 */
function pressEsc(stage: Stage): void {
  if (stage.drawingContext.selection) {
    finish(stage);
  } else {
    stage.tool.onCancel(stage.drawingContext);
  }
}

function toPoints(text: string, dx = 0, dy = 0): Point[] {
  return text.split(';').map((pair) => {
    const [x, y] = pair.split(',').map(Number);
    return { x: x + dx, y: y + dy };
  });
}

/**
 * Returns the rows of a white picture of the given size with the given
 * symbol where the given rows, placed at the given pixel, have a "#".
 */
function placeRows(
  rows: string[],
  { x, y }: Point,
  width: number,
  height: number,
  symbol: string,
): string[] {
  return createWhiteRows(width, height).map((row, index) => {
    if (index < y || index >= y + rows.length) {
      return row;
    }
    const placed = rows[index - y];
    return [...row]
      .map((pixel, column) => (placed[column - x] === '#' ? symbol : pixel))
      .join('');
  });
}

/**
 * Returns the given rows with "?" wherever the expected rows have it.
 */
function hide(rows: string[], expected: string[]): string[] {
  return rows.map((row, y) =>
    [...row].map((pixel, x) => (expected[y][x] === '?' ? '?' : pixel)).join(''),
  );
}

/**
 * Returns the first and the last column and row of the frame of the
 * selected area with its handles.
 */
function getFrameBounds({ selection }: DrawingContext): number[] {
  if (!selection) {
    return [];
  }
  const { left, top, right, bottom } = getSelectionFrame(selection, 1);
  return [left - 1, top - 1, right + 1, bottom + 1];
}

/**
 * Returns the place and the rows of an area of a fixture ("<x>,<y>:<rows>").
 */
function parseArea(area: string): { at: Point; rows: string[] } {
  if (area === '-') {
    return { at: { x: 0, y: 0 }, rows: [] };
  }
  const [place, rows] = area.split(':');
  const [x, y] = place.split(',').map(Number);
  return { at: { x, y }, rows: parseRows(rows) };
}

/**
 * An area measured in Windows 95 Paint: the corners of its path relative to
 * the first one, the pixels that Del filled and the bounds of the frame.
 */
type Win95Area = [corners: string, area: string, frame: string];

describe('FreeFormSelectTool', () => {
  test('is the first tool of the tool box, with the pointer of the Select tool', () => {
    expect(FREE_FORM_SELECT.instance).toBeInstanceOf(FreeFormSelectTool);
    expect(FREE_FORM_SELECT.cursor).toBe(POINTERS.cross);
  });

  test.each(readFixture('win95-free-form-areas.txt') as Win95Area[])(
    'selects the pixels and puts the frame around them like Windows 95: %s',
    (cornersText, areaText, frameText) => {
      const corners = toPoints(cornersText);
      const xs = corners.map(({ x }) => x);
      const ys = corners.map(({ y }) => y);
      // Two pixels around the corners keep them from the edge.
      const dx = 2 - Math.min(...xs);
      const dy = 2 - Math.min(...ys);
      const width = Math.max(...xs) + dx + 3;
      const height = Math.max(...ys) + dy + 3;
      const stage = createStage(createWhiteRows(width, height), palette.r);

      dragAlong(stage, toPoints(cornersText, dx, dy));

      if (frameText !== '-') {
        const [left, top, right, bottom] = frameText.split(',').map(Number);
        expect(getFrameBounds(stage.drawingContext)).toEqual([
          left + dx,
          top + dy,
          right + dx,
          bottom + dy,
        ]);
      }
      clearSelection(stage.drawingContext);
      const { at, rows } = parseArea(areaText);
      expect(stage.picture.rows).toEqual(
        placeRows(rows, { x: at.x + dx, y: at.y + dy }, width, height, 'r'),
      );
    },
  );

  // A picture of 300 by 200 pixels, as measured.
  test.each(readFixture('win95-free-form-edge.txt') as Win95Area[])(
    'moves a corner beyond the edge of the picture onto that edge like Windows 95: %s',
    (cornersText, areaText, frameText) => {
      const stage = createStage(createWhiteRows(300, 200), palette.r);

      dragAlong(stage, toPoints(cornersText));

      if (frameText === '-') {
        expect(stage.drawingContext.selection).toBeNull();
        return;
      }
      // The frame is cut off three pixels outside of the picture.
      const [left, top, right, bottom] = getFrameBounds(stage.drawingContext);
      const shown = [
        Math.max(left, -3),
        Math.max(top, -3),
        Math.min(right, 302),
        Math.min(bottom, 202),
      ];
      expect([
        shown[0],
        shown[1],
        shown[2] - shown[0] + 1,
        shown[3] - shown[1] + 1,
      ]).toEqual(frameText.split(',').map(Number));
      clearSelection(stage.drawingContext);
      const { at, rows } = parseArea(areaText);
      expect(stage.picture.rows).toEqual(placeRows(rows, at, 300, 200, 'r'));
    },
  );
});

describe('FreeFormSelectTool while a path is dragged', () => {
  const lines = readFixture('win95-free-form-line.txt');

  test.each(
    lines
      .filter(([kind]) => kind === 'line')
      .map(([, corners, line]) => [corners, line]),
  )(
    'draws the line that follows the pointer like Windows 95: %s',
    (cornersText, lineText) => {
      const { at, rows } = parseArea(lineText);
      // The rows reach a pixel beyond the line on every side.
      const dx = 1 - at.x;
      const dy = 1 - at.y;
      const width = rows[0].length + 2;
      const height = rows.length + 2;
      const stage = createStage(createWhiteRows(width, height));

      pressAndMove(stage, toPoints(cornersText, dx, dy));

      // The line is black on white, and nothing else is drawn.
      const { data } = stage.preview.getImageData(0, 0, width, height);
      const drawn = createWhiteRows(width, height)
        .slice(1, -1)
        .map((row, y) =>
          [...row.slice(1, -1)]
            .map((_pixel, x) => {
              const index = 4 * ((y + 1) * width + x + 1);
              if (data[index + 3] === 0) {
                return '.';
              }
              const isBlack = [0, 1, 2].every(
                (part) => data[index + part] === 0,
              );
              return isBlack ? '#' : 'x';
            })
            .join(''),
        );
      expect(hide(drawn, rows)).toEqual(rows);
    },
  );

  test.each(
    lines
      .filter(([kind]) => kind === 'color')
      .map(([, under, line]) => [under, line]),
  )(
    'draws the line over the color %s in the color %s like Windows 95',
    (under, line) => {
      const stage = createStage(createWhiteRows(8, 8));
      stage.picture.fillStyle = `#${under}`;
      stage.picture.fillRect(0, 0, 8, 8);

      pressAndMove(stage, [
        { x: 2, y: 2 },
        { x: 6, y: 6 },
      ]);

      const { data } = stage.preview.getImageData(4, 4, 1, 1);
      expect(
        [...data.slice(0, 3)]
          .map((part) => part.toString(16).padStart(2, '0'))
          .join(''),
      ).toBe(line);
    },
  );

  // Measured in Windows 95: the position where the path began and the size
  // of the box from there to the pointer, with both ends and with its sign.
  test.each<[string, Point, { width: number; height: number }]>([
    ['30 pixels below the start', { x: 40, y: 60 }, { width: 1, height: 31 }],
    [
      '10 pixels to the left and 10 below',
      { x: 30, y: 40 },
      { width: -11, height: 11 },
    ],
    // Measured in Windows 95: the size follows the corner on the edge.
    [
      '30 pixels beyond the lower edge',
      { x: 40, y: 110 },
      { width: 1, height: 51 },
    ],
  ])(
    'shows the start and the size of the path in the status bar with the pointer %s',
    (_place, pointer, size) => {
      const stage = createStage(createWhiteRows(80, 80));

      pressAndMove(stage, [{ x: 40, y: 30 }, pointer]);

      expect(stage.events.coordinate).toEqual({ x: 40, y: 30 });
      expect(stage.events.area).toEqual(size);
    },
  );

  test('removes the line and the size in the status bar with the release', () => {
    const stage = createStage(createWhiteRows(20, 20));

    dragAlong(stage, toPoints('5,5;15,5;15,15'));

    expect(stage.preview.rows.join('').trim()).toBe('');
    expect(stage.events.area).toBeFalsy();
  });

  test('closes the path at a release that the pointer has not reported before', () => {
    const stage = createStage(createWhiteRows(20, 20));

    pressAndMove(stage, toPoints('5,5;15,5'));
    release(stage, { x: 15, y: 15 });

    expect(stage.drawingContext.selection).toMatchObject({
      x: 4,
      y: 4,
      width: 13,
      height: 13,
    });
  });

  // Measured in Windows 95: the right button draws a path like the left one.
  test('selects the same area with the right button', () => {
    const stage = createStage(createWhiteRows(20, 20));

    pressAndMove(stage, toPoints('5,5;15,5;15,15'), rightButtonColor);
    release(stage, { x: 15, y: 15 });

    expect(stage.drawingContext.selection).toMatchObject({
      x: 4,
      y: 4,
      width: 13,
      height: 13,
    });
  });

  // Measured in Windows 95: the other button or Esc while the button is
  // held remove the line, and nothing is selected.
  test('takes the path back when the drag is cancelled', () => {
    const stage = createStage(createWhiteRows(20, 20));

    pressAndMove(stage, toPoints('5,5;15,5;15,15'));
    cancel(stage);
    new ClearSelectionAction().execute(stage.drawingContext);

    expect(stage.drawingContext.selection).toBeNull();
    expect(stage.preview.rows.join('').trim()).toBe('');
    expect(stage.picture.rows).toEqual(createWhiteRows(20, 20));
  });

  // Measured in Windows 95.
  test('begins no path with a press outside of the picture', () => {
    const stage = createStage(createWhiteRows(20, 20));

    dragAlong(stage, toPoints('25,5;10,5;10,10'));

    expect(stage.drawingContext.selection).toBeNull();
    expect(stage.preview.rows.join('').trim()).toBe('');
  });
});

describe('FreeFormSelectTool with the right button', () => {
  // Measured in Windows 95: with the release of a path of the right button
  // the menu opens at the pixel one right of and below the largest x and y
  // of the corners, also after a click, which is a path of one corner.
  test.each<[string, string, Point]>([
    ['a path', '5,5;15,5;12,18', { x: 16, y: 19 }],
    ['a click', '10,10', { x: 11, y: 11 }],
  ])(
    'opens the menu after %s at its lower right corner',
    (_path, corners, point) => {
      const stage = createStage(createWhiteRows(30, 30));

      pressAndMove(stage, toPoints(corners), rightButtonColor);
      expect(stage.events['selection-menu']).toBeUndefined();
      release(stage, toPoints(corners).pop() as Point);

      expect(stage.events['selection-menu']).toEqual({ point, onPress: false });
    },
  );

  // Measured in Windows 95: a right press inside of the box of the frame
  // opens the menu at the pointer, and the area stays where it is.
  test('opens the menu with a press inside of the area and does not move it', () => {
    const stage = createStage([
      '..........',
      '..##......',
      ...createWhiteRows(10, 8),
    ]);
    dragAlong(stage, toPoints('1,1;5,1;5,3;1,3'));
    const selection = { ...stage.drawingContext.selection };

    pressAndMove(stage, toPoints('3,2;8,7'), rightButtonColor);
    release(stage, { x: 8, y: 7 });

    expect(stage.events['selection-menu']).toEqual({
      point: { x: 3, y: 2 },
      onPress: true,
    });
    expect(stage.drawingContext.selection).toEqual(selection);
    expect(stage.picture.rows[1]).toBe('..##......');
  });

  // Measured in Windows 95: the right button pressed and released outside
  // of an area, without a move, selects the box of 3 by 3 pixels around the
  // pressed pixel, as the click of the left button does. Its Copy takes the
  // 2 by 2 pixels from the pressed pixel to the right and down from the
  // picture; that of the left click takes none.
  test.each<
    [string, Point[], ToolColor | undefined, number[] | undefined, Box]
  >([
    [
      'the right button',
      toPoints('25,25'),
      rightButtonColor,
      [0, 0, 0, 0, 1, 1, 0, 1, 1],
      { x: 24, y: 24, width: 3, height: 3 },
    ],
    [
      'the left button',
      toPoints('25,25'),
      undefined,
      undefined,
      { x: 24, y: 24, width: 3, height: 3 },
    ],
    [
      'a path of the right button',
      toPoints('25,25;28,25;28,28'),
      rightButtonColor,
      undefined,
      { x: 24, y: 24, width: 6, height: 6 },
    ],
  ])(
    'copies the pixels after a click of %s outside of the area',
    (_name, positions, color, copyMask, box) => {
      const stage = createStage(createWhiteRows(30, 30));
      dragAlong(stage, toPoints('5,5;15,5;15,15'));

      pressAndMove(stage, positions, color);
      release(stage, positions.at(-1) as Point);

      const { selection } = stage.drawingContext;
      expect(selection?.copyMask && [...selection.copyMask]).toEqual(copyMask);
      expect(selection).toMatchObject(box);
    },
  );

  // Measured in Windows 95: Del of the box of the right button's click,
  // also on a line, changes no pixel and is a step.
  test('records a step for Del of the box of a right click', () => {
    const stage = createStage([
      ...createWhiteRows(10, 5),
      '..######..',
      ...createWhiteRows(10, 4),
    ]);
    const commit = jest.spyOn(
      stage.drawingContext.history as History,
      'commit',
    );

    pressAndMove(stage, toPoints('4,5'), rightButtonColor);
    release(stage, { x: 4, y: 5 });
    commit.mockClear();
    new ClearSelectionAction().execute(stage.drawingContext);

    expect(stage.picture.rows[5]).toBe('..######..');
    expect(commit).toHaveBeenCalledTimes(1);
  });

  test('opens no menu after a path of the left button', () => {
    const stage = createStage(createWhiteRows(20, 20));

    dragAlong(stage, toPoints('5,5;15,5;15,15'));

    expect(stage.events['selection-menu']).toBeUndefined();
  });
});

describe('FreeFormSelectTool with a selected area', () => {
  // Measured in Windows 95: the click that lets go of an area is a path of
  // one corner and leaves a small frame.
  test('selects no pixel but leaves a frame with a click', () => {
    const stage = createStage(createWhiteRows(30, 30));
    dragAlong(stage, toPoints('5,5;15,5;15,15'));

    dragAlong(stage, toPoints('25,2'));

    expect(stage.drawingContext.selection).toEqual({
      x: 24,
      y: 1,
      width: 3,
      height: 3,
      mask: new Uint8Array(9),
      path: [{ x: 25, y: 2 }],
    });
  });

  // Measured in Windows 95: an area without pixels can be dragged, and only
  // its frame moves.
  test('moves the frame of a path of two corners', () => {
    const stage = createStage(['.....#....', ...createWhiteRows(10, 9)]);
    dragAlong(stage, toPoints('2,0;7,0'));

    dragAlong(stage, toPoints('4,0;4,5'));
    finish(stage);

    expect(stage.picture.rows[0]).toBe('.....#....');
    expect(stage.drawingContext.selection).toBeNull();
  });

  test('lets go of the area when it finishes, also while a path is dragged', () => {
    const stage = createStage(createWhiteRows(20, 20));
    pressAndMove(stage, toPoints('5,5;15,5'));

    finish(stage);
    release(stage, { x: 15, y: 15 });

    expect(stage.drawingContext.selection).toBeNull();
  });
});

/**
 * A scene measured in Windows 95 Paint: the option and the symbol of the
 * secondary color at its start, its name, its steps and the picture before
 * and after.
 */
type Win95Scene = [
  option: string,
  secondary: string,
  name: string,
  steps: string,
  before: string[],
  after: string[],
];

function readScenes(): Win95Scene[] {
  return readFixture('win95-free-form-scenes.txt').map(
    ([option, secondary, name, steps, before, after]) => {
      const beforeRows = parseRows(before);
      // "=" stands for a row that is as before.
      const afterRows = after
        .split('/')
        .map((row, y) => (row === '=' ? beforeRows[y] : parseRows(row)[0]));
      return [
        option,
        secondary,
        name.replace(/_/g, ' '),
        steps,
        beforeRows,
        afterRows,
      ];
    },
  );
}

/**
 * Carries out a step of a scene, see win95-free-form-scenes.txt.
 */
function runSceneStep(
  stage: Stage,
  step: string,
  { x: dx, y: dy }: Point = { x: 0, y: 0 },
): void {
  const { drawingContext } = stage;
  const [action, cancelBy] = step.split('!');
  const [kind, value = '', key] = action.split(':');
  switch (kind) {
    case 'path':
    case 'drag':
      drawingContext.ctrlKey = key === 'ctrl';
      drawingContext.shiftKey = key === 'shift';
      if (cancelBy) {
        pressAndMove(stage, toPoints(value, dx, dy));
        cancel(stage, cancelBy === 'other' ? 'other-button' : 'escape');
      } else {
        dragAlong(stage, toPoints(value, dx, dy));
      }
      drawingContext.ctrlKey = drawingContext.shiftKey = false;
      break;
    case 'option':
      chooseDrawOpaque(drawingContext, value === 'opaque');
      break;
    case 'secondary':
      drawingContext.colors.secondary = palette[value];
      break;
    case 'esc':
      pressEsc(stage);
      break;
    case 'delete':
      new ClearSelectionAction().execute(drawingContext);
      break;
    case 'undo':
      new UndoAction().execute(drawingContext);
      break;
    case 'plus':
    case 'minus':
      scaleSelection(drawingContext, kind === 'plus' ? 1 : -1);
      break;
    default:
      finish(stage);
  }
}

describe('FreeFormSelectTool in scenes', () => {
  test.each(readScenes())(
    'acts like Windows 95: %s, secondary color %s, %s',
    (option, secondary, _name, steps, before, after) => {
      const stage = createStage(before, palette[secondary]);
      chooseDrawOpaque(stage.drawingContext, option === 'opaque');

      steps.split('|').forEach((step) => runSceneStep(stage, step));
      // An area that floats shows where it lies.
      if (stage.drawingContext.selection?.pixels) {
        stampSelection(stage.drawingContext);
      }

      expect(hide(stage.picture.rows, after)).toEqual(after);
    },
  );
});

/**
 * An area stretched on white as measured in Windows 95 Paint: the name of
 * the scene, where its cell lay in the picture, its steps in the cell, and
 * the first pixel and the rows of the box of the frame at its end, see
 * win95-free-form-stretch.txt.
 */
type Win95Stretch = [
  name: string,
  cell: Point,
  steps: string,
  at: Point,
  rows: string[],
];

/**
 * Every area of win95-free-form-stretch.txt is moved right of this column
 * of its cell before it is stretched.
 */
const STRETCH_AREA_LEFT = 50;

function readStretches(): { cell: string[]; stretches: Win95Stretch[] } {
  const [[, cell], ...lines] = readFixture('win95-free-form-stretch.txt');
  const stretches = lines.map(([name, place, steps, area]): Win95Stretch => {
    const { at, rows } = parseArea(area);
    return [name.replace(/_/g, ' '), toPoints(place)[0], steps, at, rows];
  });
  return { cell: parseRows(cell), stretches };
}

/**
 * Returns the rows of a white picture that holds the given rows at the given
 * pixel and ends with them.
 */
function placeCell(rows: string[], { x, y }: Point): string[] {
  const width = x + rows[0].length;
  return [
    ...createWhiteRows(width, y),
    ...rows.map((row) => '.'.repeat(x) + row),
  ];
}

describe('FreeFormSelectTool with a stretched area', () => {
  const { cell, stretches } = readStretches();

  // Measured in Windows 95: the corners of a stretched path are multiplied
  // from the upper left corner of the picture, so every cell lies where it
  // lay there.
  test.each(stretches)(
    'draws the shape that Windows 95 draws: %s',
    (_name, place, steps, at, rows) => {
      const stage = createStage(placeCell(cell, place));

      steps.split('|').forEach((step) => runSceneStep(stage, step, place));

      const expected = placeCell(
        placeRows(
          rows.map((row) => row.replace(/b/g, '#')),
          at,
          cell[0].length,
          cell.length,
          'b',
        ),
        place,
      );
      const rightOf = (picture: string[]): string[] =>
        picture
          .slice(place.y)
          .map((row) => row.slice(place.x + STRETCH_AREA_LEFT));
      expect(rightOf(stage.picture.rows)).toEqual(rightOf(expected));
    },
  );

  describe('over sides that Undo left and a step holds', () => {
    /**
     * Returns a stage whose second row holds such sides, with a dot below
     * them as the step.
     */
    function createHeldStage(): Stage {
      const stage = createStage(createWhiteRows(12, 7));
      const { drawingContext, picture } = stage;
      const history = drawingContext.history as History;
      history.leavePixels([{ x: 0, y: 1, width: 12, height: 1 }], palette['#']);
      picture.fillStyle = palette['#'];
      picture.fillRect(10, 6, 1, 1);
      history.commit({ x: 10, y: 6, width: 1, height: 1 });
      return stage;
    }

    // Measured in Windows 95 Paint (2 of 2).
    test('takes them in the box of the area off the screen at once, and the lift makes the others part of the picture', () => {
      const stage = createHeldStage();
      const { drawingContext, picture } = stage;
      const history = drawingContext.history as History;

      dragAlong(stage, toPoints('3,0;5,0;5,2;3,2'));
      expect(picture.rows[1]).toBe('##......####');
      dragAlong(stage, toPoints('4,1;4,4'));
      if (stage.tool.onFinish(drawingContext)) {
        history.commit(stage.tool.getStepBox());
      }

      expect(picture.rows[1]).toBe('##......####');
      expect(picture.rows[4]).toBe('............');
      expect(history.hideLeftPixels()).toBe(false);
      history.undo();
      expect(picture.rows[1]).toBe('##......####');
      history.undo();
      expect(picture.rows[1]).toBe('##......####');
    });

    // Not measured: an area away from them, which makes all of them part
    // of the picture here, while a box of the Select tool there keeps none.
    test('makes all of them part of the picture at an area away from them', () => {
      const stage = createHeldStage();
      const { drawingContext, picture } = stage;
      const history = drawingContext.history as History;

      dragAlong(stage, toPoints('3,3;5,3;5,5;3,5'));

      expect(picture.rows[1]).toBe('############');
      expect(history.hideLeftPixels()).toBe(false);
      history.undo();
      expect(picture.rows[1]).toBe('############');
      expect(picture.rows[6]).toBe('............');
    });

    test('keeps the box of the area for sides that no step holds', () => {
      const stage = createStage(createWhiteRows(12, 7));
      const { drawingContext, picture } = stage;
      const history = drawingContext.history as History;
      history.leavePixels([{ x: 0, y: 1, width: 12, height: 1 }], palette['#']);

      dragAlong(stage, toPoints('3,0;5,0;5,2;3,2'));
      expect(picture.rows[1]).toBe('############');
      dragAlong(stage, toPoints('4,1;4,4'));
      if (stage.tool.onFinish(drawingContext)) {
        history.commit(stage.tool.getStepBox());
      }

      expect(history.hideLeftPixels()).toBe(true);
    });
  });
});
