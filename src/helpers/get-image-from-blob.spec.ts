import { getImageFromBlob } from './get-image-from-blob';

/** Whether the next image element fails to load its source. */
let imageFails = false;

/** An image element that loads or fails as soon as its source is set. */
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private source = '';

  get src(): string {
    return this.source;
  }

  set src(value: string) {
    this.source = value;
    queueMicrotask(() => (imageFails ? this.onerror : this.onload)?.());
  }
}

// The application's own: the way a blob is decoded where createImageBitmap
// is missing. Not a reading of Windows 95 Paint.
describe('getImageFromBlob without createImageBitmap', () => {
  const globals = globalThis as unknown as Record<string, unknown>;
  const blob = new Blob(['data']);
  let revokeObjectURL: jest.SpyInstance;

  beforeEach(() => {
    imageFails = false;
    globals.self = {};
    globals.Image = FakeImage;
    jest.spyOn(URL, 'createObjectURL').mockReturnValue('blob:image');
    revokeObjectURL = jest
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    delete globals.self;
    delete globals.Image;
    jest.restoreAllMocks();
  });

  test('resolves with the image of a blob that is an image', async () => {
    const image = await getImageFromBlob(blob);

    expect(image).toBeInstanceOf(FakeImage);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:image');
  });

  test('rejects a blob that is no image', async () => {
    imageFails = true;

    await expect(getImageFromBlob(blob)).rejects.toThrow(
      'The image cannot be decoded.',
    );
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:image');
  });
});
