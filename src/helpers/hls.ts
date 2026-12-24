import type { Rgb } from './color-to-rgb';

/**
 * A color by its hue, saturation and luminosity, as the fields Hue, Sat and
 * Lum of Options > Edit Colors show it: hue from 0 to 239, saturation and
 * luminosity from 0 to 240.
 */
export interface Hls {
  h: number;
  s: number;
  l: number;
}

/**
 * The largest number of each field of Options > Edit Colors.
 *
 * Measured in Windows 95 Paint: Hue 0 to 239, Sat and Lum 0 to 240, Red,
 * Green and Blue 0 to 255 (240, 241 and 999 typed into Hue gave 239, 241
 * into Sat and Lum 240, 256 into Red and Green and 999 into Blue 255).
 */
export const FIELD_LIMITS = {
  h: 239,
  s: 240,
  l: 240,
  r: 255,
  g: 255,
  b: 255,
} as const;

/**
 * The hue, saturation and luminosity that the scale of the fields counts
 * to.
 */
const HLS_MAX = 240;
const RGB_MAX = 255;

/**
 * The hue that a grey has.
 */
const GREY_HUE = 160;

/**
 * Divides as integers do, cutting off the fraction.
 */
function cut(dividend: number, divisor: number): number {
  return Math.trunc(dividend / divisor);
}

/**
 * Returns the hue, saturation and luminosity of a color, in integer
 * arithmetic whose divisions cut off the fraction.
 *
 * Measured in Windows 95 Paint, Options > Edit Colors: Red, Green and Blue
 * typed (70 colors) or a basic cell clicked (48), the other fields read; the
 * rule gives all 171 readings, 119 different colors. With max and min the
 * largest and the smallest part: L = ((max + min) * 240 + 255) / 510. A
 * grey (max = min) has S = 0 and H = 160. Else S = ((max - min) * 240 +
 * (max + min) / 2) / (max + min) where L <= 120, and S = ((max - min) * 240
 * + (510 - max - min) / 2) / (510 - max - min) above; with d = max - min
 * and Rd = ((max - R) * 40 + d / 2) / d (Gd and Bd alike), H = Bd - Gd where
 * red is the largest, else 80 + Rd - Bd where green is, else 160 + Gd - Rd,
 * plus 240 below 0.
 */
export function rgbToHls({ r, g, b }: Rgb): Hls {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = cut((max + min) * HLS_MAX + RGB_MAX, 2 * RGB_MAX);
  if (max === min) {
    return { h: GREY_HUE, s: 0, l };
  }
  const span = max - min;
  const total = l <= HLS_MAX / 2 ? max + min : 2 * RGB_MAX - max - min;
  const s = cut(span * HLS_MAX + cut(total, 2), total);
  const part = (value: number) =>
    cut((max - value) * (HLS_MAX / 6) + cut(span, 2), span);
  let h: number;
  if (r === max) {
    h = part(b) - part(g);
  } else if (g === max) {
    h = HLS_MAX / 3 + part(r) - part(b);
  } else {
    h = (2 * HLS_MAX) / 3 + part(g) - part(r);
  }
  // The rule's 240 off above 240 never comes into play: the hue is at most
  // 239 here.
  if (h < 0) {
    h += HLS_MAX;
  }
  return { h, s, l };
}

/**
 * Returns one part of a color from the two levels and the hue, see
 * hlsToRgb().
 */
function getPart(low: number, high: number, hue: number): number {
  let h = hue;
  if (h < 0) {
    h += HLS_MAX;
  } else if (h > HLS_MAX) {
    h -= HLS_MAX;
  }
  const sixth = HLS_MAX / 6;
  if (h < sixth) {
    return low + cut((high - low) * h + sixth / 2, sixth);
  }
  if (h < HLS_MAX / 2) {
    return high;
  }
  if (h < (2 * HLS_MAX) / 3) {
    return low + cut((high - low) * ((2 * HLS_MAX) / 3 - h) + sixth / 2, sixth);
  }
  return low;
}

/**
 * Returns the red, green and blue part of a color given by its hue,
 * saturation and luminosity, in integer arithmetic whose divisions cut off
 * the fraction.
 *
 * Measured in Windows 95 Paint, Options > Edit Colors: Hue, Sat and Lum
 * typed (70 colors and the readings of the other runs), Red, Green and Blue
 * read; the rule gives all 114 readings, 88 different colors. A grey (S =
 * 0) is L * 255 / 240 in all three. Else m2 = (L * (240 + S) + 120) / 240
 * where L <= 120 and L + S - (L * S + 120) / 240 above, m1 = 2 L - m2, and
 * each part is (part(h) * 255 + 120) / 240 with h = H + 80 for red, H for
 * green and H - 80 for blue; part(h) takes h plus 240 below 0 and minus 240
 * above 240, and is m1 + ((m2 - m1) * h + 20) / 40 below 40, m2 below 120,
 * m1 + ((m2 - m1) * (160 - h) + 20) / 40 below 160, else m1.
 */
export function hlsToRgb({ h, s, l }: Hls): Rgb {
  if (s === 0) {
    const grey = cut(l * RGB_MAX, HLS_MAX);
    return { r: grey, g: grey, b: grey };
  }
  const high =
    l <= HLS_MAX / 2
      ? cut(l * (HLS_MAX + s) + HLS_MAX / 2, HLS_MAX)
      : l + s - cut(l * s + HLS_MAX / 2, HLS_MAX);
  const low = 2 * l - high;
  const channel = (hue: number) =>
    cut(getPart(low, high, hue) * RGB_MAX + HLS_MAX / 2, HLS_MAX);
  return {
    r: channel(h + HLS_MAX / 3),
    g: channel(h),
    b: channel(h - HLS_MAX / 3),
  };
}
