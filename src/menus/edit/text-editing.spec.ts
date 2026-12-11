import { setTextEditing, type TextEditing } from '../../helpers/text-editing';
import type { History } from '../../helpers/history';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuAction } from '../../models/menu-action';
import { ClearImageAction } from '../image/clear-image';
import { ClearSelectionAction } from './clear-selection';
import { CopyAction } from './copy';
import { CutAction } from './cut';
import { PasteAction } from './paste';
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
  };
  setTextEditing(editing);
  const history = { undo: jest.fn(), redo: jest.fn() };
  const drawingContext = {
    text: { active: true },
    tool: {},
    history: { ...history, canUndo: () => true, canRedo: () => true },
  } as unknown as DrawingContext;
  return { editing, drawingContext, history };
}

afterEach(() => setTextEditing(undefined));

describe('the Edit menu with a box for a text open', () => {
  // Measured in Windows 95 Paint, `more2/e-12-editmenu`: they act on the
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

  // Measured in Windows 95 Paint, `more2/e-11-menus`: Cut, Copy and Clear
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
