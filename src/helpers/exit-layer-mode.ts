import type { DrawingContext } from '../models/drawing-context';

export function exitLayerMode(drawingContext: DrawingContext): void {
  drawingContext.layers = null;
  drawingContext.activeLayerId = null;
  if (drawingContext.compositeContext) {
    drawingContext.context = drawingContext.compositeContext;
  }
}
