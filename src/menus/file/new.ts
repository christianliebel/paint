import { DEFAULT_COLORS, DEFAULT_PALETTE } from '../../data/colors';
import { UNTITLED } from '../../data/untitled';
import { getCurrentContext } from '../../helpers/current-context';
import { cancelDrawing, finishDrawing } from '../../helpers/finish-drawing';
import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import { resetView } from '../../helpers/magnifier';
import { resizePicture } from '../../helpers/resize-picture';
import { getNewPictureSize } from '../../helpers/stored-canvas-size';
import { updateDocumentContext } from '../../helpers/update-document-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { ClearImageAction } from '../image/clear-image';

export class NewAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    try {
      // An open polygon belongs to the current picture, not to the new one.
      finishDrawing(drawingContext);
      await handleUnsavedChanges(drawingContext);
      // A shape that was started while the question was open is not kept.
      cancelDrawing(drawingContext);

      // The question may have been open for a while: the picture is
      // replaced in the drawing context of now, and the application hears
      // of all of it at the end.
      const current = getCurrentContext(drawingContext);
      // Measured in Windows 95 Paint: the new picture is filled with the
      // secondary color of before, and then the colors are black and white
      // (on a screen of True Color, with red and with 0AC81E, by Ctrl+N and
      // by the menu). After black and white, that color is a grey, and the
      // new picture is in colors. (On a screen of 256 colors, the grey
      // showed as the nearest color of the palette: 212 as C0C0C0, 159 as
      // 808080.)
      const background = current.colors.secondary;
      current.blackAndWhite = false;
      current.palette = [...DEFAULT_PALETTE];
      // Measured in Windows 95 Paint: Options > Edit Colors changes well 0
      // after File > New until a well is clicked, see getEditColorsRequest().
      current.selectedPaletteIndex = 0;
      current.colors = { ...DEFAULT_COLORS, secondary: background };
      resetView(current);
      // Measured in Windows 95 Paint: the new picture gets the size that was
      // remembered last, not the size of the picture that was open. The two
      // differ after a file was opened, after a skew, a rotation and a
      // paste that made the picture larger.
      const { width, height } = getNewPictureSize();
      resizePicture(current, width, height);
      current.history?.clear();
      new ClearImageAction().execute(current);
      current.colors = { ...DEFAULT_COLORS };
      current.document.dirty = false;
      updateDocumentContext(undefined, UNTITLED, current);
    } catch {
      // Silently catch any errors
    }
  }
}
