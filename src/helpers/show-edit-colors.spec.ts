import { createDrawingContext } from '../data/drawing-context';
import type { DrawingContext } from '../models/drawing-context';
import { showDialog } from './dialog';
import { showEditColors } from './show-edit-colors';
import { getTextEditing } from './text-editing';

jest.mock('./dialog', () => ({ showDialog: jest.fn() }));
jest.mock('./text-editing', () => ({ getTextEditing: jest.fn() }));

const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;

/**
 * Returns a drawing context as the given one was replaced by a copy while
 * the dialog was open: its element holds the copy.
 */
function createContexts(): { given: DrawingContext; current: DrawingContext } {
  const given = createDrawingContext();
  given.selectedPaletteIndex = 16;
  given.colors.primary = '#FF0000';
  const current = { ...given, palette: [...given.palette] };
  current.colors = { ...given.colors };
  const element = { drawingContext: current, dispatchEvent: jest.fn() };
  given.element = current.element =
    element as unknown as DrawingContext['element'];
  return { given, current };
}

describe('showEditColors', () => {
  beforeEach(() => jest.clearAllMocks());

  test('starts with the primary color by the menu', async () => {
    const { given } = createContexts();
    showDialogMock.mockResolvedValue(undefined);

    await showEditColors(given, 'menu');

    expect(showDialogMock).toHaveBeenCalledWith(
      given.element,
      'paint-dialog-edit-colors',
      expect.objectContaining({ color: '#FF0000' }),
    );
  });

  // Measured in Windows 95 Paint: OK changed the well that was last clicked
  // with the left button and made it the primary color.
  test('gives the drawing context of now the color of OK', async () => {
    const { given, current } = createContexts();
    showDialogMock.mockResolvedValue({ color: '#0AC81E' });

    await showEditColors(given, 'menu');

    expect(current.palette[16]).toBe('#0AC81E');
    expect(current.colors.primary).toBe('#0AC81E');
    expect(given.element?.dispatchEvent).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint: by a double click the dialog starts with
  // the well's color and OK changes the well and the primary color; by two
  // right clicks the well and the secondary color.
  test.each([
    ['left', 'primary'],
    ['right', 'secondary'],
  ] as const)(
    'starts with the well of now by the %s button',
    async (way, slot) => {
      const { given, current } = createContexts();
      current.palette[5] = '#C89664';
      showDialogMock.mockResolvedValue({ color: '#3C5A78' });

      await showEditColors(given, way, 5);

      expect(showDialogMock.mock.calls[0][2]).toMatchObject({
        color: '#C89664',
      });
      expect(current.palette[5]).toBe('#3C5A78');
      expect(current.colors[slot]).toBe('#3C5A78');
    },
  );

  // Measured in Windows 95 Paint: Cancel, Esc and the close button change no
  // well and no color.
  test('changes nothing when the dialog is cancelled', async () => {
    const { given, current } = createContexts();
    showDialogMock.mockResolvedValue(undefined);

    await showEditColors(given, 'right', 5);

    expect(current.palette).toEqual(given.palette);
    expect(current.colors).toEqual({
      primary: '#FF0000',
      secondary: '#FFFFFF',
    });
    expect(given.element?.dispatchEvent).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: the custom colors survived OK and Esc.
  test('keeps the custom colors of now, however the dialog closes', async () => {
    const { given, current } = createContexts();
    current.customColors = [...current.customColors];
    current.customColors[3] = '#C89664';
    showDialogMock.mockImplementation(
      (_owner, _selector, { customColors, onCustomColorsChange }) => {
        const colors = [...customColors];
        colors[0] = '#0AC81E';
        onCustomColorsChange(colors);
        return Promise.resolve(undefined);
      },
    );

    await showEditColors(given, 'menu');

    expect(showDialogMock.mock.calls[0][2].customColors[3]).toBe('#C89664');
    expect(current.customColors.slice(0, 4)).toEqual([
      '#0AC81E',
      '#FFFFFF',
      '#FFFFFF',
      '#C89664',
    ]);
    expect(current.palette).toEqual(given.palette);
    expect(given.element?.dispatchEvent).toHaveBeenCalledTimes(1);
  });

  // Measured in Windows 95 Paint: after a double click on a well and OK,
  // Cancel, Esc or the close button, after two right clicks and Esc, and
  // after the menu and OK, a letter did not reach the open box. Not
  // measured: the other ways, taken the same.
  test.each([
    ['left', { color: '#3C5A78' }],
    ['left', undefined],
    ['right', undefined],
    ['right', { color: '#3C5A78' }],
    ['menu', { color: '#3C5A78' }],
    ['menu', undefined],
  ] as const)(
    'takes the keys from an open box by the %s button, result %p',
    async (way, result) => {
      const { given, current } = createContexts();
      const releaseKeys = jest.fn();
      jest.mocked(getTextEditing).mockReturnValue({
        releaseKeys,
      } as unknown as ReturnType<typeof getTextEditing>);
      showDialogMock.mockResolvedValue(result);

      await showEditColors(given, way, 5);

      expect(releaseKeys).toHaveBeenCalledTimes(1);
      expect(getTextEditing).toHaveBeenCalledWith(current);
    },
  );
});
