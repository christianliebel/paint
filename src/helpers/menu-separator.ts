/**
 * The box of a separator of a menu, and the room above and below it that
 * belongs to it.
 */
export interface SeparatorBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  marginTop: number;
  marginBottom: number;
}

/**
 * Returns whether a point lies on a separator of a menu: on its line or in
 * the room above and below it. The frame's border and the rest of its room
 * do not count.
 *
 * Measured in Windows 95 Paint: from Zoom, its sub menu open, up onto the
 * separator above it, nothing is highlighted, and the sub menu closes at
 * once; out of the menu by the frame's border, Zoom stays highlighted and
 * the sub menu open.
 */
export function isOnSeparator(
  x: number,
  y: number,
  box: SeparatorBox,
): boolean {
  return (
    x >= box.left &&
    x < box.right &&
    y >= box.top - box.marginTop &&
    y < box.bottom + box.marginBottom
  );
}
