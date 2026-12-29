import { clearContext } from './clear-context';
import { finishDrawing } from './finish-drawing';
import { History } from './history';
import { resizePicture } from './resize-picture';
import { getPaintedBlocks, resizeWithShape } from './resize-with-shape';
import { RedoAction } from '../menus/edit/redo';
import { UndoAction } from '../menus/edit/undo';
import { ClearImageAction } from '../menus/image/clear-image';
import type { DrawingContext } from '../models/drawing-context';
import type { Tool, ToolColor } from '../models/tool';
import { Picture } from '../testing/picture';
import { fillStyles } from '../testing/win95-shapes';
import { BrushTool } from '../tools/brush';
import { CurveTool } from '../tools/curve';
import { EllipseTool } from '../tools/ellipse';
import { FillTool } from '../tools/fill';
import { LineTool } from '../tools/line';
import { PencilTool } from '../tools/pencil';
import { PolygonTool } from '../tools/polygon';
import { RectangleTool } from '../tools/rectangle';

const black: ToolColor = {
  stroke: { key: 'primary', value: '#000000' },
  fill: { key: 'secondary', value: '#ffffff' },
};

type Point = [number, number];

/**
 * A picture of 30 x 20 after three steps, as in the measured scenes: a mark
 * in a picture of 32 x 22, that picture white, and then 30 x 20 white.
 * The pointer is off the picture, on the handle, as after its release.
 */
class Scene {
  readonly picture = new Picture(Array<string>(22).fill('.'.repeat(32)));
  readonly preview = new Picture(Array<string>(22).fill(' '.repeat(32)));
  readonly element = { dispatchEvent: () => true, isPointerOverPicture: false };
  readonly drawingContext = {
    canvas: this.picture,
    context: this.picture,
    previewCanvas: this.preview,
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
    brush: { type: 'circle', size: 4 },
    previewColor: null,
    selection: null,
  } as unknown as DrawingContext;
  private time = 0;

  constructor() {
    const history = new History(this.drawingContext);
    this.drawingContext.history = history;
    this.picture.fillStyle = '#000000';
    this.picture.fillRect(0, 0, 1, 1);
    history.commit();
    this.picture.fillStyle = '#ffffff';
    this.picture.fillRect(0, 0, 32, 22);
    history.commit();
    resizePicture(this.drawingContext, 30, 20);
    history.commit();
  }

  get tool(): Tool | undefined {
    return this.drawingContext.tool.instance;
  }

  drag(from: Point, to: Point): void {
    const { tool, drawingContext } = this;
    this.time += 1000;
    tool?.onPointerDown?.(...from, drawingContext, black);
    tool?.onPointerMove?.(...to, drawingContext, black);
    if (tool?.onPointerUp?.(...to, drawingContext, black)) {
      drawingContext.history?.commit(tool.getStepBox?.());
    }
  }

