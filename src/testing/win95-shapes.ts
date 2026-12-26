import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DrawingContext } from '../models/drawing-context';
import type { FillStyle } from '../models/fill-style';
import type { Tool, ToolColor } from '../models/tool';

/**
 * The colors the shape tools are tested with. Their values are names, so the
 * fake context can tell which one a pixel was painted with.
 */
export const color: ToolColor = {
  stroke: { key: 'primary', value: 'stroke' },
  fill: { key: 'secondary', value: 'fill' },
};

/**
 * The colors a tool gets for a press of the right mouse button: it draws with
 * the secondary color.
 */
export const rightButtonColor: ToolColor = {
  stroke: { key: 'secondary', value: 'fill' },
  fill: { key: 'primary', value: 'stroke' },
};

/**
 * The three fill styles of the shape tools, by their name in the fixtures.
 */
export const fillStyles: Record<string, FillStyle> = {
  outline: { stroke: true, fill: false },
  filled: { stroke: true, fill: true },
  solid: { stroke: false, fill: true },
};

/**
 * Stands in for a 2D context and remembers the color of every painted pixel.
 */
export class FakeContext {
  fillStyle = '';
  canvas = { width: 40, height: 30 };
  pixels = new Map<string, string>();

  fillRect(x: number, y: number, width: number, height: number): void {
    for (let column = x; column < x + width; column++) {
      for (let row = y; row < y + height; row++) {
        this.pixels.set(`${column},${row}`, this.fillStyle);
      }
    }
  }

  clearRect(): void {
    this.pixels.clear();
  }

  /**
   * Returns the painted area row by row: "#" for the stroke color, "o" for
   * the fill color and "." for untouched pixels.
   */
  draw(left: number, top: number, width: number, height: number): string[] {
    const symbols: Record<string, string> = { stroke: '#', fill: 'o' };
    const rows: string[] = [];
    for (let row = top; row < top + height; row++) {
      let line = '';
      for (let column = left; column < left + width; column++) {
        line += symbols[this.pixels.get(`${column},${row}`) ?? ''] ?? '.';
      }
      rows.push(line);
    }
    return rows;
  }
}

/**
 * A shape tool with fake contexts to draw on.
 */
export class ToolStage {
  readonly context = new FakeContext();
  readonly previewContext = new FakeContext();
  /**
   * What the tool last reported to the status bar: the details of its latest
   * "coordinate" and "area" events. An event without details clears the entry.
   * Other events the tool dispatches on the canvas are recorded the same way.
   */
  readonly statusBar: Record<string, unknown> = {};
  readonly drawingContext = {
    canvas: this.context.canvas,
    context: this.context,
    previewContext: this.previewContext,
    colors: { primary: color.stroke.value, secondary: color.fill.value },
    fillStyle: fillStyles.outline,
    lineWidth: 1,
    pencilSize: 1,
    brush: { type: 'circle', size: 4 },
    magnifierSize: 1,
    shiftKey: false,
    document: { dirty: false },
    element: {
      dispatchEvent: ({ type, detail }: CustomEvent) => {
        this.statusBar[type] = detail;
        return true;
      },
    },
  } as unknown as DrawingContext;

  constructor(readonly tool: Tool) {}

  /**
   * Presses the pointer. The colors tell the tool which button was pressed:
   * by default the primary one. The position on the screen is only passed on
   * if it is given.
   */
  press(
    position: [number, number],
    buttonColor: ToolColor = color,
    screenPosition?: [number, number],
  ): void {
    this.tool.onPointerDown?.(
      ...position,
      this.drawingContext,
      buttonColor,
      screenPosition && { x: screenPosition[0], y: screenPosition[1] },
    );
  }

  moveTo(position: [number, number]): void {
    this.tool.onPointerMove?.(...position, this.drawingContext, color);
  }

  /**
   * Returns what the tool says about the release: false if it has left the
   * picture as it was.
   */
  release(position: [number, number]): boolean | void {
    return this.tool.onPointerUp?.(...position, this.drawingContext, color);
  }

