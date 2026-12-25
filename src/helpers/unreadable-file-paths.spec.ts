import { fileOpen } from 'browser-fs-access';
import { PasteFromAction } from '../menus/edit/paste-from';
import { OpenAction } from '../menus/file/open';
import type { DrawingContext } from '../models/drawing-context';
import type { MenuAction } from '../models/menu-action';
import { showDialog } from './dialog';
import { getLaunchImage } from './file-handling-api';
import { getImageFromBlob } from './get-image-from-blob';
import { showMessageBox } from './message-box';
import { pasteImage } from './paste-image';
import { registerDragDrop } from './register-drag-drop';
import { SHARE_TARGET_HASH, SHARE_TARGET_PATH } from './share-target';

jest.mock('browser-fs-access', () => ({ fileOpen: jest.fn() }));
jest.mock('./stored-canvas-size', () => ({
  ...jest.requireActual('./stored-canvas-size'),
  getNewPictureSize: () => ({ width: 1024, height: 768 }),
}));
jest.mock('./dialog', () => ({ showDialog: jest.fn() }));
jest.mock('./get-image-from-blob');
jest.mock('./message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('./paste-image', () => ({ pasteImage: jest.fn() }));

const fileOpenMock = jest.mocked(fileOpen);
const getImageFromBlobMock = jest.mocked(getImageFromBlob);
const showMessageBoxMock = jest.mocked(showMessageBox);
const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;
const pasteImageMock = jest.mocked(pasteImage);
const globals = globalThis as unknown as Record<string, unknown>;

const UNREADABLE =
  'notes.txt\nPaint cannot read this file.\nThis is not a valid bitmap file.';
const SAVE_QUESTION = 'Save changes to untitled?';

/** Lets the steps of a path that nobody awaits run. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

type Element = NonNullable<DrawingContext['element']>;

/** An application with a changed, untitled picture of 300 x 200. */
function createContext(): DrawingContext {
  const listeners = new Map<string, (event: unknown) => unknown>();
  const drawingContext = {
    document: { title: 'untitled', dirty: true },
    history: { clear: jest.fn(), commit: jest.fn() },
    tool: {},
    view: { thumbnail: false },
    selection: null,
    canvas: { width: 300, height: 200 },
    previewCanvas: { width: 300, height: 200 },
    context: { fillStyle: '', fillRect: jest.fn(), drawImage: jest.fn() },
  } as unknown as DrawingContext;
  drawingContext.element = {
    drawingContext,
    listeners,
    addEventListener: (type: string, listener: (event: unknown) => unknown) =>
      listeners.set(type, listener),
    dispatchEvent: jest.fn(),
  } as unknown as Element;
  return drawingContext;
}

function listenerOf(element: Element, type: string) {
  const { listeners } = element as unknown as {
    listeners: Map<string, (event: unknown) => unknown>;
  };
  return listeners.get(type) as (event: unknown) => Promise<void>;
}

function handleOf(file: File): FileSystemFileHandle {
  return {
    kind: 'file',
    name: file.name,
    getFile: async () => file,
  } as unknown as FileSystemFileHandle;
}

function pick(file: File) {
  fileOpenMock.mockResolvedValue(file as Awaited<ReturnType<typeof fileOpen>>);
}

/** A file dropped on the application. */
async function drop(file: File, drawingContext: DrawingContext) {
  const element = drawingContext.element as Element;
  registerDragDrop(element as Element & { drawingContext: DrawingContext });
  await listenerOf(
    element,
    'drop',
  )({
    preventDefault: () => undefined,
    dataTransfer: {
      items: [
        { kind: 'file', getAsFileSystemHandle: async () => handleOf(file) },
      ],
    },
  });
}

/** A file the system opens with the installed application. */
async function launch(file: File, drawingContext: DrawingContext) {
  const setConsumer = jest.fn();
  globals.window = { launchQueue: { setConsumer } };
  getLaunchImage(drawingContext);
  await setConsumer.mock.calls[0][0]({ files: [handleOf(file)] });
}

/**
 * A file shared with the installed application: the page's module takes it
 * from the cache and gives it to the application once its picture is ready.
 */
async function share(file: File, drawingContext: DrawingContext) {
  const data = new FormData();
  data.append(
    'image',
    new File([await file.arrayBuffer()], file.name, {
      type: 'image/png',
    }),
  );
  const app = new EventTarget();
  app.addEventListener('invoke-action', (event) =>
    (event as CustomEvent).detail(drawingContext),
  );
  const caches = {
    match: async (key: string) =>
      key === SHARE_TARGET_PATH ? new Response(data) : undefined,
    delete: async () => true,
  };
  Object.assign(globals, {
    caches,
    window: { caches },
    document: { querySelector: () => app },
    location: { hash: SHARE_TARGET_HASH, pathname: '/', search: '' },
    history: { state: null, replaceState: () => undefined },
  });
  jest.isolateModules(() => jest.requireActual('./receive-shared-image'));
  await settle();
  app.dispatchEvent(new CustomEvent('canvas-ready'));
  await settle();
}

interface Path {
  name: string;
  /** Whether the file replaces the picture, after the question to save. */
  opens: boolean;
  run: (file: File, drawingContext: DrawingContext) => Promise<unknown>;
}

/** File > Open or Edit > Paste From, with the file picked. */
function menu(action: MenuAction): Path['run'] {
  return async (file, context) => {
    pick(file);
    await action.execute(context);
  };
}

const PATHS: Path[] = [
  { name: 'File > Open', opens: true, run: menu(new OpenAction()) },
  { name: 'Edit > Paste From', opens: false, run: menu(new PasteFromAction()) },
  { name: 'a file dropped on the application', opens: true, run: drop },
  { name: 'a file the system opens with it', opens: true, run: launch },
  { name: 'a file shared with it', opens: true, run: share },
];

// Measured in Windows 95 Paint for File > Open and Edit > Paste From (4
// readings each): a text file gives the message, after the question to save
// for File > Open; after OK the picture and its title stay. The other paths
// are the application's own and give the same message. Not measured.
describe('a file that is no image', () => {
  const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
  let drawingContext: DrawingContext;
  let prompts: string[];

  beforeEach(() => {
    jest.clearAllMocks();
    drawingContext = createContext();
    prompts = [];
    showMessageBoxMock.mockImplementation(async (_owner, prompt, ...rest) => {
      prompts.push(prompt);
      return rest[2] === 'yes-no-cancel' ? 'no' : 'ok';
    });
    showDialogMock.mockImplementation(async (_owner, _selector, { prompt }) => {
      prompts.push(prompt);
      return 'ok';
    });
  });

  afterEach(() => {
    for (const name of [
      'window',
      'caches',
      'document',
      'location',
      'history',
    ]) {
      delete globals[name];
    }
  });

  test.each(PATHS)(
    '$name tells and changes nothing',
    async ({ run, opens }) => {
      getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));

      await run(file, drawingContext);

      expect(prompts).toEqual(
        opens ? [SAVE_QUESTION, UNREADABLE] : [UNREADABLE],
      );
      expect(showDialogMock).toHaveBeenCalledWith(
        drawingContext.element,
        'paint-dialog-message-box',
        expect.objectContaining({ prompt: UNREADABLE, closeDisabled: true }),
      );
      expect(drawingContext.canvas).toEqual({ width: 300, height: 200 });
      expect(drawingContext.context?.drawImage).not.toHaveBeenCalled();
      expect(drawingContext.document).toEqual({
        title: 'untitled',
        dirty: true,
      });
      expect(drawingContext.history?.clear).not.toHaveBeenCalled();
      expect(drawingContext.history?.commit).not.toHaveBeenCalled();
      expect(pasteImageMock).not.toHaveBeenCalled();
    },
  );

  // Measured in Windows 95 Paint: a file of 0 bytes opens without a message
  // as a new white picture of the remembered size, named after the file;
  // Paste From does nothing with it. Not measured: whether the question to
  // save comes first, which it does here as for any file.
  test.each(PATHS)('$name: a file of no bytes', async ({ run, opens }) => {
    await run(new File([], 'empty.png'), drawingContext);

    expect(prompts).toEqual(opens ? [SAVE_QUESTION] : []);
    expect(getImageFromBlobMock).not.toHaveBeenCalled();
    expect(drawingContext.canvas).toEqual(
      opens ? { width: 1024, height: 768 } : { width: 300, height: 200 },
    );
    expect(drawingContext.document.title).toBe(
      opens ? 'empty.png' : 'untitled',
    );
    expect(drawingContext.document.dirty).toBe(!opens);
    expect(pasteImageMock).not.toHaveBeenCalled();
  });

  test.each(PATHS)('$name takes an image without the message', async (path) => {
    const image = { width: 10, height: 20 } as ImageBitmap;
    getImageFromBlobMock.mockResolvedValue(image);

    await path.run(new File(['png'], 'image.png'), drawingContext);

    expect(prompts).not.toContainEqual(expect.stringContaining('cannot read'));
    expect(drawingContext.canvas).toEqual(
      path.opens ? { width: 10, height: 20 } : { width: 300, height: 200 },
    );
    expect(drawingContext.document.title).toBe(
      path.opens ? 'image.png' : 'untitled',
    );
    expect(pasteImageMock.mock.calls).toEqual(
      path.opens ? [] : [[image, drawingContext]],
    );
  });

  test.each([
    { name: 'File > Open', action: new OpenAction() },
    { name: 'Edit > Paste From', action: new PasteFromAction() },
  ])('$name shows nothing when cancelled', async ({ action }) => {
    fileOpenMock.mockRejectedValue(new Error('The user aborted a request.'));

    await expect(action.execute(drawingContext)).rejects.toThrow('aborted');

    expect(showMessageBoxMock).not.toHaveBeenCalled();
    expect(showDialogMock).not.toHaveBeenCalled();
    expect(getImageFromBlobMock).not.toHaveBeenCalled();
  });
});
