import { fileOpen, fileSave } from 'browser-fs-access';
import { PasteFromAction } from '../menus/edit/paste-from';
import { OpenAction } from '../menus/file/open';
import type { DrawingContext } from '../models/drawing-context';
import type { MenuAction } from '../models/menu-action';
import { showDialog } from './dialog';
import { getLaunchImage } from './file-handling-api';
import { getImageFromBlob } from './get-image-from-blob';
import { getOpenFileTypes } from './image-formats';
import { showMessageBox } from './message-box';
import { pasteImage } from './paste-image';
import { registerDragDrop } from './register-drag-drop';
import { SHARE_TARGET_HASH, SHARE_TARGET_PATH } from './share-target';

jest.mock('browser-fs-access', () => ({
  fileOpen: jest.fn(),
  fileSave: jest.fn(),
}));
jest.mock('./read-picture', () => ({
  readPicture: () => async () => undefined,
}));
jest.mock('./stored-canvas-size', () => ({
  ...jest.requireActual('./stored-canvas-size'),
  getNewPictureSize: () => ({ width: 1024, height: 768 }),
}));
jest.mock('./dialog', () => ({
  showDialog: jest.fn(),
  isDialogOpen: () => false,
}));
jest.mock('./get-image-from-blob');
jest.mock('./message-box', () => ({ showMessageBox: jest.fn() }));
jest.mock('./paste-image', () => ({ pasteImage: jest.fn() }));

const fileOpenMock = jest.mocked(fileOpen);
const getImageFromBlobMock = jest.mocked(getImageFromBlob);
const showMessageBoxMock = jest.mocked(showMessageBox);
const showDialogMock = jest.mocked(showDialog) as unknown as jest.Mock;
const pasteImageMock = jest.mocked(pasteImage);
const globals = globalThis as unknown as Record<string, unknown>;

/** The bytes of the given text of ASCII characters. */
function ascii(text: string): number[] {
  return Array.from(text, (character) => character.charCodeAt(0));
}

/** The start of a PNG file. */
const PNG_BYTES = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/** The start of a WebP file: "RIFF", its size, "WEBP". */
const WEBP_BYTES = [...ascii('RIFF'), 4, 0, 0, 0, ...ascii('WEBP')];

const UNREADABLE =
  'notes.txt\nPaint cannot read this file.\nThis is not a valid bitmap file.';

/** Lets the steps of a path that nobody awaits run. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

type Element = NonNullable<DrawingContext['element']>;

const HANDLE = { kind: 'file', name: 'drawing.png' } as FileSystemFileHandle;
const SELECTION = {
  x: 10,
  y: 20,
  width: 30,
  height: 40,
} as DrawingContext['selection'];
const SAVE_QUESTION = 'Save changes to drawing.png?';

/**
 * An application with a picture of 300 x 200 that was opened from the file
 * "drawing.png" and has unsaved changes, with a box selected.
 */
