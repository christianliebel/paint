/**
 * What a test can change in the database of createIndexedDb(): its stores
 * by name, each a map of keys to values, and whether opening or writing
 * fails.
 */
export interface FakeIndexedDb {
  factory: IDBFactory;
  stores: Map<string, Map<IDBValidKey, unknown>>;
  /** The number of times the database was opened, and closed. */
  opened: number;
  closed: number;
  failOpen?: boolean;
  failWrite?: boolean;
}

type Handlers = Record<string, ((event?: unknown) => void) | null>;

/**
 * Calls the handler of a request once the caller has set it, as the
 * browser does after the current task.
 */
function fire(target: Handlers, name: string): void {
  setTimeout(() => target[name]?.());
}

/**
 * Returns a database of the origin that keeps its values in maps, with the
 * few parts of IndexedDB that the application uses: opening, the creation
 * of a store, get and put by key, and the end of a transaction.
 */
export function createIndexedDb(): FakeIndexedDb {
  const fake: FakeIndexedDb = {
    stores: new Map(),
    opened: 0,
    closed: 0,
    factory: undefined as unknown as IDBFactory,
  };
  const request = (result?: () => unknown): Handlers & object => {
    const target: Handlers & { result?: unknown } = {};
    setTimeout(() => {
      target.result = result?.();
      target.onsuccess?.();
    });
    return target;
  };
  const database = {
    close: () => {
      fake.closed++;
    },
    createObjectStore: (name: string) => fake.stores.set(name, new Map()),
    transaction: (name: string) => {
      const transaction: Handlers & { error?: unknown } = {};
      const store = fake.stores.get(name) as Map<IDBValidKey, unknown>;
      return Object.assign(transaction, {
        objectStore: () => ({
          get: (key: IDBValidKey) => request(() => store.get(key)),
          put: (value: unknown, key: IDBValidKey) => {
            if (fake.failWrite) {
              transaction.error = new Error('QuotaExceededError');
              fire(transaction, 'onabort');
              return request();
            }
            store.set(key, value);
            fire(transaction, 'oncomplete');
            return request(() => key);
          },
        }),
      });
    },
  };
  fake.factory = {
    open: () => {
      const target: Handlers & { result?: unknown; error?: unknown } = {};
      setTimeout(() => {
        if (fake.failOpen) {
          target.error = new Error('SecurityError');
          target.onerror?.();
          return;
        }
        fake.opened++;
        target.result = database;
        if (fake.stores.size === 0) {
          target.onupgradeneeded?.();
        }
        target.onsuccess?.();
      });
      return target;
    },
  } as unknown as IDBFactory;
  return fake;
}
