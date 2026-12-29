import type { DrawingContext } from '../models/drawing-context';
import type { Box, Selection } from '../models/selection';
import { becomesWhite, getPatternLevel } from './black-and-white';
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

  selection.pixels = getShownPixels(drawingContext, selection);
  hideCopy(drawingContext);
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
 * Measured in Windows 95 Paint at True Color: a scaled selection draws only its
 * dark pixels, those with red + 2 green + blue below 508 (see becomesWhite()),
 * and leaves out every lighter one, so that the picture below shows there: a
 * stretched picture in colors loses its light parts. This is Windows 95 Paint's
 * own result, copied as it is. It holds for an area of the Free-Form Select
 * tool with either option and for a box with the transparent option, stretched
 * by a handle, by Image > Stretch/Skew and by the plus and the minus key, also
 * for a pasted box; a box with the opaque option draws every pixel. 507 is
 * drawn and 508 left out (red, blue, (100,150,100), (126,126,126), (255,0,252)
 * drawn; (127,127,127), (255,0,255), (130,130,130), (200,200,200), yellow and
 * white left out). The secondary color plays no part: a dark one is drawn too,
 * a light one left out like any light color, also black and yellow. The colors
 * count as they are when the selection is scaled: after Invert Colors, the
 * inverted ones. Read twice: an area stretched by a handle with either option
 * and with white, a dark or a light secondary color, and a box with white; read
 * once: a box with a dark and with a light secondary color, with black and with
 * yellow, an area with black and with yellow, an area and a box stretched by
 * Image > Stretch/Skew, a box scaled by the plus key once and twice and by the
 * minus key, an area scaled by the plus key, a pasted box, and an area flipped
 * or inverted before. The plus key on a box draws 507 and leaves out 508 (read
 * twice); the minus key on a box and on an area draws 507 and leaves out 510
 * (read twice each). Not measured: 508 for the minus key, which follows the
 * same rule here.
 *
 * Measured in Windows 95 Paint at True Color: the stretched pixels keep their
 * light colors; they are only hidden while the last that was done with the
 * selection is a scale or a flip after it, also a second stretch and one after
 * a move. Copy takes them. With the transparent option, the next press of the
 * left button inside of the selection ends the hiding, see
 * pressScaledSelection(): from then on only the secondary color is left out, as
 * for a moved box. They show as soon as the selection moves, and the copy that
 * a drag with Ctrl leaves and the trail of one with Shift have them; after a
 * press without a move they still do not show, but letting go of the selection,
 * also by Esc, draws them. A selection let go of without such a press, by a
 * click outside of it or by Esc, leaves them out, and so does Repeat after Undo
 * of the scale, which puts it down at once. Esc while the button is held takes
 * back the selection with its scale. Invert Colors ends the hiding, and so does
 * a turn by 90 degrees of a box, see InvertColorsAction and FlipRotateAction.
 * Changing the option ends it for good, see chooseDrawOpaque(). An area that
 * has the opaque option when it is scaled goes on hiding them through a press
 * without a move, moves, the trail of Shift, the copies of Ctrl and a second
 * stretch, and a paste of its copy draws them. Read twice: a move and let go by
 * a click outside or by Esc, the press without a move followed by Esc, Esc
 * while held, Undo and Repeat after the scale and after the let-go, and the
 * option changed; read once: the rest, and Invert Colors of an area and the
 * turn with the colors of the color box.
 *
 * Measured in Windows 95 Paint at True Color: a new scale hides the light
 * pixels again, whatever ended the hiding before: the option changed twice,
 * Invert Colors (the inverted colors count then), a turn by 90 degrees followed
 * by the plus key, a move; the click outside puts the selection down with them
 * left out (read twice each for the first three, once with red and once with
 * black as the secondary color, the move once). A box turned by 180 degrees
 * keeps them hidden, as after a flip; one turned by 270 degrees draws them, as
 * by 90 (read twice each). An area that had the opaque option when it was
 * scaled draws them once the option is changed to the transparent one and back
 * (read once). Undo and Repeat after the option was changed twice put the box
 * down with every pixel drawn (read once); whether Repeat repeats the stretch
 * or gives back the selection as it was when let go of is not known. With black
 * as the secondary color, a box whose hiding has ended leaves out black (read
 * once).
 *
 * Measured in Windows 95 Paint at True Color: an area turned by 90 degrees
 * keeps its light pixels hidden (read twice); whether its shape turns with its
 * pixels is not known. An area turned by 180 degrees keeps them hidden (read
 * twice). A flip and Stretch/Skew's stretch keep the hiding, its skew ends it
 * for a box and an area alike (read twice each); a press after a flip ends it
 * as after a stretch, a press after a skew changes nothing (read once each).
 * Esc on a stretched box puts it down with them left out, so that red or black
 * as the secondary color shows through where the hole is; Undo gives back the
 * picture before the selection; Invert Colors draws every inverted color, and
 * with black as the secondary color leaves out the inverted white (read once
 * each). A box with the opaque option draws them also after a change to the
 * transparent one (read once), and the option changed by the tool box ends the
 * hiding for a box put down at the click outside (read once). Measured in
 * Windows 95 Paint as well: an area turned by 270 degrees shows its dark
 * pixels only in the bottom rows of the turned box, as its shape is not turned
 * (read twice), see getTurnedAreaMask(). Not measured: the light pixels of
 * that area, the picture enlarged, the option changed by the tool box, after
 * which a box vanished at the click outside in one other reading, and pictures
 * in black and white, where a stretched area leaves out only its white pixels,
 * and with the transparent option the secondary color as well, and a box draws
 * its pixels as a moved box does.
 *
 * Measured in Windows 95 Paint: a stretched area draws its hidden pixels
 * again as soon as a secondary color is chosen, see chooseSecondaryColor(),
 * or the option is changed, also if that is undone, and after a skew,
 * until it is stretched once more. Choosing the option that is chosen
 * already and changing the primary color change nothing. Colors that are
 * inverted afterwards leave the shape as it is, and the pixels that were
 * white are drawn. These were read with white pixels and black or red
 * ones. For the option changed and for a skew, the lighter colors were
 * read as well, and a box with the transparent option: they follow white
 * (2 of 2 each). Not measured: the lighter colors and such a box when a
 * secondary color is chosen, which follow the same rules here.
 *
 * Measured in Windows 95 Paint: an area stretched vertically by Image >
 * Stretch/Skew draws its white pixels at once; the caller tells by the last
 * argument that no light pixels are left out. Not measured: its other
 * light colors, which are drawn too. A box stretched vertically leaves them
 * out, read once.
 *
 * Where the area was when it was lifted, the picture keeps the secondary
 * color of that moment: it is not filled again when the area is let go.
 *
 * Measured in Windows 95 Paint at True Color: a box in a picture in black
 * and white that is stretched by its handles takes its columns and rows by
 * the rules of a picture in black and white (20 and 37 pixels made 8, 15,
 * one pixel more or less and twice as large, both handles, 20 of 20), and
 * so does a box stretched by Image > Stretch/Skew (24 of 24, and seven
 * boxes in both rounds). Measured, not built: in a picture opened from a
 * file of one bit, a box stretched by Image > Stretch/Skew takes the rules
 * in colors (seven boxes, both rounds); here it takes those of black and
 * white. Not measured in black and white: a box stretched by the plus and
 * the minus key, an area of the Free-Form Select tool, a box
 * shrunk to a single column or row, and a box that is stretched a second
 * time; they take the same rules here. Not measured either: a box in a
 * picture that was put back into colors, which takes the rules in colors.
 */