  /**
   * Presses the pointer at the first position, moves it to the second one and
   * releases it there. Returns what the tool says about the release.
   */
  drag(from: [number, number], to: [number, number]): boolean | void {
    this.press(from);
    this.moveTo(to);
    return this.release(to);
  }
}

/**
 * A shape drawn by Windows 95 Paint: the fill style, the line width, the size
 * of the dragged box ("<width>x<height>") and the rows of that box. A negative
 * width or height stands for a drag to the left or upwards.
 */
export type Win95Shape = [
  fillStyle: string,
  lineWidth: number,
  size: string,
  rows: string[],
];

/**
 * Reads the shapes measured in Windows 95 Paint from the given fixture files.
 * Every line holds the fill style, the line width, the size of the dragged box
 * and the rows of that box. "<row>*<n>" stands for n equal rows, "-" for a
 * drag that draws nothing.
 */
export function readShapes(
  fixtureDirectory: string,
  fileNames: string[],
): Win95Shape[] {
  return readLines(fixtureDirectory, fileNames).map((line): Win95Shape => {
    const [fillStyle, lineWidth, size, shape] = line.split(' ');
    const [width, height] = size.split('x').map(Number);
    const rows =
      shape === '-'
        ? new Array<string>(Math.abs(height)).fill('.'.repeat(Math.abs(width)))
        : shape.split('/').flatMap((part) => {
            const [row, count = '1'] = part.split('*');
            return new Array<string>(Number(count)).fill(row);
          });
    return [fillStyle, Number(lineWidth), size, rows];
  });
}

/**
 * Returns the lines of the given fixture files, without the comments.
 */
function readLines(fixtureDirectory: string, fileNames: string[]): string[] {
  return fileNames.flatMap((fileName) =>
    readFileSync(join(fixtureDirectory, fileName), 'utf8')
      .split('\n')
      .filter((line) => line && !line.startsWith('#')),
  );
}

/**
 * Expects the tool to draw exactly what Windows 95 Paint drew for the same
 * drag.
 */
export function expectToDrawLikeWindows95(
  tool: Tool,
  [fillStyle, lineWidth, size, expected]: Win95Shape,
): void {
  const [width, height] = size.split('x').map(Number);
  const stage = new ToolStage(tool);
  stage.drawingContext.fillStyle = fillStyles[fillStyle];
  stage.drawingContext.lineWidth = lineWidth;

  stage.drag([10, 5], [10 + width, 5 + height]);

  // The box lies between the two ends of the drag, whatever its direction.
  const left = 10 + Math.min(width, 0);
  const top = 5 + Math.min(height, 0);
  expect(
    stage.context.draw(left, top, Math.abs(width), Math.abs(height)),
  ).toEqual(expected);
  // Nothing is painted outside the dragged box.
  expect(stage.context.pixels.size).toBe(countPixels(expected));
}

/**
 * A drag with the Shift key held, as measured in Windows 95 Paint: the tool,
 * the drag and where the drag ended as far as the drawing shows, both as
 * "<x>x<y>" relative to the start of the drag.
 */
export type Win95ShiftDrag = [tool: string, drag: string, end: string];

/**
 * Reads the drags that were measured in Windows 95 Paint with the Shift key
 * held, for the tool with the given name.
 */
export function readShiftDrags(
  fixtureDirectory: string,
  toolName: string,
): Win95ShiftDrag[] {
  return readLines(fixtureDirectory, ['win95-shift.txt'])
    .map((line) => line.split(' ') as Win95ShiftDrag)
    .filter(([tool]) => tool === toolName);
}

/**
 * Expects the tool to draw for a drag with the Shift key held what Windows 95
 * Paint drew: the same as without the key for a drag that ends where the
 * measured one did.
 */
export function expectToDragLikeWindows95WithShift(
  tool: Tool,
  [, drag, end]: Win95ShiftDrag,
): void {
  const [width, height] = drag.split('x').map(Number);
  const [endX, endY] = end.split('x').map(Number);
  const held = new ToolStage(tool);
  held.drawingContext.shiftKey = true;
  const plain = new ToolStage(tool);

  held.drag([50, 50], [50 + width, 50 + height]);
  plain.drag([50, 50], [50 + endX, 50 + endY]);

  expect(held.context.pixels).toEqual(plain.context.pixels);
  expect(held.previewContext.pixels.size).toBe(0);
}

