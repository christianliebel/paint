import { SaveAction } from '../menus/file/save';
import type { DrawingContext } from '../models/drawing-context';
import {
  handleUnsavedChanges,
  hasUnsavedChanges,
} from './handle-unsaved-changes';
import { showMessageBox } from './message-box';

jest.mock('../menus/file/save', () => ({ SaveAction: jest.fn() }));
jest.mock('./message-box', () => ({ showMessageBox: jest.fn() }));

const SaveActionMock = jest.mocked(SaveAction);
const showMessageBoxMock = jest.mocked(showMessageBox);

describe('handleUnsavedChanges', () => {
  let save: jest.Mock;
  let drawingContext: DrawingContext;

  beforeEach(() => {
    save = jest.fn();
    drawingContext = {
      document: { title: 'image.png', dirty: true },
      tool: {},
    } as DrawingContext;

    SaveActionMock.mockReset();
    SaveActionMock.mockImplementation(
      () => ({ execute: save }) as unknown as SaveAction,
    );
    showMessageBoxMock.mockReset();
  });

  test('does not ask when there are no unsaved changes', async () => {
    drawingContext.document.dirty = false;

    await handleUnsavedChanges(drawingContext);

    expect(showMessageBoxMock).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  // An open polygon is not part of the picture yet, but it would be lost.
  test('asks when a shape is still being drawn in a saved document', async () => {
    drawingContext.document.dirty = false;
    drawingContext.tool.instance = { isDrawing: () => true };
    showMessageBoxMock.mockResolvedValue('yes');

    await handleUnsavedChanges(drawingContext);

    expect(showMessageBoxMock).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(drawingContext);
  });

  test.each([
    ['changes that have not been saved', true, false, true],
    ['a shape that is still being drawn', false, true, true],
    ['neither of them', false, false, false],
  ])('has unsaved changes with %s: %s', (_state, dirty, drawing, expected) => {
    drawingContext.document.dirty = dirty;
    drawingContext.tool.instance = { isDrawing: () => drawing };

    expect(hasUnsavedChanges(drawingContext)).toBe(expected);
  });

  // File > Exit has asked the user already when it closes the window.
  test('has nothing left to ask about while the application closes', () => {
    drawingContext.tool.instance = { isDrawing: () => true };
    drawingContext.document.closing = true;

    expect(hasUnsavedChanges(drawingContext)).toBe(false);
  });

  test('asks whether to save the changes to the document', async () => {
    showMessageBoxMock.mockResolvedValue('no');

    await handleUnsavedChanges(drawingContext);

    expect(showMessageBoxMock).toHaveBeenCalledWith(
      'Save changes to image.png?',
      'warning',
      'Paint',
      'yes-no-cancel',
    );
  });

  test('saves the document when the user answers Yes', async () => {
    showMessageBoxMock.mockResolvedValue('yes');

    await handleUnsavedChanges(drawingContext);

    expect(save).toHaveBeenCalledWith(drawingContext);
  });

  test('continues without saving when the user answers No', async () => {
    showMessageBoxMock.mockResolvedValue('no');

    await handleUnsavedChanges(drawingContext);

    expect(save).not.toHaveBeenCalled();
  });

  test('rejects when the user cancels', async () => {
    showMessageBoxMock.mockResolvedValue('cancel');

    await expect(handleUnsavedChanges(drawingContext)).rejects.toThrow(
      'User cancelled operation.',
    );
    expect(save).not.toHaveBeenCalled();
  });

  // The close event of the title bar button carries no result.
  test.each([null, undefined])(
    'rejects when the prompt is closed via its title bar (%s)',
    async (result) => {
      showMessageBoxMock.mockResolvedValue(result as undefined);

      await expect(handleUnsavedChanges(drawingContext)).rejects.toThrow(
        'User cancelled operation.',
      );
      expect(save).not.toHaveBeenCalled();
    },
  );

  test('rejects when saving fails', async () => {
    showMessageBoxMock.mockResolvedValue('yes');
    save.mockRejectedValue(new Error('save failed'));

    await expect(handleUnsavedChanges(drawingContext)).rejects.toThrow(
      'save failed',
    );
  });
});
