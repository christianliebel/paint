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
   * Whether an area of the Free-Form Select tool has been stretched. Its
   * mask says which pixels of the box its scaled path selects then, and its
   * white pixels are left out, see stretchSelection().
   */
  stretched?: boolean;

  /**
   * Where an area of the Free-Form Select tool was when a handle lifted it
   * off the picture: its box and its selected pixels. They get the secondary
   * color once more when the area is let go.
   */
  hole?: Box & { mask?: Uint8Array };

  /**
   * Whether the box is being dragged. It shows without its frame then.
   */
  moving?: boolean;

  /**
   * While a handle of the frame is dragged: the box as it will be when the
   * button is released. Its outline shows meanwhile.
   */
  outline?: Box;
}
