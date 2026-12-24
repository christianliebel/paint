import { fileOpen } from 'browser-fs-access';
import { showCanvasSizeError } from '../helpers/canvas-size';
import { showDialog } from '../helpers/dialog';
import { showMessageBox } from '../helpers/message-box';
import type { DrawingContext } from '../models/drawing-context';
import type { MenuAction } from '../models/menu-action';
import { AboutAction } from './help/about';
import { FlipRotateAction } from './image/flip-rotate';
import { StretchSkewAction } from './image/stretch-skew';
import { EditColorsAction } from './options/edit-colors';
import { GetColorsAction } from './options/get-colors';
import { CustomAction } from './view/custom';

jest.mock('browser-fs-access', () => ({ fileOpen: jest.fn() }));
jest.mock('../helpers/canvas-size', () => ({
  ...jest.requireActual('../helpers/canvas-size'),
  showCanvasSizeError: jest.fn(),
}));
jest.mock('../helpers/dialog', () => ({ showDialog: jest.fn() }));
jest.mock('../helpers/finish-drawing', () => ({ finishDrawing: jest.fn() }));
jest.mock('../helpers/message-box', () => ({ showMessageBox: jest.fn() }));

const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;

/**
 * Returns a drawing context whose canvas element is the given one, with a
 * picture wider than a picture can be stretched to five times.
 */
function createContext(element: object): DrawingContext {
  return {
    element,
    tool: {},
    selection: null,
    magnifierSize: 1,
    canvas: { width: 16000, height: 10 },
    context: {},
    colors: { primary: '#000000', secondary: '#FFFFFF' },
    palette: ['#000000'],
    customColors: [],
    selectedPaletteIndex: 0,
  } as unknown as DrawingContext;
}

// Two applications on one page: a command shows its dialog, its message
// box and its message about the size in the application of its own canvas.
describe('the dialogs of the commands', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    showDialogMock.mockResolvedValue(undefined);
    // Get Colors with a file that cannot be read.
    jest.mocked(fileOpen).mockResolvedValue({
      arrayBuffer: () => Promise.reject(new Error('unreadable')),
    } as unknown as Awaited<ReturnType<typeof fileOpen>>);
  });

  test.each<[string, MenuAction, () => jest.Mock, unknown]>([
    [
      'About Paint',
      new AboutAction(),
      () => jest.mocked(showDialog),
      undefined,
    ],
    [
      'Custom Zoom',
      new CustomAction(),
      () => jest.mocked(showDialog),
      undefined,
    ],
    [
      'Flip/Rotate',
      new FlipRotateAction(),
      () => jest.mocked(showDialog),
      undefined,
    ],
    [
      'Stretch/Skew',
      new StretchSkewAction(),
      () => jest.mocked(showDialog),
      undefined,
    ],
    [
      'Stretch/Skew to a size too large',
      new StretchSkewAction(),
      () => jest.mocked(showCanvasSizeError),
      {
        stretchHorizontal: true,
        percent: 500,
        skewHorizontal: true,
        degrees: 0,
      },
    ],
    [
      'Edit Colors',
      new EditColorsAction(),
      () => jest.mocked(showDialog),
      undefined,
    ],
    [
      'Get Colors',
      new GetColorsAction(),
      () => jest.mocked(showMessageBox),
      undefined,
    ],
  ])('%s names the canvas', async (_command, action, shown, result) => {
    showDialogMock.mockResolvedValue(result);
    const element = { dispatchEvent: jest.fn() };

    await action.execute(createContext(element));

    expect(shown()).toHaveBeenCalledTimes(1);
    expect(shown().mock.calls[0][0]).toBe(element);
  });
});
