import { History } from '../helpers/history';
import { RedoAction } from '../menus/edit/redo';
import { UndoAction } from '../menus/edit/undo';
import type { DrawingContext } from '../models/drawing-context';
import type { Tool, ToolColor } from '../models/tool';
import { Picture } from '../testing/picture';
import { fillStyles } from '../testing/win95-shapes';
import { Airbrush } from './airbrush';
import { BrushTool } from './brush';
import { CurveTool } from './curve';
import { EllipseTool } from './ellipse';
import { EraserTool } from './eraser';
import { FillTool } from './fill';
import { LineTool } from './line';
import { PencilTool } from './pencil';
import { PickTool } from './pick';
import { PolygonTool } from './polygon';
import { RectangleTool } from './rectangle';
import { RoundedRectangleTool } from './rounded-rectangle';

/**
 * The picture of the scenes: a black area of 16 by 10 pixels on white, as
 * the black area of the scenes in Windows 95 Paint, up to the right edge,
 * and a black pixel of its own below it. The marks A, B and C go into the
 * first row.
 */
const area = [
  ...Array<string>(3).fill('.'.repeat(24)),
  ...Array<string>(10).fill(`${'.'.repeat(8)}${'#'.repeat(16)}`),
  `${'.'.repeat(22)}#.`,
  '.'.repeat(24),
];
const marks: Record<string, number> = { A: 0, B: 2, C: 4 };

const tools: Record<string, new (now: () => number) => Tool> = {
  Pencil: PencilTool,
  Brush: BrushTool,
  Eraser: EraserTool,
  Airbrush,
  Fill: FillTool,
  Line: LineTool,
  Curve: CurveTool,
  Polygon: PolygonTool,
  Rectangle: RectangleTool,
  Ellipse: EllipseTool,
  RoundedRectangle: RoundedRectangleTool,
  Pick: PickTool,
};

/**
 * A picture with the black area as its first step, which cannot be undone,
 * and with the given marks drawn after it as steps of their own.
 */
class Scene {
  readonly picture = new Picture(area);
  readonly drawingContext = {
    canvas: this.picture,
    context: this.picture,
    previewCanvas: {},
    previewContext: new Picture(area.map((row) => row.replace(/./g, ' '))),
    element: { dispatchEvent: () => true },
    tool: { instance: undefined as Tool | undefined },
    fillStyle: fillStyles.outline,
    lineWidth: 1,
    magnifierSize: 1,
    shiftKey: false,
    blackAndWhite: false,
    text: { active: false },
    document: { dirty: false },
    colors: { primary: '#000000', secondary: '#ffffff' },
    pencilSize: 1,
    brush: { type: 'circle', size: 4 },
    eraserSize: 4,
    airbrushSize: 9,
    previewColor: null,
    selection: null,
  } as unknown as DrawingContext;
  /**
   * The time for the Polygon tool: two presses at the same time are a
   * double click.
   */
  time = 0;

  constructor(drawn: string[]) {
    const history = new History(this.drawingContext);
    this.drawingContext.history = history;
    history.commit();
    for (const name of drawn) {
      this.picture.fillStyle = '#000000';
      this.picture.fillRect(marks[name], 0, 1, 1);
      history.commit();
    }
    this.drawingContext.document.dirty = false;
  }

  /**
   * Runs Undo or Repeat while its entry in the Edit menu is enabled, and
   * returns whether it was.
   */
  run(command: string): boolean {
    const action = command === 'Ctrl+Z' ? new UndoAction() : new RedoAction();
    const isEnabled = action.canExecute(this.drawingContext);
    if (isEnabled) {
      action.execute(this.drawingContext);
    }
    return isEnabled;
  }

