import type { DrawingContext } from '../models/drawing-context';
import type { Box, Selection } from '../models/selection';
import { becomesWhite } from './black-and-white';
import { clearContext } from './clear-context';
import { colorToRgb } from './color-to-rgb';
import { getPathMask } from './free-form';
import { restoreStaleCopyPlace } from './stale-before';
import { stretchFreeFormPath, stretchPixels } from './stretch';

/**
 * What can be done with the selected box of the drawing context.
 *
 * Measured in Windows 95 Paint: a box that is moved is lifted off the
 * picture and floats above it until it is let go. Where it was, the picture
 * shows the secondary color. Letting go draws the box into the picture where
 * it lies; what lies outside of the picture is lost. With the transparent
 * option, the pixels of the box that have the secondary color are left out,
 * while it floats and when it is drawn: the option and the color count as
 * they are at that moment, not as they were when the box was lifted.
 *
 * The picture is not recorded as a step while the box floats. So the last
 * step is the picture before the box was lifted, and going back to it takes
 * back everything that was done with the box.
 *
 * Measured in Windows 95 Paint: an area selected with the Free-Form Select
 * tool is treated the same way, with its selected pixels in place of the
 * box, see the mask of the selection. Only they give way to the secondary
 * color, and only they are drawn where the area is let go.
 */

/**
 * Lifts the selected box off the picture, unless it floats already. The
 * picture keeps the pixels of the box if asked to: the box carries a copy
 * of them then. Otherwise they give way to the secondary color.
 */
export function liftSelection(
  drawingContext: DrawingContext,
  keepsPixels: boolean,
): void {
  const { context, selection, colors } = drawingContext;
  if (!context || !selection || selection.pixels) {
    return;
  }

  selection.pixels = takePixels(context, selection, colors.secondary);
  if (!keepsPixels) {
    fillSelection(context, selection, colors.secondary);
    const { x, y, width, height } = selection;
    selection.hole = { x, y, width, height };
    // Measured in Windows 95 Paint for a drag, see keepStaleHole(). Not
    // measured: a handle, read only for the box's own rectangle, and the
    // commands of the Image menu, which count as a lift here. Del and Cut
    // of a box only selected lift nothing here, nor do the plus and the
    // minus key and a drag with Ctrl, which keep the pixels.
    drawingContext.lastLift.box = selection.hole;
  }
}

