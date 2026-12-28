import type { DrawingContext } from '../models/drawing-context';
import { commitText, takeTextSides } from './commit-text';

describe('the step of a text', () => {
  const text = { x: 3, y: 4, width: 20, height: 10 };

  test('records a step of the box of the text', () => {
    const commit = jest.fn();

    commitText({ history: { commit }, text } as unknown as DrawingContext);

    expect(commit).toHaveBeenCalledWith(text);
  });

  test('takes the sides in the box of the text', () => {
    const takeLeftPixels = jest.fn();

    takeTextSides({
      history: { takeLeftPixels },
      text,
    } as unknown as DrawingContext);

    expect(takeLeftPixels).toHaveBeenCalledWith(text);
  });
});
