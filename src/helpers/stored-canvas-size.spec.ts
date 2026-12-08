import {
  CANVAS_SIZE_KEY,
  getStoredCanvasSize,
  storeCanvasSize,
} from './stored-canvas-size';

const SCREEN = { width: 1920, height: 1080 };

/**
 * Returns a storage that keeps its values in a map.
 */
function createStorage(values: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(values));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => map.set(key, value),
  } as unknown as Storage;
}

/**
 * Returns a storage that throws, as one that is full or not allowed does.
 */
function createThrowingStorage(): Storage {
  const fail = () => {
    throw new Error('SecurityError');
  };
  return { getItem: fail, setItem: fail } as unknown as Storage;
}

describe('getStoredCanvasSize', () => {
  test('returns the remembered size', () => {
    const storage = createStorage({
      [CANVAS_SIZE_KEY]: '{"width":640,"height":480}',
    });

    expect(getStoredCanvasSize(SCREEN, storage)).toEqual({
      width: 640,
      height: 480,
    });
  });

  test.each<[string, string | undefined]>([
    ['nothing', undefined],
    ['no JSON', 'big'],
    ['no object', '640'],
    ['null', 'null'],
    ['no height', '{"width":640}'],
    ['a text', '{"width":"640","height":480}'],
    ['a fraction', '{"width":640.5,"height":480}'],
    ['no pixel', '{"width":0,"height":480}'],
    ['a negative size', '{"width":640,"height":-1}'],
    ['too long a side', '{"width":16385,"height":1}'],
    ['too large an area', '{"width":16384,"height":16384}'],
  ])('falls back to the given size for %s', (_case, value) => {
    const storage = createStorage(
      value === undefined ? {} : { [CANVAS_SIZE_KEY]: value },
    );

    expect(getStoredCanvasSize(SCREEN, storage)).toBe(SCREEN);
  });

  test.each<[string, Storage | null]>([
    ['a storage that throws', createThrowingStorage()],
    ['no storage', null],
  ])('falls back to the given size with %s', (_case, storage) => {
    expect(getStoredCanvasSize(SCREEN, storage)).toBe(SCREEN);
  });

  test('reads the local storage of the browser by default', () => {
    const storage = createStorage({
      [CANVAS_SIZE_KEY]: '{"width":1,"height":1}',
    });
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => storage,
    });

    try {
      expect(getStoredCanvasSize(SCREEN)).toEqual({ width: 1, height: 1 });
    } finally {
      Reflect.deleteProperty(globalThis, 'localStorage');
    }
  });

  test('falls back if the browser does not allow the local storage', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('SecurityError');
      },
    });

    try {
      expect(getStoredCanvasSize(SCREEN)).toBe(SCREEN);
    } finally {
      Reflect.deleteProperty(globalThis, 'localStorage');
    }
  });
});

describe('storeCanvasSize', () => {
  test('remembers the size for the next start', () => {
    const storage = createStorage();

    storeCanvasSize({ width: 300, height: 200 }, storage);

    expect(storage.getItem(CANVAS_SIZE_KEY)).toBe('{"width":300,"height":200}');
    expect(getStoredCanvasSize(SCREEN, storage)).toEqual({
      width: 300,
      height: 200,
    });
  });

  test.each<[string, Storage | null]>([
    ['a storage that throws', createThrowingStorage()],
    ['no storage', null],
  ])('does nothing with %s', (_case, storage) => {
    expect(() =>
      storeCanvasSize({ width: 300, height: 200 }, storage),
    ).not.toThrow();
  });
});