/**
 * A polygon drawn by Windows 95 Paint: the fill style, the line width, the
 * corners in the order they were clicked ("<x>,<y>;<x>,<y>;..."), the position
 * of the first row and the rows.
 */
export type Win95Polygon = [
  fillStyle: string,
  lineWidth: number,
  corners: string,
  origin: [left: number, top: number],
  rows: string[],
];

/**
 * Reads the polygons measured in Windows 95 Paint from the given fixture
 * files. Every line holds the fill style, the line width, the corners, the
 * position of the first row ("<left>,<top>") and the rows, separated by "/". A
 * row lists runs of pixels as "<count><symbol>", without the count for a
 * single pixel. "-" stands for a polygon that draws nothing.
 */
export function readPolygons(
  fixtureDirectory: string,
  fileNames: string[],
): Win95Polygon[] {
  return readLines(fixtureDirectory, fileNames).map((line): Win95Polygon => {
    const [fillStyle, lineWidth, corners, origin, rows] = line.split(' ');
    return [fillStyle, Number(lineWidth), corners, ...parseRows(origin, rows)];
  });
}

/**
 * Parses the position of the first row ("<left>,<top>") and the rows, which
 * are separated by "/" and written as runs. "-" stands for no rows at all.
 */
function parseRows(
  origin: string,
  rows: string,
): [origin: [left: number, top: number], rows: string[]] {
  const [left, top] = origin.split(',').map(Number);
  return [[left, top], rows === '-' ? [] : rows.split('/').map(expandRuns)];
}

/**
 * Writes out the runs of a row: "2.3#o" stands for "..###o".
 */
function expandRuns(row: string): string {
  let expanded = '';
  let count = '';
  for (const symbol of row) {
    if (symbol >= '0' && symbol <= '9') {
      count += symbol;
    } else {
      expanded += symbol.repeat(Number(count || 1));
      count = '';
    }
  }
  return expanded;
}

/**
 * Parses corners written as "<x>,<y>;<x>,<y>;...".
 */
export function parseCorners(corners: string): [number, number][] {
  return corners.split(';').map((corner): [number, number] => {
    const [x, y] = corner.split(',').map(Number);
    return [x, y];
  });
}

/**
 * Draws a polygon with the given tool: drags its first side, clicks the other
 * corners one after the other and ends with a double click on the last one.
 * The clock is the one the tool reads the time from; it is advanced between
 * the clicks, so that only the last two form a double click. A polygon with
 * two corners has only its first side and is closed the way it is when another
 * tool is chosen.
 */
export function drawPolygon(
  stage: ToolStage,
  corners: [number, number][],
  clock: { time: number },
): void {
  const [first, second, ...others] = corners;
  stage.drag(first, second);
  if (others.length === 0) {
    stage.tool.onFinish?.(stage.drawingContext);
    return;
  }

  for (const corner of others) {
    clock.time += 1000;
    stage.drag(corner, corner);
  }
  const last = corners[corners.length - 1];
  clock.time += 100;
  stage.drag(last, last);
}

/**
 * Expects the tool to draw exactly what Windows 95 Paint drew for the same
 * polygon.
 */
export function expectToDrawPolygonLikeWindows95(
  createTool: (now: () => number) => Tool,
  [fillStyle, lineWidth, corners, [left, top], expected]: Win95Polygon,
): void {
  const clock = { time: 0 };
  const stage = new ToolStage(createTool(() => clock.time));
  stage.drawingContext.fillStyle = fillStyles[fillStyle];
  stage.drawingContext.lineWidth = lineWidth;

  drawPolygon(stage, parseCorners(corners), clock);

  const width = expected[0]?.length ?? 0;
  expect(stage.context.draw(left, top, width, expected.length)).toEqual(
    expected,
  );
  // Nothing is painted outside the rows of the fixture.
  expect(stage.context.pixels.size).toBe(countPixels(expected));
  expect(stage.previewContext.pixels.size).toBe(0);
}

