import { clearContext } from '../helpers/clear-context';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
} from '../helpers/dispatch-area-event';
import { getAppRoom } from '../helpers/app-room';
import { drawDragOutline } from '../helpers/drag-outline';
import { evaluateTextToolbarVisibility } from '../helpers/evaluate-text-toolbar-visibility';
import { moveFontsWindowForBox } from '../helpers/fonts-window';
import { getOwnApp } from '../helpers/own-app';
import {
  getWindowFrame,
  toWindowFrame,
  toWindowFrameBox,
} from '../helpers/window-frame';
import { type FrameHandle, movesBox } from '../helpers/selection-frame';
import {
  getDragReach,
  getOpenTextBox,
  getTextBox,
  holdPointer,
} from '../helpers/text-box';
import {
  getTextBoxFrameCursor,
  hitTextBoxFrame,
  moveTextBox,
  resizeTextBox,
} from '../helpers/text-box-frame';
import { getSmallestTextBox } from '../helpers/text-metrics';
import { updateContext } from '../helpers/update-context';
import { getVisiblePicture } from '../helpers/visible-picture';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { Tool, ToolColor } from '../models/tool';

/**
 * The drag of the frame of an open box: where it was taken hold of, where
 * the press was, in pixels of the picture, and the box before the drag.
 */
interface BoxDrag {
  handle: FrameHandle;
  press: Point;
  box: Box;
}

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
 * A press outside of an open box begins the next box as well; the open
 * box ends with its release, see the canvas. A press on the frame of the
 * box moves the box or changes its size, see dragBox().
 */
export class TextTool implements Tool {
  /**
   * Where the drag began that makes a box, while it is dragged.
   */
  private press?: Point;

  /**
   * The size the open box was made with: it cannot become smaller.
   */
  private made?: Size;

  /**
   * The drag of the frame of the open box, while it is dragged.
   */
  private boxDrag?: BoxDrag;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _color?: ToolColor,
    screenPosition?: Point,
  ): void {
    const box = getOpenTextBox(drawingContext.text);
    const handle =
      box && this.hitFrame(box, x, y, drawingContext, screenPosition);
    if (box && handle) {
      this.boxDrag = { handle, press: { x, y }, box };
      return;
    }

    this.press = { x, y };
    dispatchAreaEvent(this.press, this.press, drawingContext.element);
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    if (this.boxDrag) {
      this.dragBox(x, y, drawingContext);
      return;
    }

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
  onPointerUp(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): boolean | void {
    if (this.boxDrag) {
      // The moves on the way may not have arrived.
      this.dragBox(x, y, drawingContext);
      this.boxDrag = undefined;
      return false;
    }

    const { canvas, element, previewContext, text } = drawingContext;
    clearContext(previewContext);
    const press = this.press;
    this.press = undefined;
    if (!press || !canvas || !previewContext) {
      return;
    }

    // The status bar keeps showing the size of the drag, also when the
    // open box before it ends with this release, see Canvas.textEnd.
    const visible = getVisiblePicture(drawingContext);
    dispatchAreaEvent(press, holdPointer({ x, y }, canvas, visible), element);
    const box = getTextBox(
      press,
      { x, y },
      getSmallestTextBox(previewContext, text),
      canvas,
      visible,
    );
    const reach = getDragReach(press, { x, y }, canvas, visible);
    Object.assign(text, box, { active: true, reach });
    this.made = { width: box.width, height: box.height };
    // The window, the box, the application's corner and its part of the
    // view are compared in the pixels that the window is placed in.
    const app = getOwnApp(element);
    const frame = app ? getWindowFrame(app) : undefined;
    const room = getAppRoom(app);
    const own = ({ left, top }: { left: number; top: number }): Point =>
      frame ? toWindowFrame({ x: left, y: top }, frame) : { x: left, y: top };
    moveFontsWindowForBox(
      text,
      {
        picture: own(canvas.getBoundingClientRect()),
        app: own(app?.getBoundingClientRect() ?? { left: 0, top: 0 }),
      },
      frame ? toWindowFrameBox(room, frame) : room,
    );
    evaluateTextToolbarVisibility(drawingContext);
    updateContext(element);
  }

  /**
   * Takes back the drag that makes a box: the outline and the size in the
   * status bar go, and no box is made.
   */
  onDragCancel({ element, previewContext, text }: DrawingContext): boolean {
    if (this.boxDrag) {
      // Measured in Windows 95 Paint: Esc puts the box back where it was
      // before the drag, in the size it had, with its text.
      Object.assign(text, this.boxDrag.box);
      this.boxDrag = undefined;
      updateContext(element);
      return true;
    }

    this.press = undefined;
    clearContext(previewContext);
    dispatchAreaEndEvent(element);
    return true;
  }

  /**
   * Returns whether the other mouse button leaves the drag as it is.
   * Measured in Windows 95 Paint: the right button pressed while the frame
   * of the box is dragged changes nothing, and the box goes on following
   * the pointer.
   */
  keepsDragOnOtherButton(): boolean {
    return !!this.boxDrag;
  }

  /**
   * The pointer shows what a press does on the frame of the open box, see
   * hitTextBoxFrame(): the arrow on its line and a double arrow on a handle.
   * While the frame is dragged, the pointer stays the one of the press.
   * Inside the box, the field of the text shows the I-beam.
   */
  getCursor(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition?: Point,
  ): string | undefined {
    const box = getOpenTextBox(drawingContext.text);
    const handle =
      this.boxDrag?.handle ??
      (box && this.hitFrame(box, x, y, drawingContext, screenPosition));
    return handle && getTextBoxFrameCursor(handle);
  }

  /**
   * Returns where the frame of the open box is taken hold of at the pointer,
   * if it is.
   */
  private hitFrame(
    box: Box,
    x: number,
    y: number,
    { magnifierSize }: DrawingContext,
    screenPosition?: Point,
  ): FrameHandle | undefined {
    const position = screenPosition ?? {
      x: x * magnifierSize,
      y: y * magnifierSize,
    };
    return hitTextBoxFrame(box, magnifierSize, position);
  }

  /**
   * Moves the open box or changes its size while its frame is dragged, see
   * moveTextBox() and resizeTextBox(). The text is laid out at once for the
   * new size, by the box itself.
   *
   * Measured in Windows 95 Paint: the box follows the pointer at once, with
   * its text, and the status bar does not change. A change of size never
   * changes the height by itself, also when the text then needs more lines
   * or fewer: the next key lets the box grow as far as its text needs.
   */
  private dragBox(x: number, y: number, drawingContext: DrawingContext): void {
    const { element, text } = drawingContext;
    const drag = this.boxDrag;
    if (!drag) {
      return;
    }

    const by = { x: x - drag.press.x, y: y - drag.press.y };
    const visible = getVisiblePicture(drawingContext);
    // A move never changes the size, whatever happened to it meanwhile.
    const { width = drag.box.width, height = drag.box.height } = text;
    const box = movesBox(drag.handle)
      ? moveTextBox({ ...drag.box, width, height }, by, visible)
      : resizeTextBox(
          drag.box,
          drag.handle,
          by,
          this.made ?? drag.box,
          visible,
          drawingContext.canvas ?? visible,
        );
    Object.assign(text, box);
    updateContext(element);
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
