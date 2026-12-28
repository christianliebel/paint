import { StrokeMask } from './stroke-mask';

describe('StrokeMask', () => {
  test('keeps the higher mark of a pixel, whatever the order', () => {
    const mask = new StrokeMask({ width: 10, height: 10 });

    mask.mark([{ x: 0, y: 0, width: 3, height: 1 }], 1);
    mask.mark([{ x: 1, y: 0, width: 1, height: 1 }], 2);
    mask.mark([{ x: 0, y: 0, width: 3, height: 1 }], 1);

    expect(mask.getRuns(1)).toEqual([
      { x: 0, y: 0, width: 1, height: 1 },
      { x: 2, y: 0, width: 1, height: 1 },
    ]);
    expect(mask.getRuns(2)).toEqual([{ x: 1, y: 0, width: 1, height: 1 }]);
  });

  test('returns runs that reach the end of their rows', () => {
    const mask = new StrokeMask({ width: 10, height: 10 });

    mask.mark([{ x: 4, y: 2, width: 3, height: 2 }], 1);

    expect(mask.getRuns(1)).toEqual([
      { x: 4, y: 2, width: 3, height: 1 },
      { x: 4, y: 3, width: 3, height: 1 },
    ]);
  });

  test('marks only the pixels inside the picture', () => {
    const mask = new StrokeMask({ width: 4, height: 2 });

    mask.mark([{ x: -2, y: -1, width: 8, height: 5 }], 1);
    mask.mark([{ x: 4, y: 0, width: 2, height: 2 }], 1);

    expect(mask.getRuns(1)).toEqual([
      { x: 0, y: 0, width: 4, height: 1 },
      { x: 0, y: 1, width: 4, height: 1 },
    ]);
  });

  test('keeps its marks when it grows in every direction', () => {
    const mask = new StrokeMask({ width: 20, height: 20 });

    mask.mark([{ x: 5, y: 5, width: 1, height: 1 }], 1);
    mask.mark([{ x: 0, y: 0, width: 1, height: 1 }], 2);
    mask.mark([{ x: 19, y: 19, width: 1, height: 1 }], 1);
    mask.mark([{ x: 6, y: 5, width: 1, height: 1 }], 1);

    expect(mask.getRuns(1)).toEqual([
      { x: 5, y: 5, width: 2, height: 1 },
      { x: 19, y: 19, width: 1, height: 1 },
    ]);
    expect(mask.getRuns(2)).toEqual([{ x: 0, y: 0, width: 1, height: 1 }]);
  });
});
