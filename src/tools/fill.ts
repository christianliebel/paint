import { colorToRgb } from '../helpers/color-to-rgb';
import { getPixelColor } from '../helpers/black-and-white';
import { floodFill, floodFillWith } from '../helpers/flood-fill';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor, Tool } from '../models/tool';

/**
 * Measured in Windows 95 Paint: Fill With Color fills the area under the
 * pointer, see floodFill(), as soon as a button is pressed, in the color of
 * that button, in black and white with its pattern, see floodFillWith().
 * Moving the pointer with the button held and releasing the button do
 * nothing.
 */
export class FillTool implements Tool {
  onPointerDown(
    x: number,
    y: number,
    drawingContext: DrawingContext,
    color: ToolColor,
  ): void {
    const { canvas, context, blackAndWhite } = drawingContext;
    if (canvas && context) {
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      if (blackAndWhite) {
        const getColor = getPixelColor(color.stroke.value, drawingContext);
        floodFillWith(imageData, x, y, getColor);
      } else {
        floodFill(imageData, x, y, colorToRgb(color.stroke.value));
      }
      context.putImageData(imageData, 0, 0);
    }
  }
}
