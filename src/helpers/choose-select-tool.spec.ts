import type { DrawingContext } from '../models/drawing-context';
import { BRUSH, FREE_FORM_SELECT, PENCIL, SELECT, TEXT } from '../tools/all';
import { chooseSelectTool } from './choose-select-tool';

jest.mock('./evaluate-text-toolbar-visibility');

function createContext(tool: DrawingContext['tool']): {
  forgetTool: jest.Mock;
  drawingContext: DrawingContext;
} {
  const forgetTool = jest.fn();
  const drawingContext = {
    tool,
    previousEditingTool: BRUSH,
    text: { active: true },
    element: { forgetTool },
  } as unknown as DrawingContext;
  return { forgetTool, drawingContext };
}

describe('chooseSelectTool', () => {
  // The canvas would tell the tool that was chosen to finish once more, and
  // the Free-Form Select tool would let go of what the command selects.
  test.each([
    ['the Free-Form Select tool', FREE_FORM_SELECT],
    ['the Pencil', PENCIL],
    ['the Text tool', TEXT],
  ])('takes the Select tool from %s, which the canvas forgets', (_, tool) => {
    const { forgetTool, drawingContext } = createContext(tool);

    chooseSelectTool(drawingContext);

    expect(drawingContext.tool).toBe(SELECT);
    expect(drawingContext.text.active).toBe(false);
    expect(forgetTool).toHaveBeenCalledTimes(1);
  });

  test('leaves the Select tool to the canvas if it is chosen already', () => {
    const { forgetTool, drawingContext } = createContext(SELECT);

    chooseSelectTool(drawingContext);

    expect(drawingContext.tool).toBe(SELECT);
    expect(forgetTool).not.toHaveBeenCalled();
  });

  // Pick Color and the Magnifier go back to the tool before them.
  test.each([
    ['remembers a drawing tool', PENCIL, PENCIL],
    [
      'keeps the drawing tool before a tool that selects',
      FREE_FORM_SELECT,
      BRUSH,
    ],
  ])('%s as the tool to go back to', (_, tool, expected) => {
    const { drawingContext } = createContext(tool);

    chooseSelectTool(drawingContext);

    expect(drawingContext.previousEditingTool).toBe(expected);
  });
});
