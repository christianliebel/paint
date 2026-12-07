import { join } from 'node:path';
import { hexToRgb } from '../helpers/hex-to-rgb';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor } from '../models/tool';
import {
  color,
  expectToStrokeLikeWindows95,
  readStrokes,
  ToolStage,
} from '../testing/win95-shapes';
import { EraserTool } from './eraser';

const strokes = readStrokes(join(__dirname, '__fixtures__'), [
  'win95-eraser.txt',
]);

/**
 * The colors of the pictures below, by their symbol.
 */
const palette: Record<string, string> = {
  r: '#ff0000',
  g: '#00ff00',
  b: '#0000ff',
};

/**
 * Stands in for a 2D context whose pixels can be read and written, as the
 * Color Eraser needs it. The rows hold a symbol of the palette for every
 * pixel.
 */
class Picture {
  fillStyle = '';
  /**
   * How many pixels have been read from the picture so far.
   */
  pixelsRead = 0;
  private readonly pixels: string[][];

  constructor(rows: string[]) {
    this.pixels = rows.map((row) => [...row].map((symbol) => palette[symbol]));
  }

  get canvas(): { width: number; height: number } {
    return { width: this.pixels[0].length, height: this.pixels.length };
  }

  get rows(): string[] {
    const symbols = Object.keys(palette);
    return this.pixels.map((row) =>
      row
        .map((hex) => symbols.find((symbol) => palette[symbol] === hex))
        .join(''),
    );
  }

  fillRect(x: number, y: number, width: number, height: number): void {
    for (let row = y; row < y + height; row++) {
      for (let column = x; column < x + width; column++) {
        this.pixels[row][column] = this.fillStyle;
      }
    }
  }

  getImageData(left: number, top: number, width: number, height: number) {
    const data = new Uint8ClampedArray(4 * width * height);
    this.pixelsRead += width * height;
    this.pixels.slice(top, top + height).forEach((row, y) => {
      row.slice(left, left + width).forEach((hex, x) => {
        const { r, g, b } = hexToRgb(hex);
        data.set([r, g, b, 255], 4 * (y * width + x));
      });
    });
    return { data, width, height };
  }

  putImageData(
    { data, width, height }: ReturnType<Picture['getImageData']>,
    left: number,
    top: number,
  ): void {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = 4 * (y * width + x);
        this.pixels[top + y][left + x] =
          '#' +
          [...data.slice(index, index + 3)]
            .map((value) => value.toString(16).padStart(2, '0'))
            .join('');
      }
    }
  }
}

