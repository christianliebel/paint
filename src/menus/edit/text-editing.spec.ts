import { setTextEditing, type TextEditing } from '../../helpers/text-editing';
import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { ClearImageAction } from '../image/clear-image';
import { CustomAction } from '../view/custom';
import { ViewBitmapAction } from '../view/view-bitmap';
import { ClearSelectionAction } from './clear-selection';
import { CopyAction } from './copy';
import { CutAction } from './cut';
import { PasteAction } from './paste';
import { PasteFromAction } from './paste-from';
import { RedoAction } from './redo';
import { SelectAllAction } from './select-all';
import { UndoAction } from './undo';

/**
 * Returns a box for a text whose commands are noted, and a drawing context
 * in which it is open, with a picture that has a step to undo and to redo.
 */
function openBox(hasSelection: boolean): {
  editing: jest.Mocked<TextEditing>;
  drawingContext: DrawingContext;
  history: jest.Mocked<Pick<History, 'undo' | 'redo'>>;
} {
  const editing = {
    hasSelection: jest.fn(() => hasSelection),
    undo: jest.fn(),
    cut: jest.fn(async () => undefined),
    copy: jest.fn(async () => undefined),
    paste: jest.fn(async () => undefined),
    clearSelection: jest.fn(),
    selectAll: jest.fn(),
    releaseKeys: jest.fn(),
    selectAllWithoutKeys: jest.fn(),
    keepsShortcuts: jest.fn(() => false),
    takeKeysToFontsWindow: jest.fn(),
  };
  // The canvas of an application of its own: the box belongs to it.
  const element = { localName: 'paint-app', isConnected: true } as HTMLElement;
  setTextEditing(element, editing);
  const history = { undo: jest.fn(), redo: jest.fn() };
  const drawingContext = {
    element,
    text: { active: true },
    tool: {},
    history: { ...history, canUndo: () => true, canRedo: () => true },
  } as unknown as DrawingContext;
  return { editing, drawingContext, history };
}

jest.mock('browser-fs-access', () => ({
  fileOpen: jest.fn(async () => {
    throw new DOMException('The user aborted a request.', 'AbortError');
  }),
}));
jest.mock('../../helpers/dialog', () => ({
  ...jest.requireActual('../../helpers/dialog'),
  showDialog: jest.fn(async () => undefined),
}));

describe('the Edit menu with a box for a text open', () => {
  // Measured in Windows 95 Paint: they act on the
  // text like their keys, and the picture stays as it is.
  test.each<[string, MenuAction, keyof TextEditing]>([
    ['Undo', new UndoAction(), 'undo'],
    ['Cut', new CutAction(), 'cut'],
    ['Copy', new CopyAction(), 'copy'],
    ['Paste', new PasteAction(), 'paste'],
    ['Clear Selection', new ClearSelectionAction(), 'clearSelection'],
    ['Select All', new SelectAllAction(), 'selectAll'],
  ])('%s acts on the text', async (_name, action, command) => {
    const { editing, drawingContext, history } = openBox(true);

    await action.execute(drawingContext);

    expect(editing[command]).toHaveBeenCalledTimes(1);
    expect(history.undo).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: Cut, Copy and Clear
  // Selection are grey without selected text; Undo, Paste and Select All
  // are enabled; Repeat and Clear Image are grey.
  test.each<[string, MenuAction, boolean, boolean]>([
    ['Cut', new CutAction(), false, true],
    ['Copy', new CopyAction(), false, true],
    ['Clear Selection', new ClearSelectionAction(), false, true],
    ['Undo', new UndoAction(), true, true],
    ['Repeat', new RedoAction(), false, false],
    ['Clear Image', new ClearImageAction(), false, false],
  ])(
    '%s can be chosen: %s without selected text, %s with it',
    (_name, action, without, withSelection) => {
      expect(action.canExecute?.(openBox(false).drawingContext)).toBe(without);
      expect(action.canExecute?.(openBox(true).drawingContext)).toBe(
        withSelection,
      );
    },
  );

  test('leaves the commands to the picture once the box is closed', () => {
    const { editing, drawingContext, history } = openBox(true);
    drawingContext.text.active = false;

    new UndoAction().execute(drawingContext);

    expect(editing.undo).not.toHaveBeenCalled();
    expect(history.undo).toHaveBeenCalledTimes(1);
  });
});

describe('the box for a text without the keys', () => {
  // Measured in Windows 95 Paint: after the dialog was cancelled, the box
  // no longer took the keys; Paint's shortcuts still acted on it, after
  // Custom Zoom, Paste From and View Bitmap alike.
  test('loses the keys when Paste From is cancelled', async () => {
    const { editing, drawingContext } = openBox(false);

    await expect(
      new PasteFromAction().execute(drawingContext),
    ).rejects.toThrow();

    expect(editing.releaseKeys).toHaveBeenCalledTimes(1);
  });

  test('loses the keys when Custom Zoom is cancelled', async () => {
    const { editing, drawingContext } = openBox(false);

    await new CustomAction().execute(drawingContext);

    expect(editing.releaseKeys).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint.
  test('loses the keys when View Bitmap shows the picture', async () => {
    const { editing, drawingContext } = openBox(false);
    const requestFullscreen = jest.fn(async () => undefined);
    drawingContext.canvas = {
      requestFullscreen,
    } as unknown as HTMLCanvasElement;

    await new ViewBitmapAction().execute(drawingContext);

    expect(editing.releaseKeys).toHaveBeenCalledTimes(1);
    expect(requestFullscreen).toHaveBeenCalledTimes(1);
  });
});
