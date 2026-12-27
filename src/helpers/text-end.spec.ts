import { getTextEndRelease, isTextEndClick } from './text-end';

describe('getTextEndRelease', () => {
  /**
   * Rows: "<box> <pixel of the release>: <record> <new box or not>", where
   * the press was at the pixel 10,20; "empty" is a box without a text,
   * "deleted" one whose text was typed and deleted again, "text" one with
   * a text.
   */
  test.each([
    'empty 10,20: change no-box',
    'empty 110,120: nothing box',
    'empty 20,20: change no-box',
    'empty 21,20: nothing box',
    'deleted 20,30: step no-box',
    'deleted 21,20: step box',
    'text 20,30: nothing no-box',
    'text 21,21: nothing box',
    'deleted 10,20: step no-box',
    'deleted 110,120: step box',
    'text 10,20: nothing no-box',
    'text 110,120: nothing box',
    'text -36,353: nothing box',
  ])('%s', (row) => {
    const [facts] = row.split(': ');
    const [box, point] = facts.split(' ');
    const [x, y] = point.split(',').map(Number);
    const isStep = { empty: false, deleted: true }[box];

    const { record, opensBox } = getTextEndRelease(
      { pointerId: 1, at: { x: 10, y: 20 } },
      isStep,
      { x, y },
    );

    expect(
      `${facts}: ${record ?? 'nothing'} ${opensBox ? 'box' : 'no-box'}`,
    ).toBe(row);
  });
});

describe('isTextEndClick', () => {
  /**
   * Rows: "<distance of the release from the press>: <click or not>", the
   * distance across and down; the press was at the pixel 100,100.
   */
  test.each([
    '0,0: click',
    '10,0: click',
    '0,10: click',
    '10,10: click',
    '3,3: click',
    '-10,0: click',
    '0,-10: click',
    '11,0: box',
    '0,11: box',
    '11,11: box',
    '-11,0: box',
    '0,-11: box',
    '25,1: box',
    '1,25: box',
    '12,0: box',
    '0,12: box',
    '12,12: box',
    '14,14: box',
    '15,0: box',
    '0,15: box',
    '11,1: box',
    '1,11: box',
  ])('%s', (row) => {
    const [distance] = row.split(': ');
    const [dx, dy] = distance.split(',').map(Number);

    const isClick = isTextEndClick(
      { pointerId: 1, at: { x: 100, y: 100 } },
      { x: 100 + dx, y: 100 + dy },
    );

    expect(`${distance}: ${isClick ? 'click' : 'box'}`).toBe(row);
  });
});
