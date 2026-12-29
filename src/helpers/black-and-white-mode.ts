import { DEFAULT_COLORS, DEFAULT_PALETTE } from '../data/colors';
import type { DrawingContext } from '../models/drawing-context';
import {
  BLACK_AND_WHITE_PALETTE,
  convertToBlackAndWhite,
  getBlackAndWhitePalette,
  getBlackOrWhite,
} from './black-and-white';

/**
 * Converts the picture to black and white and makes the colors black and
 * white.
 *
 * Measured in Windows 95 Paint: the conversion cannot be undone, and it
 * leaves nothing to undo: Ctrl+Z afterwards neither brought the colors back
 * nor took back a rectangle drawn before, and Ctrl+Y changed nothing. A
 * selection that floated was let go and converted with the picture.
 */
export function turnBlackAndWhite(drawingContext: DrawingContext): void {
  const { canvas, context, history, colors, palette } = drawingContext;
  if (!canvas || !context) {
    return;
  }

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  convertToBlackAndWhite(pixels.data);
  context.putImageData(pixels, 0, 0);

  drawingContext.blackAndWhite = true;
  drawingContext.palette = getBlackAndWhitePalette(palette);
  drawingContext.colors = {
    primary: getBlackOrWhite(colors.primary),
    secondary: getBlackOrWhite(colors.secondary),
  };
  drawingContext.document.dirty = true;
  history?.clear();
  history?.commit();
}

/**
 * Gives the color box its colors back. The picture stays as it is.
 *
 * Measured in Windows 95 Paint: Colors chosen in Image > Attributes asks
 * nothing, gives the color box its 28 colors and leaves the picture black
 * and white; the primary and the secondary color stay the greys they were
 * (the greys 46 and 182 chosen before). Measured, not built: Windows 95
 * records a step for it, as the first Ctrl+Z after Colors changed nothing
 * that showed and the second took back a line drawn before (one reading);
 * here it is no step.
 */
export function turnColors(drawingContext: DrawingContext): void {
  drawingContext.blackAndWhite = false;
  drawingContext.palette = [...DEFAULT_PALETTE];
}

/**
 * Leaves black and white for a new picture or a file in colors, with the
 * colors black and white.
 *
 * Measured in Windows 95 Paint: after File > New and after File > Open of a
 * file in colors, the color box had its 28 colors, the primary color was
 * black and the secondary white.
 */
export function leaveBlackAndWhite(drawingContext: DrawingContext): void {
  turnColors(drawingContext);
  drawingContext.colors = { ...DEFAULT_COLORS };
}

/**
 * Turns black and white on for a file of one bit, without converting the
 * picture: it shows the file's own two colors.
 *
 * Measured in Windows 95 Paint: setup.bmp, whose two colors are blue and
 * black, opened in black and white and showed in blue and black; the
 * primary and the secondary color, red and yellow before, became black and
 * white (one reading), as here. Unlike Windows 95 Paint, which went on
 * showing what was drawn in white in the file's blue, the application
 * draws white.
 */
export function enterBlackAndWhite(drawingContext: DrawingContext): void {
  drawingContext.blackAndWhite = true;
  drawingContext.palette = [...BLACK_AND_WHITE_PALETTE];
  drawingContext.colors = { ...DEFAULT_COLORS };
}