/**
 * A curve drawn by Windows 95 Paint: the line width, the points in the order
 * they were set ("<x>,<y>;<x>,<y>;..."), the position of the first row and the
 * rows. The points are the start and the end of the line and the two bends.
 * With fewer points, the rows show the curve before it was finished.
 */
export type Win95Curve = [
  lineWidth: number,
  points: string,
  origin: [left: number, top: number],
  rows: string[],
];

/**
 * Reads the curves measured in Windows 95 Paint from the given fixture files.
 * Every line holds the line width, the points, the position of the first row
 * ("<left>,<top>") and the rows, written like the rows of a polygon.
 */
export function readCurves(
  fixtureDirectory: string,
  fileNames: string[],
): Win95Curve[] {
  return readLines(fixtureDirectory, fileNames).map((line): Win95Curve => {
    const [lineWidth, points, origin, rows] = line.split(' ');
    return [Number(lineWidth), points, ...parseRows(origin, rows)];
  });
}

/**
 * Draws a curve with the given tool: drags its line from the first point to
 * the second one and clicks the points after them, one for each bend.
 */
export function drawCurve(stage: ToolStage, points: [number, number][]): void {
  const [start, end, ...bends] = points;
  stage.drag(start, end);
  for (const bend of bends) {
    stage.drag(bend, bend);
  }
}

/**
 * Expects the tool to show exactly what Windows 95 Paint showed for the same
 * curve: in the picture once both bends are set, as a preview until then.
 */
export function expectToDrawCurveLikeWindows95(
  tool: Tool,
  [lineWidth, points, [left, top], expected]: Win95Curve,
): void {
  const stage = new ToolStage(tool);
  stage.drawingContext.lineWidth = lineWidth;
  const positions = parseCorners(points);

  drawCurve(stage, positions);

  const isFinished = positions.length === 4;
  const shown = isFinished ? stage.context : stage.previewContext;
  const unused = isFinished ? stage.previewContext : stage.context;
  const width = expected[0]?.length ?? 0;
  expect(shown.draw(left, top, width, expected.length)).toEqual(expected);
  // Nothing is painted outside the rows of the fixture.
  expect(shown.pixels.size).toBe(countPixels(expected));
  expect(unused.pixels.size).toBe(0);
}

/**
 * A scene filled by Windows 95 Paint: its name, the steps with the Fill With
 * Color tool and the picture before and after them, row by row. The steps are
 * joined by ">": "<button>:<x>,<y>" is a click with the left or the right
 * button, "<button>:<x>,<y>;<x>,<y>" a press at the first position that is
 * released at the second one.
 */
export type Win95Fill = [
  name: string,
  steps: string,
  before: string[],
  after: string[],
];

/**
 * Reads the scenes measured in Windows 95 Paint from the given fixture files.
 * Every line holds the name, the steps and the rows of the two pictures,
 * written like the rows of a polygon. The symbols of the pixels are those of
 * the palette of the fake picture.
 */
export function readFills(
  fixtureDirectory: string,
  fileNames: string[],
): Win95Fill[] {
  return readLines(fixtureDirectory, fileNames).map((line): Win95Fill => {
    const [name, steps, before, after] = line.split(' ');
    return [
      name,
      steps,
      before.split('/').map(expandRuns),
      after.split('/').map(expandRuns),
    ];
  });
}

/**
 * A stroke drawn by Windows 95 Paint: the line width, the drag ("<dx>x<dy>")
 * and the painted pixels as "<x>,<y>", relative to the start of the drag. A
 * drag that leads to several positions, one after the other, joins them with
 * ">", each relative to the start. Between them, "+" and "-" stand for a
 * press of the key that makes the tool one pixel larger or smaller, "S" for
 * the Shift key going down and "s" for the key going up.
 */
export type Win95Stroke = [lineWidth: number, drag: string, pixels: string[]];

