import type { DrawingContext } from '../../models/drawing-context';
import { DrawOpaque } from './draw-opaque';

describe('DrawOpaque', () => {
  // Measured in Windows 95 Paint at True Color: the command ends the hiding
  // of the light pixels of a scaled selection, see chooseDrawOpaque().
  test('changes the option and ends the hiding of light pixels', () => {
    const drawingContext = {
      drawOpaque: false,
      selection: {
        x: 0,
        y: 0,
        width: 1,
        height: 1,
        leftOutLight: { secondary: '#ffffff', light: true },
      },
    } as unknown as DrawingContext;

    new DrawOpaque().execute(drawingContext);

    expect(drawingContext.drawOpaque).toBe(true);
    expect(drawingContext.selection?.leftOutLight).toBeUndefined();
  });
});
