import type { DrawingContext } from '../models/drawing-context';
import { LINE, PENCIL, TEXT } from '../tools/all';
import { deselectTextToolWhenZoomedIn } from './deselect-text-tool-when-zoomed-in';

/**
 * A drawing context in which the Line tool was chosen before the given
 * tool, with an open box for a text and the Fonts window showing.
 */
function createContext(
  tool: DrawingContext['tool'],
  magnifierSize: number,
): DrawingContext {
  return {
    magnifierSize,
    tool,
    previousEditingTool: LINE,
    text: { active: true, showToolbar: true },
    view: { textToolbar: true },
  } as DrawingContext;
}

describe('deselectTextToolWhenZoomedIn', () => {
  // Measured in Windows 95 Paint: Large Size and Custom Zoom with the Text
  // tool chosen choose the Pencil, not the tool that was chosen before.
  test.each([2, 4, 8])('chooses the Pencil at %i times the size', (size) => {
    const context = createContext(TEXT, size);

    deselectTextToolWhenZoomedIn(context);

    expect(context.tool).toBe(PENCIL);
    expect(context.text.active).toBe(false);
    expect(context.view.textToolbar).toBe(false);
  });

  test('leaves the Text tool chosen while the picture shows in its own size', () => {
    const context = createContext(TEXT, 1);

    deselectTextToolWhenZoomedIn(context);

    expect(context.tool).toBe(TEXT);
    expect(context.text.active).toBe(true);
  });

  test('leaves every other tool chosen', () => {
    const context = createContext(LINE, 4);

    deselectTextToolWhenZoomedIn(context);

    expect(context.tool).toBe(LINE);
    expect(context.text.active).toBe(true);
  });
});
