/**
 * The box that a tool shows under the pointer in place of the pointer: a
 * square with a black outline, like the one of the Eraser.
 */
export interface ToolCursor {
  /**
   * The column of the picture in which the box begins.
   */
  x: number;
  /**
   * The row of the picture in which the box begins.
   */
  y: number;
  /**
   * The width and the height of the box in pixels of the picture.
   */
  size: number;
  /**
   * The color inside the outline.
   */
  color: string;
}
