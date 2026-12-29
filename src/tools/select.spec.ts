import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Selection } from '../models/selection';
import { parseRows, readFixture } from '../testing/fixtures';
import { palette, Picture } from '../testing/picture';
import { rightButtonColor, ToolStage } from '../testing/win95-shapes';
import { POINTERS } from '../helpers/pointers';
import { scaleSelection } from '../helpers/scale-selection';
import { chooseDrawOpaque } from '../helpers/selection';
import { History } from '../helpers/history';
import { SelectTool } from './select';

/**
 * A Select tool on a picture of 40 by 30 pixels. The preview that shows the
 * box while it is dragged only records that it was drawn and cleared.
 */
function createStage(): {
  stage: ToolStage;
  preview: { strokeRect: jest.Mock; clearRect: jest.Mock };
} {
  const stage = new ToolStage(new SelectTool());
  const preview = {
    canvas: stage.context.canvas,
    strokeRect: jest.fn(),
    clearRect: jest.fn(),
    setLineDash: jest.fn(),
  };
  stage.drawingContext.selection = null;
  stage.drawingContext.previewContext =
    preview as unknown as CanvasRenderingContext2D;
  return { stage, preview };
}

/**
 * Drags from the first position to the second one and returns what is
 * selected afterwards.
 */
function select(
  from: [number, number],
  to: [number, number],
): Selection | null {
  const { stage } = createStage();
  stage.drag(from, to);
  return stage.drawingContext.selection;
}

describe('SelectTool', () => {
  // Measured in Windows 95: both ends of the drag belong to the box.
  test.each<[string, [number, number], [number, number]]>([
    ['down and to the right', [10, 5], [16, 9]],
    ['up and to the left', [16, 9], [10, 5]],
    ['up and to the right', [10, 9], [16, 5]],
  ])('selects both ends of a drag %s', (_direction, from, to) => {
    expect(select(from, to)).toEqual({ x: 10, y: 5, width: 7, height: 5 });
  });

  // Measured in Windows 95: the box ends at the edge of the picture.
  test.each<[string, [number, number], [number, number], Selection]>([
    [
      'the lower right corner',
      [30, 20],
      [60, 50],
      { x: 30, y: 20, width: 10, height: 10 },
    ],
    [
      'the upper left corner',
      [5, 6],
      [-10, -10],
      { x: 0, y: 0, width: 6, height: 7 },
    ],
    [
      'the right edge',
      [30, 20],
      [40, 25],
      { x: 30, y: 20, width: 10, height: 6 },
    ],
  ])('holds a drag beyond %s at the edge', (_edge, from, to, box) => {
    expect(select(from, to)).toEqual(box);
  });

  // Measured in Windows 95.
  test.each<[string, [number, number], [number, number]]>([
    ['without a width', [10, 5], [10, 9]],
    ['without a height', [10, 5], [16, 5]],
    ['that does not move', [10, 5], [10, 5]],
    ['that leaves the picture from its last column', [39, 5], [60, 9]],
    ['that leaves the picture from its first row', [10, 0], [16, -9]],
  ])('selects nothing with a drag %s', (_drag, from, to) => {
    expect(select(from, to)).toBeNull();
  });

  test('shows the box while it is dragged, up to the edge', () => {
    const { stage, preview } = createStage();

    stage.press([30, 20]);
    stage.moveTo([60, 50]);

    expect(preview.strokeRect).toHaveBeenLastCalledWith(30.5, 20.5, 9, 9);
    expect(stage.statusBar).toMatchObject({
      coordinate: { x: 30, y: 20 },
      area: { width: 10, height: 10 },
    });
  });

  test('removes the box it has shown when the button is released', () => {
    const { stage, preview } = createStage();

    stage.press([10, 5]);
    stage.moveTo([16, 9]);
    preview.clearRect.mockClear();
    stage.release([16, 9]);

    expect(preview.clearRect).toHaveBeenCalledTimes(1);
    expect(stage.statusBar.area).toBeFalsy();
  });

  test('lets go of the box that was selected before with the next press', () => {
    const { stage } = createStage();
    stage.drag([10, 5], [16, 9]);

    stage.press([20, 20]);

    expect(stage.drawingContext.selection).toBeNull();
  });

  describe.each<[string, (context: DrawingContext) => boolean]>([
    ['finishes', (context) => new SelectTool().onFinish(context)],
    ['is cancelled', (context) => new SelectTool().onCancel(context)],
  ])('when it %s', (_event, act) => {
    // Undo goes on with the last step, and nothing is recorded as a step.
    test('lets go of the box and leaves the picture as it is', () => {
      const { stage } = createStage();
      stage.drag([10, 5], [16, 9]);
      delete stage.statusBar['drawing-context-changed'];

      expect(act(stage.drawingContext)).toBe(false);

      expect(stage.drawingContext.selection).toBeNull();
      // The canvas hears of it, so that the frame goes.
      expect(stage.statusBar['drawing-context-changed']).toBeTruthy();
    });

    test('does not report a change if nothing is selected', () => {
      const { stage } = createStage();

      expect(act(stage.drawingContext)).toBe(false);

      expect(stage.statusBar['drawing-context-changed']).toBeUndefined();
    });
  });
});

/**
 * A Select tool on a picture whose pixels can be read, the preview above
 * the picture, and what the tool has done besides: "commit" for a step it
 * has recorded, "revert" for going back to the last step. The events are
 * the details of the latest events the tool has sent to the canvas, by
 * their type.
 */
interface MoveStage {
  tool: SelectTool;
  picture: Picture;
  preview: Picture;
  calls: string[];
  events: Record<string, unknown>;
  drawingContext: DrawingContext;
}

function createMoveStage(rows: string[], secondary = palette['.']): MoveStage {
  const picture = new Picture(rows);
  const preview = new Picture(rows.map((row) => ' '.repeat(row.length)));
  // The outline of a box that is being selected is not looked at here.
  Object.assign(preview, { setLineDash: jest.fn(), strokeRect: jest.fn() });
  const calls: string[] = [];
  const events: Record<string, unknown> = {};
  const drawingContext = {
    canvas: picture,
    context: picture,
    previewContext: preview,
    colors: { primary: palette['#'], secondary },
    drawOpaque: true,
    magnifierSize: 1,
    selection: null,
    ctrlKey: false,
    shiftKey: false,
    boxPress: { shift: false },
    lastLift: {},
    history: {
      commit: () => calls.push('commit'),
      revert: () => calls.push('revert'),
      leaveOutPixels: () => undefined,
    },
    element: {
      dispatchEvent: ({ type, detail }: CustomEvent) => {
        events[type] = detail;
        return true;
      },
    },
  } as unknown as DrawingContext;
  return {
    tool: new SelectTool(),
    picture,
    preview,
    calls,
    events,
    drawingContext,
  };
}

/**
 * Presses the button at the first position, moves the pointer to the others
 * one by one and releases the button at the last one. Returns what the tool
 * says about the release.
 */
