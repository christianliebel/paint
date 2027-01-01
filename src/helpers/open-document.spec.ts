import { DEFAULT_COLORS, DEFAULT_PALETTE } from '../data/colors';
import type { DrawingContext } from '../models/drawing-context';
import { BLACK_AND_WHITE_PALETTE } from './black-and-white';
import { handleUnsavedChanges } from './handle-unsaved-changes';
import type { History } from './history';
import { loadFileAndAdjustCanvas } from './load-file-and-adjust-canvas';
import { showWarning } from './message-box';
import {
  openDocument,
  refuseDroppedFolder,
  warnAfterQuestion,
} from './open-document';
import { rememberRecentFile } from './recent-files';
import { UnreadableFileError } from './unreadable-file';

jest.mock('./handle-unsaved-changes', () => ({
  handleUnsavedChanges: jest.fn(),
  hasUnsavedChanges: ({ document }: DrawingContext) => document.dirty,
}));
jest.mock('./load-file-and-adjust-canvas');
jest.mock('./message-box', () => ({ showWarning: jest.fn() }));
jest.mock('./recent-files', () => ({ rememberRecentFile: jest.fn() }));

const handleUnsavedChangesMock = jest.mocked(handleUnsavedChanges);
const loadFileAndAdjustCanvasMock = jest.mocked(loadFileAndAdjustCanvas);
const rememberRecentFileMock = jest.mocked(rememberRecentFile);

function createFile(name: string): File {
  return { name } as File;
}

function createHandle(
  name: string,
  getFile: () => Promise<File> = async () => createFile(name),
): FileSystemFileHandle {
  return { kind: 'file', name, getFile } as FileSystemFileHandle;
}

