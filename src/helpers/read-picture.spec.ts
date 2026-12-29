import { encodeBitmap } from './bitmap-file';
import { readPicture } from './read-picture';
import { toBlob } from './to-blob';

jest.mock('./to-blob', () => ({ toBlob: jest.fn() }));

const toBlobMock = jest.mocked(toBlob);

describe('readPicture', () => {
  const pixels = {
    width: 2,
    height: 1,
    data: new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 128, 255]),
  };
  let calls: string[];
  let copy: HTMLCanvasElement;
  let canvas: HTMLCanvasElement;

  beforeEach(() => {
    calls = [];
    const context = {
      drawImage: (source: unknown) => {
        calls.push(source === canvas ? 'copy the picture' : 'copy another');
      },
      getImageData: (x: number, y: number, width: number, height: number) => {
        calls.push(`read ${x}, ${y}, ${width} x ${height}`);
        return pixels;
      },
    };
    copy = { getContext: () => context } as unknown as HTMLCanvasElement;
    canvas = {
      width: 2,
      height: 1,
      ownerDocument: { createElement: () => copy },
    } as unknown as HTMLCanvasElement;
    toBlobMock.mockReset();
    toBlobMock.mockImplementation(async () => {
      calls.push('make a PNG');
      return new Blob(['png']);
    });
  });

  test('copies the picture at once', () => {
    readPicture(canvas);

    expect(calls).toEqual(['copy the picture']);
    expect([copy.width, copy.height]).toEqual([2, 1]);
  });

  test.each(['image.bmp', 'IMAGE.BMP', 'scan.dib', 'a.png.bmp'])(
    'makes a 24-bit bitmap of the copy for %s',
    async (fileName) => {
      const file = await readPicture(canvas)(fileName);

      expect(calls).toEqual(['copy the picture', 'read 0, 0, 2 x 1']);
      expect(file.type).toBe('image/bmp');
      expect(new Uint8Array(await file.arrayBuffer())).toEqual(
        encodeBitmap(pixels),
      );
    },
  );

  test.each(['image.png', 'untitled', 'a.bmp.png', 'photo.jpg'])(
    'makes a PNG of the copy for %s',
    async (fileName) => {
      const file = await readPicture(canvas)(fileName);

      expect(calls).toEqual(['copy the picture', 'make a PNG']);
      expect(toBlobMock).toHaveBeenCalledWith(copy);
      expect(await file.text()).toBe('png');
    },
  );

  test('makes no file without a context to copy into', async () => {
    copy.getContext = () => null;

    await expect(readPicture(canvas)('image.png')).rejects.toThrow();
    expect(toBlobMock).not.toHaveBeenCalled();
  });
});
