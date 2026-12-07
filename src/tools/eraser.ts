import { getBrushStroke } from '../helpers/brush-stroke';
import { clearContext } from '../helpers/clear-context';
import { fillBlocks } from '../helpers/fill-line';
import { hexToRgb } from '../helpers/hex-to-rgb';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor } from '../models/tool';
import { FreehandTool } from './freehand';

/**
 * The red, green and blue part of a color.
 */
type Rgb = ReturnType<typeof hexToRgb>;

/**
 * Measured in Windows 95 Paint: the Eraser draws strokes like the square
 * brush of its size, see getBrushStroke(). With the primary button, it paints
 * them in the secondary color. With the other button, it is the Color Eraser:
 * in the same strokes, it only replaces the primary color by the secondary
 * one.
 *
 * The strokes are checked against those measured in Windows 95 with erasers
 * of 1 to 4, 6, 8, 10 and 13 pixels.
 */
export class EraserTool extends FreehandTool {
  onPointerHover(
    x: number,
    y: number,
    { canvas, previewContext, eraserSize, colors }: DrawingContext,
  ): void {
    // TODO: Eraser outline remains 1px when zoomed in, and above grid.
    if (canvas && previewContext) {
      clearContext(previewContext);

      if (x > 0 && x < canvas.width && y > 0 && y < canvas.height) {
        previewContext.fillStyle = 'black';
        previewContext.fillRect(...this.getFillRectArgs(x, y, eraserSize));
        // The smallest erasers are too small to show what is inside them.
        if (eraserSize > 2) {
          previewContext.fillStyle = colors.secondary;
          previewContext.fillRect(
            ...this.getFillRectArgs(x, y, eraserSize - 2),
          );
        }
      }
    }
  }

  /**
   * Returns the square the eraser covers at the given pixel. Measured in
   * Windows 95 Paint: an eraser without a center pixel extends one pixel
   * further to the top and to the left.
   */
  getFillRectArgs(
    x: number,
    y: number,
    eraserSize: number,
  ): [number, number, number, number] {
    const offset = Math.floor(eraserSize / 2);
    return [x - offset, y - offset, eraserSize, eraserSize];
  }

  protected getStroke(
    from: Point,
    to: Point,
    { eraserSize }: DrawingContext,
  ): PixelBlock[] {
    return getBrushStroke(from, to, { type: 'square', size: eraserSize });
  }

  /**
   * The colors are those of the pressed button: the fill color is the color
   * that the other button draws with.
   */
  protected paint(
    blocks: PixelBlock[],
    context: CanvasRenderingContext2D,
    { stroke, fill }: ToolColor,
  ): void {
    if (stroke.key === 'primary') {
      context.fillStyle = fill.value;
      fillBlocks(blocks, context);
    } else {
      replaceColor(blocks, fill.value, stroke.value, context);
    }
  }
}

/**
 * The number of rows of the picture that the Color Eraser reads at once.
 */
const BAND_HEIGHT = 64;

/**
 * Gives the pixels of the blocks that have the first color the second one.
 * The other pixels stay as they are.
 *
 * A stroke that runs diagonally covers only a few pixels of the box around
 * it. So the picture is read and written in bands of rows, each as wide as
 * the stroke is there, instead of that whole box.
 */
function replaceColor(
  blocks: PixelBlock[],
  color: string,
  replacement: string,
  context: CanvasRenderingContext2D,
): void {
  const bands = new Map<number, PixelBlock[]>();
  for (const row of getRows(blocks, context.canvas)) {
    const band = Math.floor(row.y / BAND_HEIGHT);
    const rows = bands.get(band);
    if (rows) {
      rows.push(row);
    } else {
      bands.set(band, [row]);
    }
  }

  const match = hexToRgb(color);
  const paint = hexToRgb(replacement);
  for (const rows of bands.values()) {
    replaceColorInRows(rows, match, paint, context);
  }
}

/**
 * Returns the rows of the blocks, each one pixel high, as far as they lie in
 * the picture.
 */
function getRows(
  blocks: PixelBlock[],
  { width, height }: { width: number; height: number },
): PixelBlock[] {
  return blocks.flatMap((block) => {
    const x = Math.max(block.x, 0);
    const end = Math.min(block.x + block.width, width);
    const bottom = Math.min(block.y + block.height, height);
    const rows: PixelBlock[] = [];
    for (let y = Math.max(block.y, 0); y < bottom && x < end; y++) {
      rows.push({ x, y, width: end - x, height: 1 });
    }
    return rows;
  });
}

/**
 * Replaces a color in the given rows of pixels. The box around the rows is
 * read from the picture and written back as a whole.
 */
function replaceColorInRows(
  rows: PixelBlock[],
  match: Rgb,
  { r, g, b }: Rgb,
  context: CanvasRenderingContext2D,
): void {
  const left = Math.min(...rows.map(({ x }) => x));
  const top = Math.min(...rows.map(({ y }) => y));
  const width = Math.max(...rows.map((row) => row.x + row.width)) - left;
  const height = Math.max(...rows.map(({ y }) => y)) + 1 - top;

  const imageData = context.getImageData(left, top, width, height);
  const { data } = imageData;
  for (const row of rows) {
    for (let x = row.x; x < row.x + row.width; x++) {
      const index = 4 * ((row.y - top) * width + (x - left));
      if (
        data[index] === match.r &&
        data[index + 1] === match.g &&
        data[index + 2] === match.b
      ) {
        data[index] = r;
        data[index + 1] = g;
        data[index + 2] = b;
      }
    }
  }
  context.putImageData(imageData, left, top);
}