  /**
   * Runs a step of a row: the shape left open ("polygon": a side dragged
   * from (4, 4) to (10, 4), a click at (10, 8), or between the given
   * corners; "curve": a line from (4, 4) to (10, 4), or between the given
   * points; "bent curve": then
   * bent at (7, 7)), "larger", "again" or "smaller" by the corner handle
   * (32 x 22, 34 x 24, 8 x 10), "plain" (32 x 22 by the corner handle
   * with nothing on the preview canvas), "Esc" and "right" during the
   * drag of the handle, "click x,y", "double click x,y", "bend x,y-x,y",
   * "Pencil" (choosing the Pencil), "discard" (Esc after the drag), "over"
   * (the pointer moves over the picture), "off" (off it again), "dot x,y"
   * (a click of the Pencil), "clear" (Image > Clear Image), "rectangle
   * x,y-x,y", "ellipse x,y-x,y", "line x,y-x,y", "brush x,y" (a dab of the
   * round Brush of 4 pixels), "fill x,y", "Ctrl+Z" and "F4".
   *
   * "Esc" and "right" stand for what the canvas does, see Canvas.cancel(),
   * which needs the element in a browser: the end-to-end tests of drawing
   * take those paths.
   */
  run(step: string): void {
    const [name, argument] = step.split(' ');
    const points = (argument ?? '')
      .split('-')
      .map((point) => point.split(',').map((value) => Number(value)) as Point);
    const steps: Record<string, () => void> = {
      polygon: () => {
        const [first, second, third] = argument
          ? points
          : ([
              [4, 4],
              [10, 4],
              [10, 8],
            ] as Point[]);
        if (!(this.tool instanceof PolygonTool)) {
          this.drawingContext.tool.instance = new PolygonTool(() => this.time);
        }
        this.drag(first, second);
        this.drag(third, third);
      },
      curve: () => this.startCurve(false, argument ? points : undefined),
      bent: () => this.startCurve(true),
      larger: () => this.resize(32, 22),
      again: () => this.resize(34, 24),
      smaller: () => this.resize(8, 10),
      plain: () => this.resize(32, 22, false),
      // The drag of the handle is taken back: nothing changes.
      Esc: () => undefined,
      // Esc after the release of the handle.
      discard: () => this.tool?.onCancel?.(this.drawingContext),
      // The canvas takes the sides of an open polygon off the screen and
      // gives back sides that its first press took off it.
      right: () => {
        clearContext(this.preview as unknown as CanvasRenderingContext2D);
        this.drawingContext.history?.keepLeftPixels();
      },
      click: () => this.drag(points[0], points[0]),
      double: () => {
        this.drag(points[0], points[0]);
        this.time -= 1000;
        this.drag(points[0], points[0]);
      },
      bend: () => this.drag(points[0], points[1]),
      Pencil: () => {
        finishDrawing(this.drawingContext);
        this.drawingContext.tool.instance = new PencilTool();
      },
      over: () => {
        this.element.isPointerOverPicture = true;
      },
      off: () => {
        this.element.isPointerOverPicture = false;
      },
      dot: () => {
        this.drawingContext.tool.instance = new PencilTool();
        this.drag(points[0], points[0]);
      },
      'Ctrl+Z': () => this.execute(new UndoAction()),
      clear: () => this.execute(new ClearImageAction()),
      rectangle: () => this.drawWith(new RectangleTool(), points),
      ellipse: () => this.drawWith(new EllipseTool(), points),
      line: () => this.drawWith(new LineTool(), points),
      brush: () => this.drawWith(new BrushTool(), [points[0], points[0]]),
      fill: () => this.drawWith(new FillTool(), [points[0], points[0]]),
      F4: () => this.execute(new RedoAction()),
    };
    steps[name]();
  }

  private execute(action: UndoAction | RedoAction): void {
    if (action.canExecute(this.drawingContext)) {
      action.execute(this.drawingContext);
    }
  }

  /**
   * Chooses the given tool and drags it between the given points.
   */
  private drawWith(tool: Tool, [from, to]: Point[]): void {
    this.drawingContext.tool.instance = tool;
    this.drag(from, to);
  }

  private startCurve(
    bent: boolean,
    [from, to]: Point[] = [
      [4, 4],
      [10, 4],
    ],
  ): void {
    this.drawingContext.tool.instance = new CurveTool();
    this.drag(from, to);
    if (bent) {
      this.drag([7, 4], [7, 7]);
    }
  }

  private resize(width: number, height: number, hasShape = true): void {
    resizeWithShape(this.drawingContext, { width, height }, hasShape);
    // A canvas that gets another size loses its paint, the preview canvas
    // as well.
    clearContext(this.preview as unknown as CanvasRenderingContext2D);
  }

  /**
   * Tells what shows: the size, the black pixels of the picture and of the
   * preview above it, and "+mark" if the mark of the first step shows.
   */
  describe(): string {
    const { rows } = this.picture;
    const previewRows = this.preview.rows;
    let count = 0;
    rows.forEach((row, y) =>
      [...row].forEach((pixel, x) => {
        const isMark = x === 0 && y === 0;
        if (!isMark && (pixel === '#' || previewRows[y]?.[x] === '#')) {
          count++;
        }
      }),
    );
    const mark = rows[0][0] === '#' ? '+mark' : '';
    return `${this.picture.width}x${this.picture.height} ${count}${mark}`;
  }
}

