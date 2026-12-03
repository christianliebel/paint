import type { DrawingLayer } from '../models/layer';

let nextLayerId = 0;

export function createLayer(
  name: string,
  width: number,
  height: number,
  id = `layer-${++nextLayerId}`,
): DrawingLayer {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Could not create a drawing layer context.');
  }

  return { id, name, visible: true, opacity: 1, canvas, context };
}
