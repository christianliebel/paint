import type { DrawingContext } from '../models/drawing-context';
import type { DrawingLayer } from '../models/layer';
import { compositeLayers } from './composite-layers';

describe('compositeLayers', () => {
  test('draws visible layers bottom-to-top using each layer opacity', () => {
    const calls: Array<{ source: CanvasImageSource; alpha: number }> = [];
    let alpha = 1;
    const drawImage = jest.fn((source: CanvasImageSource) => {
      calls.push({ source, alpha });
    });
    const context = {
      get globalAlpha() {
        return alpha;
      },
      set globalAlpha(value: number) {
        alpha = value;
      },
      save: jest.fn(),
      setTransform: jest.fn(),
      clearRect: jest.fn(),
      drawImage,
      restore: jest.fn(),
    } as unknown as CanvasRenderingContext2D;

    const backgroundCanvas = {} as HTMLCanvasElement;
    const hiddenCanvas = {} as HTMLCanvasElement;
    const lineArtCanvas = {} as HTMLCanvasElement;
    const layers: DrawingLayer[] = [
      {
        id: 'background',
        name: 'Background',
        visible: true,
        opacity: 1,
        canvas: backgroundCanvas,
        context: {} as CanvasRenderingContext2D,
      },
      {
        id: 'hidden',
        name: 'Hidden',
        visible: false,
        opacity: 0.5,
        canvas: hiddenCanvas,
        context: {} as CanvasRenderingContext2D,
      },
      {
        id: 'line-art',
        name: 'Line Art',
        visible: true,
        opacity: 0.75,
        canvas: lineArtCanvas,
        context: {} as CanvasRenderingContext2D,
      },
    ];

    compositeLayers({
      canvas: { width: 10, height: 10 } as HTMLCanvasElement,
      compositeContext: context,
      layers,
    } as DrawingContext);

    expect(calls).toEqual([
      { source: backgroundCanvas, alpha: 1 },
      { source: lineArtCanvas, alpha: 0.75 },
    ]);
  });
});
