import type { DrawingContext } from '../models/drawing-context';
import { commitText } from './commit-text';

describe('commitText', () => {
  test('records a step of the box of the text', () => {
    const commit = jest.fn();

    commitText({
      history: { commit },
      text: { x: 3, y: 4, width: 20, height: 10 },
    } as unknown as DrawingContext);

    expect(commit).toHaveBeenCalledWith({ x: 3, y: 4, width: 20, height: 10 });
  });
});
