import { fileOpen } from 'browser-fs-access';
import { DEFAULT_PALETTE } from '../../data/colors';
import { showMessageBox } from '../../helpers/message-box';
import { updateContext } from '../../helpers/update-context';
import type { DrawingContext } from '../../models/drawing-context';
import { GetColorsAction } from './get-colors';

jest.mock('browser-fs-access', () => ({ fileOpen: jest.fn() }));
jest.mock('../../helpers/message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('../../helpers/update-context', () => ({ updateContext: jest.fn() }));

type Color = [red: number, green: number, blue: number];

/** A palette file as Options > Save Colors writes it. */
function createPaletteFile(colors: Color[], name = 'colors.pal'): File {
  const bytes = new Uint8Array(24 + colors.length * 4);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode('RIFF'));
  view.setUint32(4, bytes.length - 8, true);
  bytes.set(new TextEncoder().encode('PAL data'), 8);
  view.setUint32(16, 4 + colors.length * 4, true);
  view.setUint16(20, 0x300, true);
  view.setUint16(22, colors.length, true);
  colors.forEach((color, index) => bytes.set(color, 24 + index * 4));
  return {
    name,
    arrayBuffer: () => Promise.resolve(bytes.buffer),
  } as unknown as File;
}

function createContext(): DrawingContext {
  return {
    palette: [...DEFAULT_PALETTE],
    element: {},
  } as unknown as DrawingContext;
}

/** The colors 1,0,0 to count,0,0: each tells its place. */
function createColors(count: number): Color[] {
  return Array.from({ length: count }, (_, index) => [index + 1, 0, 0]);
}

describe('GetColorsAction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Measured in Windows 95 Paint: the file holds the 28 colors of the color
  // box in the order of its wells.
  test('puts the 28 colors of the file into the 28 wells', async () => {
    const drawingContext = createContext();
    jest
      .mocked(fileOpen)
      .mockResolvedValue(createPaletteFile(createColors(28)));

    await new GetColorsAction().execute(drawingContext);

    expect(drawingContext.palette).toEqual(
      createColors(28).map(([red]) => `rgb(${red} 0 0)`),
    );
    expect(updateContext).toHaveBeenCalledWith(drawingContext.element);
    expect(showMessageBox).not.toHaveBeenCalled();
  });

  test('leaves the other wells as they are for a file with fewer colors', async () => {
    const drawingContext = createContext();
    jest.mocked(fileOpen).mockResolvedValue(createPaletteFile(createColors(6)));

    await new GetColorsAction().execute(drawingContext);

    expect(drawingContext.palette).toEqual([
      ...createColors(6).map(([red]) => `rgb(${red} 0 0)`),
      ...DEFAULT_PALETTE.slice(6),
    ]);
  });

  test('leaves out the colors beyond the wells', async () => {
    const drawingContext = createContext();
    jest
      .mocked(fileOpen)
      .mockResolvedValue(createPaletteFile(createColors(40)));

    await new GetColorsAction().execute(drawingContext);

    expect(drawingContext.palette).toHaveLength(28);
    expect(drawingContext.palette[27]).toBe('rgb(28 0 0)');
  });

  // Measured in Windows 95 Paint: the three lines of the message for a file
  // that is no palette; the colors stay.
  test('tells that a file is not in the correct format', async () => {
    const drawingContext = createContext();
    const file = {
      name: 'notes.pal',
      arrayBuffer: () =>
        Promise.resolve(new TextEncoder().encode('REGEDIT4').buffer),
    } as unknown as File;
    jest.mocked(fileOpen).mockResolvedValue(file);

    await new GetColorsAction().execute(drawingContext);

    expect(showMessageBox).toHaveBeenCalledWith(
      drawingContext.element,
      'notes.pal\nPaint cannot open this file.\nThe file is not in the correct format.',
      'warning',
      'Paint',
    );
    expect(drawingContext.palette).toEqual(DEFAULT_PALETTE);
    expect(updateContext).not.toHaveBeenCalled();
  });

  test('does nothing when the file dialog is cancelled', async () => {
    const drawingContext = createContext();
    jest.mocked(fileOpen).mockRejectedValue(new DOMException('', 'AbortError'));

    await new GetColorsAction().execute(drawingContext);

    expect(drawingContext.palette).toEqual(DEFAULT_PALETTE);
    expect(showMessageBox).not.toHaveBeenCalled();
  });
});
