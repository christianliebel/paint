import { readRecentHandles, writeRecentHandles } from './recent-file-store';

/**
 * The list of recent files of the File menu: the files opened and saved
 * last, most recent first.
 *
 * Measured in Windows 95 Paint: File > Open (8 readings), Save As (8), the
 * Save of an untitled picture, which asks for a name (1), a Save of the
 * opened file (2), a dropped file (1) and the choice of an entry (4) put the
 * file at the top of the list. Cancelled dialogs (2), Edit > Copy To and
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
 * here it is stored at each change, so that it survives a reload. The list is
 * one for the whole origin, see readRecentHandles(), also for two
 * applications on one page.
 */
export const RECENT_FILE_COUNT = 4;

let recentFiles: readonly FileSystemFileHandle[] = [];
let loading: Promise<void> | undefined;
// Each change waits for the one before, as isSameEntry() takes a while.
let changes: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

/**
 * Returns the recent files, most recent first.
 */
export function getRecentFiles(): readonly FileSystemFileHandle[] {
  return recentFiles;
}

/**
 * Calls the given function whenever the list has changed. Returns the
 * function that stops that.
 */
export function onRecentFilesChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Reads the stored list, once per page, before the first change is made.
 */
export function loadRecentFiles(factory?: IDBFactory): Promise<void> {
  loading ??= change(async () => {
    const stored = await readRecentHandles(factory);
    return stored.slice(0, RECENT_FILE_COUNT);
  }, false);
  return loading;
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
  return change(async () => putFirst(recentFiles, handle), true, factory);
}

/**
 * Takes the file of the given handle off the list.
 */
export function forgetRecentFile(
  handle: FileSystemFileHandle,
  factory?: IDBFactory,
): Promise<void> {
  return change(async () => removeFile(recentFiles, handle), true, factory);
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
 * Makes a change to the list after the changes before it, tells of it, and
 * stores the list if the change is to be stored.
 */
function change(
  next: () => Promise<readonly FileSystemFileHandle[]>,
  store: boolean,
  factory?: IDBFactory,
): Promise<void> {
  if (store) {
    // A change is made to the stored list, never in place of it.
    void loadRecentFiles(factory);
  }
  changes = changes
    .then(async () => {
      recentFiles = await next();
      if (store) {
        await writeRecentHandles(recentFiles, factory);
      }
      listeners.forEach((listener) => listener());
    })
    // A listener that fails keeps no later change from being made.
    .catch(() => undefined);
  return changes;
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