function dragAlong(
  { tool, drawingContext }: MoveStage,
  [first, ...others]: [number, number][],
): boolean | void {
  tool.onPointerDown(...first, drawingContext);
  for (const position of others) {
    tool.onPointerMove(...position, drawingContext);
  }
  const [x, y] = others[others.length - 1] ?? first;
  return tool.onPointerUp(x, y, drawingContext);
}

/**
 * Lets go of the selected box the way another tool does when it is chosen.
 * The pictures of the specs are too small for a press next to the box: up
 * to three pixels around it, a press moves the box or takes a handle.
 */
function letGo({ tool, drawingContext }: MoveStage): void {
  tool.onFinish(drawingContext);
}

/**
 * A picture of eight by five pixels with a red, a green and a black pixel
 * in the box from (1, 1) to (3, 2), which is selected. Blue is the secondary
 * color.
 */
function createSelectedStage(): MoveStage {
  const stage = createMoveStage(
    ['........', '.rg.....', '..#.....', '........', '........'],
    palette.b,
  );
  dragAlong(stage, [
    [1, 1],
    [3, 2],
  ]);
  return stage;
}

/**
 * A move measured in Windows 95 Paint: the option, the symbol of the
 * secondary color, the key that was held, the first pixel of the box, the
 * positions of the pointer and the picture before and after.
 */
type Win95Move = [
  option: string,
  secondary: string,
  key: string,
  box: string,
  positions: string,
  before: string[],
  after: string[],
];

/**
 * Reads the moves of the fixture.
 */
function readMoves(): Win95Move[] {
  return readFixture('win95-select-moves.txt').map(
    ([option, secondary, key, box, positions, before, after]) => [
      option,
      secondary,
      key,
      box,
      positions,
      parseRows(before),
      parseRows(after),
    ],
  );
}

/**
 * A picture measured in Windows 95 Paint after handles were dragged: the
 * name of the case, its steps and the picture.
 */
type Win95Stretch = [name: string, steps: string, after: string[]];

function readStretches(): Win95Stretch[] {
  return readFixture('win95-select-stretches.txt').map(
    ([name, steps, after]) => [name, steps, parseRows(after)],
  );
}

/**
 * A box stretched by its right or bottom handle, measured in Windows 95
 * Paint at True Color: whether the picture is in black and white, the
 * handle, the size of the box, the size it is stretched to and the picture
 * after.
 */
type Win95HandleStretch = [
  blackAndWhite: boolean,
  handle: string,
  size: number,
  target: number,
  after: string[],
];

function readHandleStretches(
  fileName: string,
  blackAndWhite: boolean,
): Win95HandleStretch[] {
  return readFixture(fileName).map(([handle, size, target, after]) => [
    blackAndWhite,
    handle,
    Number(size),
    Number(target),
    parseRows(after),
  ]);
}

/**
 * Carries out a step of the fixture of stretched boxes:
 * "select:<x>,<y>,<dx>,<dy>" and "drag:<x>,<y>,<dx>,<dy>[,<key>]" press the
 * button at (x, y) and release it (dx, dy) further, the latter with the Shift
 * or the Ctrl key held if it says so. "line:<x>,<y>,<dx>,<dy>" paints a
 * black line, "option:<name>" chooses the opaque or the transparent option,
 * and "drop" is a click far away from the box, which lets go of it.
 */
function runStep(stage: MoveStage, step: string): void {
  const { drawingContext, picture } = stage;
  const [kind, value = ''] = step.split(':');
  const [x, y, dx, dy] = value.split(',').map(Number);
  const key = value.split(',')[4];
  switch (kind) {
    case 'select':
    case 'drag':
      drawingContext.ctrlKey = key === 'ctrl';
      drawingContext.shiftKey = key === 'shift';
      dragAlong(stage, [
        [x, y],
        [x + dx, y + dy],
      ]);
      drawingContext.ctrlKey = drawingContext.shiftKey = false;
      break;
    case 'line':
      picture.fillStyle = palette['#'];
      picture.fillRect(x, y, dx + 1, dy + 1);
      break;
    case 'option':
      chooseDrawOpaque(drawingContext, value === 'opaque');
      break;
    default:
      dragAlong(stage, [[122, 94]]);
  }
}

