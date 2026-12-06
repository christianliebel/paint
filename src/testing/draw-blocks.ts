import type { PixelBlock } from '../helpers/wide-line';

/**
 * Draws the part of the blocks that lies in the given area as rows of "#" and
 * ".".
 */
export function drawBlocks(
  blocks: PixelBlock[],
  [left, top, width, height]: number[],
): string[] {
  const isPainted = (x: number, y: number): boolean =>
    blocks.some(
      (block) =>
        x >= block.x &&
        x < block.x + block.width &&
        y >= block.y &&
        y < block.y + block.height,
    );
  return Array.from({ length: height }, (_row, y) =>
    Array.from({ length: width }, (_pixel, x) =>
      isPainted(left + x, top + y) ? '#' : '.',
    ).join(''),
  );
}
