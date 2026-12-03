import FloodFill from 'q-floodfill';
import { applyFillToLayer } from '../helpers/apply-fill-to-layer';
import type { DrawingContext } from '../models/drawing-context';
import type { ToolColor, Tool } from '../models/tool';

export class FillTool implements Tool {
  onPointerDown(
    x: number,
    y: number,
    { canvas, context, compositeContext, layers }: DrawingContext,
    color: ToolColor,
  ): void {
    if (canvas && context) {
      const sourceContext = layers ? compositeContext : context;
      if (!sourceContext) {
        return;
      }

      const source = sourceContext.getImageData(0, 0, canvas.width, canvas.height);
      const originalPixels = new Uint8ClampedArray(source.data);
      const floodFill = new FloodFill(
        source,
      );
      floodFill.fill(color.stroke.value, x, y, 0);

      if (!layers) {
        context.putImageData(floodFill.imageData, 0, 0);
        return;
      }

      const activeLayer = context.getImageData(
        0,
        0,
        canvas.width,
        canvas.height,
      );
      context.putImageData(
        applyFillToLayer(
          { ...source, data: originalPixels },
          floodFill.imageData,
          activeLayer,
        ),
        0,
        0,
      );
    }
  }
}
