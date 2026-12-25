import type { Point } from '../models/point';
import type { Box } from '../models/selection';

/**
 * The pixels that the separate windows of an application, as the Fonts
 * window, are placed in: those of the box that a window placed at (0, 0)
 * in the application's shadow root lies at, which is not the browser's
 * view where a page has scrolled, has a positioned element around the
 * application or shrinks or enlarges it with a transform. `origin` is
 * that box's upper left corner in the browser's view, `scale` how many
 * pixels of the view one of its own pixels takes.
 */
export interface WindowFrame {
  origin: Point;
  scale: number;
}

/**
 * Turns a point of the browser's view into one of the given frame.
 */
export function toWindowFrame({ x, y }: Point, frame: WindowFrame): Point {
  return {
    x: (x - frame.origin.x) / frame.scale,
    y: (y - frame.origin.y) / frame.scale,
  };
}

/**
 * Turns a point of the given frame, see getWindowFrame(), into one of the
 * browser's view.
 */
export function fromWindowFrame({ x, y }: Point, frame: WindowFrame): Point {
  return {
    x: frame.origin.x + x * frame.scale,
    y: frame.origin.y + y * frame.scale,
  };
}

/**
 * Turns a box of the browser's view into one of the given frame.
 */
export function toWindowFrameBox(box: Box, frame: WindowFrame): Box {
  return {
    ...toWindowFrame(box, frame),
    width: box.width / frame.scale,
    height: box.height / frame.scale,
  };
}

/**
 * The width of the element that finds the frame, in its own pixels.
 */
const PROBE_WIDTH = 100;

/**
 * Returns the frame that the separate windows of the given application
 * are placed in, see WindowFrame: found by an invisible element placed at
 * (0, 0) in the application's shadow root, as the windows are, and taken
 * away at once. Returns nothing for an application without its shadow
 * root.
 */
export function getWindowFrame(app: HTMLElement): WindowFrame | undefined {
  const root = app.shadowRoot;
  if (!root) {
    return undefined;
  }
  const probe = app.ownerDocument.createElement('div');
  Object.assign(probe.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    width: `${PROBE_WIDTH}px`,
    height: '0',
    visibility: 'hidden',
  });
  root.appendChild(probe);
  const { left, top, width } = probe.getBoundingClientRect();
  probe.remove();
  return { origin: { x: left, y: top }, scale: width / PROBE_WIDTH || 1 };
}
