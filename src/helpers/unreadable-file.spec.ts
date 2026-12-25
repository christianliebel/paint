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
// file, "C:\MEASURE\W3B1.REG" and "C:\MEASURE\R30T.BMP".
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
  const file = { name: 'notes.txt' } as File;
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

    await expect(readImageFile(file, owner)).resolves.toBe(image);

    expect(getImageFromBlobMock).toHaveBeenCalledWith(file);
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

    await readImageFile(file, owner, onUnreadable);

    expect(onUnreadable).not.toHaveBeenCalled();
  });
});
