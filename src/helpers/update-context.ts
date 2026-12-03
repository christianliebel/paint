import type { DrawingContext } from '../models/drawing-context';
import { compositeLayers } from './composite-layers';

export function updateContext(
  element: (HTMLElement & { drawingContext: DrawingContext }) | null,
  drawingContext = element?.drawingContext,
): void {
  if (drawingContext) {
    compositeLayers(drawingContext);
  }
  element?.dispatchEvent(
    new CustomEvent('drawing-context-changed', {
      detail: drawingContext ? { ...drawingContext } : undefined,
      bubbles: true,
      composed: true,
    }),
  );
}
