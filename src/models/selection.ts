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
 * size in pixels of the picture. The Select tool and the Select All command
 * create it, and the canvas shows a frame around it. See the helpers in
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
   * Whether the box is being dragged. It shows without its frame then.
   */
  moving?: boolean;

  /**
   * While a handle of the frame is dragged: the box as it will be when the
   * button is released. Its outline shows meanwhile.
   */
  outline?: Box;
}
