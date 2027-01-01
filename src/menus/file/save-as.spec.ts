import { fileSave } from 'browser-fs-access';
import { createDocument } from '../../data/document';
import {
  handleUnsavedChanges,
  hasUnsavedChanges,
} from '../../helpers/handle-unsaved-changes';
import type { History } from '../../helpers/history';
import { showMessageBox } from '../../helpers/message-box';
import { replaceDocument } from '../../helpers/update-document-context';
import { readPicture } from '../../helpers/read-picture';
import { rememberRecentFile } from '../../helpers/recent-files';
import type { DrawingContext } from '../../models/drawing-context';
import { SaveAction } from './save';
import { SaveAsAction } from './save-as';

// Whether the File System Access API is there, as the library tells.
const mockFileSystemAccess = { supported: false };

jest.mock('browser-fs-access', () => ({
  fileSave: jest.fn(),
  get supported() {
    return mockFileSystemAccess.supported;
  },
}));
jest.mock('../../helpers/read-picture', () => ({ readPicture: jest.fn() }));
jest.mock('../../helpers/message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('../../helpers/recent-files', () => ({
  rememberRecentFile: jest.fn(),
}));

const fileSaveMock = jest.mocked(fileSave);

/**
 * Returns the handle of a file of the given name that can be read, or that
 * is gone (deleted or moved) and cannot be read any more.
 */
function readableFile(name: string, gone = false): FileSystemFileHandle {
  return {
    name,
    getFile: async () => {
      if (gone) {
        throw new DOMException('Gone', 'NotFoundError');
      }
      return new Blob();
    },
  } as unknown as FileSystemFileHandle;
}
const readPictureMock = jest.mocked(readPicture);

/**
 * Lets readPicture() call the given function when the picture is read, and
 * make every file of that picture from what it returns.
 */
function readPictureAs(read: () => unknown): void {
  readPictureMock.mockImplementation(() => {
    const file = read() as Blob;
    return async () => file;
  });
}
const showMessageBoxMock = jest.mocked(showMessageBox);

// Measured in Windows 95: File > Save closes an open polygon first, so the
// saved picture contains it.
describe.each([
  ['SaveAsAction', () => new SaveAsAction(), undefined],
  ['SaveAction without a file', () => new SaveAction(), undefined],
  ['SaveAction with a file', () => new SaveAction(), readableFile('image.png')],
])('%s', (_name, createAction, handle) => {
  let calls: string[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    calls = [];
    drawingContext = {
      canvas: {},
      document: { title: 'image.png', dirty: false, handle },
      history: {
        commit: () => calls.push('commit'),
      } as unknown as History,
      element: null,
      tool: {
        instance: {
          onFinish: () => {
            calls.push('finish');
            return true;
          },
        },
      },
    } as unknown as DrawingContext;

    readPictureMock.mockReset();
    readPictureAs(() => {
      calls.push('read the picture');
      return new Blob();
    });
    fileSaveMock.mockReset();
    fileSaveMock.mockImplementation(async () => {
      calls.push('save');
      return null;
    });
  });

  test('lets the tool finish its shape before the picture is saved', async () => {
    await createAction().execute(drawingContext);

    expect(calls.slice(0, 2)).toEqual(['finish', 'commit']);
    expect(calls.slice(-2)).toEqual(['read the picture', 'save']);
  });
});

