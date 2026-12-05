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
   */
  readonly statusBar: Record<string, unknown> = {};
  readonly drawingContext = {
    canvas: this.context.canvas,
    context: this.context,
    previewContext: this.previewContext,
    fillStyle: fillStyles.outline,
    lineWidth: 1,
    element: {
      dispatchEvent: ({ type, detail }: CustomEvent) => {
        this.statusBar[type] = detail;
        return true;
      },
    },
  } as unknown as DrawingContext;

  constructor(readonly tool: Tool) {}

  press(position: [number, number]): void {
    this.tool.onPointerDown?.(...position, this.drawingContext, color);
  }

  moveTo(position: [number, number]): void {
    this.tool.onPointerMove?.(...position, this.drawingContext, color);
  }

  release(position: [number, number]): void {
    this.tool.onPointerUp?.(...position, this.drawingContext, color);
  }

  /**
   * Presses the pointer at the first position, moves it to the second one and
   * releases it there.
   */
  drag(from: [number, number], to: [number, number]): void {
    this.press(from);
    this.moveTo(to);
    this.release(to);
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
  return fileNames.flatMap((fileName) =>
    readFileSync(join(fixtureDirectory, fileName), 'utf8')
      .split('\n')
      .filter((line) => line && !line.startsWith('#'))
      .map((line): Win95Shape => {
        const [fillStyle, lineWidth, size, shape] = line.split(' ');
        const [width, height] = size.split('x').map(Number);
        const rows =
          shape === '-'
            ? new Array<string>(Math.abs(height)).fill(
                '.'.repeat(Math.abs(width)),
              )
            : shape.split('/').flatMap((part) => {
                const [row, count = '1'] = part.split('*');
                return new Array<string>(Number(count)).fill(row);
              });
        return [fillStyle, Number(lineWidth), size, rows];
      }),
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
 * A stroke drawn by Windows 95 Paint: the line width, the drag ("<dx>x<dy>")
 * and the painted pixels as "<x>,<y>", relative to the start of the drag.
 */
export type Win95Stroke = [lineWidth: number, drag: string, pixels: string[]];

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
  return fileNames.flatMap((fileName) =>
    readFileSync(join(fixtureDirectory, fileName), 'utf8')
      .split('\n')
      .filter((line) => line && !line.startsWith('#'))
      .map(parseStroke),
  );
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
 * for the same drag.
 */
export function expectToStrokeLikeWindows95(
  tool: Tool,
  [lineWidth, drag, expected]: Win95Stroke,
): void {
  const [dx, dy] = drag.split('x').map(Number);
  const stage = new ToolStage(tool);
  stage.drawingContext.lineWidth = lineWidth;

  stage.drag([0, 0], [dx, dy]);

  expect([...stage.context.pixels.keys()].sort()).toEqual([...expected].sort());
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
