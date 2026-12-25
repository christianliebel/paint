import { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { Tool, ToolColor } from '../../models/tool';
import { Picture } from '../../testing/picture';
import { fillStyles } from '../../testing/win95-shapes';
import { CurveTool } from '../../tools/curve';
import { PolygonTool } from '../../tools/polygon';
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
  } as unknown as DrawingContext;
  private time = 0;

  constructor() {
    this.drawingContext.history = new History(this.drawingContext);
    this.drawingContext.history.commit();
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
      drawingContext.history?.commit();
    }
  }

  /**
   * Tells what shows: the marks in the picture, then the shape: "closed" if
   * the polygon is part of the picture, "open" if it is drawn above the
   * picture and still open, "shown" if its sides only show above it.
   */
  describe(closed: string[]): string {
    const [first, ...rest] = this.picture.rows;
    const shown = Object.keys(marks).filter(
      (name) => first[marks[name]] === '#',
    );
    let shape = '';
    if (
      rest.join() === closed.join() &&
      closed.join() !== rest.map(() => '............').join()
    ) {
      shape = ' closed';
    } else if (this.preview.rows.some((row) => row.trim())) {
      shape = (this.tool as PolygonTool).isOpen?.() ? ' open' : ' shown';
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
  // polygon whose sides only show on the screen.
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
