import type { FrameHandle } from './selection-frame';
import { getHandleCursor } from './selection-frame';

/**
 * A pointer of 32 by 32 pixels: where the white and the black pixels are, as
 * SVG path data of rectangles on whole pixels, its hot spot, and the
 * browser's own pointer that stands in for it where a picture cannot be
 * used as a pointer.
 */
export interface PointerPicture {
  white: string;
  black: string;
  hotSpot: { x: number; y: number };
  fallback: string;
}

/**
 * The size of a pointer's picture in pixels, both ways.
 */
export const POINTER_SIZE = 32;

/**
 * The pointers of the drawing tools and of the frames, drawn on a grid of
 * 32 by 32 pixels.
 */
export const POINTER_PICTURES = {
  /**
   * A cross hair: thin black arms with white edges and a ring of black
   * pixels around the middle. Measured in Windows 95 Paint: its middle pixel
   * inverts what lies under it; a pointer of a picture cannot invert, so it
   * is black, as it shows on white.
   */
  cross: {
    white:
      'M15 6h1v8h-1zM17 6h1v8h-1zM6 15h8v1h-8zM19 15h8v1h-8zM6 17h8v1h-8z' +
      'M19 17h8v1h-8zM15 19h1v8h-1zM17 19h1v8h-1z',
    black:
      'M16 6h1v9h-1zM15 14h1v1h-1zM17 14h1v1h-1zM14 15h1v3h-1zM18 15h1v3h-1z' +
      'M6 16h8v1h-8zM16 16h1v1h-1zM19 16h8v1h-8zM15 18h3v1h-3zM16 19h1v8h-1z',
    hotSpot: { x: 16, y: 16 },
    fallback: 'crosshair',
  },
  /**
   * A cross of four arms of black and white dots in turn, open in the
   * middle.
   */
  dottedCross: {
    white:
      'M14 7h1v1h-1zM14 9h1v1h-1zM14 11h1v1h-1zM14 13h1v1h-1zM6 15h1v1h-1z' +
      'M8 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1z' +
      'M20 15h1v1h-1zM22 15h1v1h-1zM14 17h1v1h-1zM14 19h1v1h-1zM14 21h1v1h-1z' +
      'M14 23h1v1h-1z',
    black:
      'M14 6h1v1h-1zM14 8h1v1h-1zM14 10h1v1h-1zM14 12h1v1h-1zM5 15h1v1h-1z' +
      'M7 15h1v1h-1zM9 15h1v1h-1zM11 15h1v1h-1zM17 15h1v1h-1zM19 15h1v1h-1z' +
      'M21 15h1v1h-1zM23 15h1v1h-1zM14 18h1v1h-1zM14 20h1v1h-1zM14 22h1v1h-1z' +
      'M14 24h1v1h-1z',
    hotSpot: { x: 14, y: 15 },
    fallback: 'crosshair',
  },
  /**
   * A pipette with its tip at the lower left.
   */
  pipette: {
    white:
      'M19 8h3v1h-3zM18 9h1v1h-1zM22 9h1v1h-1zM17 10h1v1h-1zM19 10h1v1h-1z' +
      'M23 10h1v3h-1zM15 11h2v1h-2zM14 12h1v1h-1zM15 13h1v1h-1zM22 13h1v1h-1z' +
      'M14 14h1v1h-1zM16 14h1v3h-1zM21 14h1v1h-1zM13 15h1v1h-1zM15 15h1v3h-1z' +
      'M17 15h1v1h-1zM20 15h1v2h-1zM12 16h1v1h-1zM14 16h1v3h-1zM18 16h1v1h-1z' +
      'M11 17h1v1h-1zM13 17h1v3h-1zM17 17h1v1h-1zM19 17h1v1h-1zM10 18h1v1h-1z' +
      'M12 18h1v3h-1zM16 18h1v1h-1zM9 19h1v1h-1zM11 19h1v3h-1zM15 19h1v1h-1z' +
      'M8 20h1v3h-1zM10 20h1v2h-1zM14 20h1v1h-1zM13 21h1v1h-1zM12 22h1v1h-1z' +
      'M9 23h3v1h-3z',
    black:
      'M19 9h3v1h-3zM18 10h1v6h-1zM20 10h3v3h-3zM17 11h1v4h-1zM19 11h1v6h-1z' +
      'M15 12h2v1h-2zM16 13h1v1h-1zM20 13h2v1h-2zM15 14h1v1h-1zM20 14h1v1h-1z' +
      'M14 15h1v1h-1zM13 16h1v1h-1zM17 16h1v1h-1zM12 17h1v1h-1zM16 17h1v1h-1z' +
      'M11 18h1v1h-1zM15 18h1v1h-1zM10 19h1v1h-1zM14 19h1v1h-1zM9 20h1v3h-1z' +
      'M13 20h1v1h-1zM12 21h1v1h-1zM10 22h2v1h-2z',
    hotSpot: { x: 8, y: 23 },
    fallback: 'crosshair',
  },
  /**
   * A pencil with its tip at the lower left.
   */
  pencil: {
    white:
      'M18 8h3v1h-3zM17 9h1v1h-1zM21 9h1v1h-1zM16 10h1v2h-1zM18 10h3v2h-3z' +
      'M22 10h1v2h-1zM15 12h1v2h-1zM18 12h2v1h-2zM21 12h1v2h-1zM17 13h1v4h-1z' +
      'M14 14h1v2h-1zM16 14h1v5h-1zM18 14h1v1h-1zM20 14h1v2h-1zM13 16h1v2h-1z' +
      'M15 16h1v4h-1zM19 16h1v2h-1zM12 18h1v6h-1zM14 18h1v1h-1zM18 18h1v2h-1z' +
      'M17 20h1v1h-1zM16 21h1v1h-1zM15 22h1v1h-1zM14 23h1v1h-1zM13 24h1v1h-1z',
    black:
      'M18 9h3v1h-3zM17 10h1v3h-1zM21 10h1v2h-1zM16 12h1v2h-1zM20 12h1v2h-1z' +
      'M18 13h2v1h-2zM15 14h1v2h-1zM19 14h1v2h-1zM18 15h1v3h-1zM14 16h1v2h-1z' +
      'M17 17h1v3h-1zM13 18h1v6h-1zM14 19h1v4h-1zM16 19h1v2h-1zM15 20h1v2h-1z',
    hotSpot: { x: 12, y: 24 },
    fallback: 'crosshair',
  },
  /**
   * A magnifying glass: a round lens with a handle to the lower right.
   */
  magnifier: {
    white:
      'M13 7h4v1h-4zM11 8h2v1h-2zM17 8h2v1h-2zM10 9h1v1h-1zM13 9h4v10h-4z' +
      'M19 9h1v1h-1zM9 10h1v2h-1zM11 10h2v8h-2zM17 10h2v8h-2zM20 10h1v2h-1z' +
      'M8 12h1v4h-1zM10 12h1v4h-1zM19 12h1v4h-1zM21 12h1v4h-1zM9 16h1v2h-1z' +
      'M20 16h1v2h-1zM10 18h1v1h-1zM17 18h1v1h-1zM21 18h1v1h-1zM11 19h2v1h-2z' +
      'M18 19h1v1h-1zM22 19h1v1h-1zM13 20h5v1h-5zM19 20h1v1h-1zM23 20h1v1h-1z' +
      'M18 21h1v1h-1zM20 21h1v1h-1zM24 21h1v2h-1zM19 22h1v1h-1zM21 22h1v1h-1z' +
      'M20 23h1v1h-1zM23 23h1v1h-1zM21 24h2v1h-2z',
    black:
      'M13 8h4v1h-4zM11 9h2v1h-2zM17 9h2v1h-2zM10 10h1v2h-1zM19 10h1v2h-1z' +
      'M9 12h1v4h-1zM20 12h1v4h-1zM10 16h1v2h-1zM19 16h1v4h-1zM11 18h2v1h-2z' +
      'M18 18h1v1h-1zM20 18h1v3h-1zM13 19h5v1h-5zM21 19h1v3h-1zM18 20h1v1h-1z' +
      'M22 20h1v4h-1zM19 21h1v1h-1zM23 21h1v2h-1zM20 22h1v1h-1zM21 23h1v1h-1z',
    hotSpot: { x: 10, y: 9 },
    fallback: 'zoom-in',
  },
  /**
   * An arrow to all four sides, 18 by 18 pixels.
   */
  move: {
    white:
      'M8 0h2v1h-2zM7 1h1v1h-1zM10 1h1v1h-1zM6 2h1v1h-1zM11 2h1v1h-1zM5 3h1v2h-1z' +
      'M12 3h1v2h-1zM6 4h2v1h-2zM10 4h2v1h-2zM3 5h2v1h-2zM7 5h1v3h-1zM10 5h1v3h-1z' +
      'M13 5h2v1h-2zM2 6h1v1h-1zM4 6h1v2h-1zM13 6h1v2h-1zM15 6h1v1h-1zM1 7h1v1h-1z' +
      'M5 7h2v1h-2zM11 7h2v1h-2zM16 7h1v1h-1zM0 8h1v2h-1zM17 8h1v2h-1zM1 10h1v1h-1z' +
      'M4 10h4v1h-4zM10 10h4v1h-4zM16 10h1v1h-1zM2 11h1v1h-1zM4 11h1v2h-1z' +
      'M7 11h1v3h-1zM10 11h1v3h-1zM13 11h1v2h-1zM15 11h1v1h-1zM3 12h1v1h-1z' +
      'M14 12h1v1h-1zM5 13h2v1h-2zM11 13h2v1h-2zM5 14h1v1h-1zM12 14h1v1h-1z' +
      'M6 15h1v1h-1zM11 15h1v1h-1zM7 16h1v1h-1zM10 16h1v1h-1zM8 17h2v1h-2z',
    black:
      'M8 1h2v16h-2zM7 2h1v2h-1zM10 2h1v2h-1zM6 3h1v1h-1zM11 3h1v1h-1zM3 6h1v6h-1z' +
      'M14 6h1v6h-1zM2 7h1v4h-1zM15 7h1v4h-1zM1 8h1v2h-1zM4 8h4v2h-4zM10 8h4v2h-4z' +
      'M16 8h1v2h-1zM6 14h2v1h-2zM10 14h2v1h-2zM7 15h1v1h-1zM10 15h1v1h-1z',
    hotSpot: { x: 9, y: 9 },
    fallback: 'move',
  },
  /**
   * A double arrow from left to right, 19 by 9 pixels.
   */
  leftRight: {
    white:
      'M11 11h2v1h-2zM20 11h2v1h-2zM10 12h1v1h-1zM12 12h1v3h-1zM20 12h1v3h-1z' +
      'M22 12h1v1h-1zM9 13h1v1h-1zM23 13h1v1h-1zM8 14h1v1h-1zM13 14h7v1h-7z' +
      'M24 14h1v1h-1zM7 15h1v1h-1zM25 15h1v1h-1zM8 16h1v1h-1zM12 16h9v1h-9z' +
      'M24 16h1v1h-1zM9 17h1v1h-1zM12 17h1v3h-1zM20 17h1v3h-1zM23 17h1v1h-1z' +
      'M10 18h1v1h-1zM22 18h1v1h-1zM11 19h1v1h-1zM21 19h1v1h-1z',
    black:
      'M11 12h1v7h-1zM21 12h1v7h-1zM10 13h1v5h-1zM22 13h1v5h-1zM9 14h1v3h-1z' +
      'M23 14h1v3h-1zM8 15h1v1h-1zM12 15h9v1h-9zM24 15h1v1h-1z',
    hotSpot: { x: 16, y: 15 },
    fallback: 'ew-resize',
  },
  /**
   * A double arrow from top to bottom, 9 by 17 pixels.
   */
  upDown: {
    white:
      'M15 7h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM13 9h1v1h-1zM17 9h1v1h-1z' +
      'M12 10h1v1h-1zM18 10h1v1h-1zM11 11h1v2h-1zM19 11h1v2h-1zM12 12h3v1h-3z' +
      'M16 12h3v1h-3zM14 13h1v6h-1zM16 13h1v6h-1zM11 18h3v1h-3zM17 18h3v1h-3z' +
      'M11 19h1v1h-1zM19 19h1v1h-1zM12 20h1v1h-1zM18 20h1v1h-1zM13 21h1v1h-1z' +
      'M17 21h1v1h-1zM14 22h1v1h-1zM16 22h1v1h-1zM15 23h1v1h-1z',
    black:
      'M15 8h1v15h-1zM14 9h1v3h-1zM16 9h1v3h-1zM13 10h1v2h-1zM17 10h1v2h-1z' +
      'M12 11h1v1h-1zM18 11h1v1h-1zM12 19h3v1h-3zM16 19h3v1h-3zM13 20h2v1h-2z' +
      'M16 20h2v1h-2zM14 21h1v1h-1zM16 21h1v1h-1z',
    hotSpot: { x: 15, y: 15 },
    fallback: 'ns-resize',
  },
  /**
   * A double arrow from the upper left to the lower right, 13 by 13 pixels.
   */
  fallingDiagonal: {
    white:
      'M9 9h7v1h-7zM9 10h1v6h-1zM15 10h1v1h-1zM14 11h1v1h-1zM13 12h1v1h-1z' +
      'M12 13h1v1h-1zM14 13h1v1h-1zM11 14h1v1h-1zM13 14h1v1h-1zM15 14h1v1h-1z' +
      'M10 15h1v1h-1zM14 15h1v1h-1zM16 15h1v1h-1zM20 15h2v1h-2zM15 16h1v1h-1z' +
      'M17 16h1v1h-1zM19 16h1v1h-1zM21 16h1v6h-1zM16 17h1v1h-1zM18 17h1v1h-1z' +
      'M17 18h1v1h-1zM16 19h1v1h-1zM15 20h1v2h-1zM16 21h5v1h-5z',
    black:
      'M10 10h5v1h-5zM10 11h4v1h-4zM10 12h3v1h-3zM10 13h2v1h-2zM13 13h1v1h-1z' +
      'M10 14h1v1h-1zM14 14h1v1h-1zM15 15h1v1h-1zM16 16h1v1h-1zM20 16h1v5h-1z' +
      'M17 17h1v1h-1zM19 17h1v4h-1zM18 18h1v3h-1zM17 19h1v2h-1zM16 20h1v1h-1z',
    hotSpot: { x: 15, y: 15 },
    fallback: 'nwse-resize',
  },
  /**
   * A double arrow from the lower left to the upper right, 13 by 13 pixels.
   */
  risingDiagonal: {
    white:
      'M16 9h7v1h-7zM16 10h1v1h-1zM22 10h1v5h-1zM17 11h1v1h-1zM18 12h1v1h-1z' +
      'M17 13h1v1h-1zM19 13h1v1h-1zM16 14h1v1h-1zM18 14h1v1h-1zM20 14h1v1h-1z' +
      'M10 15h2v1h-2zM15 15h1v1h-1zM17 15h1v1h-1zM21 15h2v1h-2zM10 16h1v5h-1z' +
      'M12 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM13 17h1v1h-1zM15 17h1v1h-1z' +
      'M14 18h1v1h-1zM15 19h1v1h-1zM16 20h1v1h-1zM10 21h7v1h-7z',
    black:
      'M17 10h5v1h-5zM18 11h4v1h-4zM19 12h3v1h-3zM18 13h1v1h-1zM20 13h2v1h-2z' +
      'M17 14h1v1h-1zM21 14h1v1h-1zM16 15h1v1h-1zM11 16h1v1h-1zM15 16h1v1h-1z' +
      'M11 17h2v1h-2zM14 17h1v1h-1zM11 18h3v1h-3zM11 19h4v1h-4zM11 20h5v1h-5z',
    hotSpot: { x: 16, y: 15 },
    fallback: 'nesw-resize',
  },
  /**
   * A paint bucket tipped to the left, with paint running down from its
   * rim. Measured in Windows 95 Paint: the running paint inverts what lies
   * under it; a pointer of a picture cannot invert, so it is black, as it
   * shows on white. Like the other tools that act at one point, it falls
   * back to the cross hair: the browser has no bucket.
   */
  fill: {
    white:
      'M14 8h2v1h-2zM13 9h1v1h-1zM16 9h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1z' +
      'M16 10h2v1h-2zM11 11h1v1h-1zM13 11h3v1h-3zM18 11h1v1h-1zM10 12h1v1h-1z' +
      'M12 12h3v1h-3zM16 12h2v1h-2zM19 12h1v1h-1zM9 13h1v1h-1zM11 13h6v1h-6z' +
      'M20 13h1v1h-1zM8 14h1v2h-1zM10 14h6v1h-6zM21 14h1v1h-1zM11 15h1v1h-1z' +
      'M13 15h2v1h-2zM20 15h1v1h-1zM22 15h1v2h-1zM9 16h2v1h-2zM12 16h2v1h-2z' +
      'M19 16h2v1h-2zM10 17h1v1h-1zM12 17h1v1h-1zM18 17h2v1h-2zM21 17h1v1h-1z' +
      'M11 18h1v1h-1zM17 18h2v1h-2zM20 18h1v1h-1zM12 19h1v1h-1zM16 19h2v1h-2z' +
      'M19 19h1v1h-1zM13 20h1v1h-1zM15 20h2v1h-2zM18 20h1v1h-1zM14 21h1v1h-1z' +
      'M17 21h1v1h-1zM15 22h2v1h-2z',
    black:
      'M14 9h2v1h-2zM13 10h1v1h-1zM15 10h1v1h-1zM8 11h3v1h-3zM12 11h1v1h-1z' +
      'M16 11h2v1h-2zM7 12h3v1h-3zM11 12h1v1h-1zM15 12h1v1h-1zM18 12h1v1h-1z' +
      'M6 13h3v1h-3zM10 13h1v1h-1zM17 13h3v1h-3zM6 14h2v2h-2zM9 14h1v1h-1z' +
      'M16 14h5v1h-5zM9 15h2v1h-2zM12 15h1v1h-1zM15 15h5v1h-5zM21 15h1v2h-1z' +
      'M6 16h3v4h-3zM11 16h1v2h-1zM14 16h5v1h-5zM13 17h5v1h-5zM20 17h1v1h-1z' +
      'M12 18h5v1h-5zM19 18h1v1h-1zM13 19h3v1h-3zM18 19h1v1h-1zM7 20h2v2h-2z' +
      'M14 20h1v1h-1zM17 20h1v1h-1zM15 21h2v1h-2zM8 22h1v1h-1z',
    hotSpot: { x: 8, y: 22 },
    fallback: 'crosshair',
  },
  /**
   * A spray can tipped to the left, with dots of spray in front of it.
   * Measured in Windows 95 Paint: the dots invert what lies under them; a
   * pointer of a picture cannot invert, so they are black, as they show on
   * white. Like the other tools that act at one point, it falls back to the
   * cross hair: the browser has no spray can.
   */
  airbrush: {
    white:
      'M12 10h1v1h-1zM14 10h4v1h-4zM18 11h1v1h-1zM12 12h1v4h-1zM15 12h2v1h-2z' +
      'M19 12h1v1h-1zM14 13h2v1h-2zM17 13h2v1h-2zM20 13h1v1h-1zM14 14h1v1h-1z' +
      'M17 14h3v1h-3zM21 14h1v1h-1zM16 15h1v1h-1zM18 15h3v1h-3zM22 15h1v1h-1z' +
      'M13 16h1v1h-1zM17 16h1v1h-1zM19 16h3v1h-3zM23 16h1v2h-1zM14 17h1v1h-1z' +
      'M18 17h1v1h-1zM20 17h2v1h-2zM15 18h1v1h-1zM19 18h1v1h-1zM22 18h1v1h-1z' +
      'M16 19h1v1h-1zM21 19h1v1h-1zM17 20h1v1h-1zM20 20h1v1h-1zM18 21h2v1h-2z',
    black:
      'M9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM8 11h1v1h-1zM10 11h1v1h-1z' +
      'M12 11h6v1h-6zM7 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM13 12h2v1h-2z' +
      'M17 12h2v1h-2zM8 13h1v1h-1zM10 13h1v1h-1zM13 13h1v2h-1zM16 13h1v1h-1z' +
      'M19 13h1v1h-1zM7 14h1v1h-1zM9 14h1v1h-1zM15 14h2v1h-2zM20 14h1v1h-1z' +
      'M8 15h1v1h-1zM10 15h1v1h-1zM13 15h3v1h-3zM17 15h1v1h-1zM21 15h1v1h-1z' +
      'M7 16h1v1h-1zM9 16h1v1h-1zM14 16h3v1h-3zM18 16h1v1h-1zM22 16h1v2h-1z' +
      'M8 17h1v1h-1zM15 17h3v1h-3zM19 17h1v1h-1zM7 18h1v1h-1zM9 18h1v1h-1z' +
      'M16 18h3v1h-3zM20 18h2v1h-2zM8 19h1v1h-1zM17 19h4v1h-4zM7 20h1v1h-1z' +
      'M18 20h2v1h-2zM8 21h1v1h-1zM7 22h1v1h-1z',
    hotSpot: { x: 7, y: 22 },
    fallback: 'crosshair',
  },
} satisfies Record<string, PointerPicture>;