describe('EraserTool', () => {
  const primaryButton: ToolColor = {
    stroke: { key: 'primary', value: palette.r },
    fill: { key: 'secondary', value: palette.b },
  };
  const secondaryButton: ToolColor = {
    stroke: { key: 'secondary', value: palette.b },
    fill: { key: 'primary', value: palette.r },
  };

  /**
   * Drags an eraser of two pixels along the upper two rows of a picture, from
   * its second pixel to its sixth, and returns the picture.
   */
  function erase(button: ToolColor): string[] {
    const picture = new Picture(['rrrrrrrr', 'rgrgrgrg', 'gggggggg']);
    drag(picture, 2, [2, 1], [5, 1], button);
    return picture.rows;
  }

  /**
   * Presses the button with an eraser of the given size at the first position
   * and moves the pointer to the second one.
   */
  function drag(
    picture: Picture,
    eraserSize: number,
    from: [number, number],
    to: [number, number],
    button: ToolColor,
  ): void {
    const drawingContext = {
      context: picture,
      eraserSize,
    } as unknown as DrawingContext;
    const tool = new EraserTool();

    tool.onPointerDown(...from, drawingContext, button);
    tool.onPointerMove(...to, drawingContext);
  }

  test.each(strokes)(
    'erases like Windows 95: size %i, pointer moved to %s',
    (...stroke) => {
      expectToStrokeLikeWindows95(
        new EraserTool(),
        stroke,
        (drawingContext, size) => {
          drawingContext.eraserSize = size;
        },
      );
    },
  );

  test('paints the secondary color with the primary button', () => {
    expect(erase(primaryButton)).toEqual(['rbbbbbrr', 'rbbbbbrg', 'gggggggg']);
  });

  // The Color Eraser.
  test('only replaces the primary color with the other button', () => {
    expect(erase(secondaryButton)).toEqual([
      'rbbbbbrr',
      'rgbgbgrg',
      'gggggggg',
    ]);
  });

  // An eraser of two pixels reaches one pixel beyond the top and the left of
  // the pointer.
  test('replaces colors up to the edge of the picture', () => {
    const picture = new Picture(['rrrrr', 'rrrrr', 'rrrrr']);

    drag(picture, 2, [0, 0], [2, 0], secondaryButton);

    expect(picture.rows).toEqual(['bbbrr', 'rrrrr', 'rrrrr']);
  });

  test('reads the picture along a diagonal stroke, not the whole box around it', () => {
    const size = 300;
    const picture = new Picture(new Array<string>(size).fill('r'.repeat(size)));

    drag(picture, 1, [0, 0], [size - 1, size - 1], secondaryButton);

    // Every row has one replaced pixel, on the diagonal.
    expect(picture.rows.map((row) => row.replace(/r/g, ''))).toEqual(
      new Array<string>(size).fill('b'),
    );
    expect(picture.rows.map((row) => row.indexOf('b'))).toEqual(
      Array.from({ length: size }, (_, index) => index),
    );
    expect(picture.pixelsRead).toBeLessThan((size * size) / 4);
  });

  test('erases in the picture at once, without a preview', () => {
    const stage = new ToolStage(new EraserTool());
    stage.drawingContext.eraserSize = 2;

    stage.drag([10, 5], [12, 5]);

    expect(stage.context.draw(9, 4, 4, 2)).toEqual(['oooo', 'oooo']);
    expect(stage.context.pixels.size).toBe(8);
    expect(stage.previewContext.pixels.size).toBe(0);
  });

  test('erases nothing without a canvas', () => {
    const stage = new ToolStage(new EraserTool());
    stage.drawingContext.context = null;

    stage.drag([10, 5], [12, 5]);

    expect(stage.context.pixels.size).toBe(0);
  });

  test('shows its square under the pointer, filled with the secondary color', () => {
    const stage = new ToolStage(new EraserTool());
    const { tool, drawingContext, previewContext } = stage;
    drawingContext.eraserSize = 4;

    tool.onPointerHover?.(20, 9, drawingContext, color);
    tool.onPointerHover?.(10, 5, drawingContext, color);

    expect(previewContext.pixels.size).toBe(16);
    expect(
      [3, 4, 5, 6].map((row) =>
        [8, 9, 10, 11]
          .map((column) => previewContext.pixels.get(`${column},${row}`))
          .join(' '),
      ),
    ).toEqual([
      'black black black black',
      'black fill fill black',
      'black fill fill black',
      'black black black black',
    ]);
  });

  test('shows nothing when the pointer is outside the picture', () => {
    const stage = new ToolStage(new EraserTool());
    const { tool, drawingContext, previewContext } = stage;
    drawingContext.eraserSize = 4;

    tool.onPointerHover?.(10, 5, drawingContext, color);
    tool.onPointerHover?.(-3, 5, drawingContext, color);

    expect(previewContext.pixels.size).toBe(0);
  });

  // Measured in Windows 95 Paint with a click of the eraser. The sizes other
  // than 4, 6, 8 and 10 are set with the plus and the minus key of the numeric
  // keypad.
  test.each([
    [1, 0],
    [4, -2],
    [8, -4],
    [9, -4],
    [12, -6],
    [74, -37],
  ])(
    'covers a square of %i pixels that begins %i pixels from the pointer',
    (size, start) => {
      expect(new EraserTool().getFillRectArgs(20, 30, size)).toEqual([
        20 + start,
        30 + start,
        size,
        size,
      ]);
    },
  );
});
