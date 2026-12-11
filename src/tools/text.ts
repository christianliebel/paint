import { clearContext } from '../helpers/clear-context';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import { drawDragOutline } from '../helpers/drag-outline';
import { evaluateTextToolbarVisibility } from '../helpers/evaluate-text-toolbar-visibility';
import { getDragReach, getTextBox, holdPointer } from '../helpers/text-box';
import { getSmallestTextBox } from '../helpers/text-metrics';
import { updateContext } from '../helpers/update-context';
import { getVisiblePicture } from '../helpers/visible-picture';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool } from '../models/tool';

/**
 * Makes a box for a text with a drag, see getTextBox().
 *
 * Measured in Windows 95 Paint: while the button is held, a dashed outline
 * shows the box from the press to the pointer, both included, see
 * getDragOutline(), and the status bar shows the press and the size of that
 * box. The pointer counts only as far as the window shows the picture, see
 * holdPointer(). After the release, the status bar keeps showing that size,
 * also 1x1 after a click. The right button makes the same box as the left
 * one. Esc and the other button while the button is held make no box.
 *
 * A press outside of an open box only ends the text, see the canvas.
 */
export class TextTool implements Tool {
  /**
   * Where the drag began that makes a box, while it is dragged.
   */
  private press?: Point;

  onPointerDown(x: number, y: number, drawingContext: DrawingContext): void {
    this.press = { x, y };
    dispatchAreaEvent(this.press, this.press, drawingContext.element);
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    const { canvas, context, element, previewContext } = drawingContext;
    if (!this.press || !canvas) {
      return;
    }

    const visible = getVisiblePicture(drawingContext);
    const end = holdPointer({ x, y }, canvas, visible);
    drawDragOutline(this.press, end, context, previewContext);
    dispatchAreaEvent(this.press, end, element);
  }

  /**
   * Opens a box for the text. That changes nothing in the picture yet: the
   * text becomes a step when it ends.
   */
  onPointerUp(x: number, y: number, drawingContext: DrawingContext): void {
    const { canvas, element, previewContext, text } = drawingContext;
    clearContext(previewContext);
    const press = this.press;
    this.press = undefined;
    if (!press || !canvas || !previewContext) {
      return;
    }

    const visible = getVisiblePicture(drawingContext);
    const box = getTextBox(
      press,
      { x, y },
      getSmallestTextBox(previewContext, text),
      canvas,
      visible,
    );
    const reach = getDragReach(press, { x, y }, canvas, visible);
    Object.assign(text, box, { active: true, reach });
    evaluateTextToolbarVisibility(drawingContext);
    updateContext(element);
  }

  /**
   * Takes back the drag that makes a box: the outline and the size in the
   * status bar go, and no box is made.
   */
  onDragCancel({ element, previewContext }: DrawingContext): boolean {
    this.press = undefined;
    clearContext(previewContext);
    dispatchAreaEndEvent(element);
    return true;
  }

  /**
   * Ends a text that is being typed: it becomes part of the picture, as a
   * step of its own. Measured in Windows 95 Paint: the commands of the File
   * and the Image menu do that, as does choosing a tool.
   */
  onFinish({ element }: DrawingContext): boolean {
    element?.endText?.();
    return false;
  }
}
