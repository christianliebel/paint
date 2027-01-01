import { getImageFromBlob } from './get-image-from-blob';
import { showDialog } from './dialog';
import {
  getUnreadableFileMessage,
  readImageFile,
  UnreadableFileError,
} from './unreadable-file';

jest.mock('./get-image-from-blob');
jest.mock('./dialog', () => ({ showDialog: jest.fn() }));

const getImageFromBlobMock = jest.mocked(getImageFromBlob);
const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;

// Measured in Windows 95 Paint: File > Open and Edit > Paste From with a text
// file and with a bitmap that is cut short.
describe('getUnreadableFileMessage', () => {
  test('names the file, then says it cannot be read', () => {
    expect(getUnreadableFileMessage('notes.txt').split('\n')).toEqual([
      'notes.txt',
      'Paint cannot read this file.',
      'This is not a valid bitmap file.',
    ]);
  });
});

describe('readImageFile', () => {
  const owner = { name: 'the application' } as unknown as Node;
  const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
  const png = new File(
    [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
    'image.png',
    { type: 'image/png' },
  );
  let calls: string[];

  beforeEach(() => {
    calls = [];
    getImageFromBlobMock.mockReset();
    showDialogMock.mockReset();
    showDialogMock.mockImplementation(async () => {
      calls.push('message');
      return 'ok';
    });
  });

  test('returns the image of a file that can be read', async () => {
    const image = { width: 2, height: 3 } as ImageBitmap;
    getImageFromBlobMock.mockResolvedValue(image);

    await expect(readImageFile(png, owner)).resolves.toBe(image);

    expect(getImageFromBlobMock).toHaveBeenCalledWith(png);
    expect(showDialogMock).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint: a message box titled "Paint" with the
  // warning icon and an OK button, in Paint's window, the close button of
  // its title bar drawn disabled.
  test('tells the application of the owner about a file that is no image', async () => {
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));

    await expect(readImageFile(file, owner)).rejects.toBeInstanceOf(
      UnreadableFileError,
    );

    expect(showDialogMock).toHaveBeenCalledTimes(1);
    expect(showDialogMock).toHaveBeenCalledWith(
      owner,
      'paint-dialog-message-box',
      {
        prompt:
          'notes.txt\nPaint cannot read this file.\nThis is not a valid bitmap file.',
        icon: 'warning',
        title: 'Paint',
        layout: 'ok',
        closeDisabled: true,
      },
    );
  });

  // Measured in Windows 95 Paint: after File > Open the title is "untitled"
  // already while the message shows.
  test('tells the caller before the message, and fails after it', async () => {
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));

    await readImageFile(file, owner, () => calls.push('unreadable')).catch(() =>
      calls.push('failed'),
    );

    expect(calls).toEqual(['unreadable', 'message', 'failed']);
  });

  test('does not tell the caller about a file that can be read', async () => {
    getImageFromBlobMock.mockResolvedValue({} as ImageBitmap);
    const onUnreadable = jest.fn();

    await readImageFile(png, owner, onUnreadable);

    expect(onUnreadable).not.toHaveBeenCalled();
  });

  // The application's own list: a file is read only if its first bytes are
  // those of one of its formats.
  test('does not decode a file of no format of the list', async () => {
    getImageFromBlobMock.mockResolvedValue({} as ImageBitmap);

    await expect(readImageFile(file, owner)).rejects.toBeInstanceOf(
      UnreadableFileError,
    );

    expect(getImageFromBlobMock).not.toHaveBeenCalled();
    expect(showDialogMock).toHaveBeenCalledTimes(1);
  });

  test('tells about a file of the list that cannot be decoded', async () => {
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));

    await expect(readImageFile(png, owner)).rejects.toBeInstanceOf(
      UnreadableFileError,
    );

    expect(showDialogMock).toHaveBeenCalledTimes(1);
  });

  test('tells about a file that cannot be read at all', async () => {
    const gone = {
      name: 'gone.png',
      slice: () => ({
        arrayBuffer: () =>
          Promise.reject(new DOMException('Not found', 'NotFoundError')),
      }),
    } as unknown as File;

    await expect(readImageFile(gone, owner)).rejects.toBeInstanceOf(
      UnreadableFileError,
    );

    expect(getImageFromBlobMock).not.toHaveBeenCalled();
  });
});
