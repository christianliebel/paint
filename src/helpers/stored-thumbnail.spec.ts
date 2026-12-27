import {
  getStoredThumbnail,
  storeThumbnail,
  THUMBNAIL_WINDOW_KEY,
} from './stored-thumbnail';

function createStorage(value?: string): Storage {
  const items = new Map<string, string>();
  if (value !== undefined) {
    items.set(THUMBNAIL_WINDOW_KEY, value);
  }
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, item: string) => items.set(key, item),
  } as unknown as Storage;
}

describe('getStoredThumbnail', () => {
  test('restores a docked window at the main view’s corner', () => {
    // Measured in Windows 95 Paint: closed docked at (75, 56), 80 by 72
    // pixels, it showed docked at the view's corner, 80 by 72 pixels.
    const storage = createStorage(
      JSON.stringify({
        window: { x: 332, y: 242, width: 80, height: 88 },
        docked: { width: 80, height: 72 },
      }),
    );
    expect(getStoredThumbnail(storage)).toEqual({
      thumbnailWindow: { x: 332, y: 242, width: 80, height: 88 },
      thumbnailDock: {
        offset: { x: 0, y: 0 },
        size: { width: 80, height: 72 },
        kept: { width: 80, height: 72 },
        made: false,
      },
    });
  });

  test('restores a floating window where it was', () => {
    const storage = createStorage(
      JSON.stringify({ window: { x: 232, y: 242, width: 132, height: 148 } }),
    );
    expect(getStoredThumbnail(storage)).toEqual({
      thumbnailWindow: { x: 232, y: 242, width: 132, height: 148 },
    });
  });

  test.each([
    undefined,
    'not json',
    'null',
    '7',
    JSON.stringify({ window: { x: 1, y: 2, width: 63, height: 100 } }),
    JSON.stringify({ window: { x: 1, y: 2, width: 100, height: 63 } }),
    JSON.stringify({ window: { x: '1', y: 2, width: 100, height: 100 } }),
    JSON.stringify({ window: { x: 1, width: 100, height: 100 } }),
    JSON.stringify({ docked: { width: 0, height: 100 } }),
    JSON.stringify({ docked: { width: 100, height: 0 } }),
    JSON.stringify({ docked: { width: 100, height: -1 } }),
    JSON.stringify({ docked: { width: 100 } }),
    JSON.stringify({ docked: 'yes' }),
  ])('leaves out what cannot be read: %s', (value) => {
    expect(getStoredThumbnail(createStorage(value))).toEqual({});
  });

  test.each([
    // Measured in Windows 95 Paint: written by hand, shown as 72 by 72.
    [40, 40],
    // The smallest floating window docked keeps 64 by 48.
    [64, 48],
    [71, 100],
  ])('keeps a docked size below the smallest: %d by %d', (width, height) => {
    const storage = createStorage(
      JSON.stringify({ docked: { width, height } }),
    );
    expect(getStoredThumbnail(storage)).toEqual({
      thumbnailDock: {
        offset: { x: 0, y: 0 },
        size: { width, height },
        kept: { width, height },
        made: false,
      },
    });
  });

  test('keeps the smallest sizes', () => {
    const storage = createStorage(
      JSON.stringify({
        window: { x: -5.5, y: 0, width: 64, height: 64 },
        docked: { width: 72, height: 72 },
      }),
    );
    expect(getStoredThumbnail(storage)).toEqual({
      thumbnailWindow: { x: -5.5, y: 0, width: 64, height: 64 },
      thumbnailDock: {
        offset: { x: 0, y: 0 },
        size: { width: 72, height: 72 },
        kept: { width: 72, height: 72 },
        made: false,
      },
    });
  });

  test('counts a storage that fails as empty', () => {
    const storage = {
      getItem: () => {
        throw new Error('denied');
      },
    } as unknown as Storage;
    expect(getStoredThumbnail(storage)).toEqual({});
    expect(getStoredThumbnail(null)).toEqual({});
  });
});

describe('storeThumbnail', () => {
  test('writes what getStoredThumbnail() reads', () => {
    // Measured in Windows 95 Paint: docked at 120 by 104 pixels and sized
    // by its frame to 357 by 217, Paint wrote 120 by 104.
    const storage = createStorage();
    storeThumbnail(
      {
        thumbnailWindow: { x: 10, y: 20, width: 140, height: 140 },
        thumbnailDock: {
          offset: { x: 12, y: 12 },
          size: { width: 357, height: 217 },
          kept: { width: 120, height: 104 },
          made: false,
        },
      },
      storage,
    );
    expect(getStoredThumbnail(storage)).toEqual({
      thumbnailWindow: { x: 10, y: 20, width: 140, height: 140 },
      thumbnailDock: {
        offset: { x: 0, y: 0 },
        size: { width: 120, height: 104 },
        kept: { width: 120, height: 104 },
        made: false,
      },
    });
    storeThumbnail({}, storage);
    expect(getStoredThumbnail(storage)).toEqual({});
  });

  test('does nothing when the storage fails', () => {
    const storage = {
      setItem: () => {
        throw new Error('full');
      },
    } as unknown as Storage;
    expect(() => storeThumbnail({}, storage)).not.toThrow();
  });
});
