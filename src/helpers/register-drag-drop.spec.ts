import type { DrawingContext } from '../models/drawing-context';
import { isDialogOpen } from './dialog';
import { openDocument } from './open-document';
import { registerDragDrop } from './register-drag-drop';

jest.mock('./dialog', () => ({ isDialogOpen: jest.fn() }));
jest.mock('./open-document', () => ({ openDocument: jest.fn() }));

const isDialogOpenMock = jest.mocked(isDialogOpen);
const openDocumentMock = jest.mocked(openDocument);

type Listener = (event: unknown) => Promise<void> | void;
type Element = HTMLElement & { drawingContext: DrawingContext };

interface FakeItem {
  kind: string;
  getAsFile: () => File | null;
  getAsFileSystemHandle?: () => Promise<FileSystemHandle | null>;
}

interface FakeEvent {
  dataTransfer: {
    types: string[];
    items: FakeItem[];
    dropEffect: string;
  };
  preventDefault: jest.Mock;
}

const drawingContext = {} as DrawingContext;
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
      [PICTURE, handle, drawingContext],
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
