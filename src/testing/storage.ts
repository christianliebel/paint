/**
 * Returns a storage that keeps its values in a map.
 */
export function createStorage(values: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(values));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => map.set(key, value),
  } as unknown as Storage;
}

/**
 * Returns a storage that throws, as one that is full or not allowed does.
 */
export function createThrowingStorage(): Storage {
  const fail = (): never => {
    throw new Error('SecurityError');
  };
  return { getItem: fail, setItem: fail } as unknown as Storage;
}

/**
 * Gives every test of the current block a local storage of its own, so that
 * code that writes to the browser's storage writes nowhere else. Returns a
 * function that returns the storage of the running test.
 */
export function useOwnLocalStorage(): () => Storage {
  let storage = createStorage();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  beforeEach(() => {
    storage = createStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => storage,
    });
  });
  afterEach(() => {
    if (original) {
      Object.defineProperty(globalThis, 'localStorage', original);
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  });
  return () => storage;
}