describe('an unfinished shape through a drag of the corner handle', () => {
  // Measured in Windows 95 Paint, the Undo chains of the second round
  // (every scene twice) and of the third: after each step, the size and
  // the black pixels that show.
  // The sizes here are smaller: the first steps leave 32 x 22 white, the
  // polygon has 10 pixels (Windows 95: 100), "larger" gives 32 x 22, and
  // "smaller" cuts the first side to 4 pixels and the second one away.
  test.each([
    // Undo with the pointer on the handle, off the picture, closes the
    // polygon as a step and takes that back: nothing changes that shows, a
    // click adds no side, and the Pencil closes nothing.
    'Undo off: polygon = 30x20 10, larger = 32x22 10, Ctrl+Z = 32x22 10, click 15,15 = 32x22 10, Pencil = 32x22 10',
    'Undo off: polygon = 30x20 10, larger = 32x22 10, Ctrl+Z = 32x22 10, Ctrl+Z = 30x20 10, click 15,15 = 30x20 10, Pencil = 30x20 10',
    'Undo off: polygon = 30x20 10, larger = 32x22 10, Ctrl+Z = 32x22 10, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0, click 15,15 = 32x22 0, Pencil = 32x22 0',
    // Closed by a double click, then three Undos.
    'Double click: polygon = 30x20 10, larger = 32x22 10, double 5,12 = 32x22 23, Ctrl+Z = 32x22 10, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0',
    // Made smaller, the next side starts at the corner outside.
    'Smaller, a click: polygon = 30x20 10, smaller = 8x10 4, click 2,9 = 8x10 9, Pencil = 8x10 14, Ctrl+Z = 8x10 4, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0',
    'Smaller, Undo: polygon = 30x20 10, smaller = 8x10 4, Ctrl+Z = 8x10 4, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0, click 2,9 = 32x22 0, Pencil = 32x22 0',
    // Esc with the button held; the polygon stays open.
    'Esc held: polygon = 30x20 10, Esc = 30x20 10, click 15,15 = 30x20 17, Pencil = 30x20 27, Ctrl+Z = 30x20 0, Ctrl+Z = 32x22 0',
    // The other button takes the sides off the screen; the polygon
    // stays open.
    'Other button, a click: polygon = 30x20 10, right = 30x20 0, click 15,15 = 30x20 17, Pencil = 30x20 27, Ctrl+Z = 30x20 0, Ctrl+Z = 32x22 0',
    'Other button, Undo: polygon = 30x20 10, right = 30x20 0, Ctrl+Z = 30x20 0, Ctrl+Z = 32x22 0, Ctrl+Z = 32x22 0+mark, Pencil = 32x22 0+mark',
    // The curve stays unfinished; its line stays in the picture
    // under the bend.
    'Curve, bends: curve = 30x20 6, larger = 32x22 6, bend 7,4-7,7 = 32x22 11, bend 9,4-9,2 = 32x22 7, Pencil = 32x22 7, Ctrl+Z = 32x22 6, Ctrl+Z = 30x20 6, Ctrl+Z = 32x22 0',
    'Bent curve, bends: bent = 30x20 6, larger = 32x22 6, bend 9,4-9,2 = 32x22 11, bend 15,10-15,14 = 32x22 15, Pencil = 32x22 11, Ctrl+Z = 32x22 6, Ctrl+Z = 30x20 6, Ctrl+Z = 32x22 0',
    // The third round, after the drag of the handle. A side added after
    // the drag: Undo off the picture closes the polygon as a step and takes
    // that back, so that only that side goes and the size stays (twice).
    'Added off: polygon = 30x20 10, larger = 32x22 10, click 15,15 = 32x22 17, Ctrl+Z = 32x22 10, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0',
    // Undo over the picture drops the polygon and gives back the old size
    // with the sides drawn before the drag, also after a side added after
    // it, and the next Undo gives the step before without them (with a
    // side added twice, without one once).
    'Over: polygon = 30x20 10, larger = 32x22 10, click 15,15 = 32x22 17, over = 32x22 17, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0',
    'Over: polygon = 30x20 10, larger = 32x22 10, over = 32x22 10, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0',
    // Esc after the drag ends the polygon without a step (twice; the Undo
    // after it once).
    'Esc after: polygon = 30x20 10, larger = 32x22 10, discard = 32x22 10, Ctrl+Z = 30x20 10, Ctrl+Z = 32x22 0',
    'Esc after: polygon = 30x20 10, larger = 32x22 10, discard = 32x22 10, click 20,18 = 32x22 10, Pencil = 32x22 10',
    // Two drags: Undo goes back one size after the other (once).
    'Again: polygon = 30x20 10, larger = 32x22 10, again = 34x24 10, Ctrl+Z = 34x24 10, Ctrl+Z = 32x22 10, Ctrl+Z = 30x20 10',
    // A polygon after the closed one is an ordinary open polygon, which
    // Repeat brings back closed after Undo (once).
    'After: polygon = 30x20 10, larger = 32x22 10, double 5,12 = 32x22 23, Ctrl+Z = 32x22 10, polygon 20,2-25,2-25,8 = 32x22 21, Ctrl+Z = 32x22 10, F4 = 32x22 27',
    // An unfinished curve goes with the first Undo wherever the pointer is,
    // together with the change of size; the next drag draws a new line,
    // which choosing the Pencil drops (bent: twice, the line only: once).
    'Curve: bent = 30x20 6, larger = 32x22 6, Ctrl+Z = 30x20 6, bend 9,4-9,2 = 30x20 8, Pencil = 30x20 6',
    'Curve: curve = 30x20 6, larger = 32x22 6, over = 32x22 6, Ctrl+Z = 30x20 6, bend 7,4-7,7 = 30x20 8, Pencil = 30x20 6',
    // Repeat after the first Undo brings the polygon back closed, after the
    // second one it repeats the change of size (twice, once).
    'Repeat: polygon = 30x20 10, larger = 32x22 10, Ctrl+Z = 32x22 10, F4 = 32x22 16',
    'Repeat: polygon = 30x20 10, larger = 32x22 10, Ctrl+Z = 32x22 10, Ctrl+Z = 30x20 10, F4 = 32x22 10',
    // A change of size with nothing on the preview canvas draws nothing
    // into the step before.
    'Plain: polygon = 30x20 10, plain = 32x22 0, Ctrl+Z = 32x22 0, F4 = 32x22 16',
  ])('%s', (row) => expectRow(row));

  test.each([
    // Measured in Windows 95 Paint, with sides that an Undo over the picture
    // left and that the press of a new polygon took off the screen: they
    // stay off it for good after the release of the handle (Esc, Undo over
    // and Undo off 3 of 3 each); the resize's Undo gives back the open
    // sides, and so does the Undo of the dot before them (3 of 3 each).
    'Held: dot 2,2 = 30x20 1, polygon = 30x20 11, over = 30x20 11, Ctrl+Z = 30x20 10, off = 30x20 10, dot 2,18 = 30x20 11, polygon 20,2-25,2-25,8 = 30x20 12, larger = 32x22 12, discard = 32x22 12, Ctrl+Z = 30x20 12, Ctrl+Z = 30x20 11, Ctrl+Z = 32x22 0',
    'Held: dot 2,2 = 30x20 1, polygon = 30x20 11, over = 30x20 11, Ctrl+Z = 30x20 10, off = 30x20 10, dot 2,18 = 30x20 11, polygon 20,2-25,2-25,8 = 30x20 12, larger = 32x22 12, over = 32x22 12, Ctrl+Z = 30x20 12, Ctrl+Z = 30x20 11',
    'Held: dot 2,2 = 30x20 1, polygon = 30x20 11, over = 30x20 11, Ctrl+Z = 30x20 10, off = 30x20 10, dot 2,18 = 30x20 11, polygon 20,2-25,2-25,8 = 30x20 12, larger = 32x22 12, Ctrl+Z = 32x22 12, Ctrl+Z = 30x20 12, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 11',
    // Measured in Windows 95 Paint: so do such sides with an unfinished
    // curve, and the Undo of the dot leaves the line (2 of 2).
    'Held: dot 2,2 = 30x20 1, polygon = 30x20 11, over = 30x20 11, Ctrl+Z = 30x20 10, off = 30x20 10, dot 2,18 = 30x20 11, curve 20,2-25,2 = 30x20 6, larger = 32x22 6, discard = 32x22 6, Ctrl+Z = 30x20 6, Ctrl+Z = 30x20 5',
  ])('%s', (row) => expectRow(row));

  test.each([
    // Measured in Windows 95 Paint: the Undo of a step that changed the
    // whole picture, or a part of it under the sides, takes the sides
    // with it: Clear Image, off or over the picture, and a rectangle
    // drawn over their place (2 of 2 each).
    'Clear: dot 2,2 = 30x20 1, clear = 30x20 0, polygon 20,2-25,2-25,8 = 30x20 11, larger = 32x22 11, Ctrl+Z = 32x22 11, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 1',
    'Clear: dot 2,2 = 30x20 1, clear = 30x20 0, polygon 20,2-25,2-25,8 = 30x20 11, larger = 32x22 11, over = 32x22 11, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 1, Ctrl+Z = 30x20 0',
    'Held: dot 2,2 = 30x20 1, polygon = 30x20 11, over = 30x20 11, Ctrl+Z = 30x20 10, off = 30x20 10, rectangle 18,1-28,12 = 30x20 38, polygon 20,2-25,2-25,8 = 30x20 49, larger = 32x22 49, Ctrl+Z = 32x22 49, Ctrl+Z = 30x20 49, Ctrl+Z = 30x20 0',
    // A step that changed nothing holds the same pixels as the step before
    // it: the shape goes into the step before only as the boxes say.
    'Shared: clear = 30x20 0, polygon 20,2-25,2-25,8 = 30x20 11, larger = 32x22 11, Ctrl+Z = 32x22 11, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 0',
    'Shared: clear = 30x20 0, polygon 20,2-25,2-25,8 = 30x20 11, larger = 32x22 11, Ctrl+Z = 32x22 11, F4 = 32x22 17, Ctrl+Z = 32x22 11, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 0',
    'Shared: dot 22,2 = 30x20 1, dot 22,2 = 30x20 1, polygon 20,2-25,2-25,8 = 30x20 11, larger = 32x22 11, over = 32x22 11, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 10',
    // Measured in Windows 95 Paint (2 of 2 each): the Undo of the step
    // before the polygon takes its sides only within the box of what the
    // step drew; Fill of the whole picture takes all of them. A line and a
    // dab of the Brush take one pixel more on each side there.
    'A dot far from the sides: dot 2,18 = 30x20 1, polygon 20,2-25,2-25,8 = 30x20 12, larger = 32x22 12, over = 32x22 12, Ctrl+Z = 30x20 12, Ctrl+Z = 30x20 11',
    'A rectangle far from the sides: rectangle 2,10-8,16 = 30x20 20, polygon 20,2-25,2-25,8 = 30x20 31, larger = 32x22 31, over = 32x22 31, Ctrl+Z = 30x20 31, Ctrl+Z = 30x20 11',
    'A rectangle over a side: rectangle 18,0-23,4 = 30x20 14, polygon 20,2-25,2-25,8 = 30x20 24, larger = 32x22 24, over = 32x22 24, Ctrl+Z = 30x20 24, Ctrl+Z = 30x20 8',
    'A line far from the sides: line 2,12-8,16 = 30x20 7, polygon 20,2-25,2-25,8 = 30x20 18, larger = 32x22 18, over = 32x22 18, Ctrl+Z = 30x20 18, Ctrl+Z = 30x20 11',
    'A line across a side: line 23,5-28,5 = 30x20 6, polygon 20,2-25,2-25,8 = 30x20 16, larger = 32x22 16, over = 32x22 16, Ctrl+Z = 30x20 16, Ctrl+Z = 30x20 10',
    'An ellipse far from the sides: ellipse 2,10-8,16 = 30x20 16, polygon 20,2-25,2-25,8 = 30x20 27, larger = 32x22 27, over = 32x22 27, Ctrl+Z = 30x20 27, Ctrl+Z = 30x20 11',
    'A dot on a side: dot 22,2 = 30x20 1, polygon 20,2-25,2-25,8 = 30x20 11, larger = 32x22 11, over = 32x22 11, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 10',
    'A dab of the Brush on a side: brush 22,2 = 30x20 12, polygon 20,2-25,2-25,8 = 30x20 19, larger = 32x22 19, over = 32x22 19, Ctrl+Z = 30x20 19, Ctrl+Z = 30x20 7',
    'A Fill of the whole picture: fill 10,10 = 30x20 599+mark, polygon 20,2-25,2-25,8 = 30x20 599+mark, larger = 32x22 599+mark, over = 32x22 599+mark, Ctrl+Z = 30x20 599+mark, Ctrl+Z = 30x20 0',
  ])('%s', (row) => expectRow(row));

  test.each([
    // Measured in Windows 95 Paint: the other button during the drag gives
    // them back, and they are part of the picture then (3 of 3).
    'Held: dot 2,2 = 30x20 1, polygon = 30x20 11, over = 30x20 11, Ctrl+Z = 30x20 10, off = 30x20 10, dot 2,18 = 30x20 11, polygon 20,2-25,2-25,8 = 30x20 12, right = 30x20 11, Pencil = 30x20 28, Ctrl+Z = 30x20 11, Ctrl+Z = 30x20 10',
  ])('%s', (row) => expectRow(row));
});

