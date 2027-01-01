import { showWarning } from '../../helpers/message-box';
import { openDocument, warnAfterQuestion } from '../../helpers/open-document';
import { forgetRecentFile, getRecentFiles } from '../../helpers/recent-files';
import type { DrawingContext } from '../../models/drawing-context';
import type { MenuEntry, MenuSeparator } from '../../models/menu';
import { fileMenu } from './index';
import {
  getRecentFileEntries,
  getVanishedFileMessage,
  RecentFileAction,
} from './recent-file';

jest.mock('../../helpers/recent-files', () => ({
  ...jest.requireActual('../../helpers/recent-files'),
  forgetRecentFile: jest.fn(),
  getRecentFiles: jest.fn(),
}));
jest.mock('../../helpers/open-document', () => ({
  openDocument: jest.fn(),
  warnAfterQuestion: jest.fn(),
}));
jest.mock('../../helpers/message-box', () => ({ showWarning: jest.fn() }));

const getRecentFilesMock = jest.mocked(getRecentFiles);
const forgetRecentFileMock = jest.mocked(forgetRecentFile);
const openDocumentMock = jest.mocked(openDocument);
const warnAfterQuestionMock = jest.mocked(warnAfterQuestion);
const showWarningMock = jest.mocked(showWarning);

function createHandle(name: string): FileSystemFileHandle {
  return { kind: 'file', name } as FileSystemFileHandle;
}

/**
 * Returns what the menu shows of its entries: the captions, with "---" for
 * a separator and "(grey)" before an entry that cannot be chosen.
 */
function captions(entries: (MenuEntry | MenuSeparator)[]): string[] {
  return entries.map((entry) => {
    if ('separator' in entry) {
      return '---';
    }
    return `${entry.instance ? '' : '(grey) '}${entry.caption}`;
  });
}

describe('the entries of the recent files', () => {
  let files: FileSystemFileHandle[];

  beforeEach(() => {
    files = [];
    getRecentFilesMock.mockImplementation(() => files);
  });

  // Measured in Windows 95 Paint: the File menu with no recent file is
  // three entries shorter than with four; its resource holds the grey
  // entry "Recent File".
  test('are the grey placeholder while the list is empty', () => {
    expect(getRecentFileEntries()).toEqual([
      {
        caption: 'Recent File',
        instance: null,
        helpText: 'Opens this document.',
      },
    ]);
  });

  // Measured: "1 Rca" .. "4 setup", the digit underlined, and the status
  // text "Opens this document." for each.
  test('show the files with their numbers as access keys', () => {
    files = ['b.png', 'RCA.BMP', 'setup.bmp', 'c.d.png'].map((name) =>
      createHandle(name),
    );

    const entries = getRecentFileEntries();

    expect(
      entries.map(({ caption, mnemonic, helpText }) => ({
        caption,
        mnemonic,
        helpText,
      })),
    ).toEqual([
      { caption: '1 b', mnemonic: '1', helpText: 'Opens this document.' },
      { caption: '2 RCA', mnemonic: '2', helpText: 'Opens this document.' },
      { caption: '3 setup', mnemonic: '3', helpText: 'Opens this document.' },
      { caption: '4 c.d', mnemonic: '4', helpText: 'Opens this document.' },
    ]);
    expect(
      entries.map(({ instance }) => (instance as RecentFileAction).handle),
    ).toEqual(files);
  });

  test('stay the same until the list changes', () => {
    files = [createHandle('a.png')];
    const entries = getRecentFileEntries();

    expect(getRecentFileEntries()).toBe(entries);
    expect(fileMenu.entries).toBe(fileMenu.entries);

    files = [createHandle('a.png')];
    expect(getRecentFileEntries()).not.toBe(entries);
  });

  // Measured: the list lies between "Set As Wallpaper (Centered)" and Exit,
  // after a separator and before one.
  test.each([
    [[], ['(grey) Recent File']],
    [['a.png'], ['1 a']],
    [
      ['a.png', 'b.bmp', 'c.png', 'd.png'],
      ['1 a', '2 b', '3 c', '4 d'],
    ],
  ])('lie in the File menu for %j', (names, shown) => {
    files = names.map((name) => createHandle(name));

    expect(captions(fileMenu.entries ?? [])).toEqual([
      'New',
      'Open...',
      'Save',
      'Save As...',
      '---',
      'Print Preview',
      'Page Setup...',
      'Print...',
      '---',
      'Send...',
      '---',
      '(grey) Set As Wallpaper (Tiled)',
      '(grey) Set As Wallpaper (Centered)',
      '---',
      ...shown,
      '---',
      'Exit',
    ]);
  });

  test('show in the File menu as the list is when the menu opens', () => {
    files = [createHandle('a.png')];
    expect(captions(fileMenu.entries ?? [])).toContain('1 a');

    files = [createHandle('b.png'), createHandle('a.png')];

    expect(captions(fileMenu.entries ?? [])).toEqual(
      expect.arrayContaining(['1 b', '2 a']),
    );
  });
});

