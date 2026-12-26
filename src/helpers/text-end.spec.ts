import { getTextEndAnswer, getTextEndRecord } from './text-end';

describe('getTextEndAnswer', () => {
  /**
   * Rows: "<button of the press> <event> <pointer> <buttons>: <answer>",
   * where the press is made by pointer 1.
   */
  test.each([
    'left pointerup 1 0: settle',
    'right pointerup 1 0: settle',
    'left pointerup 2 0: keep',
    'left pointermove 1 1: keep',
    'left pointermove 1 3: cancel',
    'left pointermove 1 5: keep',
    'right pointermove 1 2: keep',
    'right pointermove 1 3: cancel',
    'left pointermove 1 0: drop',
    'left pointermove 2 0: keep',
    'left pointermove 2 3: keep',
    'left pointerdown 1 1: drop',
    'left pointerdown 2 1: keep',
    'left pointercancel 1 0: drop',
    'left pointercancel 2 0: keep',
  ])('%s', (row) => {
    const [facts] = row.split(': ');
    const [button, type, pointerId, buttons] = facts.split(' ');

    const answer = getTextEndAnswer(
      {
        pointerId: 1,
        button: button === 'right' ? 2 : 0,
        isStep: false,
        at: { x: 0, y: 0 },
        step: undefined,
      },
      { type, pointerId: Number(pointerId), buttons: Number(buttons) },
    );

    expect(`${facts}: ${answer}`).toBe(row);
  });
});

describe('getTextEndRecord', () => {
  /**
   * Rows: "<box> <pixel of the release>: <record>", where the press was at
   * the pixel 10,20; "empty" is a box without a text, "deleted" one whose
   * text was typed and deleted again, "text" one with a text.
   */
  test.each([
    'empty 10,20: change',
    'empty 11,20: nothing',
    'empty 10,19: nothing',
    'empty 110,120: nothing',
    'deleted 10,20: step',
    'deleted 110,120: step',
    'text 10,20: nothing',
    'text 110,120: nothing',
  ])('%s', (row) => {
    const [facts] = row.split(': ');
    const [box, point] = facts.split(' ');
    const [x, y] = point.split(',').map(Number);
    const isStep = { empty: false, deleted: true }[box];

    const record = getTextEndRecord(
      { pointerId: 1, button: 0, isStep, at: { x: 10, y: 20 }, step: 1 },
      { x, y },
    );

    expect(`${facts}: ${record ?? 'nothing'}`).toBe(row);
  });
});
