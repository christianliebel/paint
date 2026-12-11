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
  /**
   * Whether the browser lets the script close the window.
   */
  let canClose: boolean;

  beforeEach(() => {
    calls = [];
    canClose = true;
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
    const fakeWindow = {
      closed: false,
      close: () => {
        calls.push(`close while closing: ${drawingContext.document.closing}`);
        fakeWindow.closed = canClose;
      },
    };
    globalThis.window = fakeWindow as unknown as Window & typeof globalThis;

    handleUnsavedChangesMock.mockReset();
    handleUnsavedChangesMock.mockImplementation(async () => {
      calls.push('unsaved changes');
    });
  });

  // Measured in Windows 95 Paint: a text that is being typed is drawn
  // before the question is asked.
  test('ends a text that is being typed before it asks', async () => {
    drawingContext.element = {
      endText: () => calls.push('end text'),
    } as unknown as DrawingContext['element'];

    await new ExitAction().execute(drawingContext);

    expect(calls.slice(0, 2)).toEqual(['end text', 'unsaved changes']);
  });

  // Measured in Windows 95: File > Exit asks whether to save and leaves an
  // open polygon as it is. The browser is told not to ask a second time
  // while the window closes.
  test('asks about unsaved changes and then closes the window', async () => {
    await new ExitAction().execute(drawingContext);

    expect(calls).toEqual(['unsaved changes', 'close while closing: true']);
    expect(drawingContext.document.closing).toBe(true);
  });

  // Measured in Windows 95: the box is part of the picture when the question
  // is asked, and it stays there if the answer is Cancel.
  test('lets go of a selected box that has been moved before it asks', async () => {
    drawingContext.selection = {
      x: 0,
      y: 0,
      width: 1,
      height: 1,
      pixels: {} as ImageData,
    };
    drawingContext.history = {
      commit: () => calls.push('step'),
    } as unknown as DrawingContext['history'];

    await new ExitAction().execute(drawingContext);

    expect(calls.slice(0, 3)).toEqual(['finish', 'step', 'unsaved changes']);
  });

  // A browser only lets a script close some windows. Paint then stays open
  // and must not have given up anything.
  test('keeps the changes and an open shape if the window stays open', async () => {
    canClose = false;

    await new ExitAction().execute(drawingContext);

    expect(calls).toEqual(['unsaved changes', 'close while closing: true']);
    expect(drawingContext.document.closing).toBe(false);
    expect(drawingContext.document.dirty).toBe(true);
  });

  test('keeps the document and an open shape when the user cancels', async () => {
    handleUnsavedChangesMock.mockRejectedValue(
      new Error('User cancelled operation.'),
    );

    await new ExitAction().execute(drawingContext);

    expect(calls).toEqual([]);
    expect(drawingContext.document.dirty).toBe(true);
    expect(drawingContext.document.closing).toBeFalsy();
  });
});
