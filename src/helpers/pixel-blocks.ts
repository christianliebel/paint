import type { PixelBlock } from './wide-line';

/**
 * Returns the parts of the given blocks that lie outside the given box: up
 * to four blocks for each block that the box covers in part, none for a
 * block that it covers whole.
 */
export function subtractBox(
  blocks: PixelBlock[],
  box: PixelBlock,
): PixelBlock[] {
  return blocks.flatMap((block) => {
    const left = Math.max(block.x, box.x);
    const top = Math.max(block.y, box.y);
    const right = Math.min(block.x + block.width, box.x + box.width);
    const bottom = Math.min(block.y + block.height, box.y + box.height);
    if (left >= right || top >= bottom) {
      return [block];
    }

    const blockRight = block.x + block.width;
    const blockBottom = block.y + block.height;
    const parts: PixelBlock[] = [
      // Above the box, below it, then left and right of it in its rows.
      { x: block.x, y: block.y, width: block.width, height: top - block.y },
      {
        x: block.x,
        y: bottom,
        width: block.width,
        height: blockBottom - bottom,
      },
      { x: block.x, y: top, width: left - block.x, height: bottom - top },
      { x: right, y: top, width: blockRight - right, height: bottom - top },
    ];
    return parts.filter(({ width, height }) => width > 0 && height > 0);
  });
}

/**
 * Returns the parts of the given blocks that lie inside the given box.
 */
export function intersectBox(
  blocks: PixelBlock[],
  box: PixelBlock,
): PixelBlock[] {
  return blocks.flatMap((block) => {
    const x = Math.max(block.x, box.x);
    const y = Math.max(block.y, box.y);
    const width = Math.min(block.x + block.width, box.x + box.width) - x;
    const height = Math.min(block.y + block.height, box.y + box.height) - y;
    return width > 0 && height > 0 ? [{ x, y, width, height }] : [];
  });
}
