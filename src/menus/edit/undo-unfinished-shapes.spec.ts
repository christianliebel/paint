import { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { Tool, ToolColor } from '../../models/tool';
import { Picture } from '../../testing/picture';
import { fillStyles } from '../../testing/win95-shapes';
import { cancelDrawing, finishDrawing } from '../../helpers/finish-drawing';
import { cancelDrag } from '../../helpers/cancel-drag';
import { CurveTool } from '../../tools/curve';
import { FillTool } from '../../tools/fill';
import { LineTool } from '../../tools/line';
import { PencilTool } from '../../tools/pencil';
import { PickTool } from '../../tools/pick';
import { PolygonTool } from '../../tools/polygon';
import { SelectTool } from '../../tools/select';
import { BrushTool } from '../../tools/brush';
import { EllipseTool } from '../../tools/ellipse';
import { EraserTool } from '../../tools/eraser';
import { RectangleTool } from '../../tools/rectangle';
import { RoundedRectangleTool } from '../../tools/rounded-rectangle';
import { ClearImageAction } from '../image/clear-image';
import { ClearSelectionAction } from './clear-selection';
import { RedoAction } from './redo';
import { UndoAction } from './undo';

// Primary black and secondary red, as in the scenes of the fill styles.
const black: ToolColor = {
  stroke: { key: 'primary', value: '#000000' },
  fill: { key: 'secondary', value: '#ff0000' },
};

const blank = Array<string>(10).fill('............');

/**
 * The marks A, B, C and D: one pixel each in the first row.
 */
const marks: Record<string, number> = { A: 0, B: 2, C: 4, D: 6 };

/**
 * The polygon of the scenes: a first side dragged from (2, 3) to (9, 3),
 * then a click at (9, 8); with one side, only the drag.
 */
const firstSide: [[number, number], [number, number]] = [
  [2, 3],
  [9, 3],
];
const corner: [number, number] = [9, 8];

/**
 * A new picture with the Polygon tool or the Curve tool, as after File >
 * New: one step that cannot be undone. The commands run only while their
 * entry in the Edit menu is enabled, as the application's keys and menus
 * do.
 */
class Scene {
  readonly picture = new Picture(blank);
  readonly preview = new Picture(blank.map((row) => row.replace(/\./g, ' ')));
  readonly element = { dispatchEvent: () => true, isPointerOverPicture: false };
  readonly drawingContext = {
    canvas: this.picture,
    context: this.picture,
    previewCanvas: {},
    previewContext: this.preview,
    element: this.element,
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
    brush: { type: 'circle', size: 1 },
    eraserSize: 4,
    previewColor: null,
    selection: null,
    boxPress: { shift: false },
    lastLift: {},
  } as unknown as DrawingContext;
  private time = 0;
  /**
   * Whether pixels are left in the picture that are no step.
   */
  private isLeft = false;

  constructor() {
    const history = new History(this.drawingContext);
    this.drawingContext.history = history;
    history.commit();
    const leavePixels = history.leavePixels.bind(history);
    history.leavePixels = (blocks, fillStyle): void => {
      this.isLeft = true;
      leavePixels(blocks, fillStyle);
    };
    const wipeLeftPixels = history.wipeLeftPixels.bind(history);
    history.wipeLeftPixels = (...args): boolean => {
      this.isLeft = false;
      return wipeLeftPixels(...args);
    };
  }

  get tool(): Tool | undefined {
    return this.drawingContext.tool.instance;
  }

  /**
   * Draws a mark as a step of its own, as a stroke of the Pencil.
   */
  mark(name: string): void {
    this.picture.fillStyle = '#000000';
    this.picture.fillRect(marks[name], 0, 1, 1);
    this.drawingContext.history?.commit();
  }

  run(command: string): void {
    const action = command === 'Ctrl+Z' ? new UndoAction() : new RedoAction();
    if (action.canExecute(this.drawingContext)) {
      action.execute(this.drawingContext);
    }
  }

  /**
   * Draws the given shape and leaves it open: a polygon of two sides or of
   * one side, the line of a curve, or a curve after its first bend.
   */
  draw(shape: string): void {
    this.drawingContext.tool.instance = shape.endsWith('curve')
      ? new CurveTool()
      : new PolygonTool(() => this.time);
    this.drag(...firstSide);
    if (shape === 'bent curve') {
      this.drag([5, 6], [5, 7]);
    }
    if (shape === 'polygon') {
      this.time += 1000;
      this.drag(corner, corner);
    }
  }

  drag(from: [number, number], to: [number, number]): void {
    const { tool, drawingContext } = this;
    tool?.onPointerDown?.(...from, drawingContext, black);
    tool?.onPointerMove?.(...to, drawingContext, black);
    if (tool?.onPointerUp?.(...to, drawingContext, black)) {
      // As the canvas does, with the part of the picture the step changed.
      drawingContext.history?.commit(tool.getStepBox?.());
    }
  }

  /**
   * Tells what shows: the marks in the picture, then the shape: "closed" if
   * the polygon is closed in the picture, "open" if it is drawn above the
   * picture and still open, "shown" if only its sides are in the picture.
   */
  describe(closed: string[]): string {
    const [first, ...rest] = this.picture.rows;
    const shown = Object.keys(marks).filter(
      (name) => first[marks[name]] === '#',
    );
    let shape = '';
    if (this.isLeft && rest.some((row) => row.includes('#'))) {
      shape = ' shown';
    } else if (
      rest.join() === closed.join() &&
      closed.join() !== rest.map(() => '............').join()
    ) {
      shape = ' closed';
    } else if (this.preview.rows.some((row) => row.trim())) {
      shape = ' open';
    }
    return (shown.join('') || '-') + shape;
  }
}

/**
 * Returns the rows below the marks of the given shape closed, as a double
 * click closes a polygon.
 */
function closeShape(shape: string): string[] {
  const scene = new Scene();
  scene.draw(shape);
  scene.tool?.onFinish?.(scene.drawingContext);
  return scene.picture.rows.slice(1);
}

describe('Undo and Repeat with an open polygon or curve', () => {
  // Measured in Windows 95 Paint, every scene twice with the same result:
  // marks A, B, C (and D) drawn as steps after File > New, then the steps
  // before the shape, the shape left open, then the keys one after the
  // other with what shows after each. "over" and "off" are where the
  // pointer is at the keys: over the picture or off it. "shown" is a
  // polygon whose sides are left in the picture, but as no step.
  test.each([
    'A1, over: ABC, Ctrl+Z, polygon; Ctrl+Z = A shown, F4 = AB shown, F4 = ABC shown, Ctrl+Z = AB shown, Ctrl+Z = A shown',
    'A1, off: ABC, Ctrl+Z, polygon; Ctrl+Z = AB, F4 = AB closed, F4 = AB closed, Ctrl+Z = AB, Ctrl+Z = A',
    'A2, over: ABC, Ctrl+Z, polygon; F4 = ABC shown, Ctrl+Z = AB shown, Ctrl+Z = A shown, F4 = AB shown',
    'A2, off: ABC, Ctrl+Z, polygon; F4 = AB closed, Ctrl+Z = AB, Ctrl+Z = A, F4 = AB',
    'A3, over: ABC, Ctrl+Z, curve; F4 = ABC, Ctrl+Z = AB, Ctrl+Z = A, F4 = AB',
    'A3, off: ABC, Ctrl+Z, curve; F4 = ABC, Ctrl+Z = AB, Ctrl+Z = A, F4 = AB',
    'A4, over: ABC, Ctrl+Z, bent curve; Ctrl+Z = A, F4 = AB, F4 = ABC, Ctrl+Z = AB',
    'A4, off: ABC, Ctrl+Z, bent curve; Ctrl+Z = A, F4 = AB, F4 = ABC, Ctrl+Z = AB',
    'A4 F4, over: ABC, Ctrl+Z, bent curve; F4 = ABC, Ctrl+Z = AB, Ctrl+Z = A, F4 = AB',
    'A4 F4, off: ABC, Ctrl+Z, bent curve; F4 = ABC, Ctrl+Z = AB, Ctrl+Z = A, F4 = AB',
    'B, over: ABC, side; Ctrl+Z = AB shown, F4 = ABC shown, Ctrl+Z = AB shown',
    'B, off: ABC, side; Ctrl+Z = ABC, F4 = ABC closed, Ctrl+Z = ABC',
    'C, over: ABCD, polygon; Ctrl+Z = ABC shown, Ctrl+Z = AB shown, Ctrl+Z = A shown, Ctrl+Z = A shown, F4 = AB shown, F4 = ABC shown, F4 = ABCD shown, F4 = ABCD shown',
    'C, off: ABCD, polygon; Ctrl+Z = ABCD, Ctrl+Z = ABC, Ctrl+Z = AB, Ctrl+Z = AB, F4 = ABC, F4 = ABCD, F4 = ABCD closed, F4 = ABCD closed',
    'f, over: ABC, polygon; F4 = ABC open, Ctrl+Z = AB shown, F4 = ABC shown',
    'f, off: ABC, polygon; F4 = ABC open, Ctrl+Z = ABC, F4 = ABC closed',
    'nothing to undo, off: polygon; Ctrl+Z = - open, F4 = - open',
  ])('%s', (row) => {
    const [setup, ...keys] = row.split('; ');
    const [name, steps] = setup.split(': ');
    const scene = new Scene();
    let shape = 'polygon';
    for (const step of steps.split(', ')) {
      if (step === 'Ctrl+Z') {
        scene.run(step);
      } else if (/^[A-D]+$/.test(step)) {
        [...step].forEach((mark) => scene.mark(mark));
      } else {
        shape = step;
        scene.draw(step);
      }
    }
    scene.element.isPointerOverPicture = name.endsWith('over');
    const closed = closeShape(shape);

    const shown = keys
      .join('; ')
      .split(', ')
      .map((key) => {
        const [command] = key.split(' = ');
        scene.run(command);
        return `${command} = ${scene.describe(closed)}`;
      });

    expect(`${setup}; ${shown.join(', ')}`).toBe(row);
  });

  // Measured in Windows 95 Paint: the Edit menu's Undo and Repeat with an
  // open polygon or a curve after its first bend, before the key and after
  // it; the open shape greys neither entry.
  test.each([
    'polygon, ABC: Undo en, Repeat grey',
    'polygon, ABC, Ctrl+Z: Undo en, Repeat en',
    'bent curve, ABC, Ctrl+Z: Undo en, Repeat en; F4 = Undo en, Repeat grey',
    'bent curve, ABC, Ctrl+Z: Undo en, Repeat en; Ctrl+Z = Undo en, Repeat en',
  ])('%s', (row) => {
    const [setup, key] = row.split('; ');
    const [shape, ...steps] = setup.split(': ')[0].split(', ');
    const scene = new Scene();
    for (const step of steps) {
      if (step === 'Ctrl+Z') {
        scene.run(step);
      } else {
        [...step].forEach((mark) => scene.mark(mark));
      }
    }
    scene.draw(shape);
    const states = (): string =>
      [new UndoAction(), new RedoAction()]
        .map(
          (action, index) =>
            `${index ? 'Repeat' : 'Undo'} ${action.canExecute(scene.drawingContext) ? 'en' : 'grey'}`,
        )
        .join(', ');
    let shown = `${setup.split(': ')[0]}: ${states()}`;
    if (key) {
      const [command] = key.split(' = ');
      scene.run(command);
      shown += `; ${command} = ${states()}`;
    }

    expect(shown).toBe(row);
  });

  // Measured in Windows 95 Paint: the polygon closed by Undo and Repeat with
  // the pointer off the picture equals the double-clicked one pixel for
  // pixel, in all three fill styles (6 of 6).
  test.each(Object.keys(fillStyles))(
    'closes the polygon as a double click does: %s',
    (style) => {
      const scene = new Scene();
      scene.drawingContext.fillStyle = fillStyles[style];
      scene.mark('A');
      scene.draw('polygon');

      scene.run('Ctrl+Z');
      scene.run('F4');

      const closed = new Scene();
      closed.drawingContext.fillStyle = fillStyles[style];
      closed.mark('A');
      closed.draw('polygon');
      closed.drag(corner, corner);
      expect(scene.picture.rows).toEqual(closed.picture.rows);
      expect(scene.picture.rows.slice(1)).not.toEqual(blank.slice(1));
    },
  );

  // Measured in Windows 95 Paint: the next click with the Polygon tool wipes
  // the sides that Undo left on the screen and draws nothing.
  test('wipes the sides left on the screen with the next click', () => {
    const scene = new Scene();
    scene.mark('A');
    scene.draw('polygon');
    scene.element.isPointerOverPicture = true;
    scene.run('Ctrl+Z');

    scene.drag([5, 6], [5, 6]);

    expect(scene.describe(closeShape('polygon'))).toBe('-');
    expect(scene.picture.rows).toEqual(blank);
  });
});

describe('the sides of a polygon left by Undo', () => {
  /**
   * The pixels of the sides that Undo leaves: the top side and the right
   * one, without the end pixel at the last corner (9, 8).
   */
  const sides = [
    ...Array.from({ length: 8 }, (_, index) => [2 + index, 3]),
    ...Array.from({ length: 4 }, (_, index) => [9, 4 + index]),
  ];
  const tools: Record<string, new () => Tool> = {
    Pencil: PencilTool,
    Fill: FillTool,
    Pick: PickTool,
    Line: LineTool,
    Polygon: PolygonTool,
    Select: SelectTool,
    Curve: CurveTool,
    Brush: BrushTool,
    Eraser: EraserTool,
    Rectangle: RectangleTool,
    Ellipse: EllipseTool,
    RoundedRectangle: RoundedRectangleTool,
  };

  /**
   * Returns a scene as measured: marks A, B and C, the polygon left open,
   * and Ctrl+Z with the pointer over the picture: C is gone, the sides stay.
   */
  function leaveSides(lineWidth = 1): Scene {
    const scene = new Scene();
    scene.drawingContext.lineWidth = lineWidth;
    // The frame of a box of the Select tool shows above the picture.
    Object.assign(scene.preview, {
      setLineDash: jest.fn(),
      strokeRect: jest.fn(),
    });
    ['A', 'B', 'C'].forEach((mark) => scene.mark(mark));
    scene.draw('polygon');
    scene.element.isPointerOverPicture = true;
    scene.run('Ctrl+Z');
    scene.element.isPointerOverPicture = false;
    return scene;
  }

  /**
   * Tells what the picture shows: the marks, then the sides: "sides" if
   * they are all black, "red sides" if they are all red, nothing if none of
   * them is black; then how many other pixels are black (#) or red (r).
   */
  function describe(scene: Scene): string {
    const rows = scene.picture.rows;
    const at = ([x, y]: number[]): string => rows[y][x];
    const shown = Object.keys(marks).filter(
      (name) => rows[0][marks[name]] === '#',
    );
    const sideColors = new Set(sides.map(at));
    let text = shown.join('') || '-';
    if (sideColors.size === 1 && sideColors.has('#')) {
      text += ' sides';
    } else if (sideColors.size === 1 && sideColors.has('r')) {
      text += ' red sides';
    } else if (sideColors.has('#')) {
      text += ' some sides';
    }
    const isOther = (x: number, y: number): boolean =>
      !(y === 0 && Object.values(marks).includes(x)) &&
      !sides.some(([sx, sy]) => sx === x && sy === y);
    for (const symbol of ['#', 'r']) {
      const count = rows.flatMap((row, y) =>
        [...row].filter((pixel, x) => pixel === symbol && isOther(x, y)),
      ).length;
      if (count) {
        text += ` +${count}${symbol}`;
      }
    }
    return text;
  }

  /**
   * Runs the action of a row: a click or a drag with a tool ("Pencil
   * 5,3", "Pencil 5,1-5,5", "Polygon right 5,6"), "double click", "choose
   * Pencil", "Esc" or "Clear Image". The release records a step as the
   * canvas does: if the tool says so, or if the picture has changed.
   */
  function act(scene: Scene, action: string): void {
    const { drawingContext } = scene;
    if (action.includes(' then ')) {
      action.split(' then ').forEach((part) => act(scene, part));
    } else if (action === 'Ctrl+Z' || action === 'F4') {
      scene.run(action);
    } else if (action === 'Esc') {
      cancelDrawing(drawingContext);
    } else if (action === 'Clear Image') {
      // As the key and the menu: grey while a box is selected.
      const clear = new ClearImageAction();
      if (clear.canExecute(drawingContext)) {
        clear.execute(drawingContext);
      }
    } else if (action === 'Select All') {
      drawingContext.tool.instance = new SelectTool();
      const { width, height } = scene.picture;
      drawingContext.selection = { x: 0, y: 0, width, height };
    } else if (action === 'Del' || action === 'Del red') {
      if (action === 'Del red') {
        drawingContext.colors.secondary = '#ff0000';
      }
      new ClearSelectionAction().execute(drawingContext);
    } else if (action.startsWith('choose ')) {
      finishDrawing(drawingContext);
      drawingContext.tool.instance = new tools[action.split(' ')[1]]();
    } else if (action === 'double click') {
      act(scene, 'Polygon 5,6');
      act(scene, 'Polygon 5,6');
    } else {
      press(drawingContext, action);
    }
  }

  /**
   * Clicks or drags with the tool of a row, see act().
   */
  function press(drawingContext: DrawingContext, action: string): void {
    const words = action.split(' ');
    const [from, to = from] = (words.pop() ?? '')
      .split('-')
      .map((point) => point.split(',').map(Number) as [number, number]);
    const button = words.includes('right') ? 'secondary' : 'primary';
    const value = words.includes('red') ? '#ff0000' : '#000000';
    // The frame of a box reaches a few pixels of the screen beyond it: at
    // 800 %, a click next to the box is away from it.
    drawingContext.magnifierSize = words[0] === 'Select' ? 8 : 1;
    // A tool that is chosen already keeps what it holds, such as a box.
    const Kind = tools[words[0]];
    const { instance } = drawingContext.tool;
    const tool = instance instanceof Kind ? instance : new Kind();
    drawingContext.tool.instance = tool;
    const color: ToolColor = {
      stroke: { key: button, value },
      fill: { key: 'secondary', value: '#ffffff' },
    };
    tool.onPointerDown?.(...from, drawingContext, color);
    tool.onPointerMove?.(...to, drawingContext, color);
    const hasChanged = tool.onPointerUp?.(...to, drawingContext, color);
    if (hasChanged) {
      drawingContext.history?.commit(tool.getStepBox?.());
    } else if (hasChanged !== false) {
      drawingContext.history?.commitIfChanged();
    }
  }

  // Measured in Windows 95 Paint, every scene twice with the same result:
  // after the action, what shows, then the Edit menu, then Ctrl+Z three
  // times and F4 three times with the pointer off the picture. Primary
  // red, as in the scenes of the Fill tool; the marks and the sides are
  // black.
  test.each([
    // A press of a drawing tool is a step also when it changes no pixel.
    'Pencil 5,3: AB sides; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = AB sides',
    'Pencil 5,4: AB sides +1#; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = AB sides +1#',
    'Pencil 5,1-5,5: AB sides +4#; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = AB sides +4#',
    'Fill red 5,3: AB red sides; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = AB red sides',
    'Fill red 5,6: AB sides +104r; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = AB sides +104r',
    'Pick 5,3: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Pick 5,6: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'choose Pencil: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Esc: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Clear Image: -; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = -',
    'Polygon right 5,6: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = AB',
    'double click: AB; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = AB',
    'Select 1,2-11,9: AB sides; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = -, F4 = A, F4 = AB, F4 = ABC',
    'Select 2,3-10,9 then Select 0,0: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = -, F4 = A, F4 = AB, F4 = ABC',
    'Select 3,5-6,8 then Select 0,9: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Select 0,2-4,3 then Select 0,9: AB some sides; Repeat enabled; Ctrl+Z = A some sides, Ctrl+Z = - some sides, Ctrl+Z = - some sides, F4 = A some sides, F4 = AB some sides, F4 = ABC some sides',
    'Select All then Del: -; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = -',
    'Select All then Esc then Clear Image: -; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = -',
    'Select 2,3-10,9 then Esc then Clear Image: -; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = -',
    'Select 3,5-6,8 then Esc then Clear Image: -; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = -',
    'Select 0,2-4,3 then Esc then Clear Image: -; Repeat grey; Ctrl+Z = AB some sides, Ctrl+Z = A some sides, Ctrl+Z = - some sides, F4 = A some sides, F4 = AB some sides, F4 = -',
    'Select All then Clear Image: AB sides; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = -, F4 = A, F4 = AB, F4 = ABC',
    'Brush 5,6: AB sides +1#; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = AB sides +1#',
    // As for the Pencil: the erase that changes nothing is a step.
    'Eraser 5,6: AB sides; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = A sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = AB sides',
    'Curve 4,6-7,6: AB; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Curve 4,6: AB; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    // Whatever drops an unfinished curve brings the sides back at once,
    // without a step; only the finished curve takes them for good.
    'Curve 4,6-7,6 then Esc: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Curve 4,6-7,6 then Curve 5,8: AB; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Curve 4,6-7,6 then Curve 5,8 then Esc: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Curve 4,6-7,6 then Curve 5,8 then choose Pencil: AB sides; Repeat enabled; Ctrl+Z = A sides, Ctrl+Z = - sides, Ctrl+Z = - sides, F4 = A sides, F4 = AB sides, F4 = ABC sides',
    'Curve 4,6-7,6 then Curve 5,8 then Curve 6,8: AB +4#; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = AB +4#',
    'Rectangle 5,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = -, F4 = A, F4 = AB, F4 = ABC',
    'Rectangle 4,5-7,7: AB +6#; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = AB +6#',
    // Measured in Windows 95 Paint (every scene twice): also once a Pencil
    // dot has been recorded over the sides.
    'Pencil 0,9 then Rectangle 4,5-7,7: AB +7#; Repeat grey; Ctrl+Z = AB +1#, Ctrl+Z = AB, Ctrl+Z = A, F4 = AB, F4 = AB +1#, F4 = AB +7#',
    // Measured in Windows 95 Paint: the Undo of an Ellipse or a Rounded
    // Rectangle (2 of 2 each) across them gives back the part in its box,
    // which then stays, and so does the Undo of a Rectangle across them
    // (1 of 1 each at the widths 1 and 5).
    'Pencil 0,9 then Ellipse 4,2-7,5: AB some sides +3#; Repeat grey; Ctrl+Z = AB some sides +1#, Ctrl+Z = AB some sides, Ctrl+Z = A some sides, F4 = AB some sides, F4 = AB some sides +1#, F4 = AB some sides +3#',
    'Pencil 0,9 then RoundedRectangle 4,2-7,5: AB some sides +3#; Repeat grey; Ctrl+Z = AB some sides +1#, Ctrl+Z = AB some sides, Ctrl+Z = A some sides, F4 = AB some sides, F4 = AB some sides +1#, F4 = AB some sides +3#',
    'Pencil 0,9 then Rectangle 4,2-7,5: AB some sides +7#; Repeat grey; Ctrl+Z = AB some sides +1#, Ctrl+Z = AB some sides, Ctrl+Z = A some sides, F4 = AB some sides, F4 = AB some sides +1#, F4 = AB some sides +7#',
    'Ellipse 5,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = -, F4 = A, F4 = AB, F4 = ABC',
    'Ellipse 4,5-7,7: AB +6#; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = AB +6#',
    'RoundedRectangle 5,6: AB; Repeat enabled; Ctrl+Z = A, Ctrl+Z = -, Ctrl+Z = -, F4 = A, F4 = AB, F4 = ABC',
    'RoundedRectangle 4,5-7,7: AB +6#; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = AB +6#',
    'Select 2,3-10,9 then Select 5,5-5,6 then Select 0,0: AB some sides +8#; Repeat grey; Ctrl+Z = AB sides, Ctrl+Z = AB sides, Ctrl+Z = A sides, F4 = AB sides, F4 = AB sides, F4 = AB some sides +8#',
    'Line 5,6: AB +1#; Repeat grey; Ctrl+Z = AB, Ctrl+Z = A, Ctrl+Z = -, F4 = A, F4 = AB, F4 = AB +1#',
  ])('%s', (row) => {
    const [action] = row.split(': ');
    const scene = leaveSides();

    act(scene, action);
    const result = describe(scene);
    const repeat = scene.drawingContext.history?.canRedo() ? 'enabled' : 'grey';
    const keys = ['Ctrl+Z', 'Ctrl+Z', 'Ctrl+Z', 'F4', 'F4', 'F4'].map((key) => {
      scene.run(key);
      return `${key} = ${describe(scene)}`;
    });

    expect(`${action}: ${result}; Repeat ${repeat}; ${keys.join(', ')}`).toBe(
      row,
    );
  });

  // Measured in Windows 95 Paint: the press of the Polygon tool on sides
  // that show and no step has been recorded over wipes them and draws
  // nothing; once a step such as a Pencil dot has been recorded over them,
  // it takes them off the screen, the dot stays, and the press starts a
  // polygon. Not
  // measured: sides that the Curve took out of the picture, or that a box
  // took whole, where the press starts a polygon.
  test.each([
    'Polygon 0,9-4,9: AB; Repeat grey; polygon closed, 0 pixels shown',
    'Curve 4,6-7,6 then Curve 5,8 then Curve 5,8 then Polygon 0,9-4,9: AB +4#; Repeat grey; polygon open, 4 pixels shown',
    'Pencil 0,9 then Polygon 0,8-4,8: AB +1#; Repeat grey; polygon open, 4 pixels shown',
    'Select All then Esc then Polygon 0,9-4,9: AB; Repeat enabled; polygon open, 4 pixels shown',
    'Select All then Esc then Ctrl+Z then Polygon 0,9-4,9: A; Repeat enabled; polygon open, 4 pixels shown',
  ])('%s', (row) => {
    const [action] = row.split(': ');
    const scene = leaveSides();

    act(scene, action);

    const { history, tool } = scene.drawingContext;
    const isOpen = (tool.instance as PolygonTool).isOpen();
    const shown = scene.preview.rows.join('').replace(/ /g, '').length;
    const repeat = history?.canRedo() ? 'enabled' : 'grey';
    expect(
      `${action}: ${describe(scene)}; Repeat ${repeat}; polygon ${isOpen ? 'open' : 'closed'}, ${shown} pixels shown`,
    ).toBe(row);
  });

  // Measured in Windows 95 Paint (38 scenes, every one twice): a box that
  // ends takes the sides from its left and top edge to one pixel beyond its
  // right and bottom edge, dragged from either corner. The top side is row
  // 3 from x 2, the right side column 9 from row 4; the box is let go of by
  // a click away.
  test.each([
    'Select 0,0-1,5: top ...#######.. right ####',
    'Select 0,0-0,5: top ..########.. right ####',
    'Select 3,0-5,5: top ..#....###.. right ####',
    'Select 4,0-6,2: top ..##....##.. right ####',
    'Select 4,0-6,1: top ..########.. right ####',
    'Select 6,2-4,0: top ..##....##.. right ####',
    'Select 7,4-11,5: top ..########.. right ...#',
    'Select 7,1-11,4: top ..#####..... right ..##',
    'Select 7,1-8,4: top ..#####..... right ..##',
    'Select 6,1-7,4: top ..####...#.. right ####',
  ])('%s', (row) => {
    const [action] = row.split(': ');
    const scene = leaveSides();

    act(scene, `${action} then Select 0,9`);

    const { rows } = scene.picture;
    const right = [4, 5, 6, 7].map((y) => rows[y][9]).join('');
    expect(`${action}: top ${rows[3]} right ${right}`).toBe(row);
  });

  // Measured in Windows 95 Paint at line width 3 (2 of 2 each): the box
  // that reaches the upper row of a side takes the row below it as well,
  // one ending above it takes only that row, and one starting below the
  // side leaves it.
  test.each([
    'Select 3,0-6,2: rows .##.....###. / .##.....###. / .##########.',
    'Select 3,0-6,1: rows .##.....###. / .##########. / .##########.',
    'Select 3,5-6,6: rows .##########. / .##########. / .##########.',
  ])('%s', (row) => {
    const [action] = row.split(': ');
    const scene = leaveSides(3);

    act(scene, `${action} then Select 0,9`);

    const { rows } = scene.picture;
    expect(`${action}: rows ${rows.slice(2, 5).join(' / ')}`).toBe(row);
  });

  // A dropped curve brings back only the sides that the last step does not
  // hold: a step that drew over them keeps its own pixels.
  test('keeps a later step over the sides when a curve is dropped', () => {
    const scene = leaveSides();

    act(scene, 'Fill red 5,3 then Ctrl+Z then F4 then Curve 4,6-7,6 then Esc');

    expect(describe(scene)).toBe('AB red sides');
  });

  // Measured in Windows 95 Paint (2 of 2): Del fills the box itself with
  // the secondary colour; the extra row it takes of the sides shows the
  // picture without them. Undo of Del does not bring them back. Not
  // measured: the extra column over a side, which is the same here.
  test('fills only the box at Del and takes the extra row', () => {
    const scene = leaveSides();

    act(scene, 'Select 4,1-6,2 then Del red');
    const afterDel = scene.picture.rows.slice(1, 4);
    scene.run('Ctrl+Z');

    expect(afterDel).toEqual(['....rrr.....', '....rrr.....', '..##....##..']);
    expect(describe(scene)).toBe('AB some sides');
  });

  // Measured in Windows 95 Paint: a box that ends takes the pixels of the
  // sides under it and one column more to the right (2 of 2).
  test('takes the sides under an ending box and one column more', () => {
    const scene = leaveSides();

    act(scene, 'Select 0,2-4,3 then Select 0,9');

    expect(scene.drawingContext.selection).toBeNull();
    expect(scene.picture.rows[3]).toBe('......####..');
  });
});

// Measured in Windows 95 Paint (3 of 3 each): after Esc with no button held
// on an open polygon, F4 with a step to repeat, which brings it back, and
// F4 with nothing to repeat leave the next unmoved click no step.
test.each([
  ['a step to repeat', true, 'A'],
  ['nothing to repeat', false, 'A'],
])(
  'keeps the next unmoved click after Esc on an open polygon no step at F4 with %s',
  (_, hasStep, marksAfter) => {
    const scene = new Scene();
    scene.mark('A');
    if (hasStep) {
      scene.run('Ctrl+Z');
    }
    scene.draw('polygon');
    scene.tool?.onCancel?.(scene.drawingContext);
    scene.run('F4');
    expect(scene.describe(closeShape('polygon'))).toBe(marksAfter);
    scene.tool?.onPointerDown?.(...corner, scene.drawingContext, black);

    expect(
      scene.tool?.onPointerUp?.(...corner, scene.drawingContext, black),
    ).toBe(false);
  },
);

// Measured in Windows 95 Paint (2 of 2 each): after Esc during a press on
// an open polygon and F4 with a step to repeat, an unmoved click 0.3 s or
// 2 s after F4, 1.2 s or more after the cancelled press, is a step. Not
// measured: such a click within the double-click time of that press, which
// is a step here too, as Repeat leaves the cancelled press out of a double
// click, as a finished polygon does.
test('takes a click right after Esc during a press on an open polygon and F4 as a step', () => {
  const scene = new Scene();
  const place: [number, number] = [5, 8];
  scene.mark('A');
  scene.run('Ctrl+Z');
  scene.draw('polygon');
  scene.tool?.onPointerDown?.(...place, scene.drawingContext, black);
  cancelDrag(scene.tool, scene.drawingContext, 'escape');
  scene.run('F4');
  expect(scene.describe(closeShape('polygon'))).toBe('A');
  scene.tool?.onPointerDown?.(...place, scene.drawingContext, black);

  expect(scene.tool?.onPointerUp?.(...place, scene.drawingContext, black)).toBe(
    true,
  );
});
