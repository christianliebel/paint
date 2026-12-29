import type { DrawingContext } from '../models/drawing-context';
import { intersectBox, subtractBox } from './pixel-blocks';
import { updateContext } from './update-context';
import type { PixelBlock } from './wide-line';

const MAX_STACK_SIZE = 3;

interface CanvasHistoryEntry {
  imageData: ImageData;
  height: number;
  width: number;
  /**
   * Whether the Undo of the step repaints the whole picture, see commit().
   */
  changesAll?: boolean;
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

/**
 * Copies the pixels in the given blocks from one picture into the other,
 * as far as both reach. The other one may be a part of the picture that
 * begins at the given place.
 */
export function copyBlocks(
  source: ImageData,
  target: ImageData,
  blocks: PixelBlock[],
  left = 0,
  top = 0,
): void {
  const from = toPixels(source);
  const to = toPixels(target);
  const width = Math.min(source.width, left + target.width);
  const height = Math.min(source.height, top + target.height);
  for (const block of blocks) {
    const right = Math.min(block.x + block.width, width);
    const bottom = Math.min(block.y + block.height, height);
    for (let y = Math.max(block.y, top, 0); y < bottom; y++) {
      for (let x = Math.max(block.x, left, 0); x < right; x++) {
        to[(y - top) * target.width + x - left] = from[y * source.width + x];
      }
    }
  }
}

/**
 * Returns the box around the given blocks, as far as it lies in the given
 * picture, or nothing if none of them does.
 */
function getBounds(
  blocks: PixelBlock[],
  { width, height }: { width: number; height: number },
): PixelBlock | undefined {
  // A loop, not Math.min(...): a long stroke has more blocks than a call
  // takes arguments.
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const block of blocks) {
    left = Math.min(left, block.x);
    top = Math.min(top, block.y);
    right = Math.max(right, block.x + block.width);
    bottom = Math.max(bottom, block.y + block.height);
  }
  left = Math.max(0, left);
  top = Math.max(0, top);
  right = Math.min(width, right);
  bottom = Math.min(height, bottom);
  return right > left && bottom > top
    ? { x: left, y: top, width: right - left, height: bottom - top }
    : undefined;
}

/**
 * Copies the pixels in the given blocks from a part of the picture, which
 * lies at the given box, into a whole picture, as far as both reach.
 */
function copyShownBlocks(
  shown: ImageData,
  box: PixelBlock,
  target: ImageData,
  blocks: PixelBlock[],
): void {
  const from = toPixels(shown);
  const to = toPixels(target);
  for (const block of intersectBox(blocks, box)) {
    const right = Math.min(block.x + block.width, target.width);
    const bottom = Math.min(block.y + block.height, target.height);
    for (let y = block.y; y < bottom; y++) {
      for (let x = block.x; x < right; x++) {
        to[y * target.width + x] = from[(y - box.y) * box.width + x - box.x];
      }
    }
  }
}

/**
 * Gives the pixels of the given blocks the given value in the picture, as
 * far as it reaches.
 */
function setBlocks(
  image: ImageData,
  blocks: PixelBlock[],
  value: number,
): void {
  const pixels = toPixels(image);
  for (const block of blocks) {
    const right = Math.min(block.x + block.width, image.width);
    const bottom = Math.min(block.y + block.height, image.height);
    for (let y = Math.max(block.y, 0); y < bottom; y++) {
      pixels.fill(
        value,
        y * image.width + Math.max(block.x, 0),
        y * image.width + right,
      );
    }
  }
}

/**
 * Returns a copy of the picture with the pixels of the given blocks set to
 * the given value. It is only compared, never drawn.
 */
function withBlocks(
  image: ImageData,
  blocks: PixelBlock[],
  value: number,
): ImageData {
  const copy = {
    data: new Uint8ClampedArray(image.data),
    width: image.width,
    height: image.height,
  } as ImageData;
  setBlocks(copy, blocks, value);
  return copy;
}

/**
 * Returns the box of the pixels in which two pictures of the same size
 * differ, or nothing if they are the same.
 */
