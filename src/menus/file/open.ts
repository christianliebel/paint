import { fileOpen } from 'browser-fs-access';
import { openDocument } from '../../helpers/open-document';
import type { MenuAction } from '../../models/menu-action';
import type { DrawingContext } from '../../models/drawing-context';

export class OpenAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    const file = await fileOpen({
      extensions: ['.png'],
      description: 'PNG Files',
    });

    await openDocument(file, file.handle, drawingContext);
  }
}
