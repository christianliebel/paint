import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DrawingContext } from '../models/drawing-context';
import type { FillStyle } from '../models/fill-style';
import type { ToolColor } from '../models/tool';
import { EllipseTool } from './ellipse';

const color: ToolColor = {
  stroke: { key: 'primary', value: 'stroke' },
  fill: { key: 'secondary', value: 'fill' },
};

const fillStyles: Record<string, FillStyle> = {
  outline: { stroke: true, fill: false },
  filled: { stroke: true, fill: true },
  solid: { stroke: false, fill: true },
};

/**
 * Stands in for a 2D context and remembers the color of every painted pixel.
 */
class FakeContext {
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
 * Reads the shapes measured in Windows 95 Paint. Every line holds the fill
 * style, the line width, the size of the dragged box and the rows of that
 * box. "<row>*<n>" stands for n equal rows, "-" for a drag that draws nothing.
 */
function readShapes(fileName: string): [string, number, string, string[]][] {
  return readFileSync(join(__dirname, '__fixtures__', fileName), 'utf8')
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

describe('EllipseTool', () => {
  let tool: EllipseTool;
  let context: FakeContext;
  let previewContext: FakeContext;
  let drawingContext: DrawingContext;

  function drag(from: [number, number], to: [number, number]): void {
    tool.onPointerDown(...from);
    tool.onPointerMove(...to, drawingContext, color);
    tool.onPointerUp(...to, drawingContext, color);
  }

  beforeEach(() => {
    tool = new EllipseTool();
    context = new FakeContext();
    previewContext = new FakeContext();
    drawingContext = {
      canvas: context.canvas,
      context,
      previewContext,
      fillStyle: fillStyles.outline,
      lineWidth: 1,
    } as unknown as DrawingContext;
  });

  describe.each([
    'win95-ellipse-outline.txt',
    'win95-ellipse-wide-outline.txt',
    'win95-ellipse-filled.txt',
    'win95-ellipse-solid.txt',
  ])('draws the shapes of %s like Windows 95', (fileName) => {
    test.each(readShapes(fileName))(
      '%s, line width %i, %s',
      (fillStyle, lineWidth, size, expected) => {
        const [width, height] = size.split('x').map(Number);
        drawingContext.fillStyle = fillStyles[fillStyle];
        drawingContext.lineWidth = lineWidth;

        drag([10, 5], [10 + width, 5 + height]);

        expect(context.draw(10, 5, width, height)).toEqual(expected);
        // Nothing is painted outside the dragged box.
        expect(context.pixels.size).toBe(
          expected.join('').replace(/\./g, '').length,
        );
      },
    );
  });

  test.each<[string, [number, number], [number, number]]>([
    ['down and to the right', [10, 5], [16, 9]],
    ['up and to the left', [16, 9], [10, 5]],
    ['up and to the right', [10, 9], [16, 5]],
    ['down and to the left', [16, 5], [10, 9]],
  ])('draws into the box of the drag %s', (_direction, from, to) => {
    drag(from, to);

    expect(context.draw(9, 4, 8, 6)).toEqual([
      '........',
      '..####..',
      '.#....#.',
      '.#....#.',
      '..####..',
      '........',
    ]);
  });

  test('uses the fill color for a shape without an outline', () => {
    drawingContext.fillStyle = fillStyles.solid;

    drag([10, 5], [16, 9]);

    expect(context.draw(10, 5, 6, 4)).toEqual([
      '.oooo.',
      'oooooo',
      'oooooo',
      '.oooo.',
    ]);
  });

  test('shows a preview while the pointer is moved', () => {
    tool.onPointerDown(10, 5);
    tool.onPointerMove(30, 20, drawingContext, color);
    tool.onPointerMove(16, 9, drawingContext, color);

    expect(previewContext.draw(10, 5, 6, 4)).toEqual([
      '.####.',
      '#....#',
      '#....#',
      '.####.',
    ]);
    expect(previewContext.pixels.size).toBe(12);
    expect(context.pixels.size).toBe(0);
  });

  test('removes the preview when the ellipse is drawn', () => {
    drag([10, 5], [16, 9]);

    expect(previewContext.pixels.size).toBe(0);
    expect(context.pixels.size).toBe(12);
  });

  test('draws nothing without a canvas', () => {
    drawingContext.canvas = null;

    drag([10, 5], [16, 9]);

    expect(context.pixels.size).toBe(0);
    expect(previewContext.pixels.size).toBe(0);
  });
});
