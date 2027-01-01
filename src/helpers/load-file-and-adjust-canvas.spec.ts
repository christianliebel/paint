import type { DrawingContext } from '../models/drawing-context';
import { BITMAP_HEADER_LENGTH } from './bitmap-file';
import { showDialog } from './dialog';
import { getImageFromBlob } from './get-image-from-blob';
import { loadFileAndAdjustCanvas } from './load-file-and-adjust-canvas';
import { showMessageBox } from './message-box';
import { PNG_SIZE_HEADER_LENGTH, readPngSize } from './png-size';
import { UnreadableFileError } from './unreadable-file';

jest.mock('./dialog', () => ({ showDialog: jest.fn() }));
jest.mock('./get-image-from-blob');
jest.mock('./message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('./stored-canvas-size', () => ({
  ...jest.requireActual('./stored-canvas-size'),
  getNewPictureSize: () => ({ width: 1024, height: 768 }),
}));
jest.mock('./png-size', () => ({
  ...jest.requireActual('./png-size'),
  readPngSize: jest.fn(),
}));

const getImageFromBlobMock = jest.mocked(getImageFromBlob);
const showMessageBoxMock = jest.mocked(showMessageBox);
const showDialogMock = jest.mocked(showDialog);
const readPngSizeMock = jest.mocked(readPngSize);

function createImage(width: number, height: number): ImageBitmap {
  return { width, height, close: jest.fn() } as unknown as ImageBitmap;
}

