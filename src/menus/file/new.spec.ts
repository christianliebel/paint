import { handleUnsavedChanges } from '../../helpers/handle-unsaved-changes';
import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import { NewAction } from './new';

jest.mock('../../helpers/handle-unsaved-changes', () => ({
  handleUnsavedChanges: jest.fn(),
}));

const handleUnsavedChangesMock = jest.mocked(handleUnsavedChanges);

describe('NewAction', () => {
  let calls: string[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    calls = [];
    drawingContext = {
      document: { title: 'previous.png', dirty: true },
      history: {
        clear: () => calls.push('clear'),
        commit: () => calls.push('commit'),
      } as unknown as History,
      element: null,
      tool: {
        instance: {
          onFinish: () => {
            calls.push('finish');
            return true;
          },
          onCancel: () => {
            calls.push('cancel');
            return false;
          },
        },
      },
    } as unknown as DrawingContext;

    handleUnsavedChangesMock.mockReset();
    handleUnsavedChangesMock.mockImplementation(async () => {
      calls.push('unsaved changes');
    });
  });

  // Measured in Windows 95: File > New closes an open polygon in the current
  // picture and only then asks whether to save it.
  test('lets the tool finish its shape before the picture is replaced', async () => {
    await new NewAction().execute(drawingContext);

    // A shape that was started while the question was open is discarded.
    expect(calls.slice(0, 5)).toEqual([
      'finish',
      'commit',
      'unsaved changes',
      'cancel',
      'clear',
    ]);
  });

  test('starts an untitled document without unsaved changes', async () => {
    await new NewAction().execute(drawingContext);

    expect(drawingContext.document.title).toBe('untitled');
    expect(drawingContext.document.dirty).toBe(false);
  });

  // Measured in Windows 95 Paint: after File > New, the picture shows at its
  // normal size, and the frame of the Magnifier has the size of 400 % again.
  test('shows the new picture at its normal size', async () => {
    drawingContext.magnifierSize = 8;
    drawingContext.previousMagnifierSize = 2;

    await new NewAction().execute(drawingContext);

    expect(drawingContext.magnifierSize).toBe(1);
    expect(drawingContext.previousMagnifierSize).toBe(4);
  });

  test('keeps the document when the user cancels', async () => {
    handleUnsavedChangesMock.mockRejectedValue(
      new Error('User cancelled operation.'),
    );

    await new NewAction().execute(drawingContext);

    expect(drawingContext.document.title).toBe('previous.png');
    // The shape was finished nevertheless, as in Windows 95.
    expect(calls).toEqual(['finish', 'commit']);
  });
});
