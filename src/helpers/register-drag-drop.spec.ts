import type { DrawingContext } from '../models/drawing-context';
import { isDialogOpen } from './dialog';
import { hasUnsavedChanges } from './handle-unsaved-changes';
import { openDocument, refuseDroppedFolder } from './open-document';
import { registerDragDrop } from './register-drag-drop';

jest.mock('./dialog', () => ({ isDialogOpen: jest.fn() }));
jest.mock('./handle-unsaved-changes', () => ({
  hasUnsavedChanges: jest.fn(() => false),
}));
jest.mock('./open-document', () => ({
  openDocument: jest.fn(),
  refuseDroppedFolder: jest.fn(),
}));

const isDialogOpenMock = jest.mocked(isDialogOpen);
const openDocumentMock = jest.mocked(openDocument);

type Listener = (event: unknown) => Promise<void> | void;
type Element = HTMLElement & { drawingContext: DrawingContext };

interface FakeItem {
  kind: string;
  getAsFile: () => File | null;
  getAsFileSystemHandle?: () => Promise<FileSystemHandle | null>;
  webkitGetAsEntry?: () => { isDirectory: boolean; name: string } | null;
}

interface FakeEvent {
  dataTransfer: {
    types: string[];
    items: FakeItem[];
    dropEffect: string;
  };
  preventDefault: jest.Mock;
}

const drawingContext = { element: {} } as DrawingContext;
let listeners: Map<string, Listener>;
let element: Element;

beforeEach(() => {
  jest.clearAllMocks();
  isDialogOpenMock.mockReturnValue(false);
  listeners = new Map();
  element = {
    drawingContext,
    addEventListener: (type: string, listener: Listener) =>
      listeners.set(type, listener),
  } as unknown as Element;
  registerDragDrop(element);
});

function fileItem(file: File, handle?: FileSystemHandle | null): FakeItem {
  return {
    kind: 'file',
    getAsFile: () => file,
    ...(handle === undefined
      ? {}
      : { getAsFileSystemHandle: async () => handle }),
  };
}

function handleOf(file: File): FileSystemFileHandle {
  return {
    kind: 'file',
    name: file.name,
    getFile: async () => file,
  } as unknown as FileSystemFileHandle;
}

function eventOf(types: string[], items: FakeItem[] = []): FakeEvent {
  return {
    // The browser's own choice for a file from a folder window.
    dataTransfer: { types, items, dropEffect: 'copy' },
    preventDefault: jest.fn(),
  };
}

async function send(type: string, event: FakeEvent): Promise<void> {
  await (listeners.get(type) as Listener)(event);
}

const PICTURE = new File(['png'], 'picture.png', { type: 'image/png' });