describe('the changed flag after saving', () => {
  const savedHandle = { name: 'saved.png' } as FileSystemFileHandle;
  let drawingContext: DrawingContext;

  function createContext(handle?: FileSystemFileHandle): DrawingContext {
    const document = createDocument();
    Object.assign(document, { title: 'image.png', handle });
    document.dirty = true;
    return {
      canvas: {},
      document,
      history: { commit: jest.fn() } as unknown as History,
      element: null,
      tool: {},
    } as unknown as DrawingContext;
  }

  /**
   * Returns a promise and the function that resolves it.
   */
  function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
    let resolve: (value: T) => void = () => undefined;
    const promise = new Promise<T>((done) => (resolve = done));
    return { promise, resolve };
  }

  beforeEach(() => {
    drawingContext = createContext();
    readPictureMock.mockReset();
    readPictureAs(() => new Blob());
    fileSaveMock.mockReset();
    fileSaveMock.mockResolvedValue(savedHandle);
    showMessageBoxMock.mockReset();
  });

  // Measured in Windows 95: after File > Save of a titled picture, File >
  // New asks nothing.
  test('is cleared by Save to the file of the picture', async () => {
    drawingContext = createContext(readableFile('image.png'));

    await new SaveAction().execute(drawingContext);

    expect(fileSaveMock).toHaveBeenCalledWith(
      expect.any(Blob),
      undefined,
      drawingContext.document.handle,
      true,
    );
    expect(drawingContext.document.dirty).toBe(false);
    expect(drawingContext.document.title).toBe('image.png');
  });

  // Measured in Windows 95: File > Save of an untitled picture opens Save
  // As, and after it File > New asks nothing.
  test.each([
    ['SaveAction without a file', () => new SaveAction()],
    ['SaveAsAction', () => new SaveAsAction()],
  ])('is cleared by %s', async (_name, createAction) => {
    await createAction().execute(drawingContext);

    expect(drawingContext.document.dirty).toBe(false);
    expect(drawingContext.document.handle).toBe(savedHandle);
    expect(drawingContext.document.title).toBe('saved.png');
  });

  test('is cleared by a download, which counts as saved', async () => {
    fileSaveMock.mockResolvedValue(null);

    await new SaveAsAction().execute(drawingContext);

    expect(drawingContext.document.dirty).toBe(false);
    expect(drawingContext.document.title).toBe('image.png');
  });

  test.each([
    ['a cancelled file dialog', new DOMException('Aborted', 'AbortError')],
    ['a file that cannot be written', new Error('Disk full')],
  ])('stays as it was after %s', async (_name, error) => {
    fileSaveMock.mockRejectedValue(error);

    await expect(new SaveAction().execute(drawingContext)).rejects.toBe(error);
    expect(drawingContext.document.dirty).toBe(true);

    drawingContext.document.dirty = false;
    await expect(new SaveAction().execute(drawingContext)).rejects.toBe(error);
    expect(drawingContext.document.dirty).toBe(false);
  });

  // Measured in Windows 95 Paint: Save As (8 readings), the Save of an
  // untitled picture (1) and the Save of the opened file (2) put the file at
  // the top of the list of recent files.
  test.each([
    ['Save As', () => new SaveAsAction(), undefined],
    ['Save of an untitled picture', () => new SaveAction(), undefined],
    ['Save of the file', () => new SaveAction(), readableFile('image.png')],
  ])(
    '%s puts the file on the list of recent files',
    async (_name, createAction, handle) => {
      const remember = jest.mocked(rememberRecentFile);
      remember.mockReset();
      drawingContext = createContext(handle);
      fileSaveMock.mockImplementation(
        async (_blob, _options, existing) => existing ?? savedHandle,
      );

      await createAction().execute(drawingContext);

      expect(remember).toHaveBeenCalledTimes(1);
      expect(remember).toHaveBeenCalledWith(handle ?? savedHandle);
    },
  );

  // Measured: a cancelled Save As adds nothing (2).
  test('puts nothing on the list of recent files for a cancelled save', async () => {
    const remember = jest.mocked(rememberRecentFile);
    remember.mockReset();
    fileSaveMock.mockRejectedValue(new DOMException('Aborted', 'AbortError'));

    await expect(new SaveAsAction().execute(drawingContext)).rejects.toThrow();

    expect(remember).not.toHaveBeenCalled();
  });

  test('stays set by a change while the file is written', async () => {
    fileSaveMock.mockImplementation(async () => {
      drawingContext.document.dirty = true;
      return savedHandle;
    });

    await new SaveAsAction().execute(drawingContext);

    expect(drawingContext.document.dirty).toBe(true);
    expect(drawingContext.document.title).toBe('saved.png');
  });

  // The picture is read when the save is chosen, its file made later.
  test('stays set by a change while the picture is read', async () => {
    readPictureAs(() => {
      drawingContext.document.dirty = true;
      return new Blob();
    });

    await new SaveAsAction().execute(drawingContext);

    expect(drawingContext.document.dirty).toBe(true);
  });

  // File > New sets the flag of the new picture back while the file of the
  // picture before is still being written.
  test('stays set by a change of a new picture while the file is written', async () => {
    fileSaveMock.mockImplementation(async () => {
      drawingContext.document.dirty = false;
      drawingContext.document.dirty = true;
      return savedHandle;
    });

    await new SaveAction().execute(drawingContext);

    expect(drawingContext.document.dirty).toBe(true);
  });

  describe('with saves that overlap', () => {
    /**
     * Returns the handle of a file that the File System Access API knows by
     * its name.
     */
    function fileHandle(name: string): FileSystemFileHandle {
      return {
        name,
        isSameEntry: async (other: FileSystemFileHandle) => other.name === name,
        getFile: async () => new Blob(),
      } as FileSystemFileHandle;
    }

    const x = fileHandle('x.png');
    const y = fileHandle('y.png');
    let picture: string;
    let writes: { resolve: (value: FileSystemFileHandle) => void }[];

    /**
     * Starts File > Save of the picture as it is now; its write ends when
     * the test resolves it.
     */
    function save(): Promise<void> {
      return new SaveAction().execute(drawingContext);
    }

    function saveAs(): Promise<void> {
      return new SaveAsAction().execute(drawingContext);
    }

    /**
     * Changes the picture, as a stroke does.
     */
    function draw(): void {
      picture += '+';
      drawingContext.document.dirty = true;
    }

    function tick(): Promise<void> {
      return new Promise((resolve) => setTimeout(resolve));
    }

    /**
     * Ends the write of the save that was started as the given one, into
     * the given file: the one that the file dialog of a Save As returns.
     */
    async function end(index: number, file = x): Promise<void> {
      await tick();
      writes[index].resolve(file);
      await tick();
    }

    beforeEach(() => {
      drawingContext = createContext(x);
      picture = 'first';
      writes = [];
      readPictureAs(() => picture);
      fileSaveMock.mockImplementation(() => {
        const write = deferred<FileSystemFileHandle>();
        writes.push(write);
        return write.promise;
      });
    });

    // Another picture in the canvas and no file for the document, as after
    // File > New, while the second save is still writing.
    test('writes each picture as it was when its save was chosen', async () => {
      void save();
      picture = 'second';
      drawingContext.document.dirty = true;
      void save();
      picture = 'new';
      drawingContext.document.handle = undefined;
      await end(0);
      await end(1);

      expect(fileSaveMock.mock.calls).toEqual([
        ['first', undefined, x, true],
        ['second', undefined, x, true],
      ]);
    });

    test('clears the flag only by a save that ran alone', async () => {
      void save();
      void save();
      await end(0);
      await end(1);
      expect(drawingContext.document.dirty).toBe(true);

      void save();
      await end(2);
      expect(drawingContext.document.dirty).toBe(false);
    });

    // The first write never ends: the saves after it end and the question's
    // Yes goes on, but the picture keeps counting as changed.
    test('does not wait for a save whose write never ends', async () => {
      void save();
      const second = save();
      await end(1);
      await second;
      expect(drawingContext.document.dirty).toBe(true);

      showMessageBoxMock.mockResolvedValue('yes');
      const answered = handleUnsavedChanges(drawingContext);
      await end(2);
      await answered;
      expect(fileSaveMock).toHaveBeenCalledTimes(3);
    });

    test.each([
      ['in the order they began', [0, 1, 2]],
      ['the last one first', [2, 0, 1]],
      ['the first one last', [1, 2, 0]],
    ])(
      'leaves the flag set by three saves, ended %s',
      async (_order, order) => {
        for (let i = 0; i < 3; i++) {
          void save();
        }
        const dirty: boolean[] = [];
        for (const index of order) {
          await end(index);
          dirty.push(drawingContext.document.dirty);
        }

        expect(dirty).toEqual([true, true, true]);
      },
    );

    // The Save that ends last wrote x.png, which Save As has made another
    // file than the document's: y.png lacks the stroke.
    test('keeps the flag of a Save to the file before a Save As', async () => {
      void saveAs();
      draw();
      void save();
      await end(0, y);
      expect(drawingContext.document.handle).toBe(y);
      await end(1);

      expect(drawingContext.document.dirty).toBe(true);
    });

    test.each([
      ['Save As, Save, Save', [saveAs, save, save]],
      ['Save, Save As, Save', [save, saveAs, save]],
    ])(
      'keeps the flag after %s with strokes between',
      async (_name, actions) => {
        for (const action of actions) {
          draw();
          void action();
          // File > Save asks whether the file can still be read first.
          await tick();
        }
        for (let i = 0; i < 3; i++) {
          await end(i, actions[i] === saveAs ? y : x);
        }

        expect(drawingContext.document.dirty).toBe(true);
      },
    );

    // File > New or File > Open has put another picture in the document's
    // place, as replaceDocument() does for them.
    test('leaves the flag of a picture that took the place of the saved one', async () => {
      drawingContext.document.dirty = false;
      void save();
      void save();
      await end(1);
      replaceDocument(undefined, 'untitled', drawingContext);

      await end(0);
      expect(drawingContext.document.dirty).toBe(false);
    });

    test.each([
      ['marks the new picture changed', y, true],
      ['leaves the flag of the new picture', x, false],
    ])(
      'with a save of the picture before into the file of the new one ending last: %s',
      async (_name, oldFile, dirty) => {
        void saveAs();
        replaceDocument(undefined, 'untitled', drawingContext);
        void saveAs();
        await end(1, y);
        expect(drawingContext.document.handle).toBe(y);

        await end(0, oldFile);
        expect(drawingContext.document.dirty).toBe(dirty);
      },
    );

    // Yet another picture takes the place while the files are compared.
    test('leaves the flag of a picture that took the place during the comparison', async () => {
      const compared = {
        name: 'y.png',
        isSameEntry: async () => {
          replaceDocument(undefined, 'untitled', drawingContext);
          return true;
        },
      } as unknown as FileSystemFileHandle;
      void saveAs();
      replaceDocument(undefined, 'untitled', drawingContext);
      void saveAs();
      await end(1, y);

      await end(0, compared);
      expect(drawingContext.document.dirty).toBe(false);
    });

    // The saves of the picture before do not count for the new one. The
    // first write has not ended until the last lines of the test, as one
    // that never ends.
    test('clears the flag of a new picture while a save of the one before is still writing', async () => {
      const old = save();
      await tick();
      replaceDocument(undefined, 'untitled', drawingContext);
      draw();
      void saveAs();
      await end(1, y);
      expect(drawingContext.document.dirty).toBe(false);

      draw();
      void save();
      await end(2, y);
      expect(drawingContext.document.dirty).toBe(false);
      expect(drawingContext.document.saves?.inFlight).toBe(0);

      await end(0);
      await old;
      expect(drawingContext.document.saves?.inFlight).toBe(0);
      expect(drawingContext.document.dirty).toBe(false);
    });

    test.each([
      [
        'the files cannot be compared',
        y,
        async (): Promise<boolean> => Promise.reject(new Error('gone')),
      ],
      [
        'the document has no file',
        undefined,
        async (): Promise<boolean> => true,
      ],
    ])(
      'leaves the flag of a new picture when %s',
      async (_name, newFile, isSameEntry) => {
        const ended = saveAs();
        replaceDocument(newFile, 'untitled', drawingContext);
        await end(0, { name: 'y.png', isSameEntry } as never);

        await expect(ended).resolves.toBeUndefined();
        expect(drawingContext.document.dirty).toBe(false);
      },
    );

    // The later save has put its picture into the file, and the earlier one
    // has overwritten it with the older picture.
    test('marks the picture changed when an earlier save ends last', async () => {
      drawingContext.document.dirty = false;
      void save();
      void save();
      await end(1);
      expect(drawingContext.document.dirty).toBe(false);

      await end(0);
      expect(drawingContext.document.dirty).toBe(true);
    });
  });

  test('writes after a save that has failed', async () => {
    drawingContext = createContext(readableFile('image.png'));
    const error = new Error('Disk full');
    fileSaveMock
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce(savedHandle);

    await expect(new SaveAction().execute(drawingContext)).rejects.toBe(error);
    await new SaveAction().execute(drawingContext);
    expect(fileSaveMock).toHaveBeenCalledTimes(2);
    expect(drawingContext.document.dirty).toBe(false);
  });

  // File > New or File > Open replaces the picture while the file of the
  // picture before is still being written.
  test.each([
    ['SaveAsAction', () => new SaveAsAction()],
    ['SaveAction without a file', () => new SaveAction()],
  ])(
    '%s does not name a picture that took its place after the file',
    async (_name, createAction) => {
      fileSaveMock.mockImplementation(async () => {
        replaceDocument(undefined, 'untitled', drawingContext);
        drawingContext.document.dirty = true;
        return savedHandle;
      });

      await createAction().execute(drawingContext);

      expect(drawingContext.document.title).toBe('untitled');
      expect(drawingContext.document.handle).toBeUndefined();
      expect(drawingContext.document.dirty).toBe(true);
    },
  );

  // The drawing context is replaced by a copy while the file is written.
  test('is cleared in the drawing context of now', async () => {
    drawingContext = createContext(readableFile('image.png'));
    const current = createContext();
    drawingContext.element = { drawingContext: current } as never;

    await new SaveAction().execute(drawingContext);

    expect(current.document.dirty).toBe(false);
  });

  // Measured in Windows 95: Yes to "Save changes to untitled?" saves, and
  // Paint goes on with the new picture without asking again.
  test('is cleared by Yes to the question to save', async () => {
    showMessageBoxMock.mockResolvedValue('yes');

    await handleUnsavedChanges(drawingContext);
    await handleUnsavedChanges(drawingContext);

    expect(showMessageBoxMock).toHaveBeenCalledTimes(1);
    expect(fileSaveMock).toHaveBeenCalledTimes(1);
    expect(hasUnsavedChanges(drawingContext)).toBe(false);
  });

  // The question goes away with the error, and the picture still counts as
  // changed.
  test('stays set after Yes and a cancelled Save As', async () => {
    showMessageBoxMock.mockResolvedValue('yes');
    fileSaveMock.mockRejectedValue(new DOMException('Aborted', 'AbortError'));

    await expect(handleUnsavedChanges(drawingContext)).rejects.toThrow();
    expect(hasUnsavedChanges(drawingContext)).toBe(true);
  });
});

