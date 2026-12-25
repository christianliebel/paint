import { getLineColor } from '../helpers/black-and-white';
import { clearContext } from '../helpers/clear-context';
import { getStraightEnd } from '../helpers/constrain-drag';
import {
  dispatchAreaEndEvent,
  dispatchAreaSizeEvent,
} from '../helpers/dispatch-area-event';
import {
  getPolygonInterior,
  getPolygonOutline,
  getPolygonSides,
  getSolidPolygon,
} from '../helpers/polygon';
import {
  getOpenPolygonCommand,
  isPointerOverPicture,
} from '../helpers/open-polygon-command';
import { updateContext } from '../helpers/update-context';
import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Tool, ToolColor } from '../models/tool';

/**
 * The time in milliseconds within which two clicks are a double click, as in
 * Windows 95.
 */
const DOUBLE_CLICK_TIME = 500;

/**
 * How many pixels of the screen the two clicks of a double click may be apart,
 * horizontally and vertically, as in Windows 95. In a magnified picture, this
 * is less than one pixel of the picture, and two clicks on the same pixel of
 * the picture can be further apart. Both clicks must be made with the same
 * button.
 */
const DOUBLE_CLICK_DISTANCE = 2;

/**
 * How far a corner may be away from the starting point to close the polygon,
 * horizontally and vertically: this many times the line width, in pixels of
 * the picture, however much it is magnified.
 */
const CLOSING_DISTANCE = 2;

/**
 * Draws a polygon like the Polygon tool of Windows 95 Paint.
 *
 * A drag draws the first side. Every further click, or the end of every
 * further drag, adds a corner. The polygon is closed by a double click, by a
 * corner next to the starting point, or when another tool is chosen. Only then
 * it is filled and becomes part of the picture. A polygon that is closed with
 * only its first side becomes a line. The wider the line, the further away
 * from the starting point a corner still closes the polygon, so a first side
 * that is too short for the line width draws nothing.
 *
 * While the polygon is open, the status bar shows the size of the box around
 * its corners, extended by the line width on every side. An open polygon is
 * also closed before the picture is replaced. What Undo and Repeat do with
 * it depends on where the pointer is, see onUndo() and onRepeat().
 */
export class PolygonTool implements Tool {
  private corners: Point[] = [];
  private color?: ToolColor;
  private lastPress?: { screenPosition: Point; time: number; button: string };
  /**
   * Whether the pointer is down to set the next corner.
   */
  private isSettingCorner = false;
  /**
   * Whether the press of the current click has drawn the polygon into the
   * picture.
   */
  private hasDrawnOnPress = false;
  /**
   * Whether the sides of a polygon that Undo or Repeat left alone still
   * show, see leaveOnScreen().
   */
  private isLeftOnScreen = false;

