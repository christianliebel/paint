import { createIndexedDb, type FakeIndexedDb } from '../testing/indexed-db';

type RecentFiles = typeof import('./recent-files');

/**
 * Returns a handle of the file of the given path. Handles of one path are
 * the same file, as isSameEntry() tells, also when they are other objects.
 */
function createHandle(path: string): FileSystemFileHandle {
  return {
    kind: 'file',
    name: path.split('/').pop() ?? path,
    path,
    getFile: async () => ({ name: path }) as File,
    isSameEntry: async (other: FileSystemHandle) =>
      (other as unknown as { path: string }).path === path,
  } as unknown as FileSystemFileHandle;
}

function names(files: readonly FileSystemFileHandle[]): string[] {
  return files.map(({ name }) => name);
}

describe('the list of recent files', () => {
  let recent: RecentFiles;
  let database: FakeIndexedDb;

  beforeEach(() => {
    // Each test begins with a page of its own, whose list is not read yet.
    jest.resetModules();
    recent = jest.requireActual<RecentFiles>('./recent-files');
    database = createIndexedDb();
  });

  /**
   * Remembers the files of the paths one after the other.
   */
  async function remember(...paths: string[]): Promise<void> {
    for (const path of paths) {
      await recent.rememberRecentFile(createHandle(path), database.factory);
    }
  }

  function stored(): string[] {
    const list = database.stores.get('handles')?.get('list');
    return names(list as FileSystemFileHandle[]);
  }

  // Measured in Windows 95 Paint: File > Open, Save As and a dropped file put
  // the file at the top (8, 8 and 1 readings).
  test('puts a file at the top', async () => {
    await remember('a.bmp', 'b.bmp', 'c.bmp');

    expect(names(recent.getRecentFiles())).toEqual(['c.bmp', 'b.bmp', 'a.bmp']);
  });

  // Measured: the same file again is one entry, moved to the top (3).
  test('moves a file that is on the list to the top, once', async () => {
    await remember('a.bmp', 'b.bmp', 'c.bmp', 'a.bmp');

    expect(names(recent.getRecentFiles())).toEqual(['a.bmp', 'c.bmp', 'b.bmp']);
  });

  // Measured: a Save of the opened file whose entry is first leaves the
  // order as it is (1).
  test('leaves the order of a file that is at the top', async () => {
    await remember('a.bmp', 'b.bmp', 'b.bmp');

    expect(names(recent.getRecentFiles())).toEqual(['b.bmp', 'a.bmp']);
  });

  test('tells two files of one name apart', async () => {
    await remember('one/a.bmp', 'two/a.bmp');

    expect(recent.getRecentFiles()).toHaveLength(2);
  });

  // Measured: with more than four the oldest drops (6).
  test('keeps four files, the oldest dropping', async () => {
    await remember('a.bmp', 'b.bmp', 'c.bmp', 'd.bmp', 'e.bmp');

    expect(names(recent.getRecentFiles())).toEqual([
      'e.bmp',
      'd.bmp',
      'c.bmp',
      'b.bmp',
    ]);
  });

  test('adds no file without a handle', async () => {
    await remember('a.bmp');

    await recent.rememberRecentFile(undefined, database.factory);
    await recent.rememberRecentFile(null, database.factory);

    expect(names(recent.getRecentFiles())).toEqual(['a.bmp']);
  });

  test('adds no file whose handle cannot be compared', async () => {
    const handle = { kind: 'file', name: 'x.png' } as FileSystemFileHandle;

    await recent.rememberRecentFile(handle, database.factory);

    expect(recent.getRecentFiles()).toEqual([]);
  });

  test('keeps a file whose comparison fails as another file', async () => {
    const failing = {
      ...createHandle('a.bmp'),
      isSameEntry: async () => {
        throw new Error('NotFoundError');
      },
    } as unknown as FileSystemFileHandle;
    await recent.rememberRecentFile(failing, database.factory);

    await remember('b.bmp');

    expect(names(recent.getRecentFiles())).toEqual(['b.bmp', 'a.bmp']);
  });

  test('takes a file off the list', async () => {
    await remember('a.bmp', 'b.bmp', 'c.bmp');

    await recent.forgetRecentFile(createHandle('b.bmp'), database.factory);

    expect(names(recent.getRecentFiles())).toEqual(['c.bmp', 'a.bmp']);
    expect(stored()).toEqual(['c.bmp', 'a.bmp']);
  });

  // The application's own: the list is stored at each change.
  test('stores the list at each change', async () => {
    await remember('a.bmp');
    expect(stored()).toEqual(['a.bmp']);

    await remember('b.bmp');
    expect(stored()).toEqual(['b.bmp', 'a.bmp']);
  });

  test('reads the stored list of the page before', async () => {
    await remember('a.bmp', 'b.bmp');
    jest.resetModules();
    recent = jest.requireActual<RecentFiles>('./recent-files');
    expect(recent.getRecentFiles()).toEqual([]);

    await recent.loadRecentFiles(database.factory);

    expect(names(recent.getRecentFiles())).toEqual(['b.bmp', 'a.bmp']);
  });

  test('reads the stored list once per page', async () => {
    await recent.loadRecentFiles(database.factory);
    await recent.loadRecentFiles(database.factory);

    expect(database.opened).toBe(1);
  });

  test('reads at most four stored files', async () => {
    await remember('a.bmp');
    database.stores.get('handles')?.set(
      'list',
      ['a', 'b', 'c', 'd', 'e'].map((name) => createHandle(name)),
    );
    jest.resetModules();
    recent = jest.requireActual<RecentFiles>('./recent-files');

    await recent.loadRecentFiles(database.factory);

    expect(names(recent.getRecentFiles())).toEqual(['a', 'b', 'c', 'd']);
  });

  test('adds a file to the stored list, not in place of it', async () => {
    await remember('a.bmp', 'b.bmp');
    jest.resetModules();
    recent = jest.requireActual<RecentFiles>('./recent-files');

    await remember('c.bmp');

    expect(names(recent.getRecentFiles())).toEqual(['c.bmp', 'b.bmp', 'a.bmp']);
    expect(stored()).toEqual(['c.bmp', 'b.bmp', 'a.bmp']);
  });

  test('makes changes given at once one after the other', async () => {
    const handles = ['a.bmp', 'b.bmp', 'c.bmp'].map((name) =>
      createHandle(name),
    );

    await Promise.all(
      handles.map((handle) =>
        recent.rememberRecentFile(handle, database.factory),
      ),
    );

    expect(names(recent.getRecentFiles())).toEqual(['c.bmp', 'b.bmp', 'a.bmp']);
  });

  test('keeps the list for the page where it cannot be stored', async () => {
    database.failOpen = true;

    await remember('a.bmp', 'b.bmp');

    expect(names(recent.getRecentFiles())).toEqual(['b.bmp', 'a.bmp']);
  });

  test('tells of each change until told to stop', async () => {
    await recent.loadRecentFiles(database.factory);
    const listener = jest.fn();
    const stop = recent.onRecentFilesChange(listener);

    await remember('a.bmp');
    await recent.forgetRecentFile(createHandle('a.bmp'), database.factory);
    stop();
    await remember('b.bmp');

    expect(listener).toHaveBeenCalledTimes(2);
  });

  test('makes the next change after a listener that fails', async () => {
    recent.onRecentFilesChange(() => {
      throw new Error('failed');
    });

    await remember('a.bmp');
    await remember('b.bmp');

    expect(names(recent.getRecentFiles())).toEqual(['b.bmp', 'a.bmp']);
    expect(stored()).toEqual(['b.bmp', 'a.bmp']);
  });

  test('tells of the list that was read', async () => {
    const listener = jest.fn(() =>
      expect(recent.getRecentFiles()).toHaveLength(1),
    );
    await remember('a.bmp');
    jest.resetModules();
    recent = jest.requireActual<RecentFiles>('./recent-files');
    recent.onRecentFilesChange(listener);

    await recent.loadRecentFiles(database.factory);

    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('getRecentFileCaption', () => {
  const { getRecentFileCaption } =
    jest.requireActual<RecentFiles>('./recent-files');

  // Measured in Windows 95 Paint: "1 Rca" for RCA.BMP, "4 setup" for
  // setup.bmp; the browser gives the name as it is stored.
  test.each([
    [0, 'RCA.BMP', '1 RCA'],
    [3, 'setup.bmp', '4 setup'],
    [1, 'Confidential.bmp', '2 Confidential'],
    [
      2,
      'RC long name with very many characters in it.bmp',
      '3 RC long name with very many characters in it',
    ],
    [0, 'picture.png', '1 picture'],
    [0, 'archive.tar.png', '1 archive.tar'],
    [0, 'README', '1 README'],
    [0, '.hidden', '1 .hidden'],
    [0, 'dot.', '1 dot'],
  ])('entry %i of %s is "%s"', (index, name, caption) => {
    expect(getRecentFileCaption(index, name)).toBe(caption);
  });
});
