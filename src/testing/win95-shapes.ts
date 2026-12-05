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
  readonly drawingContext = {
    canvas: this.context.canvas,
    context: this.context,
    previewContext: this.previewContext,
    fillStyle: fillStyles.outline,
    lineWidth: 1,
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
 * Reads the shapes measured in Windows 95 Paint. Every line holds the fill
 * style, the line width, the size of the dragged box and the rows of that
 * box. "<row>*<n>" stands for n equal rows, "-" for a drag that draws nothing.
 */
function readShapes(path: string): [string, number, string, string[]][] {
  return readFileSync(path, 'utf8')
    .split('\n')
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [fillStyle, lineWidth, size, shape] = line.split(' ');
      const [width, height] = size.split('x').map(Number);
      const rows =
        shape === '-'
          ? new Array<string>(height).fill('.'.repeat(width))
          : shape.split('/').flatMap((part) => {
              const [row, count = '1'] = part.split('*');
              return new Array<string>(Number(count)).fill(row);
            });
      return [fillStyle, Number(lineWidth), size, rows];
    });
}

/**
 * Declares one test per shape in the given fixture files: The tool has to draw
 * exactly what Windows 95 Paint drew for the same drag.
 */
export function itDrawsLikeWindows95(
  createTool: () => Tool,
  fixtureDirectory: string,
  fileNames: string[],
): void {
  describe.each(fileNames)(
    'draws the shapes of %s like Windows 95',
    (fileName) => {
      test.each(readShapes(join(fixtureDirectory, fileName)))(
        '%s, line width %i, %s',
        (fillStyle, lineWidth, size, expected) => {
          const [width, height] = size.split('x').map(Number);
          const stage = new ToolStage(createTool());
          stage.drawingContext.fillStyle = fillStyles[fillStyle];
          stage.drawingContext.lineWidth = lineWidth;

          stage.drag([10, 5], [10 + width, 5 + height]);

          expect(stage.context.draw(10, 5, width, height)).toEqual(expected);
          // Nothing is painted outside the dragged box.
          expect(stage.context.pixels.size).toBe(countPixels(expected));
        },
      );
    },
  );
}

/**
 * Declares the tests for the behavior all shape tools share. The given rows
 * are what the tool draws, with an outline of one pixel and without an
 * outline, for a drag across a box of 6 by 4 pixels.
 */
export function itBehavesLikeAShapeTool(
  createTool: () => Tool,
  outline: string[],
  solid: string[],
): void {
  let stage: ToolStage;

  beforeEach(() => {
    stage = new ToolStage(createTool());
  });

  test.each<[string, [number, number], [number, number]]>([
    ['down and to the right', [10, 5], [16, 9]],
    ['up and to the left', [16, 9], [10, 5]],
    ['up and to the right', [10, 9], [16, 5]],
    ['down and to the left', [16, 5], [10, 9]],
  ])('draws into the box of the drag %s', (_direction, from, to) => {
    stage.drag(from, to);

    expect(stage.context.draw(10, 5, 6, 4)).toEqual(outline);
    expect(stage.context.pixels.size).toBe(countPixels(outline));
  });

  test('uses the fill color for a shape without an outline', () => {
    stage.drawingContext.fillStyle = fillStyles.solid;

    stage.drag([10, 5], [16, 9]);

    expect(stage.context.draw(10, 5, 6, 4)).toEqual(solid);
  });

  test('shows a preview while the pointer is moved', () => {
    stage.press([10, 5]);
    stage.moveTo([30, 20]);
    stage.moveTo([16, 9]);

    expect(stage.previewContext.draw(10, 5, 6, 4)).toEqual(outline);
    expect(stage.previewContext.pixels.size).toBe(countPixels(outline));
    expect(stage.context.pixels.size).toBe(0);
  });

  test('removes the preview when the shape is drawn', () => {
    stage.drag([10, 5], [16, 9]);

    expect(stage.previewContext.pixels.size).toBe(0);
    expect(stage.context.pixels.size).toBe(countPixels(outline));
  });

  test('draws nothing without a canvas', () => {
    stage.drawingContext.canvas = null;

    stage.drag([10, 5], [16, 9]);

    expect(stage.context.pixels.size).toBe(0);
    expect(stage.previewContext.pixels.size).toBe(0);
  });
}

function countPixels(rows: string[]): number {
  return rows.join('').replace(/\./g, '').length;
}
