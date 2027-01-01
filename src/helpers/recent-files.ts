import { readRecentHandles, writeRecentHandles } from './recent-file-store';

/**
 * The list of recent files of the File menu: the files opened and saved
 * last, most recent first.
 *
 * Measured in Windows 95 Paint: File > Open (8 readings), Save As (8), the
 * Save of an untitled picture, which asks for a name (1), a dropped file (1)
 * and the choice of an entry (4) put the file at the top of the list. A Save
 * of the opened file leaves the order as it is when its entry is first (1),
 * and puts it back at the top when its entry had been removed (1). Not
 * measured: a Save of the opened file whose entry is second to fourth,
 * which puts it at the top here. Cancelled dialogs (2), Edit > Copy To and
 * Paste From and Options > Save Colors and Get Colors (1 each) add nothing;
 * a file that cannot be read is not added by File > Open. The same file
 * again is one entry, moved to the top (3); with more than four the oldest
 * drops (6). The menu shows a change when it is next opened.
 *
 * The application's own: an entry needs a handle of the file, which the
 * browser gives for File > Open, Save As, a dropped file and a file opened
 * with the application by the system where it has the File System Access
 * API; elsewhere nothing enters the list. One file is told from another by
 * isSameEntry(). Windows 95 Paint writes its list when it is closed (2 of 2);
 * here it is stored at each change, so that it survives a reload. The stored
 * list is shared by every application of the origin, in every tab: each
 * change is made to the list as it is stored then, and the list is read
 * again when the menu bar becomes active, see loadRecentFiles(), so that
 * the File menu shows the changes made in another tab. Where the list cannot
 * be read, each page keeps the list it has.
 */
export const RECENT_FILE_COUNT = 4;

let recentFiles: readonly FileSystemFileHandle[] = [];
// Each change waits for the one before, as isSameEntry() takes a while.
let changes: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

/**
 * The name of the lock that keeps the changes of the tabs of the origin
 * from overlapping, see change().
 */
const LOCK = 'paint-recent-files';

/**
 * Returns the recent files, most recent first.
 */
export function getRecentFiles(): readonly FileSystemFileHandle[] {
  return recentFiles;
}

/**
 * Calls the given function whenever the list has changed, by this page or
 * by another one that has been read. Returns the function that stops that.
 */
export function onRecentFilesChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Reads the stored list: when the application starts and whenever its menu
 * bar becomes active.
 */
export function loadRecentFiles(factory?: IDBFactory): Promise<void> {
  return change(async (files) => files, false, factory);
}

/**
 * Puts the file of the given handle at the top of the list. A file given
 * without a handle, or with one that cannot be compared, is not added.
 */
export function rememberRecentFile(
  handle: FileSystemFileHandle | null | undefined,
  factory?: IDBFactory,
): Promise<void> {
  if (typeof handle?.isSameEntry !== 'function') {
    return changes;
  }
  return change((files) => putFirst(files, handle), true, factory);
}

/**
 * Takes the file of the given handle off the list.
 */
export function forgetRecentFile(
  handle: FileSystemFileHandle,
  factory?: IDBFactory,
): Promise<void> {
  return change((files) => removeFile(files, handle), true, factory);
}

/**
 * Returns the list with the given file at its top, once, and at most
 * RECENT_FILE_COUNT files.
 */
export async function putFirst(
  files: readonly FileSystemFileHandle[],
  handle: FileSystemFileHandle,
): Promise<FileSystemFileHandle[]> {
  return [handle, ...(await removeFile(files, handle))].slice(
    0,
    RECENT_FILE_COUNT,
  );
}

/**
 * Returns the list without the given file.
 */
export async function removeFile(
  files: readonly FileSystemFileHandle[],
  handle: FileSystemFileHandle,
): Promise<FileSystemFileHandle[]> {
  const same = await Promise.all(files.map((file) => isSameFile(file, handle)));
  return files.filter((_, index) => !same[index]);
}

/**
 * Returns the caption of the entry at the given index of the list: its
 * number, which is its access key, and the file's name without its
 * extension.
 *
 * Measured in Windows 95 Paint: "<digit> <path without .bmp>", the digit
 * underlined; the folder is left out for the file dialog's current folder,
 * and a path longer than 30 characters is shortened. The application's
 * own: the browser gives no folder, so an entry shows the name alone, as
 * the browser gives it, and the rule of 30 characters does not apply.
 * Windows 95 shows a name stored in capitals with a first capital
 * ("RCA.BMP" as "Rca"); the name is shown here as it is stored.
 *
 * Known difference, not built: with the page's font the name starts 6
 * pixels after the start of "1" and 8 after the other digits, and the
 * digit's underline is 4 pixels long under "1" and 6 under the others; in
 * Windows 95 Paint the name starts 10 pixels after the start of every digit
 * and the underline is 6 pixels long and starts one column left of the
 * digit. The space itself is as wide as there; the difference comes from
 * the font's digits.
 */
export function getRecentFileCaption(index: number, name: string): string {
  return `${index + 1} ${getNameWithoutExtension(name)}`;
}

/**
 * Returns the name without the part from its last dot on, unless that dot
 * begins the name.
 */
export function getNameWithoutExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

/**
 * Makes a change to the stored list, after the changes before it, stores
 * the list if the change is to be stored, and tells of it if the list
 * differs from the one the page had. The stored list is read, changed and
 * written under a lock of the origin, where the browser has locks, so that
 * a change made in another tab at the same time is not lost.
 */
function change(
  next: (
    files: readonly FileSystemFileHandle[],
  ) => Promise<readonly FileSystemFileHandle[]>,
  store: boolean,
  factory?: IDBFactory,
): Promise<void> {
  changes = changes
    .then(async () => {
      const files = await withLock(async () => {
        const stored = await readRecentHandles(factory);
        const changed = await next(
          (stored ?? recentFiles).slice(0, RECENT_FILE_COUNT),
        );
        if (store) {
          await writeRecentHandles(changed, factory);
        }
        return changed;
      });
      if (!(await isSameList(recentFiles, files))) {
        recentFiles = files;
        listeners.forEach((listener) => listener());
      }
    })
    // A listener that fails keeps no later change from being made.
    .catch(() => undefined);
  return changes;
}

/**
 * Runs the task under the origin's lock of the list, or without one where
 * the browser has no locks.
 */
function withLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = globalThis.navigator?.locks;
  return locks ? locks.request(LOCK, task) : task();
}

/**
 * Whether two lists hold the same files in the same order. A list read
 * again holds other handles of the same files.
 */
async function isSameList(
  files: readonly FileSystemFileHandle[],
  others: readonly FileSystemFileHandle[],
): Promise<boolean> {
  if (files.length !== others.length) {
    return false;
  }
  const same = await Promise.all(
    files.map((file, index) => isSameFile(file, others[index])),
  );
  return same.every((value) => value);
}

async function isSameFile(
  file: FileSystemFileHandle,
  other: FileSystemFileHandle,
): Promise<boolean> {
  try {
    return await file.isSameEntry(other);
  } catch {
    return false;
  }
}
