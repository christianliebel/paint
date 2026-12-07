import type { DrawingContext } from '../models/drawing-context';
import type { History } from './history';
import { resizePicture } from './resize-picture';

/**
 * Returns a drawing context whose canvas records what is done with it.
 */
function createContext(): { calls: string[]; drawingContext: DrawingContext } {
  const calls: string[] = [];
  const canvas = { width: 30, height: 20 } as HTMLCanvasElement;
  const previewCanvas = { width: 30, height: 20 } as HTMLCanvasElement;
  const imageData = { width: 30, height: 20 } as ImageData;
  const context: Pick<CanvasRenderingContext2D, 'fillStyle'> &
    Record<string, unknown> = {
    fillStyle: '',
    getImageData: (x: number, y: number, width: number, height: number) => {
      calls.push(`read ${x},${y} ${width}x${height}`);
      return imageData;
    },
    fillRect: (x: number, y: number, width: number, height: number) => {
      calls.push(`fill ${context.fillStyle} ${x},${y} ${width}x${height}`);
    },
    putImageData: (data: ImageData, x: number, y: number) => {
      calls.push(`put ${data.width}x${data.height} at ${x},${y}`);
    },
  };
  const commit = () => calls.push('commit');
  const drawingContext = {
    canvas,
    previewCanvas,
    context,
    colors: { primary: 'black', secondary: 'red' },
    history: { commit } as unknown as History,
  } as unknown as DrawingContext;
  return { calls, drawingContext };
}

describe('resizePicture', () => {
  test.each<[string, number, number]>([
    ['larger', 50, 40],
    ['smaller', 10, 5],
    ['one pixel', 1, 1],
  ])('makes the picture %s and keeps what it shows', (_case, width, height) => {
    const { calls, drawingContext } = createContext();

    resizePicture(drawingContext, width, height);

    const { canvas, previewCanvas } = drawingContext;
    expect([canvas?.width, canvas?.height]).toEqual([width, height]);
    expect([previewCanvas?.width, previewCanvas?.height]).toEqual([
      width,
      height,
    ]);
    // New area is the secondary color, and no step is recorded.
    expect(calls).toEqual([
      'read 0,0 30x20',
      `fill red 0,0 ${width}x${height}`,
      'put 30x20 at 0,0',
    ]);
  });

  test('does nothing without a canvas', () => {
    const { calls, drawingContext } = createContext();
    drawingContext.canvas = null;

    resizePicture(drawingContext, 50, 40);

    expect(calls).toEqual([]);
  });
});
