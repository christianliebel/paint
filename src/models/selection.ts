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
 * The pixels of a box and where they lie in the picture.
 */
export interface StaleBox extends Point {
  pixels: ImageData;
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
   * Set when the box or the area is stretched: the secondary color of that
   * moment, and whether its light pixels are left out from then on or, in
   * black and white, only the white pixels of an area. That lasts until the
   * secondary color or the option is changed, see stretchSelection() and
   * chooseDrawOpaque(), and tells whether a press inside of the selection
   * has ended it, see pressScaledSelection().
   */
  leftOutLight?: {
    secondary: string;
    light: boolean;
    pressed?: boolean;
  };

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
   * The pixels of the box as they were before Image > Flip/Rotate or Image
   * > Invert Colors changed them in the picture, while it is only selected:
   * a copy that Ctrl leaves takes them back where it lies, see
   * restoreStaleCopyPlace(), and a cancelled drag with Ctrl puts them back,
   * see restoreStaleBox(). After a turn by 180 degrees, they are those of
   * the box flipped horizontally, see FlipRotateAction.
   */
  before?: StaleBox;

  /**
   * The pixels of the box when it was selected, kept from the first time
   * Image > Flip/Rotate or Image > Invert Colors changed them in the
   * picture while it is only selected: the transparent option shows them
   * over the picture, see showCopy().
   */
  copy?: StaleBox;

  /**
   * Whether the box's own copy shows over the picture, see showCopy().
   */
  showsCopy?: boolean;

  /**
   * Where the box was lifted off the picture, leaving its hole in the
   * secondary color, see liftSelection().
   */
  hole?: Box;

  /**
   * The pixels of the picture at the hole of an emptied box, see hole,
   * when a drag with Shift began to leave its trail, one column and one
   * row larger than the hole: Del afterwards records them, see
   * ClearSelectionAction.
   */
  staleHole?: StaleBox;

  /**
   * Whether the box floats as the copy that a drag with Ctrl has left,
   * see restoreStaleCopyPlace().
   */
  copiedWithCtrl?: boolean;

  /**
   * Whether a press with Shift that did not put the floating box down has
   * taken its pixels, released without a move, see SelectTool.emptyBox():
   * a pasted box or another one. The box keeps them and stays hidden until
   * a drag or a command shows them again, see SelectTool.beginMove(), and
   * letting go of it puts nothing down unless a drag showed it, see
   * putDownSelection(). Whether it was pasted counts for Del and Cut, see
   * recordsEmptiedStep().
   */
  emptied?: 'paste' | 'box';

  /**
   * Whether the box was pasted and floats since: it is not a step yet, and
   * Del drops it without one, see ClearSelectionAction. The press of a drag
   * with Shift does not put it down, see SelectTool.beginMove(). The other
   * mouse button takes the paste back, see SelectTool.onDragCancel().
   */
  pasted?: boolean;

  /**
   * Whether the box was hidden by the other mouse button, which took back
   * its paste, see SelectTool.onDragCancel(). It is no paste any more, but
   * Del and Cut drop it without a step, see ClearSelectionAction.
   *
   * Measured in Windows 95 Paint: a pasted box whose handle is held, moved
   * and scaled by the plus key, then the other button: the box hides. Del
   * of it records no step, and neither does Cut, whose clipboard holds the
   * box scaled by the key (80 by 60 pixels from a box of 40 by 30, pasted
   * again). Shown again by Image > Flip/Rotate, Del records no step either:
   * after the click outside, the first Undo takes back the step before the
   * paste each time. Not measured: Cut after Flip/Rotate; the box shown
   * again by a move, a handle, Invert Colors or Stretch/Skew, then Del or
   * Cut, which drop it without a step here as well, as a pasted box that
   * was moved.
   */
  revertedPaste?: boolean;

  /**
   * Whether the box and its frame are off the screen while the box is held
   * after the plus or the minus key has scaled it, see
   * SelectTool.onScaleWhileHeld(). They show again at the release.
   */
  hiddenWhileHeld?: boolean;

  /**
   * Whether Image > Stretch/Skew has lifted the box off the picture without
   * recording the picture before as a step, as it does while the Shift
   * before is set, see StretchSkewAction. The
   * press of a drag with Ctrl or Shift records one more step then, whether
   * it puts the box down or not, see SelectTool.beginMove().
   */
  liftedWithoutStep?: boolean;

  /**
   * Whether a command has lifted the box off the picture and recorded the
   * picture before as a step: Image > Stretch/Skew while the Shift before
   * is clear, and a turn by 90 or 270 degrees. A press with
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
