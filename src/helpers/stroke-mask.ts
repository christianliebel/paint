import type { PixelBlock } from './wide-line';

/**
 * The pixels of a stroke inside a picture of the given size, each marked
 * with the highest of the marks it has been given. It holds one byte for
 * each pixel of a box around the marked pixels. On each side where the
 * blocks of a call of mark() reach beyond the box, it grows by as much as
 * they need or by half of its length in that direction, whichever is more,
 * but not beyond the picture; on the other sides it stays.
 */
export class StrokeMask {
  private box: PixelBlock = { x: 0, y: 0, width: 0, height: 0 };
  private marks = new Uint8Array(0);

  constructor(private readonly picture: { width: number; height: number }) {}

  /**
   * Gives the pixels of the given blocks inside the picture the given mark,
   * unless they have a higher one.
   */
  mark(blocks: PixelBlock[], mark: number): void {
    const parts = blocks.flatMap((block) => this.clip(block));
    if (parts.length === 0) {
      return;
    }

    // One box for all of them, so that the box grows at most once. A loop,
    // not Math.min(...): a long line has more blocks than a call takes.
    let left = Infinity;
    let top = Infinity;
    let right = 0;
    let bottom = 0;
    for (const part of parts) {
      left = Math.min(left, part.x);
      top = Math.min(top, part.y);
      right = Math.max(right, part.x + part.width);
      bottom = Math.max(bottom, part.y + part.height);
    }
    this.include(left, top, right, bottom);
    const { x, y, width } = this.box;
    for (const part of parts) {
      for (let row = part.y; row < part.y + part.height; row++) {
        const start = (row - y) * width - x;
        for (let column = part.x; column < part.x + part.width; column++) {
          this.marks[start + column] = Math.max(
            this.marks[start + column],
            mark,
          );
        }
      }
    }
  }

  /**
   * Returns the part of the given block inside the picture, if there is one.
   */
  private clip(block: PixelBlock): PixelBlock[] {
    const left = Math.max(0, block.x);
    const top = Math.max(0, block.y);
    const right = Math.min(this.picture.width, block.x + block.width);
    const bottom = Math.min(this.picture.height, block.y + block.height);
    return right > left && bottom > top
      ? [{ x: left, y: top, width: right - left, height: bottom - top }]
      : [];
  }

  /**
   * Returns the pixels with the given mark, as runs along the rows.
   */
  getRuns(mark: number): PixelBlock[] {
    const runs: PixelBlock[] = [];
    const { x, y, width, height } = this.box;
    for (let row = 0; row < height; row++) {
      let start = -1;
      for (let column = 0; column <= width; column++) {
        const isMarked =
          column < width && this.marks[row * width + column] === mark;
        if (isMarked && start < 0) {
          start = column;
        } else if (!isMarked && start >= 0) {
          runs.push({
            x: x + start,
            y: y + row,
            width: column - start,
            height: 1,
          });
          start = -1;
        }
      }
    }
    return runs;
  }

  /**
   * Makes the box hold the given part of the picture, see StrokeMask, so
   * that a long stroke copies the marks only a few times.
   */
  private include(
    left: number,
    top: number,
    right: number,
    bottom: number,
  ): void {
    const { x, y, width, height } = this.box;
    const isEmpty = width === 0;
    if (
      !isEmpty &&
      left >= x &&
      top >= y &&
      right <= x + width &&
      bottom <= y + height
    ) {
      return;
    }

    const [boxLeft, boxRight] = isEmpty
      ? [left, right]
      : growRange(x, x + width, left, right, this.picture.width);
    const [boxTop, boxBottom] = isEmpty
      ? [top, bottom]
      : growRange(y, y + height, top, bottom, this.picture.height);
    const box = {
      x: boxLeft,
      y: boxTop,
      width: boxRight - boxLeft,
      height: boxBottom - boxTop,
    };
    const marks = new Uint8Array(box.width * box.height);
    for (let row = 0; row < height; row++) {
      const from = row * width;
      marks.set(
        this.marks.subarray(from, from + width),
        (y + row - box.y) * box.width + x - box.x,
      );
    }
    this.box = box;
    this.marks = marks;
  }
}

/**
 * Returns the range from start to end grown to hold the range from from to
 * to: on each side that it must grow, by half of its length at least, but
 * not beyond 0 and the limit.
 */
function growRange(
  start: number,
  end: number,
  from: number,
  to: number,
  limit: number,
): [number, number] {
  const grow = Math.ceil((end - start) / 2);
  return [
    from < start ? Math.max(0, Math.min(from, start - grow)) : start,
    to > end ? Math.min(limit, Math.max(to, end + grow)) : end,
  ];
}
