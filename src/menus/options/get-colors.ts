import { fileOpen } from 'browser-fs-access';
import { showMessageBox } from '../../helpers/message-box';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';

export class GetColorsAction implements MenuAction {
  async execute(drawingContext: DrawingContext): Promise<void> {
    try {
      const file = await fileOpen({
        extensions: ['.pal'],
        description: 'Palette',
      });
      await this.updateContextFromFile(file, drawingContext);
    } catch {
      // silently catch any errors
    }
  }

  private async updateContextFromFile(
    file: File,
    drawingContext: DrawingContext,
  ): Promise<void> {
    try {
      const buffer = await file.arrayBuffer();
      // Measured in Windows 95 Paint: the file holds the 28 colors of the
      // color box in the order of its wells, the upper row from the left,
      // then the lower row, and Get Colors puts each into its well. The
      // application's own rule: a file with fewer colors leaves the other
      // wells as they are, and colors beyond the wells are left out.
      const { palette } = drawingContext;
      this.readPalette(buffer)
        .slice(0, palette.length)
        .forEach((color, index) => (palette[index] = color));
      updateContext(drawingContext.element);
    } catch {
      await showMessageBox(
        drawingContext.element,
        `${file.name}\nPaint cannot open this file.\nThe file is not in the correct format.`,
        'warning',
        'Paint',
      );
    }
  }

  private readPalette(buffer: ArrayBuffer): string[] {
    const dataView = new DataView(buffer);
    const textDecoder = new TextDecoder();

    // RIFF header
    const header = textDecoder.decode(buffer.slice(0, 4));
    if (header !== 'RIFF') {
      throw new Error('Non-RIFF palettes are not supported.');
    }

    // PAL form type
    const formType = textDecoder.decode(buffer.slice(8, 12));
    if (formType !== 'PAL ') {
      throw new Error('Only PAL form types are supported.');
    }

    // Data chunk
    const chunkType = textDecoder.decode(buffer.slice(12, 16));
    if (chunkType !== 'data') {
      throw new Error('Expected a data chunk.');
    }

    // LOGPALETTE
    const palette: string[] = [];
    const count = dataView.getUint16(22, true);
    for (let i = 0; i < count; i++) {
      const offset = 24 + i * 4;

      // PALETTEENTRY
      const r = dataView.getUint8(offset); // peRed
      const g = dataView.getUint8(offset + 1); // peGreen
      const b = dataView.getUint8(offset + 2); // peBlue
      // peFlags skipped

      palette.push(`rgb(${r} ${g} ${b})`);
    }

    return palette;
  }
}
