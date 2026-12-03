import {
  getBrushSizeForPressure,
  interpolatePenPressure,
  normalizePenPressure,
} from './pressure';

describe('pen pressure', () => {
  it('clamps pressure to a usable range', () => {
    expect(normalizePenPressure(0)).toBe(0.1);
    expect(normalizePenPressure(0.6)).toBe(0.6);
    expect(normalizePenPressure(1.5)).toBe(1);
  });

  it('scales brush size while retaining a visible one-pixel mark', () => {
    expect(getBrushSizeForPressure(8, 0.5)).toBe(4);
    expect(getBrushSizeForPressure(8, 0)).toBe(1);
    expect(getBrushSizeForPressure(1, 0.3)).toBe(1);
  });

  it('interpolates pressure across a stroke segment', () => {
    expect(interpolatePenPressure(0.2, 0.8, 0)).toBe(0.2);
    expect(interpolatePenPressure(0.2, 0.8, 0.5)).toBe(0.5);
    expect(interpolatePenPressure(0.2, 0.8, 1)).toBe(0.8);
  });
});
