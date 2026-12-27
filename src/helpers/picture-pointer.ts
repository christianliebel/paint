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
 * active. With a handle of the picture held, F10 or Alt pressed and
 * released did not make the bar active, and the pointer stayed the
 * handle's double arrow, also after a move (two runs each); here the keys
 * do not reach the bar while a button is held, see isPointerHeld(). For
 * the handles see getPictureMarginPointer().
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

/**
 * Returns the pointer next to the picture, where its handles lie and the
 * frame of a selected box that reaches past the picture, or '' where the
 * handles show their own double arrows, see showsHandlePointers().
 *
 * Measured in Windows 95 Paint, with the picture's corner and right handle
 * and the right handle of a selected box right of the picture: while the
 * menu bar is active, the arrow shows over all three instead of the double
 * arrows; after Esc the double arrows again (two runs of each). A held
 * handle gives its double arrow as the spot's pointer, and the bar is not
 * active then: the keys do not reach it while a button is held, and a
 * left press ends it (measured on the picture: the bar ends at the press,
 * and the press draws), see getPicturePointer().
 */
export function getPictureMarginPointer({
  menuBarActive,
  spotPointer,
}: Pick<PicturePointerState, 'menuBarActive' | 'spotPointer'>): string {
  return menuBarActive ? 'default' : (spotPointer ?? '');
}

/**
 * Returns whether the handles of the picture show their own double arrows:
 * only while nothing else decides the pointer, see getPictureMarginPointer().
 */
export function showsHandlePointers({
  cancelled,
  menuBarActive,
  spotPointer,
}: Pick<
  PicturePointerState,
  'cancelled' | 'menuBarActive' | 'spotPointer'
>): boolean {
  return !spotPointer && !cancelled && !menuBarActive;
}
