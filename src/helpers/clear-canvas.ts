import type { DrawingContext } from '../models/drawing-context';

export function clearCanvas(
  { canvas, context, colors, history }: DrawingContext,
  commit = true,
): void {
  if (canvas && context && history) {
    context.fillStyle = colors.secondary;
    context.fillRect(0, 0, canvas.width, canvas.height);

    if (commit) {
      // Measured in Windows 95 Paint: the Undo of Clear Image repaints the
      // whole picture (2 of 2 each, off and over the picture), see
      // History.keepShownPixels(). Not measured: Clear Image that changed no
      // pixel, which does the same here.
      history.commit(undefined, true);
    }
  }
}
