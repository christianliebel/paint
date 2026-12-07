import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DrawingContext } from '../models/drawing-context';
import type { Selection } from '../models/selection';
import { palette, Picture } from '../testing/picture';
import { ToolStage } from '../testing/win95-shapes';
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
 * has recorded, "revert" for going back to the last step.
 */
interface MoveStage {
  tool: SelectTool;
  picture: Picture;
  preview: Picture;
  calls: string[];
  drawingContext: DrawingContext;
}

function createMoveStage(rows: string[], secondary = palette['.']): MoveStage {
  const picture = new Picture(rows);
  const preview = new Picture(rows.map((row) => ' '.repeat(row.length)));
  // The outline of a box that is being selected is not looked at here.
  Object.assign(preview, { setLineDash: jest.fn(), strokeRect: jest.fn() });
  const calls: string[] = [];
  const drawingContext = {
    canvas: picture,
    context: picture,
    previewContext: preview,
    colors: { primary: palette['#'], secondary },
    drawOpaque: true,
    selection: null,
    ctrlKey: false,
    shiftKey: false,
    history: {
      commit: () => calls.push('commit'),
      revert: () => calls.push('revert'),
    },
    element: { dispatchEvent: () => true },
  } as unknown as DrawingContext;
  return { tool: new SelectTool(), picture, preview, calls, drawingContext };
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
 * Reads the moves of the fixture. The rows of a picture are separated by
 * "/"; a row lists its runs of pixels as "<count><symbol>", without the
 * count for a single pixel.
 */
function readMoves(): Win95Move[] {
  const parseRows = (rows: string): string[] =>
    rows.split('/').map((row) => {
      let pixels = '';
      let count = '';
      for (const character of row) {
        if (character >= '0' && character <= '9') {
          count += character;
        } else {
          pixels += character.repeat(Number(count || 1));
          count = '';
        }
      }
      return pixels;
    });

  return readFileSync(
    join(__dirname, '__fixtures__', 'win95-select-moves.txt'),
    'utf8',
  )
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [option, secondary, key, box, positions, before, after] =
        line.split(' ');
      return [
        option,
        secondary,
        key,
        box,
        positions,
        parseRows(before),
        parseRows(after),
      ];
    });
}

describe('SelectTool with a selected box', () => {
  test.each(readMoves())(
    'moves the box like Windows 95: %s, secondary color %s, key %s, box at %s, moved to %s',
    (option, secondary, key, box, positions, before, after) => {
      const stage = createMoveStage(before, palette[secondary]);
      const { drawingContext, picture } = stage;
      drawingContext.drawOpaque = option === 'opaque';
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
      // A click next to the box lets go of it.
      dragAlong(stage, [[0, 0]]);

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
    dragAlong(stage, [[0, 0]]);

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
      100.9,
      false,
    ],
    ['moves to the next pixel of the screen', 101, true],
  ])('lifts the box only if the pointer %s', (_move, screenX, isLifted) => {
    const { tool, drawingContext } = createSelectedStage();

    tool.onPointerDown(2, 1, drawingContext, undefined, { x: 100.2, y: 50.5 });
    tool.onPointerMove(2, 1, drawingContext, undefined, {
      x: screenX,
      y: 50.1,
    });

    expect(!!drawingContext.selection?.pixels).toBe(isLifted);
    expect(!!drawingContext.selection?.moving).toBe(isLifted);
  });

  // The canvas passes on only some of the moves of the pointer.
  test.each<[string, number, boolean]>([
    ['in the pixel of the screen it was pressed in', 100.9, false],
    ['in the next pixel of the screen', 101, true],
  ])(
    'lifts the box at a release without a move before only %s',
    (_place, screenX, isLifted) => {
      const { tool, drawingContext } = createSelectedStage();

      tool.onPointerDown(2, 1, drawingContext, undefined, { x: 100.2, y: 50 });
      tool.onPointerUp(2, 1, drawingContext, undefined, { x: screenX, y: 50 });

      expect(!!drawingContext.selection?.pixels).toBe(isLifted);
      expect(drawingContext.selection).toMatchObject({ x: 1, y: 1 });
    },
  );

  test('follows the pointer back into the pixel it was pressed in', () => {
    const { tool, drawingContext } = createSelectedStage();
    tool.onPointerDown(2, 1, drawingContext, undefined, { x: 100, y: 50 });
    tool.onPointerMove(4, 1, drawingContext, undefined, { x: 102, y: 50 });

    tool.onPointerMove(2, 1, drawingContext, undefined, { x: 100, y: 50 });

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
    dragAlong(stage, [[0, 0]]);

    expect(stage.picture.rows.slice(3)).toEqual(['....rg..', '.....#..']);
  });

  test('loses what lies outside of the picture when the box is let go', () => {
    const stage = createSelectedStage();
    dragAlong(stage, [
      [2, 1],
      [8, 4],
    ]);

    dragAlong(stage, [[0, 0]]);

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
    expect(stage.calls).toEqual([]);

    stage.tool.onPointerDown(0, 0, stage.drawingContext);
    expect(stage.calls).toEqual(['commit']);

    // The canvas records nothing for the release of the move. For the other
    // one it records a step if the picture has changed, which it has not.
    releases.push(stage.tool.onPointerUp(0, 0, stage.drawingContext));
    expect(releases).toEqual([false, undefined]);
    expect(stage.drawingContext.selection).toBeNull();
  });

  test('records no step for a box that was not moved', () => {
    const stage = createSelectedStage();

    dragAlong(stage, [[0, 0]]);

    expect(stage.calls).toEqual([]);
    expect(stage.drawingContext.selection).toBeNull();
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

    expect(stage.calls).toEqual(['revert']);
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

  test.each<[string, [number, number], string | undefined]>([
    ['inside of the box', [3, 2], 'move'],
    ['next to the box', [4, 2], undefined],
    ['above the box', [2, 0], undefined],
  ])('shows the pointer %s', (_place, position, cursor) => {
    const { tool, drawingContext } = createSelectedStage();

    expect(tool.getCursor(...position, drawingContext)).toBe(cursor);
  });
});