describe('openDocument', () => {
  let calls: string[];
  let history: { clear: jest.Mock; commit: jest.Mock; markChanged: jest.Mock };
  let previousHandle: FileSystemFileHandle;
  let drawingContext: DrawingContext;

  beforeEach(() => {
    calls = [];
    history = {
      clear: jest.fn(() => calls.push('clear')),
      commit: jest.fn(() => {
        calls.push('commit');
        drawingContext.document.dirty = true;
      }),
      markChanged: jest.fn(() => {
        calls.push('changed');
        drawingContext.document.dirty = true;
      }),
    };
    previousHandle = createHandle('previous.png');
    drawingContext = {
      document: { title: 'previous.png', dirty: true, handle: previousHandle },
      history: history as unknown as History,
      element: null,
      tool: {},
      view: { thumbnail: false },
    } as DrawingContext;

    handleUnsavedChangesMock.mockReset();
    handleUnsavedChangesMock.mockImplementation(async () => {
      calls.push('unsaved changes');
    });

    loadFileAndAdjustCanvasMock.mockReset();
    // The image has been read: the picture is about to be replaced.
    loadFileAndAdjustCanvasMock.mockImplementation(
      async (_file, _drawingContext, onBeforeAdjust) => {
        onBeforeAdjust?.();
        calls.push('load');
        return false;
      },
    );
  });

  // Measured in Windows 95 Paint: a picture that was opened shows at its
  // normal size, and the frame of the Magnifier has the size of 400 % again.
  test('shows the opened picture at its normal size', async () => {
    drawingContext.magnifierSize = 2;
    drawingContext.previousMagnifierSize = 2;

    await openDocument(createFile('image.png'), undefined, drawingContext);

    expect(drawingContext.magnifierSize).toBe(1);
    expect(drawingContext.previousMagnifierSize).toBe(4);
  });

  // Measured in Windows 95 Paint: a file of one bit opened in black and
  // white, a file of 8 bits afterwards in colors, with black and white as
  // the colors.
  test('opens a bitmap of one bit in black and white', async () => {
    loadFileAndAdjustCanvasMock.mockResolvedValueOnce(true);
    drawingContext.colors = { primary: '#FF0000', secondary: '#00FF00' };

    await openDocument(createFile('setup.bmp'), undefined, drawingContext);

    expect(drawingContext.blackAndWhite).toBe(true);
    expect(drawingContext.palette).toEqual(BLACK_AND_WHITE_PALETTE);
    expect(drawingContext.colors).toEqual(DEFAULT_COLORS);
  });

  test('tells that the file was opened', async () => {
    await expect(
      openDocument(createFile('image.png'), undefined, drawingContext),
    ).resolves.toBe(true);
  });

  test('tells that the file was not opened when the question is cancelled', async () => {
    handleUnsavedChangesMock.mockRejectedValue(
      new Error('User cancelled operation.'),
    );

    await expect(
      openDocument(createFile('image.png'), undefined, drawingContext),
    ).resolves.toBe(false);
  });

  test('opens another file in colors', async () => {
    drawingContext.blackAndWhite = true;
    drawingContext.palette = [...BLACK_AND_WHITE_PALETTE];
    drawingContext.colors = { primary: '#525252', secondary: '#D4D4D4' };

    await openDocument(createFile('ct1.bmp'), undefined, drawingContext);

    expect(drawingContext.blackAndWhite).toBe(false);
    expect(drawingContext.palette).toEqual(DEFAULT_PALETTE);
    expect(drawingContext.colors).toEqual(DEFAULT_COLORS);
  });

  // Every change replaces the drawing context by a copy. The one that was
  // given may be out of date once the file has been loaded.
  test('shows the opened picture in the drawing context of now', async () => {
    const current = { ...drawingContext, magnifierSize: 4 } as DrawingContext;
    const dispatchEvent = jest.fn();
    drawingContext.element = current.element = {
      drawingContext: current,
      dispatchEvent,
    } as unknown as DrawingContext['element'];

    await openDocument(createFile('image.png'), undefined, drawingContext);

    expect(current.magnifierSize).toBe(1);
    const events = dispatchEvent.mock.calls.map(
      ([event]) => event as CustomEvent<unknown>,
    );
    // The picture is not scrolled, and the application hears of the size.
    expect(
      events.find(({ type }) => type === 'scroll-picture')?.detail,
    ).toEqual({ x: 0, y: 0 });
    const last = events[events.length - 1] as CustomEvent<DrawingContext>;
    expect(last.type).toBe('drawing-context-changed');
    expect(last.detail.magnifierSize).toBe(1);
  });

  test('makes a PNG file the current document', async () => {
    const handle = createHandle('image.png');

    await openDocument(createFile('image.png'), handle, drawingContext);

    expect(drawingContext.document.title).toBe('image.png');
    expect(drawingContext.document.handle).toBe(handle);
  });

  test('keeps the handle of a PNG file with an upper-case extension', async () => {
    const handle = createHandle('IMAGE.PNG');

    await openDocument(createFile('IMAGE.PNG'), handle, drawingContext);

    expect(drawingContext.document.handle).toBe(handle);
  });

  test.each(['image.bmp', 'SCAN.DIB'])(
    'keeps the handle of the bitmap file %s',
    async (name) => {
      const handle = createHandle(name);

      await openDocument(createFile(name), handle, drawingContext);

      expect(drawingContext.document.title).toBe(name);
      expect(drawingContext.document.handle).toBe(handle);
    },
  );

  test('does not keep the handle of a file in another format', async () => {
    const handle = createHandle('photo.jpg');

    await openDocument(createFile('photo.jpg'), handle, drawingContext);

    expect(drawingContext.document.title).toBe('photo.jpg');
    expect(drawingContext.document.handle).toBeUndefined();
  });

  test('starts a new history after the image was loaded', async () => {
    await openDocument(createFile('image.png'), undefined, drawingContext);

    expect(calls).toEqual(['unsaved changes', 'load', 'clear', 'commit']);
  });

  test('handles unsaved changes of the previous document first', async () => {
    await openDocument(createFile('image.png'), undefined, drawingContext);

    expect(handleUnsavedChangesMock).toHaveBeenCalledWith(
      drawingContext,
      undefined,
    );
    expect(calls.indexOf('unsaved changes')).toBeLessThan(
      calls.indexOf('load'),
    );
  });

  test('lets the tool finish its shape in the previous document', async () => {
    drawingContext.tool.instance = {
      onFinish: () => {
        calls.push('finish');
        return true;
      },
      onCancel: () => {
        calls.push('cancel');
        return false;
      },
    };

    await openDocument(createFile('image.png'), undefined, drawingContext);

    // The finished shape is recorded before the user is asked about it. A
    // shape that was started while the file was loading is discarded before
    // the picture is replaced: a moved box puts the picture back to its last
    // step when it is discarded, and that must be the old picture.
    expect(calls).toEqual([
      'finish',
      'commit',
      'unsaved changes',
      'cancel',
      'load',
      'clear',
      'commit',
    ]);
  });

  describe('with a tool that keeps its shape over a drop', () => {
    let keepsDrawing: boolean;
    let changesPicture: boolean;

    beforeEach(() => {
      keepsDrawing = true;
      changesPicture = true;
      drawingContext.tool.instance = {
        keepsDrawingOnDrop: () => keepsDrawing,
        onDropUnreadable: () => {
          calls.push('unreadable');
          return changesPicture;
        },
        onDropAnswer: () => {
          calls.push('drop answer');
        },
        onFinish: () => {
          calls.push('finish');
          return true;
        },
        onCancel: () => {
          calls.push('cancel');
          return true;
        },
      };
    });

    // Measured in Windows 95 Paint: a bitmap dropped on an untouched
    // picture with an open polygon opens without the question to save.
    test('asks about the picture without the shape for a dropped file', async () => {
      await openDocument(
        createFile('image.png'),
        undefined,
        drawingContext,
        true,
      );

      expect(calls).toEqual([
        'unsaved changes',
        'cancel',
        'load',
        'clear',
        'commit',
      ]);
    });

    test('lets the tool finish its shape first for File > Open', async () => {
      await openDocument(createFile('image.png'), undefined, drawingContext);

      expect(calls.slice(0, 3)).toEqual([
        'finish',
        'commit',
        'unsaved changes',
      ]);
    });

    // Measured in Windows 95 Paint: Cancel to the question for a dropped
    // file leaves the sides of an open polygon on the screen, not closed,
    // and the polygon is no longer open.
    test('lets the tool end its shape when the question for a dropped file is cancelled', async () => {
      handleUnsavedChangesMock.mockRejectedValue(
        new Error('User cancelled operation.'),
      );

      await openDocument(
        createFile('image.png'),
        undefined,
        drawingContext,
        true,
      );

      expect(calls).toEqual(['drop answer']);
      expect(loadFileAndAdjustCanvasMock).not.toHaveBeenCalled();
    });

    test('does not end a shape it has not kept when the question is cancelled', async () => {
      handleUnsavedChangesMock.mockRejectedValue(
        new Error('User cancelled operation.'),
      );

      await openDocument(createFile('image.png'), undefined, drawingContext);

      expect(calls).toEqual(['finish', 'commit']);
    });

    // Measured in Windows 95 Paint: after Yes and Esc in the Save As dialog
    // the sides of an open polygon show, not closed, as after Cancel.
    test('lets the tool end its shape before the save for Yes to the question for a dropped file', async () => {
      handleUnsavedChangesMock.mockImplementation(
        async (_context, beforeSave) => {
          beforeSave?.();
          calls.push('save');
        },
      );

      await openDocument(
        createFile('image.png'),
        undefined,
        drawingContext,
        true,
      );

      expect(calls.slice(0, 3)).toEqual(['drop answer', 'save', 'cancel']);
    });

    function refuseFile(): void {
      loadFileAndAdjustCanvasMock.mockImplementation(
        async (file, _context, _onBeforeAdjust, onUnreadable) => {
          onUnreadable?.();
          calls.push(`message: ${drawingContext.document.title}`);
          throw new UnreadableFileError(file.name);
        },
      );
    }

    // Measured in Windows 95 Paint: with an open polygon on an untouched
    // picture, a dropped text file brings the message; the sides stay in
    // the picture, not closed, and File > New asks to save afterwards.
    test('lets the tool end its shape into the given up picture for a dropped file that cannot be read', async () => {
      drawingContext.document.dirty = false;
      refuseFile();

      await openDocument(
        createFile('notes.txt'),
        undefined,
        drawingContext,
        true,
      );

      // The shape is no step of its own: Undo has nothing to take back.
      expect(calls).toEqual([
        'unsaved changes',
        'unreadable',
        'clear',
        'commit',
        'changed',
        'message: untitled',
      ]);
      expect(drawingContext.document.title).toBe('untitled');
      expect(drawingContext.document.dirty).toBe(true);
    });

    // Measured in Windows 95 Paint: after No to the question, the message,
    // and File > New afterwards asks nothing.
    test('does not count the shape as a change after the question to save', async () => {
      refuseFile();

      await openDocument(
        createFile('notes.txt'),
        undefined,
        drawingContext,
        true,
      );

      expect(calls).toEqual([
        'unsaved changes',
        'unreadable',
        'clear',
        'commit',
        'message: untitled',
      ]);
      expect(drawingContext.document.dirty).toBe(false);
    });

    test('does not count a shape that changes nothing', async () => {
      drawingContext.document.dirty = false;
      refuseFile();
      changesPicture = false;

      await openDocument(
        createFile('notes.txt'),
        undefined,
        drawingContext,
        true,
      );

      expect(calls).not.toContain('changed');
      expect(drawingContext.document.dirty).toBe(false);
    });

    test('does not end a shape it has not kept when the file cannot be read', async () => {
      refuseFile();

      await openDocument(createFile('notes.txt'), undefined, drawingContext);

      expect(calls).not.toContain('unreadable');
    });

    test('lets the tool finish a shape it does not keep over a drop', async () => {
      keepsDrawing = false;

      await openDocument(
        createFile('image.png'),
        undefined,
        drawingContext,
        true,
      );

      expect(calls.slice(0, 3)).toEqual([
        'finish',
        'commit',
        'unsaved changes',
      ]);
    });
  });

  // Measured in Windows 95 Paint: a drop puts a text box with text and a
  // floating box into the picture before the question to save.
  test('lets a tool without a rule for drops finish its shape first for a dropped file', async () => {
    drawingContext.tool.instance = {
      onFinish: () => {
        calls.push('finish');
        return true;
      },
    };

    await openDocument(
      createFile('image.png'),
      undefined,
      drawingContext,
      true,
    );

    expect(calls.slice(0, 3)).toEqual(['finish', 'commit', 'unsaved changes']);
  });

  test('keeps the previous document when the user cancels', async () => {
    handleUnsavedChangesMock.mockRejectedValue(
      new Error('User cancelled operation.'),
    );

    await openDocument(
      createFile('image.png'),
      createHandle('image.png'),
      drawingContext,
    );

    expect(loadFileAndAdjustCanvasMock).not.toHaveBeenCalled();
    expect(drawingContext.document.title).toBe('previous.png');
    expect(drawingContext.document.handle).toBe(previousHandle);
    expect(drawingContext.document.dirty).toBe(true);
    expect(history.clear).not.toHaveBeenCalled();
    expect(history.commit).not.toHaveBeenCalled();
  });

  test('reads the file again after unsaved changes were handled', async () => {
    const savedFile = createFile('image.png');
    const handle = createHandle('image.png', async () => {
      calls.push('read');
      return savedFile;
    });

    await openDocument(createFile('image.png'), handle, drawingContext);

    expect(calls).toEqual([
      'unsaved changes',
      'read',
      'load',
      'clear',
      'commit',
    ]);
    expect(loadFileAndAdjustCanvasMock).toHaveBeenCalledWith(
      savedFile,
      drawingContext,
      expect.any(Function),
      expect.any(Function),
    );
  });

  test('loads the given file when there is no handle', async () => {
    const file = createFile('image.png');

    await openDocument(file, undefined, drawingContext);

    expect(loadFileAndAdjustCanvasMock).toHaveBeenCalledWith(
      file,
      drawingContext,
      expect.any(Function),
      expect.any(Function),
    );
  });

  test('keeps the previous document when the file cannot be read again', async () => {
    const handle = createHandle('image.png', async () => {
      throw new Error('file not found');
    });

    await expect(
      openDocument(createFile('image.png'), handle, drawingContext),
    ).rejects.toThrow('file not found');

    expect(loadFileAndAdjustCanvasMock).not.toHaveBeenCalled();
    expect(drawingContext.document.title).toBe('previous.png');
    expect(drawingContext.document.handle).toBe(previousHandle);
    expect(history.clear).not.toHaveBeenCalled();
    expect(history.commit).not.toHaveBeenCalled();
  });

  test('marks the opened document as unchanged', async () => {
    await openDocument(createFile('image.png'), undefined, drawingContext);

    expect(drawingContext.document.dirty).toBe(false);
    // A Save As of the picture before no longer names the document.
    expect(drawingContext.document.generation).toBe(1);
  });

  // Measured in Windows 95 Paint: File > Open of a text file with unsaved
  // changes asks to save them first; after No the message, and the picture
  // keeps its marks but is untitled, without steps and unchanged, already
  // while the message shows.
  test('gives up the previous document when the file is no image', async () => {
    loadFileAndAdjustCanvasMock.mockImplementation(
      async (file, _context, _onBeforeAdjust, onUnreadable) => {
        onUnreadable?.();
        calls.push(`message: ${drawingContext.document.title}`);
        throw new UnreadableFileError(file.name);
      },
    );

    await expect(
      openDocument(
        createFile('notes.txt'),
        createHandle('notes.txt'),
        drawingContext,
      ),
    ).resolves.toBe(false);

    expect(calls).toEqual([
      'unsaved changes',
      'clear',
      'commit',
      'message: untitled',
    ]);
    expect(drawingContext.document.title).toBe('untitled');
    expect(drawingContext.document.handle).toBeUndefined();
    expect(drawingContext.document.dirty).toBe(false);
    expect(drawingContext.document.generation).toBe(1);
    expect(drawingContext.magnifierSize).toBeUndefined();
  });

  describe('and the list of recent files', () => {
    beforeEach(() => rememberRecentFileMock.mockReset());

    // Measured in Windows 95 Paint: File > Open and a dropped file put the
    // file at the top of the list (8 readings, 1).
    test.each(['image.png', 'image.webp'])(
      'puts the opened file %s on the list',
      async (name) => {
        const handle = createHandle(name);

        await openDocument(createFile(name), handle, drawingContext, true);

        expect(rememberRecentFileMock).toHaveBeenCalledTimes(1);
        expect(rememberRecentFileMock).toHaveBeenCalledWith(handle);
      },
    );

    test('puts nothing on the list when the question is cancelled', async () => {
      handleUnsavedChangesMock.mockRejectedValue(new Error('cancelled'));

      await openDocument(
        createFile('image.png'),
        createHandle('image.png'),
        drawingContext,
      );

      expect(rememberRecentFileMock).not.toHaveBeenCalled();
    });

    // Measured: a file that cannot be read does not enter the list.
    test('puts nothing on the list for a file that is no image', async () => {
      loadFileAndAdjustCanvasMock.mockRejectedValue(
        new UnreadableFileError('notes.txt'),
      );

      await openDocument(
        createFile('notes.txt'),
        createHandle('notes.txt'),
        drawingContext,
      );

      expect(rememberRecentFileMock).not.toHaveBeenCalled();
    });
  });

  test('keeps the previous document when the file cannot be loaded', async () => {
    loadFileAndAdjustCanvasMock.mockRejectedValue(new Error('decode failed'));

    await expect(
      openDocument(
        createFile('broken.png'),
        createHandle('broken.png'),
        drawingContext,
      ),
    ).rejects.toThrow('decode failed');

    expect(drawingContext.document.title).toBe('previous.png');
    expect(drawingContext.document.handle).toBe(previousHandle);
    expect(drawingContext.document.dirty).toBe(true);
    expect(history.clear).not.toHaveBeenCalled();
    expect(history.commit).not.toHaveBeenCalled();
  });
});