/**
 * Sets the size that a tool draws its strokes with.
 */
type SetStrokeSize = (drawingContext: DrawingContext, size: number) => void;

/**
 * Reads the strokes measured in Windows 95 Paint from the given fixture files.
 * Every line holds the line width, the drag, the position of the first row
 * relative to the start of the drag ("<left>,<top>") and the rows from top to
 * bottom, separated by "/". A row lists its runs of painted pixels as
 * "<first>-<last>" or as a single column, counted from that left position.
 */
export function readStrokes(
  fixtureDirectory: string,
  fileNames: string[],
): Win95Stroke[] {
  return readLines(fixtureDirectory, fileNames).map(parseStroke);
}

function parseStroke(line: string): Win95Stroke {
  const [lineWidth, drag, origin, rows] = line.split(' ');
  const [left, top] = origin.split(',').map(Number);
  const pixels = rows
    .split('/')
    .flatMap((row, y) => parseRuns(row).map((x) => `${left + x},${top + y}`));
  return [Number(lineWidth), drag, pixels];
}

/**
 * Returns the columns of the runs in a row: "0-2,5" stands for 0, 1, 2 and 5.
 */
function parseRuns(row: string): number[] {
  const columns: number[] = [];
  for (const run of row.split(',').filter(Boolean)) {
    const [first, last = first] = run.split('-').map(Number);
    for (let column = first; column <= last; column++) {
      columns.push(column);
    }
  }
  return columns;
}

/**
 * Expects the tool to paint exactly the pixels that Windows 95 Paint painted
 * for the same drag. The line width of the stroke is the size the tool draws
 * with: the line width of the drawing context, unless the given function sets
 * another size.
 */
export function expectToStrokeLikeWindows95(
  tool: Tool,
  [lineWidth, drag, expected]: Win95Stroke,
  setSize: SetStrokeSize = (drawingContext, size) => {
    drawingContext.lineWidth = size;
  },
): void {
  const stage = new ToolStage(tool);
  let size = lineWidth;
  let position: [number, number] = [0, 0];
  setSize(stage.drawingContext, size);

  stage.press(position);
  for (const step of drag.split('>')) {
    if (step === 'S' || step === 's') {
      // The tools hear of the Shift key when the pointer moves the next time.
      stage.drawingContext.shiftKey = step === 'S';
      continue;
    }

    if (step === '+' || step === '-') {
      size += step === '+' ? 1 : -1;
      setSize(stage.drawingContext, size);
    } else {
      position = step.split('x').map(Number) as [number, number];
    }
    // The canvas reports the pointer's position again when the size changes.
    stage.moveTo(position);
  }
  stage.release(position);

  expect(new Set(stage.context.pixels.keys())).toEqual(new Set(expected));
}

/**
 * Checks one aspect of the behavior all shape tools share. The given rows are
 * what the tool draws, with an outline of one pixel and without an outline,
 * for a drag across a box of 6 by 4 pixels.
 */
type ShapeToolCheck = (tool: Tool, outline: string[], solid: string[]) => void;

/**
 * The behavior all shape tools share, as a table for test.each: a description
 * and the function that checks it.
 */
