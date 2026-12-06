import { fillBlocks } from '../helpers/fill-line';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

/**
 * A tool that draws a stroke while the pointer is moved with a button held,
 * like the Pencil, the Brush and the Eraser.
 *
 * Measured in Windows 95 Paint: such a tool leaves its mark where it is
 * pressed. Every position the pointer reaches is connected with the one
 * before, see getStroke(). Nothing is stamped on the pixels in between.
 */
export abstract class FreehandTool implements Tool {
  /**
   * The last two positions of the pointer: the ends of the piece of the
   * stroke that was drawn last.
   */
  private from: Point = { x: 0, y: 0 };
  private to: Point = { x: 0, y: 0 };

  /**
   * The colors of the button that the stroke was started with.
   */
  private color?: ToolColor;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    this.color = color;
    this.from = this.to = { x, y };
    this.draw(drawingContext);
  }

  /**
   * Measured in Windows 95 Paint: when the size of the tool changes during a
   * stroke, the piece between the last two positions of the pointer is drawn
   * again at once, with the new size. The canvas reports the position of the
   * pointer once more for that, so a pointer that has not moved gets the last
   * piece again.
   */
  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    if (x !== this.to.x || y !== this.to.y) {
      this.from = this.to;
      this.to = { x, y };
    }
    this.draw(drawingContext);
  }

  /**
   * Returns what the tool draws when the pointer moves from one point to
   * another with the settings of the drawing context. If both points are the
   * same, that is the mark of a press.
   */
  protected abstract getStroke(
    from: Point,
    to: Point,
    drawingContext: DrawingContext,
  ): PixelBlock[];

  /**
   * Paints a piece of the stroke into the picture: in the color of the
   * pressed button, unless the tool does something else with these pixels.
   */
  protected paint(
    blocks: PixelBlock[],
    context: CanvasRenderingContext2D,
    color: ToolColor,
  ): void {
    context.fillStyle = color.stroke.value;
    fillBlocks(blocks, context);
  }

  private draw(drawingContext: DrawingContext): void {
    const { context } = drawingContext;
    if (context && this.color) {
      this.paint(
        this.getStroke(this.from, this.to, drawingContext),
        context,
        this.color,
      );
    }
  }
}
