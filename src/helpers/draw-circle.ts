import { getTip } from './wide-line';

/**
 * Fills what the round brush leaves at the given pixel.
 *
 * Measured in Windows 95 Paint for the sizes 1 to 12: the round brush leaves
 * the same dot as a click with the Line tool whose line is as wide as the
 * brush.
 */
export function drawCircle(
  x: number,
  y: number,
  size: number,
  context: CanvasRenderingContext2D,
): void {
  for (const block of getTip(size)) {
    context.fillRect(x + block.x, y + block.y, block.width, block.height);
  }
}