describe('SelectTool with a selected box', () => {
  test.each(readMoves())(
    'moves the box like Windows 95: %s, secondary color %s, key %s, box at %s, moved to %s',
    (option, secondary, key, box, positions, before, after) => {
      const stage = createMoveStage(before, palette[secondary]);
      const { drawingContext, picture } = stage;
      chooseDrawOpaque(drawingContext, option === 'opaque');
      const [x, y] = box.split(',').map(Number);
      // The box is 30 by 20 pixels. It is taken hold of at its pixel (10, 10).
      dragAlong(stage, [
        [x, y],
        [x + 29, y + 19],
      ]);

      drawingContext.ctrlKey = key === 'ctrl';
      drawingContext.shiftKey = key === 'shift';
      dragAlong(stage, [
        [x + 10, y + 10],
        ...positions.split('>').map((position): [number, number] => {
          const [dx, dy] = position.split(',').map(Number);
          return [x + 10 + dx, y + 10 + dy];
        }),
      ]);
      drawingContext.ctrlKey = drawingContext.shiftKey = false;
      letGo(stage);

      expect(picture.rows).toEqual(after);
    },
  );

  test('lifts the box off the picture when it is dragged', () => {
    const stage = createSelectedStage();

    dragAlong(stage, [
      [2, 1],
      [5, 3],
    ]);

    // The picture shows the secondary color where the box was.
    expect(stage.picture.rows).toEqual([
      '........',
      '.bbb....',
      '.bbb....',
      '........',
      '........',
    ]);
    expect(stage.drawingContext.selection).toMatchObject({
      x: 4,
      y: 3,
      width: 3,
      height: 2,
    });
    expect(stage.tool.isDrawing(stage.drawingContext)).toBe(true);
  });

  // Measured in Windows 95.
  test('changes nothing with a click that does not move', () => {
    const stage = createSelectedStage();

    dragAlong(stage, [[2, 1]]);

    expect(stage.picture.rows[1]).toBe('.rg.....');
    expect(stage.drawingContext.selection?.pixels).toBeUndefined();
    expect(stage.tool.isDrawing(stage.drawingContext)).toBe(false);
  });

  // Measured in Windows 95 Paint: a press inside of a flipped box, released
  // without a move, with or without Shift, replaces its own copy by the
  // picture, which the transparent option then shows (twice each). Not
  // measured: such a press while the copy shows, which forgets it here.
  test.each([[false], [true]])(
    'forgets the own copy of the box with a click, Shift %p',
    (shiftKey) => {
      const stage = createSelectedStage();
      const selection = stage.drawingContext.selection as Selection;
      const pixels = new Picture(['bbb', 'bbb']).getImageData(
        0,
        0,
        3,
        2,
      ) as unknown as ImageData;
      selection.copy = { x: 1, y: 1, pixels };
      selection.showsCopy = true;
      stage.drawingContext.shiftKey = shiftKey;
      Object.assign(stage.drawingContext.history ?? {}, {
        canRedo: () => false,
      });

      dragAlong(stage, [[2, 1]]);

      expect(stage.drawingContext.selection).toMatchObject({ x: 1, y: 1 });
      expect(stage.drawingContext.selection?.copy).toBeUndefined();
      expect(stage.drawingContext.selection?.showsCopy).toBeUndefined();
      expect(stage.picture.rows[1]).toBe('.rg.....');
    },
  );

  // Measured in Windows 95: two drags add up, and there is one hole.
  test('moves a floating box on from where it lies', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [4, 1],
    ]);

    dragAlong(stage, [
      [4, 2],
      [5, 4],
    ]);
    letGo(stage);

    expect(stage.picture.rows).toEqual([
      '........',
      '.bbb....',
      '.bbb....',
      '....rg..',
      '.....#..',
    ]);
  });

  // Measured in Windows 95.
  test('leaves a copy of a floating box where it lies with Ctrl', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [6, 1],
    ]);

    stage.drawingContext.ctrlKey = true;
    dragAlong(stage, [
      [6, 1],
      [6, 4],
    ]);

    expect(stage.picture.rows).toEqual([
      '........',
      '.bbb.rg.',
      '.bbb..#.',
      '........',
      '........',
    ]);
  });

  test('hides the frame of the box while it is dragged', () => {
    const { tool, drawingContext } = createSelectedStage();

    tool.onPointerDown(2, 1, drawingContext);
    tool.onPointerMove(3, 1, drawingContext);
    expect(drawingContext.selection?.moving).toBe(true);

    tool.onPointerUp(3, 1, drawingContext);
    expect(drawingContext.selection?.moving).toBe(false);
  });

  // Measured in Windows 95 at 400 %: one pixel of the screen is enough, even
  // if the pointer is still over the same pixel of the picture.
  test.each<[string, number, boolean]>([
    [
      'trembles inside of the pixel of the screen it was pressed in',
      9.9,
      false,
    ],
    ['moves to the next pixel of the screen', 10, true],
  ])('lifts the box only if the pointer %s', (_move, screenX, isLifted) => {
    const { tool, drawingContext } = createSelectedStage();
    // The pixel (2, 1) of the picture is four by four pixels of the screen.
    drawingContext.magnifierSize = 4;

    tool.onPointerDown(2, 1, drawingContext, undefined, { x: 9.2, y: 5.5 });
    tool.onPointerMove(2, 1, drawingContext, undefined, {
      x: screenX,
      y: 5.1,
    });

    expect(!!drawingContext.selection?.pixels).toBe(isLifted);
    expect(!!drawingContext.selection?.moving).toBe(isLifted);
  });

  // The canvas passes on only some of the moves of the pointer.
  test.each<[string, number, boolean]>([
    ['in the pixel of the screen it was pressed in', 9.9, false],
    ['in the next pixel of the screen', 10, true],
  ])(
    'lifts the box at a release without a move before only %s',
    (_place, screenX, isLifted) => {
      const { tool, drawingContext } = createSelectedStage();
      drawingContext.magnifierSize = 4;

      tool.onPointerDown(2, 1, drawingContext, undefined, { x: 9.2, y: 5 });
      tool.onPointerUp(2, 1, drawingContext, undefined, { x: screenX, y: 5 });

      expect(!!drawingContext.selection?.pixels).toBe(isLifted);
      expect(drawingContext.selection).toMatchObject({ x: 1, y: 1 });
    },
  );

  test('follows the pointer back into the pixel it was pressed in', () => {
    const { tool, drawingContext } = createSelectedStage();
    tool.onPointerDown(2, 1, drawingContext, undefined, { x: 2, y: 1 });
    tool.onPointerMove(4, 1, drawingContext, undefined, { x: 4, y: 1 });

    tool.onPointerMove(2, 1, drawingContext, undefined, { x: 2, y: 1 });

    expect(drawingContext.selection).toMatchObject({ x: 1, y: 1 });
    expect(drawingContext.selection?.pixels).toBeTruthy();
  });

  // The pointer may be released before a move of it has arrived.
  test('moves the box to where the button is released', () => {
    const { tool, drawingContext } = createSelectedStage();

    tool.onPointerDown(2, 1, drawingContext);
    tool.onPointerUp(4, 3, drawingContext);

    expect(drawingContext.selection).toMatchObject({ x: 3, y: 3 });
  });

  // Measured in Windows 95: the pixels come back when the box does.
  test('keeps the pixels of a box that is dragged out of the picture', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [-9, -9],
    ]);

    dragAlong(stage, [
      [-9, -9],
      [5, 3],
    ]);
    letGo(stage);

    expect(stage.picture.rows.slice(3)).toEqual(['....rg..', '.....#..']);
  });

  test('loses what lies outside of the picture when the box is let go', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [8, 4],
    ]);

    letGo(stage);

    expect(stage.picture.rows.slice(3)).toEqual(['........', '.......r']);
  });

  // A drag that is cancelled goes back to the last step. That must be the
  // picture with the box in its new place.
  test('records a step when a press next to the box lets go of it', () => {
    const stage = createSelectedStage();
    const releases = [
      dragAlong(stage, [
        [2, 1],
        [5, 3],
      ]),
    ];
    // Lifting the box is a step of its own, see SelectTool.lift().
    expect(stage.calls).toEqual(['commit']);

    // The box lies at (4, 3) now. Its frame ends three pixels above it.
    stage.tool.onPointerDown(5, -1, stage.drawingContext);
    expect(stage.calls).toEqual(['commit', 'commit']);

    // The canvas records nothing for the release of the move. For the other
    // one it records a step if the picture has changed, which it has not.
    releases.push(stage.tool.onPointerUp(5, -1, stage.drawingContext));
    expect(releases).toEqual([false, undefined]);
    expect(stage.drawingContext.selection).toBeNull();
  });

  test('records no step for a box that was not moved', () => {
    const stage = createSelectedStage();

    // Four pixels to the right of the box.
    dragAlong(stage, [[7, 4]]);

    expect(stage.calls).toEqual([]);
    expect(stage.drawingContext.selection).toBeNull();
  });

  // Measured in Windows 95 Paint (every scene twice): the sides of a polygon
  // that Undo left on the screen become part of the picture only where the
  // box lies.
  test('records the steps of a moved box where it lies', () => {
    const stage = createSelectedStage();
    const commit = jest.fn();
    Object.assign(stage.drawingContext.history ?? {}, { commit });
    dragAlong(stage, [
      [2, 1],
      [5, 3],
    ]);

    expect(commit).toHaveBeenCalledWith({ x: 1, y: 1, width: 3, height: 2 });
    expect(stage.tool.getStepBox()).toBeUndefined();
    stage.tool.onFinish(stage.drawingContext);
    expect(stage.tool.getStepBox()).toEqual({
      x: 4,
      y: 3,
      width: 3,
      height: 2,
    });
    stage.tool.onPointerDown(0, 4, stage.drawingContext);
    expect(stage.tool.getStepBox()).toBeUndefined();
  });

  // Measured in Windows 95 Paint (2 of 2).
  test('records the step that Undo of a moved box takes back where it lies', () => {
    const stage = createSelectedStage();
    const commit = jest.fn();
    Object.assign(stage.drawingContext.history ?? {}, { commit });
    dragAlong(stage, [
      [2, 1],
      [5, 3],
    ]);
    commit.mockClear();

    expect(stage.tool.onUndo?.(stage.drawingContext)).toBe(false);

    expect(commit).toHaveBeenCalledWith({ x: 4, y: 3, width: 3, height: 2 });
  });

  test('records the step of letting go of a moved box at a press outside where it lies', () => {
    const stage = createMoveStage(Array<string>(9).fill('.'.repeat(12)));
    const commit = jest.fn();
    Object.assign(stage.drawingContext.history ?? {}, { commit });
    dragAlong(stage, [
      [1, 1],
      [3, 2],
    ]);
    dragAlong(stage, [
      [2, 1],
      [3, 2],
    ]);
    commit.mockClear();

    dragAlong(stage, [[11, 8]]);

    expect(commit).toHaveBeenCalledWith({ x: 2, y: 2, width: 3, height: 2 });
  });

  // Measured in Windows 95 Paint (2 of 2): a box lifted off the sides of a
  // polygon that Undo left on the screen and moved away, then let go of.
  // Known difference: the hole there also takes the column to the right of
  // the box, which keeps its pixel of a side here.
  test('leaves the sides beside a moved box on the screen, also the column to its right', () => {
    const stage = createMoveStage(Array<string>(9).fill('.'.repeat(12)));
    const { drawingContext, picture, tool } = stage;
    Object.assign(drawingContext, {
      previewCanvas: {},
      document: { dirty: false },
    });
    const history = new History(drawingContext);
    drawingContext.history = history;
    history.commit();
    history.leavePixels([{ x: 0, y: 1, width: 12, height: 1 }], palette['#']);
    dragAlong(stage, [
      [2, 0],
      [4, 2],
    ]);
    dragAlong(stage, [
      [3, 1],
      [3, 5],
    ]);
    tool.onFinish(drawingContext);
    history.commit(tool.getStepBox());

    expect(picture.rows.slice(0, 7)).toEqual([
      '............',
      '##...#######',
      '............',
      '............',
      '............',
      '..###.......',
      '............',
    ]);
    history.undo();
    expect(picture.rows[1]).toBe('############');
    history.undo();
    expect(picture.rows[1]).toBe('############');
    expect(history.hideLeftPixels()).toBe(true);
    expect(picture.rows[1]).toBe('..###.......');
  });

  test('makes a floating box part of the picture when it finishes', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [5, 3],
    ]);

    // The caller records the step.
    expect(stage.tool.onFinish(stage.drawingContext)).toBe(true);

    expect(stage.picture.rows.slice(3)).toEqual(['....rg..', '.....#..']);
    expect(stage.drawingContext.selection).toBeNull();
  });

  // Measured in Windows 95: Undo, and Esc or the other mouse button during
  // the drag, take back everything that was done with the box.
  test('goes back to the last step when a floating box is cancelled', () => {
    const stage = createSelectedStage();
    stage.tool.onPointerDown(2, 1, stage.drawingContext);
    stage.tool.onPointerMove(5, 3, stage.drawingContext);

    // That is all Undo has to do.
    expect(stage.tool.onCancel(stage.drawingContext)).toBe(true);

    // The step of the lift holds the picture before the box was lifted.
    expect(stage.calls).toEqual(['commit', 'revert']);
    expect(stage.drawingContext.selection).toBeNull();
    expect(stage.tool.isDrawing(stage.drawingContext)).toBe(false);
  });

  test('only lets go of a box that was not moved when it is cancelled', () => {
    const stage = createSelectedStage();

    // Undo goes on with the last step.
    expect(stage.tool.onCancel(stage.drawingContext)).toBe(false);

    expect(stage.calls).toEqual([]);
    expect(stage.drawingContext.selection).toBeNull();
  });

  // The box lies from (1, 1) to (3, 2), the line of its frame two pixels
  // around it.
  test.each<[string, [number, number], string | undefined]>([
    ['inside of the box', [3, 2], POINTERS.move],
    ['between the box and its frame', [1, 3], POINTERS.move],
    [
      'on the handle in the middle of the right side',
      [5, 2],
      POINTERS.leftRight,
    ],
    ['on the handle in the middle of the top', [3, 0], POINTERS.upDown],
    [
      'on the handle of the lower right corner',
      [5, 4],
      POINTERS.fallingDiagonal,
    ],
    ['on the handle of the lower left corner', [0, 4], POINTERS.risingDiagonal],
    ['four pixels next to the box', [7, 2], undefined],
  ])('shows the pointer %s', (_place, position, cursor) => {
    const { tool, drawingContext } = createSelectedStage();

    expect(tool.getCursor(...position, drawingContext)).toBe(cursor);
  });
});

