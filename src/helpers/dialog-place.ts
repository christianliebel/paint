import type { Point } from '../models/point';

/**
 * A window that a dialog places, as far as its place needs it.
 */
interface PlacedWindow {
  position: Point;
  moveWindow(): void;
}

/**
 * Places the window of a dialog at a fixed offset from the lower left
 * corner of its application's menu bar: `place` is where the upper left
 * corner of the window's frame goes, in pixels from that corner. The
 * dialog lies over its application with its upper left corner at the
 * application's.
 */
export function placeBelowMenuBar(
  dialog: HTMLElement,
  window: PlacedWindow | undefined,
  place: Point,
): void {
  const menuBar = (dialog.getRootNode() as ParentNode).querySelector?.(
    'paint-menu-bar',
  );
  if (!window || !menuBar) {
    return;
  }

  const host = dialog.getBoundingClientRect();
  const bar = menuBar.getBoundingClientRect();
  window.position = {
    x: bar.left - host.left + place.x,
    y: bar.bottom - host.top + place.y,
  };
  window.moveWindow();
}
