/**
 * Keeps the handles of the recent files of the File menu in the origin's
 * IndexedDB, where a handle can be stored as it is and opened again after
 * the page was reloaded, see RecentFiles. Every application of the origin
 * shares the one list, also two of them on one page.
 *
 * The application's own: Windows 95 Paint keeps the list in the registry.
 * Where the database cannot be opened or read (a private window that has
 * none, a page that may not use it, a failing write), the list is kept for
 * the page alone, or not at all, and no one is told: the application works
 * without it.
 */
const DATABASE = 'paint-recent-files';
const STORE = 'handles';
const KEY = 'list';

/**
 * Returns the stored handles, most recent first, or undefined where the
 * database cannot be read. The database is the given one, or the origin's.
 */
export async function readRecentHandles(
  factory?: IDBFactory,
): Promise<FileSystemFileHandle[] | undefined> {
  try {
    const database = await openDatabase(factory ?? globalThis.indexedDB);
    try {
      const value = await getResult(
        database.transaction(STORE).objectStore(STORE).get(KEY),
      );
      return Array.isArray(value)
        ? value.filter((item): item is FileSystemFileHandle =>
            isFileHandle(item),
          )
        : [];
    } finally {
      database.close();
    }
  } catch {
    return undefined;
  }
}

/**
 * Stores the handles, most recent first, in place of those stored before.
 * Nothing is stored where the database cannot be written.
 */
export async function writeRecentHandles(
  handles: readonly FileSystemFileHandle[],
  factory?: IDBFactory,
): Promise<void> {
  try {
    const database = await openDatabase(factory ?? globalThis.indexedDB);
    try {
      const transaction = database.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).put([...handles], KEY);
      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(failure(transaction.error));
        transaction.onabort = () => reject(failure(transaction.error));
      });
    } finally {
      database.close();
    }
  } catch {
    // The list stays as it was.
  }
}

/**
 * Returns the reason of a request or transaction that failed, which the
 * database may leave out.
 */
function failure(error: DOMException | null): Error {
  return error ?? new Error('The database did not answer the request.');
}

function openDatabase(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(failure(request.error));
  });
}

function getResult(request: IDBRequest): Promise<unknown> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(failure(request.error));
  });
}

/**
 * Whether a stored value is a handle of a file: anything else in the
 * database, as another version of the application might leave, is passed
 * over.
 */
function isFileHandle(value: unknown): value is FileSystemFileHandle {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as FileSystemHandle).kind === 'file' &&
    typeof (value as FileSystemFileHandle).getFile === 'function'
  );
}
