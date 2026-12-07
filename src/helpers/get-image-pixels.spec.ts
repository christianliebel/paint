import type { DrawingContext } from '../models/drawing-context';
import { getImagePixels } from './get-image-pixels';

/**
 * A picture whose document creates canvases that record what is done with
 * them, or that have no context to draw with.
 */
function createStage(hasContext = true): {
  calls: string[];
  scratch: { width: number; height: number };
  drawingContext: DrawingContext;
} {
  const calls: string[] = [];
  const context = {
    fillStyle: '',
    fillRect: (...box: number[]) =>
      calls.push(`fill ${context.fillStyle} ${box.join()}`),
    drawImage: (_image: unknown, x: number, y: number) =>
      calls.push(`draw ${x},${y}`),
    getImageData: (...box: number[]) => `pixels ${box.join()}`,
  };
  const scratch = {
    width: 0,
    height: 0,
    getContext: () => (hasContext ? context : null),
  };
  const drawingContext = {
    canvas: { ownerDocument: { createElement: () => scratch } },
  } as unknown as DrawingContext;
  return { calls, scratch, drawingContext };
}

describe('getImagePixels', () => {
  const image = { width: 300, height: 200 } as ImageBitmap;

  test('reads the image from a canvas of its own size', () => {
    const { scratch, drawingContext } = createStage();

    const pixels = getImagePixels(image, drawingContext);

    expect(pixels).toBe('pixels 0,0,300,200');
    expect(scratch).toMatchObject({ width: 300, height: 200 });
  });

  test('draws the image on white, which shows where it is transparent', () => {
    const { calls, drawingContext } = createStage();

    getImagePixels(image, drawingContext);

    expect(calls).toEqual(['fill white 0,0,300,200', 'draw 0,0']);
  });

  test.each<[string, DrawingContext]>([
    ['a canvas to draw on', createStage(false).drawingContext],
    ['a picture', { canvas: null } as DrawingContext],
  ])('returns nothing without %s', (_missing, drawingContext) => {
    expect(getImagePixels(image, drawingContext)).toBeUndefined();
  });
});
