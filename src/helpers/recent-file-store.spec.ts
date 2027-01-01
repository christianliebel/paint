import { createIndexedDb } from '../testing/indexed-db';
import { readRecentHandles, writeRecentHandles } from './recent-file-store';

function createHandle(name: string): FileSystemFileHandle {
  return {
    kind: 'file',
    name,
    getFile: async () => ({ name }) as File,
  } as FileSystemFileHandle;
}

describe('the store of the recent files', () => {
  test('gives no handles before any were stored', async () => {
    const database = createIndexedDb();

    expect(await readRecentHandles(database.factory)).toEqual([]);
  });

  test('gives back the stored handles in their order', async () => {
    const database = createIndexedDb();
    const handles = [createHandle('b.png'), createHandle('a.bmp')];

    await writeRecentHandles(handles, database.factory);

    expect(await readRecentHandles(database.factory)).toEqual(handles);
  });

  test('replaces the handles stored before', async () => {
    const database = createIndexedDb();
    const first = createHandle('first.png');
    const second = createHandle('second.png');
    await writeRecentHandles([first], database.factory);

    await writeRecentHandles([second, first], database.factory);

    expect(await readRecentHandles(database.factory)).toEqual([second, first]);
  });

  test('stores a list of its own, not the one it is given', async () => {
    const database = createIndexedDb();
    const handles = [createHandle('a.png')];

    await writeRecentHandles(handles, database.factory);
    handles.push(createHandle('b.png'));

    expect(await readRecentHandles(database.factory)).toHaveLength(1);
  });

  test('passes over stored values that are no handles of files', async () => {
    const database = createIndexedDb();
    const handle = createHandle('a.png');
    await writeRecentHandles([handle], database.factory);
    database.stores
      .get('handles')
      ?.set('list', [
        { kind: 'directory', name: 'folder', getFile: () => undefined },
        'a.png',
        null,
        { kind: 'file', name: 'b.png' },
        handle,
      ]);

    expect(await readRecentHandles(database.factory)).toEqual([handle]);
  });

  test('gives no handles for a stored value that is no list', async () => {
    const database = createIndexedDb();
    await writeRecentHandles([], database.factory);
    database.stores.get('handles')?.set('list', createHandle('a.png'));

    expect(await readRecentHandles(database.factory)).toEqual([]);
  });

  test('tells where the database cannot be opened', async () => {
    const database = createIndexedDb();
    await writeRecentHandles([createHandle('a.png')], database.factory);
    database.failOpen = true;

    expect(await readRecentHandles(database.factory)).toBeUndefined();
  });

  test('keeps the list before where the database cannot be written', async () => {
    const database = createIndexedDb();
    const handle = createHandle('a.png');
    await writeRecentHandles([handle], database.factory);
    database.failWrite = true;

    await expect(
      writeRecentHandles([createHandle('b.png')], database.factory),
    ).resolves.toBeUndefined();
    database.failWrite = false;

    expect(await readRecentHandles(database.factory)).toEqual([handle]);
  });

  test('stores nothing where the database cannot be opened', async () => {
    const database = createIndexedDb();
    database.failOpen = true;

    await expect(
      writeRecentHandles([createHandle('a.png')], database.factory),
    ).resolves.toBeUndefined();

    expect(database.stores.size).toBe(0);
  });

  test('works without a database of the origin', async () => {
    expect(globalThis.indexedDB).toBeUndefined();

    expect(await readRecentHandles()).toBeUndefined();
    await expect(
      writeRecentHandles([createHandle('a.png')]),
    ).resolves.toBeUndefined();
  });

  test('opens and closes the database once per read and per write', async () => {
    const database = createIndexedDb();

    await writeRecentHandles([createHandle('a.png')], database.factory);
    expect(database.closed).toBe(1);
    await readRecentHandles(database.factory);

    expect(database.opened).toBe(2);
    expect(database.closed).toBe(2);
  });
});
