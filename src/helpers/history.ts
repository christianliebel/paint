import type { DrawingContext } from '../models/drawing-context';
import { subtractBox } from './pixel-blocks';
import { updateContext } from './update-context';
import type { PixelBlock } from './wide-line';

const MAX_STACK_SIZE = 3;

interface CanvasHistoryEntry {
  imageData: ImageData;
  height: number;
  width: number;
}

function toPixels({ data }: ImageData): Uint32Array {
  return new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
}

/**
 * Returns whether the entry holds the given pixels of the other entry: the
 * same size, and every pixel the same.
 */
function isSamePicture(
  { height, width, imageData }: CanvasHistoryEntry,
  other: CanvasHistoryEntry,
  otherImageData: ImageData,
): boolean {
  if (other.height !== height || other.width !== width) {
    return false;
  }

  // Whole pixels are compared, four bytes at a time.
  const pixels = toPixels(imageData);
  const otherPixels = toPixels(otherImageData);
  for (let index = 0; index < pixels.length; index++) {
    if (pixels[index] !== otherPixels[index]) {
      return false;
    }
  }
  return true;
}

export class History {
  private readonly stack: CanvasHistoryEntry[] = [];
  private stackPointer = -1;
  /**
   * Pixels in the picture that the steps recorded before them do not hold,
   * see leavePixels(): the blocks and their colour, the pictures of those
   * steps, whether the pixels show, and the picture that shows for the last
   * of those steps that was put back.
   */
  private leftPixels?: {
    blocks: PixelBlock[];
    fillStyle: string;
    steps: WeakSet<ImageData>;
    isShown: boolean;
    shown?: ImageData;
  };

  constructor(private readonly drawingContext: DrawingContext) {}

  clear(): void {
    this.stack.length = 0;
    this.stackPointer = -1;
    this.leftPixels = undefined;
  }

  /**
   * Draws pixels into the picture that are no step and that the steps
   * recorded so far do not hold, such as the sides of a polygon that Undo
   * leaves. They are ordinary pixels of the picture for every tool and
   * command, and a step recorded afterwards holds them as they are then.
   * The steps recorded before keep them: whenever Undo or Repeat goes back
   * to one of those, the pixels are drawn again, until wipeLeftPixels().
   */
  leavePixels(blocks: PixelBlock[], fillStyle: string): void {
    this.leftPixels = {
      blocks,
      fillStyle,
      steps: new WeakSet(this.stack.map(({ imageData }) => imageData)),
      isShown: false,
    };
    this.drawLeftPixels(this.leftPixels);
    this.updateElement();
  }

  /**
   * Takes the pixels of leavePixels() out of the picture again: the picture
   * goes back to the last step, unless that step was recorded after them
   * and holds them. The steps recorded before do not keep them any more.
   * Returns whether that has taken pixels out of the picture: not if they
   * did not show, or if the last step holds them.
   */
  wipeLeftPixels(): boolean {
    const { leftPixels } = this;
    if (!leftPixels) {
      return false;
    }

    this.leftPixels = undefined;
    return this.showCurrentEntry(leftPixels, false);
  }

  /**
   * Takes the pixels of leavePixels() out of the picture that shows, as
   * wipeLeftPixels() does, but the steps recorded before keep them: Undo
   * and Repeat that go back to one of those draw them again.
   */
  hideLeftPixels(): void {
    const { leftPixels } = this;
    if (leftPixels?.isShown) {
      this.showCurrentEntry(leftPixels, false);
    }
  }

  /**
   * Draws the pixels of leavePixels() into the picture again after
   * hideLeftPixels(), if the last step is one that keeps them.
   */
  showLeftPixels(): void {
    const { leftPixels } = this;
    const current = this.stack[this.stackPointer];
    if (leftPixels && !leftPixels.isShown && current) {
      if (leftPixels.steps.has(current.imageData)) {
        this.drawLeftPixels(leftPixels);
        this.updateElement();
      }
    }
  }

  /**
   * Takes the part of the pixels of leavePixels() that lies in the given box
   * out of the picture and out of the steps recorded before them.
   */
  leaveOutPixels(box: PixelBlock): void {
    const { leftPixels } = this;
    if (!leftPixels) {
      return;
    }

    leftPixels.blocks = subtractBox(leftPixels.blocks, box);
    if (leftPixels.blocks.length === 0) {
      this.leftPixels = undefined;
    }
    this.showCurrentEntry(leftPixels, leftPixels.blocks.length > 0);
  }

