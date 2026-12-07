import { getImageFromBlob } from '../../helpers/get-image-from-blob';
import { pasteImage } from '../../helpers/paste-image';
import type { DrawingContext } from '../../models/drawing-context';
import { PasteAction } from './paste';

jest.mock('../../helpers/get-image-from-blob', () => ({
  getImageFromBlob: jest.fn(),
}));
jest.mock('../../helpers/paste-image', () => ({ pasteImage: jest.fn() }));

const getImageFromBlobMock = jest.mocked(getImageFromBlob);
const pasteImageMock = jest.mocked(pasteImage);

/**
 * Puts entries into the clipboard, each with the formats it is offered in.
 * The content of a format is its name.
 */
function fillClipboard(...entries: string[][]): void {
  const items = entries.map((types) => ({
    types,
    getType: (type: string) => Promise.resolve(type),
  }));
  Object.defineProperty(globalThis.navigator, 'clipboard', {
    configurable: true,
    value: { read: () => Promise.resolve(items) },
  });
}

describe('PasteAction', () => {
  const action = new PasteAction();
  const drawingContext = {} as DrawingContext;

  beforeEach(() => {
    pasteImageMock.mockReset();
    // The image of a format is named after it.
    getImageFromBlobMock
      .mockReset()
      .mockImplementation((blob) =>
        Promise.resolve(`image of ${blob}` as unknown as ImageBitmap),
      );
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis.navigator, 'clipboard');
  });

  test('pastes the image of the clipboard', async () => {
    fillClipboard(['image/png']);

    await action.execute(drawingContext);

    expect(pasteImageMock.mock.calls).toEqual([
      ['image of image/png', drawingContext],
    ]);
  });

  test('pastes an image once that is offered in several formats', async () => {
    fillClipboard(['text/html', 'image/png', 'image/bmp'], ['image/png']);

    await action.execute(drawingContext);

    expect(pasteImageMock.mock.calls).toEqual([
      ['image of image/png', drawingContext],
    ]);
  });

  test('goes on with the next format if one cannot be read', async () => {
    fillClipboard(['image/svg+xml', 'image/png']);
    getImageFromBlobMock.mockRejectedValueOnce(new Error('unknown format'));
    const error = jest.spyOn(console, 'error').mockImplementation();

    await action.execute(drawingContext);

    expect(pasteImageMock.mock.calls).toEqual([
      ['image of image/png', drawingContext],
    ]);
    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });

  test('pastes nothing if the clipboard holds no image', async () => {
    fillClipboard(['text/plain', 'text/html']);

    await action.execute(drawingContext);

    expect(pasteImageMock).not.toHaveBeenCalled();
  });

  test.each([
    ['can be executed if the clipboard can be read', true],
    ['cannot be executed if the clipboard cannot be read', false],
  ])('%s', (_case, canRead) => {
    if (canRead) {
      fillClipboard();
    }

    expect(action.canExecute()).toBe(canRead);
  });
});
