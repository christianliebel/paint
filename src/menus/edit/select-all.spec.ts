import type { DrawingContext } from '../../models/drawing-context';
import type { ToolDefinition } from '../../models/tool-definition';
import { PENCIL, RECTANGLE, SELECT, TEXT } from '../../tools/all';
import { SelectAllAction } from './select-all';

/**
 * A picture of 40 by 30 pixels with the given tool chosen, and what has
 * happened to it: "update" when the application hears of a change.
 */
function createContext(tool: ToolDefinition): {
  calls: string[];
  drawingContext: DrawingContext;
} {
  const calls: string[] = [];
  const drawingContext = {
    canvas: { width: 40, height: 30 },
    tool,
    previousEditingTool: RECTANGLE,
    selection: null,
    text: { active: true, showToolbar: true },
    view: { textToolbar: true },
    element: {
      getRootNode: () => ({}),
      dispatchEvent: () => {
        calls.push('update');
        return true;
      },
    },
  } as unknown as DrawingContext;
  return { calls, drawingContext };
}

describe('SelectAllAction', () => {
  const action = new SelectAllAction();

  test('selects the whole picture', () => {
    const { calls, drawingContext } = createContext(SELECT);

    action.execute(drawingContext);

    expect(drawingContext.selection).toEqual({
      x: 0,
      y: 0,
      width: 40,
      height: 30,
    });
    expect(calls).toContain('update');
  });

  // Measured in Windows 95 with the Pencil chosen.
  test('takes the Select tool', () => {
    const { drawingContext } = createContext(PENCIL);

    action.execute(drawingContext);

    expect(drawingContext.tool).toBe(SELECT);
  });

  // As when the Select tool is chosen in the tool box.
  test('lets the tool finish its shape first', () => {
    const onFinish = jest.fn(() => false);
    const { calls, drawingContext } = createContext({
      ...PENCIL,
      instance: { onFinish },
    });

    action.execute(drawingContext);

    expect(onFinish).toHaveBeenCalledTimes(1);
    // The tool has finished before the application hears of the new tool.
    expect(calls).toEqual(['update']);
  });

  test('ends a text that is being typed', () => {
    const { drawingContext } = createContext(TEXT);

    action.execute(drawingContext);

    expect(drawingContext.text.active).toBe(false);
    expect(drawingContext.view.textToolbar).toBe(false);
  });

  // Pick Color and the Magnifier go back to that tool.
  test.each<[string, ToolDefinition, ToolDefinition]>([
    ['remembers a drawing tool', PENCIL, PENCIL],
    ['does not remember the Text tool', TEXT, RECTANGLE],
  ])('%s as the tool before', (_case, tool, remembered) => {
    const { drawingContext } = createContext(tool);

    action.execute(drawingContext);

    expect(drawingContext.previousEditingTool).toBe(remembered);
  });

  test('does nothing without a picture', () => {
    const { calls, drawingContext } = createContext(PENCIL);
    drawingContext.canvas = null;

    action.execute(drawingContext);

    expect(drawingContext.selection).toBeNull();
    expect(calls).toEqual([]);
  });
});
