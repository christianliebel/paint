import { toBlob } from '../../helpers/to-blob';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class SendAction implements MenuAction {
  private readonly fakePng = this.getFileFromPngBlob(new Blob(), 'fake.png');

  canExecute(): boolean {
    return (
      !!navigator.canShare && navigator.canShare({ files: [this.fakePng] })
    );
  }

  async execute(drawingContext: DrawingContext): Promise<void> {
    const { canvas, document } = drawingContext;
    if (canvas) {
      // A shape that is still being drawn stays as it is and is not sent: it
      // is not part of the picture yet. Measured in Windows 95 up to the point
      // where the mail program asks for a profile: File > Send neither closes
      // an open polygon nor discards an unfinished curve.
      const blob = await toBlob(canvas);
      await navigator.share({
        files: [this.getFileFromPngBlob(blob, `${document.title}.png`)],
        title: document.title,
      });
    }
  }

  getFileFromPngBlob(blob: Blob, title: string): File {
    return new File([blob], title, { type: 'image/png' });
  }
}
