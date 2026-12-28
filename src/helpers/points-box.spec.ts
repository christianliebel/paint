import { getPointsBox } from './points-box';

describe('getPointsBox', () => {
  // Measured in Windows 95 Paint: a line from (240, 80) to (260, 120) gives
  // back x 239 to 261, a curve from (240, 80) to (260, 120) with bends at
  // (230, 105) and (265, 95) x 229 to 266.
  test.each([
    [
      [
        { x: 260, y: 120 },
        { x: 240, y: 80 },
      ],
      { x: 239, y: 79, width: 23, height: 43 },
    ],
    [
      [
        { x: 240, y: 80 },
        { x: 260, y: 120 },
        { x: 230, y: 105 },
        { x: 265, y: 95 },
      ],
      { x: 229, y: 79, width: 38, height: 43 },
    ],
  ])('returns the box around %j, one pixel wider', (points, box) => {
    expect(getPointsBox(points)).toEqual(box);
  });

  // Measured in Windows 95 Paint (2 of 2): the Undo of a line of width 3
  // from (250, 90) down to (250, 110) gives back x 247 to 253.
  test('returns the box around the points as many pixels wider as asked', () => {
    expect(
      getPointsBox(
        [
          { x: 250, y: 90 },
          { x: 250, y: 110 },
        ],
        3,
      ),
    ).toEqual({ x: 247, y: 87, width: 7, height: 27 });
  });
});