export type PointerName = keyof typeof POINTER_PICTURES;

/**
 * Returns the SVG document of a pointer.
 */
export function toPointerSvg({ white, black }: PointerPicture): string {
  return (
    `<svg xmlns='http://www.w3.org/2000/svg' width='${POINTER_SIZE}' ` +
    `height='${POINTER_SIZE}' viewBox='0 0 ${POINTER_SIZE} ${POINTER_SIZE}' ` +
    `shape-rendering='crispEdges'><path fill='#fff' d='${white}'/>` +
    `<path d='${black}'/></svg>`
  );
}

/**
 * The characters escaped in the data URL of a pointer: '%' (it starts an
 * escape), '#' (it starts the fragment and would cut the URL), '"' (it
 * would end the CSS string) and '<' and '>' (not allowed in a URL). The
 * pictures are this module's own fixed paths, so nothing else needs to be
 * escaped: the single quotes of their attributes and the spaces may stay.
 */
const URL_ESCAPES: Record<string, string> = {
  '%': '%25',
  '#': '%23',
  '"': '%22',
  '<': '%3C',
  '>': '%3E',
};

/**
 * Returns a pointer as the value of the CSS property `cursor`: the picture
 * as a data URL with the characters of URL_ESCAPES escaped, its hot spot
 * and the browser's own pointer in its place. It is meant for the fixed
 * pictures of this module only.
 */
