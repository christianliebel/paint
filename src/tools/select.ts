import { clearContext } from '../helpers/clear-context';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import { drawAreaRectangle } from '../helpers/draw-area-rectangle';
import {
  discardSelection,
  letGoOfSelection,
  liftSelection,
  stampSelection,
} from '../helpers/selection';
import { updateContext } from '../helpers/update-context';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

/**
 * Selects a box in the picture and moves it.
 *
 * Measured in Windows 95 Paint: both ends of the drag belong to the box, so
 * it is one pixel wider and higher than the distance between them. The end
 * of the drag is held at the edge of the picture, at its first or last
 * column and row. A drag that has no width or no height after that selects
 * nothing.
 *
 * A drag that begins inside of the box moves it: the box is lifted off the
 * picture and follows the pointer, and the secondary color shows where it
 * was. With the Ctrl key held, the picture keeps the pixels and the box is a
 * copy of them; a box that floats already leaves a copy where it lies. With
 * the Shift key held, the box leaves a copy wherever the pointer gets to. A
 * press and a release without a move in between change nothing. A move by
 * one pixel of the screen is enough to lift the box, even if the pointer is
 * still over the same pixel of an enlarged picture.
 *
 * A press outside of the box lets go of it: it becomes part of the picture
 * where it lies. So does choosing another tool, showing the picture in
 * another size, the Esc key and every command that makes a tool finish what
 * it is drawing, like Save. Everything that was done with the box since it
 * was selected is one step for Undo. Undo while the box still floats, and
 * the other mouse button or Esc while it is dragged, take all of it back
 * and leave nothing selected. Undo with a box that has not been moved lets
 * go of it and takes back the last step as well.
 */
