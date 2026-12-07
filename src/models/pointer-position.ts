/**
 * Contains the position of the user's pointer.
 */
export interface PointerPosition {
  /**
   * Contains the X position relative to the canvas.
   */
  clientX: number;
  /**
   * Contains the Y position relative to the canvas.
   */
  clientY: number;
  /**
   * Whether the Shift key was held when the pointer got to this position.
   */
  shiftKey?: boolean;
  /**
   * Whether the Ctrl key was held when the pointer got to this position.
   */
  ctrlKey?: boolean;
  /**
   * Whether the Command key of a Mac was held when the pointer got to this
   * position.
   */
  metaKey?: boolean;
}
