import type { DrawingContext } from '../models/drawing-context';

/**
 * Returns whether a mouse button is held in the picture: a tool is being
 * dragged, or a drag was cancelled and the button has not been released yet.
 *
 * Measured in Windows 95 Paint: the shortcuts of the menus do nothing
 * meanwhile. With Ctrl+L or Ctrl+Z pressed during a stroke of the Pencil or
 * of the Airbrush, the stroke goes on, nothing is selected and nothing is
 * undone.
 */
export function isPointerHeld({ element }: DrawingContext): boolean {
  return element?.isPointerHeld ?? false;
}