describe('a drag that carries files', () => {
  test('is accepted with the drop effect of the browser', async () => {
    const event = eventOf(['Files']);

    await send('dragover', event);

    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(event.dataTransfer.dropEffect).toBe('copy');
  });

  test('opens the dropped file with its handle', async () => {
    const handle = handleOf(PICTURE);
    const event = eventOf(['Files'], [fileItem(PICTURE, handle)]);

    await send('drop', event);

    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, handle, drawingContext, true],
    ]);
  });

  test('opens the file without a handle where the browser has none', async () => {
    const event = eventOf(['Files'], [fileItem(PICTURE)]);

    await send('drop', event);

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, undefined, drawingContext, true],
    ]);
  });

  test('opens the file without a handle where none is given', async () => {
    const event = eventOf(['Files'], [fileItem(PICTURE, null)]);

    await send('drop', event);

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, undefined, drawingContext, true],
    ]);
  });

  test('takes the files before the data of the drop is emptied', async () => {
    let isEmptied = false;
    const item: FakeItem = {
      kind: 'file',
      getAsFile: () => (isEmptied ? null : PICTURE),
      getAsFileSystemHandle: async () => null,
    };
    const event = eventOf(['Files']);
    Object.defineProperty(event.dataTransfer, 'items', {
      get: () => (isEmptied ? [] : [item]),
    });

    const dropped = send('drop', event);
    // The browser empties the data once the listener has returned.
    isEmptied = true;
    await dropped;

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, undefined, drawingContext, true],
    ]);
  });

  test('passes over a folder and things that are no files', async () => {
    const folder = { kind: 'directory' } as FileSystemHandle;
    const handle = handleOf(PICTURE);
    const event = eventOf(
      ['text/plain', 'Files'],
      [
        { kind: 'string', getAsFile: () => null },
        fileItem(new File([], 'folder'), folder),
        fileItem(PICTURE, handle),
      ],
    );

    await send('drop', event);

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, handle, drawingContext, true],
    ]);
  });

  describe('with a folder and a bitmap', () => {
    const folder = { kind: 'directory', name: 'ipoint' } as FileSystemHandle;
    let calls: string[];
    let event: FakeEvent;

    beforeEach(() => {
      calls = [];
      openDocumentMock.mockImplementation(async () => {
        calls.push('open');
        return true;
      });
      jest.mocked(refuseDroppedFolder).mockImplementation(async () => {
        calls.push('folder');
      });
      event = eventOf(
        ['Files'],
        [fileItem(new File([], 'ipoint'), folder), fileItem(PICTURE, null)],
      );
    });

    // Measured in Windows 95 Paint (2 of 2): the bitmap opens, then the
    // folder's message shows over it.
    test('opens the bitmap, then tells about the folder', async () => {
      await send('drop', event);

      expect(calls).toEqual(['open', 'folder']);
      expect(openDocumentMock.mock.calls).toEqual([
        [PICTURE, undefined, drawingContext, true],
      ]);
      expect(jest.mocked(refuseDroppedFolder).mock.calls).toEqual([
        ['ipoint', drawingContext],
      ]);
    });

    // Not measured: the application's behaviour before is kept.
    test('tells nothing about the folder when the bitmap is not opened', async () => {
      openDocumentMock.mockImplementation(async () => {
        calls.push('open');
        return false;
      });

      await send('drop', event);

      expect(calls).toEqual(['open']);
    });

    test('tells nothing about the folder on a changed picture', async () => {
      jest.mocked(hasUnsavedChanges).mockReturnValueOnce(true);

      await send('drop', event);

      expect(calls).toEqual(['open']);
      expect(hasUnsavedChanges).toHaveBeenCalledWith(drawingContext);
    });
  });

  test('opens the file itself where its handle cannot be had', async () => {
    const event = eventOf(['Files'], [fileItem(PICTURE)]);
    event.dataTransfer.items[0].getAsFileSystemHandle = () =>
      Promise.reject(new DOMException('Not allowed', 'NotAllowedError'));

    await send('drop', event);

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, undefined, drawingContext, true],
    ]);
  });

  test('opens the file of a drop with a folder that comes without a handle', async () => {
    // A file that cannot be read, as a folder is without handles.
    const folder = {
      name: 'folder',
      slice: () => ({
        arrayBuffer: () =>
          Promise.reject(new DOMException('Not found', 'NotFoundError')),
      }),
    } as unknown as File;
    const event = eventOf(['Files'], [fileItem(folder), fileItem(PICTURE)]);

    await send('drop', event);

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, undefined, drawingContext, true],
    ]);
  });

  // Measured in Windows 95 Paint (2 of 2): the folder brings a message,
  // and the picture stays as it is.
  test('tells that a dropped folder cannot be read, by its handle', async () => {
    const folder = { kind: 'directory', name: 'Measure' } as FileSystemHandle;
    const event = eventOf(['Files'], [fileItem(new File([], 'x'), folder)]);

    await send('drop', event);

    expect(openDocumentMock).not.toHaveBeenCalled();
    expect(jest.mocked(refuseDroppedFolder).mock.calls).toEqual([
      ['Measure', drawingContext],
    ]);
  });

  test('tells that a dropped folder cannot be read, by its entry', async () => {
    const event = eventOf(
      ['Files'],
      [
        {
          ...fileItem(new File([], 'Measure')),
          webkitGetAsEntry: () => ({ isDirectory: true, name: 'Measure' }),
        },
      ],
    );

    await send('drop', event);

    expect(openDocumentMock).not.toHaveBeenCalled();
    expect(jest.mocked(refuseDroppedFolder).mock.calls).toEqual([
      ['Measure', drawingContext],
    ]);
  });

  test('tells nothing about a file that cannot be read', async () => {
    const gone = {
      name: 'gone.png',
      slice: () => ({
        arrayBuffer: () =>
          Promise.reject(new DOMException('Not found', 'NotFoundError')),
      }),
    } as unknown as File;
    const event = eventOf(
      ['Files'],
      [
        {
          ...fileItem(gone),
          webkitGetAsEntry: () => ({ isDirectory: false, name: 'gone.png' }),
        },
      ],
    );

    await send('drop', event);

    expect(openDocumentMock).not.toHaveBeenCalled();
    expect(refuseDroppedFolder).not.toHaveBeenCalled();
  });

  test('passes over an item whose file cannot be read', async () => {
    const handle = {
      kind: 'file',
      getFile: () => Promise.reject(new DOMException('Gone', 'NotFoundError')),
    } as unknown as FileSystemFileHandle;
    const event = eventOf(
      ['Files'],
      [
        {
          kind: 'file',
          getAsFile: () => null,
          getAsFileSystemHandle: async () => handle,
        },
      ],
    );

    await expect(send('drop', event)).resolves.toBeUndefined();

    expect(openDocumentMock).not.toHaveBeenCalled();
  });

  test('reads the file from its handle where the item gives none', async () => {
    const handle = handleOf(PICTURE);
    const event = eventOf(
      ['Files'],
      [
        {
          kind: 'file',
          getAsFile: () => null,
          getAsFileSystemHandle: async () => handle,
        },
      ],
    );

    await send('drop', event);

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, handle, drawingContext, true],
    ]);
  });

  test('opens only the first of two files', async () => {
    const second = new File(['png'], 'second.png', { type: 'image/png' });
    const event = eventOf(['Files'], [fileItem(PICTURE), fileItem(second)]);

    await send('drop', event);

    expect(openDocumentMock.mock.calls).toEqual([
      [PICTURE, undefined, drawingContext, true],
    ]);
  });
});