/**
 * Stretches the selected box so that it becomes the given box, see
 * getStretchSources(). The box is lifted off the picture for that, unless
 * it floats already.
 *
 * Measured in Windows 95 Paint: the picture shows the secondary color where
 * the box was, as if it had been moved. A box that is stretched again is
 * stretched as it is then, not from the pixels that were selected.
 *
 * Measured in Windows 95 Paint: the box of an area of the Free-Form Select
 * tool is stretched like any other, but from then on the area is drawn
 * where its path, scaled with every stretch, selects pixels of the box (see
 * stretchFreeFormPath()). So the edge of a stretched area lies up to a few
 * pixels further in than the colors alone would put it. The pixels of the
 * box that were not selected have the secondary color of the moment the
 * area was lifted, see takePixels(): they show where the scaled path
 * reaches them, which it does when the box gets smaller. The plus and the
 * minus key stretch an area by the same rules, see scaleSelection().
 *
 * Measured in Windows 95 Paint at True Color: a scaled selection draws only
 * its dark pixels, those with red + 2 green + blue below 508 (see
 * becomesWhite()), and leaves out every lighter one, so that the picture
 * below shows there: a stretched picture in colors loses its light parts.
 * This is Windows 95 Paint's own result, copied as it is. It holds for an
 * area of the Free-Form Select tool with either option, stretched by a
 * handle, by Image > Stretch/Skew horizontally and by the plus key, and for
 * a box stretched by a handle with the transparent option; a box with the
 * opaque option draws every pixel. 507 is drawn and 508 left out (red,
 * blue, (100,150,100), (126,126,126), (255,0,252) drawn; (127,127,127),
 * (255,0,255), (130,130,130), (200,200,200), yellow and white left out).
 * The secondary color plays no part: with the transparent option a dark
 * secondary color is drawn too, a light one left out like any light color.
 * The colors count as they are when the selection is scaled: after Invert
 * Colors, the inverted ones. Read twice: an area stretched by a handle with
 * either option and with white, a dark or a light secondary color, and a
 * box with white; once: a box with a dark and with a light secondary
 * color, an area stretched by Image > Stretch/Skew, one scaled by the plus
 * key, and one flipped or inverted before. Not measured: the minus key, which an
 * area follows as the plus key here, and a box stretched by Image >
 * Stretch/Skew or by a key, which draws as a moved box does here: every
 * pixel, or with the transparent option all but those of the secondary
 * color.
 *
 * Measured in Windows 95 Paint at True Color: the stretched pixels keep
 * their light colors; they are only hidden while the stretch is the last
 * that was done with the selection, also a second stretch and one after a
 * move. Copy takes them. With the transparent option, the next press of
 * the left button inside of the selection ends the hiding, see
 * pressScaledSelection(): from then on only the secondary color is left
 * out, as for a moved box. They show as soon as the selection moves, and
 * the copy that a drag with Ctrl leaves and the trail of one with Shift
 * have them; after a press without a move they still do not show, but
 * letting go of the selection draws them. A selection let go of without
 * such a press, by a click outside of it or by Esc, leaves them out. With
 * the opaque option an area goes on hiding them through moves and the
 * copies of Ctrl. Read twice: a move and let go by a click outside or by
 * Esc; once: the press without a move, Ctrl, Shift, a move before the
 * stretch, a second stretch after a move, Copy, each with white as the
 * secondary color. Not measured: the opaque option with the press without
 * a move, with Shift, with a second stretch and with Copy, which go on
 * hiding them here, and other secondary colors.
 *
 * Measured in Windows 95 Paint: a stretched area draws its hidden pixels
 * again as soon as a secondary color is chosen, see chooseSecondaryColor(),
 * or the option is changed, also if that is undone, and after a skew,
 * until it is stretched once more. Choosing the option that is chosen
 * already and changing the primary color change nothing. Colors that are
 * inverted afterwards leave the shape as it is, and the pixels that were
 * white are drawn. These were read with white pixels and black or red
 * ones; that the lighter colors follow white is not measured, and neither
 * is a box with the transparent option, which follows the same rules here.
 *
 * Measured in Windows 95 Paint: an area stretched vertically by Image >
 * Stretch/Skew draws its white pixels at once; the caller tells by the last
 * argument that no light pixels are left out. Not measured: its other
 * light colors, which are drawn too.
 *
 * Where the area was when it was lifted, the picture keeps the secondary
 * color of that moment: it is not filled again when the area is let go.
 *
 * Measured in Windows 95 Paint at True Color: a box in a picture in black
 * and white that is stretched by its handles takes its columns and rows by
 * the rules of a picture in black and white (20 and 37 pixels made 8, 15,
 * one pixel more or less and twice as large, both handles, 20 of 20). Not
 * measured in black and white: a box stretched by Image > Stretch/Skew, by
 * the plus and the minus key, an area of the Free-Form Select tool, a box
 * shrunk to a single column or row, and a box that is stretched a second
 * time; they take the same rules here. Not measured either: a box in a
 * picture that was put back into colors, which takes the rules in colors.
 *
 * Not measured: an area whose colors were inverted after the stretch, for
 * the light pixels it has afterwards. They are left out here.
 *
 * Not measured for the light colors: pictures in black and white, a pasted
 * box, the picture enlarged, a flip after the stretch, and near the
 * threshold a stretch after a skew and one after a turn by 90 degrees (read
 * with black, red, blue, grey, yellow and white). A picture in black and white leaves
 * out only the white pixels of a stretched area here, and with the
 * transparent option the secondary color as well; a box there, and a
 * pasted box that floats since the paste, draw their pixels as a moved box
 * does.
 */
export function stretchSelection(
  drawingContext: DrawingContext,
  { x, y, width, height }: Box,
  leftOut?: ScaledLeftOut,
): void {
  const { blackAndWhite, colors, context, drawOpaque, selection } =
    drawingContext;
  const { area = true, box = true } = leftOut ?? {};
  if (!context || !selection) {
    return;
  }

  liftSelection(drawingContext, false);
  if (selection.pixels) {
    if (selection.path) {
      selection.path = stretchFreeFormPath(selection.path, { width, height });
      selection.mask = getPathMask(selection.path, width, height);
    }
    const leavesOut = selection.path
      ? area
      : box && !blackAndWhite && !selection.pasted;
    selection.leftOutLight = leavesOut
      ? { secondary: colors.secondary, drawOpaque, light: !blackAndWhite }
      : undefined;
    selection.pixels = stretchPixels(
      context,
      selection.pixels,
      width,
      height,
      blackAndWhite,
    );
    // A box whose pixels did not show shows them stretched.
    Object.assign(selection, { x, y, width, height, hidden: undefined });
  }
}