  /**
   * Returns the marks the picture shows, "-" for none, with "+changed" if
   * any other pixel is not as in the black area.
   */
  describe(): string {
    const rows = this.picture.rows;
    const shown = Object.keys(marks).filter(
      (name) => rows[0][marks[name]] === '#',
    );
    const withoutMarks = [rows[0].replace(/#/g, '.'), ...rows.slice(1)];
    const isChanged = withoutMarks.some((row, y) => row !== area[y]);
    return `${shown.join('') || '-'}${isChanged ? ' +changed' : ''}`;
  }

  /**
   * Runs the presses of a row, one after the other: "<tool> [right]
   * [shift] [wide|width<n>] <x>,<y>[-<x>,<y>...]", where "right" presses
   * the right button, "wide" takes the line width 3 and "width<n>" the
   * line width n, the points after the first are
   * where the pointer moves to, the last where it is released, and "later"
   * lets a second pass before the next press.
   */
  act(action: string): void {
    for (const part of action.split(' then ')) {
      if (part === 'later') {
        this.time += 1000;
      } else {
        this.press(part);
      }
    }
  }

  /**
   * Presses, moves and releases as the canvas does, and records the step as
   * the canvas does: if the tool says so, or if the picture has changed.
   */
  private press(action: string): void {
    const words = action.split(' ');
    const [from, ...path] = (words.pop() ?? '')
      .split('-')
      .map((point) => point.split(',').map(Number) as [number, number]);
    const to = path.at(-1) ?? from;
    const { drawingContext } = this;
    drawingContext.shiftKey = words.includes('shift');
    const width = words.find((word) => word.startsWith('width')) ?? 'width1';
    drawingContext.lineWidth = words.includes('wide')
      ? 3
      : Number(width.slice('width'.length));
    const Kind = tools[words[0]];
    const { instance } = drawingContext.tool;
    const tool =
      instance instanceof Kind ? instance : new Kind(() => this.time);
    drawingContext.tool.instance = tool;
    const isRight = words.includes('right');
    const color: ToolColor = {
      stroke: isRight
        ? { key: 'secondary', value: '#ffffff' }
        : { key: 'primary', value: '#000000' },
      fill: {
        key: 'secondary',
        value: words.includes('black') ? '#000000' : '#ffffff',
      },
    };
    if (words.includes('filled')) {
      drawingContext.fillStyle = fillStyles.filled;
    } else if (words.includes('solid')) {
      drawingContext.fillStyle = fillStyles.solid;
    }
    tool.onPointerDown?.(...from, drawingContext, color);
    for (const point of path) {
      tool.onPointerMove?.(...point, drawingContext, color);
    }
    if (words.includes('held')) {
      jest.advanceTimersByTime(1000);
    }
    const answer = tool.onPointerUp?.(...to, drawingContext, color);
    if (answer) {
      drawingContext.history?.commit();
    } else if (answer !== false) {
      drawingContext.history?.commitIfChanged();
    }
  }
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

/**
 * Runs the press of a row after the marks A, B and C and Ctrl+Z, and
 * compares what follows with the row.
 */
function expectAfterMarks(row: string): void {
  const [action] = row.split(': ');
  const scene = new Scene(['A', 'B', 'C']);
  scene.run('Ctrl+Z');

  scene.act(action);

  const result = [scene.describe()];
  result.push(
    `Repeat ${new RedoAction().canExecute(scene.drawingContext) ? 'enabled' : 'grey'}`,
  );
  const undos = [1, 2, 3].map(() =>
    scene.run('Ctrl+Z') ? `Ctrl+Z = ${scene.describe()}` : 'Ctrl+Z = grey',
  );
  const { dirty } = scene.drawingContext.document;
  const flag = dirty ? 'changed' : 'not changed';
  expect(`${action}: ${result.join('; ')}; ${undos.join(', ')}; ${flag}`).toBe(
    row,
  );
}

describe('a press that changes no pixel', () => {
  // Measured in Windows 95 Paint, every scene twice with the same result:
  // marks A, B and C drawn over the black area, Ctrl+Z (C undone, Repeat
  // enabled), then the press; what shows and the Edit menu after it, then
  // Ctrl+Z three times. "Ctrl+Z = AB" after a press that shows AB is the
  // step that changes nothing. Paint compares no pixels: every completed
  // press of a drawing tool in the picture is a step. Last, whether File >
  // New then asks to save the picture, which was saved before the press:
  // Undo and Repeat neither mark it changed nor take that back.
  test.each([
    'Pencil 10,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Pencil right 2,10: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Pencil 10,5-15,9: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    // The control: a stroke on the white.
    'Pencil 1,14-6,14: AB +changed; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Brush 14,8: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Brush 10,5-15,9: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Brush right 2,10: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Eraser 2,10: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Eraser 2,10-4,10: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Eraser right 2,10-4,10: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Airbrush 14,8: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Airbrush held 14,8: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Fill 10,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Fill 22,13: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Fill right 2,10: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Line 10,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    // The control: a click on the white draws one pixel.
    'Line 2,10: AB +changed; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Line 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Line shift 9,4-18,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Curve 9,4-18,4 then Curve 13,9 then Curve 11,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Polygon 9,4-18,4 then later then Polygon 18,11 then later then Polygon 9,11 then Polygon 9,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Rectangle 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Rectangle filled black 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Rectangle solid black 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Ellipse 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Ellipse filled black 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Ellipse solid black 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'RoundedRectangle 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'RoundedRectangle filled black 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'RoundedRectangle solid black 9,4-18,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    // No step: a single click of a box shape draws nothing, and Pick Color
    // draws nothing at all.
    'Rectangle 2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Pick 10,5: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; not changed',
  ])('%s', expectAfterMarks);

  test.each([
    // A press released outside of the picture is a step as well, also
    // when it changes no pixel: along black to the right and below.
    'Pencil 10,5-30,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Pencil 10,5-10,30: AB +changed; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Brush 10,5-30,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Airbrush 14,8-30,8: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Line 10,5-30,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Eraser 2,9-2,30: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Fill 10,5-30,5: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    // The control: the right button fills at the press.
    'Fill right 10,5-30,5: AB +changed; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Rectangle 9,4-30,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Rectangle filled black 9,4-30,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Rectangle solid black 9,4-30,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'Ellipse 9,4-30,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
    'RoundedRectangle 9,4-30,11: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -; changed',
  ])('%s', expectAfterMarks);

  test.each([
    // A box shape without width or without height draws nothing and is no
    // step, as a single click.
    'Rectangle 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle 2,6-6,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle filled 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle solid 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle wide 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle wide 2,6-6,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle shift 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle shift filled 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Rectangle 2,6-5,9-2,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Ellipse 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Ellipse 2,6-6,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Ellipse solid 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'Ellipse 2,6-5,9-2,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'RoundedRectangle 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'RoundedRectangle shift 2,6-2,10: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
    'RoundedRectangle 2,6-5,9-2,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
  ])('%s', expectAfterMarks);
});

describe('a press that changes no pixel, not measured', () => {
  // Built as measured for the Rectangle: a drag without height of the
  // other two box shapes in a filled style.
  test.each([
    'RoundedRectangle filled 2,6-6,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = grey; changed',
  ])('%s', expectAfterMarks);
});

describe('a press on a new picture', () => {
  // Measured in Windows 95 Paint: File > New, nothing drawn, the press,
  // the Edit menu, then Ctrl+N: does it ask whether to save the picture?
  // A box shape without width or without height is no step, but the
  // picture counts as changed.
  test.each([
    'Pencil 2,10: Undo enabled; changed',
    'Pencil right 2,10: Undo enabled; changed',
    'Eraser 2,10: Undo enabled; changed',
    'Fill right 2,10: Undo enabled; changed',
    'Rectangle 2,10: Undo grey; changed',
    'Ellipse 2,10: Undo grey; changed',
    'RoundedRectangle 2,10: Undo grey; changed',
    'Rectangle width2 2,6-6,6: Undo grey; changed',
    'Rectangle width4 2,6-6,6: Undo grey; changed',
    'Rectangle width5 2,6-6,6: Undo grey; changed',
    'Pick 10,5: Undo grey; not changed',
  ])('%s', (row) => {
    const [action] = row.split(': ');
    const scene = new Scene([]);

    scene.act(action);

    const undo = new UndoAction().canExecute(scene.drawingContext);
    const { dirty } = scene.drawingContext.document;
    expect(
      `${action}: Undo ${undo ? 'enabled' : 'grey'}; ${dirty ? 'changed' : 'not changed'}`,
    ).toBe(row);
  });
});
