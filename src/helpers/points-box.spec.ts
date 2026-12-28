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
});