export const shapeToolBehaviors: [string, ShapeToolCheck][] = [
  [
    'draws into the box of the drag, whatever its direction',
    (tool, outline) => {
      const drags: [[number, number], [number, number]][] = [
        [
          [10, 5],
          [16, 9],
        ],
        [
          [16, 9],
          [10, 5],
        ],
        [
          [10, 9],
          [16, 5],
        ],
        [
          [16, 5],
          [10, 9],
        ],
      ];
      for (const [from, to] of drags) {
        const stage = new ToolStage(tool);

        stage.drag(from, to);

        expect(stage.context.draw(10, 5, 6, 4)).toEqual(outline);
        expect(stage.context.pixels.size).toBe(countPixels(outline));
      }
    },
  ],
  [
    'uses the fill color for a shape without an outline',
    (tool, _outline, solid) => {
      const stage = new ToolStage(tool);
      stage.drawingContext.fillStyle = fillStyles.solid;

      stage.drag([10, 5], [16, 9]);

      expect(stage.context.draw(10, 5, 6, 4)).toEqual(solid);
    },
  ],
  [
    'shows a preview while the pointer is moved',
    (tool, outline) => {
      const stage = new ToolStage(tool);

      stage.press([10, 5]);
      stage.moveTo([30, 20]);
      stage.moveTo([16, 9]);

      expect(stage.previewContext.draw(10, 5, 6, 4)).toEqual(outline);
      expect(stage.previewContext.pixels.size).toBe(countPixels(outline));
      expect(stage.context.pixels.size).toBe(0);
    },
  ],
  [
    'removes the preview when the shape is drawn',
    (tool, outline) => {
      const stage = new ToolStage(tool);

      stage.drag([10, 5], [16, 9]);

      expect(stage.previewContext.pixels.size).toBe(0);
      expect(stage.context.pixels.size).toBe(countPixels(outline));
    },
  ],
  [
    'draws nothing without a canvas',
    (tool) => {
      const stage = new ToolStage(tool);
      stage.drawingContext.canvas = null;

      stage.drag([10, 5], [16, 9]);

      expect(stage.context.pixels.size).toBe(0);
      expect(stage.previewContext.pixels.size).toBe(0);
    },
  ],
  ['reports the start and the size of the drag', expectToReportDrag],
  [
    'shows a shape that is as wide as high while the Shift key is held',
    (tool) => {
      const held = new ToolStage(tool);
      held.drawingContext.shiftKey = true;
      const plain = new ToolStage(tool);

      held.press([10, 5]);
      held.moveTo([16, 9]);
      plain.press([10, 5]);
      plain.moveTo([14, 9]);

      expect(held.previewContext.pixels).toEqual(plain.previewContext.pixels);
      expect(held.previewContext.pixels.size).toBeGreaterThan(0);
      // Measured in Windows 95 Paint: the status bar shows the size of the
      // square, not how far the pointer was dragged.
      expect(held.statusBar).toEqual({
        coordinate: { x: 10, y: 5 },
        area: { width: 5, height: 5 },
      });
    },
  ],
  [
    'looks at the Shift key again when the pointer is released',
    (tool, outline) => {
      // Measured in Windows 95 Paint: a key that is released before the
      // button does not count, a key that is pressed before the release does.
      const released = new ToolStage(tool);
      released.drawingContext.shiftKey = true;
      released.press([10, 5]);
      released.moveTo([16, 9]);
      released.drawingContext.shiftKey = false;
      released.release([16, 9]);
      expect(released.context.draw(10, 5, 6, 4)).toEqual(outline);

      const pressed = new ToolStage(tool);
      const square = new ToolStage(tool);
      pressed.press([10, 5]);
      pressed.moveTo([16, 9]);
      pressed.drawingContext.shiftKey = true;
      pressed.release([16, 9]);
      square.drag([10, 5], [14, 9]);
      expect(pressed.context.pixels).toEqual(square.context.pixels);
    },
  ],
];

/**
 * Expects the tool to report a drag to the status bar like the shape tools of
 * Windows 95 Paint: the start of the drag and a size that counts both ends and
 * is negative to the left and upwards.
 */
export function expectToReportDrag(tool: Tool): void {
  const stage = new ToolStage(tool);

  stage.press([10, 5]);
  expect(stage.statusBar).toEqual({
    coordinate: { x: 10, y: 5 },
    area: { width: 1, height: 1 },
  });

  stage.moveTo([16, 9]);
  expect(stage.statusBar).toEqual({
    coordinate: { x: 10, y: 5 },
    area: { width: 7, height: 5 },
  });

  stage.moveTo([4, 2]);
  expect(stage.statusBar).toEqual({
    coordinate: { x: 10, y: 5 },
    area: { width: -7, height: -4 },
  });

  stage.release([4, 2]);
  expect(stage.statusBar.area).toBeFalsy();
}

function countPixels(rows: string[]): number {
  return rows.join('').replace(/\./g, '').length;
}
