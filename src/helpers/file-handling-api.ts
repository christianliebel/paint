import type { DrawingContext } from '../models/drawing-context';
import { openDocument } from './open-document';

export function getLaunchImage(drawingContext: DrawingContext): void {
  if ('launchQueue' in window) {
    window.launchQueue.setConsumer(async (params) => {
      const [handle] = params.files;
      if (handle) {
        const file = await handle.getFile();
        await openDocument(file, handle, drawingContext);
      }
    });
  }
}
