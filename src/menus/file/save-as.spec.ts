import { fileSave } from 'browser-fs-access';
import type { History } from '../../helpers/history';
import { toBlob } from '../../helpers/to-blob';
import type { DrawingContext } from '../../models/drawing-context';
import { SaveAction } from './save';
import { SaveAsAction } from './save-as';

jest.mock('browser-fs-access', () => ({ fileSave: jest.fn() }));
jest.mock('../../helpers/to-blob', () => ({ toBlob: jest.fn() }));

const fileSaveMock = jest.mocked(fileSave);
const toBlobMock = jest.mocked(toBlob);

// Measured in Windows 95: File > Save closes an open polygon first, so the
// saved picture contains it.
describe.each([
  ['SaveAsAction', () => new SaveAsAction(), undefined],
  ['SaveAction without a file', () => new SaveAction(), undefined],
  [
    'SaveAction with a file',
    () => new SaveAction(),
    { name: 'image.png' } as FileSystemFileHandle,
  ],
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

    toBlobMock.mockReset();
    toBlobMock.mockImplementation(async () => {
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