export function stretchSelection(
  drawingContext: DrawingContext,
  { x, y, width, height }: Box,
  leftOut?: ScaledLeftOut,
): void {
  const { blackAndWhite, colors, context, selection } = drawingContext;
  const { area = true } = leftOut ?? {};
  if (!context || !selection) {
    return;
  }

  liftSelection(drawingContext, false);
  if (selection.pixels) {
    if (selection.path) {
      selection.path = stretchFreeFormPath(selection.path, { width, height });
      selection.mask = getPathMask(selection.path, width, height);
    }
    const leavesOut = selection.path ? area : !blackAndWhite;
    selection.leftOutLight = leavesOut
      ? { secondary: colors.secondary, light: !blackAndWhite }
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
 * Whether an area of the Free-Form Select tool leaves out its light pixels
 * when it is stretched, see stretchSelection(). It does unless told
 * otherwise.
 */
export interface ScaledLeftOut {
  area?: boolean;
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
 * Chooses the transparent or the opaque option.
 *
 * Measured in Windows 95 Paint at True Color: changing the option ends the
 * hiding of the light pixels of a scaled box or area for good, also when
 * it is changed back, see stretchSelection(); choosing the option that is
 * chosen already changes nothing (read once). Read twice each, by the
 * Options menu and by the tool box, for a box and an area with the
 * transparent option and a box with the opaque one.
 */
export function chooseDrawOpaque(
  drawingContext: DrawingContext,
  drawOpaque: boolean,
): void {
  if (drawingContext.drawOpaque === drawOpaque) {
    return;
  }

  drawingContext.drawOpaque = drawOpaque;
  if (drawingContext.selection) {
    drawingContext.selection.leftOutLight = undefined;
  }
  showCopy(drawingContext);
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
  showCopy(drawingContext);
}

/**
 * Shows the box's own copy of its pixels, see Selection.copy, over the
 * picture once the transparent option is chosen, or a secondary color while
 * it is chosen. The picture does not change, and nothing is recorded.
 *
 * Measured in Windows 95 Paint: the box keeps the pixels it held when it was
 * selected. Flip horizontal, Flip vertical, a rotation by 180 degrees and
 * Image > Invert Colors of a box only selected change the picture under it,
 * not that copy, also two of them one after the other (each read once).
 * Choosing the transparent option afterwards draws the copy over the
 * changed picture on the screen with the secondary color left out, so the
 * changed picture shows exactly where the copy has the secondary color:
 * with yellow, which the copy does not hold, all of the copy shows (seven
 * scenes once each, and three older ones); with white, its pixels that are
 * not white over the changed picture (fourteen readings, and one older
 * scene); with yellow and a yellow column in the copy, the changed picture
 * in that column (twice). The picture keeps the changed pixels: after Esc,
 * Select All, a scroll and a zoom change show them again, and so does a
 * paste (once each). The option and Esc are no steps: after Esc, the first
 * Undo gives back the picture before the command (once). Choosing opaque
 * and transparent again keeps the copy shown (once); a secondary color
 * chosen with the transparent option shows the copy as well (once). For an
 * area of the Free-Form Select tool, the copy shows only inside of the
 * area, the changed picture elsewhere in its box (after a flip and after
 * Invert Colors, once each). What shows is what Copy takes (once) and what
 * a drag with Ctrl lifts, while the picture where the box was keeps the
 * changed pixels (three times), see liftSelection().
 *
 * Measured in Windows 95 Paint, not built: after Esc the stale drawing stays
 * on the screen until the view is scrolled, zoomed or redrawn. Here the
 * changed picture shows at once. Not explained: after the drag with Ctrl
 * and the release, the first Undo gave the changed picture once and the
 * picture from the selection twice; here it gives the changed picture.
 * Measured in Windows 95 Paint, not explained: a drag without a key after
 * the option lifts what shows, and the place where the box was gets the
 * secondary color, as here; but with yellow, the first three Undo and the
 * first two Repeat showed the picture from the selection, and with white,
 * the first Undo showed the pixels that had shown, in place, the second
 * nothing that shows, the third the picture from the selection (once each,
 * read off the screen, which may have been stale). Here the first two
 * Undo give the changed picture and the third the picture from the
 * selection. Not measured: Cut after the option, which takes what shows
 * here; a drag with Shift after the option; Copy To, which takes what shows
 * as Copy does; Undo while the copy shows, which ends the box and shows
 * the picture before the command here; a press inside of the box while
 * the copy shows, which ends showing it and forgets it here, see
 * hideCopy(); a command of the Image menu other than those above while the
 * copy shows; choosing the option
 * after a command that has ended the showing of the copy, see hideCopy(),
 * which shows the copy again here; the same secondary color chosen again;
 * secondary colors other than white and yellow; the copy in black and
 * white; the thumbnail and View Bitmap, which show the picture here; an
 * area that reaches beyond the picture's edge after a flip, whose copy is
 * cut at the edge and does not show here.
 */
function showCopy(drawingContext: DrawingContext): void {
  const { drawOpaque, selection } = drawingContext;
  const copy = selection?.copy;
  if (drawOpaque || !selection || selection.pixels || !copy) {
    return;
  }

  const { width, height } = copy.pixels;
  const fits = width === selection.width && height === selection.height;
  if (!selection.mask || fits) {
    selection.showsCopy = true;
  }
}

/**
 * Ends the showing of the box's own copy over the picture, see showCopy(),
 * and forgets the copy if asked to.
 *
 * Measured in Windows 95 Paint: Flip horizontal, Flip vertical and Invert
 * Colors while the copy shows change the picture, not what shows, each as a
 * step of its own: the first Undo afterwards gives back the picture after
 * the first command, the second the picture before it (twice each for Flip
 * vertical and Invert Colors, once for a second Flip horizontal). A press
 * inside of the box that does not move it, with or without Shift, before the
 * transparent option is chosen, replaces the copy by the pixels of the
 * picture: the option then shows the changed picture (twice each). Not
 * measured: such a press while the copy shows, which ends showing it and
 * forgets it here; the rotations by 90 and 270 degrees, Stretch/Skew, the
 * plus and the minus key and a drag of a handle while the copy shows, which
 * lift what shows here.
 */
export function hideCopy(drawingContext: DrawingContext, forget = false): void {
  const { previewContext, selection } = drawingContext;
  if (!selection) {
    return;
  }

  if (selection.showsCopy) {
    selection.showsCopy = undefined;
    clearContext(previewContext);
  }
  if (forget) {
    selection.copy = undefined;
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
  const { drawOpaque, previewContext } = drawingContext;
  const selection = getShownBox(drawingContext.selection);
  if (!previewContext || !selection) {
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
  const isLeftOut = getLeftOutTest(selection, drawingContext, true);
  for (let index = 0; index < width * height; index++) {
    if (!isLeftOut(index)) {
      const start = 4 * index;
      shown.data.set(pixels.data.subarray(start, start + 4), start);
    }
  }
  previewContext.putImageData(shown, x, y);
}

/**
 * Returns the box that shows above the picture: one that floats, or the
 * copy of one only selected while it shows, see showCopy().
 */
function getShownBox(
  selection: Selection | null,
): (Selection & { pixels: ImageData }) | undefined {
  if (selection?.pixels) {
    // The test of the pixels left out keeps what it learns in the box.
    return selection as Selection & { pixels: ImageData };
  }
  return selection?.showsCopy && selection.copy
    ? { ...selection, ...selection.copy }
    : undefined;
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
 * itself does not reach (triangles and L shapes); see
 * FreeFormSelectTool for the sides outside of it. Every end takes the
 * same: a click away, the press of a new box, another tool, Esc, Esc
 * after Ctrl+C, Select All, which then takes everything when its own box
 * ends, Del, and Cut (2 of 2), whose sides elsewhere stay on the screen
 * only; a menu only opened and closed takes nothing. Only Del and Cut are
 * steps, and the Undo of Cut brings back none of the hole. Del fills the
 * box itself with the secondary colour, while the extra row shows the
 * picture as it is without the sides. Undo never brings that part back,
 * and neither does the Undo of Clear Image.
 * A box elsewhere leaves the sides, let go of by a click, Esc, a move or
 * another tool, and so does the tool only chosen (2 of 2 each), and so
 * does the press that starts a box.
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
 * paste (a pasted box dragged across the sides and cleared by Del, 2 of
 * 2). Here such a box takes nothing: the sides become part of the
 * picture where it is lifted and where it is let go of, see
 * SelectTool.getStepBox(). Measured in Windows 95 Paint as well: Del's
 * extra column over a side shows the picture without them, as the row
 * does, and a box that ends by Paste takes the sides inside of it and in
 * its extra column (2 of 2 each). Not measured: a box that ends by Open or
 * New, whose new picture has none.
 */
function endSelection(drawingContext: DrawingContext): void {
  const { selection } = drawingContext;
  hideCopy(drawingContext);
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
 * Returns the selected box as Copy and Copy To take it: with the pixels
 * that show while the box's own copy shows over the picture, see
 * showCopy().
 */
export function getCopiedSelection(
  drawingContext: DrawingContext,
): Selection | null {
  const { context, selection } = drawingContext;
  if (!context || !selection?.showsCopy) {
    return selection;
  }

  return { ...selection, pixels: getShownPixels(drawingContext, selection) };
}

/**
 * Returns the pixels of the picture in the selected box, with the box's
 * own copy drawn over them while it shows, see showCopy().
 */
function getShownPixels(
  drawingContext: DrawingContext,
  selection: Selection,
): ImageData {
  const { colors, context } = drawingContext;
  const pixels = takePixels(
    context as CanvasRenderingContext2D,
    selection,
    colors.secondary,
  );
  const shown = getShownBox(selection);
  if (!shown || selection.pixels) {
    return pixels;
  }

  const isLeftOut = getLeftOutTest(shown, drawingContext);
  const { width, height } = shown.pixels;
  for (let row = 0; row < height; row++) {
    const target = (shown.y - selection.y + row) * selection.width;
    for (let column = 0; column < width; column++) {
      const index = row * width + column;
      if (!isLeftOut(index)) {
        const at = 4 * (target + shown.x - selection.x + column);
        pixels.data.set(
          shown.pixels.data.subarray(4 * index, 4 * index + 4),
          at,
        );
      }
    }
  }
  return pixels;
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
  blackAndWhite,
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
  const isLeftOut = getLeftOutTest(selection, {
    blackAndWhite,
    colors,
    drawOpaque,
  });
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
  {
    blackAndWhite,
    colors: { secondary },
    drawOpaque,
  }: Pick<DrawingContext, 'blackAndWhite' | 'colors' | 'drawOpaque'>,
  isShown = false,
): (index: number) => boolean {
  const { pixels, mask } = selection;
  const isUnselected = (index: number): boolean => !!mask && !mask[index];
  if (!pixels) {
    return isUnselected;
  }

  const state = getLeftOutState(selection, secondary);
  if (state?.light && (isShown || !state.pressed)) {
    const isLight = getLightTest(pixels);
    return (index) => isUnselected(index) || isLight(4 * index);
  }

  const never = (): boolean => false;
  const hasSecondary = drawOpaque
    ? never
    : getTransparentTest(pixels, secondary, blackAndWhite);
  // Only an area in black and white has a state without light pixels.
  const isWhite =
    state?.light === false ? getColorTest(pixels, '#ffffff') : never;
  return (index) =>
    isUnselected(index) || hasSecondary(4 * index) || isWhite(4 * index);
}

/**
 * Returns a function that tells whether the pixel that begins at the given
 * index of the data is left out by the transparent option: one of the
 * secondary color.
 *
 * Measured in Windows 95 Paint, in black and white: with black as the
 * secondary color every pixel is left out, the white ones too, and with
 * any other well, white or a pattern, exactly the white pixels: with the
 * Select tool, the Free-Form Select tool and a pasted box, for white, black
 * and four patterns (wells 7, 9, 19 and 23). Not measured: a color typed
 * into Edit Colors whose pattern is black at every pixel, as black's is.
 */
function getTransparentTest(
  pixels: ImageData,
  secondary: string,
  blackAndWhite: boolean,
): (index: number) => boolean {
  if (!blackAndWhite) {
    return getColorTest(pixels, secondary);
  }

  return getPatternLevel(colorToRgb(secondary)) === 0
    ? () => true
    : getColorTest(pixels, '#ffffff');
}

/**
 * Returns what a stretched box or area leaves out, and ends that for good
 * once the secondary color is another one than when it was stretched, see
 * stretchSelection(): this covers a color that is changed in its place.
 * Choosing the option or a secondary color ends it by itself, see
 * chooseDrawOpaque() and chooseSecondaryColor().
 */
function getLeftOutState(
  selection: Selection,
  secondary: string,
): Selection['leftOutLight'] {
  const state = selection.leftOutLight;
  if (!state) {
    return undefined;
  }

  const now = colorToRgb(secondary);
  const then = colorToRgb(state.secondary);
  const isUnchanged = now.r === then.r && now.g === then.g && now.b === then.b;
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
