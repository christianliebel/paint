import { showDialog } from '../../helpers/dialog';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { AttributesAction } from './attributes';
import { ClearImageAction } from './clear-image';
import { FlipRotateAction } from './flip-rotate';
import { InvertColorsAction } from './invert-image';

jest.mock('../../helpers/dialog', () => ({ showDialog: jest.fn() }));

// Measured in Windows 95: the commands of the Image menu close an open
// polygon first, even if their dialog is cancelled afterwards.
describe('the commands of the Image menu', () => {
  test.each<[string, MenuAction]>([
    ['Flip/Rotate', new FlipRotateAction()],
    ['Invert Colors', new InvertColorsAction()],
    ['Attributes', new AttributesAction()],
    ['Clear Image', new ClearImageAction()],
  ])('%s lets the tool finish its shape first', async (_command, action) => {
    const calls: string[] = [];
    // The dialogs of the commands are cancelled.
    jest.mocked(showDialog).mockImplementation(async () => {
      calls.push('dialog');
      return undefined;
    });
    const drawingContext = {
      tool: {
        instance: {
          onFinish: () => {
            calls.push('finish');
            return false;
          },
        },
      },
    } as unknown as DrawingContext;

    await action.execute(drawingContext);

    expect(calls[0]).toBe('finish');
  });
});
