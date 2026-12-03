import type { DrawingContext } from '../models/drawing-context';
import type { DrawingLayer } from '../models/layer';
import { History } from './history';

describe('History', () => {
  test('uses an imported image as a clean undo baseline', () => {
    const previousImage: ImageData = {
      data: new Uint8ClampedArray(16).fill(64),
      height: 2,
      width: 2,
      colorSpace: 'srgb',
    };
    const baseline: ImageData = {
      data: new Uint8ClampedArray(16),
      height: 2,
      width: 2,
      colorSpace: 'srgb',
    };
    const coloredImage: ImageData = {
      data: new Uint8ClampedArray(16).fill(255),
      height: 2,
      width: 2,
      colorSpace: 'srgb',
    };
    const putImageData = jest.fn();
    const context = {
      getImageData: jest
        .fn()
        .mockReturnValueOnce(previousImage)
        .mockReturnValueOnce(baseline)
        .mockReturnValueOnce(coloredImage),
      putImageData,
    } as unknown as CanvasRenderingContext2D;
    const document = { dirty: true };
    const drawingContext = {
      canvas: { width: 2, height: 2 },
      context,
      document,
      element: null,
      previewCanvas: { width: 2, height: 2 },
    } as unknown as DrawingContext;
    const history = new History(drawingContext);

    history.commit();
    history.resetToCurrent();

    expect(document.dirty).toBe(false);
    expect(history.canUndo()).toBe(false);

    history.commit();
    expect(history.canUndo()).toBe(true);

    history.undo();
    expect(putImageData).toHaveBeenCalledWith(baseline, 0, 0);
  });

  test('restores active layer pixels and visibility on undo', () => {
    const baseline: ImageData = {
      data: new Uint8ClampedArray(16),
      height: 2,
      width: 2,
      colorSpace: 'srgb',
    };
    const changed: ImageData = {
      data: new Uint8ClampedArray(16).fill(255),
      height: 2,
      width: 2,
      colorSpace: 'srgb',
    };
    const putImageData = jest.fn();
    const context = {
      getImageData: jest
        .fn()
        .mockReturnValueOnce(baseline)
        .mockReturnValueOnce(changed),
      putImageData,
    } as unknown as CanvasRenderingContext2D;
    const layer: DrawingLayer = {
      id: 'color',
      name: 'Color',
      visible: true,
      opacity: 1,
      canvas: { width: 2, height: 2 } as HTMLCanvasElement,
      context,
    };
    const drawingContext = {
      canvas: { width: 2, height: 2 },
      context,
      document: { dirty: false },
      element: null,
      layers: [layer],
      activeLayerId: layer.id,
      previewCanvas: { width: 2, height: 2 },
    } as unknown as DrawingContext;
    const history = new History(drawingContext);

    history.resetToCurrent();
    history.commit();
    layer.visible = false;
    history.undo();

    expect(drawingContext.layers?.[0].visible).toBe(true);
    expect(putImageData).toHaveBeenCalledWith(baseline, 0, 0);
  });
});
