import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import { PrintAction } from './print';

describe('PrintAction', () => {
  // Measured in Windows 95: File > Print closes an open polygon before it
  // shows its dialog.
  test('lets the tool finish its shape before the picture is printed', () => {
    const calls: string[] = [];
    const drawingContext = {
      tool: {
        instance: {
          onFinish: () => {
            calls.push('finish');
            return true;
          },
        },
      },
      history: { commit: () => calls.push('commit') } as unknown as History,
    } as unknown as DrawingContext;
    globalThis.window = {
      print: () => calls.push('print'),
    } as unknown as Window & typeof globalThis;

    new PrintAction().execute(drawingContext);

    expect(calls).toEqual(['finish', 'commit', 'print']);
  });
});