  /**
   * Records the picture as a step that Undo can take back, whether or not
   * the picture has changed: a tool or a command decides what a step is.
   * Measured in Windows 95 Paint: Paint does not compare pixels, and every
   * completed press of a drawing tool in the picture is a step, also one
   * that changes no pixel, see Canvas.onPointerUp().
   *
   * A step that leaves the picture as the last step has it holds the same
   * pixels as that step, not a copy of its own.
   */
  commit(): void {
    const entry = this.readEntry();
    this.push(entry && this.shareUnchanged(entry));
    this.updateElement();
  }

  /**
   * Marks the picture as changed without a step: File > New asks whether to
   * save it, and Undo stays as it is. Measured in Windows 95 Paint: so does
   * a shape without width or height, or a box for a text without a text
   * that a click next to it ends.
   */
  markChanged(): void {
    this.drawingContext.document.dirty = true;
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
    // The step is that picture, not what shows: pixels left in it, see
    // leavePixels(), stay out of it, so that they can still be wiped.
    this.push({ ...this.stack[this.stackPointer] });
    this.updateElement();
  }

  /**
   * Returns the last step in place of the given entry if both hold the same
   * picture, so that the pixels are kept once. Not if that step keeps the
   * pixels of leavePixels(): a step recorded now does not keep them, and the
   * steps that do are known by the very ImageData that holds their pixels,
   * which the new step would then share.
   */
  private shareUnchanged(entry: CanvasHistoryEntry): CanvasHistoryEntry {
    const current = this.stack[this.stackPointer];
    if (
      !current ||
      this.leftPixels?.steps.has(current.imageData) ||
      !isSamePicture(entry, current, current.imageData)
    ) {
      return entry;
    }
    return { ...current };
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
  private isCurrentEntry(entry: CanvasHistoryEntry): boolean {
    if (this.stackPointer < 0) {
      return false;
    }

    // With pixels left that the step does not hold, the picture that shows
    // for the step is what counts: a release that leaves it as it is
    // records no step, see commitIfChanged().
    const current = this.stack[this.stackPointer];
    const { leftPixels } = this;
    const shown = leftPixels?.steps.has(current.imageData)
      ? leftPixels.shown
      : undefined;
    return isSamePicture(entry, current, shown ?? current.imageData);
  }

  private restoreEntry(): void {
    const { height, width, imageData } = this.stack[this.stackPointer];
    const { canvas, previewCanvas, context } = this.drawingContext;
    if (canvas && previewCanvas && context) {
      canvas.height = previewCanvas.height = height;
      canvas.width = previewCanvas.width = width;
      context.putImageData(imageData, 0, 0);
      if (this.leftPixels) {
        this.leftPixels.isShown = false;
        if (this.leftPixels.steps.has(imageData)) {
          this.drawLeftPixels(this.leftPixels);
        }
      }
    }

    this.updateElement();
  }

  /**
   * Puts back the picture of the last step where the given left pixels
   * show, if that step does not hold them, with them or without them, and
   * returns whether it has. The size of the picture stays, and so does
   * what shows above it.
   */
  private showCurrentEntry(
    leftPixels: NonNullable<History['leftPixels']>,
    withPixels: boolean,
  ): boolean {
    const current = this.stack[this.stackPointer];
    const { context } = this.drawingContext;
    if (!leftPixels.isShown || !current || !context) {
      return false;
    }
    if (!leftPixels.steps.has(current.imageData)) {
      return false;
    }

    context.putImageData(current.imageData, 0, 0);
    leftPixels.isShown = false;
    leftPixels.shown = current.imageData;
    if (withPixels) {
      this.drawLeftPixels(leftPixels);
    }
    this.updateElement();
    return true;
  }

  private drawLeftPixels(leftPixels: NonNullable<History['leftPixels']>): void {
    const { context } = this.drawingContext;
    if (context) {
      // The colour that a tool has set stays for that tool.
      const { fillStyle } = context;
      context.fillStyle = leftPixels.fillStyle;
      for (const { x, y, width, height } of leftPixels.blocks) {
        context.fillRect(x, y, width, height);
      }
      context.fillStyle = fillStyle;
      leftPixels.isShown = true;
      leftPixels.shown = this.readEntry()?.imageData;
    }
  }

  private updateElement(): void {
    // TODO: An external component should do this.
    updateContext(this.drawingContext.element);
  }

  /**
   * The step the history is at, to tell whether it has moved since: Undo,
   * Repeat, a new step and a new picture each make it another one.
   */
  get currentStep(): unknown {
    return this.stack[this.stackPointer];
  }

  canUndo(): boolean {
    return this.stackPointer > 0;
  }

  canRedo(): boolean {
    return this.stackPointer >= 0 && this.stackPointer < this.stack.length - 1;
  }
}
