import type { PixelBlock } from '../helpers/wide-line';
import type { DrawingContext } from './drawing-context';
import type { Point } from './point';

/**
 * Contains the colors to be used by this tool.
 */
export interface ToolColor {
  /**
   * Contains the stroke color's key and value.
   */
  stroke: { key: 'primary' | 'secondary'; value: string };
  /**
   * Contains the fill color's key and value.
   */
  fill: { key: 'primary' | 'secondary'; value: string };
}

/**
 * What cancels a drag while a mouse button is held: the Esc key, or the
 * other mouse button.
 */
export type DragCancelCause = 'escape' | 'other-button';

export interface Tool {
  /**
   * The last argument is where the pointer is on the screen, as for
   * onPointerDown().
   */
  onPointerHover?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
    screenPosition?: Point,
  ): void;
  /**
   * The last argument is where the pointer is on the screen, in pixels of the
   * screen, counted from the upper left corner of the picture. Unlike x and
   * y, the pixel of the picture, it tells presses apart that hit the same
   * pixel of a magnified picture.
   */
  onPointerDown?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
    screenPosition?: Point,
  ): void;
  /**
   * The last argument is where the pointer is on the screen, as for a
   * press.
   */
  onPointerMove?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
    screenPosition?: Point,
  ): void;
  /**
   * Returns whether the release ends a step that can be undone: true for
   * one whatever the picture shows, false for none. Without an answer, the
   * release is a step if the picture has changed. The last argument is
   * where the pointer is on the screen, as for a press.
   */
  onPointerUp?(
    x?: number,
    y?: number,
    drawingContext?: DrawingContext,
    color?: ToolColor,
    screenPosition?: Point,
  ): boolean | void;
  /**
   * Returns the part of the picture that the step of the last release has
   * changed, see History.commit(): a box or the blocks of its pixels.
   * Without an answer, the whole picture.
   */
  getStepBox?(): PixelBlock | PixelBlock[] | undefined;
  /**
   * Returns whether the tool is in the middle of something that Undo takes
   * back, like a selected box that has been moved. Undo is offered for it
   * even if the picture has no step to undo. It is not a change that has
   * not been saved: as in Windows 95, Paint closes without asking about it.
   */
  isDrawing?(drawingContext?: DrawingContext): boolean;
  /**
   * Finishes what the tool is still drawing, or discards it if it cannot
   * become part of the picture yet, like a curve that lacks a bend. Called
   * when another tool is chosen or before the picture is saved, changed or
   * replaced. Returns whether the tool has changed the picture.
   */
  onFinish?(drawingContext: DrawingContext): boolean;
  /**
   * Returns whether a file dropped on the application leaves what the tool
   * is still drawing as it is until the question to save has been answered,
   * instead of finishing it first {@see onFinish}. What is left is
   * discarded when the file takes the place of the picture
   * {@see onCancel}.
   */
  keepsDrawingOnDrop?(): boolean;
  /**
   * Ends what the tool has kept over a dropped file
   * {@see keepsDrawingOnDrop} when the file cannot be read. Returns whether
   * the tool has changed the picture.
   */
  onDropUnreadable?(drawingContext: DrawingContext): boolean;
  /**
   * Ends what the tool has kept over a dropped file
   * {@see keepsDrawingOnDrop} when the question to save is cancelled, or
   * answered Yes, before the picture is saved.
   */
  onDropAnswer?(drawingContext: DrawingContext): void;
  /**
   * Discards what the tool is still drawing. Returns true if that is all Undo
   * has to do; if it returns false, Undo takes back the last step as well.
   */
  onCancel?(drawingContext: DrawingContext): boolean;
  /**
   * Called when Esc is pressed while no button is held, after
   * {@see onCancel}, which Undo and other commands call as well. The second
   * argument says whether the Magnifier's frame shows over the picture. Not
   * called while a box for a text or a selected box is there: Esc discards
   * the text or puts the box down instead, see PaintCanvas.cancel(). Nor
   * while a dialog is open, see PaintCanvas.onEscape().
   */
  onEscape?(drawingContext: DrawingContext, showsFrame: boolean): void;
  /**
   * What Undo does first, in place of {@see onCancel}, for a tool that ends
   * what it is still drawing in its own way there. Returns true if that is
   * all Undo has to do; if it returns false, Undo takes back the last step.
   */
  onUndo?(drawingContext: DrawingContext): boolean;
  /**
   * What Repeat does first, for a tool that ends what it is still drawing
   * in its own way there. Returns true if the tool has dealt with it;
   * otherwise Repeat lets the tool finish it as other commands do
   * {@see onFinish}. Repeat then repeats the step that was undone, if one is
   * left to repeat.
   */
  onRepeat?(drawingContext: DrawingContext): boolean;
  /**
   * Called when the other mouse button or the Esc key cancels a drag; the
   * second argument says which of the two it is. The third says whether
   * neither of them has cancelled it but a second finger, which the
   * application treats as one of them.
   * Returns true if the tool has taken the drag back itself and the picture
   * is as it should be. Otherwise the canvas discards what the tool was
   * doing {@see onCancel}, and the picture goes back to its last step.
   */
  onDragCancel?(
    drawingContext: DrawingContext,
    cause: DragCancelCause,
    isTakenAway?: boolean,
  ): boolean;
  /**
   * Called when the browser cancels the pointer that is held, as it may do
   * with a touch. The drag goes on as before for the canvas; the tool
   * shows again what it has taken off the screen while the pointer was
   * held.
   */
  onPointerCancel?(drawingContext: DrawingContext): void;
  /**
   * Called when the menu bar is no longer active, when the tool box or the
   * colour box has been shown or hidden, docked or floating, and when the
   * area of the picture has changed its size, as at a change of the zoom or
   * of the picture's size.
   */
  onWindowChange?(drawingContext: DrawingContext): void;
  /**
   * Called when the plus or the minus key is about to make the selected box
   * larger or smaller while a mouse button is held.
   * Returns whether the keys count then: only for a tool that holds the box
   * or a handle of its frame.
   */
  onScaleWhileHeld?(drawingContext: DrawingContext): boolean;
  /**
   * Returns whether the other mouse button, pressed while a button is held,
   * leaves the drag as it is instead of cancelling it.
   */
  keepsDragOnOtherButton?(): boolean;
  /**
   * Returns whether the Esc key, pressed while a button is held, leaves the
   * drag as it is instead of cancelling it. The argument says whether the
   * Shift key is held at that moment.
   */
  keepsDragOnEscape?(shiftKey: boolean): boolean;
  /**
   * Returns whether what the tool shows under the pointer stays where it is
   * while the menu bar is active, instead of following the pointer. When
   * the menu bar is no longer active, it is drawn where the pointer is.
   */
  keepsMarkInMenuMode?(): boolean;
  /**
   * Returns whether the status bar keeps the position of the press while a
   * button is held, wherever the pointer goes, and after a release outside
   * of the picture.
   */
  keepsPressPosition?(): boolean;
  /**
   * Returns whether the status bar shows no position while the pointer is at
   * the given pixel of the picture. The last argument is where the pointer
   * is on the screen, as for a press.
   */
  hidesPosition?(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition?: Point,
  ): boolean;
  /**
   * Returns the pointer to show at the given pixel of the picture, as a CSS
   * cursor, if it is not the usual pointer of the tool there. The last
   * argument is where the pointer is on the screen, as for a press.
   */
  getCursor?(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    screenPosition?: Point,
  ): string | undefined;
}
