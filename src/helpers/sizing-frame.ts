import type { Point } from '../models/point';
import type { Box } from '../models/selection';
import type { Size } from '../models/size';
import type { FrameHandle } from './selection-frame';

/**
 * The width of the frame that sizes a window, in pixels.
 *
 * Measured in Windows 95 Paint: 4 pixels, on the thumbnail window and on
 * the topic window of the help.
 */
export const SIZING_FRAME_WIDTH = 4;

/**
 * Returns where the sizing frame of a window is taken hold of at the given
 * pixel of the window, counted from its upper left corner: at one of its
 * sides, or at a corner, which reaches the given number of pixels along
 * each side from the window's outer corner. Returns nothing inside the
 * frame and outside the window.
 */
export function hitSizingFrame(
  point: Point,
  size: Size,
  corner: number,
): FrameHandle | undefined {
  const x = Math.floor(point.x);
  const y = Math.floor(point.y);
  if (x < 0 || y < 0 || x >= size.width || y >= size.height) {
    return undefined;
  }

  const [left, right] = [
    x < SIZING_FRAME_WIDTH,
    x >= size.width - SIZING_FRAME_WIDTH,
  ];
  const [top, bottom] = [
    y < SIZING_FRAME_WIDTH,
    y >= size.height - SIZING_FRAME_WIDTH,
  ];
  if (!left && !right && !top && !bottom) {
    return undefined;
  }

  // On the frame along one side, a corner reaches further along it.
  const reach = (isOnSide: boolean): number =>
    isOnSide ? SIZING_FRAME_WIDTH : corner;
  const zone = (position: number, length: number, isOnSide: boolean): Zone =>
    getZone(position, length, reach(isOnSide));
  return {
    horizontal: HORIZONTAL[zone(x, size.width, left || right)],
    vertical: VERTICAL[zone(y, size.height, top || bottom)],
  };
}

/**
 * Where a column or a row lies along a side of the window: within the reach
 * of its start, of its end, or in neither.
 */
type Zone = 'start' | 'middle' | 'end';

const HORIZONTAL: Record<Zone, FrameHandle['horizontal']> = {
  start: 'left',
  middle: 'middle',
  end: 'right',
};

const VERTICAL: Record<Zone, FrameHandle['vertical']> = {
  start: 'top',
  middle: 'middle',
  end: 'bottom',
};

function getZone(position: number, length: number, reach: number): Zone {
  if (position < reach) {
    return 'start';
  }
  return position >= length - reach ? 'end' : 'middle';
}

/**
 * Returns a window's box after its sizing frame was dragged by the given
 * number of pixels at the given handle: a side moves alone, a corner moves
 * the two sides it joins, and the window keeps at least the given size,
 * the opposite sides staying where they are.
 */
export function resizeByFrame(
  box: Box,
  { horizontal, vertical }: FrameHandle,
  by: Point,
  least: Size,
): Box {
  const [x, width] = resizeSpan(
    box.x,
    box.width,
    horizontal,
    by.x,
    least.width,
  );
  const [y, height] = resizeSpan(
    box.y,
    box.height,
    vertical,
    by.y,
    least.height,
  );
  return { x, y, width, height };
}

function resizeSpan(
  start: number,
  length: number,
  side: string,
  by: number,
  min: number,
): [number, number] {
  if (side === 'left' || side === 'top') {
    const newLength = Math.max(min, length - by);
    return [start + length - newLength, newLength];
  }
  if (side === 'right' || side === 'bottom') {
    return [start, Math.max(min, length + by)];
  }
  return [start, length];
}

/**
 * Returns how far the sizing frame of a window is dragged, given how far
 * the pointer moved, so that a side that moves does not go past the room's
 * edge, or no further past it than where it already lay. A side that does
 * not move is not held back.
 */
export function limitFrameDrag(
  box: Box,
  { horizontal, vertical }: FrameHandle,
  by: Point,
  room: Box,
): Point {
  return {
    x: limitSpan(box.x, box.width, horizontal, by.x, room.x, room.width),
    y: limitSpan(box.y, box.height, vertical, by.y, room.y, room.height),
  };
}

function limitSpan(
  start: number,
  length: number,
  side: string,
  by: number,
  roomStart: number,
  roomLength: number,
): number {
  if (side === 'left' || side === 'top') {
    return Math.max(by, Math.min(0, roomStart - start));
  }
  if (side === 'right' || side === 'bottom') {
    return Math.min(by, Math.max(0, roomStart + roomLength - start - length));
  }
  return by;
}