/**
 * Which selections leave out their light pixels when they are stretched,
 * see stretchSelection(): an area of the Free-Form Select tool and a box.
 * Both do unless told otherwise.
 */
export interface ScaledLeftOut {
  area?: boolean;
  box?: boolean;
}

/**
 * Ends the hiding of the light pixels of a scaled selection at a press of
 * the left button inside of it with the transparent option, see
 * stretchSelection(): they are drawn from then on, and shown once it moves,
 * see moveScaledSelection(). A picture in black and white keeps its rule.
 */
export function pressScaledSelection(
  selection: Selection,
  drawOpaque: boolean,
): void {
  const state = selection.leftOutLight;
  if (state?.light && !drawOpaque) {
    state.pressed = true;
  }
}

/**
 * Shows the light pixels of a scaled selection that a press has ended the
 * hiding of, as soon as it moves, see pressScaledSelection().
 */
export function moveScaledSelection(selection: Selection): void {
  if (selection.leftOutLight?.pressed) {
    selection.leftOutLight = undefined;
  }
}

/**
 * Makes the given color the secondary color.
 *
 * Measured in Windows 95 Paint: a stretched area that floats draws its white
 * pixels again as soon as a secondary color is chosen, also if it is the
 * color that was chosen before, see stretchSelection(). Not measured: its
 * other light pixels and a stretched box, which are drawn again too.
 */
export function chooseSecondaryColor(
  drawingContext: DrawingContext,
  color: string,
): void {
  drawingContext.colors.secondary = color;
  if (drawingContext.selection) {
    drawingContext.selection.leftOutLight = undefined;
  }
}

/**
 * Draws the floating box into the picture where it lies. The box goes on
 * floating.
 */
export function stampSelection(drawingContext: DrawingContext): void {
  drawSelection(drawingContext);
}

/**
 * Draws the floating box into the picture where it lies, as letting go of
 * it does, unless it has been emptied, see Selection.emptied.
 */
export function putDownSelection(drawingContext: DrawingContext): void {
  if (!drawingContext.selection?.emptied) {
    stampSelection(drawingContext);
  }
}

/**
 * Shows the floating box above the picture, in place of what was shown
 * there before. A box whose pixels are hidden shows nothing.
 */
export function showSelection(drawingContext: DrawingContext): void {
  const { colors, drawOpaque, previewContext, selection } = drawingContext;
  if (!previewContext || !selection?.pixels) {
    return;
  }

  clearContext(previewContext);
  const { x, y, pixels, mask } = selection;
  if (selection.hidden || selection.hiddenWhileHeld) {
    return;
  }

  if (drawOpaque && !mask) {
    previewContext.putImageData(pixels, x, y);
    return;
  }

  // Nothing is painted where a pixel is left out, so the picture shows
  // there. This happens with every move of the box: unlike drawing into the
  // picture, it must not read back what the canvas holds.
  const { width, height } = pixels;
  const shown = previewContext.createImageData(width, height);
  const isLeftOut = getLeftOutTest(
    selection,
    colors.secondary,
    drawOpaque,
    true,
  );
  for (let index = 0; index < width * height; index++) {
    if (!isLeftOut(index)) {
      const start = 4 * index;
      shown.data.set(pixels.data.subarray(start, start + 4), start);
    }
  }
  previewContext.putImageData(shown, x, y);
}

/**
 * Lets go of the selected box: a floating box becomes part of the picture
 * where it lies. Returns whether that has changed the picture, which is a
 * step for the caller to record.
 */
export function letGoOfSelection(drawingContext: DrawingContext): boolean {
  const { selection } = drawingContext;
  const isFloating = !!selection?.pixels;
  if (isFloating) {
    if (selection.copiedWithCtrl) {
      restoreStaleCopyPlace(drawingContext, selection);
    }
    putDownSelection(drawingContext);
    clearContext(drawingContext.previewContext);
  }
  endSelection(drawingContext);
  return isFloating;
}

/**
 * Lets go of the selected box and takes back everything that was done with
 * it since it was selected. Returns whether there was anything to take back.
 */
export function discardSelection(drawingContext: DrawingContext): boolean {
  const isFloating = !!drawingContext.selection?.pixels;
  if (isFloating) {
    clearContext(drawingContext.previewContext);
    drawingContext.history?.revert();
  }
  endSelection(drawingContext);
  return isFloating;
}

/**
 * Removes the selected box from the picture. A floating box just goes, as
 * it has left the picture already. Otherwise the secondary color takes the
 * place of its pixels.
 */