export function toPointerCursor(picture: PointerPicture): string {
  const svg = toPointerSvg(picture).replaceAll(
    /[%#"<>]/g,
    (character) => URL_ESCAPES[character],
  );
  const { hotSpot, fallback } = picture;
  return `url("data:image/svg+xml,${svg}") ${hotSpot.x} ${hotSpot.y}, ${fallback}`;
}

/**
 * The pointers as values of the CSS property `cursor`, built once.
 */
export const POINTERS = Object.fromEntries(
  Object.entries(POINTER_PICTURES).map(([name, picture]) => [
    name,
    toPointerCursor(picture),
  ]),
) as Record<PointerName, string>;

/**
 * The pointers of the frame of a selected box in place of the browser's
 * own. Measured in Windows 95 Paint: the arrow to all four sides inside the
 * box and on its frame between the handles, also while the box is moved;
 * the double arrows on the handles, also while one is dragged.
 */
const SELECTION_POINTERS: Record<string, string | undefined> = {
  move: POINTERS.move,
  'ew-resize': POINTERS.leftRight,
  'ns-resize': POINTERS.upDown,
  'nwse-resize': POINTERS.fallingDiagonal,
  'nesw-resize': POINTERS.risingDiagonal,
};

/**
 * Returns the pointer that shows where the frame of a selected box is taken
 * hold of {@see getHandleCursor}.
 */
export function getSelectionPointer(handle: FrameHandle): string {
  const cursor = getHandleCursor(handle);
  return SELECTION_POINTERS[cursor] ?? cursor;
}
