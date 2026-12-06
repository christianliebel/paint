import { fillLine } from '../helpers/fill-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { ToolColor, Tool } from '../models/tool';

/**
 * Measured in Windows 95 Paint: the Pencil draws like the Line tool. Where it
 * is pressed, it leaves the dot of a click with the Line tool. Every position
 * the pointer reaches is connected with the one before by the line that the
 * Line tool draws between the two.
 *
 * The Pencil has a size of its own for that. It is one pixel, and only the
 * plus and the minus key change it, see changeToolSize().
 */
export class PencilTool implements Tool {
  /**
   * The last two positions of the pointer: the ends of the line drawn last.
   */
  private from: Point = { x: 0, y: 0 };
  private to: Point = { x: 0, y: 0 };

  onPointerDown(
    x: number,
    y: number,
    { context, pencilSize }: DrawingContext,
    color: ToolColor,
  ): void {
    if (context) {
      context.fillStyle = color.stroke.value;
      this.from = this.to = { x, y };
      fillLine(this.from, this.to, pencilSize, context);
    }
  }

  /**
   * Measured in Windows 95 Paint: when the size changes during a stroke, the
   * line between the last two positions of the pointer is drawn again at
   * once, with the new size. The canvas reports the position of the pointer
   * once more for that, so a pointer that has not moved gets the last line
   * again.
   */
  onPointerMove(
    x: number,
    y: number,
    { context, pencilSize }: DrawingContext,
  ): void {
    if (context) {
      if (x !== this.to.x || y !== this.to.y) {
        this.from = this.to;
        this.to = { x, y };
      }
      fillLine(this.from, this.to, pencilSize, context);
    }
  }
}
