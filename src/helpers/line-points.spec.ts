import { getLinePoints } from './line-points';

describe('getLinePoints', () => {
  test('returns one point for a line without length', () => {
    expect(getLinePoints({ x: 3, y: 4 }, { x: 3, y: 4 })).toEqual([
      { x: 3, y: 4 },
    ]);
  });

  test('returns one point per step along the longer side', () => {
    expect(getLinePoints({ x: 0, y: 0 }, { x: 5, y: 2 })).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 4, y: 2 },
      { x: 5, y: 2 },
    ]);
  });

  test.each<[string, [number, number], [number, number], [number, number]]>([
    ['a flat line drawn to the right', [0, 0], [2, 1], [1, 0]],
    ['a flat line drawn to the left', [2, 1], [0, 0], [1, 0]],
    ['a flat line that rises to the right', [0, 1], [2, 0], [1, 0]],
    ['a steep line drawn downwards', [0, 0], [1, 2], [0, 1]],
    ['a steep line drawn upwards', [1, 2], [0, 0], [0, 1]],
    ['a steep line that leans to the left', [1, 0], [0, 2], [1, 1]],
  ])(
    'rounds an exact half towards the upper end of %s',
    (_line, from, to, middle) => {
      const points = getLinePoints(
        { x: from[0], y: from[1] },
        { x: to[0], y: to[1] },
      );

      expect(points).toHaveLength(3);
      expect(points[1]).toEqual({ x: middle[0], y: middle[1] });
    },
  );
});
