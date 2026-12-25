import type { DrawingContext } from '../models/drawing-context';
import { updateContext } from './update-context';

const MAX_STACK_SIZE = 3;

interface CanvasHistoryEntry {
  imageData: ImageData;
  height: number;
  width: number;
}

function toPixels({ data }: ImageData): Uint32Array {
  return new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
}

export class History {
  private readonly stack: CanvasHistoryEntry[] = [];
  private stackPointer = -1;

  constructor(private readonly drawingContext: DrawingContext) {}

  clear(): void {
    this.stack.length = 0;
    this.stackPointer = -1;
  }

  /**
   * Records the picture as a step that Undo can take back, whether or not
   * the picture has changed: a tool or a command decides what a step is. In
   * Windows 95 Paint, a curve that draws nothing is one.
   */
  commit(): void {
    this.push(this.readEntry());
    this.updateElement();
  }

  /**
   * Records the picture as a step, unless it has not changed since the last
   * step. That is for a release that may have left the picture as it was:
   * of a tool that does not draw, such as the Select tool, or of the click
   * that ended a text that has been recorded already. Undo would do nothing
   * then, and it would use up one of the few steps that are kept. Returns
   * whether a step was recorded.
   */
  commitIfChanged(): boolean {
    const entry = this.readEntry();
    const hasChanged = !entry || !this.isCurrentEntry(entry);
    if (hasChanged) {
      this.push(entry);
    }
    this.updateElement();
    return hasChanged;
  }

  undo(): void {
    if (!this.canUndo()) {
      throw new Error('No actions to undo.');
    }

    this.stackPointer--;
    this.restoreEntry();
  }

  redo(): void {
    if (!this.canRedo()) {
      throw new Error('No actions to redo.');
    }

    this.stackPointer++;
    this.restoreEntry();
  }

  /**
   * Puts the picture back to the state of the last step. That discards what
   * has been drawn into it since then.
   */
  revert(): void {
    if (this.stackPointer >= 0) {
      this.restoreEntry();
    }
  }

  /**
   * Records the step that the history is at once more, whatever the
   * picture shows: Undo after it changes nothing that shows.
   */
  repeatLast(): void {
    const entry = this.stack[this.stackPointer];
    if (entry) {
      this.push({ ...entry });
    }
    this.updateElement();
  }

  /**
   * Records the picture in place of the last step: Undo afterwards gives
   * back the step before that one. Without a step before the last one, the
   * picture is the only step afterwards.
   */
  replaceLast(): void {
    if (this.canUndo()) {
      this.stackPointer--;
    } else {
      this.clear();
    }
    this.commit();
  }

  /**
   * Puts the picture back to the state of the step before the last one and
   * records that as a step in place of the last one: what the last step
   * changed is lost, for Undo and for Repeat. Without a step before the
   * last one, the picture goes back to the last step.
   */
  dropLast(): void {
    if (!this.canUndo()) {
      this.revert();
      return;
    }

    this.stackPointer--;
    this.restoreEntry();
    this.commit();
  }

  private readEntry(): CanvasHistoryEntry | undefined {
    const { canvas, context } = this.drawingContext;
    const width = canvas?.width ?? 0;
    const height = canvas?.height ?? 0;
    const imageData = context?.getImageData(0, 0, width, height);
    return height && width && imageData
      ? { height, width, imageData }
      : undefined;
  }

  private push(entry?: CanvasHistoryEntry): void {
    this.drawingContext.document.dirty = true;
    this.stack.splice(this.stackPointer + 1);

    if (this.stack.length === MAX_STACK_SIZE + 1) {
      this.stack.shift();
    }

    if (entry) {
      const newLength = this.stack.push(entry);
      this.stackPointer = newLength - 1;
    }
  }

  /**
   * Whether the picture of the given entry is the one of the step that the
   * history is at.
   */
  private isCurrentEntry({
    height,
    width,
    imageData,
  }: CanvasHistoryEntry): boolean {
    if (this.stackPointer < 0) {
      return false;
    }

    const current = this.stack[this.stackPointer];
    if (current.height !== height || current.width !== width) {
      return false;
    }

    // Whole pixels are compared, four bytes at a time.
    const pixels = toPixels(imageData);
    const currentPixels = toPixels(current.imageData);
    for (let index = 0; index < pixels.length; index++) {
      if (pixels[index] !== currentPixels[index]) {
        return false;
      }
    }
    return true;
  }

  private restoreEntry(): void {
    const { height, width, imageData } = this.stack[this.stackPointer];
    const { canvas, previewCanvas, context } = this.drawingContext;
    if (canvas && previewCanvas && context) {
      canvas.height = height;
      canvas.width = width;
      // A canvas whose size is set is cleared, even to the size it has.
      // What shows above the picture stays while the size does, such as
      // the sides of a polygon that Undo and Repeat leave on the screen,
      // see PolygonTool.
      if (previewCanvas.width !== width || previewCanvas.height !== height) {
        previewCanvas.height = height;
        previewCanvas.width = width;
      }
      context.putImageData(imageData, 0, 0);
    }

    this.updateElement();
  }

  private updateElement(): void {
    // TODO: An external component should do this.
    updateContext(this.drawingContext.element);
  }

  canUndo(): boolean {
    return this.stackPointer > 0;
  }

  canRedo(): boolean {
    return this.stackPointer >= 0 && this.stackPointer < this.stack.length - 1;
  }
}
