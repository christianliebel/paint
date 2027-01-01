import { fileOpen } from 'browser-fs-access';
import { finishDrawing } from '../../helpers/finish-drawing';
import { getOpenFileTypes } from '../../helpers/image-formats';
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

    // The formats of the application's list, see IMAGE_FORMATS.
    const file = await fileOpen(getOpenFileTypes());

    await openDocument(file, file.handle, drawingContext);
  }
}
