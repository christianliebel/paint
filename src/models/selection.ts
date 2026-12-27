import type { Point } from './point';

/**
 * A box in the picture: its first pixel and its size in pixels of the
 * picture.
 */
export interface Box extends Point {
  /**
   * Contains the width of this box.
   */
  width: number;

  /**
   * Contains the height of this box.
   */
  height: number;
}

/**
 * Defines the box that is selected in the picture: its first pixel and its
 * size in pixels of the picture. The two selection tools and the Select All
 * command create it, and the canvas shows a frame around it. See the helpers in
 * helpers/selection.ts for what can be done with it.
 */
export interface Selection extends Box {
  /**
   * Contains the pixels of the box once it has been lifted off the picture
   * to be moved. The box floats above the picture then and may lie partly
   * outside of it. Without them, the box consists of the pixels of the
   * picture it surrounds.
   */
  pixels?: ImageData;

  /**
   * Which pixels of the box are selected, if not all of them: one value per
   * pixel, row by row, 1 for a selected pixel and 0 for one that is not. The
   * Free-Form Select tool selects an area of any shape and puts a box around
   * it. Only the selected pixels are lifted, drawn and cleared. In the
   * pixels of a lifted box, the others have the secondary color of the
   * moment the box was lifted.
   */
  mask?: Uint8Array;

  /**
   * The corners of the path of an area of the Free-Form Select tool, in
   * pixels of the picture where the path was drawn: moving the area does not
   * change them. They are scaled whenever the area is stretched, see
   * stretchFreeFormPath().
   */
  path?: Point[];

  /**
   * Set when an area of the Free-Form Select tool is stretched: the
   * secondary color and the option of that moment. Its white pixels are
   * left out from then on, until either of the two is changed, see
   * stretchSelection().
   */
  leftOutWhite?: { secondary: string; drawOpaque: boolean };

  /**
   * Whether the pixels of the floating box do not show: the picture shows
   * through, and only the frame tells where the box lies. They are still
   * there: letting go of the box draws them, and a move, a click on a
   * handle, a stretch and the commands of the Image menu show them again,
   * see SelectTool.onDragCancel().
   */
  hidden?: boolean;

  /**
   * Which pixels of the box Copy takes from the picture, if not those of
   * the mask: one value per pixel, row by row, as for the mask. The others
   * get the secondary color, see getBlobFromSelection(). Only the box of a
   * right press of the Free-Form Select tool without a move has it, see
   * getPointCopyMask().
   */
  copyMask?: Uint8Array;

  /**
   * Whether the box was pasted and floats since: it is not a step yet, and
   * Del drops it without one, see ClearSelectionAction. The press of a drag
   * with Shift does not put it down, see SelectTool.beginMove(). The other
   * mouse button takes the paste back, see SelectTool.onDragCancel().
   */
  pasted?: boolean;

  /**
   * Whether Image > Stretch/Skew has lifted the box off the picture without
   * recording the picture before as a step, as a horizontal skew does. The
   * press of a drag with Ctrl or Shift records one more step then, whether
   * it puts the box down or not, see SelectTool.beginMove().
   */
  liftedWithoutStep?: boolean;

  /**
   * Whether Image > Stretch/Skew has lifted the box off the picture and
   * recorded the picture before as a step, as a stretch does. A press with
   * Shift that does not put the box down records the picture with the box
   * lifted in place of that step, see SelectTool.beginMove(); a press with
   * Ctrl, also with Shift together, does not.
   */
  liftedWithStep?: boolean;

  /**
   * Whether the box is being dragged. It shows without its frame then.
   */
  moving?: boolean;

  /**
   * While a handle of the frame is dragged: the box as it will be when the
   * button is released. Its outline shows meanwhile.
   */
  outline?: Box;

  /**
   * While a handle of the frame is dragged, after the plus or the minus key
   * has scaled the box: the outline that showed when the key was pressed.
   * The key has taken it away, but it is drawn together with the outline,
   * and where the two meet, they take each other away, see
   * SelectTool.onScaleWhileHeld().
   */
  lostOutline?: Box;

  /**
   * After Esc has taken back the drag of a handle in which a key scaled the
   * box: the outline that showed at the key, which stays on the screen, see
   * SelectTool.onDragCancel().
   */
  leftOutline?: Box;
}