export class SelectTool implements Tool {
  /**
   * Where the drag began that selects a box.
   */
  private startPosition: Point = { x: 0, y: 0 };
  /**
   * While the selected box is dragged: the pixel of the box that the
   * pointer has taken hold of, counted from the first pixel of the box.
   */
  private grip?: Point;
  /**
   * Where on the screen the button was pressed, if the canvas has told.
   */
  private pressPosition?: Point;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _color?: ToolColor,
    screenPosition?: Point,
  ): void {
    this.pressPosition = screenPosition;
    const { selection } = drawingContext;
    if (selection && this.isInside(x, y, drawingContext)) {
      this.grip = { x: x - selection.x, y: y - selection.y };
      return;
    }

    this.grip = undefined;
    this.startPosition = { x, y };

    // Letting go of a floating box is a step that is recorded right away:
    // if the drag that begins now is cancelled, the picture goes back to
    // the last step, and that must not be the one before the box was moved.
    if (letGoOfSelection(drawingContext)) {
      drawingContext.history?.commit();
    }
    updateContext(drawingContext.element);
  }

  onPointerMove(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _color?: ToolColor,
    screenPosition?: Point,
  ): void {
    if (this.grip) {
      // A mouse reports a move when the pointer is on another pixel of the
      // screen. A pointer that trembles inside of the pixel it was pressed
      // in has not moved, so the box stays where it is and is not lifted.
      const { selection } = drawingContext;
      if (selection?.moving || !this.isAtPress(screenPosition)) {
        this.moveSelection(x, y, drawingContext);
      }
      return;
    }

    const { element, previewContext } = drawingContext;
    const endPosition = this.getEndPosition(x, y, drawingContext);
    drawAreaRectangle(this.startPosition, endPosition, previewContext);
    dispatchAreaEvent(this.startPosition, endPosition, element);
  }

  /**
   * Returns false after a move: the release is no step. The picture lacks
   * the box while it floats, and that must not be recorded.
   */
  onPointerUp(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _color?: ToolColor,
    screenPosition?: Point,
  ): boolean | void {
    if (this.grip) {
      this.endMove(x, y, drawingContext, screenPosition);
      return false;
    }

    const { element, previewContext } = drawingContext;
    clearContext(previewContext);

    dispatchAreaEndEvent(element);

    const start = this.startPosition;
    const end = this.getEndPosition(x, y, drawingContext);
    if (end.x === start.x || end.y === start.y) {
      return;
    }

    drawingContext.selection = {
      x: Math.min(start.x, end.x),
      y: Math.min(start.y, end.y),
      width: Math.abs(end.x - start.x) + 1,
      height: Math.abs(end.y - start.y) + 1,
    };
    updateContext(element);
  }

  /**
   * Returns whether there is a box that has been moved and not let go yet.
   * Undo takes that back.
   */
  isDrawing(drawingContext?: DrawingContext): boolean {
    return !!drawingContext?.selection?.pixels;
  }

  /**
   * Lets go of the selected box. Returns whether it has become part of the
   * picture at another place.
   */
  onFinish(drawingContext: DrawingContext): boolean {
    this.grip = undefined;
    const hadSelection = !!drawingContext.selection;
    const hasChanged = letGoOfSelection(drawingContext);
    if (hadSelection) {
      // The frame goes even if nothing else changes.
      updateContext(drawingContext.element);
    }
    return hasChanged;
  }

  /**
   * Lets go of the selected box and takes back what was done with it.
   * Returns whether there was anything to take back: if not, Undo goes on
   * with the last step.
   */
  onCancel(drawingContext: DrawingContext): boolean {
    this.grip = undefined;
    const hadSelection = !!drawingContext.selection;
    const hasTakenBack = discardSelection(drawingContext);
    if (hadSelection) {
      updateContext(drawingContext.element);
    }
    return hasTakenBack;
  }

  /**
   * The pointer shows that the box can be moved while it is inside of it.
   */
  getCursor(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): string | undefined {
    return this.isInside(x, y, drawingContext) ? 'move' : undefined;
  }

  /**
   * Moves the box so that the pixel it is held by lies under the pointer.
   */
  private moveSelection(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): void {
    const { ctrlKey, element, selection, shiftKey } = drawingContext;
    if (!selection || !this.grip) {
      return;
    }

    if (!selection.moving) {
      // The first move of this drag.
      selection.moving = true;
      const leavesCopy = ctrlKey || shiftKey;
      if (!selection.pixels) {
        liftSelection(drawingContext, leavesCopy);
      } else if (leavesCopy) {
        stampSelection(drawingContext);
      }
      // The frame goes, and there is something for Undo to take back.
      updateContext(element);
    }

    selection.x = x - this.grip.x;
    selection.y = y - this.grip.y;
    if (shiftKey) {
      stampSelection(drawingContext);
    }
    element?.dispatchEvent(
      new CustomEvent('selection-move', { bubbles: true, composed: true }),
    );
  }

  private endMove(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition?: Point,
  ): void {
    const { element, selection } = drawingContext;
    const grip = this.grip;
    if (!selection || !grip) {
      return;
    }

    // A release where the button was pressed has moved nothing. The moves
    // on the way may not have arrived, so the release counts as a move if
    // the pointer has left the pixel of the screen it was pressed in.
    const hasMoved =
      selection.moving ||
      x - grip.x !== selection.x ||
      y - grip.y !== selection.y ||
      (!!screenPosition && !this.isAtPress(screenPosition));
    if (hasMoved) {
      this.moveSelection(x, y, drawingContext);
      selection.moving = false;
      // The frame shows again.
      updateContext(element);
    }
    this.grip = undefined;
  }

  /**
   * Returns whether the given position on the screen lies in the pixel of
   * the screen that the button was pressed in.
   */
  private isAtPress(screenPosition?: Point): boolean {
    const press = this.pressPosition;
    return (
      !!press &&
      !!screenPosition &&
      Math.floor(screenPosition.x) === Math.floor(press.x) &&
      Math.floor(screenPosition.y) === Math.floor(press.y)
    );
  }

  private isInside(
    x: number,
    y: number,
    { selection }: DrawingContext,
  ): boolean {
    return (
      !!selection &&
      x >= selection.x &&
      x < selection.x + selection.width &&
      y >= selection.y &&
      y < selection.y + selection.height
    );
  }

  /**
   * Returns the pixel of the picture that is next to the given position.
   */
  private getEndPosition(
    x: number,
    y: number,
    { canvas }: DrawingContext,
  ): Point {
    if (!canvas) {
      return { x, y };
    }

    return {
      x: Math.max(0, Math.min(canvas.width - 1, x)),
      y: Math.max(0, Math.min(canvas.height - 1, y)),
    };
  }
}
