import { fileOpen } from 'browser-fs-access';
import type { History } from '../../helpers/history';
import { getOpenFileTypes } from '../../helpers/image-formats';
import { openDocument } from '../../helpers/open-document';
import type { DrawingContext } from '../../models/drawing-context';
import { OpenAction } from './open';

jest.mock('browser-fs-access', () => ({ fileOpen: jest.fn() }));
jest.mock('../../helpers/open-document', () => ({ openDocument: jest.fn() }));

const fileOpenMock = jest.mocked(fileOpen);
const openDocumentMock = jest.mocked(openDocument);

// Measured in Windows 95: File > Open closes an open polygon and discards an
// unfinished curve as soon as its dialog opens, even if the dialog is
// cancelled.
describe('OpenAction', () => {
  let calls: string[];
  let drawingContext: DrawingContext;

  beforeEach(() => {
    calls = [];
    drawingContext = {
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

    openDocumentMock.mockReset();
    openDocumentMock.mockImplementation(async () => {
      calls.push('open');
      return true;
    });
    fileOpenMock.mockReset();
  });

  test('lets the tool finish its shape before a file is picked', async () => {
    const file = { name: 'image.png', handle: {} };
    fileOpenMock.mockImplementation(async () => {
      calls.push('pick');
      return file as never;
    });

    await new OpenAction().execute(drawingContext);

    expect(calls).toEqual(['finish', 'commit', 'pick', 'open']);
    expect(fileOpenMock).toHaveBeenCalledWith(getOpenFileTypes());
    expect(openDocumentMock).toHaveBeenCalledWith(
      file,
      file.handle,
      drawingContext,
    );
  });

  test('leaves the shape finished if no file is picked', async () => {
    fileOpenMock.mockImplementation(async () => {
      calls.push('pick');
      throw new Error('The user aborted a request.');
    });

    await expect(new OpenAction().execute(drawingContext)).rejects.toThrow(
      'aborted',
    );

    expect(calls).toEqual(['finish', 'commit', 'pick']);
    expect(openDocumentMock).not.toHaveBeenCalled();
  });
});