function createContext(): DrawingContext {
  const listeners = new Map<string, (event: unknown) => unknown>();
  const drawingContext = {
    document: { title: 'drawing.png', dirty: true, handle: HANDLE },
    history: { clear: jest.fn(), commit: jest.fn() },
    tool: {},
    view: { thumbnail: false },
    selection: SELECTION,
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
      types: ['Files'],
      items: [
        {
          kind: 'file',
          getAsFile: () => file,
          getAsFileSystemHandle: async () => handleOf(file),
        },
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

/** The ways a file reaches the picture, by their names. */
const PATHS: Record<string, Path> = {
  'File > Open': { opens: true, run: menu(new OpenAction()) },
  'Edit > Paste From': { opens: false, run: menu(new PasteFromAction()) },
  'a file dropped on the application': { opens: true, run: drop },
  'a file the system opens with it': { opens: true, run: launch },
  'a file shared with it': { opens: true, run: share },
};
const ALL = Object.keys(PATHS);
const OPENING = ALL.filter((name) => PATHS[name].opens);
const MENUS: Record<string, MenuAction> = {
  'File > Open': new OpenAction(),
  'Edit > Paste From': new PasteFromAction(),
};

// Measured in Windows 95 Paint for File > Open and Edit > Paste From with a
// text file (every case twice): the message, after the question to save for
// File > Open. The other paths are the application's own and go the way of
// File > Open. Not measured.
describe('a file that is no image', () => {
  const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
  let drawingContext: DrawingContext;
  let prompts: string[];
  let answer: string;

  beforeEach(() => {
    jest.clearAllMocks();
    drawingContext = createContext();
    prompts = [];
    answer = 'no';
    showMessageBoxMock.mockImplementation(async (_owner, prompt, ...rest) => {
      prompts.push(prompt);
      return (rest[2] === 'yes-no-cancel' ? answer : 'ok') as 'ok';
    });
    showDialogMock.mockImplementation(async (_owner, _selector, { prompt }) => {
      prompts.push(prompt);
      return 'ok';
    });
    // A Save As that the user cancels.
    jest.mocked(fileSave).mockRejectedValue(new Error('The user aborted.'));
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

  /** The picture of 300 x 200 has its pixels and its size as before. */
  function expectSamePixels(): void {
    expect(drawingContext.canvas).toEqual({ width: 300, height: 200 });
    expect(drawingContext.context?.drawImage).not.toHaveBeenCalled();
    expect(drawingContext.selection).toBe(SELECTION);
    expect(pasteImageMock).not.toHaveBeenCalled();
  }

  /** The document is the one before: its name, steps and changes. */
  function expectSameDocument(): void {
    expect(drawingContext.document).toEqual({
      title: 'drawing.png',
      dirty: true,
      handle: HANDLE,
    });
    expect(drawingContext.history?.clear).not.toHaveBeenCalled();
    expect(drawingContext.history?.commit).not.toHaveBeenCalled();
  }

  /**
   * Measured in Windows 95 Paint: the picture is "untitled", Undo and Repeat
   * are grey, and File > New asks nothing.
   */
  function expectUntitledUnchangedPicture(): void {
    expect(drawingContext.document).toEqual({
      title: 'untitled',
      dirty: false,
      handle: undefined,
      // Another picture: a Save As of the one before no longer names it,
      // and it has no saves of its own yet.
      generation: 1,
      saves: { started: 0, inFlight: 0, finished: 0 },
    });
    expect(drawingContext.history?.clear).toHaveBeenCalledTimes(1);
    expect(drawingContext.history?.commit).toHaveBeenCalledTimes(1);
  }

  /** The message about the file, as the last thing shown. */
  function expectMessage(): void {
    expect(prompts[prompts.length - 1]).toBe(UNREADABLE);
    expect(showDialogMock).toHaveBeenCalledWith(
      drawingContext.element,
      'paint-dialog-message-box',
      expect.objectContaining({ prompt: UNREADABLE, closeDisabled: true }),
    );
  }

  test.each(OPENING)('%s: after No, an untitled picture', async (name) => {
    const { run } = PATHS[name];
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));

    await run(file, drawingContext);

    expect(prompts).toEqual([SAVE_QUESTION, UNREADABLE]);
    expectMessage();
    expectSamePixels();
    expectUntitledUnchangedPicture();
  });

  test.each(OPENING)('%s: unchanged, untitled at once', async (name) => {
    const { run } = PATHS[name];
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));
    drawingContext.document.dirty = false;

    await run(file, drawingContext);

    expect(prompts).toEqual([UNREADABLE]);
    expectSamePixels();
    expectUntitledUnchangedPicture();
  });

  test.each(OPENING)('%s: Cancel changes nothing', async (name) => {
    const { run } = PATHS[name];
    answer = 'cancel';

    await run(file, drawingContext);

    expect(prompts).toEqual([SAVE_QUESTION]);
    expect(getImageFromBlobMock).not.toHaveBeenCalled();
    expectSamePixels();
    expectSameDocument();
  });

  test.each(OPENING)('%s: Yes, Save As cancelled', async (name) => {
    const { run } = PATHS[name];
    answer = 'yes';
    drawingContext.document.handle = undefined;

    await run(file, drawingContext);

    expect(prompts).toEqual([SAVE_QUESTION]);
    expect(fileSave).toHaveBeenCalledTimes(1);
    expect(getImageFromBlobMock).not.toHaveBeenCalled();
    expectSamePixels();
    expect(drawingContext.document).toEqual({
      title: 'drawing.png',
      dirty: true,
      handle: undefined,
      // The cancelled Save As counts as a save that was started, and ended.
      saves: { started: 1, inFlight: 0, finished: 0 },
    });
  });

  // Measured in Windows 95 Paint: Paste From asks nothing, keeps the name,
  // the steps, the changes and a selected box.
  test('Edit > Paste From: the message, nothing changes', async () => {
    getImageFromBlobMock.mockRejectedValue(new Error('decode failed'));

    await menu(new PasteFromAction())(file, drawingContext);

    expect(prompts).toEqual([UNREADABLE]);
    expectMessage();
    expectSamePixels();
    expectSameDocument();
  });

  // Measured in Windows 95 Paint: a file of 0 bytes opens without a message
  // as a new white picture of the remembered size, named after the file;
  // Paste From does nothing with it. Not measured: whether the question to
  // save comes first, which it does here as for any file.
  test.each(ALL)('%s: a file of no bytes', async (name) => {
    const { run, opens } = PATHS[name];
    await run(new File([], 'empty.png'), drawingContext);

    expect(prompts).toEqual(opens ? [SAVE_QUESTION] : []);
    expect(getImageFromBlobMock).not.toHaveBeenCalled();
    expect(drawingContext.canvas).toEqual(
      opens ? { width: 1024, height: 768 } : { width: 300, height: 200 },
    );
    expect(drawingContext.document.title).toBe(
      opens ? 'empty.png' : 'drawing.png',
    );
    expect(drawingContext.document.dirty).toBe(!opens);
    expect(pasteImageMock).not.toHaveBeenCalled();
  });

  // The application's own list of formats, told by their first bytes,
  // whatever the name of the file.
  describe.each([
    ['a PNG file', 'image.png', PNG_BYTES],
    ['a bitmap', 'image.bmp', [0x42, 0x4d]],
    ['a JPEG file', 'image.jpg', [0xff, 0xd8, 0xff, 0xe0]],
    ['a GIF file', 'image.gif', ascii('GIF89a')],
    ['a WebP file', 'image.webp', WEBP_BYTES],
    ['a PNG file named as a text', 'image.txt', PNG_BYTES],
  ])('%s', (_kind, name, bytes) => {
    test.each(ALL)('%s takes it without the message', async (path) => {
      const { run, opens } = PATHS[path];
      const image = { width: 10, height: 20 } as ImageBitmap;
      getImageFromBlobMock.mockResolvedValue(image);
      drawingContext.document.dirty = false;

      await run(new File([new Uint8Array(bytes)], name), drawingContext);

      expect(prompts).toEqual([]);
      expect(drawingContext.canvas).toEqual(
        opens ? { width: 10, height: 20 } : { width: 300, height: 200 },
      );
      expect(drawingContext.document.title).toBe(opens ? name : 'drawing.png');
      expect(pasteImageMock.mock.calls).toEqual(
        opens ? [] : [[image, drawingContext]],
      );
    });
  });

  // Measured in Windows 95 Paint (2 of 2 each): File > Open of a cursor
  // file or an icon file, and either file dropped, on an untouched picture:
  // the message, then an untitled picture. The application's own list of
  // formats holds neither, nor any other format that the browser decodes;
  // the same holds on every path. Not measured: the other paths.
  describe.each([
    ['pointer.cur', [0, 0, 2, 0, 1, 0]],
    ['symbol.ico', [0, 0, 1, 0, 1, 0]],
    ['image.svg', ascii('<svg/>')],
    ['image.avif', [0, 0, 0, 0x1c, ...ascii('ftypavif')]],
    ['image.tif', [0x49, 0x49, 0x2a, 0]],
    ['text.png', ascii('hello')],
  ])('%s', (name, bytes) => {
    const refused = new File([new Uint8Array(bytes)], name);
    const message = `${name}\nPaint cannot read this file.\nThis is not a valid bitmap file.`;

    beforeEach(() => {
      // The browser would decode it.
      getImageFromBlobMock.mockResolvedValue({
        width: 16,
        height: 16,
      } as ImageBitmap);
      drawingContext.document.dirty = false;
    });

    test.each(OPENING)('%s: the message', async (path) => {
      await PATHS[path].run(refused, drawingContext);

      expect(prompts).toEqual([message]);
      expect(getImageFromBlobMock).not.toHaveBeenCalled();
      expectSamePixels();
      expectUntitledUnchangedPicture();
    });

    // Measured in Windows 95 Paint for a dropped cursor file (2 of 2):
    // after No the message, then the picture counts as unchanged and Undo
    // is empty, as for a text file. Not measured for the other cases.
    test.each(OPENING)('%s: after No, an untitled picture', async (path) => {
      drawingContext.document.dirty = true;

      await PATHS[path].run(refused, drawingContext);

      expect(prompts).toEqual([SAVE_QUESTION, message]);
      expectSamePixels();
      expectUntitledUnchangedPicture();
    });

    test('Edit > Paste From: the message, nothing changes', async () => {
      drawingContext.document.dirty = true;

      await menu(new PasteFromAction())(refused, drawingContext);

      expect(prompts).toEqual([message]);
      expect(getImageFromBlobMock).not.toHaveBeenCalled();
      expectSamePixels();
      expectSameDocument();
    });
  });

  test.each(Object.keys(MENUS))(
    '%s offers the formats of the list',
    async (name) => {
      fileOpenMock.mockRejectedValue(new Error('The user aborted a request.'));

      await expect(MENUS[name].execute(drawingContext)).rejects.toThrow();

      expect(fileOpenMock).toHaveBeenCalledWith(getOpenFileTypes());
    },
  );

  test.each(Object.keys(MENUS))(
    '%s shows nothing when cancelled',
    async (name) => {
      const action = MENUS[name];
      fileOpenMock.mockRejectedValue(new Error('The user aborted a request.'));

      await expect(action.execute(drawingContext)).rejects.toThrow('aborted');

      expect(prompts).toEqual([]);
      expect(getImageFromBlobMock).not.toHaveBeenCalled();
      expectSameDocument();
    },
  );
});
