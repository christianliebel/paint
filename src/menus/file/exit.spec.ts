import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import type { DrawingContext } from '../../models/drawing-context';
import { ExitAction } from './exit';

jest.mock('../../helpers/handle-unsaved-changes', () => ({
  handleUnsavedChanges: jest.fn(),
}));

const handleUnsavedChangesMock = jest.mocked(handleUnsavedChanges);

describe('ExitAction', () => {
  let calls: string[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    calls = [];
    drawingContext = {
      document: { title: 'image.png', dirty: true },
      tool: {
        instance: {
          onFinish: () => {
            calls.push('finish');
            return true;
          },
          onCancel: () => {
            calls.push('cancel');
            return true;
          },
        },
      },
    } as unknown as DrawingContext;
    globalThis.window = {
      close: () => calls.push('close'),
    } as unknown as Window & typeof globalThis;

    handleUnsavedChangesMock.mockReset();
    handleUnsavedChangesMock.mockImplementation(async () => {
      calls.push('unsaved changes');
    });
  });

  // Measured in Windows 95: File > Exit asks whether to save and leaves an
  // open polygon as it is. Only when the application closes, the shape is
  // given up, so that the browser does not ask a second time.
  test('asks about unsaved changes before it discards an open shape', async () => {
    await new ExitAction().execute(drawingContext);

    expect(calls).toEqual(['unsaved changes', 'cancel', 'close']);
    expect(drawingContext.document.dirty).toBe(false);
  });

  test('keeps the document and an open shape when the user cancels', async () => {
    handleUnsavedChangesMock.mockRejectedValue(
      new Error('User cancelled operation.'),
    );

    await new ExitAction().execute(drawingContext);

    expect(calls).toEqual([]);
    expect(drawingContext.document.dirty).toBe(true);
  });
});
