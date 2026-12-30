import { getBrushStroke } from '../helpers/brush-stroke';
import type { Rgb } from '../helpers/color-to-rgb';
import { getPixelColor } from '../helpers/black-and-white';
import { fillBlocks } from '../helpers/fill-line';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor } from '../models/tool';
import type { ToolCursor } from '../models/tool-cursor';
import { FreehandTool } from './freehand';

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
  /**
   * Whether a button is down for a stroke.
   */
  private isPressed = false;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    this.isPressed = true;
    super.onPointerDown(x, y, drawingContext, color);
  }

  onPointerUp(): boolean {
    this.isPressed = false;
    return super.onPointerUp();
  }

  /**
   * Nothing to discard: Undo goes on to take back the last step.
   */
  onCancel(): boolean {
    this.isPressed = false;
    return false;
  }

  /**
   * Measured in Windows 95 Paint: the square drawn under the pointer
   * before the menu bar was made active by Alt, Alt+F or F10 stays where it
   * was under the arrow while the pointer moves 20 pixels; at the end of
   * the bar it is drawn where the pointer is at once, before any move (2
   * of 2 each). See Canvas.showKeptMark() for the other ends of the bar. A
   * pointer that comes over the picture while a menu is open has no square
   * (one reading).
   */
  keepsMarkInMenuMode(): boolean {
    return true;
  }

  /**
   * Shows the square of the eraser under the pointer.
   *
   * Measured in Windows 95 Paint: the square has a black outline and shows
   * the secondary color inside, in black and white its pattern, see
   * getToolCursorFill(). The outline is one pixel of the screen wide,
   * however much the picture is enlarged, so the canvas draws the square,
   * not the tool. At normal size, the erasers of one and two pixels are too
   * small to show anything inside.
   *
   * Measured in Windows 95 Paint as well, with the eraser of eight pixels
   * moved without a button over the sides of a polygon that Undo left on
   * the screen, once a step has been recorded over them: the square takes
   * them off the screen where it passes, x 246 to 253 of a side for the
   * pointer at x 250, and they never come back, neither by a press of the
   * Polygon tool nor by Undo (1 of 1; on the way to a click, 1 of 1), see
   * History.leaveOutPixels(). A fast move takes them off only in the
   * squares at the positions the pointer reports, with gaps between them
   * (2 of 2). The square shows and takes them off only while the pointer
   * is on a pixel of the picture, also on the pixel at its left, right and
   * bottom edge; with the pointer 1, 2, 4 or 8 pixels beyond one of these
   * edges, over the grey area or over the handle at the corner, the pointer
   * is the plain arrow and nothing is taken off, also where the square
   * would reach into the picture (2 of 2 each). The square at the edges
   * takes off also sides that no step holds yet (2 of 2). So does the top
   * edge: nothing with the pointer 1, 2, 4 or 7 pixels above the top row,
   * and on that row the lower part of the square shows and takes off the
   * side's columns under it, x 246 to 253 for the pointer at x 250 (3 of
   * 3). Not measured: a square over such sides away from the edges, which
   * takes them off here as well. Seen, not
   * explained: when the Eraser is chosen, the pixel at the last corner of
   * such sides turns white (2 of 2); here it stays.
   */
  onPointerHover(
    x: number,
    y: number,
    { canvas, element, eraserSize, colors, history }: DrawingContext,
  ): void {
    if (!canvas) {
      return;
    }

    const isInPicture =
      x >= 0 && x < canvas.width && y >= 0 && y < canvas.height;
    const [left, top, size] = this.getFillRectArgs(x, y, eraserSize);
    const detail: ToolCursor | undefined = isInPicture
      ? { x: left, y: top, size, color: colors.secondary }
      : undefined;
    if (isInPicture && !this.isPressed && history) {
      history.leaveOutPixels({ x: left, y: top, width: size, height: size });
    }
    element?.dispatchEvent(
      new CustomEvent('tool-cursor', { detail, bubbles: true, composed: true }),
    );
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

  /**
   * Returns twice the size of the eraser. Measured in Windows 95 Paint with
   * the eraser of eight pixels, over the sides of a polygon that Undo left
   * on the screen: a stroke from (270, 90) to (310, 130) makes the part of
   * them in the box around it, 16 pixels wider on the left and below, part
   * of the picture (2 of 2), a click the part up to 16 pixels to its right
   * (1 of 1), and a stroke elsewhere none (1 of 1); a stroke from (250, 60)
   * down to (250, 140) x 234 to 266 of a side across it (1 of 1). Not
   * measured: the other sizes, which take twice their size here.
   */
  protected getStepBoxMargin({ eraserSize }: DrawingContext): number {
    return 2 * eraserSize;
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
    { stroke, fill }: ToolColor,
    drawingContext: DrawingContext,
  ): void {
    const { context } = drawingContext;
    if (!context) {
      return;
    }

    if (stroke.key === 'primary') {
      context.fillStyle = fill.value;
      fillBlocks(blocks, context);
    } else {
      replaceColor(
        blocks,
        getPixelColor(fill.value, drawingContext),
        getPixelColor(stroke.value, drawingContext),
        context,
      );
    }
  }
}

/**
 * The color a pixel of the picture is to have, or to be compared with.
 */
type PixelColor = (x: number, y: number) => Rgb;

/**
 * The number of rows of the picture that the Color Eraser reads at once.
 */
const BAND_HEIGHT = 64;

/**
 * Gives the pixels of the blocks that have the first color the second one.
 * The other pixels stay as they are. Each color is given for every pixel.
 *
 * Measured in Windows 95 Paint, in black and white: with black as the
 * primary and a pattern as the secondary color, the black pixels became the
 * pattern's pixels; with a pattern as the primary and white as the secondary
 * color, every pixel of a stroke over an area of that pattern became white.
 * So each pixel is compared with the primary's pattern at that pixel.
 *
 * A stroke that runs diagonally covers only a few pixels of the box around
 * it. So the picture is read and written in bands of rows, each as wide as
 * the stroke is there, instead of that whole box.
 */
function replaceColor(
  blocks: PixelBlock[],
  color: PixelColor,
  replacement: PixelColor,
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

  for (const rows of bands.values()) {
    replaceColorInRows(rows, color, replacement, context);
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
  color: PixelColor,
  replacement: PixelColor,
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
      const match = color(x, row.y);
      if (
        data[index] === match.r &&
        data[index + 1] === match.g &&
        data[index + 2] === match.b
      ) {
        const { r, g, b } = replacement(x, row.y);
        data[index] = r;
        data[index + 1] = g;
        data[index + 2] = b;
      }
    }
  }
  context.putImageData(imageData, left, top);
}