describe('SelectTool with the keypad keys during a drag of the box', () => {
  // Measured in Windows 95 Paint. A case lists the box, the pixel it is
  // taken hold of, where the pointer goes before the keys, the keys, where
  // it goes after them (each "-" for nowhere) and the box after the release.
  // Boxes are <x>,<y>,<width>,<height>. With "!" the tool hears of the last
  // position only with the release: the canvas passes on some of the moves.
  test.each([
    [
      'plus, then a move',
      '100,100,30,30 110,110 130,110 + 135,110 95,70,60,60',
    ],
    [
      'plus, then a move down',
      '100,100,30,30 120,105 120,125 + 120,130 70,95,60,60',
    ],
    [
      'minus, then a move',
      '100,100,30,30 110,110 130,110 - 135,110 118,93,15,15',
    ],
    ['plus, then no move', '100,100,30,30 110,110 130,110 + - 105,85,60,60'],
    [
      'plus with an odd size',
      '100,100,31,31 105,120 125,120 + 130,123 94,72,62,62',
    ],
    [
      'minus with a wide box',
      '100,100,20,10 110,102 110,132 - 114,132 99,128,10,5',
    ],
    ['plus twice', '100,100,30,30 110,110 130,110 ++ 135,110 65,40,120,120'],
    [
      'plus before the first move, then a move',
      '95,95,41,41 110,110 - + 130,110 74,54,82,82',
    ],
    ['plus without any move', '95,95,41,41 110,110 - + - 75,75,82,82'],
    [
      'plus and minus, then a move',
      '95,95,41,41 110,110 130,110 +- 140,110 105,75,41,41',
    ],
    [
      'plus, then a move that only the release reports',
      '100,100,30,30 110,110 130,110 + !135,110 95,70,60,60',
    ],
  ])('%s: %s', (_name, scene) => {
    const [box, grip, before, keys, last, result] = scene.split(' ');
    const after = last.replace('!', '');
    const point = (text: string): [number, number] => {
      const [x, y] = text.split(',').map(Number);
      return [x, y];
    };
    const [x, y, width, height] = box.split(',').map(Number);
    const stage = createMoveStage(
      Array.from({ length: 200 }, () => '.'.repeat(200)),
    );
    const { tool, drawingContext } = stage;
    dragAlong(stage, [
      [x, y],
      [x + width - 1, y + height - 1],
    ]);

    // The canvas says that a button is held, and the tool is the chosen one.
    Object.assign(drawingContext, { tool: { instance: tool } });
    Object.assign(drawingContext.element ?? {}, { isPointerHeld: true });
    const moves = [before, after].filter((position) => position !== '-');
    tool.onPointerDown(...point(grip), drawingContext);
    if (before !== '-') {
      tool.onPointerMove(...point(before), drawingContext);
    }
    [...keys].forEach((key) =>
      scaleSelection(drawingContext, key === '+' ? 1 : -1),
    );
    if (after !== '-' && !last.startsWith('!')) {
      tool.onPointerMove(...point(after), drawingContext);
    }
    tool.onPointerUp(...point(moves[moves.length - 1] ?? grip), drawingContext);

    const { selection } = drawingContext;
    expect(
      [selection?.x, selection?.y, selection?.width, selection?.height].join(),
    ).toBe(result);
  });
});