describe('RecentFileAction', () => {
  const drawingContext = { element: {} } as DrawingContext;
  const GONE = new DOMException(
    'A requested file could not be found.',
    'NotFoundError',
  );
  const MESSAGE = getVanishedFileMessage('a.png');
  let calls: string[];

  /**
   * Returns a handle whose file may be read as the browser tells at first
   * and after it has asked.
   */
  function createFileHandle(
    state: PermissionState,
    answer: PermissionState = 'granted',
  ): FileSystemFileHandle {
    const file = { name: 'a.png' } as File;
    return {
      kind: 'file',
      name: 'a.png',
      queryPermission: async ({ mode }: { mode: string }) => {
        calls.push(`query ${mode}`);
        return state;
      },
      requestPermission: async ({ mode }: { mode: string }) => {
        calls.push(`request ${mode}`);
        return answer;
      },
      getFile: async () => {
        calls.push('read');
        return file;
      },
    } as unknown as FileSystemFileHandle;
  }

  beforeEach(() => {
    calls = [];
    forgetRecentFileMock.mockReset();
    forgetRecentFileMock.mockImplementation(async () => {
      calls.push('forget');
    });
    openDocumentMock.mockReset();
    openDocumentMock.mockImplementation(async () => {
      calls.push('open');
      return true;
    });
    warnAfterQuestionMock.mockReset();
    warnAfterQuestionMock.mockImplementation(async () => {
      calls.push('question, message');
      return true;
    });
    showWarningMock.mockReset();
    showWarningMock.mockImplementation(async () => {
      calls.push('message');
      return undefined;
    });
  });

  // Measured in Windows 95 Paint: the file opens as by File > Open, after
  // the question to save a changed picture (4 readings).
  test('opens the file as File > Open does', async () => {
    const handle = createFileHandle('granted');

    await new RecentFileAction(handle).execute(drawingContext);

    expect(calls).toEqual(['query read', 'read', 'open']);
    expect(openDocumentMock).toHaveBeenCalledWith(
      { name: 'a.png' },
      handle,
      drawingContext,
    );
  });

  // The application's own: the browser asks in answer to the choice, before
  // the question to save.
  test('lets the browser ask first for a file that may not be read yet', async () => {
    const handle = createFileHandle('prompt');

    await new RecentFileAction(handle).execute(drawingContext);

    expect(calls).toEqual(['query read', 'request read', 'read', 'open']);
  });

  // Measured: Cancel at the question removes the chosen entry (3); a file
  // that cannot be read is removed after its message.
  test('takes the file off the list when it was not opened', async () => {
    const handle = createFileHandle('granted');
    openDocumentMock.mockImplementation(async () => {
      calls.push('not opened');
      return false;
    });

    await new RecentFileAction(handle).execute(drawingContext);

    expect(calls).toEqual(['query read', 'read', 'not opened', 'forget']);
    expect(forgetRecentFileMock).toHaveBeenCalledWith(handle);
  });

  // Measured in Windows 95 Paint: the question to save first, then the
  // message; after OK the entry is removed (2), the picture stays.
  test('tells that the file is gone and takes it off the list', async () => {
    const handle = createFileHandle('granted');
    handle.getFile = async () => {
      calls.push('read');
      throw GONE;
    };

    await new RecentFileAction(handle).execute(drawingContext);

    expect(calls).toEqual([
      'query read',
      'read',
      'question, message',
      'forget',
    ]);
    expect(warnAfterQuestionMock).toHaveBeenCalledWith(MESSAGE, drawingContext);
    expect(forgetRecentFileMock).toHaveBeenCalledWith(handle);
    expect(openDocumentMock).not.toHaveBeenCalled();
  });

  test('takes the file off the list after Cancel at the question for a file that is gone', async () => {
    const handle = createFileHandle('granted');
    handle.getFile = async () => {
      throw GONE;
    };
    warnAfterQuestionMock.mockResolvedValue(false);

    await new RecentFileAction(handle).execute(drawingContext);

    expect(forgetRecentFileMock).toHaveBeenCalledWith(handle);
  });

  test('tells that a file is gone for which the browser cannot ask', async () => {
    const handle = createFileHandle('prompt');
    handle.requestPermission = async () => {
      calls.push('request');
      throw GONE;
    };

    await new RecentFileAction(handle).execute(drawingContext);

    expect(calls).toEqual([
      'query read',
      'request',
      'question, message',
      'forget',
    ]);
  });

  test('tells without a second question that the file went while it was asked', async () => {
    const handle = createFileHandle('granted');
    openDocumentMock.mockImplementation(async () => {
      calls.push('question');
      throw GONE;
    });

    await new RecentFileAction(handle).execute(drawingContext);

    expect(calls).toEqual([
      'query read',
      'read',
      'question',
      'message',
      'forget',
    ]);
    expect(showWarningMock).toHaveBeenCalledWith(
      drawingContext.element,
      MESSAGE,
    );
  });

  // The application's own: nothing shows, the entry and the picture stay.
  test.each([
    ['querying', 'query'],
    ['asking', 'request'],
    ['reading', 'read'],
  ])('does nothing when %s fails for another reason', async (_name, step) => {
    const failure = new DOMException('Not readable', 'NotReadableError');
    const handle = createFileHandle(step === 'query' ? 'granted' : 'prompt');
    const fail = async (): Promise<never> => {
      throw failure;
    };
    if (step === 'query') {
      handle.queryPermission = fail;
    } else if (step === 'request') {
      handle.requestPermission = fail;
    } else {
      handle.requestPermission = async () => 'granted';
      handle.getFile = fail;
    }

    await expect(
      new RecentFileAction(handle).execute(drawingContext),
    ).resolves.toBeUndefined();

    expect(openDocumentMock).not.toHaveBeenCalled();
    expect(forgetRecentFileMock).not.toHaveBeenCalled();
    expect(showWarningMock).not.toHaveBeenCalled();
    expect(warnAfterQuestionMock).not.toHaveBeenCalled();
  });

  test('passes on another failure while opening and keeps the entry', async () => {
    const failure = new DOMException('Not readable', 'NotReadableError');
    openDocumentMock.mockRejectedValue(failure);

    await expect(
      new RecentFileAction(createFileHandle('granted')).execute(drawingContext),
    ).rejects.toBe(failure);

    expect(forgetRecentFileMock).not.toHaveBeenCalled();
    expect(showWarningMock).not.toHaveBeenCalled();
  });

  // The application's own: the user does not allow the file to be read, or
  // closes the browser's prompt.
  test.each<PermissionState>(['denied', 'prompt'])(
    'does nothing when the answer to the browser is %s',
    async (answer) => {
      const handle = createFileHandle('prompt', answer);

      await new RecentFileAction(handle).execute(drawingContext);

      expect(calls).toEqual(['query read', 'request read']);
    },
  );
});

describe('getVanishedFileMessage', () => {
  // Measured in Windows 95 Paint: "Rcgone" / "Cannot find this file." /
  // "Please verify that the correct path and file name are given."
  test.each([
    ['RCGONE.BMP', 'RCGONE'],
    ['gone.png', 'gone'],
  ])("names %s by the entry's text", (name, first) => {
    expect(getVanishedFileMessage(name).split('\n')).toEqual([
      first,
      'Cannot find this file.',
      'Please verify that the correct path and file name are given.',
    ]);
  });
});