export function clearSelection(drawingContext: DrawingContext): void {
  const { context, colors, previewContext, selection } = drawingContext;
  if (!context || !selection) {
    return;
  }

  // The sides go first, so that the box is filled over what remains.
  endSelection(drawingContext);
  if (selection.pixels) {
    clearContext(previewContext);
  } else {
    // Windows 95 Paint fills the wrong pixels for an area of the Free-Form
    // Select tool while the picture is enlarged: the area with every
    // position multiplied by the magnification. The app fills the selected
    // pixels at every size.
    fillSelection(context, selection, colors.secondary);
  }
}

/**
 * Ends the selected box. A box that was only selected, not lifted, takes
 * the pixels that Undo of an open polygon left out of the picture where it
 * lies, see History.leaveOutPixels().
 *
 * Measured in Windows 95 Paint (every scene twice): when such a box ends,
 * the sides of the polygon lose the rectangle from its left and top edge
 * to one pixel beyond its right and bottom edge, whichever corner it was
 * dragged from (38 scenes): a box of x 180 to 240 takes x 200 to 241 of a
 * side from x 200, one ending at x 199 takes x 200, one ending at x 198
 * takes nothing, one starting at x 201 leaves x 200; rows alike, also at
 * line width 3. An area of the Free-Form Select tool takes its bounding
 * box and one more column and row in the same way, also where the area
 * itself does not reach (triangles and L shapes). Every end takes the
 * same: a click away, the press of a new box, another tool, Esc, Esc
 * after Ctrl+C, Select All, which then takes everything when its own box
 * ends, and Del; a menu only opened and closed takes nothing. Only Del is
 * a step: it fills the box itself with the secondary colour, while the
 * extra row shows the picture as it is without the sides. Undo
 * never brings that part back, and neither does the Undo of Clear Image.
 * A box elsewhere leaves the sides, and so does the press that starts a
 * box.
 *
 * Not rebuilt: after Esc, the screen of Windows 95 Paint keeps showing the
 * sides until that part is painted again, as when a menu opens; here they
 * go at once. Measured, not built: a box that was moved, copied with Ctrl
 * or pasted onto the sides takes, when it is put down, its place and one
 * column and row more, and while it is dragged the sides go inside the
 * rectangle spanning its old and new place, also where the box never lay
 * and under a transparent box; the first Undo afterwards brings back that
 * rectangle with the sides for a move, while the one column beyond the
 * box stays gone, only the box's place for a copy, and nothing for a
 * paste. Here such a box takes nothing. Measured in Windows 95 Paint as
 * well: Del's extra column over a side shows the picture without them, as
 * the row does, and a box that ends by Paste takes the sides inside of it
 * and in its extra column (2 of 2 each). Not measured: a box that
 * ends by Open or New, whose new picture has none.
 */
function endSelection(drawingContext: DrawingContext): void {
  const { selection } = drawingContext;
  if (selection && !selection.pixels) {
    const { x, y, width, height } = selection;
    drawingContext.history?.leaveOutPixels({
      x,
      y,
      width: width + 1,
      height: height + 1,
    });
  }
  drawingContext.selection = null;
}

/**
 * Returns the pixels of the selected box, whether it floats or not. Those
 * that are not selected have the secondary color, see takePixels().
 */
export function getSelectionPixels({
  colors,
  context,
  selection,
}: DrawingContext): ImageData | undefined {
  if (!context || !selection) {
    return undefined;
  }

  return selection.pixels ?? takePixels(context, selection, colors.secondary);
}

/**
 * Returns the pixels of the picture in the selected box. Those that are not
 * selected have the given secondary color.
 *
 * Measured in Windows 95 Paint: the pixels of the box of an area of the
 * Free-Form Select tool that are not selected have the secondary color of
 * the moment the area is lifted. That shows when the area is copied (lifted
 * with white and copied with red, they are white) and when it is stretched,
 * see stretchSelection().
 */
function takePixels(
  context: CanvasRenderingContext2D,
  { x, y, width, height, mask }: Selection,
  secondary: string,
): ImageData {
  const pixels = context.getImageData(x, y, width, height);
  if (mask) {
    const { r, g, b } = colorToRgb(secondary);
    mask.forEach((isSelected, index) => {
      if (!isSelected) {
        pixels.data.set([r, g, b, 255], 4 * index);
      }
    });
  }
  return pixels;
}

/**
 * Fills the selected pixels of the box with the given color.
 */
