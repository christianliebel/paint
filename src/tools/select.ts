import { clearContext } from '../helpers/clear-context';
import {
  dispatchAreaEndEvent,
  dispatchAreaEvent,
  dispatchAreaSizeEvent,
} from '../helpers/dispatch-area-event';
import { drawAreaRectangle } from '../helpers/draw-area-rectangle';
import {
  discardSelection,
  letGoOfSelection,
  hideCopy,
  liftSelection,
  moveScaledSelection,
  pressScaledSelection,
  putDownSelection,
  showSelection,
  stampSelection,
  stretchSelection,
} from '../helpers/selection';
import {
  FrameHandle,
  getSelectionFrame,
  hitSelectionFrame,
  movesBox,
} from '../helpers/selection-frame';
import { keepStaleHole, restoreStaleBox } from '../helpers/stale-before';
import type { SelectionMenuRequest } from '../helpers/selection-menu';
import { getSelectionPointer } from '../helpers/pointers';
import { forgetLeftOutline } from '../helpers/selection-outline';
import { getScrollOffset } from '../helpers/get-scroll-position';
import { updateContext } from '../helpers/update-context';
import type { DrawingContext } from '../models/drawing-context';
import type { Point } from '../models/point';
import type { Box, Selection } from '../models/selection';
import type { DragCancelCause, Tool, ToolColor } from '../models/tool';

/**
 * The place of the frame that stands for the box itself.
 */
const BOX: FrameHandle = { horizontal: 'middle', vertical: 'middle' };

/**
 * Returns whether both places lie in the same pixel of the screen. A pointer
 * reports parts of a pixel, and a place that is not known is no pixel.
 */
function isSamePixel(first: Point | undefined, second: Point): boolean {
  return (
    !!first &&
    Math.floor(first.x) === Math.floor(second.x) &&
    Math.floor(first.y) === Math.floor(second.y)
  );
}

