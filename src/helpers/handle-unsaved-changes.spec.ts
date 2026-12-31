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

  // Measured in Windows 95: with a saved picture and an open polygon, Paint
  // exits without a question. The polygon is not part of the picture yet.
  test('does not ask when only a shape is still being drawn', async () => {
    drawingContext.document.dirty = false;
    drawingContext.tool.instance = { isDrawing: () => true };

    await handleUnsavedChanges(drawingContext);

    expect(showMessageBoxMock).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  test.each([
    ['changes that have not been saved', true, false, true],
    ['changes and a shape that is still being drawn', true, true, true],
    ['only a shape that is still being drawn', false, true, false],
    ['neither of them', false, false, false],
  ])('has unsaved changes with %s: %s', (_state, dirty, drawing, expected) => {
    drawingContext.document.dirty = dirty;
    drawingContext.tool.instance = { isDrawing: () => drawing };

    expect(hasUnsavedChanges(drawingContext)).toBe(expected);
  });

  // Measured in Windows 95: with a saved picture and a selected box that
  // has been moved, Paint asks whether to save.
  test('has unsaved changes with a selected box that has been moved', () => {
    drawingContext.document.dirty = false;
    drawingContext.selection = { x: 0, y: 0, width: 1, height: 1 };
    expect(hasUnsavedChanges(drawingContext)).toBe(false);

    drawingContext.selection.pixels = {} as ImageData;
    expect(hasUnsavedChanges(drawingContext)).toBe(true);
  });

  // The browser closes a tab without drawing the text into the picture.
  test.each([
    ['typed text', true, true],
    ['no typed text', false, false],
  ])(
    'has unsaved changes with an open box for a text holding %s: %s',
    (_text, holdsTypedText, expected) => {
      drawingContext.document.dirty = false;
      drawingContext.element = { holdsTypedText } as never;

      expect(hasUnsavedChanges(drawingContext)).toBe(expected);
    },
  );

  // File > Exit has asked the user already when it closes the window.
  test('has nothing left to ask about while the application closes', () => {
    drawingContext.document.closing = true;

    expect(hasUnsavedChanges(drawingContext)).toBe(false);
  });

  test('has nothing left to ask about typed text while the application closes', () => {
    drawingContext.document.closing = true;
    drawingContext.element = { holdsTypedText: true } as never;

    expect(hasUnsavedChanges(drawingContext)).toBe(false);
  });

  test('asks whether to save the changes to the document', async () => {
    showMessageBoxMock.mockResolvedValue('no');

    await handleUnsavedChanges(drawingContext);

    expect(showMessageBoxMock).toHaveBeenCalledWith(
      drawingContext.element,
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

  test.each([
    ['Yes', 'yes', ['before save', 'save']],
    ['No', 'no', []],
  ] as const)(
    'calls the given function before the save for %s only',
    async (_, answer, expected) => {
      const calls: string[] = [];
      save.mockImplementation(async () => calls.push('save'));
      showMessageBoxMock.mockResolvedValue(answer);

      await handleUnsavedChanges(drawingContext, () =>
        calls.push('before save'),
      );

      expect(calls).toEqual(expected);
    },
  );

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