describe('loadFileAndAdjustCanvas', () => {
  let header: ArrayBuffer;
  let file: File;
  let slice: jest.Mock;
  let context: { fillStyle: string; fillRect: jest.Mock; drawImage: jest.Mock };
  let drawingContext: DrawingContext;

  beforeEach(() => {
    header = new ArrayBuffer(BITMAP_HEADER_LENGTH);
    slice = jest.fn(() => ({ arrayBuffer: async () => header }));
    file = { name: 'image.png', slice } as unknown as File;
    context = { fillStyle: '', fillRect: jest.fn(), drawImage: jest.fn() };
    drawingContext = {
      canvas: { width: 300, height: 200 },
      previewCanvas: { width: 300, height: 200 },
      context,
    } as unknown as DrawingContext;

    getImageFromBlobMock.mockReset();
    showMessageBoxMock.mockReset();
    showDialogMock.mockReset();
    readPngSizeMock.mockReset();
  });

  function expectRejectedWithMessage(): void {
    expect(showMessageBoxMock).toHaveBeenCalledWith(
      drawingContext.element,
      expect.stringContaining('not enough memory or resources'),
      'error',
      'Paint',
    );
    expect(drawingContext.canvas?.width).toBe(300);
    expect(drawingContext.previewCanvas?.height).toBe(200);
    expect(context.drawImage).not.toHaveBeenCalled();
  }

  test('draws an image of a supported size', async () => {
    const image = createImage(640, 480);
    readPngSizeMock.mockReturnValue({ width: 640, height: 480 });
    getImageFromBlobMock.mockResolvedValue(image);

    await loadFileAndAdjustCanvas(file, drawingContext);

    expect(drawingContext.canvas?.width).toBe(640);
    expect(drawingContext.previewCanvas?.height).toBe(480);
    expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0);
    expect(showMessageBoxMock).not.toHaveBeenCalled();
  });

  // What is still to be done with the old picture is done then.
  test('tells when the image is about to replace the picture', async () => {
    getImageFromBlobMock.mockResolvedValue(createImage(640, 480));
    const sizes: (number | undefined)[] = [];

    await loadFileAndAdjustCanvas(file, drawingContext, () =>
      sizes.push(drawingContext.canvas?.width),
    );

    // The picture still had its old size.
    expect(sizes).toEqual([300]);
    expect(drawingContext.canvas?.width).toBe(640);
  });

  test('does not tell if the image is not loaded', async () => {
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));
    const onBeforeAdjust = jest.fn();

    await expect(
      loadFileAndAdjustCanvas(file, drawingContext, onBeforeAdjust),
    ).rejects.toBeInstanceOf(UnreadableFileError);

    expect(onBeforeAdjust).not.toHaveBeenCalled();
  });

  test('reads the size from the first bytes of the file', async () => {
    getImageFromBlobMock.mockResolvedValue(createImage(640, 480));

    await loadFileAndAdjustCanvas(file, drawingContext);

    expect(slice).toHaveBeenCalledWith(0, BITMAP_HEADER_LENGTH);
    expect(readPngSizeMock).toHaveBeenCalledWith(
      new Uint8Array(header, 0, PNG_SIZE_HEADER_LENGTH),
    );
  });

  test('tells whether the file is a bitmap of one bit', async () => {
    getImageFromBlobMock.mockResolvedValue(createImage(640, 480));
    expect(await loadFileAndAdjustCanvas(file, drawingContext)).toBe(false);

    // "BM", a header of 40 bytes, one bit for every pixel.
    const bytes = new Uint8Array(header);
    bytes.set([0x42, 0x4d]);
    bytes.set([40], 14);
    bytes.set([1], 28);
    expect(await loadFileAndAdjustCanvas(file, drawingContext)).toBe(true);
  });

  test('rejects a PNG file of an unsupported size without decoding it', async () => {
    readPngSizeMock.mockReturnValue({ width: 100000, height: 100000 });

    await expect(loadFileAndAdjustCanvas(file, drawingContext)).rejects.toThrow(
      'The image exceeds the supported bitmap size.',
    );

    expect(getImageFromBlobMock).not.toHaveBeenCalled();
    expectRejectedWithMessage();
  });

  test('rejects an unsupported size that is only known after decoding', async () => {
    const image = createImage(20000, 20000);
    getImageFromBlobMock.mockResolvedValue(image);

    await expect(loadFileAndAdjustCanvas(file, drawingContext)).rejects.toThrow(
      'The image exceeds the supported bitmap size.',
    );

    expect(image.close).toHaveBeenCalled();
    expectRejectedWithMessage();
  });

  // Measured in Windows 95 Paint: File > Open of a text file.
  test('tells that a file that is no image cannot be read', async () => {
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));

    await expect(
      loadFileAndAdjustCanvas(file, drawingContext),
    ).rejects.toBeInstanceOf(UnreadableFileError);

    expect(showDialogMock).toHaveBeenCalledWith(
      drawingContext.element,
      'paint-dialog-message-box',
      expect.objectContaining({
        prompt:
          'image.png\nPaint cannot read this file.\nThis is not a valid bitmap file.',
      }),
    );
    expect(drawingContext.canvas?.width).toBe(300);
    expect(context.drawImage).not.toHaveBeenCalled();
  });

  // Measured in Windows 95 Paint (2 of 2 each): a dropped cursor file and
  // a dropped icon file bring the message that the file cannot be read.
  test.each([
    ['cursor', 2],
    ['icon', 1],
  ])(
    'refuses an %s file that the browser could decode, where asked',
    async (_kind, type) => {
      getImageFromBlobMock.mockResolvedValue(createImage(32, 32));
      new Uint8Array(header).set([0, 0, type, 0]);
      const onUnreadable = jest.fn();
      file = { name: 'check.cur', slice } as unknown as File;

      await expect(
        loadFileAndAdjustCanvas(
          file,
          drawingContext,
          undefined,
          onUnreadable,
          true,
        ),
      ).rejects.toBeInstanceOf(UnreadableFileError);

      expect(onUnreadable).toHaveBeenCalledTimes(1);
      expect(showDialogMock).toHaveBeenCalledWith(
        drawingContext.element,
        'paint-dialog-message-box',
        expect.objectContaining({
          prompt:
            'check.cur\nPaint cannot read this file.\nThis is not a valid bitmap file.',
          closeDisabled: true,
        }),
      );
      expect(getImageFromBlobMock).not.toHaveBeenCalled();
      expect(drawingContext.canvas?.width).toBe(300);
    },
  );

  test('opens a cursor file where it is not refused', async () => {
    getImageFromBlobMock.mockResolvedValue(createImage(32, 32));
    new Uint8Array(header).set([0, 0, 2, 0]);

    await loadFileAndAdjustCanvas(file, drawingContext);

    expect(showDialogMock).not.toHaveBeenCalled();
    expect(drawingContext.canvas?.width).toBe(32);
  });

  // Measured in Windows 95 Paint: a file of 0 bytes opens as a new white
  // picture of the remembered size, without a message.
  test('reads a file of no bytes as a new white picture', async () => {
    const onBeforeAdjust = jest.fn();
    const empty = { name: 'empty.bmp', size: 0, slice } as unknown as File;

    expect(
      await loadFileAndAdjustCanvas(empty, drawingContext, onBeforeAdjust),
    ).toBe(false);

    expect(onBeforeAdjust).toHaveBeenCalledTimes(1);
    expect(drawingContext.canvas).toEqual({ width: 1024, height: 768 });
    expect(drawingContext.previewCanvas).toEqual({ width: 1024, height: 768 });
    expect(context.fillStyle).toBe('white');
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 1024, 768);
    expect(getImageFromBlobMock).not.toHaveBeenCalled();
    expect(showDialogMock).not.toHaveBeenCalled();
  });
});
