import type { DrawingContext } from '../models/drawing-context';
import { compositeLayers } from './composite-layers';

export function clearCanvas(
  drawingContext: DrawingContext,
  commit = true,
): void {
  const { canvas, context, colors, history, layers } = drawingContext;
  if (canvas && context && history) {
    if (layers) {
      for (const layer of layers) {
        layer.context.clearRect(0, 0, canvas.width, canvas.height);
      }
      const background = layers[0];
      if (background) {
        background.context.fillStyle = colors.secondary;
        background.context.fillRect(0, 0, canvas.width, canvas.height);
      }
      compositeLayers(drawingContext);
    } else {
      context.fillStyle = colors.secondary;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (commit) {
      history.commit();
    }
  }
}
