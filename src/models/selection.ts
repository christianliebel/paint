import type { Point } from './point';

/**
 * Defines the box that is selected in the picture: its first pixel and its
 * size in pixels of the picture. The Select tool and the Select All command
 * create it, and the canvas shows a frame around it. See the helpers in
 * helpers/selection.ts for what can be done with it.
 */
export interface Selection extends Point {
  /**
   * Contains the width of this selection.
   */
  width: number;

  /**
   * Contains the height of this selection.
   */
  height: number;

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
}