describe('while a dialog of the application is open', () => {
  beforeEach(() => isDialogOpenMock.mockReturnValue(true));

  test('the drag is refused, and the browser does not open the file', async () => {
    const event = eventOf(['Files']);

    await send('dragover', event);

    expect(isDialogOpenMock).toHaveBeenCalledWith(element);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(event.dataTransfer.dropEffect).toBe('none');
  });

  test('a drop does nothing', async () => {
    const event = eventOf(['Files'], [fileItem(PICTURE, handleOf(PICTURE))]);

    await send('drop', event);

    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(openDocumentMock).not.toHaveBeenCalled();
  });
});

// Each application on the page is a window of its own: a dialog of one
// keeps nothing from the other.
test('a dialog refuses drops only in its own application', async () => {
  const first = element;
  const firstListeners = listeners;
  const secondContext = {} as DrawingContext;
  const secondListeners = new Map<string, Listener>();
  const second = {
    drawingContext: secondContext,
    addEventListener: (type: string, listener: Listener) =>
      secondListeners.set(type, listener),
  } as unknown as Element;
  registerDragDrop(second);
  isDialogOpenMock.mockImplementation((owner) => owner === first);
  const sendTo = async (
    on: Map<string, Listener>,
    type: string,
  ): Promise<FakeEvent> => {
    const event = eventOf(['Files'], [fileItem(PICTURE)]);
    await (on.get(type) as Listener)(event);
    return event;
  };

  const overFirst = await sendTo(firstListeners, 'dragover');
  const overSecond = await sendTo(secondListeners, 'dragover');
  await sendTo(firstListeners, 'drop');
  await sendTo(secondListeners, 'drop');

  expect(overFirst.dataTransfer.dropEffect).toBe('none');
  expect(overSecond.dataTransfer.dropEffect).toBe('copy');
  expect(openDocumentMock.mock.calls).toEqual([
    [PICTURE, undefined, secondContext, true],
  ]);
});

// The application's own rule, without a reading: nothing but files can be
// dropped into the application, also no text into one of its fields.
describe.each([[['text/plain']], [['text/uri-list', 'text/plain']], [[]]])(
  'a drag of %j',
  (types) => {
    test('is refused', async () => {
      const event = eventOf(types);

      await send('dragover', event);

      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.dataTransfer.dropEffect).toBe('none');
    });

    test('does nothing when dropped, and the browser neither', async () => {
      const event = eventOf(types, [{ kind: 'string', getAsFile: () => null }]);

      await send('drop', event);

      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(openDocumentMock).not.toHaveBeenCalled();
    });
  },
);

test('a drag without data is refused', async () => {
  const event = { preventDefault: jest.fn() };

  await (listeners.get('dragover') as Listener)(event);
  await (listeners.get('drop') as Listener)(event);

  expect(event.preventDefault).toHaveBeenCalledTimes(2);
  expect(openDocumentMock).not.toHaveBeenCalled();
});
