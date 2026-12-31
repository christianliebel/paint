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
import type { DragCancelCause, Tool, ToolColor } from '../models/tool';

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
 * Returns the upper left corner of a pixel of the picture on the screen,
 * which stands in where no position on the screen is given.
 */
function getScreenPixel(x: number, y: number, magnifierSize = 1): Point {
  return { x: x * magnifierSize, y: y * magnifierSize };
}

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
 * also closed before the picture is replaced, but for a dropped file, see
 * keepsDrawingOnDrop(). What Undo and Repeat do with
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
   * Whether the last press wiped the sides that Undo or Repeat left, see
   * onPointerDown().
   */
  private hasWiped = false;
  /**
   * Whether the first press of the open polygon has taken sides off the
   * screen that a step has been recorded over since Undo or Repeat left
   * them, see onPointerDown().
   */
  private hasHiddenHeldSides = false;
  /**
   * Whether the press that is held has taken sides off the screen that no
   * step holds, until its release wipes them, see onPointerDown().
   */
  private hasHiddenSides = false;
  /**
   * What has cancelled the press that is held, see onDragCancel().
   */
  private dragCancelCause?: DragCancelCause;
  /**
   * Whether the last press was cancelled by Esc, so that the next press may
   * be the second click of a double click, see onCancel().
   */
  private isAfterEscape = false;
  /**
   * Whether Esc with no button held has discarded an open polygon, so that
   * the next press is swallowed as a whole, unless the pointer moves or the
   * window changes before it, see onCancel().
   */
  private ignoresNextPress = false;
  /**
   * Where the pointer was last seen, in pixels of the screen, counted from
   * the upper left corner of the picture.
   */
  private pointer?: Point;

  /**
   * @param now Returns the current time in milliseconds.
   */
  constructor(private readonly now: () => number = () => Date.now()) {}

  /**
   * Notes where the pointer is. A move by a pixel of the screen, also
   * within a pixel of a magnified picture, ends what Esc has left for the
   * next press, see onCancel().
   */
  onPointerHover(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    _?: ToolColor,
    screenPosition?: Point,
  ): void {
    if (x === undefined || y === undefined) {
      return;
    }
    const position =
      screenPosition ?? getScreenPixel(x, y, drawingContext?.magnifierSize);
    if (position.x !== this.pointer?.x || position.y !== this.pointer.y) {
      this.ignoresNextPress = false;
    }
    this.pointer = position;
  }

  /**
   * Ends what Esc has left for the next press, as a move of the pointer
   * does, see onCancel().
   */
  onWindowChange(): void {
    this.ignoresNextPress = false;
  }

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
    screenPosition: Point = getScreenPixel(x, y, drawingContext.magnifierSize),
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
    this.pointer = screenPosition;
    const hasWipedBefore = this.hasWiped;
    this.hasWiped = false;
    const isAfterEscape = this.isAfterEscape;
    this.isAfterEscape = false;
    const isSwallowed = this.ignoresNextPress;
    this.ignoresNextPress = false;
    if (isSwallowed) {
      // See onCancel(): the press sets no corner, so that its moves and its
      // release draw nothing either.
      return;
    }
    if (isAfterEscape && isDoubleClick) {
      // See onCancel(). The cancelled press has left hasDrawnOnPress false:
      // one that took sides off the screen sets it back at the cancel, and
      // Esc does not cancel one that closed the polygon, see
      // keepsDragOnEscape().
      return;
    }

    // Measured in Windows 95 Paint: the next press with the Polygon tool,
    // with either button, wipes the sides that Undo or Repeat left, see
    // leaveOnScreen(), and draws nothing: no side is added. The press is a
    // step: Repeat is grey afterwards, and Undo then changes nothing that
    // shows. A double click does the same, and its second click draws
    // nothing either.
    //
    // Measured in Windows 95 Paint (every scene twice): once a step has been
    // recorded over the sides, such as one, two or three Pencil dots, they
    // go at the press as well, the dots stay, and the press starts a
    // polygon. Esc, during the press or after its release, and the other
    // button during the press give them back, see forget(), and Undo
    // afterwards goes on with the dots and the steps before, the sides
    // staying through all of them: they are part of the picture then, as
    // after a cancelled Rectangle, see ShapeTool.onCancel() (Esc 2 of 2,
    // the other button 1 of 1). Anything that ends the polygon otherwise
    // leaves them off the screen for good: closing it, see close(), a
    // first side without a move, a click of the other button, Undo or
    // Repeat, see leaveOnScreen().
    if (this.dropsFirstSide(color, drawingContext)) {
      return;
    }
    const { history } = drawingContext;
    this.hasHiddenHeldSides ||= history?.hideHeldPixels() ?? false;
    // Measured in Windows 95 Paint, with sides that no step holds (2 of 2
    // each, after View Bitmap, Repeat or Undo of a step before): Esc during
    // that press gives them back as well, and the press is no step. So the
    // press only hides them, and its release wipes them. The sides that
    // Esc gives back are part of the picture then, as after a cancelled
    // Rectangle, see ShapeTool.onCancel(): Undo afterwards takes B and A,
    // the sides staying, and Repeat brings A back (1 of 1).
    this.hasDrawnOnPress =
      !this.hasHiddenHeldSides && (history?.hideLeftPixels() ?? false);
    if (this.hasDrawnOnPress) {
      this.hasWiped = true;
      this.hasHiddenSides = true;
      return;
    }
    if (hasWipedBefore && isDoubleClick) {
      return;
    }

    if (this.corners.length > 0 && isDoubleClick) {
      // The first click of the double click has already set the last corner.
      this.hasDrawnOnPress = this.close(drawingContext);
      return;
    }

    if (this.corners.length === 0) {
      this.corners = [{ x, y }];
    }
    // Measured in Windows 95 Paint: the button of the latest press decides
    // the colours of the whole polygon. While it is open in fill styles 1
    // and 2, every side drawn so far shows in the colour of that button:
    // after a right click all sides in the secondary colour, after a
    // following left click all in the primary one (white and black on a
    // red picture, 2 of 2); with red as the secondary colour, a side
    // dragged with the left button turns red after two right-clicked
    // corners, and black in the mirrored case (one reading each). With
    // black and red, fill style 1: closed by a left double click after a
    // right click all sides black (2 of 2), by a right double click all red
    // (1 of 1), by a click on another tool after the right click all red
    // (2 of 2). Fill style 2: a left drag, right corners and a right
    // closing corner give an outline in the secondary colour filled with
    // the primary one; a left drag and left corners closed with the right
    // button the same; the mirrored cases the other way round; closed by a
    // right double click or by another tool after a right click, the same
    // (one reading each). Fill style 3: the open sides show in the primary
    // colour, also after right presses and after a right first drag, and
    // the closed polygon is filled with the colour of the last press
    // alone, with no outline: the secondary colour after a left press, the
    // primary one after a right press, also when another tool closes it
    // after a right click (2 of 2 each). The primary colour was black: a
    // fixed black would fit as well. Measured, not built: in fill style 3
    // the open sides are two pixels wide at line width 1 (also 2 of 2, and
    // once before); here they have the line width.
    this.color = color;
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
  onPointerUp(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _?: ToolColor,
    screenPosition: Point = getScreenPixel(x, y, drawingContext.magnifierSize),
  ): boolean {
    this.pointer = screenPosition;
    if (!this.isSettingCorner) {
      // The press of this click has wiped the sides, or it was the second
      // one of a double click.
      if (this.hasHiddenSides) {
        this.hasHiddenSides = false;
        drawingContext.history?.wipeLeftPixels();
      }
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
      // nothing to draw. Measured in Windows 95 Paint: a click without a
      // move is a step that draws nothing and leaves no polygon open, also
      // on a picture that never had sides (3 of 3); two such clicks, at the
      // same place or at two places, are two steps, and the second draws no
      // side from the first (2 of 2 each). On sides that its press took off
      // the screen it is such a step as well and leaves those sides off the
      // screen (every scene twice). Not measured: one with a move, which is
      // no step here and gives the sides back.
      const isStep =
        this.corners[0].x === corner.x && this.corners[0].y === corner.y;
      if (isStep) {
        this.wipeHiddenSides(drawingContext);
      }
      this.end(drawingContext);
      return isStep;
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
   * Keeps an open polygon over a dropped file until the question to save
   * has been answered.
   *
   * Measured in Windows 95 Paint: a bitmap dropped on an untouched new
   * picture with an open polygon of two sides opens at once, without the
   * question to save (2 of 2). The polygon does not count itself, see
   * hasUnsavedChanges(), and it is discarded when the file takes the place
   * of the picture. File > Open closes it first, see finishDrawing().
   */
  keepsDrawingOnDrop(): boolean {
    return this.isOpen();
  }

  /**
   * Ends a polygon kept over a dropped file whose question to save has been
   * cancelled or answered Yes: its sides are left on the screen, not
   * closed, as Undo leaves them, see leaveOnScreen().
   *
   * Measured in Windows 95 Paint (2 of 2): with a Pencil dot and an open
   * polygon of two sides, a dropped bitmap brings the question to save;
   * after Cancel the picture is still untitled and the two sides still
   * show, not closed; a click of the Polygon tool then takes both sides
   * off the screen and draws nothing, and a second click there changes
   * nothing. Yes, then Esc in the Save As dialog, does the same: no second
   * question, the file is not opened, the dot and the sides show, not
   * closed, the click takes the sides away and adds no side, and Ctrl+Z
   * afterwards changes nothing, the dot staying (2 of 2).
   *
   * Measured in Windows 95 Paint after Cancel as well: the sides are in
   * the picture, View Bitmap shows the dot and both sides (seen in every
   * such scene), as here, where they are drawn into the picture until the
   * click. Ctrl+Z then takes the dot and leaves the sides, a second Ctrl+Z
   * changes nothing, and File > New asks to save (2 of 2); F4 changes
   * nothing (1 of 1); choosing the Line tool leaves the sides, and a line
   * drawn then takes them away, from the screen and the picture (2 of 2);
   * a polygon of one side shows its side after Cancel, and the click takes
   * it away, the dot staying (2 of 2). Not measured: the tools other than
   * the Line tool and saving after Cancel, which do here with the sides
   * what they do with the sides that Undo leaves; Yes and a Save As that
   * saves, which saves the sides with the picture here.
   */
  onDropAnswer(drawingContext: DrawingContext): void {
    this.leaveOnScreen(drawingContext);
  }

  /**
   * Ends a polygon kept over a dropped file that cannot be read: its open
   * sides go into the picture as they show, not closed, as no step of
   * their own. Returns whether the picture has changed.
   *
   * Measured in Windows 95 Paint (2 of 2 each): with an open polygon of two
   * sides on an untouched new picture, a dropped text file brings the
   * message that it cannot be read, without the question to save; after
   * the message the two sides still show, not closed, and are in the
   * picture, a click adds no side to them, and File > New afterwards asks
   * to save; Ctrl+Z changes nothing, the sides staying. So does a polygon
   * of one side. With a Pencil dot before the polygon, the question comes
   * first; after No the message, and then the picture is untitled with the
   * dot and the sides, and File > New asks nothing, see giveUpDocument().
   * Known difference: Ctrl+Z after the message on the untouched picture
   * makes it count as unchanged there, so that File > New then asks
   * nothing (2 of 2); here Undo has no step to take back and File > New
   * still asks. Not measured: a polygon started on sides that Undo or
   * Repeat left, which leaves those off the screen as when it is closed,
   * see close(); a dropped picture too large to open, after which the
   * polygon stays open here.
   */
  onDropUnreadable(drawingContext: DrawingContext): boolean {
    const { color } = this;
    this.wipeHiddenSides(drawingContext);
    const corners = this.end(drawingContext);
    const { context, lineWidth } = drawingContext;
    if (!context || !color || corners.length < 2) {
      return false;
    }

    context.fillStyle = getSideStyle(color, drawingContext);
    fillBlocks(context, getOpenSides(corners, lineWidth));
    return true;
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
    // Without an open polygon there is nothing to finish: what Esc with no
    // button held has left for the next press stays, see onCancel(), while a
    // press cancelled by Esc no longer counts for a double click, as when
    // the polygon is finished.
    if (!this.isOpen()) {
      this.isAfterEscape = false;
      return true;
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
   * Returns whether Esc leaves the press as it is: the press that has
   * closed the polygon as the second click of a double click.
   *
   * Measured in Windows 95 Paint (2 of 2): Esc during that press does not
   * cancel it; the polygon is closed and is a step, as after a double click
   * without Esc. Esc during a click on the starting corner that closes the
   * polygon at its release cancels it, as here: the polygon goes, that is
   * no step, and a click 1 s later is a step (2 of 2). Not measured: the
   * other button during the press of a double click, which cancels it
   * here, see onCancel().
   */
  keepsDragOnEscape(): boolean {
    return this.hasDrawnOnPress && !this.hasHiddenSides;
  }

  /**
   * Notes whether Esc cancels the press, see onCancel(). The canvas then
   * discards the polygon as for the other button.
   */
  onDragCancel(_: DrawingContext, cause: DragCancelCause): boolean {
    this.dragCancelCause = cause;
    return false;
  }

  /**
   * Discards a polygon that is still open.
   *
   * Measured in Windows 95 Paint: Esc or the other button during a press
   * takes the whole open polygon off the screen at once, and a click at the
   * same place afterwards sets no corner (2 of 2 each). After Esc, Paint
   * still counts the cancelled press for a double click: a click within the
   * double-click time draws nothing and is no step, while one after two
   * seconds, or after the other button, is a step that draws nothing, see
   * onPointerUp() (2 of 2 each). So does Esc during the first press of a
   * new polygon: a click at the same place 0.1 s later is no step, one
   * after 2 s is, and a click 60 pixels away starts no polygon (2 of 2
   * each).
   *
   * Measured in Windows 95 Paint as well (2 of 2, a click 0.1 s and 2 s
   * after Esc alike): Esc with no button held takes the whole open polygon
   * off the screen, is no step, and Undo does not bring it back; of the
   * next two clicks, at the place of the last corner and 60 pixels away,
   * only one is a step, and neither draws anything. Esc during a press on
   * sides that Undo left gives them back, and of that press and a click
   * 1 s later only the click is a step (2 of 2).
   *
   * The rule here, which fits all of these readings: after Esc with no
   * button held on an open polygon, the next press of the Polygon tool is
   * swallowed as a whole, as long as neither the pointer has moved nor the
   * window has changed since the Esc: it draws nothing, sets no corner and
   * is no step, whatever the pointer does while it is held, and only that
   * one press is swallowed. Measured in Windows 95 Paint (2 of 2 each): a
   * click without a move, also 1 s or 5 s after the Esc, or after a second
   * Esc, Enter or Ctrl+Z, is no step; after a right click without a move, a
   * click is a step. Any move before the click makes it a step: 1 pixel to
   * the right and back, to another place in the picture and back, out of
   * the picture and back, a click on the grey of the tool box, the Polygon
   * tool chosen again, another tool and the Polygon tool again; so of two
   * clicks at two places 5 s after the Esc, only the second is a step. A
   * drag 60 pixels away draws its side, which is no step yet, so that Undo
   * takes the step before it and leaves the side. Image > Attributes
   * cancelled, Help > About Paint, and View > Zoom to 200 % and back, each
   * chosen from the menus, make the click a step as well, the zoom in 2 of
   * 3 rounds (in the second, four Ctrl+Z took three changes after one that
   * changed nothing, more than the three steps that Undo keeps; seen once,
   * not explained).
   *
   * Measured in Windows 95 Paint as well (3 of 3 each): a wait of 1 s,
   * Ctrl+Z, and a move of 30 pixels before the Esc leave the click no step.
   * Alt and Esc, Alt and Alt, F10 and Esc, the Edit menu opened and closed
   * by two Esc, Edit > Undo chosen by the keys of the menus, Image >
   * Attributes by Ctrl+E and cancelled by Esc, Ctrl+PgDn and Ctrl+PgUp
   * (Large Size and Normal Size), the tool box hidden and shown again by
   * Ctrl+T, the colour box hidden and shown again by Ctrl+A, and a click
   * while the tool box is hidden, which lands 57 pixels to the right in the
   * picture, make it a step, and so did View > Zoom to 400 % and back by
   * the keys of the menus in 5 of 5 rounds of a later run. At 400 %, a
   * click where the pointer stayed is no step, while a move by 1 pixel of
   * the screen to the right, within the same pixel of the picture, makes it
   * a step, with or without the move back, as does a move into the next
   * pixel of the picture and back (3 of 3 each).
   *
   * Measured in Windows 95 Paint in a third run (3 of 3 each, the control
   * 5 of 5): F4 with a step to repeat, which brings it back, F4 with nothing
   * to repeat, and a second Esc leave the click no step, as does Ctrl+Z
   * that takes back a dot (2 of 2); Ctrl+Z that takes back a change of the
   * picture's size by its handle, the colour box or the tool box FLOATING
   * hidden and shown again, and the status bar hidden and shown again by
   * the keys of the menus make it a step. A press held 0.6 s without a
   * move, or moved by 1 pixel of the screen, by 1 pixel and back (at 100 %
   * and at 400 %) or by 30 pixels before its release is no step and draws
   * nothing, no side either; the next unmoved click after a swallowed one
   * is a step.
   *
   * Measured in Windows 95 Paint in a fourth run (2 of 2 each, unless
   * said): the right button as the first press, unmoved, is swallowed as
   * well (3 of 3), and a left click afterwards is the step (3 of 3); so is
   * a press with Shift held, unmoved or dragged by 30 pixels, while Shift
   * pressed and released before the click keeps the state. Esc or the
   * right button during the swallowed press, after a drag of 10 pixels,
   * end it without a step and draw nothing; the next click is a step.
   * After Esc during a press on an open polygon, an unmoved click 0.3 s or
   * 2 s after the release, with or without F4 with a step to repeat in
   * between, is a step, 1.2 s or more after the cancelled press.
   *
   * Measured, not built: while the swallowed press is held, the pointer
   * shows as the arrow (18 of 18 pictures in the third run, the right
   * button 3 of 3), the cross again after Esc while it is still held, and
   * none at all for a moment after the right button during it (4 of 4);
   * an ordinary held press of the Polygon tool shows the cross (2 of 2
   * each, with a polygon open and without). Here the pointer stays the
   * tool's while held, and the arrow after Esc. The coordinates in the
   * status bar keep the place of the press during the swallowed drag, also
   * after its release (5 of 5 pictures, one round); here they follow the
   * pointer.
   *
   * What Paint reacts to is not known; whether the change of the picture's
   * size or the repaint of its area ends the state could not be told
   * apart. Here a move counts by pixels of the screen, see
   * onPointerHover(), and the window counts as changed when the menu bar's
   * mode ends, also when nothing was chosen, when a bar is shown or hidden,
   * docked or floating, and when the area of the picture changes its size,
   * as at a zoom or a change of the picture's size, see onWindowChange();
   * the commands of the Image menu finish the polygon first, see
   * finishDrawing(), and Repeat leaves the state but takes a press
   * cancelled by Esc out of a double click, see onRepeat(). Not
   * measurable: a scroll of the view without a move of the pointer, as no
   * key scrolls the view; here the press is still swallowed then, although
   * it lands on another pixel of the picture. Not measured: File > New and
   * Edit > Select All, which chooses the Select tool, after which it is an
   * ordinary press here; the window resized and a page that changes the
   * size of the application, which end the state here, as the area of the
   * picture changes its size; a move by half a CSS pixel, which ends it
   * here, as positions are compared in CSS pixels, unrounded; Shift
   * pressed while the swallowed press is held; Esc during a press, F4 and
   * a click within the double-click time of that press, which is a step
   * here, as Repeat takes the cancelled press out of a double click; a
   * touch, which has no counterpart there and is swallowed here unless a
   * pointer moves.
   */
  onCancel(drawingContext: DrawingContext): boolean {
    const cause = this.dragCancelCause;
    this.dragCancelCause = undefined;
    const press = cause === 'escape' ? this.lastPress : undefined;
    const ignoresNextPress = this.ignoresNextPress;
    if (this.hasHiddenSides) {
      this.hasHiddenSides = false;
      this.hasDrawnOnPress = false;
      drawingContext.history?.keepLeftPixels();
    }
    const corners = this.end(drawingContext);
    this.lastPress = press;
    this.isAfterEscape = press !== undefined;
    this.ignoresNextPress =
      cause === undefined && (corners.length > 0 || ignoresNextPress);
    return corners.length > 0;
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
    previewContext.fillStyle = getSideStyle(this.color, drawingContext);
    // While a side is set, it leads to the pointer, without its end pixel
    // at width 1 as after the release, see getOpenSides().
    fillBlocks(previewContext, getOpenSides(corners, lineWidth));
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
   * picture: its sides are drawn over the picture, but they are no step and
   * no step holds them, and the polygon is not open any more, see
   * History.leavePixels().
   *
   * Measured in Windows 95 Paint (every scene twice): Undo and Repeat change
   * the picture under the sides, and the sides stay. They are ordinary
   * pixels of the picture for the Pencil, Fill, Pick Color, a box of the
   * Select tool that is moved or copied, Flip, Invert Colors, Attributes,
   * Stretch and Save, and they stay when another tool is chosen, at Esc, a
   * scroll, a zoom and View Bitmap, which show them without making them part
   * of the picture: a press of the Polygon tool afterwards keeps none of
   * them (2 of 2 each). A step drawn over them makes the ones
   * it covers part of the picture, see History.commit(), so that its Undo
   * puts them back. Every Undo and Repeat afterwards goes on with the steps
   * before and leaves them; after Clear Image, its Undo brings them back.
   * The Brush, the Eraser, the Airbrush, the Text tool and the Magnifier
   * leave them too. The press of a shape tool wipes them, Line, Polygon,
   * Rectangle, Ellipse and Rounded Rectangle, also a click that draws
   * nothing: the picture shows without them again, see
   * History.wipeLeftPixels(); once a step holds them, the Undo of a shape
   * across them gives back the part in its box, see ShapeTool; a shape
   * cancelled during its press makes them part of the picture. The press
   * of the Curve takes them out of the picture as well, for good once the
   * curve is finished; a curve dropped before makes them part of the
   * picture, see CurveTool. A box of the Select or the Free-Form Select
   * tool takes the part under it when it ends, see endSelection() in the
   * selection helpers.
   */
  private leaveOnScreen(drawingContext: DrawingContext): void {
    const { color } = this;
    // Measured in Windows 95 Paint (every scene twice): Undo with the
    // pointer over the picture leaves the open side of a polygon started on
    // sides that a step was recorded over, and those sides stay off the
    // screen.
    this.wipeHiddenSides(drawingContext);
    const corners = this.end(drawingContext);
    const { history, lineWidth } = drawingContext;
    if (!color || !history) {
      return;
    }

    // Measured in Windows 95 Paint after Cancel to the question for a
    // dropped file, the polygon drawn with the right button: the sides stay
    // in the secondary colour in fill styles 1 and 2 (1 of 1 each), and in
    // black, the colour they showed in while open, in fill style 3 (2 of
    // 2), see getSideStyle(); there two pixels wide, see onPointerDown().
    // Not measured: the colour of the sides that Undo and Repeat leave in
    // fill style 3 after a press of the right button, which here is the
    // colour they showed in while open as well.
    const sides = getOpenSides(corners, lineWidth);
    history.leavePixels(sides, getSideStyle(color, drawingContext));
  }

  /**
   * Forgets the polygon and removes its size from the status bar. Returns
   * the corners it had.
   */
  private forget({ element, history }: DrawingContext): Point[] {
    // Measured in Windows 95 Paint: Esc and the other button during the
    // press and Esc after its release give back the sides that the press
    // took off the screen, unless they are gone for good, see
    // wipeHiddenSides(); a second Esc changes nothing. They are part of the
    // picture then, see onPointerDown(). Not measured: whether Esc after the
    // release makes them part of the picture as well, as here; a first side
    // too short to draw after a move, which gives them back here as well.
    if (this.hasHiddenHeldSides) {
      history?.keepLeftPixels();
    }
    this.hasHiddenHeldSides = false;
    const { corners } = this;
    this.corners = [];
    this.color = undefined;
    this.lastPress = undefined;
    this.isAfterEscape = false;
    this.ignoresNextPress = false;
    this.isSettingCorner = false;
    if (corners.length > 0) {
      dispatchAreaEndEvent(element);
      updateContext(element);
    }
    return corners;
  }

  /**
   * Takes the sides that the first press took off the screen off it for
   * good, see History.wipeLeftPixels(). The polygon ends right afterwards,
   * see forget().
   */
  private wipeHiddenSides({ history }: DrawingContext): void {
    if (this.hasHiddenHeldSides) {
      history?.wipeLeftPixels();
    }
  }

  /**
   * Discards a polygon that has only its first side, open on sides that its
   * press took off the screen, at a press of the other button. Returns
   * whether it has.
   *
   * Measured in Windows 95 Paint (every scene twice): a right click on the
   * picture then takes the open side away, the sides stay off the screen,
   * and it is no step. Not measured: such a click on a polygon that was not
   * started on sides, which sets a corner here.
   */
  private dropsFirstSide(
    color: ToolColor,
    drawingContext: DrawingContext,
  ): boolean {
    const isOtherButton = color.stroke.key !== this.color?.stroke.key;
    if (
      !this.hasHiddenHeldSides ||
      this.corners.length !== 2 ||
      !isOtherButton
    ) {
      return false;
    }

    this.wipeHiddenSides(drawingContext);
    this.end(drawingContext);
    this.hasDrawnOnPress = false;
    return true;
  }

  /**
   * Ends the polygon and draws it into the picture. Returns whether the
   * picture has changed.
   */
  private close(drawingContext: DrawingContext): boolean {
    const { color } = this;
    // Measured in Windows 95 Paint: a closed polygon, also one closed as a
    // line by another tool, leaves the sides that its press took off the
    // screen off it for good. Not measured: one closed by Undo or Repeat
    // with the pointer off the picture, which does the same here.
    if (this.corners.length >= 2) {
      this.wipeHiddenSides(drawingContext);
    }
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

/**
 * Returns the sides of a polygon that is open between two clicks, as they
 * show: the lines from each corner to the next one, the last one without
 * its end pixel at the last corner.
 *
 * Measured in Windows 95 Paint (2 of 2 each): an open side from (200, 100)
 * to (300, 100) shows 100 pixels, without (300, 100), while the button is
 * held and after the release, and closed by Repeat it is a line of 101; the
 * second side to (300, 180) lacks (300, 180) the same way; two sides that
 * Undo leaves have 101 and 79 pixels. Wider sides keep their ends: at
 * width 2 the open side is the Line tool's line, rows 99 and 100 from x
 * 199 to 300 (204 pixels); at width 3 a full block, rows 99 to 101 from x
 * 199 to 301 (309 pixels), square at the ends where the Line tool's line
 * lacks its four corner pixels; the second side columns 299 to 300 and 299
 * to 301. Measured in Windows 95 Paint as well (2 of 2 each): a last
 * corner on an earlier side keeps that side's pixel there; widths 4 and 5
 * keep all their pixels, square at the ends, as width 3; a press without a
 * move at width 1 shows no pixel, while held nor after the release.
 */
function getOpenSides(corners: Point[], lineWidth: number): PixelBlock[] {
  const last = corners.at(-1);
  if (lineWidth !== 1 || !last) {
    return getPolygonSides(corners, lineWidth);
  }

  const lastSide = getPolygonSides(corners.slice(-2), lineWidth).filter(
    ({ x, y }) => x !== last.x || y !== last.y,
  );
  return [...getPolygonSides(corners.slice(0, -1), lineWidth), ...lastSide];
}

/**
 * Returns the colour of the open sides. Fill style 3 shows them in the
 * primary colour, see PolygonTool.onPointerDown().
 */
function getSideStyle(
  color: ToolColor,
  drawingContext: DrawingContext,
): string {
  const sideColor = drawingContext.fillStyle.stroke
    ? color.stroke.value
    : drawingContext.colors.primary;
  return getLineColor(sideColor, drawingContext.lineWidth, drawingContext);
}

function fillBlocks(
  context: CanvasRenderingContext2D,
  blocks: PixelBlock[],
): void {
  for (const { x, y, width, height } of blocks) {
    context.fillRect(x, y, width, height);
  }
}
