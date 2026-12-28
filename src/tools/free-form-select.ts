import { dispatchAreaEvent } from '../helpers/dispatch-area-event';
import {
  drawPathLine,
  getFreeFormSelection,
  getPointCopyMask,
} from '../helpers/free-form';
import { getAreaMenuPoint } from '../helpers/selection-menu';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Selection } from '../models/selection';
import { SelectTool } from './select';

/**
 * Selects an area of any shape in the picture and moves it.
 *
 * Measured in Windows 95 Paint: the corners of the area are the positions
 * the pointer reports while the button is held, from the press on, and the
 * release closes the path back to the first corner, see
 * getFreeFormSelection(). A corner beyond the edge of the picture is moved
 * to the nearest point of that edge, which is one pixel further than the
 * Select tool goes: a path along the edge selects the last column and row.
 * While the path is dragged, a line follows the pointer, see drawPathLine(),
 * and the status bar shows where the path began and the size of the box
 * from there to the pointer, with both ends and with its sign. The other
 * mouse button and Esc take the path back, and nothing is selected.
 *
 * Everything else is what the Select tool does, with the selected pixels in
 * place of the box: the area is taken hold of anywhere inside the box of its
 * frame, also where no pixel of it is selected. Unlike with the Select tool,
 * the click that lets go of an area is a path of one corner itself and
 * leaves a small frame.
 *
 * Measured in Windows 95 Paint: the right button draws a path like the left
 * one, and with its release the menu of a selection opens, not where the
 * pointer is but at the lower right corner of the box of the frame, see
 * getAreaMenuPoint(). Inside of the box of the frame, the right button opens
 * the menu with the press, as with the Select tool.
 *
 * Measured in Windows 95 Paint: the other mouse button during the drag of
 * a handle leaves the area like a copy: a move leaves no hole then, Del
 * clears nothing, and Undo takes back nothing. The Select tool does the
 * same, see SelectTool.onDragCancel().
 *
 * Measured in Windows 95 Paint: Ctrl and Shift count as they are at the
 * press that moves the area, as for the Select tool, see
 * SelectTool.leavesCopy() and SelectTool.leavesTrail().
 *
 * Where Windows 95 Paint differs from this, it does so by mistake. After
 * Clear Image while this tool is chosen, the next path brings up a message
 * that there is not enough memory and selects nothing.
 */
export class FreeFormSelectTool extends SelectTool {
  /**
   * The corners of the path that is being dragged.
   */
  private corners?: Point[];

  /**
   * Lets go of what is still selected or dragged, and of the path.
   */
  override onFinish(drawingContext: DrawingContext): boolean {
    this.corners = undefined;
    return super.onFinish(drawingContext);
  }

  override onCancel(drawingContext: DrawingContext): boolean {
    this.corners = undefined;
    return super.onCancel(drawingContext);
  }

  protected override beginArea(x: number, y: number): void {
    this.corners = [{ x, y }];
  }

  /**
   * Adds the position of the pointer to the path and draws the line to it.
   */
  protected override dragArea(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): void {
    const corners = this.getPath(drawingContext);
    if (!corners) {
      return;
    }

    const corner = this.getCorner(x, y, drawingContext);
    const previous = addCorner(corners, corner);
    if (previous) {
      drawPathLine(previous, corner, drawingContext);
    }
    dispatchAreaEvent(corners[0], corner, drawingContext.element, true);
  }

  /**
   * Returns the area of the path. The release adds its position, if the
   * pointer has not reported it before: the canvas passes on only some of
   * the moves. A path of one corner made with the right button copies some
   * pixels, see getPointCopyMask().
   */
  protected override endArea(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): Selection | undefined {
    const corners = this.getPath(drawingContext);
    this.corners = undefined;
    if (!corners) {
      return undefined;
    }

    addCorner(corners, this.getCorner(x, y, drawingContext));
    const selection = getFreeFormSelection(corners);
    if (this.opensMenu && corners.length === 1) {
      selection.copyMask = getPointCopyMask();
    }
    takeHeldSides(selection, drawingContext);
    return selection;
  }

  /**
   * Returns the last pixel of the box of the frame, see getAreaMenuPoint(),
   * or nothing if the path has selected nothing.
   */
  protected override getMenuPointAfterArea({
    selection,
  }: DrawingContext): Point | undefined {
    return selection ? getAreaMenuPoint(selection) : undefined;
  }

  /**
   * Returns the corners of the path that is being dragged, if there is one.
   * Measured in Windows 95 Paint: a press outside of the picture begins no
   * path.
   */
  private getPath({ canvas }: DrawingContext): Point[] | undefined {
    const first = this.corners?.[0];
    const isInside =
      !!first &&
      (!canvas ||
        (first.x >= 0 &&
          first.y >= 0 &&
          first.x < canvas.width &&
          first.y < canvas.height));
    return isInside ? this.corners : undefined;
  }

  /**
   * Returns the corner for the given position of the pointer: the nearest
   * point of the picture, its edges included.
   */
  private getCorner(x: number, y: number, { canvas }: DrawingContext): Point {
    if (!canvas) {
      return { x, y };
    }

    return {
      x: Math.max(0, Math.min(canvas.width, x)),
      y: Math.max(0, Math.min(canvas.height, y)),
    };
  }
}

/**
 * Adds a corner to the path, unless the path ends there already. Returns the
 * corner before the new one, if the corner was added.
 */
function addCorner(corners: Point[], corner: Point): Point | undefined {
  const last = corners[corners.length - 1];
  if (corner.x === last.x && corner.y === last.y) {
    return undefined;
  }

  corners.push(corner);
  return last;
}

/**
 * Takes the sides of a polygon that Undo left on the screen off it in the
 * box of the area and one more column and row, as when an area ends, see
 * endSelection(), and makes all of the others part of the picture, once a
 * step has been recorded over them.
 *
 * Measured in Windows 95 Paint (2 of 2, opaque and transparent): an area
 * selected across such sides takes them off the screen in it at once, so
 * the area that is moved away holds none of them, and Undo never brings
 * them back. An area selected and let go of by a click beside it, without
 * a move, makes all of the other sides part of the picture: a press of the
 * Polygon tool afterwards keeps them (2 of 2), and the first Undo takes
 * back the step before (2 of 2). So does an area drawn away from the
 * sides, let go of by a click, by Esc, after a move or by another tool
 * (2 of 2 each), while the tool only chosen, with no area drawn, keeps
 * them on the screen only (2 of 2); a box of the Select tool at the same
 * place keeps them on the screen only in all of these ways (2 of 2 each),
 * see endSelection(). Known differences: there the first Undo
 * after a move gives back the two pixels of the hole on its right, x 271
 * and 272 of a side in the scene, which stay white here; while the area is
 * selected, a few pixels beside it do not show there either, which only
 * the screen shows. Not measured: such an area over sides that no step
 * holds yet, which takes its box here as the Select tool does.
 */
function takeHeldSides(
  { x, y, width, height }: Selection,
  { history }: DrawingContext,
): void {
  if (history?.hasHeldPixels()) {
    history.leaveOutPixels({ x, y, width: width + 1, height: height + 1 });
    history.keepLeftPixels();
  }
}