  /**
   * @param now Returns the current time in milliseconds.
   */
  constructor(private readonly now: () => number = () => Date.now()) {}

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
    // Without a position on the screen, the pixel of the picture stands in.
    screenPosition: Point = {
      x: x * drawingContext.magnifierSize,
      y: y * drawingContext.magnifierSize,
    },
  ): void {
    // The key of the stroke color tells the two mouse buttons apart.
    const press = {
      screenPosition,
      time: this.now(),
      button: color.stroke.key,
    };
    const isDoubleClick =
      this.lastPress?.button === press.button &&
      press.time - this.lastPress.time <= DOUBLE_CLICK_TIME &&
      isNextTo(
        press.screenPosition,
        this.lastPress.screenPosition,
        DOUBLE_CLICK_DISTANCE,
      );
    this.lastPress = press;
    this.hasDrawnOnPress = false;

    // Measured in Windows 95 Paint: the next click with the Polygon tool
    // wipes the sides that Undo or Repeat left on the screen, and draws
    // nothing: no side is added.
    if (this.isLeftOnScreen) {
      this.end(drawingContext);
      return;
    }

    if (this.corners.length > 0 && isDoubleClick) {
      // The first click of the double click has already set the last corner.
      this.hasDrawnOnPress = this.close(drawingContext);
      return;
    }

    if (this.corners.length === 0) {
      // The polygon keeps the colors of the button it was started with.
      this.corners = [{ x, y }];
      this.color = color;
    }
    this.isSettingCorner = true;
    this.drawPreview(drawingContext, this.getCorner(x, y, drawingContext));
  }

  onPointerMove(x: number, y: number, drawingContext: DrawingContext): void {
    if (this.isSettingCorner) {
      this.drawPreview(drawingContext, this.getCorner(x, y, drawingContext));
    }
  }

  /**
   * Sets a corner. Returns whether the picture has changed, which is only the
   * case for the click that closes the polygon.
   */
  onPointerUp(x: number, y: number, drawingContext: DrawingContext): boolean {
    if (!this.isSettingCorner) {
      // The press of this click was the second one of a double click.
      return this.hasDrawnOnPress;
    }

    this.isSettingCorner = false;
    const corner = this.getCorner(x, y, drawingContext);
    this.corners.push(corner);
    const closingDistance = CLOSING_DISTANCE * drawingContext.lineWidth;
    if (isNextTo(corner, this.corners[0], closingDistance)) {
      if (this.corners.length > 2) {
        return this.close(drawingContext);
      }

      // A first side that ends next to its start closes a polygon that has
      // nothing to draw.
      this.end(drawingContext);
      return false;
    }

    this.drawPreview(drawingContext);
    return false;
  }

  /**
   * Returns whether a polygon is open: from the first press until it is
   * closed or discarded. An open polygon does not make Undo available:
   * measured in Windows 95 Paint, Undo stays grey and does nothing with a
   * polygon open in a new picture.
   */
  isOpen(): boolean {
    return this.corners.length > 0;
  }

  /**
   * Closes a polygon that is still open.
   */
  onFinish(drawingContext: DrawingContext): boolean {
    return this.close(drawingContext);
  }

  /**
   * What Undo does first with a polygon that is still open, see
   * getOpenPolygonCommand(). Returns false if Undo goes on to take back the
   * last step.
   *
   * Measured in Windows 95 Paint (every scene twice, the same both times),
   * with the pointer off the picture: the polygon is closed as a step of
   * its own, which Undo then takes back; Repeat brings it back closed, as a
   * double click closes it (6 of 6 in the three fill styles), and a polygon
   * of one side as a line with its end pixel. That step throws away what
   * Repeat offered before. It counts as one of the three steps that are
   * kept: with marks A, B, C and D before it, Undo takes the polygon, D, C
   * and then nothing. With the pointer over the picture, the polygon is
   * left on the screen, see leaveOnScreen(), and Undo takes the step before
   * it: D, C, B and then nothing.
   */
  onUndo(drawingContext: DrawingContext): boolean {
    if (!this.isOpen()) {
      return false;
    }

    const command = getOpenPolygonCommand(
      drawingContext.history?.canUndo() ?? false,
      isPointerOverPicture(drawingContext),
    );
    if (command === 'nothing') {
      return true;
    }
    if (command === 'leave-on-screen') {
      this.leaveOnScreen(drawingContext);
      return false;
    }
    if (this.close(drawingContext)) {
      drawingContext.history?.commit();
      return false;
    }
    return true;
  }

  /**
   * What Repeat does first with a polygon that is still open, see
   * getOpenPolygonCommand(). Returns true if the tool has dealt with what it
   * is drawing, so that it is not finished as for other commands.
   *
   * Measured in Windows 95 Paint (every scene twice), with a step to repeat:
   * with the pointer off the picture, the polygon is closed as a step of
   * its own, which throws the step to repeat away: Repeat repeats nothing
   * and is grey afterwards. With the pointer over the picture, the polygon
   * is left on the screen, see leaveOnScreen(), and the step is repeated.
   * With nothing to repeat, Repeat does nothing, also to the polygon.
   */
  onRepeat(drawingContext: DrawingContext): boolean {
    // Measured in Windows 95 Paint: sides left on the screen stay shown
    // through further Undo and Repeat.
    if (!this.isOpen()) {
      return this.isLeftOnScreen;
    }

    const command = getOpenPolygonCommand(
      drawingContext.history?.canRedo() ?? false,
      isPointerOverPicture(drawingContext),
    );
    if (command === 'leave-on-screen') {
      this.leaveOnScreen(drawingContext);
    }
    return command !== 'close-first';
  }

  /**
   * Discards a polygon that is still open.
   */
  onCancel(drawingContext: DrawingContext): boolean {
    return this.end(drawingContext).length > 0;
  }

  /**
   * Returns the corner that a pointer at the given position sets. Measured in
   * Windows 95 Paint: while the Shift key is held, the side that leads to the
   * corner is kept straight like a line, see getStraightEnd(), whether the
   * side is dragged or the corner is clicked.
   */
  private getCorner(x: number, y: number, { shiftKey }: DrawingContext): Point {
    const pointer = { x, y };
    const last = this.corners[this.corners.length - 1];
    return shiftKey && last ? getStraightEnd(last, pointer) : pointer;
  }

  /**
   * Shows the sides drawn so far and, while the next corner is being set, the
   * side that leads to the pointer. Reports the size of the polygon to the
   * status bar.
   */
  private drawPreview(drawingContext: DrawingContext, pointer?: Point): void {
    const { previewContext, canvas, element, lineWidth } = drawingContext;
    if (!previewContext || !canvas || !this.color) {
      return;
    }

    const corners = pointer ? [...this.corners, pointer] : this.corners;
    const columns = corners.map(({ x }) => x);
    const rows = corners.map(({ y }) => y);
    dispatchAreaSizeEvent(
      Math.max(...columns) - Math.min(...columns) + 2 * lineWidth,
      Math.max(...rows) - Math.min(...rows) + 2 * lineWidth,
      element,
    );

    clearContext(previewContext);
    previewContext.fillStyle = getLineColor(
      this.color.stroke.value,
      lineWidth,
      drawingContext,
    );
    fillBlocks(previewContext, getPolygonSides(corners, lineWidth));
  }

  /**
   * Ends the polygon without drawing it: forgets its corners and removes its
   * preview and its size from the status bar. Returns the corners it had.
   */
  private end(drawingContext: DrawingContext): Point[] {
    const corners = this.forget(drawingContext);
    clearContext(drawingContext.previewContext);
    return corners;
  }

  /**
   * Ends the polygon as Undo and Repeat do with the pointer over the
   * picture: its sides stay shown above the picture, but the polygon is
   * not open any more and never becomes part of the picture.
   *
   * Measured in Windows 95 Paint: Undo and Repeat change the picture under
   * the sides, and the sides stay shown; the next click with the Polygon
   * tool wipes them and draws nothing. There the sides are part of the
   * picture that shows, but not of the step history: they stay when another
   * tool is chosen, at Esc, a zoom or View Bitmap, which shows them; only a
   * press in the picture or Clear Image wipes them, and the press is a step
   * of its own. Here the sides stay above the picture instead, and whatever
   * ends a polygon wipes them: another tool, Esc, and the commands that
   * finish what is being drawn, such as File > New; none of them draws the
   * sides.
   */
  private leaveOnScreen(drawingContext: DrawingContext): void {
    this.forget(drawingContext);
    this.isLeftOnScreen = true;
  }

  /**
   * Forgets the polygon and removes its size from the status bar. Returns
   * the corners it had.
   */
  private forget({ element }: DrawingContext): Point[] {
    const { corners } = this;
    this.corners = [];
    this.color = undefined;
    this.lastPress = undefined;
    this.isSettingCorner = false;
    this.isLeftOnScreen = false;
    if (corners.length > 0) {
      dispatchAreaEndEvent(element);
      updateContext(element);
    }
    return corners;
  }

  /**
   * Ends the polygon and draws it into the picture. Returns whether the
   * picture has changed.
   */
  private close(drawingContext: DrawingContext): boolean {
    const { color } = this;
    const corners = this.end(drawingContext);
    const { context, canvas, fillStyle, lineWidth } = drawingContext;
    // The polygon has at least its first side, which becomes a line.
    if (!context || !canvas || !color || corners.length < 2) {
      return false;
    }

    if (!fillStyle.stroke) {
      context.fillStyle = color.fill.value;
      fillBlocks(context, getSolidPolygon(corners));
      return true;
    }

    if (fillStyle.fill) {
      context.fillStyle = color.fill.value;
      fillBlocks(context, getPolygonInterior(corners));
    }
    context.fillStyle = getLineColor(
      color.stroke.value,
      lineWidth,
      drawingContext,
    );
    fillBlocks(context, getPolygonOutline(corners, lineWidth));
    return true;
  }
}

/**
 * Returns whether the two positions are at most the given number of pixels
 * apart, both horizontally and vertically.
 */
function isNextTo(a: Point, b: Point, distance: number): boolean {
  return Math.abs(a.x - b.x) <= distance && Math.abs(a.y - b.y) <= distance;
}

function fillBlocks(
  context: CanvasRenderingContext2D,
  blocks: PixelBlock[],
): void {
  for (const { x, y, width, height } of blocks) {
    context.fillRect(x, y, width, height);
  }
}
