import { createLayer } from './create-layer';
import { compositeLayers } from './composite-layers';
import { makeLineArtTransparent } from './transparent-line-art';
import type { DrawingContext } from '../models/drawing-context';

export function initializeColoringLayers(
  image: HTMLImageElement | ImageBitmap,
  drawingContext: DrawingContext,
): void {
  const { canvas, previewCanvas, compositeContext } = drawingContext;
  if (!canvas || !previewCanvas || !compositeContext) {
    return;
  }

  const { width, height } = image;
  canvas.width = previewCanvas.width = width;
  canvas.height = previewCanvas.height = height;

  const background = createLayer('Background', width, height);
  background.context.fillStyle = 'white';
  background.context.fillRect(0, 0, width, height);

  const color = createLayer('Color', width, height);
  const lineArt = createLayer('Line Art', width, height);
  lineArt.context.drawImage(image, 0, 0);
  const imageData = lineArt.context.getImageData(0, 0, width, height);
  makeLineArtTransparent(imageData.data);
  lineArt.context.putImageData(imageData, 0, 0);

  drawingContext.layers = [background, color, lineArt];
  drawingContext.activeLayerId = color.id;
  drawingContext.context = color.context;
  if (drawingContext.history) {
    drawingContext.history.resetToCurrent(drawingContext);
  } else {
    compositeLayers(drawingContext);
  }
}