describe('SelectTool with the keypad keys and a pointer that reports parts of a pixel', () => {
  // The box of 41 by 41 pixels at (95, 95) is held at its pixel (15, 15),
  // moved by 20 pixels to the right and made 82 by 82 pixels, which puts it
  // at (95, 75). A move puts it at the pointer minus (15, 15) minus half its
  // size. Inside of the pixel of the screen it was in at the key, the
  // pointer has not moved.
  test.each<[string, number[], number, string]>([
    ['is released inside of the same pixel', [], 130.9, '95,75'],
    ['trembles inside of that pixel', [130.7, 130.1], 130.9, '95,75'],
    ['is released in the next pixel', [], 131.1, '75,54'],
    ['moves on to the next pixel', [130.7, 131.2], 131.2, '75,54'],
  ])('puts the box anew only if the pointer %s', (_case, moves, end, place) => {
    const stage = createMoveStage(
      Array.from({ length: 200 }, () => '.'.repeat(200)),
    );
    const { tool, drawingContext } = stage;
    dragAlong(stage, [
      [95, 95],
      [135, 135],
    ]);
    Object.assign(drawingContext, { tool: { instance: tool } });
    Object.assign(drawingContext.element ?? {}, { isPointerHeld: true });
    const at = (
      x: number,
    ): [number, number, DrawingContext, undefined, Point] => [
      Math.floor(x),
      110,
      drawingContext,
      undefined,
      { x, y: 110.4 },
    ];

    tool.onPointerDown(...at(110.2));
    tool.onPointerMove(...at(130.3));
    scaleSelection(drawingContext, 1);
    moves.forEach((x) => tool.onPointerMove(...at(x)));
    tool.onPointerUp(...at(end));

    const { selection } = drawingContext;
    expect([selection?.x, selection?.y].join()).toBe(place);
    expect(selection).toMatchObject({ width: 82, height: 82 });
  });
});

describe('SelectTool with the keypad keys while the picture is enlarged', () => {
  // The box lies from (1, 1) to (3, 2) and is held at its pixel (1, 0), at
  // 400 %. It is moved one pixel to the right and made 6 by 4 pixels, which
  // puts it at (1, 0). A move puts it at the pointer's pixel (3, 1) minus
  // (1, 0) minus half its size. The canvas passes on only some of the moves,
  // and a move of one pixel of the screen stays in the pixel of the picture.
  test.each<[string, number, boolean, string]>([
    ['is released where the key was pressed', 13, false, '1,0'],
    ['is moved inside of the same pixel of the picture', 14, true, '-1,-1'],
    ['is released there without a move that arrives', 14, false, '-1,-1'],
  ])(
    'puts the box anew only if the pointer %s',
    (_case, screenX, hearsOfMove, place) => {
      const { tool, drawingContext } = createSelectedStage();
      drawingContext.magnifierSize = 4;
      Object.assign(drawingContext, { tool: { instance: tool } });
      Object.assign(drawingContext.element ?? {}, { isPointerHeld: true });

      tool.onPointerDown(2, 1, drawingContext, undefined, { x: 9, y: 5 });
      tool.onPointerMove(3, 1, drawingContext, undefined, { x: 13, y: 5 });
      scaleSelection(drawingContext, 1);
      if (hearsOfMove) {
        tool.onPointerMove(3, 1, drawingContext, undefined, {
          x: screenX,
          y: 5,
        });
      }
      tool.onPointerUp(3, 1, drawingContext, undefined, { x: screenX, y: 5 });

      const { selection } = drawingContext;
      expect([selection?.x, selection?.y].join()).toBe(place);
      expect(selection).toMatchObject({ width: 6, height: 4 });
    },
  );
});

describe('SelectTool with a box that is moved while the picture is enlarged', () => {
  // Measured in Windows 95: the pointer is the arrow to all four sides while
  // the box is moved. At 400 %, the box follows the pointer in steps of four
  // pixels of the screen, so the pointer wanders along the frame meanwhile.
  // The box lies from (1, 1) to (3, 2): the line of its frame begins at
  // (2, 2) on the screen and at (6, 2) once the box is moved to the right by
  // a pixel, with a handle in its middle at x = 14.
  test.each<[string, [number, number], [number, number], string | undefined]>([
    ['onto a handle', [8, 2], [13, 3], POINTERS.upDown],
    ['out of the frame', [6, 2], [10, 0], undefined],
  ])(
    'shows the pointer of the box while the pointer wanders %s',
    (_place, press, move, cursorOfPlace) => {
      const { tool, drawingContext } = createSelectedStage();
      drawingContext.magnifierSize = 4;
      const at = ([x, y]: [number, number]): [number, number] => [
        Math.floor(x / 4),
        Math.floor(y / 4),
      ];
      const onScreen = ([x, y]: [number, number]) => ({ x, y });

      tool.onPointerDown(
        ...at(press),
        drawingContext,
        undefined,
        onScreen(press),
      );
      tool.onPointerMove(
        ...at(move),
        drawingContext,
        undefined,
        onScreen(move),
      );
      const whileMoved = tool.getCursor(
        ...at(move),
        drawingContext,
        onScreen(move),
      );
      tool.onPointerUp(...at(move), drawingContext, undefined, onScreen(move));
      const afterwards = tool.getCursor(
        ...at(move),
        drawingContext,
        onScreen(move),
      );

      expect(drawingContext.selection).toMatchObject({ x: 2, y: 1 });
      expect(whileMoved).toBe(POINTERS.move);
      // After the release, the pointer shows what a press does there again.
      expect(afterwards).toBe(cursorOfPlace);
    },
  );

  test('shows the pointer of the place again after a move was cancelled', () => {
    const { tool, drawingContext } = createSelectedStage();
    tool.onPointerDown(2, 1, drawingContext);
    tool.onPointerMove(4, 2, drawingContext);

    tool.onCancel(drawingContext);

    expect(tool.getCursor(4, 2, drawingContext)).toBeUndefined();
  });
});

