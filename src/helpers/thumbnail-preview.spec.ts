import type { DrawingContext } from '../models/drawing-context';
import type { Selection } from '../models/selection';
import { BRUSH, FREE_FORM_SELECT, RECTANGLE, SELECT } from '../tools/all';
import { showsPreviewInThumbnail } from './thumbnail-preview';

const BOX = { x: 55, y: 60, width: 30, height: 25 } as Selection;

/**
 * A drawing context with the given tool, the button held or not, and a
 * selected box or none.
 */
function createContext(
  tool: DrawingContext['tool'],
  isPointerHeld: boolean,
  selection: Selection | null,
): DrawingContext {
  return {
    tool,
    selection,
    element: { isPointerHeld },
  } as unknown as DrawingContext;
}

describe('showsPreviewInThumbnail', () => {
  // Measured in Windows 95 Paint: the tool, whether the button was held,
  // whether a box was selected, and whether the thumbnail showed what the
  // main view drew over the picture.
  test.each<
    [string, DrawingContext['tool'], boolean, Selection | null, boolean]
  >([
    ['a Rectangle being dragged', RECTANGLE, true, null, true],
    ['the Brush without a button', BRUSH, false, null, true],
    ['a selected box being moved', SELECT, true, BOX, true],
    ['a new box being dragged', SELECT, true, null, false],
    ['a new free-form box being drawn', FREE_FORM_SELECT, true, null, true],
    ['the Select tool without a button', SELECT, false, null, true],
    [
      'the own copy of a box only selected',
      SELECT,
      false,
      { ...BOX, showsCopy: true },
      false,
    ],
  ])('%s', (_case, tool, held, selection, shows) => {
    expect(showsPreviewInThumbnail(createContext(tool, held, selection))).toBe(
      shows,
    );
  });
});