function fillSelection(
  context: CanvasRenderingContext2D,
  { x, y, width, height, mask }: Selection,
  color: string,
): void {
  context.fillStyle = color;
  if (!mask) {
    context.fillRect(x, y, width, height);
    return;
  }

  // Row by row, a run of selected pixels at a time.
  for (let row = 0; row < height; row++) {
    let column = 0;
    while (column < width) {
      const start = column;
      while (column < width && mask[row * width + column]) {
        column++;
      }
      if (column > start) {
        context.fillRect(x + start, y + row, column - start, 1);
      }
      column++;
    }
  }
}

/**
 * Draws the floating box into the picture where it lies, as far as it lies
 * inside of the picture.
 */
function drawSelection({
  colors,
  context: target,
  drawOpaque,
  selection,
}: DrawingContext): void {
  if (!target || !selection?.pixels) {
    return;
  }

  const { x, y, pixels, mask } = selection;
  if (drawOpaque && !mask) {
    target.putImageData(pixels, x, y);
    return;
  }

  const left = Math.max(0, x);
  const top = Math.max(0, y);
  const width = Math.min(target.canvas.width, x + pixels.width) - left;
  const height = Math.min(target.canvas.height, y + pixels.height) - top;
  if (width <= 0 || height <= 0) {
    return;
  }

  // The pixels that are left out keep what the target shows there, and so
  // do those that are not selected.
  const isLeftOut = getLeftOutTest(selection, colors.secondary, drawOpaque);
  const imageData = target.getImageData(left, top, width, height);
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const index = (top + row - y) * pixels.width + left + column - x;
      const source = 4 * index;
      if (!isLeftOut(index)) {
        imageData.data.set(
          pixels.data.subarray(source, source + 4),
          4 * (row * width + column),
        );
      }
    }
  }
  target.putImageData(imageData, left, top);
}

/**
 * Returns a function that tells whether the pixel of the floating box with
 * the given number (row by row) is left out where the box is shown or
 * drawn: a pixel that is not selected, one of the secondary color with the
 * transparent option, and a light one of a stretched box or area, see
 * stretchSelection(), which leaves the secondary color out of it. Where
 * the box is shown, the light pixels stay hidden after a press that has
 * ended their hiding until the box moves, see pressScaledSelection().
 */
function getLeftOutTest(
  selection: Selection,
  secondary: string,
  drawOpaque: boolean,
  isShown = false,
): (index: number) => boolean {
  const { pixels, mask } = selection;
  const isUnselected = (index: number): boolean => !!mask && !mask[index];
  if (!pixels) {
    return isUnselected;
  }

  const state = getLeftOutState(selection, secondary, drawOpaque);
  if (state?.light && (isShown || !state.pressed)) {
    const isLight = getLightTest(pixels);
    return (index) => isUnselected(index) || isLight(4 * index);
  }

  const never = (): boolean => false;
  const hasSecondary = drawOpaque ? never : getColorTest(pixels, secondary);
  // Only an area in black and white has a state without light pixels.
  const isWhite =
    state?.light === false ? getColorTest(pixels, '#ffffff') : never;
  return (index) =>
    isUnselected(index) || hasSecondary(4 * index) || isWhite(4 * index);
}

/**
 * Returns what a stretched box or area leaves out, and ends that for good
 * once the option or the secondary color is another one than when it was
 * stretched, see stretchSelection(). The canvas shows a floating box anew
 * with every such change, so none of them is missed. A secondary color that
 * is chosen ends it by itself, see chooseSecondaryColor().
 */
function getLeftOutState(
  selection: Selection,
  secondary: string,
  drawOpaque: boolean,
): Selection['leftOutLight'] {
  const state = selection.leftOutLight;
  if (!state) {
    return undefined;
  }

  const now = colorToRgb(secondary);
  const then = colorToRgb(state.secondary);
  const isUnchanged =
    state.drawOpaque === drawOpaque &&
    now.r === then.r &&
    now.g === then.g &&
    now.b === then.b;
  if (!isUnchanged) {
    selection.leftOutLight = undefined;
  }
  return isUnchanged ? state : undefined;
}

/**
 * Returns a function that tells whether the pixel that begins at the given
 * index of the data is light, see becomesWhite().
 */
function getLightTest({ data }: ImageData): (index: number) => boolean {
  return (index) =>
    becomesWhite({ r: data[index], g: data[index + 1], b: data[index + 2] });
}

/**
 * Returns a function that tells whether the pixel that begins at the given
 * index of the data has the given color.
 */
function getColorTest(
  { data }: ImageData,
  color: string,
): (index: number) => boolean {
  const { r, g, b } = colorToRgb(color);
  return (index) =>
    data[index] === r && data[index + 1] === g && data[index + 2] === b;
}
