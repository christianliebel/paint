/**
 * What decides the pointer over the picture.
 */
export interface PicturePointerState {
  /**
   * The double arrow of the picture's handle that is held, if one is.
   */
  heldHandle?: string;
  /**
   * Whether the drag of the tool was cancelled and the button is still
   * held.
   */
  cancelled: boolean;
  /**
   * Whether the menu bar is active: an item marked or a menu open.
   */
  menuBarActive: boolean;
  /**
   * The pointer the tool asks for at the pixel under the pointer, if any.
   */
  spotPointer?: string;
  /**
   * The tool's own pointer, if it has one.
   */
  toolPointer?: string;
}

/**
 * Returns the pointer over the picture.
 *
 * Measured in Windows 95 Paint: while a menu of the menu bar is open, or
 * only the bar is active, the arrow shows over the picture instead of the
 * tool's pointer, and the tool's pointer again once the bar is no longer
 * active. Not measured: a handle of the picture held while the bar becomes
 * active, which keeps its double arrow here, and the handles of the picture
 * and the frame of a selected box outside of the picture, which keep their
 * pointers.
 */
export function getPicturePointer({
  heldHandle,
  cancelled,
  menuBarActive,
  spotPointer,
  toolPointer,
}: PicturePointerState): string {
  if (heldHandle) {
    return heldHandle;
  }
  if (cancelled || menuBarActive) {
    return 'default';
  }
  return spotPointer ?? toolPointer ?? 'default';
}
