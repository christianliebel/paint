import { getBlobFromSelection } from '../../helpers/get-blob-from-selection';
import type { DrawingContext } from '../../models/drawing-context';
import type { Selection } from '../../models/selection';
import { palette, Picture } from '../../testing/picture';
import { CopyToAction } from './copy-to';
import { CopyAction } from './copy';

// The image itself needs a canvas, which the tests do not have.
jest.mock('../../helpers/get-blob-from-selection', () => ({
  getBlobFromSelection: jest.fn(async () => new Blob()),
}));
jest.mock('browser-fs-access', () => ({ fileSave: jest.fn() }));

const getBlobMock = jest.mocked(getBlobFromSelection);

/**
 * A box of four by one pixels at (1, 1) that is only selected and shows its
 * own copy, red and green, over the picture, with white as the secondary
 * color and the transparent option.
 */
function createContext(showsCopy: boolean): DrawingContext {
  const picture = new Picture(['......', '..gr..', '......']);
  const pixels = new Picture(['rg..']).getImageData(0, 0, 4, 1);
  return {
    context: picture,
    colors: { primary: palette['#'], secondary: palette['.'] },
    drawOpaque: false,
    selection: {
      x: 1,
      y: 1,
      width: 4,
      height: 1,
      copy: { x: 1, y: 1, pixels },
      showsCopy: showsCopy || undefined,
    },
  } as unknown as DrawingContext;
}

/** Returns the pixels of the box that the image was made of. */
function getCopiedRow(): string {
  const [, selection] = getBlobMock.mock.calls[0];
  const row = new Picture(['....']);
  row.putImageData(selection.pixels as ImageData, 0, 0);
  return row.rows[0];
}

describe.each<[string, () => { execute(c: DrawingContext): Promise<void> }]>([
  ['CopyAction', () => new CopyAction()],
  ['CopyToAction', () => new CopyToAction()],
])('%s', (_name, create) => {
  beforeEach(() => {
    getBlobMock.mockClear();
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { clipboard: { write: jest.fn() } },
    });
    Object.defineProperty(globalThis, 'ClipboardItem', {
      configurable: true,
      value: class {},
    });
  });

  // Measured in Windows 95 Paint for Copy: it takes what shows (once). Not
  // measured: Copy To, which does the same here.
  test('takes what shows while the copy of the box shows', async () => {
    await create().execute(createContext(true));

    expect(getCopiedRow()).toBe('rgr.');
  });

  test('takes the box as it is otherwise', async () => {
    const drawingContext = createContext(false);

    await create().execute(drawingContext);

    const [, selection] = getBlobMock.mock.calls[0];
    expect(selection).toBe(drawingContext.selection as Selection);
  });
});
