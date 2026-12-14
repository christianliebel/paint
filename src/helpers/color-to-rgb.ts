import { hexToRgb } from './hex-to-rgb';

/**
 * The red, green and blue part of a color, each from 0 to 255.
 */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/**
 * A color written as "rgb(r g b)" or "rgb(r, g, b)".
 */
export const RGB_FUNCTION = /^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)\)$/;

/**
 * Returns the parts of a color of the drawing context. The colors of the
 * default palette and of the color picker are written as "#rrggbb", the ones
 * of a loaded palette and of the Pick Color tool as "rgb(r g b)".
 */
export function colorToRgb(color: string): Rgb {
  if (color.startsWith('#')) {
    return hexToRgb(color);
  }

  const parts = RGB_FUNCTION.exec(color);
  if (!parts) {
    throw new Error('Unknown color format.');
  }
  return { r: Number(parts[1]), g: Number(parts[2]), b: Number(parts[3]) };
}