/**
 * The stage with its box selected, at 400 %, not scrolled yet.
 */
function createZoomedStage(): MoveStage & {
  element: { scrollOffset: Point };
} {
  const stage = createSelectedStage();
  stage.drawingContext.magnifierSize = 4;
  const element = stage.drawingContext.element as unknown as {
    scrollOffset: Point;
  };
  element.scrollOffset = { x: 0, y: 0 };
  return { ...stage, element };
}

/**
 * Returns the pixel of the picture at a place on the screen at 400 %.
 */
function atPixel({ x, y }: Point): [number, number] {
  return [Math.floor(x / 4), Math.floor(y / 4)];
}

describe('SelectTool with a handle of the frame', () => {
  test.each(readStretches())(
    'stretches the box like Windows 95: %s (%s)',
    (_name, steps, after) => {
      // A picture of 130 by 100 pixels with a line from (20, 15) to (49, 44).
      const stage = createMoveStage(
        Array.from({ length: 100 }, (_, y) =>
          Array.from({ length: 130 }, (_, x) =>
            y >= 15 && y < 45 && x - 20 === y - 15 ? '#' : '.',
          ).join(''),
        ),
      );

      steps.split(';').forEach((step) => runStep(stage, step));

      expect(stage.picture.rows).toEqual(after);
    },
  );

  test.each([
    ...readHandleStretches('win95-select-handles-true-color.txt', false),
    ...readHandleStretches('win95-select-handles-black-and-white.txt', true),
  ])(
    'stretches the box like Windows 95 at True Color (black and white: %p): %s handle, %i to %i',
    (blackAndWhite, handle, size, target, after) => {
      // A white picture with a line of the size's pixels from (10, 10).
      const stage = createMoveStage(
        after.map((row, y) =>
          Array.from(row, (_, x) =>
            x === y && x >= 10 && x < 10 + size ? '#' : '.',
          ).join(''),
        ),
      );
      stage.drawingContext.blackAndWhite = blackAndWhite;
      const middle = 10 + Math.floor(size / 2);
      const [x, y] =
        handle === 'right' ? [10 + size, middle] : [middle, 10 + size];
      const change = target - size;

      dragAlong(stage, [
        [10, 10],
        [9 + size, 9 + size],
      ]);
      dragAlong(stage, [
        [x, y],
        handle === 'right' ? [x + change, y] : [x, y + change],
      ]);
      letGo(stage);

      expect(stage.picture.rows).toEqual(after);
    },
  );

  // The box of the stage lies from (1, 1) to (3, 2). The handle in the
  // middle of its right side takes hold at (5, 2).
  test('shows the box as it will be while the handle is held', () => {
    const { tool, picture, events, drawingContext } = createSelectedStage();

    tool.onPointerDown(5, 2, drawingContext);
    tool.onPointerMove(7, 4, drawingContext);

    // The pointer's column is the first one after the box. Its row does not
    // count for a handle in the middle of a side.
    expect(drawingContext.selection).toMatchObject({
      x: 1,
      width: 3,
      outline: { x: 1, y: 1, width: 6, height: 2 },
    });
    // Measured in Windows 95: the status bar shows the size and no position.
    expect(events.area).toEqual({ width: 6, height: 2 });
    expect(events.coordinate).toBeFalsy();
    // The picture is as it was until the button is released.
    expect(picture.rows[1]).toBe('.rg.....');
    expect(drawingContext.selection?.pixels).toBeUndefined();
  });

  test('stretches the box when the handle is released', () => {
    const stage = createSelectedStage();

    const release = dragAlong(stage, [
      [5, 2],
      [7, 2],
    ]);

    // The box floats: the secondary color shows where it was, and the
    // release is no step.
    expect(release).toBe(false);
    expect(stage.picture.rows.slice(1, 3)).toEqual(['.bbb....', '.bbb....']);
    expect(stage.drawingContext.selection).toMatchObject({
      x: 1,
      y: 1,
      width: 6,
      height: 2,
      outline: undefined,
    });
    expect(stage.events.area).toBeFalsy();

    letGo(stage);
    expect(stage.picture.rows.slice(1, 3)).toEqual(['.rrgg...', '...##...']);
  });

  test.each<[string, [number, number], [number, number], number[]]>([
    ['the upper left corner', [0, 0], [-2, -1], [-2, -1, 6, 4]],
    ['the lower right corner', [5, 4], [6, 6], [1, 1, 5, 5]],
    ['the top', [3, 0], [9, 2], [1, 2, 3, 1]],
    ['the left side', [0, 2], [2, 9], [2, 1, 2, 2]],
    ['the left side, beyond the right one', [0, 2], [9, 2], [3, 1, 1, 2]],
    ['the bottom, beyond the top', [3, 4], [3, -9], [1, 1, 3, 1]],
  ])('stretches the box by the handle of %s', (_handle, from, to, box) => {
    const stage = createSelectedStage();

    dragAlong(stage, [from, to]);

    const { x, y, width, height } = stage.drawingContext.selection ?? {};
    expect([x, y, width, height]).toEqual(box);
  });

  // The box whose handle is held moves in the picture with the pointer
  // while the picture is scrolled, see getHeldBox(): a scroll by (2, 3)
  // moves the pointer, which stays where it is on the screen, by as much in
  // the picture, and the box with it. Windows 95 does this for a scroll
  // down; the numbers here are a model of that rule.
  test.each<[string, Point, [number, number][], number[]]>([
    [
      'without a scroll',
      { x: 1, y: 1 },
      [
        [5, 4],
        [6, 5],
        [7, 6],
      ],
      [1, 1, 6, 5],
    ],
    [
      'with a scroll on the way',
      { x: 3, y: 4 },
      [
        [5, 4],
        [6, 5],
        [9, 9],
      ],
      [3, 4, 6, 5],
    ],
  ])(
    'keeps the box on the screen while the picture is scrolled: %s',
    (_name, scrolled, steps, box) => {
      const stage = createSelectedStage();
      const element = stage.drawingContext.element as unknown as {
        scrollPosition: Point;
      };
      element.scrollPosition = { x: 1, y: 1 };
      const [press, move, end] = steps;
      const { tool, drawingContext } = stage;

      tool.onPointerDown(...press, drawingContext);
      tool.onPointerMove(...move, drawingContext);
      element.scrollPosition = scrolled;
      tool.onPointerMove(...end, drawingContext);
      const outline = drawingContext.selection?.outline;
      tool.onPointerUp(...end, drawingContext);

      const { x, y, width, height } = drawingContext.selection ?? {};
      expect([x, y, width, height]).toEqual(box);
      expect(outline).toEqual({
        x: box[0],
        y: box[1],
        width: box[2],
        height: box[3],
      });
    },
  );

  // At 400 %, a scroll by parts of a pixel of the picture moves the box by
  // the scrolled distance rounded to whole pixels of the picture: (37, 53)
  // pixels of the screen are 9.25 by 13.25 pixels of the picture, so the box
  // moves by (9, 13). The box of the stage lies from (1, 1) to (3, 2); its
  // upper left handle takes hold at (3, 3) on the screen, its lower right
  // one at (17, 13). Here the upper left handle makes the box one column
  // narrower than without the scroll, which Windows 95 cannot show: it
  // scrolls by whole pixels of the picture.
  test.each<[string, Point, Point, Point, number[]]>([
    [
      'the upper left handle',
      { x: 0, y: 0 },
      { x: 3, y: 3 },
      { x: -9, y: -7 },
      [-3, -2, 7, 5],
    ],
    [
      'the upper left handle',
      { x: 37, y: 53 },
      { x: 3, y: 3 },
      { x: -9, y: -7 },
      [7, 11, 6, 5],
    ],
    [
      'the lower right handle',
      { x: 0, y: 0 },
      { x: 17, y: 13 },
      { x: 30, y: 25 },
      [1, 1, 6, 5],
    ],
    [
      'the lower right handle',
      { x: 37, y: 53 },
      { x: 17, y: 13 },
      { x: 30, y: 25 },
      [10, 14, 6, 5],
    ],
  ])(
    'moves the box at 400 %% by a scroll rounded to whole pixels: %s, scrolled by %o',
    (_handle, scrolled, press, end, box) => {
      const { tool, drawingContext, element } = createZoomedStage();

      tool.onPointerDown(...atPixel(press), drawingContext, undefined, press);
      // The pointer stays where it is on the screen while the picture is
      // scrolled, so it lies further in the picture by the scroll.
      element.scrollOffset = scrolled;
      const screen = { x: end.x + scrolled.x, y: end.y + scrolled.y };
      tool.onPointerMove(...atPixel(screen), drawingContext, undefined, screen);
      tool.onPointerUp(...atPixel(screen), drawingContext, undefined, screen);

      const { x, y, width, height } = drawingContext.selection ?? {};
      expect([x, y, width, height]).toEqual(box);
    },
  );

  // After a scroll by half a pixel of the picture at 400 %, the side of the
  // box that the handle does not move stays where it is while the pointer
  // moves on, one pixel of the screen at a time. Half a pixel rounds up: a
  // scroll by 2 pixels of the screen forwards moves the box by a pixel, one
  // by 2 pixels back does not move it. The stage's box lies from (1, 1) to
  // (3, 2); the handles in the middle of its sides take hold at (3, 8),
  // (17, 8), (10, 3) and (10, 13) on the screen.
  test.each<
    [
      string,
      Point,
      Point,
      Point,
      'x' | 'y' | 'right' | 'bottom',
      number,
      number[],
    ]
  >([
    [
      'right',
      { x: 17, y: 8 },
      { x: 2, y: 0 },
      { x: 1, y: 0 },
      'x',
      2,
      [2, 1, 4, 2],
    ],
    [
      'left',
      { x: 3, y: 8 },
      { x: 2, y: 0 },
      { x: -1, y: 0 },
      'right',
      5,
      [-1, 1, 6, 2],
    ],
    [
      'bottom',
      { x: 10, y: 13 },
      { x: 0, y: 2 },
      { x: 0, y: 1 },
      'y',
      2,
      [1, 2, 3, 3],
    ],
    [
      'top',
      { x: 10, y: 3 },
      { x: 0, y: 2 },
      { x: 0, y: -1 },
      'bottom',
      4,
      [1, -1, 3, 5],
    ],
    [
      'right, scrolled back',
      { x: 17, y: 8 },
      { x: -2, y: 0 },
      { x: 1, y: 0 },
      'x',
      1,
      [1, 1, 4, 2],
    ],
    [
      'bottom, scrolled back',
      { x: 10, y: 13 },
      { x: 0, y: -2 },
      { x: 0, y: 1 },
      'y',
      1,
      [1, 1, 3, 3],
    ],
  ])(
    'keeps the other side of the box while the %s handle is held after a scroll by half a pixel',
    (_handle, press, scroll, direction, side, place, box) => {
      const { tool, drawingContext, element } = createZoomedStage();
      element.scrollOffset = { x: 10, y: 10 };

      tool.onPointerDown(...atPixel(press), drawingContext, undefined, press);
      element.scrollOffset = { x: 10 + scroll.x, y: 10 + scroll.y };
      const sides: number[] = [];
      let screen = press;
      for (let step = 1; step <= 8; step++) {
        screen = {
          x: press.x + scroll.x + direction.x * step,
          y: press.y + scroll.y + direction.y * step,
        };
        tool.onPointerMove(
          ...atPixel(screen),
          drawingContext,
          undefined,
          screen,
        );
        const {
          x = NaN,
          y = NaN,
          width = NaN,
          height = NaN,
        } = drawingContext.selection?.outline ?? {};
        sides.push({ x, y, right: x + width, bottom: y + height }[side]);
      }
      tool.onPointerUp(...atPixel(screen), drawingContext, undefined, screen);

      expect(sides).toEqual(Array(8).fill(place));
      const { x, y, width, height } = drawingContext.selection ?? {};
      expect([x, y, width, height]).toEqual(box);
    },
  );

  test('stretches a box that floats already as it is', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [3, 2],
    ]);

    // The box lies from (2, 2) to (4, 3) now.
    dragAlong(stage, [
      [6, 3],
      [8, 3],
    ]);
    letGo(stage);

    // The first move has lifted the box, the second drag lifts nothing.
    expect(stage.calls).toEqual(['commit']);
    expect(stage.picture.rows).toEqual([
      '........',
      '.bbb....',
      '.brrgg..',
      '....##..',
      '........',
    ]);
  });

  // The handle takes hold two pixels after the box as well, where the
  // pointer's column is not the first one after the box. Measured in
  // Windows 95: a click on a handle lifts the box, and the picture stays as
  // it was.
  test('does not stretch at a release in the pixel of the press', () => {
    const { tool, picture, drawingContext } = createSelectedStage();

    tool.onPointerDown(5, 2, drawingContext, undefined, { x: 5.2, y: 2.5 });
    tool.onPointerMove(5, 2, drawingContext, undefined, { x: 5.8, y: 2.1 });
    tool.onPointerUp(5, 2, drawingContext, undefined, { x: 5.9, y: 2.9 });

    expect(drawingContext.selection).toMatchObject({ x: 1, width: 3 });
    expect(drawingContext.selection?.outline).toBeUndefined();
    // Measured in Windows 95 Paint: the box is lifted with its hole, which
    // its pixels cover while it floats.
    expect(tool.isDrawing(drawingContext)).toBe(true);
    expect(picture.rows[1]).toBe('.bbb....');
    expect(picture.rows[2]).toBe('.bbb....');
  });

  // Measured in Windows 95 at 400 %: the handles take hold in pixels of the
  // screen, and the pointer's pixel of the picture counts.
  test('takes the handles in pixels of the screen', () => {
    const { tool, drawingContext } = createSelectedStage();
    drawingContext.magnifierSize = 4;

    // The line of the frame is at x = 17 on the screen, two pixels after
    // the box, which ends at 15. That is the pixel (4, 2) of the picture.
    tool.onPointerDown(4, 2, drawingContext, undefined, { x: 17, y: 8 });
    tool.onPointerMove(6, 2, drawingContext, undefined, { x: 25, y: 8 });
    tool.onPointerUp(6, 2, drawingContext, undefined, { x: 25, y: 8 });

    expect(drawingContext.selection).toMatchObject({ x: 1, width: 5 });
  });

  test('keeps the pointer of the handle while it is dragged', () => {
    const { tool, drawingContext } = createSelectedStage();

    tool.onPointerDown(5, 2, drawingContext);
    tool.onPointerMove(7, 4, drawingContext);

    expect(tool.getCursor(7, 4, drawingContext)).toBe(POINTERS.leftRight);
  });

  // Without the position on the screen, the pixel of the picture is all
  // there is to tell whether the pointer has moved.
  test('stretches nothing at a click on a handle that tells no position on the screen', () => {
    const { tool, drawingContext } = createSelectedStage();

    tool.onPointerDown(5, 2, drawingContext);
    tool.onPointerMove(5, 2, drawingContext);
    tool.onPointerUp(5, 2, drawingContext);

    expect(drawingContext.selection).toMatchObject({ x: 1, width: 3 });
    expect(drawingContext.selection?.outline).toBeUndefined();
  });

  // Measured in Windows 95: the other mouse button or Esc take back the
  // drag of a handle alone.
  test('takes back the drag of a handle when it is cancelled', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [3, 2],
    ]);
    stage.tool.onPointerDown(6, 3, stage.drawingContext);
    stage.tool.onPointerMove(7, 3, stage.drawingContext);

    // The canvas leaves the picture and the floating box alone.
    expect(stage.tool.onDragCancel(stage.drawingContext, 'escape')).toBe(true);

    // Only the first move has recorded a step, as it has lifted the box.
    expect(stage.calls).toEqual(['commit']);
    expect(stage.drawingContext.selection).toMatchObject({
      x: 2,
      y: 2,
      width: 3,
      outline: undefined,
    });
    expect(stage.drawingContext.selection?.pixels).toBeTruthy();
    expect(stage.events.area).toBeFalsy();
    expect(stage.tool.getCursor(9, 3, stage.drawingContext)).toBeUndefined();
  });

  test.each<[string, [number, number]]>([
    ['a move of the box', [2, 1]],
    ['a new box', [7, 4]],
  ])('leaves it to the canvas to cancel %s', (_drag, press) => {
    const { tool, drawingContext } = createSelectedStage();
    tool.onPointerDown(...press, drawingContext);
    tool.onPointerMove(6, 3, drawingContext);

    expect(tool.onDragCancel(drawingContext, 'escape')).toBe(false);
  });

  // A press on a handle is not a press next to the box.
  test('does not let go of a floating box when a handle is pressed', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [3, 2],
    ]);

    stage.tool.onPointerDown(6, 3, stage.drawingContext);

    // The step of the move's lift, and none for the press.
    expect(stage.calls).toEqual(['commit']);
    expect(stage.drawingContext.selection?.pixels).toBeTruthy();
  });
});