/**
 * Selects a box in the picture and moves it.
 *
 * Measured in Windows 95 Paint: both ends of the drag belong to the box, so
 * it is one pixel wider and higher than the distance between them. The end
 * of the drag is held at the edge of the picture, at its first or last
 * column and row. A drag that has no width or no height after that selects
 * nothing.
 *
 * A drag that begins inside of the box, on its frame or between the two
 * moves it: the box is lifted off the picture and follows the pointer, and
 * the secondary color shows where it was. With the Ctrl key held, the picture keeps the pixels and the box is a
 * copy of them; a box that floats already leaves a copy where it lies. With
 * the Shift key held, the box leaves a copy wherever the pointer gets to.
 * Both keys count as they are at the press, see leavesCopy(). A press and
 * a release without a move in between change nothing. A move by one pixel
 * of the screen is enough to lift the box, even if the pointer is still
 * over the same pixel of an enlarged picture.
 *
 * A drag that begins on a handle of the frame stretches the box: the side
 * or the corner of the handle follows the pointer, and the box is lifted off
 * the picture and stretched when the button is released, see
 * stretchSelection(). Until then, only an outline shows the box as it will
 * be, and the status bar its size. The Shift and the Ctrl key change nothing
 * about that. Esc takes back this drag alone: the box stays selected as it
 * was. The other mouse button does so too, but leaves the box like a copy,
 * see onDragCancel().
 *
 * A press outside of the box lets go of it: it becomes part of the picture
 * where it lies. So does choosing another tool, showing the picture in another
 * size, the Esc key and every command that makes a tool finish what it is
 * drawing, like Save. Lifting the box and letting go of it are a step for Undo
 * each, see lift(). Undo while the box still floats takes all of it back and
 * leaves nothing selected. The other mouse button or Esc while the box is
 * dragged leaves nothing selected either: a drag without a key takes back all
 * that was done with the box; a drag with Shift takes back its trail, see
 * restoreDirty(); a drag with Ctrl takes back the last step before it as well,
 * see cancelCopy(). Esc does nothing while the Shift key is held, see
 * keepsDragOnEscape(). Undo with a box that has not been moved lets go of it
 * and takes back the last step as well.
 *
 * The right button opens the menu of a selection, see requestMenu().
 * Measured in Windows 95 Paint: outside of the box it selects like the left
 * button, and the menu opens with the release where the pointer is, also
 * after a click without a move. Inside of the box the menu opens with the
 * press, and the box does not move. On a handle of the frame the right
 * button does nothing at all: the box is not stretched, and no menu opens.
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
   * While the selected box is held to be dragged: whether the plus or the
   * minus key has made it larger or smaller since the button was pressed,
   * see onScaleWhileHeld().
   */
  private scaledInDrag = false;
  /**
   * While the selected box or a handle of its frame is held: the pixel of
   * the screen that the pointer was at last.
   */
  private heldAt?: Point;
  /**
   * The pixel of the screen the pointer was at when such a key was pressed,
   * for as long as the pointer has not moved the box since.
   */
  private scaledAt?: Point;
  /**
   * While the selected box is held to be dragged: whether the Ctrl and the
   * Shift key were held at the press, see leavesCopy() and leavesTrail().
   */
  private ctrlAtPress = false;
  private shiftAtPress = false;
  /**
   * While the selected box is held to be dragged: whether the press inside
   * a box before this one was made with Shift, see beginMove().
   */
  private shiftAtBoxPressBefore = false;
  /**
   * While the selected box is dragged: whether the press found it floating
   * and left it so, see beginMove() and cancelCopy().
   */
  private keptFloating = false;
  /**
   * While the selected box is dragged: whether the press found it floating
   * and put it down where it floats, see pressBox().
   */
  private putDownAtPress = false;
  /**
   * While the selected box is dragged: whether the press put down the box
   * that the other button had left hidden, which shows it again, see
   * pressBox().
   */
  private shownAtPress = false;
  /**
   * While the selected box is dragged: whether the press has taken its
   * pixels off the screen, see hideAtPress().
   */
  private hidAtPress = false;
  /**
   * While the selected box is dragged: whether it had been emptied before
   * the press, see emptyBox().
   */
  private emptiedAtPress = false;
  /**
   * Whether the floating box lies as the last press put it down, released
   * without a move, see letGoAtPress().
   */
  private putDownAndKept = false;
  /**
   * While a handle of the frame is dragged: that handle.
   */
  private handle?: FrameHandle;
  /**
   * While a handle of the frame is dragged: where the box was and how large
   * it was at the press, and whether the plus or the minus key has scaled it
   * since then, see onScaleWhileHeld().
   */
  private handleBox?: Box;
  private scaledWhileHandleHeld = false;
  /**
   * While a handle of the frame is dragged: how far the picture was
   * scrolled at the press, in pixels of the screen, see getHeldBox().
   */
  private handleScroll?: Point;
  /**
   * Whether the picture counted as changed before the move of this drag
   * lifted the box, see restoreDirty().
   */
  private dirtyBeforeMove?: boolean;
  /**
   * Where on the screen the button was pressed.
   */
  private pressPosition?: Point;
  /**
   * Where the box lay that onFinish() has let go of, see getStepBox().
   */
  private letGoBox?: Box;
  /**
   * Whether the button that is held is the right one, which opens the menu
   * of a selection when it is released.
   */
  protected opensMenu = false;
  /**
   * Whether the press of the right button has done all it does: it has
   * opened the menu, or it hit a handle of the frame. The tool ignores the
   * rest of the drag.
   */
  private ignoresDrag = false;

  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color?: ToolColor,
    screenPosition?: Point,
  ): void {
    const position = this.onScreen(x, y, drawingContext, screenPosition);
    this.pressPosition = position;
    this.letGoBox = undefined;
    this.heldAt = position;
    this.scaledAt = undefined;
    this.grip = undefined;
    this.handle = undefined;
    this.scaledWhileHandleHeld = false;
    this.dirtyBeforeMove = undefined;
    this.opensMenu = color?.stroke.key === 'secondary';
    this.ignoresDrag = false;

    const { selection } = drawingContext;
    const hit = this.hit(drawingContext, position);
    if (!this.keepsLeftOutline(hit) && forgetLeftOutline(drawingContext)) {
      updateContext(drawingContext.element);
    }
    if (selection && hit && this.opensMenu) {
      this.ignoresDrag = true;
      if (movesBox(hit)) {
        this.requestMenu({ x, y }, true, drawingContext);
      }
      return;
    }

    if (selection && hit) {
      if (movesBox(hit)) {
        this.grip = { x: x - selection.x, y: y - selection.y };
        this.scaledInDrag = false;
        this.keptFloating = false;
        // Measured in Windows 95 Paint: Ctrl and Shift together at the
        // press do what Ctrl does, see beginMove().
        this.ctrlAtPress = drawingContext.ctrlKey;
        this.shiftAtPress = drawingContext.shiftKey && !drawingContext.ctrlKey;
        this.shiftAtBoxPressBefore = drawingContext.boxPress.shift;
        drawingContext.boxPress.shift = this.shiftAtPress;
        pressScaledSelection(selection, drawingContext.drawOpaque);
        this.pressBox(drawingContext, selection);
        this.hideAtPress(drawingContext, selection);
      } else {
        this.handle = hit;
        this.putDownAndKept = false;
        // Not measured: a handle after the trail of an emptied box, which
        // forgets the hole kept, see keepStaleHole().
        selection.staleHole = undefined;
        const { x: left, y: top, width, height } = selection;
        this.handleBox = { x: left, y: top, width, height };
        this.handleScroll = getScrollOffset(drawingContext);
      }
      return;
    }

    this.beginArea(x, y);

    this.letGoAtPress(drawingContext);
    updateContext(drawingContext.element);
  }

  /**
   * Returns whether the outline that Esc has left stays at a press on the
   * frame, see Selection.leftOutline.
   *
   * Measured in Windows 95 Paint, with the Select tool and with the
   * Free-Form Select tool: a press on a handle leaves it while the button
   * is held, and the release takes it away, see endStretch(). A press of
   * the other button on the box opens the menu of the box and leaves it,
   * also after Esc has closed the menu. Measured with the Select tool: the
   * handle moved leaves it as well, where the outline of the box as it
   * will be shows next to it, see getShownOutlines(); the other button on
   * a handle opens no menu and leaves it, also after the release, until
   * Esc puts the box down. A press of the left button inside the box takes
   * it away at the press. The handle moved, the left press inside and the
   * other button on a handle were read twice, the rest of the Free-Form
   * Select tool once. Not measured: a handle of a Free-Form area moved,
   * which leaves it here as well.
   */
  private keepsLeftOutline(hit: FrameHandle | undefined): boolean {
    return !!hit && (this.opensMenu || !movesBox(hit));
  }

  /**
   * Lets go of the selected box at a press outside of it. Letting go of a
   * floating box is a step that is recorded right away: if the drag that
   * begins now is cancelled, the picture goes back to the last step, and
   * that must not be the one before the box was moved.
   *
   * Measured in Windows 95 Paint, with the Shift before clear: a moved box
   * and one stretched by a handle that a press with Shift has put down,
   * released without a move, record nothing more when they are let go of
   * unchanged by this press: the first Undo afterwards gives back the same
   * picture, the second the picture before the move, while Undo without
   * the press outside lets go of them as a step, and its third Undo gives
   * that picture back. A drag after the click makes the let-go a step
   * again. Not measured: a command or a key that changed the box after the
   * click, which records a step here only if the picture changes; other
   * floating boxes that such a press puts down, such as a box scaled by
   * the plus key and a moved Free-Form area, which record nothing more here
   * either; other ways of letting go, such as Esc, another tool and Select
   * All, which keep the step of that press here.
   */
  private letGoAtPress(drawingContext: DrawingContext): void {
    const keptOnly = this.putDownAndKept;
    this.putDownAndKept = false;
    const box = getSelectionBox(drawingContext);
    if (!letGoOfSelection(drawingContext)) {
      return;
    }
    if (keptOnly) {
      drawingContext.history?.commitIfChanged();
    } else {
      drawingContext.history?.commit(box);
    }
  }

  onPointerMove(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _color?: ToolColor,
    screenPosition?: Point,
  ): void {
    // A mouse reports a move when the pointer is on another pixel of the
    // screen. A pointer that trembles inside of the pixel it was pressed in
    // has not moved, so the box stays as it is and is not lifted.
    const { selection } = drawingContext;
    const position = this.onScreen(x, y, drawingContext, screenPosition);
    if (this.ignoresDrag) {
      return;
    }

    if (this.grip || this.handle) {
      this.heldAt = position;
    }

    if (this.grip) {
      // A pointer that trembles inside of the pixel it was in when a key
      // scaled the box has not moved either, see endMove().
      const hasLeft = !isSamePixel(this.scaledAt, position);
      if (hasLeft && (selection?.moving || !this.isAtPress(position))) {
        this.moveSelection(x, y, drawingContext);
      }
      return;
    }

    if (this.handle) {
      // As for a move: the outline shows from the first move on, and after
      // a key that has scaled the box, from the first move after the key.
      const still = isSamePixel(this.scaledAt ?? this.pressPosition, position);
      if (selection?.outline || !still) {
        this.showStretch(x, y, drawingContext);
      }
      return;
    }

    this.dragArea(x, y, drawingContext);
  }

  /**
   * Returns false after the box was moved or stretched: the release is no
   * step. The picture lacks the box while it floats, and that must not be
   * recorded.
   */
  onPointerUp(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    _color?: ToolColor,
    screenPosition?: Point,
  ): boolean | void {
    const position = this.onScreen(x, y, drawingContext, screenPosition);
    if (this.ignoresDrag) {
      this.ignoresDrag = false;
      return false;
    }

    if (this.grip) {
      this.endMove(x, y, drawingContext, position);
      return false;
    }

    if (this.handle) {
      this.endStretch(x, y, drawingContext, position);
      return false;
    }

    const { element, previewContext } = drawingContext;
    clearContext(previewContext);

    dispatchAreaEndEvent(element);

    const selection = this.endArea(x, y, drawingContext);
    if (selection) {
      drawingContext.selection = selection;
      updateContext(element);
    }

    const menuPoint =
      this.opensMenu && this.getMenuPointAfterArea(drawingContext, x, y);
    if (menuPoint) {
      this.requestMenu(menuPoint, false, drawingContext);
    }
  }

  /**
   * Returns whether there is a box that has been moved and not let go yet.
   * Undo takes that back.
   */
  isDrawing(drawingContext?: DrawingContext): boolean {
    return !!drawingContext?.selection?.pixels;
  }

  /**
   * Returns the part of the picture that letting go of the box in onFinish()
   * has changed: where the box lay, see History.commit().
   */
  getStepBox(): Box | undefined {
    return this.letGoBox;
  }

  /**
   * Lets go of the selected box. Returns whether it has become part of the
   * picture at another place.
   */
  onFinish(drawingContext: DrawingContext): boolean {
    this.grip = undefined;
    this.handle = undefined;
    const hadSelection = !!drawingContext.selection;
    this.letGoBox = getSelectionBox(drawingContext);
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
    this.handle = undefined;
    const hadSelection = !!drawingContext.selection;
    const hasTakenBack = discardSelection(drawingContext);
    if (hadSelection) {
      updateContext(drawingContext.element);
    }
    return hasTakenBack;
  }

  /**
   * Undo with a box that floats lets go of it first, as a step, and then
   * takes back that step: the picture is as it was before the box was
   * lifted, and the step is one of the three that Undo keeps. A box that
   * does not float is let go of, and Undo takes back the last step.
   *
   * Measured in Windows 95 Paint with the Select tool: three marks drawn,
   * the first one selected and moved and not let go of; the first Undo puts
   * it back at its place and the frame goes, the second changes nothing
   * that shows, the third takes back the last mark, and the fourth changes
   * nothing: the same steps as when the box is let go of first. A click on
   * a handle of a box that floats, then Undo, takes back the whole move as
   * well, and the second Undo changes nothing that shows, the third takes
   * back the step before: two steps, as for a box let go of. Repeat after
   * the first Undo of a box that floats brings the move back as pixels of
   * the picture, the hole included, with nothing selected: a second Repeat
   * changes nothing, and Del afterwards removes nothing.
   *
   * Measured in Windows 95 Paint with the Select tool, for a box that floats
   * without a move: a pasted box and one scaled by the plus key are one step,
   * the first Undo takes them back and the second the step before, and Repeat
   * gives the box back as a picture after the steps before it. A box stretched
   * or skewed by Image > Stretch/Skew is two steps, as a moved one, while
   * the Shift before is clear and one while it is set, in either direction,
   * see StretchSkewAction; a flip by Image > Flip/Rotate changes the picture
   * as a step of its own, see FlipRotateAction. Measured with the Free-Form
   * Select tool: an area stretched or skewed by Image > Stretch/Skew is one
   * step or two, which fits the same rule, see StretchSkewAction; an area
   * scaled by the plus key is none, which is not built, see scaleSelection().
   * Measured in Windows 95 Paint as well: a pasted area and one flipped
   * horizontally are one step each, as a box (2 of 2 each).
   */
  onUndo(drawingContext: DrawingContext): boolean {
    if (!drawingContext.selection?.pixels) {
      return this.onCancel(drawingContext);
    }

    // Measured in Windows 95 Paint (2 of 2): over the sides of a polygon
    // that Undo left on the screen and a step holds, such a box moved away
    // from them makes none of them part of the picture, see getStepBox().
    // Not measured: such a box over them, whose step takes its place here.
    this.onFinish(drawingContext);
    drawingContext.history?.commit(this.getStepBox());
    return false;
  }

  /**
   * Takes back the drag of a handle. Measured in Windows 95 Paint: the box
   * stays selected as it was before that drag, moved or stretched or not.
   * A drag of the box that began with Ctrl is taken back by cancelCopy().
   * Every other drag is left to the canvas, which goes back to the last
   * step: that takes back everything that was done with the box, and a
   * trail of Shift.
   *
   * Measured in Windows 95 Paint, with the Select tool and with the
   * Free-Form Select tool alike: the other mouse button leaves a box that
   * was not lifted like a copy that floats above its pixels, unlike Esc.
   * Del afterwards removes the frame and clears nothing, a move takes a copy
   * along and leaves no hole, and Undo removes the frame and takes back
   * nothing: the cancelled stretch is the step that Undo takes.
   *
   * Measured in Windows 95 Paint with the Select tool: after a key has
   * scaled the box while the handle was held, see onScaleWhileHeld(), Esc
   * leaves the scaled box, lifted off the picture with its hole. The other
   * button gives the picture back as it was before the key, with the frame
   * where the key has put it, but the box keeps the scaled pixels: they
   * float like a copy that does not show, see Selection.hidden. Letting go
   * of the box puts them down, by a press outside of it, Esc, another tool
   * or Paste; Copy copies them; a move shows them at once, drawn over the
   * picture, which keeps what lies beneath; a drag of a handle stretches
   * them when it is released. Del removes the frame and clears nothing.
   * Undo removes the frame and changes nothing that shows, and so does the
   * second Undo: the box stands for two steps, as a box let go of does, see
   * lift(), and Repeat gives them back, the second with the scaled box put
   * down. The same holds for the minus key. A box that floated before the
   * press, moved, pasted, scaled by a key or stretched by Image >
   * Stretch/Skew, goes back on the screen to the picture before that: the
   * last step, see lift(); the hole of a move does not come back, and the
   * box that is put down is the scaled one. A box flipped either way or
   * turned by 180 degrees by Image > Flip/Rotate keeps that, which changed
   * the picture as a step of its own: the first Undo after the box is let go
   * of gives it back.
   *
   * Measured in Windows 95 Paint as well, for the hidden box: Flip
   * horizontal, Rotate by 90 degrees, Invert Colors, a skew and a stretch
   * by Image > Stretch/Skew show it, changed, and so do a click on a handle
   * and the plus key, which makes it four times as large. Let go of
   * afterwards, the first Undo gives back the picture before the press, the
   * second changes nothing that shows. Ctrl at the press of a move draws
   * the shown box into the picture where it lies, as a step, see
   * beginMove(). With the transparent option, its pixels of the
   * secondary color are left out once it shows, and the picture beneath
   * keeps what it had. The status bar shows no position and no size while
   * the box is hidden, also with the pointer placed inside of its frame,
   * the position while it is moved, and neither after the release, as for
   * any box, see hidesPosition(). With the Free-Form Select tool, the
   * picture shows as it was, with the frame of the scaled box, and a move
   * shows the scaled area, with a row of the secondary color along its top
   * where the scaled path reaches pixels of the box that were not
   * selected, see stretchSelection(); Undo after it is let go of gives back
   * the picture before the press. Measured in Windows 95 Paint with the
   * Free-Form Select tool as well: Del on the hidden area removes the frame
   * and clears nothing, and the first and the second Undo after it is let
   * go of change nothing that shows (2 of 2). With the Select tool's hidden
   * box, the status bar stays empty also while the pointer moves inside of
   * the frame without a button (2 of 2). Not measured: the Free-Form Select
   * tool with the commands, which do the same here; whether Shift leaves
   * copies between the positions the mouse reports.
   *
   * Measured in Windows 95 Paint, with the Select tool and with the
   * Free-Form Select tool alike: Esc after such a key leaves the outline
   * that showed at the key on the screen, see Selection.lostOutline, also
   * when the pointer has not moved since the key. It stays after the
   * release, while the pointer rests or moves across it and when a menu
   * opens over it and closes again. A press on the box, a move of the box
   * and a press outside of it take it away, and so do Del, another tool and
   * a scroll of the picture, see forgetLeftOutline(), and the plus and the
   * minus key, see scaleSelection(). A press on a handle takes it away at
   * the release, and a press of the other button on the frame leaves it,
   * see keepsLeftOutline(). The other button leaves no outline. Measured as
   * well: at 400 % it is drawn as at normal size, on the outermost pixels of
   * the screen of its box (2 of 2).
   */
  onDragCancel(
    drawingContext: DrawingContext,
    cause: DragCancelCause,
  ): boolean {
    const { element, selection } = drawingContext;
    if (this.ignoresDrag) {
      // The press of the right button has changed nothing.
      this.ignoresDrag = false;
      return true;
    }

    if (this.grip && selection) {
      // Not measured: Esc or the other button after a key has taken the box
      // off the screen, see onScaleWhileHeld(), which show it again here.
      this.showAfterHold(drawingContext, selection);
    }
    if (this.grip) {
      // Measured in Windows 95 Paint: a cancelled press leaves the Shift
      // before as it was, see beginMove(): with Ctrl, and with Shift on a
      // pasted box, on a box only selected and on a stretched or a skewed
      // box, cancelled by the other button, and on a box only selected,
      // cancelled by Esc after Shift was released (one reading with the
      // Shift before set, one with it clear), and on a box scaled by the
      // plus key, turned, flipped or inverted by the commands of the Image
      // menu. Cancelled before the first move, a press without a key and
      // one with Ctrl leave it as well.
      drawingContext.boxPress.shift = this.shiftAtBoxPressBefore;
    }
    if (this.grip && this.emptiedAtPress && !selection?.moving) {
      this.cancelEmptiedPress(drawingContext);
      return true;
    }
    if (!this.handle || !selection) {
      if (
        this.grip &&
        selection &&
        this.takesBackLastStep(drawingContext, selection)
      ) {
        this.cancelCopy(drawingContext);
        return true;
      }
      this.restoreDirty(drawingContext);
      return false;
    }

    this.handle = undefined;
    selection.outline = undefined;
    // Not measured: the outline that Esc has left before the press of this
    // handle, see keepsLeftOutline(), which goes here.
    selection.leftOutline = undefined;
    if (cause === 'escape') {
      selection.leftOutline = selection.lostOutline;
      this.lift(drawingContext, false);
    } else if (this.scaledWhileHandleHeld) {
      // The last step holds the picture before the box was lifted: the
      // step of the lift, by the key or before it. The box keeps what the
      // key has made of it.
      drawingContext.history?.revert();
      selection.hidden = true;
      // A pasted box goes back to the picture before the paste: what is
      // hidden now is no paste any more, but Del and Cut drop it without a
      // step, see Selection.revertedPaste.
      selection.revertedPaste = selection.pasted;
      selection.pasted = undefined;
    } else {
      this.lift(drawingContext, true);
    }
    selection.lostOutline = undefined;
    dispatchAreaEndEvent(element);
    updateContext(element);
    return true;
  }

  /**
   * Leaves the picture as changed or not as it was before the move of this
   * drag lifted the box. The canvas takes back the rest, and the step of
   * the lift stays.
   *
   * Measured in Windows 95 Paint with the Select tool: a move cancelled by
   * Esc or by the other button while the box is held leaves one step that
   * Undo takes back without a change that shows; the second Undo takes back
   * the step before, and Repeat gives them back in turn. Begun on a picture
   * that had not changed, File > New afterwards asks nothing. The step holds
   * the picture as it was: with the box let go of and a dot of the Pencil
   * after it, the first Undo takes the dot back, the second changes nothing
   * that shows, the third takes back the step before; Repeat gives that
   * back, then nothing that shows, then the dot. So the step is pushed
   * along like any other. Nothing is selected afterwards, and Del then does
   * nothing and is no step.
   *
   * Measured in Windows 95 Paint with the Select tool, with Shift held at the
   * press, cancelled by Esc after Shift was released and by the other button: a
   * box that was only selected stays as it was, its trail goes, and no step is
   * recorded, with the Shift before set or not. A box that floated after a move
   * is put down where it floated, over its hole, as the press put it down, see
   * beginMove(): the first Undo gives back the picture before the move, the
   * second changes nothing that shows, the third takes back the step before,
   * and the third Repeat gives back the moved box. A drag with Ctrl is taken
   * back by cancelCopy(). An area of the Free-Form Select tool does the same
   * with Shift: only selected, by Esc after Shift was released; moved before,
   * by Esc and by the other button. Measured in Windows 95 Paint as well: the
   * other button with an area only selected leaves it as it was, and no step
   * is recorded (2 of 2).
   *
   * Measured in Windows 95 Paint with the Select tool, for a box stretched
   * or skewed by Image > Stretch/Skew and dragged with Shift, with the Shift
   * before set, see beginMove(), cancelled by the other button: the box is
   * gone, its hole shows, nothing is selected; the first Undo gives back the
   * picture before the command, the second takes back the step before. With
   * the Shift before clear, the press has put the box down, and the other
   * button leaves it there, nothing selected: the first Undo gives back the
   * picture before the command, the second changes nothing that shows, the
   * third takes back the step before (one reading each for the stretched
   * and the skewed box). A
   * pasted box dragged with Shift and cancelled by the other button goes
   * away, the picture before the paste stays, and the first Undo takes
   * back the step before the paste, whether the Shift before was set or
   * not. Measured in Windows 95 Paint as well: Esc after Shift was released
   * does what the other button does, for the stretched box with the Shift
   * before set and for the pasted box (2 of 2 each). Not measured: Esc
   * after Shift was released with the stretched box while the Shift before
   * is clear and with the skewed box, which does the same here.
   *
   * Measured in Windows 95 Paint with the Select tool, for a box scaled by
   * the plus key or turned by 90 or 270 degrees, which floats: with the
   * Shift before clear, the press has put it down and the other button
   * leaves it there; with it set, the box is gone. A box flipped, turned by
   * 180 degrees or inverted acts as a box only selected: the other button
   * leaves the changed picture, nothing selected and nothing recorded. An
   * area of the Free-Form Select tool scaled or turned does what the box
   * does. Esc after Shift was released does what the other button does,
   * with the Shift before clear, for the box scaled by the plus key, which
   * stays put down with one step, and for the box flipped horizontally (2
   * of 2 each).
   */
  private restoreDirty({ document }: DrawingContext): void {
    if (this.dirtyBeforeMove !== undefined) {
      document.dirty = this.dirtyBeforeMove;
      this.dirtyBeforeMove = undefined;
    }
  }

  /**
   * Takes back a drag of the box that began with the Ctrl key held, once
   * the box has moved: nothing is selected afterwards. With a step that Undo
   * has taken back, that step comes back, as by Repeat; else the picture
   * goes back to the step before the last one, which takes the place of the
   * last step, see History.dropLast().
   *
   * Measured in Windows 95 Paint with the Select tool, cancelled by Esc
   * after Ctrl was released and by the other button: a box that floated
   * after a move, which the press has put down, see beginMove(), goes back
   * to where it was before that move, without its hole. The first and the
   * second Undo change nothing that shows, the third takes back the step
   * before the move, and Repeat never brings the move back, also when Undo
   * had taken back a step before the move. Esc with Ctrl still held, which
   * opens the Start menu of Windows, leaves the same.
   *
   * A box that was only selected loses the last step before the drag:
   * Windows 95 does this. With a line drawn last, the line is gone at the
   * cancel, also by Esc with Ctrl still held, the first Undo changes nothing
   * that shows, the second takes back the step before the line, and Repeat
   * never gives the line back. An area of the Free-Form Select tool that
   * was only selected does the same, by Esc after Ctrl was released and by
   * the other button; an area moved before does what the moved box does,
   * by Esc after Ctrl was released. After an Undo, the same cancel of a box
   * only selected brings back the step that Undo took back, as Repeat does,
   * and so it is built here. Measured in Windows 95 Paint, not built: with
   * three lines drawn and the last one undone, Repeat is still enabled
   * right after the cancel, and the third line is part of every step before
   * as well: the first Undo takes back only the second line, the second
   * only the first, and Repeat gives them back in turn, with the third line
   * kept all the while; the third Repeat changes nothing that shows. Here,
   * Repeat is grey after the cancel, and Undo takes back the third line
   * first, as after any Repeat.
   *
   * Measured in Windows 95 Paint with the Select tool, cancelled by Esc
   * after Ctrl was released and by the other button: a box stretched or
   * skewed by Image > Stretch/Skew that the press has put down goes back to
   * the picture before the command, nothing selected; the first and the
   * second Undo change nothing that shows, the third takes back the step
   * before. Not put down, as the Shift before was set, see beginMove(), the
   * picture goes back to the last step and no step is taken back: for the
   * stretched or skewed box the picture before the command, the first Undo
   * changes nothing that shows, the second takes back the step before; a
   * pasted box goes away and the picture before the paste stays, the first
   * Undo takes back the step before the paste. Put down, a pasted box goes
   * away as well, and the first Undo changes nothing that shows.
   *
   * Measured in Windows 95 Paint with the Select tool, cancelled by Esc
   * after Ctrl was released and by the other button: a box scaled by the
   * plus key or turned by 90 or 270 degrees goes back to the step before
   * its put-down as the moved box does, and to the last step if the press
   * did not put it down. A box flipped, turned by 180 degrees or inverted
   * acts as a box only selected and loses the command, see
   * restoreStaleBox(). An area of the Free-Form Select tool scaled or
   * turned does what the box does.
   *
   * Measured in Windows 95 Paint with the Select tool, cancelled before the
   * first move: a press without a key on a box only selected does what Ctrl
   * does, the last step is lost; on a box that floats it is left to the
   * canvas, see onDragCancel(). A press with Ctrl has put a floating box
   * down already, see pressBox(): a moved box goes back to the picture
   * before the move, and the first and the second Undo change nothing that
   * shows; a pasted box goes away, and the first Undo changes nothing that
   * shows; not put down, as the Shift before was set, the paste goes away
   * and the first Undo takes back the step before it. The same holds for an
   * area of the Free-Form Select tool only selected.
   *
   * Measured in Windows 95 Paint as well, cancelled by the other button:
   * the box that the other button has left hidden, put down by the press,
   * goes back as the moved box does: nothing selected, the first and the
   * second Undo change nothing that shows, the third takes back the step
   * before (2 of 2). With an Undo before the drag of a box scaled by the
   * plus key that the press did not put down, as the Shift before was set,
   * the cancel brings nothing back: the step that Undo took back stays
   * undone, Repeat stays enabled, and the step of the key is gone (2 of 2).
   * Not measured: the hidden box that the press did not put down, which
   * goes back to the last step here.
   */
  private cancelCopy(drawingContext: DrawingContext): void {
    const { element, history, previewContext, selection } = drawingContext;
    this.grip = undefined;
    this.dirtyBeforeMove = undefined;
    clearContext(previewContext);
    drawingContext.selection = null;
    if (this.keptFloating) {
      history?.revert();
    } else if (history?.canRedo()) {
      history.redo();
    } else {
      history?.dropLast();
      // Read only for a drag with Ctrl that has moved. Not measured: a
      // cancel before the first move, which leaves the box as the step
      // before shows it here.
      if (this.ctrlAtPress && selection?.moving && selection.before) {
        restoreStaleBox(drawingContext, selection.before);
      }
    }
    updateContext(element);
  }

  /**
   * Ends the selection of an emptied box, see emptyBox(), whose press is
   * cancelled before the first move. Nothing is put down, and the steps are
   * those of the click outside of the box: one that changes nothing that
   * shows. The press itself has put nothing down: the press that emptied
   * the box has set the Shift before, see pressBox().
   *
   * Measured in Windows 95 Paint, for an emptied paste cancelled by the
   * other button and by Esc, and for the emptied box that is no paste
   * cancelled by the other button and by Esc, and with Ctrl and with Shift
   * by the other button: nothing is selected afterwards, nothing of the box
   * shows, and Undo walks the steps of the box let go of; the same for the
   * paste with Ctrl and with Shift by the other button. Not measured: Esc
   * with a key held; a Free-Form area, which does the same here.
   */
  private cancelEmptiedPress(drawingContext: DrawingContext): void {
    const { element, history, previewContext } = drawingContext;
    this.grip = undefined;
    this.restoreDirty(drawingContext);
    clearContext(previewContext);
    drawingContext.selection = null;
    history?.commit();
    updateContext(element);
  }

  /**
   * Returns whether the drag of the box that is cancelled now takes back
   * the last step, see cancelCopy(): one that began with Ctrl, and one
   * without a key of a box that was only selected, before its first move.
   * The others are taken back by the canvas, see onDragCancel().
   *
   * After an Undo, that was read only for a drag with Ctrl that has moved.
   * Not measured: after an Undo, a cancel before the first move, which is
   * left to the canvas here and brings back nothing.
   */
  private takesBackLastStep(
    { history }: DrawingContext,
    selection: Selection,
  ): boolean {
    if (this.ctrlAtPress && selection.moving) {
      return true;
    }
    const takesBack =
      this.ctrlAtPress || (!this.shiftAtPress && !selection.pixels);
    return takesBack && !history?.canRedo();
  }

  /**
   * Returns whether the Esc key leaves the drag as it is.
   *
   * Measured in Windows 95 Paint with the Select tool: with the Shift key
   * held, Esc does nothing, whatever the left button is doing. A box that is
   * moved goes on with the pointer, the trail stays, and the release leaves
   * the box selected where it is; that holds also with Shift pressed only
   * for the Esc, and for a box that is held and not moved yet. A handle goes
   * on being dragged, and the release stretches the box. A new box goes on
   * being dragged out, and the release selects it. With Shift released
   * first, Esc takes back everything, a trail as well.
   *
   * Measured in Windows 95 Paint with the Free-Form Select tool: the same
   * for an area that is moved, and with Shift held, Esc does nothing to a
   * handle being dragged, which the release stretches, nor to a new area
   * being drawn, which the release selects (2 of 2 each). Measured with
   * either tool as well: the right button pressed inside the box opens its
   * menu at the press, and Esc while that button is held leaves the menu
   * open (2 of 2 each), see ContextMenu.
   */
  keepsDragOnEscape(shiftKey: boolean): boolean {
    return shiftKey;
  }

  /**
   * Returns whether the status bar shows no position for the pointer at the
   * given pixel.
   *
   * Measured in Windows 95 Paint, with the Select tool and with the
   * Free-Form Select tool alike: while a box is selected, the position is
   * empty where a press would take hold of the box or of a handle, up to
   * three pixels of the screen around the box, with square corners, and it
   * shows from the fourth pixel on, where the pointer is the cross. That
   * holds for every side and corner, for a pasted box and at 400 %, where
   * the three pixels are pixels of the screen as well. While a handle is
   * dragged, the position is empty wherever the pointer is, also outside of
   * that border; while the box is held and not moved yet, it is empty too,
   * and while it is moved, it shows. After the release, after a click on a
   * handle and after a drag that was cancelled, it is empty around the box
   * again. While a new box is dragged out, the status bar shows where the
   * drag began, see dragArea().
   */
  hidesPosition(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition?: Point,
  ): boolean {
    if (this.handle) {
      return true;
    }

    if (this.grip) {
      return !drawingContext.selection?.moving;
    }

    const position = this.onScreen(x, y, drawingContext, screenPosition);
    return !!this.hit(drawingContext, position);
  }

  /**
   * The pointer shows what a press does where it is: a double arrow on a
   * handle, in the direction the handle stretches the box in, and the arrow
   * to all four sides where the box can be moved.
   *
   * Measured in Windows 95 Paint: while the box is moved or a handle is
   * dragged, the pointer stays the one of the press, wherever it is. That
   * shows while the picture is enlarged: the box follows the pointer in
   * whole pixels of the picture, so the pointer wanders along the frame.
   */
  getCursor(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition?: Point,
  ): string | undefined {
    const held = this.grip ? BOX : this.handle;
    const position = this.onScreen(x, y, drawingContext, screenPosition);
    const hit = held ?? this.hit(drawingContext, position);
    return hit && getSelectionPointer(hit);
  }

  /**
   * Returns the pixel of the picture where the menu of a selection opens
   * when the right button that has selected an area is released at the given
   * pixel. Measured in Windows 95 Paint: the menu of the Select tool opens
   * where the pointer is, with its corner on the first pixel of the screen
   * of the pointer's pixel of the picture.
   */
  protected getMenuPointAfterArea(
    _drawingContext: DrawingContext,
    x: number,
    y: number,
  ): Point | undefined {
    return { x, y };
  }

  /**
   * Asks the canvas to open the menu of a selection at the given pixel of
   * the picture, see SelectionMenuRequest. A menu that opens with the press
   * takes the rest of the drag: the tool does not hear of it.
   */
  private requestMenu(
    point: Point,
    onPress: boolean,
    { element }: DrawingContext,
  ): void {
    this.opensMenu = false;
    element?.dispatchEvent(
      new CustomEvent<SelectionMenuRequest>('selection-menu', {
        detail: { point, onPress },
      }),
    );
  }

  /**
   * Begins to select an area with a press at the given pixel, outside of
   * the selected box and its frame.
   */
  protected beginArea(x: number, y: number): void {
    this.startPosition = { x, y };
  }

  /**
   * Shows the area that is being selected while the pointer is at the given
   * pixel.
   */
  protected dragArea(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): void {
    const { element, previewContext } = drawingContext;
    const endPosition = this.getEndPosition(x, y, drawingContext);
    drawAreaRectangle(this.startPosition, endPosition, previewContext);
    dispatchAreaEvent(this.startPosition, endPosition, element);
  }

  /**
   * Returns the area that is selected when the button is released at the
   * given pixel, if any. The preview no longer shows it then.
   */
  protected endArea(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): Selection | undefined {
    const start = this.startPosition;
    const end = this.getEndPosition(x, y, drawingContext);
    if (end.x === start.x || end.y === start.y) {
      return undefined;
    }

    return {
      x: Math.min(start.x, end.x),
      y: Math.min(start.y, end.y),
      width: Math.abs(end.x - start.x) + 1,
      height: Math.abs(end.y - start.y) + 1,
    };
  }

  /**
   * Moves the box so that the pixel it is held by lies under the pointer.
   */
  private moveSelection(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): void {
    const { element, selection } = drawingContext;
    if (!selection || !this.grip) {
      return;
    }

    selection.hiddenWhileHeld = undefined;
    if (!selection.moving) {
      this.beginMove(drawingContext, selection);
      moveScaledSelection(selection);
      // The frame goes, and there is something for Undo to take back.
      updateContext(element);
    }

    const shift = this.getScaleShift(selection);
    selection.x = x - this.grip.x - shift.x;
    selection.y = y - this.grip.y - shift.y;
    this.scaledAt = undefined;
    if (this.leavesTrail()) {
      stampSelection(drawingContext);
    }
    element?.dispatchEvent(
      new CustomEvent('selection-move', { bubbles: true, composed: true }),
    );
  }

  /**
   * The first move of a drag of the box. A box whose pixels did not show
   * shows them from now on.
   *
   * Measured in Windows 95 Paint with the Select tool: Ctrl or Shift at the
   * press of a box that was only selected leaves the box where it was, and
   * the copy or the trail let go of is one step: the first Undo takes it
   * back, the second the step before. A move without a key is two steps,
   * see lift(). Ctrl or Shift at the press of a box that floats after a
   * move puts the box down where it floats, as a step of its own: let go of,
   * the first Undo gives back the moved box over its hole, without the
   * frame, the second the picture before the move, the third changes
   * nothing that shows, three steps in all. Shift leaves its trail from the
   * place of the press on. A second move without a key adds no step, also
   * after the floating box was turned by Image > Flip/Rotate. A floating
   * area of the Free-Form Select tool does the same with either key.
   *
   * Measured in Windows 95 Paint: whether a press with Ctrl or Shift puts
   * a floating box down first depends on the press inside a box before it.
   * The application keeps whether Shift was held at the last press of the
   * left button inside a selected or floating box, called the Shift before
   * here, see DrawingContext.boxPress; it is one for the Select and the
   * Free-Form Select tool. A press there with Shift sets it, also the trail
   * of a box or an area only selected, a press on a pasted box and one on
   * the hidden box below; a press there with Ctrl or without a key clears
   * it, also a click without a move and the copy of a box or an area only
   * selected. Ctrl and Shift together at the press do what Ctrl does: they
   * clear it, put the box down or not as Ctrl does, a pasted box as well,
   * and leave no trail. A press on a handle of the frame, presses of the
   * right button, a new box drawn with Shift or Ctrl, a drag of the Pencil
   * with Ctrl, the Shift key alone, Image > Clear Image, Undo, Copy, Paste,
   * Image > Stretch/Skew, File > New, clicks outside of the box and Options
   * > Draw Opaque leave it as it is, and it is clear when the application
   * starts. A press whose drag is cancelled leaves it as it was before the
   * press, see onDragCancel(); Esc with Shift held cancels nothing, see
   * keepsDragOnEscape(). Only while it is clear does a press with Ctrl or
   * Shift put a floating box down where it floats, as a step of its own:
   * with Ctrl, whatever kind of box it is; with Shift, every box but a
   * pasted one. A box moved before is always put down, as the press of that
   * move cleared the Shift before.
   *
   * Put down, a box scaled by the plus key, stretched or skewed by Image >
   * Stretch/Skew, or turned by Image > Flip/Rotate: the first Undo after it
   * is let go of gives back the changed box in its place, the second the
   * picture before the command; after a skew or a stretch, the third Undo
   * changes nothing that shows either. For a box that Image > Stretch/Skew
   * lifted without a step, as the Shift before was set then (lifted without
   * a step, see Selection.liftedWithoutStep), the press records one more
   * step before it puts the box down, with Ctrl as with Shift; an area of
   * the Free-Form Select tool lifted so does the same with either key. Not
   * put down, after a skew or a stretch: with Shift, the first Undo gives
   * back the picture with the box lifted, the second the picture before the
   * command, the third takes back the step before; with Ctrl, the first
   * Undo gives back the picture before the command, the second changes
   * nothing that shows, the third takes back the step before. The step
   * more of a box lifted without a step is recorded there as well. Not put
   * down, a box scaled by the plus key
   * records no step more, and one turned by 90 or 270 degrees has the
   * picture with the box lifted recorded with Shift, as a stretched one,
   * see FlipRotateAction. An area of the Free-Form Select tool scaled or
   * turned does what the box does.
   *
   * A pasted box is not put down by Shift, whatever the press before was:
   * the place of the paste keeps the picture as it was before, the trail
   * begins at the first position the mouse reports, and the whole drag is
   * one step whose picture before is the one without the paste; Del
   * afterwards is one more, see ClearSelectionAction. That is the same for a
   * pasted box moved before without a key and for one dragged before with
   * Ctrl, also where the press with Ctrl put the paste down.
   *
   * Not put down, the box moves as without a key and leaves no copy. A box
   * flipped in the picture, which does not float, left its copy in the one
   * reading, as a box only selected does. Del while the button is held does
   * nothing, with or without a key, as every shortcut of the menus. Ctrl
   * with Shift on an area of the Free-Form Select tool does what Ctrl does,
   * as for a box: only selected, moved before and stretched, with the Shift
   * before set or not, and the Shift before is clear afterwards. Measured
   * in Windows 95 Paint as well: a drag of the Line tool with Ctrl leaves
   * the Shift before as it is (2 of 2); a pasted box scaled by the plus key
   * and dragged with Shift is not put down, its trail begins at about
   * (-10, -5) for a press at (15, 15) on the box scaled to (-20, -15), and
   * the paste, the key and the trail are one step (2 of 2). Not measured: a
   * drag of the Line tool without a key and of the other tools; a pasted
   * box changed by a command and dragged with Shift, which is not put down
   * here.
   *
   * Measured in Windows 95 Paint with the Select tool, for the box that the
   * other button has left hidden: the press on the handle and the other
   * button that hide it leave the Shift before as it was. Ctrl at the press
   * puts the box down where it lies, as for a moved box, while the Shift
   * before is clear; Ctrl pressed after the button gives a move without a
   * key. Shift at the press leaves a copy at every position the mouse
   * reports from the first one on, see leavesTrail(); while the Shift
   * before is clear, it puts the box down where it lies first, as a step of
   * its own, which leaves a copy at the place of the press, and else it
   * leaves none there, and the first Undo after the box is let go of and
   * the second both give back the picture before. Measured in Windows 95
   * Paint as well, for a drag that left a copy at the place of the press:
   * the first Undo after the box is let go of gives back the box put down
   * there, the second and the third the picture before, and a fourth is
   * grey, as the drag fills the three steps that Undo keeps (2 of 2).
   */
  private beginMove(
    drawingContext: DrawingContext,
    selection: Selection,
  ): void {
    selection.moving = true;
    const { emptied } = selection;
    // Measured in Windows 95 Paint: a drag shows the pixels of an emptied
    // box again, and letting go of it puts them down, see emptyBox(). Not
    // measured: Free-Form areas, which do the same here.
    selection.emptied = undefined;
    selection.hidden = undefined;
    selection.liftedWithoutStep = undefined;
    selection.liftedWithStep = undefined;
    if (selection.pixels) {
      if (emptied) {
        drawingContext.history?.commit();
      }
      if (emptied && this.shiftAtPress) {
        keepStaleHole(drawingContext, selection);
      }
      return;
    }

    // Without a document, there is nothing to keep.
    this.dirtyBeforeMove = drawingContext.document?.dirty;
    // Only a copy that Ctrl leaves can bring back the picture before a
    // flip or an inversion, see restoreStaleCopyPlace().
    selection.copiedWithCtrl = this.ctrlAtPress || undefined;
    if (this.leavesCopy()) {
      liftSelection(drawingContext, true);
    } else {
      this.lift(drawingContext, false);
    }
  }

  /**
   * The press of a drag of a floating box with Ctrl or Shift, see
   * beginMove(): it puts the box down where it floats or leaves it
   * floating, before the box has moved.
   *
   * Measured in Windows 95 Paint with the Select tool: a press with Ctrl or
   * Shift that is cancelled before the first move, or a press with Shift
   * that is released without a move, has done that already: put down, a
   * moved box stays where it floats, over its hole, also after a release; a
   * cancel by the other button leaves it there, nothing selected, and Esc
   * after Ctrl was released goes back to the picture before the move, see
   * cancelCopy(). A press with Ctrl released without a move does the same,
   * by the Shift before: with it clear, a moved box, a pasted one and one
   * scaled by the plus key are put down where they float, as one step, and
   * stay floating, so that a drag without a key afterwards leaves a copy
   * behind; with it set, the scaled box is not put down. Not measured: a
   * press with Ctrl without a move on a pasted box while the Shift before
   * is set.
   */
  private pressBox(drawingContext: DrawingContext, selection: Selection): void {
    this.putDownAtPress = false;
    this.putDownAndKept = false;
    this.shownAtPress = false;
    this.emptiedAtPress = !!selection.emptied;
    if (selection.pixels) {
      // A copy left with Ctrl before is a box like any other now: without
      // the pixels from before, its mark does nothing, see
      // restoreStaleCopyPlace(), and nothing sets them again while the box
      // floats.
      selection.before = undefined;
    }
    if (!selection.pixels || !this.leavesCopy()) {
      return;
    }

    const { liftedWithoutStep, liftedWithStep } = selection;
    selection.liftedWithoutStep = undefined;
    selection.liftedWithStep = undefined;
    if (this.shiftAtBoxPressBefore) {
      this.keptFloating = true;
      this.keepFloating(drawingContext, liftedWithoutStep, liftedWithStep);
    } else if (this.ctrlAtPress || !selection.pasted) {
      if (liftedWithoutStep) {
        drawingContext.history?.repeatLast();
      }
      // Measured in Windows 95 Paint: the box that the other button has left
      // hidden shows again, scaled, when a press with Shift puts it down.
      this.shownAtPress = !!selection.hidden && !selection.emptied;
      if (this.shownAtPress) {
        selection.hidden = undefined;
      }
      putDownSelection(drawingContext);
      drawingContext.history?.commit();
      this.putDownAtPress = true;
    }
  }

  /**
   * The press of a drag of a floating box that does not put it down, as the
   * press inside a box before it was made with Shift: the steps a stretch or
   * a skew by Image > Stretch/Skew left change, see beginMove().
   */
  private keepFloating(
    drawingContext: DrawingContext,
    liftedWithoutStep: boolean | undefined,
    liftedWithStep: boolean | undefined,
  ): void {
    const { history } = drawingContext;
    if (!this.leavesCopy() || !(liftedWithoutStep || liftedWithStep)) {
      return;
    }
    if (liftedWithoutStep) {
      history?.repeatLast();
    }
    if (!this.ctrlAtPress) {
      history?.replaceLast();
    }
  }

  /**
   * Lifts the selected box off the picture, unless it floats already, see
   * liftSelection(). The picture as it was before is recorded as a step of
   * its own first, so that letting go of the box later is a second one.
   *
   * Measured in Windows 95 Paint with the Select tool: a click on a handle
   * and a drag of a handle that the other button or Esc takes back mark the
   * picture as changed, while a box that is only selected does not: File >
   * New asks whether to save it. Let go of afterwards, by a press outside of
   * it or by Esc, the box leaves two steps that Undo takes back one by one
   * and that change nothing that shows; the third Undo takes back the step
   * before, and Repeat gives the two back in turn. A box that was moved and
   * let go leaves two steps as well: the first Undo takes back the move, the
   * second changes nothing, the third takes back the step before. The steps
   * count towards the three that Undo keeps. Measured as well: the plus
   * and the minus key on a box that is not held lift it without a step of
   * their own, see scaleSelection(): plus, minus, minus and Esc are one
   * step for Undo.
   *
   * Measured in Windows 95 Paint with the Select tool as well: a box
   * stretched by a handle leaves two steps, let go of or still selected:
   * the first Undo gives back the picture before the stretch, with nothing
   * selected, the second changes nothing that shows, the third takes back
   * the step before; Repeat gives back that step, then nothing that shows,
   * then the stretched box. A move that the other button or Esc has taken
   * back leaves the step of the lift alone, see restoreDirty().
   *
   * Measured in Windows 95 Paint with the Free-Form Select tool: a click on
   * a handle of an area, let go of by Esc, leaves the same two steps that
   * change nothing that shows (2 of 2); a handle dragged with the plus key
   * on the way leaves two steps as a stretched box: the first Undo takes
   * back the stretch, the second changes nothing that shows (2 of 2). Not
   * measured with that tool: the other cases, which do the same here.
   */
  private lift(drawingContext: DrawingContext, keepsPixels: boolean): void {
    if (!drawingContext.selection?.pixels) {
      // The step changes the part of the picture under the box.
      drawingContext.history?.commit(getSelectionBox(drawingContext));
    }
    liftSelection(drawingContext, keepsPixels);
  }

  /**
   * Returns whether the first move of the box that is held leaves a copy of
   * it where it was: the Ctrl or the Shift key.
   *
   * Measured in Windows 95 Paint, with the Select tool and with the
   * Free-Form Select tool alike: the keys count as they are at the press,
   * not at the first move and not later. Either key held at the press and
   * released before the first move leaves the copy. Either key pressed
   * after the press, before the first move or after some, leaves no copy at
   * all: the box is lifted and leaves the hole. A box that floats already
   * is drawn into the picture where it lies by the first move, and the place
   * it was lifted from keeps its hole. Read with both keys for the Select
   * tool, with Ctrl and with Shift for the Free-Form Select tool. Measured
   * as well for Shift on a box that floats after a move, see leavesTrail()
   * (2 of 2 each). Not measured: Ctrl on such a box, released before the
   * first move or pressed after the press. The press counts for it as well
   * here.
   */
  private leavesCopy(): boolean {
    return this.ctrlAtPress || this.shiftAtPress;
  }

  /**
   * Returns whether this move of the box that is held leaves a copy of it
   * where it is now: the Shift key.
   *
   * Measured in Windows 95 Paint, with the Select tool and with the
   * Free-Form Select tool alike: Shift counts as it is at the press. Held at
   * the press, it leaves a copy at every position the pointer reports, also
   * when it is released before the first move or on the way; pressed after
   * the press, it leaves none. The copies are drawn as the box is when it is
   * let go: with the opaque option, each covers the ones before where they
   * overlap. A box that floats already leaves its copies from where it lies
   * on. The box that the other button has left hidden, with Shift pressed
   * after the press, moves as without a key. Here a position counts when
   * the canvas handles its pointer move: moves that follow each other
   * faster than the canvas takes them are left out. With Ctrl held at the
   * press as well, Shift leaves no copies, see beginMove(). Measured in
   * Windows 95 Paint as well, for a box that floats after a move: Shift
   * released before the first move leaves the copies as if held all the
   * way, and Shift pressed after the press leaves none (2 of 2 each). Not
   * measured: the same for a paste.
   */
  private leavesTrail(): boolean {
    return this.shiftAtPress;
  }

  private endMove(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition: Point,
  ): void {
    const { element, selection } = drawingContext;
    const grip = this.grip;
    if (!selection || !grip) {
      this.grip = undefined;
      return;
    }
    this.showAfterHold(drawingContext, selection);

    // A release where the button was pressed has moved nothing. The moves
    // on the way may not have arrived, so the release counts as a move if
    // the pointer has left the pixel of the screen it was pressed in.
    const hasMoved =
      selection.moving ||
      x - grip.x !== selection.x ||
      y - grip.y !== selection.y ||
      !this.isAtPress(screenPosition);
    // The click with Shift that records its step of its own, see
    // recordsShiftClick() and letGoAtPress(). Not measured: a floating box
    // other than a moved one or one stretched by a handle.
    this.putDownAndKept =
      !hasMoved &&
      this.shiftAtPress &&
      this.putDownAtPress &&
      !this.shownAtPress;
    if (hasMoved) {
      // A box that a key has made larger or smaller while it was held
      // only follows moves of the pointer, see getScaleShift(). Measured in
      // Windows 95 Paint: released without another move, it stays where the
      // key has put it. A release somewhere else on the screen is a move
      // that has not arrived, see above, also if it stays in the same pixel
      // of an enlarged picture: such a move puts the box anew as well.
      if (!isSamePixel(this.scaledAt, screenPosition)) {
        this.moveSelection(x, y, drawingContext);
      }
      selection.moving = false;
      // The frame shows again.
      updateContext(element);
    } else if (this.emptiedAtPress) {
      this.releaseEmptied(drawingContext, selection);
    } else if (this.hidAtPress) {
      this.emptyBox(drawingContext, selection);
    } else if (this.recordsShiftClick(selection)) {
      // Measured in Windows 95 Paint with the Select tool: a press with
      // Shift on a box only selected, released without a move, also after
      // Esc while Shift was held, leaves the box where it is and records a
      // step that changes nothing that shows, with the Shift before set or
      // not. Cancelled by the other button, it records nothing. Not
      // measured: such a click after an Undo, which records nothing here
      // and keeps what Repeat can give back.
      if (!drawingContext.history?.canRedo()) {
        drawingContext.history?.commit();
      }
    }
    if (!hasMoved && !selection.pixels) {
      // The press replaces the box's own copy, see hideCopy().
      hideCopy(drawingContext, true);
    }
    this.grip = undefined;
  }

  /**
   * Releases the press on an emptied box, see emptyBox(), without a move.
   *
   * Measured in Windows 95 Paint, for an emptied paste and for the emptied
   * box that is no paste: released without a key or with Ctrl, nothing of
   * the box shows, but it is emptied no more: the click outside puts its
   * pixels down, and the steps are those of a drag without a key, see
   * beginMove(). Released with Shift, the box stays emptied and the click
   * records one step more that changes nothing that shows. After the click
   * without a key, the box is an ordinary floating box: a handle drag and
   * the plus key show it changed, and the click outside puts it down; Copy
   * takes its pixels, and Esc afterwards puts it down; Flip horizontal shows
   * it flipped, put down by the click outside, and Del removes it as any
   * floating box; Esc puts it down, the paste where it was pasted. Not
   * measured: a second click with Shift, which acts here as on any
   * floating box; the Shift before after such a press, which is set as by
   * any press here; a Free-Form area, which does the same here.
   */
  private releaseEmptied(
    drawingContext: DrawingContext,
    selection: Selection,
  ): void {
    if (this.hidAtPress) {
      this.emptyBox(drawingContext, selection);
    } else {
      selection.emptied = undefined;
    }
    drawingContext.history?.commit();
  }

  /**
   * Returns whether a press with Shift released without a move records a
   * step that changes nothing that shows, see endMove(): on a box only
   * selected, and on a floating box that the press has put down.
   *
   * Measured in Windows 95 Paint, with the Shift before clear: a moved box
   * that the press has put down records that step after the one of the
   * put-down. The box that the other button has left hidden, which the
   * press shows and puts down, records none: after the click outside, the
   * first Undo changes nothing that shows, the second gives back the
   * picture before the press. Not measured: other floating boxes put down
   * by the press, which record the step here.
   */
  private recordsShiftClick(selection: Selection): boolean {
    if (!this.shiftAtPress) {
      return false;
    }
    return !selection.pixels || (this.putDownAtPress && !this.shownAtPress);
  }

  /**
   * Hides the pixels of a floating box at a press with Shift inside of it
   * that does not put it down, see pressBox(): a pasted box, and another
   * one while the Shift before is set. Measured in Windows 95 Paint: they
   * are gone at once, before any move, see emptyBox().
   */
  private hideAtPress(
    drawingContext: DrawingContext,
    selection: Selection,
  ): void {
    this.hidAtPress =
      this.shiftAtPress && !!selection.pixels && !this.putDownAtPress;
    if (this.hidAtPress) {
      selection.hidden = true;
      updateContext(drawingContext.element);
    }
  }

  /**
   * Leaves a floating box that a press with Shift has taken the pixels of,
   * see hideAtPress(), and that was released without a move, as a frame
   * that shows the picture below it: the box keeps its pixels, which a
   * drag, a handle or a command shows again, and letting go of it puts
   * nothing down unless a drag showed them, see Selection.emptied.
   *
   * Measured in Windows 95 Paint with the Select tool, a box pasted and
   * pressed with Shift, released without a move, also after Esc while the
   * button and Shift were held, with the Shift before set or not: the
   * pixels of the paste are gone from the press on, and an empty frame
   * stays where it was pasted. The first Undo changes nothing that shows,
   * the second and the third take back the steps before the paste. A click
   * outside of the box and Del put nothing down and are no step of their
   * own: the first Undo afterwards changes nothing that shows, the second
   * takes back the step before the paste. Dragged without a key or with
   * Ctrl, the box shows the pixels of the paste again, leaves no copy, and
   * the click outside puts them down: the first Undo gives back the
   * picture before, the second changes nothing that shows, the third takes
   * back the step before, see beginMove(). Dragged with Shift, it shows
   * them as well and leaves a trail of them, and the click outside puts it
   * down: the first Undo takes back the trail and the paste together. Del
   * and Cut after that drag do the same unless a box was lifted before,
   * see keepStaleHole(). A paste moved partly outside of the picture
   * before it was emptied is shown and put down whole by a drag without a
   * key, also what was outside. Not measured: where each copy of that trail lies, which is
   * the trail of any box here; such a paste dragged with Ctrl or Shift.
   *
   * Measured in Windows 95 Paint, for an emptied paste and another emptied
   * box: a handle drag, the plus and the minus key, Flip horizontal,
   * Rotate by 90 degrees, a horizontal stretch to 150 %, a horizontal skew
   * by 30 degrees and Invert Colors show the box's pixels again, changed,
   * and record no step; the click outside puts nothing down. After Flip
   * horizontal of the emptied paste, Esc puts nothing down either and
   * Copy takes the flipped pixels. After Flip horizontal and the plus key,
   * a drag without a key puts the changed pixels down as any drag does.
   * Copy takes the box's own pixels and records no step, and Esc
   * afterwards puts nothing down. Not measured: Esc, Copy and a drag after
   * the other commands, which do the same here.
   * Cut of the emptied paste takes them as well and is one step that
   * changes nothing that shows. Measured, not built: after Esc, the
   * changed pixels stay on the screen until that part is drawn anew; here
   * the picture shows at once. Cut of the emptied box that is no paste
   * takes its own pixels, changes nothing in the picture and is one step
   * as Del. Not measured: the same with a Free-Form area, which is handled
   * as a box here.
   *
   * Measured in Windows 95 Paint with the Select tool: a box stretched by
   * a handle, pressed with Shift while the Shift before is set and released
   * without a move, is emptied in the same way: the frame shows the hole,
   * the click outside puts nothing down and the stretch is lost; the first
   * Undo gives back the same picture, the second the picture before the
   * stretch, the third takes back the step before. Del of that box changes
   * nothing that shows and is one step, see ClearSelectionAction. A drag
   * without a key shows the stretched box again at its new place, over its
   * hole, and the click outside puts it down, see beginMove(): the first
   * and the second Undo give back the emptied picture, the third the
   * picture before the stretch. A drag with Ctrl does the same and leaves
   * no copy. A drag with Shift leaves a trail of its own pixels from the
   * first move on, none at the press place, and the click outside puts it
   * down: trail and box go with the first Undo. Del after that drag leaves
   * the trail and records the hole as it was before the trail first, also
   * after a further drag without a key or with Ctrl and after the plus key,
   * and Cut does the same, see keepStaleHole(). Esc on the emptied box ends
   * the selection, the hole stays, and nothing is recorded. Del records one
   * step more than the click outside does, a step that changes nothing
   * that shows, see recordsEmptiedStep().
   *
   * A click without a move inside an emptied box, see releaseEmptied(),
   * and a press on it cancelled before the first move, see
   * cancelEmptiedPress(), show nothing of it. Measured in Windows 95
   * Paint: a drag cancelled after a move, by the other button without a
   * key, with Ctrl or with Shift, or by Esc without a key, ends the
   * selection, puts nothing down, a trail included, and the steps are those
   * of the box let go of. Del after a drag with Ctrl acts as after a drag
   * without a key. Not measured: Esc with Ctrl or with Shift.
   */
  private emptyBox(drawingContext: DrawingContext, selection: Selection): void {
    selection.hidden = true;
    // A second press with Shift keeps the kind of the emptied box. Not
    // measured: that second press itself.
    selection.emptied ??= selection.pasted ? 'paste' : 'box';
    // What is emptied is no paste any more, see ClearSelectionAction.
    selection.pasted = undefined;
    updateContext(drawingContext.element);
  }

  /**
   * Tells the tool that the plus or the minus key is about to make the
   * selected box larger or smaller while a mouse button is held. Returns
   * whether the keys count: while the box itself is held, to be moved, and
   * while a handle of its frame is held.
   *
   * Measured in Windows 95 Paint: the keys scale a box that is being
   * dragged, and one that is held and has not been moved yet, around its
   * middle. While a new box is dragged out, they change nothing.
   *
   * Measured in Windows 95 Paint with the Select tool, the right handle held
   * and moved to the right: a key while a handle is held takes the outline
   * away and draws the box scaled at once, with its frame, lifted off the
   * picture with its hole. The status bar keeps the size it showed. From
   * the first move after the key on, an outline shows again, but the one of
   * the key is still counted as drawn: both show, and they take each other
   * away where they meet, see Selection.lostOutline. With the box of 31 by
   * 31 pixels at (100, 100) and the pointer at x = 146 at the key, this
   * leaves the columns 145 and 146 at x = 147, and a box from 145 to the
   * pointer's column minus 1 further on. The outline and the size in the
   * status bar are those of the box of the press, stretched by the
   * pointer's whole way, and the release stretches that box, see
   * endStretch(): the size that the key has given the box is lost. A key
   * before the first move leaves no outline to be counted: the outline that
   * follows is the usual one. With the Free-Form Select tool, the area is
   * scaled at once and the release stretches the area of the press in the
   * same way.
   *
   * Measured in Windows 95 Paint: the same rule holds for every handle and
   * every direction, and for the outline of an area of the Free-Form Select
   * tool, the rectangle of its frame's box. A second key counts the outline
   * that was drawn last: after a move between the keys the one of the
   * second key, without a move the one of the first. Measured in Windows 95
   * Paint as well: the other button or Esc after a second key act as after
   * one key, with the box as the second key has left it: Esc leaves it
   * selected, scaled by both keys, the other button leaves it hidden with
   * that size, and either leaves two steps (2 of 2 each).
   *
   * Measured in Windows 95 Paint with the Select tool: the key lifts the
   * box as a step of its own, see lift(). After the key and the release,
   * after the key and Esc, and after the key and the other button, the box
   * let go of leaves two steps: the first Undo gives back the picture as it
   * was before the press, the second changes nothing that shows, the third
   * takes back the step before. After Esc or the other button, File > New
   * asks whether to save the picture. Measured in Windows 95 Paint with
   * the Free-Form Select tool: after the key and the release, the area is
   * stretched by the pointer's whole way, and it leaves the same two steps
   * (2 of 2). Not measured with that tool: Esc and the other button after
   * the key, which do the same here.
   */
  onScaleWhileHeld(drawingContext: DrawingContext): boolean {
    const { selection } = drawingContext;
    if (this.handle && selection) {
      // The key lifts the box as a step of its own, see lift().
      this.lift(drawingContext, false);
      // The outline that was drawn last, also when a key before has taken
      // it away and the pointer has not moved since.
      selection.lostOutline = selection.outline ?? selection.lostOutline;
      this.scaledWhileHandleHeld = true;
      this.scaledAt = this.heldAt;
      selection.outline = undefined;
      return true;
    }

    if (!this.grip || !selection) {
      return false;
    }

    // Measured in Windows 95 Paint, twice: the box pressed inside and not
    // moved, then plus: the box and its frame are gone from the screen
    // while the button is held, and the release shows the box scaled and
    // selected. Not measured: a box moved before the key, which stays in
    // sight here; a move after the key, which shows it again here; an area
    // of the Free-Form Select tool, which is gone as a box here.
    selection.hiddenWhileHeld = !selection.moving;
    this.scaledInDrag = true;
    this.scaledAt = this.heldAt;
    return true;
  }

  /**
   * Shows the box again that a key has taken off the screen while it was
   * held, see onScaleWhileHeld(), when the browser cancels the pointer, as
   * it may do with a touch, which has no original. The box stays where the
   * key has put it, and the drag goes on.
   */
  onPointerCancel(drawingContext: DrawingContext): void {
    const { selection } = drawingContext;
    if (selection) {
      this.showAfterHold(drawingContext, selection);
    }
  }

  /**
   * Shows the box and its frame again that a key has taken off the screen
   * while the box was held, see Selection.hiddenWhileHeld.
   */
  private showAfterHold(
    drawingContext: DrawingContext,
    selection: Selection,
  ): void {
    if (selection.hiddenWhileHeld) {
      selection.hiddenWhileHeld = undefined;
      showSelection(drawingContext);
      updateContext(drawingContext.element);
    }
  }

  /**
   * Returns by how much the box lies further up and to the left of the
   * pointer than the pixel it was taken hold of.
   *
   * Measured in Windows 95 Paint: once the plus or the minus key of the
   * numeric keypad was pressed while the box was held, the next moves put
   * the box by half of its size, rounded down, further up and to the left.
   * A box of 30 by 30 pixels held at its pixel (10, 10) and made 60 by 60
   * pixels lies at the pointer minus (40, 40), one made 15 by 15 pixels at
   * the pointer minus (17, 17). Two presses count with the size after them,
   * also plus and then minus, which give the box its size back: a box of 41
   * by 41 pixels then lies 20 pixels further up and to the left.
   */
  private getScaleShift({ width, height }: Box): Point {
    return this.scaledInDrag
      ? { x: Math.floor(width / 2), y: Math.floor(height / 2) }
      : { x: 0, y: 0 };
  }

  /**
   * Shows the box as it will be if the handle is released at the given
   * pixel: its outline in the picture and its size in the status bar, which
   * shows no position meanwhile.
   */
  private showStretch(
    x: number,
    y: number,
    drawingContext: DrawingContext,
  ): void {
    const { element, selection } = drawingContext;
    if (!selection || !this.handle) {
      return;
    }

    const box = this.getStretchedBox(
      this.getHeldBox(selection, drawingContext),
      this.handle,
      x,
      y,
    );
    selection.outline = box;
    element?.dispatchEvent(
      new CustomEvent('coordinate', { bubbles: true, composed: true }),
    );
    dispatchAreaSizeEvent(box.width, box.height, element);
    element?.dispatchEvent(
      new CustomEvent('selection-move', { bubbles: true, composed: true }),
    );
  }

  private endStretch(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition: Point,
  ): void {
    const { element, selection } = drawingContext;
    const handle = this.handle;
    this.handle = undefined;
    // Measured in Windows 95 Paint: the outline that Esc has left goes at
    // the release, see keepsLeftOutline().
    forgetLeftOutline(drawingContext);
    if (!selection || !handle) {
      return;
    }

    // As for a move: a release in the pixel of the screen that the button
    // was pressed in has stretched nothing.
    const hasMoved =
      !!selection.outline ||
      this.scaledWhileHandleHeld ||
      !this.isAtPress(screenPosition);
    // Measured in Windows 95 Paint: after a key has scaled the box, the
    // handle sets the side of the box of the press. A box of 31 by 31 pixels
    // at (100, 100), its right handle pressed at x = 131 and held at 147,
    // 156 or 176, made 62 by 62 pixels at (85, 85) by the plus key and
    // released, is 47, 56 or 76 by 31 pixels at (100, 100), stretched from
    // the 62 columns and rows of the scaled box: its diagonal shows one pixel
    // and two in turns, row by row. Pressed, scaled by the key and released
    // without a move, it is 31 by 31 pixels again, from the scaled pixels as
    // well.
    const box = this.getStretchedBox(
      this.getHeldBox(selection, drawingContext),
      handle,
      x,
      y,
    );
    const isSameBox =
      box.x === selection.x &&
      box.y === selection.y &&
      box.width === selection.width &&
      box.height === selection.height;
    selection.outline = undefined;
    selection.lostOutline = undefined;
    // Measured in Windows 95 Paint with the Select tool: a handle pressed
    // and released in the same pixel leaves the picture and the frame as
    // they were, but the box counts as lifted, with its hole, as if it had
    // been moved: Del clears it to the secondary color, a move shows the
    // hole, and Undo lets go of it and keeps the last step. A handle
    // dragged away and back to where the box ends does the same. With the
    // Free-Form Select tool, Undo after such a click keeps the last step
    // as well; Del and a move were not read with it.
    const liftsNow = !selection.pixels;
    this.lift(drawingContext, false);
    // Measured in Windows 95 Paint: a click on a handle of the box that the
    // other button has left hidden shows it, see onDragCancel().
    selection.hidden = undefined;
    if (hasMoved && !isSameBox) {
      stretchSelection(drawingContext, box);
      // Measured in Windows 95 Paint: a press with Shift on the stretched
      // box that does not put it down records the picture with the box
      // lifted, as after Image > Stretch/Skew, see beginMove(). Not
      // measured: a box that a click on a handle has lifted.
      selection.liftedWithStep ||= liftsNow;
    }
    dispatchAreaEndEvent(element);
    updateContext(element);
  }

  /**
   * Returns the box whose handle is held, as the handle stretches it.
   *
   * The picture may be scrolled while a handle is held, with the mouse wheel
   * for example. The box then moves in the picture by the scrolled
   * distance, so that it keeps its place on the screen and the handle gives
   * it the size it gives without the scroll. Measured in Windows 95 Paint
   * for the result: a box stretched by its lower right handle at 100 %, with
   * a scroll of 324 pixels down on the way, gets the size it gets without
   * the scroll, 206 by 106 pixels, and lies 324 pixels lower in the picture.
   * While the handle is held, Windows 95 draws the outline partly at the old
   * and partly at the new place; here it shows at the new place alone. Not
   * measured: the other handles, a scroll up or to the side, other zoom
   * factors, a box of the Free-Form Select tool, a box that floats or was
   * pasted, and the Ctrl or the Shift key held, which do the same here.
   *
   * Windows 95 scrolls by whole pixels of the picture. Here an enlarged
   * picture may be scrolled by parts of one; the box then moves by the
   * scrolled distance rounded to whole pixels of the picture, the same for
   * every place of the pointer, and may end one pixel larger or smaller than
   * without the scroll. Halves round upward: at 400 %, a scroll by 2 pixels
   * of the screen forwards moves the box by a pixel, one by 2 pixels back
   * does not move it.
   */
  private getHeldBox(selection: Box, drawingContext: DrawingContext): Box {
    const box = this.handleBox ?? selection;
    const pressed = this.handleScroll ?? { x: 0, y: 0 };
    const scrolled = getScrollOffset(drawingContext);
    const { magnifierSize } = drawingContext;
    return {
      ...box,
      x: box.x + Math.round((scrolled.x - pressed.x) / magnifierSize),
      y: box.y + Math.round((scrolled.y - pressed.y) / magnifierSize),
    };
  }

  /**
   * Returns the box after the given handle was dragged to the given pixel.
   *
   * Measured in Windows 95 Paint: the pointer's pixel is the first column or
   * row of the box for a handle at the left or at the top, and the first
   * one after the box for a handle at the right or at the bottom, wherever
   * the handle was taken hold of. The other side stays. A handle in the
   * middle of a side ignores the other direction. A handle that is dragged
   * to the other side or beyond it leaves one column or row at that side:
   * the box is never mirrored.
   */
  private getStretchedBox(
    { x: left, y: top, width, height }: Box,
    { horizontal, vertical }: FrameHandle,
    x: number,
    y: number,
  ): Box {
    let right = left + width;
    let bottom = top + height;
    if (horizontal === 'right') {
      right = Math.max(x, left + 1);
    } else if (horizontal === 'left') {
      left = Math.min(x, right - 1);
    }

    if (vertical === 'bottom') {
      bottom = Math.max(y, top + 1);
    } else if (vertical === 'top') {
      top = Math.min(y, bottom - 1);
    }

    return { x: left, y: top, width: right - left, height: bottom - top };
  }

  /**
   * Returns whether the given position on the screen lies in the pixel of
   * the screen that the button was pressed in.
   */
  private isAtPress(screenPosition: Point): boolean {
    return isSamePixel(this.pressPosition, screenPosition);
  }

  /**
   * Returns the position of the pointer on the screen. If the canvas has
   * not told it, the first pixel of the screen of the given pixel of the
   * picture stands in for it: the pointer has moved then once it is in
   * another pixel of the picture.
   */
  private onScreen(
    x: number,
    y: number,
    { magnifierSize }: DrawingContext,
    screenPosition?: Point,
  ): Point {
    return screenPosition ?? { x: x * magnifierSize, y: y * magnifierSize };
  }

  /**
   * Returns where the pointer takes hold of the selected box: at one of the
   * handles of its frame, at the box itself, or not at all. The frame is
   * measured in pixels of the screen.
   */
  private hit(
    { magnifierSize, selection }: DrawingContext,
    screenPosition: Point,
  ): FrameHandle | undefined {
    if (!selection) {
      return undefined;
    }

    return hitSelectionFrame(
      getSelectionFrame(selection, magnifierSize),
      screenPosition,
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

/**
 * Returns the part of the picture that a step of the selected box changes:
 * where the box lies.
 *
 * Measured in Windows 95 Paint (2 of 2): the sides of a polygon that Undo
 * left on the screen become part of the picture where a box is lifted off
 * them, so that the Undo of the move brings them back; the sides elsewhere
 * stay on the screen only, also when the box is let go of after the move,
 * away from them. Known difference: there the hole also takes the column
 * to the right of the box, one pixel of the sides in the scene, (271, 100),
 * which shows here and not in Windows 95 Paint. Measured in Windows 95
 * Paint (2 of 2): a box moved from elsewhere and put down over the sides
 * makes only its own pixels part of the picture, as here. Known
 * difference: there the sides also go off the screen wherever the box
 * passes and one column beyond its place, and the Undo of the move gives
 * back all of them but that column, see endSelection(); here they stay.
 * Not measured: a box copied with Ctrl or dragged with Shift, and a box
 * that is stretched. For an area of the Free-Form Select tool, which
 * holds none of the sides when it is lifted, see takeHeldSides() in
 * free-form-select.ts.
 */
function getSelectionBox({ selection }: DrawingContext): Box | undefined {
  return selection
    ? {
        x: selection.x,
        y: selection.y,
        width: selection.width,
        height: selection.height,
      }
    : undefined;
}
