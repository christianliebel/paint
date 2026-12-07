import { colorToRgb } from '../helpers/color-to-rgb';
import { floodFill } from '../helpers/flood-fill';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor, Tool } from '../models/tool';

/**
 * Measured in Windows 95 Paint: Fill With Color fills the area under the
 * pointer, see floodFill(), as soon as a button is pressed, in the color of
 * that button. Moving the pointer with the button held and releasing the
 * button do nothing.
 */
export class FillTool implements Tool {
  onPointerDown(
    x: number,
    y: number,
    { canvas, context }: DrawingContext,
    color: ToolColor,
  ): void {
    if (canvas && context) {
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      floodFill(imageData, x, y, colorToRgb(color.stroke.value));
      context.putImageData(imageData, 0, 0);
    }
  }
}