describe('SelectTool with the right button', () => {
  // Measured in Windows 95: outside of a box the right button selects like
  // the left one, and the menu opens with the release where the pointer is,
  // also after a click without a move, which selects nothing.
  test.each<[string, [number, number], [number, number], Selection | null]>([
    ['a drag', [4, 0], [6, 3], { x: 4, y: 0, width: 3, height: 4 }],
    ['a click', [6, 3], [6, 3], null],
  ])(
    'selects with %s and opens the menu with the release',
    (_drag, from, to, box) => {
      const { tool, events, drawingContext } = createMoveStage(
        new Array<string>(5).fill('........'),
      );

      tool.onPointerDown(...from, drawingContext, rightButtonColor);
      tool.onPointerMove(...to, drawingContext);
      expect(events['selection-menu']).toBeUndefined();
      tool.onPointerUp(...to, drawingContext);

      expect(drawingContext.selection).toEqual(box);
      expect(events['selection-menu']).toEqual({
        point: { x: to[0], y: to[1] },
        onPress: false,
      });
    },
  );

  // Measured in Windows 95: inside of the box the menu opens with the press,
  // and the right button does not move the box.
  test('opens the menu with a press inside of the box and does not move it', () => {
    const { tool, picture, events, calls, drawingContext } =
      createSelectedStage();

    tool.onPointerDown(2, 1, drawingContext, rightButtonColor);
    expect(events['selection-menu']).toEqual({
      point: { x: 2, y: 1 },
      onPress: true,
    });
    tool.onPointerMove(6, 3, drawingContext);
    expect(tool.onPointerUp(6, 3, drawingContext)).toBe(false);

    expect(drawingContext.selection).toEqual({
      x: 1,
      y: 1,
      width: 3,
      height: 2,
    });
    expect(picture.rows[1]).toBe('.rg.....');
    expect(calls).toEqual([]);
  });

  // Measured in Windows 95: on a handle of the frame the right button
  // stretches nothing and opens no menu.
  test('does nothing on a handle of the frame', () => {
    const { tool, events, drawingContext } = createSelectedStage();

    tool.onPointerDown(5, 2, drawingContext, rightButtonColor);
    tool.onPointerMove(7, 4, drawingContext);
    tool.onPointerUp(7, 4, drawingContext);

    expect(drawingContext.selection).toEqual({
      x: 1,
      y: 1,
      width: 3,
      height: 2,
    });
    expect(events['selection-menu']).toBeUndefined();
  });

  // Measured in Windows 95: the other button pressed while the menu is open
  // changes nothing. The canvas asks the tool to take the drag back.
  test('leaves the box alone when the press that opened the menu is cancelled', () => {
    const { tool, drawingContext } = createSelectedStage();
    tool.onPointerDown(2, 1, drawingContext, rightButtonColor);

    expect(tool.onDragCancel(drawingContext, 'escape')).toBe(true);
    expect(drawingContext.selection).toEqual({
      x: 1,
      y: 1,
      width: 3,
      height: 2,
    });
  });

  test('opens no menu after a drag of the left button', () => {
    const { events } = createSelectedStage();

    expect(events['selection-menu']).toBeUndefined();
  });
});