/**
 * Runs the steps of a row in a new scene and expects what shows after each
 * of them as the row tells.
 */
function expectRow(row: string): void {
  const [name, steps] = row.split(': ');
  const scene = new Scene();
  const shown = steps
    .split(', ')
    .map((entry) => {
      const [step] = entry.split(' = ');
      scene.run(step);
      return `${step} = ${scene.describe()}`;
    })
    .join(', ');

  expect(`${name}: ${shown}`).toBe(row);
}

describe('resizeWithShape', () => {
  test('draws every pixel of the preview canvas into the picture as it is, opaque', () => {
    const scene = new Scene();
    const { picture, preview } = scene;
    // The last pixel of the first row has no paint in the picture and the
    // faintest paint on the preview canvas.
    picture.clearRect(29, 0, 1, 1);
    const pixel = preview.createImageData(1, 1);
    pixel.data.set([255, 0, 0, 1]);
    preview.putImageData(pixel, 29, 0);

    scene.run('larger');

    expect([...picture.getImageData(29, 0, 1, 1).data]).toEqual([
      255, 0, 0, 255,
    ]);
  });
});

describe('getPaintedBlocks', () => {
  test('returns the runs of painted pixels row by row, up to the right edge and not into the next row', () => {
    const rows = ['##.#', '#.##'];
    const data = new Uint8ClampedArray(4 * 4 * rows.length);
    rows.forEach((row, y) =>
      [...row].forEach((pixel, x) => {
        data[4 * (y * 4 + x) + 3] = pixel === '#' ? 255 : 0;
      }),
    );

    expect(
      getPaintedBlocks({ data, width: 4, height: 2 } as ImageData),
    ).toEqual([
      { x: 0, y: 0, width: 2, height: 1 },
      { x: 3, y: 0, width: 1, height: 1 },
      { x: 0, y: 1, width: 1, height: 1 },
      { x: 2, y: 1, width: 2, height: 1 },
    ]);
  });
});
