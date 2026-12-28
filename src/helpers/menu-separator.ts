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
 * Measured in Windows 95 Paint: the separator of View's menu takes the
 * rows of its line and of its room above and below; the frame's column
 * left of the entries is no part of it (two runs). With the pointer on
 * that column at the separator's row, Down and Up give the first and the
 * last entry, as outside of the menu (two runs of each).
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
