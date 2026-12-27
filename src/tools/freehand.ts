import { fillBlocks } from '../helpers/fill-line';
import type { StrokeLock } from '../helpers/stroke-lock';
import { followStrokeLock, getStrokeLock } from '../helpers/stroke-lock';
import { StepBox } from '../helpers/step-box';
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
   * Whether the Shift key locks the strokes of this tool to a direction.
   * Measured in Windows 95 Paint: it does so for the Pencil, but not for the
   * Brush and the Eraser.
   */
  protected readonly isLockedByShift: boolean = false;

  /**
   * The last two points that the stroke has reached: the ends of the piece
   * that was drawn last. They are positions of the pointer, unless the stroke
   * is locked to a direction.
   */
  private from: Point = { x: 0, y: 0 };
  private to: Point = { x: 0, y: 0 };

  /**
   * The direction that the stroke is locked to, if it is.
   */
  private lock?: StrokeLock;

  /**
   * Where the pointer was reported last. That is not where the stroke has
   * got to while the stroke is locked to a direction.
   */
  private pointer: Point = { x: 0, y: 0 };

  /**
   * The colors of the button that the stroke was started with.
   */
  private color?: ToolColor;

  /**
   * The part of the picture that the stroke changes, see getStepBox().
   */
  private readonly stepBox = new StepBox();

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    this.color = color;
    this.from = this.to = this.pointer = { x, y };
    this.lock = undefined;
    this.stepBox.clear();
    this.draw(drawingContext);
  }

  /**
   * Returns the part of the picture that the stroke changes: the box around
   * its points, wider by the tool's margin on every side, see
   * getStepBoxMargin().
   */
  getStepBox(): PixelBlock | undefined {
    return this.stepBox.get();
  }

  /**
   * Returns how many pixels the part of the picture that a stroke changes
   * reaches beyond the points that the stroke has reached.
   */
  protected abstract getStepBoxMargin(drawingContext: DrawingContext): number;

  /**
   * Measured in Windows 95 Paint: when the size of the tool changes during a
   * stroke, the piece that was drawn last is drawn again at once, with the
   * new size. The canvas reports the position of the pointer once more for
   * that. A pointer that has not moved takes the stroke no further, also not
   * along the direction that the stroke is locked to. But the change ends the
   * lock, unless the Shift key is held at that moment.
   */
  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    if (x !== this.pointer.x || y !== this.pointer.y) {
      this.pointer = { x, y };
      // A move that leaves a locked stroke where it is counts as well: the
      // piece that was drawn last is then a dot.
      this.from = this.to;
      this.to = this.getTarget(this.pointer, drawingContext);
    } else if (!drawingContext.shiftKey) {
      this.lock = undefined;
    }
    this.draw(drawingContext);
  }

  /**
   * Ends the stroke as a step. Measured in Windows 95 Paint: also a stroke
   * that changes no pixel is one, such as the Pencil on black in black, at
   * normal size and at 400 %, the Brush of every shape in black, its right
   * button in white on white, and the Eraser, both buttons, on white;
   * also a stroke released outside of the picture, which draws its part
   * inside up to the picture's edge and picks no color: the Pencil over
   * the grey or the tool box, the Brush over the grey, the color box, the
   * menu bar, the status bar, the tool box or outside of the window, and
   * the Eraser over the grey, the color box, the menu bar or outside of the
   * window. Measured in Windows 95 Paint as well (2 of 2 each): the Pencil
   * over the color box, the menu bar and the status bar, and the Eraser
   * over the status bar and the tool box. Not measured: the Pencil outside
   * of the window, a step here as well.
   */
  onPointerUp(): boolean {
    return true;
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
    color: ToolColor,
    { context }: DrawingContext,
  ): void {
    if (context) {
      context.fillStyle = color.stroke.value;
      fillBlocks(blocks, context);
    }
  }

  /**
   * Returns the point that the stroke goes to when the pointer has moved to
   * the given position.
   *
   * Measured in Windows 95 Paint with the Pencil: the first move of the
   * pointer with the Shift key held locks the stroke to a direction, see
   * getStrokeLock(), and the stroke keeps that direction, see
   * followStrokeLock(), until the pointer moves without the key. The key by
   * itself changes nothing: a lock survives a release of the key that is
   * followed by a press before the pointer moves again.
   */
  private getTarget(pointer: Point, { shiftKey }: DrawingContext): Point {
    if (!this.isLockedByShift || !shiftKey) {
      this.lock = undefined;
      return pointer;
    }

    this.lock ??= getStrokeLock(this.to, pointer);
    return followStrokeLock(this.lock, this.to, pointer);
  }

  private draw(drawingContext: DrawingContext): void {
    // Every piece ends where the next one starts, and the first one is the
    // point of the press.
    const margin = this.getStepBoxMargin(drawingContext);
    this.stepBox.add(this.to.x, this.to.y, margin);
    if (this.color) {
      this.paint(
        this.getStroke(this.from, this.to, drawingContext),
        this.color,
        drawingContext,
      );
    }
  }
}
