import type { Point } from './point';

/**
 * Defines the box that is selected in the picture: its first pixel and its
 * size in pixels of the picture. The Select tool and the Select All command
 * create it, and the canvas shows a frame around it.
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
}
