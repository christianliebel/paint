import { getAnswerByKey } from './message-box-keys';

/**
 * Returns a key press of the given key at the given place.
 */
function press(key: string, code: string, modifiers = {}) {
  return { key, code, ctrlKey: false, metaKey: false, ...modifiers };
}

describe('getAnswerByKey', () => {
  // Measured in Windows 95 Paint: Y answered Yes and N No.
  test.each([
    ['y', 'KeyY', 'yes'],
    ['Y', 'KeyY', 'yes'],
    ['n', 'KeyN', 'no'],
    // A German keyboard: the key marked Y lies where a US keyboard has Z.
    ['y', 'KeyZ', 'yes'],
    ['z', 'KeyY', undefined],
    // Option on a Mac: the key types no Latin letter, its place counts.
    ['¥', 'KeyY', 'yes'],
    ['a', 'KeyA', undefined],
    ['Enter', 'Enter', undefined],
  ])('answers %p at %p with %p', (key, code, answer) => {
    expect(getAnswerByKey(press(key, code), 'yes-no')).toBe(answer);
    expect(getAnswerByKey(press(key, code), 'yes-no-cancel')).toBe(answer);
  });

  test('gives no answer in a message box with OK only', () => {
    expect(getAnswerByKey(press('y', 'KeyY'), 'ok')).toBeUndefined();
  });

  test.each([{ ctrlKey: true }, { metaKey: true }])(
    'gives no answer with %p',
    (modifier) => {
      expect(
        getAnswerByKey(press('y', 'KeyY', modifier), 'yes-no'),
      ).toBeUndefined();
    },
  );
});
