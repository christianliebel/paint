import { fileOpen } from 'browser-fs-access';
import { finishDrawing } from '../../helpers/finish-drawing';
import { openDocument } from '../../helpers/open-document';
import type { MenuAction } from '../../models/menu-action';
import type { DrawingContext } from '../../models/drawing-context';

export class OpenAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    // Measured in Windows 95: File > Open lets the tool finish its shape as
    // soon as it is chosen, so the shape stays finished if no file is picked.
    // An open polygon is closed, which is a change the user is asked to save
    // before the file replaces it. An unfinished curve is discarded.
    finishDrawing(drawingContext);

    const file = await fileOpen({
      extensions: ['.png'],
      description: 'PNG Files',
    });

    // An icon file or a cursor file is refused, see openDocument().
    await openDocument(file, file.handle, drawingContext, false, true);
  }
}
