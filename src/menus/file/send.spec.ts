import { toBlob } from '../../helpers/to-blob';
import type { DrawingContext } from '../../models/drawing-context';
import { SendAction } from './send';

jest.mock('../../helpers/to-blob', () => ({ toBlob: jest.fn() }));

const toBlobMock = jest.mocked(toBlob);

describe('SendAction', () => {
  // Measured in Windows 95, up to the point where the mail program asks for a
  // profile: File > Send leaves an open polygon open and an unfinished curve
  // unfinished.
  test('sends the picture and leaves a shape that is still being drawn as it is', async () => {
    const calls: string[] = [];
    const share = jest.fn(async () => {
      calls.push('share');
    });
    Object.defineProperty(globalThis, 'navigator', {
      value: { share },
      configurable: true,
    });
    toBlobMock.mockImplementation(async () => {
      calls.push('read the picture');
      return new Blob();
    });
    const drawingContext = {
      canvas: {},
      document: { title: 'untitled' },
      history: { commit: () => calls.push('commit') },
      element: null,
      tool: {
        instance: {
          onFinish: () => calls.push('finish'),
          onCancel: () => calls.push('cancel'),
        },
      },
    } as unknown as DrawingContext;

    await new SendAction().execute(drawingContext);

    expect(calls).toEqual(['read the picture', 'share']);
    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'untitled' }),
    );
  });
});
