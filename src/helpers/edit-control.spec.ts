import { getEditControlPadding } from './edit-control';

describe('getEditControlPadding', () => {
  // Measured in Windows 95 Paint: Width of Image > Attributes and the fields
  // of Stretch and Skew, 23 pixels high, have the text's cell of 13 rows from
  // 3 below their top and 3 right of their left edge, and the text's area
  // ends one pixel before the frame on the right.
  test('a control 23 pixels high', () => {
    expect(getEditControlPadding(23)).toEqual({
      top: 1,
      right: 1,
      bottom: 5,
      left: 1,
    });
  });

  // Not measured: a control too low for the line.
  test('a control lower than the line', () => {
    expect(getEditControlPadding(15).bottom).toBe(0);
  });
});
