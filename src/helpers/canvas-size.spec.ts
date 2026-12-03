import {
  isSupportedCanvasSize,
  MAX_CANVAS_PIXELS,
  MAX_CANVAS_SIDE,
} from './canvas-size';

describe('isSupportedCanvasSize', () => {
  test('accepts common bitmap sizes', () => {
    expect(isSupportedCanvasSize(1, 1)).toBe(true);
    expect(isSupportedCanvasSize(1920, 1080)).toBe(true);
    expect(isSupportedCanvasSize(6000, 4000)).toBe(true);
  });

  test('accepts the largest supported area', () => {
    expect(isSupportedCanvasSize(8192, 8192)).toBe(true);
    expect(8192 * 8192).toBe(MAX_CANVAS_PIXELS);
  });

  test('rejects an area above the limit', () => {
    expect(isSupportedCanvasSize(8193, 8192)).toBe(false);
    expect(isSupportedCanvasSize(16384, 16384)).toBe(false);
    expect(isSupportedCanvasSize(30000, 30000)).toBe(false);
  });

  test('accepts the longest supported side when the area fits', () => {
    expect(isSupportedCanvasSize(MAX_CANVAS_SIDE, 1)).toBe(true);
    expect(isSupportedCanvasSize(1, MAX_CANVAS_SIDE)).toBe(true);
  });

  test('rejects a side above the limit even when the area fits', () => {
    expect(isSupportedCanvasSize(MAX_CANVAS_SIDE + 1, 1)).toBe(false);
    expect(isSupportedCanvasSize(1, MAX_CANVAS_SIDE + 1)).toBe(false);
    expect(isSupportedCanvasSize(99999, 1)).toBe(false);
  });

  test('rejects empty, negative and non-integer sizes', () => {
    expect(isSupportedCanvasSize(0, 100)).toBe(false);
    expect(isSupportedCanvasSize(100, 0)).toBe(false);
    expect(isSupportedCanvasSize(-1, 100)).toBe(false);
    expect(isSupportedCanvasSize(1.5, 100)).toBe(false);
    expect(isSupportedCanvasSize(NaN, 100)).toBe(false);
    expect(isSupportedCanvasSize(Infinity, 100)).toBe(false);
  });
});
