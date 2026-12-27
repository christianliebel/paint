import type { PixelBlock } from './wide-line';

/**
 * The part of the picture that a step changes, see History.commit(): the
 * boxes around the points that a stroke has reached, each wider by a
 * margin on every side, together.
 */
export class StepBox {
  private box?: { left: number; top: number; right: number; bottom: number };

  clear(): void {
    this.box = undefined;
  }

  /**
   * Adds the box around the given point, wider by the margin on every side.
   */
  add(x: number, y: number, margin: number): void {
    const { box } = this;
    const left = x - margin;
    const top = y - margin;
    const right = x + margin;
    const bottom = y + margin;
    this.box = box
      ? {
          left: Math.min(box.left, left),
          top: Math.min(box.top, top),
          right: Math.max(box.right, right),
          bottom: Math.max(box.bottom, bottom),
        }
      : { left, top, right, bottom };
  }

  /**
   * Returns the box, if a point has been added since it was cleared.
   */
  get(): PixelBlock | undefined {
    const { box } = this;
    return (
      box && {
        x: box.left,
        y: box.top,
        width: box.right - box.left + 1,
        height: box.bottom - box.top + 1,
      }
    );
  }
}
