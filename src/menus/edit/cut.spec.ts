import type { DrawingContext } from '../../models/drawing-context';
import type { Selection } from '../../models/selection';
import { Picture } from '../../testing/picture';
import { CutAction } from './cut';

// Copy needs a canvas and the clipboard, which the tests do not have.
jest.mock('./copy', () => ({
  CopyAction: class {
    canExecute(): boolean {
      return true;
    }

    async execute(): Promise<void> {
      // Nothing to copy here.
    }
  },
}));

describe('CutAction', () => {
  function createContext(state: Partial<Selection>): DrawingContext {
    const picture = new Picture(['rrrr', 'rrrr', 'rrrr']);
    return {
      context: picture,
      colors: { primary: '#000000', secondary: '#0000ff' },
      selection: {
        x: 1,
        y: 0,
        width: 2,
        height: 2,
        pixels: picture.getImageData(1, 0, 2, 2) as ImageData,
        ...state,
      },
      history: {
        commit: jest.fn(),
        commitIfChanged: jest.fn(),
        leaveOutPixels: jest.fn(),
      },
    } as unknown as DrawingContext;
  }

  // Measured in Windows 95 Paint: Cut of an emptied paste is one step more
  // than Del of it, which changes nothing that shows, and Cut of an emptied
  // box that is no paste records what Del records.
  test.each<['paste' | 'box', number]>([
    ['paste', 2],
    ['box', 2],
  ])('records the steps of an emptied %s', async (emptied, commits) => {
    const drawingContext = createContext({ emptied, hidden: true });

    await new CutAction().execute(drawingContext);

    expect(drawingContext.selection).toBeNull();
    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(commits);
  });
});
