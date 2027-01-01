import { isPointerHeld } from '../helpers/is-pointer-held';
import {
  getMagnifiedScrollPosition,
  getMagnifierFrame,
  scrollPictureTo,
  setMagnifierSize,
} from '../helpers/magnifier';
import { updateContext } from '../helpers/update-context';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { DragCancelCause, Tool } from '../models/tool';

/**
 * Measured in Windows 95 Paint: at normal size, a frame under the pointer
 * shows the part of the picture that a press enlarges, see
 * getMagnifierFrame(). The press itself enlarges the picture to the last
 * zoom factor and scrolls it to the frame, see getMagnifiedScrollPosition().
 * While the picture is enlarged, no frame shows, and a press brings the
 * picture back to its normal size, wherever it happens; the picture stays
 * scrolled to the same pixel, as far as it can be. The right button does the
 * same as the left one.
 *
 * The press counts, not the release: the picture changes its size while the
 * button is still held, and moving the pointer before the release changes
 * nothing. The release chooses the tool that was chosen before the
 * Magnifier. Esc and the other button while the button is held do that at
 * once and leave the picture in its new size.
 */
export class MagnifierTool implements Tool {
  /**
   * Measured in Windows 95 Paint: no frame shows while a button is held,
   * also after a press that has brought the picture back to its normal
   * size, wherever the pointer moves.
   */
  onPointerHover(x: number, y: number, drawingContext: DrawingContext): void {
    const frame = isPointerHeld(drawingContext)
      ? undefined
      : this.getFrame({ x, y }, drawingContext);
    dispatchFrame(drawingContext, frame);
  }

  /**
   * Measured in Windows 95 Paint (3 of 3): while a button is held, the
   * position field shows the pixel of the press, also when the pointer is
   * moved, with the left and with the right button, and when it is moved
   * off the picture onto the tool box and released there. A release over
   * the picture shows the pixel under the pointer then, in the picture's
   * new size. The size field stays empty.
   *
   * Measured in Windows 95 Paint: Esc while the left button is held
   * chooses the tool before at once and keeps the zoom of the press; the
   * position field keeps the pixel of the press through the Esc, a move and
   * the release, and shows the pixel under the pointer in the new size from
   * the first move after the release (2 of 2). The other button does the
   * same (2 of 2 each way round), see PaintCanvas.cancel(). The same on a
   * picture already enlarged, where the press brings it back to its normal
   * size at once and neither Esc nor the other button takes that back (2
   * of 2 each). Dragged off the picture onto the tool box while held, the
   * field keeps the pixel of the press there, after Esc and after the
   * release (2 of 2), see ToolBox.onHeldPressCancel() for the button under
   * the pointer after Esc. When Paint loses the focus while held (Ctrl+Esc),
   * the tool before is chosen at once and the field keeps the pixel of the
   * press through the release; active again with the pointer off the
   * picture, the field is empty (4 of 4), and a move over the picture shows
   * the pixel under it (4 of 4). Here the window losing the focus cancels
   * the press as Esc does. Not measured: a tool chosen while the button is
   * held, which cancels the press here as Esc does; the grey area beside
   * the picture, where the field keeps the pixel of the press here as on
   * the tool box; the focus lost by switching to another window, which
   * acts here as after Ctrl+Esc.
   */
  keepsPressPosition(): boolean {
    return true;
  }

  onPointerDown(x: number, y: number, drawingContext: DrawingContext): void {
    dispatchFrame(drawingContext, undefined);
    if (drawingContext.magnifierSize !== 1) {
      setMagnifierSize(drawingContext, 1);
      updateContext(drawingContext.element);
      return;
    }

    const frame = this.getFrame({ x, y }, drawingContext);
    if (!frame) {
      return;
    }

    scrollPictureTo(drawingContext, getMagnifiedScrollPosition(frame));
    setMagnifierSize(drawingContext, drawingContext.previousMagnifierSize);
    updateContext(drawingContext.element);
  }

  onPointerUp(_x: number, _y: number, drawingContext: DrawingContext): void {
    this.chooseToolBefore(drawingContext);
  }

  /**
   * Esc or the other mouse button while the button is held: the picture
   * keeps the size the press has given it, and the last step is lost, as
   * for Pick Color, see History.loseLastStep(). Another tool that is chosen
   * meanwhile cancels the press as well, and stays chosen.
   *
   * Measured in Windows 95 Paint: Esc chooses the tool before, the picture
   * stays enlarged, and the last step is gone (2 of 2, the other button 2
   * of 2). Pressed at 400 %, the picture is back in its own size at the
   * press and stays so after Esc, and the step is lost the same way (8 of
   * 8). Another window that becomes active does the same as Esc (2 of 2).
   *
   * The application's own rule: a press taken away by a second finger loses
   * no step.
   */
  onDragCancel(
    drawingContext: DrawingContext,
    _?: DragCancelCause,
    isTakenAway = false,
  ): boolean {
    if (drawingContext.tool.instance === this) {
      if (!isTakenAway) {
        drawingContext.history?.loseLastStep();
      }
      this.chooseToolBefore(drawingContext);
    }
    return true;
  }

  /**
   * Measured in Windows 95 Paint: Esc while the Magnifier is chosen and its
   * frame shows, no button held, takes the frame away and chooses the tool
   * before at once; the picture stays at its normal size and not scrolled
   * (2 of 2 with the Brush, 2 of 2 with the Line tool, once with the
   * Pencil). The status bar keeps the Magnifier's hint. The frame goes with
   * the tool, see PaintCanvas.
   *
   * Not measured: Esc while the picture is already enlarged, and with the
   * pointer off the picture, where no frame shows; the Magnifier stays
   * chosen then. Which tool comes back after a selection tool, Text or Pick
   * Color: the rule of the release is taken.
   */
  onEscape(drawingContext: DrawingContext, showsFrame: boolean): void {
    if (showsFrame) {
      this.chooseToolBefore(drawingContext);
    }
  }

  private chooseToolBefore(drawingContext: DrawingContext): void {
    drawingContext.tool = drawingContext.previousEditingTool;
    updateContext(drawingContext.element);
  }

  /**
   * Returns the frame for the pointer at the given pixel of the picture, or
   * undefined if none shows: while the picture is enlarged, and outside of
   * the picture. Measured in Windows 95 Paint: over the strip around the
   * picture, no frame shows and a press does nothing.
   */
  private getFrame(
    pointer: Point,
    { canvas, element, magnifierSize, previousMagnifierSize }: DrawingContext,
  ): Box | undefined {
    const view = element?.viewSize;
    if (!canvas || !view || magnifierSize !== 1) {
      return undefined;
    }

    const { width, height } = canvas;
    const isInPicture =
      pointer.x >= 0 &&
      pointer.x < width &&
      pointer.y >= 0 &&
      pointer.y < height;
    return isInPicture
      ? getMagnifierFrame(
          pointer,
          view,
          { width, height },
          previousMagnifierSize,
        )
      : undefined;
  }
}

/**
 * Tells the canvas which frame to show, or that none shows.
 */
function dispatchFrame(
  { element }: DrawingContext,
  frame: Box | undefined,
): void {
  element?.dispatchEvent(
    new CustomEvent<Box | null>('magnifier-frame', {
      detail: frame ?? null,
      bubbles: true,
      composed: true,
    }),
  );
}