function getDifferenceBox(
  image: ImageData,
  other: ImageData,
): PixelBlock | undefined {
  if (image === other) {
    return undefined;
  }

  const pixels = toPixels(image);
  const otherPixels = toPixels(other);
  const { width } = image;
  let left = width;
  let top = -1;
  let right = -1;
  let bottom = -1;
  for (let index = 0; index < pixels.length; index++) {
    if (pixels[index] !== otherPixels[index]) {
      const x = index % width;
      const y = (index - x) / width;
      top = top < 0 ? y : top;
      bottom = y;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  return top < 0
    ? undefined
    : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

export class History {
  private readonly stack: CanvasHistoryEntry[] = [];
  private stackPointer = -1;
  /**
   * Pixels that show over the picture without being part of it, see
   * leavePixels(): the blocks, their colour as it is drawn and as the value
   * of a pixel, whether a step has been recorded since they were left, and
   * whether a press has taken them off the screen for now, see
   * hideLeftPixels().
   */
  private leftPixels?: {
    blocks: PixelBlock[];
    fillStyle: string;
    value: number;
    isHeld: boolean;
    isHidden: boolean;
  };

  /**
   * Whether a cancel has brought back a step that Undo had taken back, see
   * loseLastStep(), with no new step since.
   */
  private hasBroughtBack = false;
  /**
   * Whether Undo is what the history did last, so that a cancel brings the
   * step back, see loseLastStep().
   */
  private isAfterUndo = false;

  constructor(private readonly drawingContext: DrawingContext) {}

  clear(): void {
    this.hasBroughtBack = false;
    this.isAfterUndo = false;
    this.stack.length = 0;
    this.stackPointer = -1;
    this.leftPixels = undefined;
  }

  /**
   * Draws pixels over the picture that are no part of it, such as the sides
   * of a polygon that Undo leaves: they show on the screen only, and no step
   * holds them. Undo and Repeat leave them where they are, and a step that
   * is recorded while they show makes the ones it covers part of the
   * picture, see commit(). wipeLeftPixels() takes them off the screen.
   *
   * Measured in Windows 95 Paint (every scene twice): Undo and Repeat repaint
   * only the part of the picture that their step changed, so the sides stay
   * on the screen through them; a step recorded afterwards copies its own
   * part of the screen into the picture, sides and all.
   */
  leavePixels(blocks: PixelBlock[], fillStyle: string): void {
    this.leftPixels = {
      blocks,
      fillStyle,
      value: 0,
      isHeld: false,
      isHidden: false,
    };
    this.drawLeftPixels(this.leftPixels);
    // The value of a pixel they have drawn, inside the picture.
    const { canvas, context } = this.drawingContext;
    const [first] = intersectBox(blocks, {
      x: 0,
      y: 0,
      width: canvas?.width ?? 0,
      height: canvas?.height ?? 0,
    });
    const pixel = first && context?.getImageData(first.x, first.y, 1, 1);
    this.leftPixels.value = pixel ? toPixels(pixel)[0] : 0;
    this.updateElement();
  }

  /**
   * Takes the pixels of leavePixels() off the screen for good, and returns
   * whether any showed. Those in the given box become part of the pictures
   * of the step that the history is at and of the steps before it, if a
   * step has been recorded since they were left, see ShapeTool.
   */
  wipeLeftPixels(box?: PixelBlock): boolean {
    const { leftPixels } = this;
    if (!leftPixels) {
      return false;
    }

    this.leftPixels = undefined;
    const { blocks, isHeld, isHidden, value } = leftPixels;
    if (!isHidden) {
      this.takeOffScreen(blocks);
    }
    if (box && isHeld) {
      this.setInSteps(intersectBox(blocks, box), value);
    }
    return !isHidden;
  }

  /**
   * Takes the pixels of leavePixels() off the screen until showLeftPixels()
   * or wipeLeftPixels(). Returns whether they showed.
   */
  hideLeftPixels(): boolean {
    const { leftPixels } = this;
    if (!leftPixels || leftPixels.isHidden) {
      return false;
    }

    this.takeOffScreen(leftPixels.blocks);
    leftPixels.isHidden = true;
    return true;
  }

  /**
   * hideLeftPixels(), but only once a step has been recorded since they
   * were left. Returns whether it has hidden them.
   */
  hideHeldPixels(): boolean {
    return this.hasHeldPixels() && this.hideLeftPixels();
  }

  /**
   * Returns whether pixels of leavePixels() are left and a step has been
   * recorded since.
   */
  hasHeldPixels(): boolean {
    return !!this.leftPixels?.isHeld;
  }

  /**
   * Draws the pixels of leavePixels() again after hideLeftPixels().
   */
  showLeftPixels(): void {
    const { leftPixels } = this;
    if (leftPixels?.isHidden) {
      leftPixels.isHidden = false;
      this.drawLeftPixels(leftPixels);
      this.updateElement();
    }
  }

  /**
   * Takes the part of the pixels of leavePixels() that lies in the given box
   * off the screen for good.
   */
  leaveOutPixels(box: PixelBlock): void {
    const { leftPixels } = this;
    if (!leftPixels) {
      return;
    }

    const inside = intersectBox(leftPixels.blocks, box);
    if (inside.length === 0) {
      return;
    }

    const outside = subtractBox(leftPixels.blocks, box);
    if (!leftPixels.isHidden) {
      this.takeOffScreen(inside);
    }
    leftPixels.blocks = outside;
    if (outside.length === 0) {
      this.leftPixels = undefined;
    }
  }

  /**
   * Takes the part of the pixels of leavePixels() that lies in the given box
   * off the screen and makes it part of the pictures of the step that the
   * history is at and of the steps before it, so that the Undo of the next
   * step brings it back. The others stay as they are.
   */
  takeLeftPixels(box: PixelBlock): void {
    const { leftPixels } = this;
    if (leftPixels) {
      const inside = intersectBox(leftPixels.blocks, box);
      this.leaveOutPixels(box);
      this.setInSteps(inside, leftPixels.value);
    }
  }

  /**
   * Makes the given blocks part of the pictures of the step that the history
   * is at and of the steps before it as they show on the screen, so that
   * Undo leaves them as they are, see PencilTool.onPointerUp(). The pixels
   * of leavePixels() there are no longer left: the next step does not make
   * them part of the picture again.
   *
   * With asUndoLeavesThem, the steps before the one that the history is at
   * get them only where the Undo of the steps after them would leave them
   * on the screen: outside of the parts that those steps changed, see
   * getChangedBox() and resizeWithShape(). Measured in Windows 95 Paint:
   * Undo repaints only a box around what its step drew.
   */
  keepShownPixels(blocks: PixelBlock[], asUndoLeavesThem = false): void {
    const { canvas, context } = this.drawingContext;
    const bounds = canvas && getBounds(blocks, canvas);
    if (!context || !bounds) {
      return;
    }

    const shown = context.getImageData(
      bounds.x,
      bounds.y,
      bounds.width,
      bounds.height,
    );
    let kept = blocks;
    for (let index = this.stackPointer; index >= 0; index--) {
      const isPartial = asUndoLeavesThem && kept.length > 0;
      // Read before the step gets the pixels.
      const changed = isPartial ? this.getChangedBox(index) : undefined;
      const imageData = isPartial
        ? this.ownPicture(index)
        : this.stack[index].imageData;
      copyShownBlocks(shown, bounds, imageData, kept);
      if (changed) {
        kept = subtractBox(kept, changed);
      }
    }
    const { leftPixels } = this;
    if (leftPixels) {
      leftPixels.blocks = blocks.reduce(
        (left, block) => subtractBox(left, block),
        leftPixels.blocks,
      );
    }
  }

  /**
   * Shows the pixels of leavePixels() again and makes all of them part of
   * the pictures of every step, also of those that Repeat can bring back,
   * see ShapeTool.onCancel(). Measured in Windows 95 Paint: after a
   * cancelled Rectangle they stay through Undo, Undo and Repeat (2 of 2).
   */
  keepLeftPixels(): void {
    const { leftPixels } = this;
    if (leftPixels) {
      this.showLeftPixels();
      this.setInSteps(leftPixels.blocks, leftPixels.value, this.stack.length);
      this.leftPixels = undefined;
    }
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
   *
   * The box is the part of the picture that the step changes, see
   * bakeLeftPixels(); without it, the whole picture. With changesAll, the
   * Undo of the step repaints the whole picture, see keepShownPixels();
   * without it, the part in which its pixels differ from the step before.
   */
  commit(box?: PixelBlock | PixelBlock[], changesAll = false): void {
    const entry = this.readEntry();
    if (entry) {
      this.bakeLeftPixels(entry, box);
    }
    const step = entry && this.shareUnchanged(entry);
    if (step) {
      step.changesAll = changesAll;
    }
    this.push(step);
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
      if (entry) {
        this.bakeLeftPixels(entry);
      }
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
    this.isAfterUndo = true;
  }

  redo(): void {
    if (!this.canRedo()) {
      throw new Error('No actions to redo.');
    }

    this.stackPointer++;
    this.restoreEntry();
    this.isAfterUndo = false;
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
    // The step is that picture, not what shows: pixels left over it, see
    // leavePixels(), stay out of it.
    this.push({ ...this.stack[this.stackPointer] });
    this.updateElement();
  }

  /**
   * What a press of Pick Color or of the Magnifier that is cancelled does to
   * the steps: they have begun no step of their own.
   *
   * Measured in Windows 95 Paint: Esc or the other button while the button
   * is held loses the last step. The picture goes back to the one before
   * it, the first Undo changes nothing that shows, and Repeat never brings
   * the step back (Pick Color 6 of 6, the Magnifier 2 of 2, at 400 % 8 of
   * 8; with four lines, with Clear Image, Invert Colors, a Fill, a paste or
   * a text as the last step); a second cancel loses nothing more. After an
   * Undo the cancel brings the step undone last back, and it still counts
   * as undone: a second cancel changes nothing then (1 of 1), and after a
   * new step a cancel loses that step (1 of 1). After a Repeat the cancel
   * loses the step repeated, as after a new step (2 of 2). Without a step,
   * nothing changes. Not measured: a cancel after an Undo or a Repeat that
   * follows such a cancel, which changes nothing here either; and after an
   * Undo, a stroke cancelled by Esc or the other button, a box of the
   * Select tool ended without a change, an empty box for a text or a zoom
   * before the cancel, which brings the undone step back here, as a
   * completed pick there does (1 of 1).
   *
   * Measured, not built: the step brought back is not taken back by the
   * next Undo, which takes back the step before it under it; here it
   * counts as repeated. After 1 2 3, Undo, Undo, Repeat and the cancel,
   * Repeat brings line 3 back without line 2 there; here the lost step
   * takes the steps left to repeat with it, and the picture stays at line
   * 1. A last step that changed the size of the picture
   * keeps that size, and the pixels of the picture before it come back at
   * its top left, the rest in the secondary colour; here the picture stays
   * as it is, as Windows 95 shows it after a size changed by Attributes or
   * a handle.
   */
  loseLastStep(): void {
    const last = this.stack[this.stackPointer];
    const before = this.stack[this.stackPointer - 1];
    if (this.hasBroughtBack) {
      return;
    }
    // Only push() takes away the steps that Undo leaves to repeat, and it
    // ends isAfterUndo: after an Undo there is always one to repeat.
    if (this.isAfterUndo) {
      this.redo();
      this.hasBroughtBack = true;
    } else if (
      before?.width === last?.width &&
      before?.height === last?.height
    ) {
      this.dropLast();
    } else {
      this.revert();
    }
  }

  /**
   * Makes the pixels of leavePixels() that lie in the box of a step that is
   * being recorded part of the picture: of the new step's picture and of
   * the pictures of the steps before it. The new step does not hold the
   * ones outside the box, which stay over the picture.
   *
   * Measured in Windows 95 Paint: a step copies its part of the screen into
   * the picture before it draws, and Undo puts that part back. A stroke of
   * the Pencil across a side keeps the side's pixels in its box, see
   * Tool.getStepBox(), also after its Undo and the Undo of the step before
   * (every scene twice), and so does one of the Brush (2 of 2); a stroke
   * elsewhere keeps none (Brush 2 of 2, Pencil 1 of 1), and clicks of the
   * Pencil keep their boxes (1 of 1); so do strokes and a click of the
   * Eraser (2 of 2, 1 of 1), while a burst of the Airbrush keeps only its
   * dots (four readings, two of them one pixel more). A box of the Select
   * tool lifted off the sides keeps those under it, also when it is let go
   * of away from them, and Del of a box keeps none (2 of 2 each), see
   * SelectTool.getStepBox(), and neither does the Undo of a box moved away
   * from them (2 of 2). A text and Flip horizontal of a box take those in
   * their boxes off the screen first, see takeTextSides() and
   * FlipRotateAction. Flip horizontal of the picture (every scene twice), Fill
   * With Color (2 of 2, and 1 of 1 in a part of the picture away from the
   * sides; clicked on a side, it fills all of them, and its Undo gives them
   * back black, 1 of 1), Invert Colors, Flip vertical, Clear Image and a larger
   * picture by Attributes (1 of 1 each), Rotate and Stretch (2 of 2 each), Skew
   * (2 of 2) and a larger picture by the handle at the bottom right (2 of 2)
   * make all of them part of the picture, also for their Undo, which puts them
   * back at their old place; the commands change them with the picture, and
   * Repeat after the handle changes nothing. File > New takes all of them, and
   * Undo gives nothing back (2 of 2). A smaller picture by Attributes keeps
   * those inside of it on the screen, and its Undo brings all of them back
   * (1 of 1). Not measured, and steps of the whole picture here, which make all
   * of them part of the picture: Stretch/Skew of a box, the steps of a box that
   * the other button emptied, a paste that makes the picture larger, a smaller
   * picture by the handles, a text that File > Exit ends; whether the sides
   * inside a smaller picture become part of it; and a step before whose own
   * part covers those pixels, whose Undo would put back what lay there before
   * them.
   */
  private bakeLeftPixels(
    entry: CanvasHistoryEntry,
    box?: PixelBlock | PixelBlock[],
  ): void {
    const { leftPixels } = this;
    const current = this.stack[this.stackPointer];
    if (!leftPixels || leftPixels.isHidden || !current) {
      return;
    }

    leftPixels.isHeld = true;
    const { blocks, value } = leftPixels;
    const boxes = box && (Array.isArray(box) ? box : [box]);
    const inside = boxes
      ? boxes.flatMap((part) => intersectBox(blocks, part))
      : blocks;
    const outside = boxes
      ? boxes.reduce((rest, part) => subtractBox(rest, part), blocks)
      : [];
    copyBlocks(current.imageData, entry.imageData, outside);
    this.setInSteps(inside, value);
    leftPixels.blocks = outside;
    if (outside.length === 0) {
      this.leftPixels = undefined;
    }
  }

  /**
   * Sets the given blocks to the given pixel value in the pictures of the
   * steps before the given end: by default, the step that the history is at
   * and the steps before it.
   */
  private setInSteps(
    blocks: PixelBlock[],
    value: number,
    end = this.stackPointer + 1,
  ): void {
    for (const { imageData } of this.stack.slice(0, end)) {
      setBlocks(imageData, blocks, value);
    }
  }

  /**
   * Returns the box that the Undo of the given step repaints: the box of the
   * pixels in which its picture differs from that of the step before, or
   * nothing if none does; the whole picture for a step of another size than
   * the one before, without one before, or one recorded with changesAll.
   *
   * Measured in Windows 95 Paint, with the open sides of a polygon that a
   * handle of the picture wrote into the step before, see resizeWithShape()
   * (2 of 2 each): the Undo of a Pencil dot, of the outline of a rectangle
   * or of an ellipse and of a line takes the sides only inside that box; the
   * Undo of a Fill of the whole picture and of Clear Image takes all of
   * them. The Undo of a line or of a dab of the Brush across a side takes
   * one more pixel on each side of the box there (a line of width 1, the
   * round brush of 12 pixels), which is not done here.
   *
   * Not measured: strokes of the Pencil and of the Brush, the Eraser, the
   * Airbrush, a text, the other shape tools, Flip/Rotate, a selected box that
   * was moved and a Fill of a part of the picture, whose Undo takes the shape
   * here inside the box of the pixels that differ; the margin of a rectangle
   * and of an ellipse on their other sides; one step that changes two places
   * far apart, whose box here spans both, so that the shape between them goes
   * as well; a step that Repeat or the loss of a step records once more after
   * Clear Image, which takes the whole shape here as Clear Image does; a step
   * that changed no pixel, which leaves the shape here; other widths of the
   * line and other brushes, and how far the box of a line reaches along it.
   */
  private getChangedBox(index: number): PixelBlock | undefined {
    const step = this.stack[index];
    const before = this.stack[index - 1];
    const { width, height } = step;
    if (
      step.changesAll ||
      before?.width !== width ||
      before.height !== height
    ) {
      return { x: 0, y: 0, width, height };
    }
    return getDifferenceBox(step.imageData, before.imageData);
  }

  /**
   * Returns the picture of the given step, a copy of its own if another step
   * holds the same pixels, see shareUnchanged(), so that what is written
   * into it changes no other step.
   */
  private ownPicture(index: number): ImageData {
    const step = this.stack[index];
    const isShared = this.stack.some(
      (other, otherIndex) =>
        otherIndex !== index && other.imageData === step.imageData,
    );
    if (isShared) {
      step.imageData = structuredClone(step.imageData);
    }
    return step.imageData;
  }

  /**
   * Returns the last step in place of the given entry if both hold the same
   * picture, so that the pixels are kept once.
   */
  private shareUnchanged(entry: CanvasHistoryEntry): CanvasHistoryEntry {
    const current = this.stack[this.stackPointer];
    if (!current || !isSamePicture(entry, current, current.imageData)) {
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
    this.hasBroughtBack = false;
    this.isAfterUndo = false;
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
   * history is at, as it shows: with the pixels of leavePixels() over it.
   */
  private isCurrentEntry(entry: CanvasHistoryEntry): boolean {
    if (this.stackPointer < 0) {
      return false;
    }

    // A release that leaves the picture as it shows records no step, see
    // commitIfChanged().
    const current = this.stack[this.stackPointer];
    const { leftPixels } = this;
    const shown =
      leftPixels && !leftPixels.isHidden
        ? withBlocks(current.imageData, leftPixels.blocks, leftPixels.value)
        : current.imageData;
    return isSamePicture(entry, current, shown);
  }

  /**
   * Puts back the picture of the step that the history is at. The pixels of
   * leavePixels() stay over it, unless the picture changes its size.
   *
   * Measured in Windows 95 Paint: Undo of an open polygon right after
   * Image > Attributes has changed the size of the picture takes back that
   * step as well, and the picture shows at its size before without the
   * sides. Not measured: Repeat, and other steps that change the size,
   * which do the same here.
   */
  private restoreEntry(): void {
    const { height, width, imageData } = this.stack[this.stackPointer];
    const { canvas, previewCanvas, context } = this.drawingContext;
    if (canvas && previewCanvas && context) {
      if (canvas.width !== width || canvas.height !== height) {
        this.leftPixels = undefined;
      }
      canvas.height = previewCanvas.height = height;
      canvas.width = previewCanvas.width = width;
      context.putImageData(imageData, 0, 0);
      if (this.leftPixels && !this.leftPixels.isHidden) {
        this.drawLeftPixels(this.leftPixels);
      }
    }

    this.updateElement();
  }

  /**
   * Puts back the picture of the last step where the given blocks lie: what
   * the screen shows without the pixels of leavePixels() there.
   */
  private takeOffScreen(blocks: PixelBlock[]): void {
    const current = this.stack[this.stackPointer];
    const { canvas, context } = this.drawingContext;
    if (!current || !context || !canvas) {
      return;
    }

    // Only the part of the picture around the blocks is read and written.
    const bounds = getBounds(blocks, canvas);
    if (!bounds) {
      return;
    }

    const { x: left, y: top, width, height } = bounds;
    const shown = context.getImageData(left, top, width, height);
    copyBlocks(current.imageData, shown, blocks, left, top);
    context.putImageData(shown, left, top);
    this.updateElement();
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