describe('refuseDroppedFolder', () => {
  const MESSAGE = 'Unable to read from folder, it is opened by someone else.';
  let calls: string[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    calls = [];
    drawingContext = {
      document: { title: 'untitled', dirty: true },
      history: { commit: () => calls.push('commit') },
      element: {},
      tool: {
        instance: {
          onFinish: () => {
            calls.push('finish');
            return true;
          },
        },
      },
    } as unknown as DrawingContext;
    handleUnsavedChangesMock.mockReset();
    handleUnsavedChangesMock.mockImplementation(async () => {
      calls.push('question');
    });
    jest.mocked(showWarning).mockReset();
    jest.mocked(showWarning).mockImplementation(async (_owner, prompt) => {
      calls.push(prompt);
    });
  });

  // Measured in Windows 95 Paint: the question first (4 of 4), after No the
  // message, and the picture still counts as changed (2 of 2).
  test('asks to save a changed picture before the message', async () => {
    await refuseDroppedFolder('folder', drawingContext);

    expect(calls).toEqual(['finish', 'commit', 'question', MESSAGE]);
    expect(showWarning).toHaveBeenCalledWith(drawingContext.element, MESSAGE);
    expect(drawingContext.document).toEqual({ title: 'untitled', dirty: true });
  });

  // Measured in Windows 95 Paint (2 of 2): no message after Cancel.
  test('shows no message when the question is cancelled', async () => {
    handleUnsavedChangesMock.mockRejectedValue(
      new Error('User cancelled operation.'),
    );

    await refuseDroppedFolder('folder', drawingContext);

    expect(calls).toEqual(['finish', 'commit']);
    expect(drawingContext.document).toEqual({ title: 'untitled', dirty: true });
  });

  // Measured in Windows 95 Paint (2 of 2): on an untouched picture the
  // message comes at once.
  test('shows the message at once on an unchanged picture', async () => {
    drawingContext.document.dirty = false;

    await refuseDroppedFolder('folder', drawingContext);

    expect(calls).toEqual([MESSAGE]);
    expect(handleUnsavedChangesMock).not.toHaveBeenCalled();
  });

  // A file of the list of recent files that is gone takes this way as well.
  test.each([
    [true, ['finish', 'commit', 'question', 'gone']],
    [false, ['gone']],
  ])(
    'tells after the question to save a changed picture (changed: %s)',
    async (dirty, expected) => {
      drawingContext.document.dirty = dirty;

      await expect(warnAfterQuestion('gone', drawingContext)).resolves.toBe(
        true,
      );

      expect(calls).toEqual(expected);
    },
  );

  test('tells that no message was shown after Cancel', async () => {
    handleUnsavedChangesMock.mockRejectedValue(new Error('cancelled'));

    await expect(warnAfterQuestion('gone', drawingContext)).resolves.toBe(
      false,
    );

    expect(calls).toEqual(['finish', 'commit']);
  });

  // Not measured: an open polygon is kept over the question as for a
  // dropped file.
  describe('with an open polygon', () => {
    beforeEach(() => {
      drawingContext.tool.instance = {
        keepsDrawingOnDrop: () => true,
        onDropAnswer: () => {
          calls.push('drop answer');
        },
        onFinish: () => {
          calls.push('finish');
          return true;
        },
      };
    });

    test('leaves the polygon open after No', async () => {
      await refuseDroppedFolder('folder', drawingContext);

      expect(calls).toEqual(['question', MESSAGE]);
    });

    test('ends the polygon when the question is cancelled', async () => {
      handleUnsavedChangesMock.mockRejectedValue(
        new Error('User cancelled operation.'),
      );

      await refuseDroppedFolder('folder', drawingContext);

      expect(calls).toEqual(['drop answer']);
    });

    test('ends the polygon before the save of Yes', async () => {
      handleUnsavedChangesMock.mockImplementation(
        async (_context, beforeSave) => {
          beforeSave?.();
          calls.push('save');
        },
      );

      await refuseDroppedFolder('folder', drawingContext);

      expect(calls).toEqual(['drop answer', 'save', MESSAGE]);
    });

    test('finishes the polygon before the question for a file that was not dropped', async () => {
      await warnAfterQuestion('gone', drawingContext);

      expect(calls).toEqual(['finish', 'commit', 'question', 'gone']);
    });
  });
});
