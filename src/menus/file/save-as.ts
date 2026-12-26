import { fileSave } from 'browser-fs-access';
import { finishDrawing } from '../../helpers/finish-drawing';
import { getPngFileName } from '../../helpers/png-file-name';
import { savePicture } from '../../helpers/save-picture';
import { updateDocumentContext } from '../../helpers/update-document-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class SaveAsAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    if (!drawingContext.canvas) {
      return;
    }

    // A shape that is still being drawn is saved with the picture.
    finishDrawing(drawingContext);

    // File > New or File > Open may put another picture in the document's
    // place while the file is being written: that picture is not the file.
    const { document } = drawingContext;
    const generation = document.generation;
    const file = await savePicture(
      drawingContext,
      drawingContext.canvas,
      (blob) =>
        fileSave(blob, {
          fileName: getPngFileName(drawingContext.document.title),
          extensions: ['.png'],
          description: 'PNG files',
        }),
    );

    if (file && document.generation === generation) {
      updateDocumentContext(file, file.name, drawingContext);
    }
  }
}
