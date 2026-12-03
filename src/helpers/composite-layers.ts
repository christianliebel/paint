import type { DrawingContext } from '../models/drawing-context';

export function compositeLayers(drawingContext: DrawingContext): void {
  const { canvas, compositeContext, layers } = drawingContext;
  if (!canvas || !compositeContext || !layers) {
    return;
  }

  compositeContext.save();
  compositeContext.setTransform(1, 0, 0, 1, 0, 0);
  compositeContext.globalCompositeOperation = 'source-over';
  compositeContext.globalAlpha = 1;
  compositeContext.clearRect(0, 0, canvas.width, canvas.height);

  for (const layer of layers) {
    if (layer.visible) {
      compositeContext.globalAlpha = layer.opacity;
      compositeContext.drawImage(layer.canvas, 0, 0);
    }
  }

  compositeContext.restore();
}