describe('the type of the file', () => {
  let drawingContext: DrawingContext;
  let names: string[];

  beforeEach(() => {
    const document = createDocument();
    Object.assign(document, { title: 'image.png' });
    drawingContext = {
      canvas: {},
      document,
      history: { commit: jest.fn() } as unknown as History,
      element: null,
      tool: {},
    } as unknown as DrawingContext;
    names = [];
    readPictureMock.mockReset();
    // The file of the picture says the name it was made for.
    readPictureMock.mockImplementation(() => async (fileName) => {
      names.push(fileName);
      return fileName as unknown as Blob;
    });
    fileSaveMock.mockReset();
  });

  afterEach(() => {
    mockFileSystemAccess.supported = false;
  });

  /**
   * Lets the save picker return a file of the given name, and returns what
   * is written into it.
   */
  function pick(name: string): Promise<unknown> {
    return new Promise((resolve) => {
      fileSaveMock.mockImplementation(
        async (file, _types, _handle, _throw, shown) => {
          const handle = { name } as FileSystemFileHandle;
          shown?.(handle);
          resolve(await file);
          return handle;
        },
      );
    });
  }

  test('offers PNG first, then the 24-bit bitmap', async () => {
    mockFileSystemAccess.supported = true;
    void pick('image.png');

    await new SaveAsAction().execute(drawingContext);

    expect(fileSaveMock.mock.calls[0][1]).toEqual([
      {
        fileName: 'image.png',
        extensions: ['.png'],
        mimeTypes: ['image/png'],
        description: 'PNG',
      },
      {
        extensions: ['.bmp', '.dib'],
        mimeTypes: ['image/bmp'],
        description: '24-bit Bitmap',
      },
    ]);
  });

  test.each([
    ['x.bmp', 'x.bmp'],
    ['X.DIB', 'X.DIB'],
    ['x.png', 'x.png'],
    ['x', 'x'],
  ])(
    'writes into a picked %s the file made for that name',
    async (name, made) => {
      mockFileSystemAccess.supported = true;
      const written = pick(name);

      await new SaveAsAction().execute(drawingContext);

      expect(names).toEqual([made]);
      await expect(written).resolves.toBe(made);
      expect(drawingContext.document.title).toBe(name);
    },
  );

  test('makes no file when the save picker is cancelled', async () => {
    mockFileSystemAccess.supported = true;
    const error = new DOMException('Aborted', 'AbortError');
    fileSaveMock.mockRejectedValue(error);

    await expect(new SaveAsAction().execute(drawingContext)).rejects.toBe(
      error,
    );
    expect(names).toEqual([]);
  });

  // The application's own rule: a download is always a PNG.
  test('writes a PNG without the File System Access API', async () => {
    drawingContext.document.title = 'photo.bmp';
    fileSaveMock.mockResolvedValue(null);

    await new SaveAsAction().execute(drawingContext);

    expect(names).toEqual(['photo.png']);
    expect(fileSaveMock).toHaveBeenCalledWith('photo.png', {
      fileName: 'photo.png',
      extensions: ['.png'],
      mimeTypes: ['image/png'],
      description: 'PNG',
    });
  });

  // The application's own rule: the file of the document is gone, and the
  // picker of Save As asks for another one.
  test.each([
    ['x.bmp', 'new.png'],
    ['x.png', 'new.bmp'],
  ])(
    'writes into a file picked instead of the gone %s the file made for %s',
    async (gone, name) => {
      mockFileSystemAccess.supported = true;
      drawingContext.document.title = gone;
      drawingContext.document.handle = readableFile(gone, true);
      const written = pick(name);

      await new SaveAction().execute(drawingContext);

      expect(names).toEqual([name]);
      await expect(written).resolves.toBe(name);
      expect(fileSaveMock.mock.calls[0][2]).toBeNull();
      expect(drawingContext.document.handle?.name).toBe(name);
      expect(drawingContext.document.title).toBe(name);
    },
  );

  test.each(['image.bmp', 'image.DIB', 'image.png', 'image.gif'])(
    'writes the file of a document from %s by File > Save',
    async (name) => {
      const handle = readableFile(name);
      drawingContext.document.handle = handle;
      fileSaveMock.mockResolvedValue(handle);

      await new SaveAction().execute(drawingContext);

      expect(names).toEqual([name]);
      expect(fileSaveMock).toHaveBeenCalledWith(name, undefined, handle, true);
    },
  );
});

describe('createDocument', () => {
  // Undo and Repeat do not write the flag, so they do not count.
  test('counts every time the picture is marked changed', () => {
    const document = createDocument();
    expect([document.dirty, document.changes]).toEqual([false, 0]);

    document.dirty = true;
    document.dirty = true;
    document.dirty = false;
    expect([document.dirty, document.changes]).toEqual([false, 2]);
  });
});
